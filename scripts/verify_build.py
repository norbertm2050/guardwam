#!/usr/bin/env python3
"""Comprehensive build, asset, semantic, mathematical, and retrieval verifier for GuardWAM.

Runs both locally and in GitHub Actions CI. Includes negative in-memory manifest tests
to prove that missing fonts (normal or italic), missing og-image.png, or missing CSS
cannot bypass the verification gate.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
from decimal import Decimal, ROUND_HALF_UP
from html.parser import HTMLParser
from urllib.parse import urlparse

SITE_ORIGIN = "https://guardwam.219214.xyz"

REQUIRED_FILES = [
    "index.html",
    "zh/index.html",
    "robots.txt",
    "sitemap.xml",
    "llms.txt",
    "llms-full.txt",
    "paper.md",
    "paper-zh.md",
    "paper-facts.json",
    "paper-summary.json",
    "guardwam.bib",
    "google47ead1f852288647.html",
    "8a4f2c91d7e64b039f5a1e2c8d3b7049.txt",
    "og-image.png",
    "favicon.svg",
    ".nojekyll",
]


def normalize_local_path(raw_url: str, origin: str = SITE_ORIGIN) -> str | None:
    u = raw_url.strip().strip("'\"")
    if not u or u.startswith(("data:", "mailto:", "javascript:", "#")):
        return None
    if u.startswith(("http://", "https://")):
        parsed = urlparse(u)
        orig = urlparse(origin)
        if parsed.netloc != orig.netloc:
            return None
        path = parsed.path
    elif u.startswith("/"):
        path = u.split("?", 1)[0].split("#", 1)[0]
    else:
        return None
    if not path:
        return None
    if path.endswith("/"):
        return path.lstrip("/") + "index.html"
    return path.lstrip("/")


def collect_referenced_local_assets(
    dist_dir: str,
    html_files: list[str],
    css_files: list[str],
    origin: str = SITE_ORIGIN,
) -> tuple[list[tuple[str, str]], list[str], list[str]]:
    """Return ([(source_file, rel_asset_path)], font_urls, og_image_paths)."""
    refs: list[tuple[str, str]] = []
    font_paths: list[str] = []
    og_paths: list[str] = []

    css_url_re = re.compile(r"url\(\s*['\"]?([^'\")]+)['\"]?\s*\)")

    for html_rel in html_files:
        html = open(os.path.join(dist_dir, html_rel), encoding="utf-8").read()

        # href / src
        for u in re.findall(r'(?:href|src)="([^"]+)"', html):
            norm = normalize_local_path(u, origin)
            if norm:
                refs.append((html_rel, norm))

        # srcset
        for ss in re.findall(r'srcset="([^"]+)"', html):
            for part in ss.split(","):
                tok = part.strip().split()
                if not tok:
                    continue
                norm = normalize_local_path(tok[0], origin)
                if norm:
                    refs.append((html_rel, norm))

        # inline CSS url(...) — supports BOTH quoted and unquoted URLs
        for u in css_url_re.findall(html):
            norm = normalize_local_path(u, origin)
            if norm:
                refs.append((html_rel, norm))
                if norm.endswith(".woff2"):
                    font_paths.append(norm)

        # og:image (both attribute orders)
        for m in re.finditer(
            r'<meta\b[^>]*property="og:image"[^>]*content="([^"]+)"|<meta\b[^>]*content="([^"]+)"[^>]*property="og:image"',
            html,
        ):
            u = m.group(1) or m.group(2)
            norm = normalize_local_path(u, origin)
            if norm:
                refs.append((html_rel, norm))
                og_paths.append(norm)

    for css_rel in css_files:
        css = open(os.path.join(dist_dir, css_rel), encoding="utf-8").read()
        for u in css_url_re.findall(css):
            norm = normalize_local_path(u, origin)
            if norm:
                refs.append((css_rel, norm))
                if norm.endswith(".woff2"):
                    font_paths.append(norm)

    # Deduplicate preserving order
    seen_refs: set[tuple[str, str]] = set()
    uniq_refs = []
    for r in refs:
        if r not in seen_refs:
            seen_refs.add(r)
            uniq_refs.append(r)
    return uniq_refs, sorted(set(font_paths)), sorted(set(og_paths))


def check_manifest_assets(
    existing_files: set[str],
    refs: list[tuple[str, str]],
    font_paths: list[str],
    og_paths: list[str],
    require_fonts: bool,
) -> list[str]:
    errors: list[str] = []
    for req in REQUIRED_FILES:
        if req not in existing_files:
            errors.append(f"Missing required file: {req}")
    for src, target in refs:
        if target not in existing_files:
            errors.append(f"Broken asset reference in {src}: {target}")
    if not og_paths:
        errors.append("No og:image meta tag discovered in HTML")
    for og in og_paths:
        if og not in existing_files:
            errors.append(f"Missing og:image file: {og}")
    if require_fonts:
        if len(font_paths) < 2:
            errors.append(
                f"Expected >=2 font URLs (normal + italic) in inline/external CSS, found {len(font_paths)}: {font_paths}"
            )
        for fp in font_paths:
            if fp not in existing_files:
                errors.append(f"Missing referenced font asset: {fp}")
    return errors


class GuardWamHtmlInspector(HTMLParser):
    """Standards-based HTML parser checking nested <p>, IDs, speakable slots, Table 3 headers, math-plain."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.p_depth = 0
        self.nested_p_errors: list[str] = []
        self.ids: list[str] = []
        self.speakable_texts: dict[str, list[str]] = {}
        self._speakable_stack: list[str | None] = []
        self._tag_stack: list[str] = []
        self.in_table3 = False
        self.table3_th_ids: set[str] = set()
        self.table3_cell_headers: list[tuple[str, str, str]] = []  # (tag, id, headers)
        self.math_blocks: dict[str, dict[str, object]] = {}
        self._cur_eq_id: str | None = None
        self._in_math_plain = False
        self._in_math_plain_code = False
        self.jsonld_blocks: list[str] = []
        self._in_jsonld = False
        self._jsonld_buf: list[str] = []
        self.element_order_ids: list[str] = []

    def handle_starttag(self, tag: str, attrs_list: list[tuple[str, str | None]]) -> None:
        attrs = dict(attrs_list)
        self._tag_stack.append(tag)

        el_id = attrs.get("id")
        if el_id:
            self.ids.append(el_id)
            self.element_order_ids.append(el_id)

        if tag == "p":
            if self.p_depth > 0:
                self.nested_p_errors.append(f"Nested <p> detected (attrs={attrs})")
            self.p_depth += 1

        sp = attrs.get("data-speakable")
        self._speakable_stack.append(sp)
        if sp:
            self.speakable_texts.setdefault(sp, [])

        if tag == "table" and el_id == "table-3":
            self.in_table3 = True

        if self.in_table3 and tag in ("th", "td"):
            if tag == "th" and el_id:
                self.table3_th_ids.add(el_id)
            if "headers" in attrs and attrs["headers"]:
                self.table3_cell_headers.append((tag, el_id or "", attrs["headers"]))

        if tag == "div" and el_id and re.fullmatch(r"eq-\d+", el_id):
            self._cur_eq_id = el_id
            self.math_blocks[el_id] = {"plain_p": False, "plain_code": False, "code_text": ""}

        if self._cur_eq_id and tag == "p" and "math-plain" in (attrs.get("class") or "").split():
            self._in_math_plain = True
            self.math_blocks[self._cur_eq_id]["plain_p"] = True

        if self._in_math_plain and tag == "code":
            self._in_math_plain_code = True
            self.math_blocks[self._cur_eq_id]["plain_code"] = True

        if tag == "script" and attrs.get("type") == "application/ld+json":
            self._in_jsonld = True
            self._jsonld_buf = []

    def handle_endtag(self, tag: str) -> None:
        if tag == "p" and self.p_depth > 0:
            self.p_depth -= 1
        if self._speakable_stack:
            self._speakable_stack.pop()
        if self._tag_stack:
            self._tag_stack.pop()
        if tag == "table" and self.in_table3:
            self.in_table3 = False
        if tag == "code" and self._in_math_plain_code:
            self._in_math_plain_code = False
        if tag == "p" and self._in_math_plain:
            self._in_math_plain = False
        if tag == "div" and self._cur_eq_id and "div" not in self._tag_stack[-1:]:
            # Close equation block once we leave its outer div
            if self._cur_eq_id in self.math_blocks and not self._in_math_plain:
                self._cur_eq_id = None
        if tag == "script" and self._in_jsonld:
            self._in_jsonld = False
            self.jsonld_blocks.append("".join(self._jsonld_buf))

    def handle_data(self, data: str) -> None:
        for sp in self._speakable_stack:
            if sp:
                self.speakable_texts[sp].append(data)
        if self._in_math_plain_code and self._cur_eq_id:
            self.math_blocks[self._cur_eq_id]["code_text"] = (
                str(self.math_blocks[self._cur_eq_id]["code_text"]) + data
            )
        if self._in_jsonld:
            self._jsonld_buf.append(data)


