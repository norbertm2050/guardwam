import type { Element, ElementContent, Node, Parent, Root, Text } from "hast";

const PLAIN_EQUATIONS: Record<number, string> = {
  1: "A*_t = pi_theta(O_t, s_t, L) = [a*_t, ..., a*_{t + H_a - 1}]",
  2: "Z_hat^(k)_{1:J} = G_theta(O_t, s_t, L, A*_t; eps_k),  eps_k ~ N(0, I)",
  3: "E_j = { z_hat^(1)_j, ..., z_hat^(K)_j }",
  4: "D(z, z') = (1 / V) * sum_{v=1..V} [ 1 - (x_v^T x'_v) / max(||x_v||_2 * ||x'_v||_2, eps_d) ]",
  5: "d^(p,q)_j = D(z_hat^(p)_j, z_hat^(q)_j),  U_j = median_{p < q}(d^(p,q)_j)",
  6: "j_C = max{ j : U_r <= tau_U for all r <= j }",
  7: "H_C = max(H_min, min(H_a, kappa(j_C)))",
  8: "(k*_j, r*_j) = argmin_{1 <= k <= K, r in [j - w, j + w] ∩ [1, J]} D(z^real_j, z_hat^(k)_r);  R_j = D(z^real_j, z_hat^(k*_j)_{r*_j})",
  9: "S_j = R_j / (U_tilde_j + eps_n),  where U_tilde_j = clip(U_j, u_min, u_max)",
  10: "(for all r in [j - q + 1, j]: S_r > tau_R) => CANCEL SUFFIX; REPLAN",
  11: "tau_U = Q_0.95({ U_j }_cal),  tau_R = Q_0.95({ S_j }_cal)",
};

interface RefGroupSpec {
  id: string;
  enTitle: string;
  zhTitle: string;
  bibIds: string[];
}

const REFERENCE_GROUPS: RefGroupSpec[] = [
  {
    id: "refs-backbones",
    enTitle: "Evaluated Frozen WAM Backbones & Benchmark (GuardWAM)",
    zhTitle: "GuardWAM 评估的冻结 WAM 底座与基准",
    bibIds: ["bib-bi2025motus", "bib-zhou2026tau0wm", "bib-chen2025robotwin2"],
  },
  {
    id: "refs-world-action-models",
    enTitle: "Related World Action Models (Cited by GuardWAM)",
    zhTitle: "GuardWAM 引用的相关世界动作模型",
    bibIds: ["bib-ye2026dreamzero", "bib-kim2026cosmos", "bib-yuan2026fastwam"],
  },
  {
    id: "refs-action-chunking",
    enTitle: "Action Chunking, Replanning & Flow-Solver Feedback (Cited by GuardWAM)",
    zhTitle: "GuardWAM 引用的动作分块、重规划与流求解器反馈方法",
    bibIds: [
      "bib-zhao2023act",
      "bib-chi2023diffusion",
      "bib-black2025rtc",
      "bib-zhou2023rdm",
      "bib-li2026fbfm",
    ],
  },
  {
    id: "refs-wam-verifiers",
    enTitle: "Learned WAM Verifiers & Progress Monitors (Cited by GuardWAM)",
    zhTitle: "GuardWAM 引用的训练式 WAM 核验器与进度监测器",
    bibIds: ["bib-wang2026ffdc", "bib-ye2026tempowam"],
  },
  {
    id: "refs-execution-monitors",
    enTitle: "Visual & External World-Model Execution Monitors (Cited by GuardWAM)",
    zhTitle: "GuardWAM 引用的视觉与外部世界模型执行监控方法",
    bibIds: [
      "bib-zhou2025codeasmonitor",
      "bib-liu2026checkvla",
      "bib-pan2026vlacorrector",
      "bib-zhou2026patch",
    ],
  },
];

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

function resolveTableId(captionText: string): string | undefined {
  const t = captionText.trim();
  if (/^(Table\s*1|表\s*1)\b/i.test(t)) return "table-1";
  if (/^(Table\s*2|表\s*2)\b/i.test(t)) return "table-2";
  if (/^(Table\s*3|表\s*3)\b/i.test(t)) return "table-3";
  if (/^(Notation|符号)/i.test(t)) return "table-notation";
  if (/^(Perturbation|扰动)/i.test(t)) return "table-perturbation";
  if (/^(Positioning|相关工作)/i.test(t)) return "table-related-work";
  return undefined;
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
      (child as Text).value = (child as Text).value
        .replace(/[\u2061\u2062\u2063\u2009]/g, "")
        .replace(/\u00a0/g, " ");
    } else if (isElement(child)) {
      cleanMathTextNodes(child);
    }
  }
}

