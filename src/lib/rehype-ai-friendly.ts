import type { Element, ElementContent, Node, Parent, Root, Text } from "hast";

function isElement(node: Node | undefined): node is Element {
  return Boolean(node && node.type === "element");
}

function getText(node: Node): string {
  if (node.type === "text") return (node as Text).value;
  if ("children" in node && Array.isArray((node as Parent).children)) {
    return (node as Parent).children.map(getText).join("");
  }
  return "";
}

function hasClass(el: Element, cls: string): boolean {
  const c = el.properties?.className;
  if (Array.isArray(c)) return c.includes(cls);
  if (typeof c === "string") return c.split(/\s+/).includes(cls);
  return false;
}

function walk(
  node: Parent,
  visitor: (parent: Parent, child: Element, index: number) => void,
) {
  if (!Array.isArray(node.children)) return;
  for (let i = 0; i < node.children.length; i++) {
    const child = node.children[i];
    if (isElement(child)) {
      visitor(node, child, i);
      walk(child, visitor);
    }
  }
}

function isTableCaptionParagraph(el: Element): boolean {
  if (el.tagName !== "p") return false;
  const text = getText(el).trim();
  return /^(Table\s+\d+|Perturbation|Notation|Positioning|表\s*\d+|扰动|符号|相关工作)/.test(
    text,
  );
}

function stripTrailingColon(children: ElementContent[]): ElementContent[] {
  if (!children.length) return children;
  const last = children[children.length - 1];
  if (last.type === "text") {
    last.value = last.value.replace(/[:：]\s*$/, ".");
  } else if (isElement(last) && last.children.length > 0) {
    stripTrailingColon(last.children);
  }
  return children;
}

function cleanMathTextNodes(node: Parent) {
  if (!Array.isArray(node.children)) return;
  for (let i = 0; i < node.children.length; i++) {
    const child = node.children[i];
    if (child.type === "text") {
      const cleaned = (child as Text).value
        .replace(/[\u2061\u2062\u2063\u2009]/g, "")
        .replace(/\u00a0/g, " ");
      (child as Text).value = cleaned;
    } else if (isElement(child)) {
      cleanMathTextNodes(child);
    }
  }
}

function linkifyAndPolishCslEntry(el: Element) {
  if (!Array.isArray(el.children)) return;
  const newChildren: ElementContent[] = [];
  for (const child of el.children) {
    if (child.type === "text") {
      const value = child.value
        .replace(/,\s*&\s*others\./g, ", et al.")
        .replace(/\s*&\s*others\./g, " et al.");
      const urlRegex = /(https?:\/\/[^\s<]+)/g;
      let lastIndex = 0;
      let match: RegExpExecArray | null;
      while ((match = urlRegex.exec(value)) !== null) {
        if (match.index > lastIndex) {
          newChildren.push({
            type: "text",
            value: value.slice(lastIndex, match.index),
          });
        }
        let rawUrl = match[1];
        let trailing = "";
        while (/[.,;)]$/.test(rawUrl)) {
          trailing = rawUrl.slice(-1) + trailing;
          rawUrl = rawUrl.slice(0, -1);
        }
        newChildren.push({
          type: "element",
          tagName: "a",
          properties: {
            href: rawUrl,
            rel: "noopener noreferrer",
          },
          children: [{ type: "text", value: rawUrl }],
        });
        if (trailing) {
          newChildren.push({ type: "text", value: trailing });
        }
        lastIndex = match.index + match[1].length;
      }
      if (lastIndex < value.length) {
        newChildren.push({ type: "text", value: value.slice(lastIndex) });
      }
    } else if (isElement(child)) {
      linkifyAndPolishCslEntry(child);
      newChildren.push(child);
    } else {
      newChildren.push(child);
    }
  }
  el.children = newChildren;
}

/**
 * Rehype plugin to maximize HTML parseability, semantics, and citation graph quality:
 * 1. Deduplicates KaTeX MathML output by moving <annotation> to `data-latex`, unwrapping
 *    <semantics>, replacing phrasing <span class="katex"> block wrappers with <div class="math-block">,
 *    and stripping invisible MathML operator characters (\u2061-\u2063, \u2009).
 * 2. Adds `scope="col"` on all <thead> <th> cells and promotes first-column keys in single-key
 *    <tbody> rows to <th scope="row">.
 * 3. Promotes immediately-preceding caption paragraphs into semantic <table><caption> elements
 *    (trimming trailing colons).
 * 4. Linkifies plain-text arXiv URLs inside #refs `.csl-entry` nodes into real <a href> links
 *    and fixes BibTeX `, & others.` CSL rendering to `, et al.`.
 */
