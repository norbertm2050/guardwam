import type { APIRoute } from "astro";
import { PAPER, resolveSiteUrl } from "../data/paper";

export const GET: APIRoute = ({ site }) => {
  const siteUrl = resolveSiteUrl(site);
  const payload = {
    schemaVersion: "1.2",
    lastUpdated: PAPER.lastModified,
    canonicalUrl: `${siteUrl}/`,
    endpoints: {
      html: `${siteUrl}/`,
      zhHtml: `${siteUrl}/zh/`,
      llmsTxt: `${siteUrl}/llms.txt`,
      llmsFullTxt: `${siteUrl}/llms-full.txt`,
      markdown: `${siteUrl}/paper.md`,
      json: `${siteUrl}/paper-summary.json`,
      sitemap: `${siteUrl}/sitemap.xml`,
    },
    paper: {
      shortName: PAPER.shortName,
      title: PAPER.title,
      authors: PAPER.authorDisplay,
      year: PAPER.year,
      datePublished: PAPER.datePublished,
      lastModified: PAPER.lastModified,
      codeAvailability: PAPER.codeStatement,
      keywords: PAPER.keywords,
      oneLinePitch: PAPER.oneLinePitch,
      plainLanguageSummary: PAPER.plainLanguageSummary,
      abstract: PAPER.abstract,
      mainContributions: PAPER.mainContributions,
      headlineMetrics: PAPER.headlineMetrics,
      innovations: PAPER.innovations,
      experimentalSetup: PAPER.experimentalSetup,
      hyperparameters: PAPER.hyperparameters,
      symbolGlossary: PAPER.symbolGlossary,
      equations: PAPER.equations,
      algorithm1: PAPER.algorithm1,
      figureSummaries: PAPER.figureSummaries,
      tableMetadata: {
        table1Motus50Tasks: {
          label: "Table 1",
          title: "Comparison of execution rules on the frozen Motus backbone",
          scope: "All 50 RoboTwin 2.0 tasks (50 paired episodes per task)",
          units: { sr: "%", policyCalls: "calls/episode", execHorizon: "steps", episodeTimeS: "seconds", fir: "%" },
        },
        table2FeedbackSources: {
          label: "Table 2",
          title: "Comparison of execution feedback sources on frozen Motus",
          scope: "Fixed H = 16 with two-check persistence (q = 2)",
          units: { sr: "%", fir: "%", recall: "%" },
        },
        table3CrossBackbone: {
          label: "Table 3",
          title: "Transfer of GuardWAM across frozen WAM architectures (Motus and τ₀-WM / tau0-WM)",
          scope: "Same backbone and control rate per block; modelTimeS sums policy, rollout, encoding, and scoring",
          units: { sr: "%", policyCalls: "calls/episode", wallTimeS: "seconds", modelTimeS: "seconds" },
        },
        fig5Perturbations12Tasks: {
          label: "Figure 5",
          title: "Robustness under physical perturbations and distribution shifts",
          scope: "12-task diagnostic subset across six controlled perturbation and shift conditions",
          units: { openLoopH16: "%", singleFuture: "%", guardWAM: "%", gainVsOpenLoopPp: "percentage points" },
        },
      },
      tables: PAPER.tables,
      keyDesignAblations: {
        secRef: "Sec. 4.3",
        aurocSummary: "0.76 AUROC",
        preExecutionFailureAUROC: 0.76,
        sharedCacheTimeSavedSecondsPerEpisode: 10.6,
        spreadNormalizationFirReductionPercent: { without: 8.3, with: 4.2 },
        twoStepPersistenceFirReductionPercent: { without: 9.2, with: 4.2 },
        staleContinuationAfterPerturbationSteps: { openLoopH16: 7.5, guardWAM: 2.1, reductionFactor: 3.57 },
        uncheckedHorizonSweepEndpoints: {
          h16: { srPercent: 87.0, episodeTimeSeconds: 46.8 },
          h2: { srPercent: 89.8, episodeTimeSeconds: 90.5 },
        },
        bestCheckedFixedHorizonSweep: {
          horizonH: 6,
          srPercent: 91.4,
          episodeTimeSeconds: 63.5,
          guardWamSrAdvantagePp: 3.0,
          guardWamSpeedAdvantageSeconds: 5.9,
        },
      },
      qualitativeResults: PAPER.qualitativeResults,
      relatedWorkComparison: PAPER.relatedWorkComparison,
      faqs: PAPER.faqs,
      bibtex: PAPER.bibtex,
      citations: PAPER.citations,
    },
  };

  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
};