function extractEqNumber(latex: string): number | null {
  const m = latex.match(/\\tag\{(\d+)\}/);
  return m ? Number(m[1]) : null;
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
 * Rehype plugin for maximum AI/parser resilience and evidence addressability:
 * 1. Cleans KaTeX MathML (<semantics>/<annotation> -> data-latex, strips invisible chars),
 *    assigns stable equation anchors `#eq-1`..`#eq-11`, and appends a code-protected visible
 *    plain-text formula (`<p class="math-plain">Eq. (N): <code>...</code></p>`) so both
 *    plain-text and code-aware HTML-to-Markdown converters preserve all 11/11 formulas.
 * 2. Promotes preceding table caption paragraphs into semantic <caption> elements and assigns
 *    stable table anchors (`#table-notation`, `#table-1`..`#table-3`, `#table-perturbation`,
 *    `#table-related-work`).
 * 3. Adds `scope="col"` on all thead headers, `scope="row"` on single-key rows, and WHATWG-
 *    conforming `<th>` row headers + `id`/`headers` associations (90/90 valid `th` targets)
 *    on multi-key Table 3 (Backbone + Execution rule).
 * 4. Linkifies arXiv URLs inside `#refs` `.csl-entry` nodes, normalizes `, & others.` -> `, et al.`,
 *    and segments `#refs` into five thematic `<section><h3>...</h3><ol><li id="bib-*">...</ol></section>`
 *    groups so each reference chunk stays compact (<350 proxy tokens) and independently addressable.
 */
export function rehypeAiFriendly() {
  return (tree: Root) => {
    let isChineseDoc = false;
    walk(tree, (_parent, el) => {
      if (el.tagName === "h2" && el.properties?.id === "references") {
        if (getText(el).includes("参考文献")) {
          isChineseDoc = true;
        }
      }
    });

    walk(tree, (_parent, el) => {
      // 1a. Replace <span class="katex"> wrapping <math display="block"> with <div class="math-block">
      if (el.tagName === "span" && hasClass(el, "katex")) {
        let mathEl: Element | null = null;
        walk(el, (_p, c) => {
          if (c.tagName === "math" && c.properties?.display === "block") {
            mathEl = c;
          }
        });
        if (mathEl) {
          const targetMath = mathEl as Element;
          let latex = "";
          if (Array.isArray(targetMath.children)) {
            const semIdx = targetMath.children.findIndex(
              (c) => isElement(c) && c.tagName === "semantics",
            );
            if (semIdx !== -1) {
              const sem = targetMath.children[semIdx] as Element;
              const kept: ElementContent[] = [];
              for (const child of sem.children) {
                if (isElement(child) && child.tagName === "annotation") {
                  latex = getText(child).trim();
                } else {
                  kept.push(child);
                }
              }
              if (latex) {
                targetMath.properties = {
                  ...(targetMath.properties || {}),
                  "data-latex": latex,
                };
              }
              targetMath.children.splice(semIdx, 1, ...kept);
            }
            cleanMathTextNodes(targetMath);
          }

          const eqNum = extractEqNumber(latex);
          el.tagName = "div";
          el.properties = {
            ...(el.properties || {}),
            className: ["math-block"],
            ...(eqNum ? { id: `eq-${eqNum}` } : {}),
          };

          if (eqNum && PLAIN_EQUATIONS[eqNum]) {
            const plainLine: Element = {
              type: "element",
              tagName: "p",
              properties: {
                className: [
                  "math-plain",
                  "mt-1",
                  "mb-0",
                  "text-center",
                  "text-xs",
                  "text-zinc-600",
                ],
              },
              children: [
                { type: "text", value: `Eq. (${eqNum}): ` },
                {
                  type: "element",
                  tagName: "code",
                  properties: { className: ["font-mono", "text-xs"] },
                  children: [{ type: "text", value: PLAIN_EQUATIONS[eqNum] }],
                },
              ],
            };
            el.children = [...el.children, plainLine];
          }
        }
      }

      // 2. Table header & row semantics (including WHATWG-conforming Table 3 Backbone + Rule headers)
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

        const isMultiKeyTable = /^(Backbone|WAM 底座)$/i.test(firstHeaderText);
        if (isMultiKeyTable) {
          let cIdx = 0;
          walk(el, (_p, sub) => {
            if (sub.tagName === "thead") {
              walk(sub, (_pp, th) => {
                if (th.tagName === "th") {
                  th.properties = {
                    ...(th.properties || {}),
                    id: `t3-col-${cIdx}`,
                  };
                  cIdx++;
                }
              });
            }
          });
          walk(el, (_p, sub) => {
            if (sub.tagName === "tbody") {
              let rowIdx = 0;
              for (const row of sub.children) {
                if (isElement(row) && row.tagName === "tr") {
                  const cells = row.children.filter((c) => isElement(c)) as Element[];
                  const backboneId = `t3-b-${rowIdx}`;
                  const ruleId = `t3-r-${rowIdx}`;
                  if (cells[0]) {
                    cells[0].tagName = "th";
                    cells[0].properties = {
                      ...(cells[0].properties || {}),
                      scope: "row",
                      id: backboneId,
                      headers: "t3-col-0",
                      className: ["font-normal", "text-left"],
                    };
                  }
                  if (cells[1]) {
                    cells[1].tagName = "th";
                    cells[1].properties = {
                      ...(cells[1].properties || {}),
                      scope: "row",
                      id: ruleId,
                      headers: `${backboneId} t3-col-1`,
                      className: ["font-normal", "text-left"],
                    };
                  }
                  for (let k = 2; k < cells.length; k++) {
                    cells[k].properties = {
                      ...(cells[k].properties || {}),
                      headers: `${backboneId} ${ruleId} t3-col-${k}`,
                    };
                  }
                  rowIdx++;
                }
              }
            }
          });
        } else {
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

    // 4b. Segment #refs into compact thematic <section><h3>...</h3><ol><li id="bib-*">...</ol></section>
    walk(tree, (_parent, el) => {
      if (el.tagName === "div" && el.properties?.id === "refs") {
        const entryMap = new Map<string, Element>();
        const ungrouped: Element[] = [];
        for (const child of el.children) {
          if (isElement(child) && hasClass(child, "csl-entry")) {
            const id = typeof child.properties?.id === "string" ? child.properties.id : "";
            child.tagName = "li";
            if (id) {
              entryMap.set(id, child);
            } else {
              ungrouped.push(child);
            }
          }
        }
        const usedIds = new Set<string>();
        const sections: ElementContent[] = [];
        for (const group of REFERENCE_GROUPS) {
          const items: Element[] = [];
          for (const bibId of group.bibIds) {
            const item = entryMap.get(bibId);
            if (item) {
              items.push(item);
              usedIds.add(bibId);
            }
          }
          if (!items.length) continue;
          sections.push({
            type: "element",
            tagName: "section",
            properties: { "aria-labelledby": group.id, className: ["mt-6"] },
            children: [
              {
                type: "element",
                tagName: "h3",
                properties: {
                  id: group.id,
                  className: ["mt-4", "mb-2", "text-base", "font-semibold", "text-zinc-800"],
                },
                children: [
                  {
                    type: "text",
                    value: isChineseDoc ? group.zhTitle : group.enTitle,
                  },
                ],
              },
              {
                type: "element",
                tagName: "ol",
                properties: { className: ["list-none", "pl-0", "mt-0"] },
                children: items,
              },
            ],
          });
        }
        const leftovers: Element[] = [];
        for (const [id, item] of entryMap.entries()) {
          if (!usedIds.has(id)) leftovers.push(item);
        }
        leftovers.push(...ungrouped);
        if (leftovers.length) {
          sections.push({
            type: "element",
            tagName: "ol",
            properties: { className: ["list-none", "pl-0"] },
            children: leftovers,
          });
        }
        if (sections.length) {
          el.children = sections;
        }
      }
    });

    // 3. Promote immediately-preceding caption <p> into semantic <table><caption> + assign table ID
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
              const captionText = getText(prev).trim();
              const tableId = resolveTableId(captionText);
              if (tableId) {
                child.properties = { ...(child.properties || {}), id: tableId };
              }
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