export function rehypeAiFriendly() {
  return (tree: Root) => {
    walk(tree, (_parent, el) => {
      // 1a. Replace <span class="katex"> wrapping <math display="block"> with <div class="math-block">
      if (el.tagName === "span" && hasClass(el, "katex")) {
        const hasBlockMath =
          Array.isArray(el.children) &&
          el.children.some(
            (c) =>
              isElement(c) &&
              ((c.tagName === "math" && c.properties?.display === "block") ||
                (c.tagName === "span" &&
                  hasClass(c, "katex-mathml") &&
                  c.children.some(
                    (m) =>
                      isElement(m) &&
                      m.tagName === "math" &&
                      m.properties?.display === "block",
                  ))),
          );
        if (hasBlockMath) {
          el.tagName = "div";
          el.properties = { ...(el.properties || {}), className: ["math-block"] };
        }
      }

      // 1b. Clean KaTeX MathML annotations & invisible operator characters
      if (el.tagName === "math" && Array.isArray(el.children)) {
        const semIdx = el.children.findIndex(
          (c) => isElement(c) && c.tagName === "semantics",
        );
        if (semIdx !== -1) {
          const sem = el.children[semIdx] as Element;
          let latex = "";
          const keptChildren: ElementContent[] = [];
          for (const child of sem.children) {
            if (isElement(child) && child.tagName === "annotation") {
              latex = getText(child).trim();
            } else {
              keptChildren.push(child);
            }
          }
          if (latex) {
            el.properties = { ...(el.properties || {}), "data-latex": latex };
          }
          el.children.splice(semIdx, 1, ...keptChildren);
        }
        cleanMathTextNodes(el);
      }

      // 2. Table header semantics: scope="col" on thead th, scope="row" on unique first-column keys
      if (el.tagName === "table") {
        let firstHeaderText = "";
        walk(el, (_p, sub) => {
          if (sub.tagName === "thead") {
            let colIdx = 0;
            walk(sub, (_pp, th) => {
              if (th.tagName === "th") {
                th.properties = { ...(th.properties || {}), scope: "col" };
                if (colIdx === 0) {
                  firstHeaderText = getText(th).trim();
                }
                colIdx++;
              }
            });
          }
        });
        // Skip row-header promotion on multi-key Backbone+Rule tables (Table 3)
        const isMultiKeyTable = /^(Backbone|WAM 底座)$/i.test(firstHeaderText);
        if (!isMultiKeyTable) {
          walk(el, (_p, sub) => {
            if (sub.tagName === "tbody") {
              for (const row of sub.children) {
                if (isElement(row) && row.tagName === "tr") {
                  const firstCell = row.children.find((c) => isElement(c)) as
                    | Element
                    | undefined;
                  if (firstCell && firstCell.tagName === "td") {
                    firstCell.tagName = "th";
                    firstCell.properties = {
                      ...(firstCell.properties || {}),
                      scope: "row",
                      className: ["font-normal", "text-left"],
                    };
                  }
                }
              }
            }
          });
        }
      }

      // 4. Linkify arXiv URLs & polish `, & others.` in #refs CSL entries
      if (el.tagName === "div" && hasClass(el, "csl-entry")) {
        linkifyAndPolishCslEntry(el);
      }
    });

    // 3. Promote immediately-preceding caption <p> into semantic <table><caption>
    function promoteTableCaptions(parent: Parent) {
      if (!Array.isArray(parent.children)) return;
      for (let i = 0; i < parent.children.length; i++) {
        const child = parent.children[i];
        if (!isElement(child)) continue;

        if (child.tagName === "table") {
          let prevIdx = i - 1;
          while (
            prevIdx >= 0 &&
            parent.children[prevIdx].type === "text" &&
            !(parent.children[prevIdx] as Text).value.trim()
          ) {
            prevIdx--;
          }
          if (prevIdx >= 0) {
            const prev = parent.children[prevIdx];
            if (isElement(prev) && isTableCaptionParagraph(prev)) {
              const captionEl: Element = {
                type: "element",
                tagName: "caption",
                properties: {
                  className: [
                    "mb-2",
                    "text-left",
                    "text-sm",
                    "font-normal",
                    "text-zinc-700",
                    "dark:text-zinc-300",
                    "caption-top",
                  ],
                },
                children: stripTrailingColon(prev.children),
              };
              child.children = [captionEl, ...child.children];
              parent.children.splice(prevIdx, 1);
              i--;
            }
          }
        } else {
          promoteTableCaptions(child);
        }
      }
    }

    promoteTableCaptions(tree);
  };
}