def round1(val: Decimal) -> Decimal:
    return val.quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)


def verify_comparison_arithmetic(facts: dict, summary: dict) -> list[str]:
    errors: list[str] = []
    for comp in facts.get("evidenceComparisons", []):
        base = Decimal(str(comp["baselineValue"]))
        gw = Decimal(str(comp["guardWamValue"]))
        expected_delta = round1(gw - base)
        if Decimal(str(comp["delta"])) != expected_delta:
            errors.append(
                f"Delta mismatch for {comp['claim']}: got {comp['delta']}, expected {expected_delta}"
            )
        if "relativeChangePercent" in comp:
            expected_rel = round1(((gw - base) / base) * Decimal("100"))
            if Decimal(str(comp["relativeChangePercent"])) != expected_rel:
                errors.append(
                    f"Rel change mismatch for {comp['claim']}: got {comp['relativeChangePercent']}, expected {expected_rel}"
                )
    for row in summary["paper"]["tables"]["fig5Perturbations12Tasks"]:
        expected_gain = round1(Decimal(str(row["guardWAM"])) - Decimal(str(row["openLoopH16"])))
        if Decimal(str(row["gainVsOpenLoopPp"])) != expected_gain:
            errors.append(
                f"Perturbation gain mismatch for {row['condition']}: got {row['gainVsOpenLoopPp']}, expected {expected_gain}"
            )
    return errors


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--dist", default="dist")
    parser.add_argument("--require-fonts", action="store_true")
    parser.add_argument("--self-test", action="store_true")
    args = parser.parse_args()

    dist = args.dist
    errors: list[str] = []

    # 1. Build existing file manifest
    existing_files: set[str] = set()
    css_files: list[str] = []
    for root_dir, _, files in os.walk(dist):
        for fn in files:
            full = os.path.join(root_dir, fn)
            rel = os.path.relpath(full, dist).replace("\\", "/")
            if os.path.getsize(full) > 0 or fn == ".nojekyll":
                existing_files.add(rel)
            if rel.startswith("_astro/") and fn.endswith(".css"):
                css_files.append(rel)

    html_files = ["index.html", "zh/index.html"]
    refs, font_paths, og_paths = collect_referenced_local_assets(dist, html_files, css_files)
    errors.extend(check_manifest_assets(existing_files, refs, font_paths, og_paths, args.require_fonts))

    # 1b. Built-in negative self-tests proving missing italic font, normal font, og-image, or CSS FAIL
    if args.self_test:
        neg_targets = ["og-image.png"]
        if css_files:
            neg_targets.append(css_files[0])
        if args.require_fonts:
            neg_targets.extend(font_paths)
        for victim in neg_targets:
            mutated = set(existing_files)
            mutated.discard(victim)
            neg_errs = check_manifest_assets(mutated, refs, font_paths, og_paths, args.require_fonts)
            if not neg_errs:
                errors.append(f"NEGATIVE SELF-TEST FAILED: omitting {victim} still passed gate!")
        print(f"Negative self-tests passed ({len(neg_targets)} simulated asset omissions caught).")

    # 2. Byte budgets & JSON validation
    facts_path = os.path.join(dist, "paper-facts.json")
    summary_path = os.path.join(dist, "paper-summary.json")
    paper_md_path = os.path.join(dist, "paper.md")
    llms_full_path = os.path.join(dist, "llms-full.txt")
    paper_zh_md_path = os.path.join(dist, "paper-zh.md")

    facts = json.load(open(facts_path, encoding="utf-8"))
    summary = json.load(open(summary_path, encoding="utf-8"))

    facts_bytes = os.path.getsize(facts_path)
    paper_md_bytes = os.path.getsize(paper_md_path)
    paper_zh_md_bytes = os.path.getsize(paper_zh_md_path)
    print(f"Sizes: paper-facts.json={facts_bytes} B, paper.md={paper_md_bytes} B, paper-zh.md={paper_zh_md_bytes} B")

    if facts_bytes > 8192:
        errors.append(f"paper-facts.json exceeds 8 KiB: {facts_bytes} B")
    if paper_md_bytes > 32768:
        errors.append(f"paper.md exceeds 32 KiB: {paper_md_bytes} B")

    errors.extend(verify_comparison_arithmetic(facts, summary))

    # 3. Markdown equation & parity checks
    paper_md = open(paper_md_path, encoding="utf-8").read()
    llms_full = open(llms_full_path, encoding="utf-8").read()
    paper_zh_md = open(paper_zh_md_path, encoding="utf-8").read()

    if paper_md != llms_full:
        errors.append("llms-full.txt does not match paper.md exactly")

    for label, md_txt in [("paper.md", paper_md), ("paper-zh.md", paper_zh_md)]:
        fenced_math = re.findall(r"```math\n.*?\n```", md_txt, flags=re.S)
        if len(fenced_math) != 11:
            errors.append(f"{label}: expected 11 fenced math blocks, found {len(fenced_math)}")
        arxiv_links = re.findall(r"\[arXiv:\d+\.\d+\]\(https://arxiv\.org/abs/\d+\.\d+\)", md_txt)
        if len(arxiv_links) != 12:
            errors.append(f"{label}: expected 12 clickable arXiv links, found {len(arxiv_links)}")

    for needle in ["0.76", "FIR", "宏平均", "10.6", "8.3%", "9.2%", "4.2%", "#fig-5", "#table-related-work"]:
        if needle not in paper_zh_md:
            errors.append(f"paper-zh.md missing required parity content: {needle}")

    # 4. HTML semantic, byte-budget, Table 3, math-plain, figure-heading order, and JSON-LD checks
    parsed_graphs: dict[str, dict] = {}
    tldr_limit = 8192 if args.require_fonts else 6800

    for html_rel in html_files:
        raw_bytes = open(os.path.join(dist, html_rel), "rb").read()
        html = raw_bytes.decode("utf-8")

        # Complete visible summary byte offset
        m_lead = re.search(rb'data-speakable="tldr"[^>]*>.*?</div>', raw_bytes, flags=re.S)
        if not m_lead:
            errors.append(f"{html_rel}: could not locate <div ... data-speakable=\"tldr\">...</div>")
        else:
            lead_end = m_lead.end()
            print(f"{html_rel}: complete visible summary ends at {lead_end} B (limit {tldr_limit} B)")
            if lead_end > tldr_limit:
                errors.append(f"{html_rel}: visible summary ends at {lead_end} B > {tldr_limit} B")

        insp = GuardWamHtmlInspector()
        insp.feed(html)

        if insp.nested_p_errors:
            errors.append(f"{html_rel}: {insp.nested_p_errors[:3]}")

        # Duplicate IDs
        seen_ids: set[str] = set()
        dups: set[str] = set()
        for i in insp.ids:
            if i in seen_ids:
                dups.add(i)
            seen_ids.add(i)
        if dups:
            errors.append(f"{html_rel}: duplicate DOM IDs: {sorted(dups)}")

        # Speakable non-empty
        tldr_txt = " ".join("".join(insp.speakable_texts.get("tldr", [])).split())
        abs_txt = " ".join("".join(insp.speakable_texts.get("abstract", [])).split())
        if len(tldr_txt) < 200:
            errors.append(f"{html_rel}: data-speakable='tldr' too short ({len(tldr_txt)} chars)")
        if len(abs_txt) < 400:
            errors.append(f"{html_rel}: data-speakable='abstract' too short ({len(abs_txt)} chars)")

        # Table 3 WHATWG headers conformance (90/90 valid <th> references, 6/6 rows)
        total_tokens = 0
        invalid_tokens = 0
        for tag, cell_id, hdrs in insp.table3_cell_headers:
            for tok in hdrs.split():
                total_tokens += 1
                if tok not in insp.table3_th_ids:
                    invalid_tokens += 1
                    errors.append(f"{html_rel}: Table 3 {tag}#{cell_id} references non-th header '{tok}'")
        if total_tokens != 90 or invalid_tokens != 0:
            errors.append(f"{html_rel}: Table 3 expected 90/90 valid th header refs, got {total_tokens - invalid_tokens}/{total_tokens}")

        # 11/11 math-plain wrapped in <code>
        if len(insp.math_blocks) != 11:
            errors.append(f"{html_rel}: expected 11 #eq-* blocks, found {len(insp.math_blocks)}")
        for eq_id, info in insp.math_blocks.items():
            if not info["plain_p"] or not info["plain_code"] or not str(info["code_text"]).strip():
                errors.append(f"{html_rel}: {eq_id} missing <p class='math-plain'><code>...</code></p>")

        # Figure 5 heading order: fig-5 must appear AFTER disturbance-recovery heading
        order = insp.element_order_ids
        if "disturbance-recovery" in order and "fig-5" in order:
            if order.index("fig-5") < order.index("disturbance-recovery"):
                errors.append(f"{html_rel}: #fig-5 appears before #disturbance-recovery heading!")
        else:
            errors.append(f"{html_rel}: missing #disturbance-recovery or #fig-5")

        # Verify all anchors from paper-facts.json resolve in EN HTML
        if html_rel == "index.html":
            for group_name, mapping in facts.get("anchors", {}).items():
                for key, url in mapping.items():
                    frag = url.split("#", 1)[1]
                    if frag not in seen_ids:
                        errors.append(f"paper-facts.json anchor {group_name}.{key} (#{frag}) missing in index.html")
            if len(facts.get("anchors", {}).get("faqs", {})) != 9:
                errors.append("paper-facts.json expected 9 FAQ anchors in anchors.faqs")

        # Parse JSON-LD
        if len(insp.jsonld_blocks) != 1:
            errors.append(f"{html_rel}: expected 1 JSON-LD script, found {len(insp.jsonld_blocks)}")
        else:
            parsed_graphs[html_rel] = json.loads(insp.jsonld_blocks[0])

    # 5. Bilingual JSON-LD scholarly graph identity check
    if "index.html" in parsed_graphs and "zh/index.html" in parsed_graphs:
        def get_article(g: dict) -> dict:
            for node in g["@graph"]:
                if node.get("@type") == "ScholarlyArticle":
                    return node
            return {}

        en_art = get_article(parsed_graphs["index.html"])
        zh_art = get_article(parsed_graphs["zh/index.html"])
        if en_art != zh_art:
            errors.append("Bilingual JSON-LD ScholarlyArticle nodes diverge between EN and ZH pages!")
        en_cites = [c.get("@id") for c in en_art.get("citation", [])]
        zh_cites = [c.get("@id") for c in zh_art.get("citation", [])]
        if len(en_cites) != 17 or en_cites != zh_cites:
            errors.append(f"Expected 17 shared citation @ids across EN and ZH, got EN={len(en_cites)}, ZH={len(zh_cites)}")
        if "author" in en_art:
            errors.append("ScholarlyArticle should not contain invented author object")

    if errors:
        print("VERIFICATION FAILED:")
        for e in errors:
            print("  -", e)
        return 1

    print(
        f"ALL CHECKS PASSED: {len(REQUIRED_FILES)} required files, {len(refs)} asset refs, "
        f"{len(font_paths)} font refs, Table 3 90/90 valid th headers, 11/11 code-protected equations, "
        f"17/17 shared JSON-LD citations, bilingual parity, and arithmetic verified."
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
