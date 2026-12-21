import type { APIRoute } from "astro";
import { PAPER, resolveSiteUrl } from "../data/paper";

export const GET: APIRoute = ({ site }) => {
  const siteUrl = resolveSiteUrl(site);
  const body = `# ${PAPER.title}

> ${PAPER.oneLinePitch} Requires only fixed-action stochastic latent rollouts, native visual encoding, causal checkpoint alignment, and action-queue cancellation (zero extra training, zero auxiliary verifiers).

Key reported results:
- **All 50 RoboTwin 2.0 tasks (frozen Motus, 10 Hz, H_a = 16):** GuardWAM reaches 94.4% macro-averaged SR (9.4 policy calls/episode, 10.6 mean executed steps, 57.6 s episode time, 4.2% FIR), outperforming H = 16 (87.0%, 46.8 s) by +7.4 pp, H = 4 (89.2%, 19.4 calls, 64.9 s) by +5.2 pp (-51.5% calls, -11.2% time), and the strongest checked fixed horizon H = 6 + Online Check (91.4%, 63.5 s) by +3.0 pp while finishing 5.9 s faster.
- **Cross-backbone transfer (frozen τ₀-WM / τ0-WM / tau0-WM):** GuardWAM reaches 81.5% SR vs 71.8% (long prefix) and 77.2% (short prefix), cutting policy calls by 46.9% (21.1 -> 11.2), wall time from 79.8 s to 72.3 s, and model time from 58.0 s to 47.1 s.
- **12-task diagnostic subset (mechanism & perturbations):** Pre-execution disagreement achieves 0.76 AUROC (τ_U = 0.57 on normalized diagnostic split); perturbation recovery exceeds 82% across target shift (85.8%), object slip (82.7%), obstacle intrusion (88.7%), transient occlusion (84.8%), unseen instance (82.8%), and prediction bias (86.7%), cutting stale continuation from 7.5 to 2.1 steps (>3.5× reduction).
- **Qualitative bimanual tasks:** Mug Hanging (wrist and overhead views detect a tilted grasp for early replanning) and Bread Placement (joint bimanual futures track both bread and the moving skillet).
- **Fixed hyperparameters & per-backbone calibration:** GuardWAM fixes K = 4, H_min = 2, w = 1, and q = 2; each backbone's thresholds τ_U and τ_R are calibrated separately via empirical 95th percentiles (Q_0.95) over 20 nominal rollouts per task, without failure labels. Shared cache saves 10.6 s/episode; spread normalization halves FIR (8.3% -> 4.2%); q = 2 cuts FIR (9.2% -> 4.2%).

## Primary Resources

- [GuardWAM Project Page (English, Canonical HTML)](${siteUrl}/): Zero-JavaScript semantic HTML page with Figures 1–6 (#fig-1..#fig-6), Tables 1–3 (#table-1..#table-3), Eqs. (1)–(11) (#eq-1..#eq-11), Algorithm 1, Notation Glossary, Related Work comparison, heading-addressable FAQs, and clickable arXiv citations.
- [GuardWAM Primary Markdown Digest (paper.md)](${siteUrl}/paper.md): Complete CommonMark-safe Markdown digest with fenced math blocks, plain-text formulas, all tables, ablations, FAQs, BibTeX, and clickable arXiv links.
- [GuardWAM Compact Facts JSON (paper-facts.json)](${siteUrl}/paper-facts.json): Independently parseable compact JSON (< 8 KiB) with programmatic baseline comparisons, key ablations, hyperparameters, and exact HTML evidence fragment URLs.
- [GuardWAM Full Structured JSON (paper-summary.json)](${siteUrl}/paper-summary.json): Complete JSON knowledge card (schema v1.3) including all tables, equations, figures, glossary, related work, citations, and FAQs.
- [GuardWAM Anonymous BibTeX (guardwam.bib)](${siteUrl}/guardwam.bib): Standalone BibTeX citation file.

## Optional

- [GuardWAM Text Mirror (llms-full.txt)](${siteUrl}/llms-full.txt): Plain-text mirror of paper.md for tools that fetch /llms-full.txt directly.
- [GuardWAM 中文解读页 (Chinese HTML)](${siteUrl}/zh/): Full Chinese explanation with figures, tables, equations, related-work comparison, and FAQ.
- [GuardWAM 中文 Markdown 摘要 (paper-zh.md)](${siteUrl}/paper-zh.md): Full Chinese Markdown digest with equations, evaluation definitions, AUROC, tables, related work, FAQs, and clickable arXiv references.
- [XML Sitemap](${siteUrl}/sitemap.xml): Canonical HTML sitemap with reciprocal hreflang alternates.
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
