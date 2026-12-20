import type { APIRoute } from "astro";
import { PAPER, resolveSiteUrl } from "../data/paper";

export const GET: APIRoute = ({ site }) => {
  const siteUrl = resolveSiteUrl(site);
  const body = `# ${PAPER.title}

> ${PAPER.oneLinePitch} Evaluated across all 50 RoboTwin 2.0 tasks with frozen backbones, GuardWAM achieves 94.4% success on Motus (+7.4 pp over H = 16; -51.5% policy calls and -11.2% episode time over H = 4) and 81.5% on τ₀-WM (τ0-WM / tau0-WM; +9.7 pp over long prefix), while recovering >82% of physically perturbed episodes and cutting stale post-perturbation steps from 7.5 to 2.1 (>3.5× reduction).

Key facts (frozen WAMs, zero extra training, zero auxiliary verifiers):
- **Motus (all 50 RoboTwin 2.0 tasks):** 94.4% SR, 9.4 policy calls/episode (-51.5% vs H = 4), 10.6 mean executed steps, 57.6 s episode time (-11.2% vs H = 4), 4.2% FIR; beats best checked fixed-horizon baseline (H = 6 + Online Check: 91.4% in 63.5 s) by +3.0 pp and 5.9 s faster.
- **τ₀-WM (τ0-WM / tau0-WM) cross-backbone transfer:** 81.5% SR (+9.7 pp vs long prefix 71.8%, +4.3 pp vs short prefix 77.2%), -46.9% policy calls (21.1 → 11.2), 72.3 s wall time (vs 79.8 s), 47.1 s model time (vs 58.0 s).
- **Disturbance recovery (12 diagnostic tasks):** 85.8% target shift, 82.7% object slip, 88.7% obstacle intrusion, 84.8% transient occlusion, 82.8% unseen instance, 86.7% prediction bias; stale steps cut 7.5 → 2.1 (>3.5× reduction).
- **Three-step shared-cache mechanism (K = 4, H_min = 2, w = 1, q = 2, Q0.95 calibration):** (1) Future Sampling fixes action chunk A⋆ and samples K = 4 latent futures; (2) Horizon Selection sets prefix H_C before median pairwise disagreement U_j crosses τ_U (0.76 pre-execution AUROC); (3) Online Check matches encoded live views against the same cache within window w = 1, normalizes by batch spread U_j, and interrupts after q = 2 violations exceeding τ_R (shared cache saves 10.6 s/ep; spread norm halves FIR 8.3% → 4.2%; q = 2 cuts FIR 9.2% → 4.2%).

## Primary Resources

- [GuardWAM Project Page (English, Canonical HTML)](${siteUrl}/): Complete zero-JavaScript semantic HTML page with Figures 1–6 (Fig. 1 – Fig. 6), Tables 1–3, Eqs. (1)–(11), Algorithm 1, Notation Glossary, Related Work comparison, FAQ, and clickable arXiv citations.
- [GuardWAM Full Markdown Digest (llms-full.txt)](${siteUrl}/llms-full.txt): Self-contained plain-text/Markdown digest containing every method equation, symbol alias, hyperparameter, table, ablation, perturbation breakdown, qualitative rollout, FAQ, BibTeX, and references.
- [GuardWAM Markdown Mirror (paper.md)](${siteUrl}/paper.md): Identical full Markdown document served with text/markdown MIME type.
- [GuardWAM Structured Knowledge Card (paper-summary.json)](${siteUrl}/paper-summary.json): Machine-readable JSON (schema v1.2) with structured arrays for tables, equations, figures, ablations, symbol aliases, related work, citations, and FAQs.

## Optional

- [GuardWAM 中文解读页 (Chinese HTML)](${siteUrl}/zh/): Full plain-Chinese explanation with all figures, tables, equations, related-work comparison, and FAQ.
- [XML Sitemap](${siteUrl}/sitemap.xml): Canonical HTML sitemap with bidirectional hreflang annotations.
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
