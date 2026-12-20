import type { APIRoute } from "astro";
import { PAPER, resolveSiteUrl } from "../data/paper";

export const GET: APIRoute = ({ site }) => {
  const siteUrl = resolveSiteUrl(site);
  const body = `# ${PAPER.title}

> ${PAPER.oneLinePitch} Evaluated on all 50 RoboTwin 2.0 tasks with frozen backbones, GuardWAM reaches 94.4% success on Motus (+7.4 pp over H=16; -51.5% policy calls and -11.2% episode time over H=4) and 81.5% on τ₀-WM (+9.7 pp over long prefix), while recovering >82% of physically perturbed episodes and cutting stale post-perturbation actions from 7.5 to 2.1 steps (>3.5× reduction).

## Primary Pages & AI-Readable Resources

- [Project Landing Page (English, Canonical HTML)](${siteUrl}/): Full visual overview, plain-language walkthrough, Figures 1–6, Tables 1–3, Equations (1)–(11), Algorithm 1, FAQ, and citations.
- [Chinese Project Overview (中文解读 HTML)](${siteUrl}/zh/): Plain-Chinese explanation, figures, tables, equations, and FAQ.
- [Full Paper Digest (llms-full.txt)](${siteUrl}/llms-full.txt): Complete, self-contained Markdown documentation of every method equation, hyperparameter, experimental table, ablation, perturbation breakdown, and FAQ disclosed in GuardWAM.pdf.
- [Markdown Mirror (paper.md)](${siteUrl}/paper.md): Identical clean Markdown representation served with text/markdown content type.
- [Structured Knowledge JSON (paper-summary.json)](${siteUrl}/paper-summary.json): Machine-readable JSON containing exact benchmark tables, hyperparameters, algorithm steps, and Q&A pairs.

## Headline Numbers at a Glance

${PAPER.headlineMetrics.map((m) => `- **${m.value} ${m.label}:** ${m.detail}`).join("\n")}

## Method in Three Steps (Zero Training, Frozen WAM)

1. **Future Sampling:** Fix the proposed action chunk A* and sample K=4 stochastic visual latent futures from the frozen WAM.
2. **Horizon Selection:** Compute median pairwise view-balanced cosine disagreement U_j and set the execution prefix H_C before U_j crosses nominal threshold τ_U (calibrated at Q_0.95 without failure labels).
3. **Online Check:** Encode incoming multi-camera observations with the frozen WAM encoder, match against the exact same cached futures within temporal window w=1, normalize residual by batch spread U_j, and interrupt early if q=2 consecutive checkpoints exceed τ_R.

## Optional

- [XML Sitemap](${siteUrl}/sitemap.xml)
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
