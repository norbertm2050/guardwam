import type { APIRoute } from "astro";
import { buildAiBriefPayload } from "../lib/ai-brief-content";
import {
  buildEndpoints,
  buildEvidenceComparisons,
  PAPER,
  resolveSiteUrl,
} from "../data/paper";

export const GET: APIRoute = ({ site }) => {
  const siteUrl = resolveSiteUrl(site);
  const endpoints = buildEndpoints(siteUrl);
  const payload = {
    schemaVersion: "1.4",
    lastUpdated: PAPER.lastModified,
    canonicalUrl: `${siteUrl}/`,
    endpoints,
    aiBrief: buildAiBriefPayload(siteUrl, buildEvidenceComparisons(siteUrl)),
    paper: {
      shortName: PAPER.shortName,
      title: PAPER.title,
      authors: PAPER.authorDisplay,
      manuscriptYear: PAPER.year,
      sitePublished: PAPER.sitePublished,
      lastModified: PAPER.lastModified,
      codeAvailability: PAPER.codeStatement,
      keywords: PAPER.keywords,
      oneLinePitch: PAPER.oneLinePitch,
      plainLanguageSummary: PAPER.plainLanguageSummary,
      abstract: PAPER.abstract,
      compatibilityRequirements: PAPER.compatibilityRequirements,
      mainContributions: PAPER.mainContributions,
      headlineMetrics: PAPER.headlineMetrics,
      evidenceComparisons: buildEvidenceComparisons(siteUrl),
      innovations: PAPER.innovations,
      experimentalSetup: PAPER.experimentalSetup,
      hyperparameters: PAPER.hyperparameters,
      symbolGlossary: PAPER.symbolGlossary,
      equations: PAPER.equations.map((e) => ({
        ...e,
        url: `${siteUrl}/${e.anchor}`,
      })),
      algorithm1: PAPER.algorithm1,
      figureSummaries: PAPER.figureSummaries.map((f) => ({
        ...f,
        url: `${siteUrl}/${f.anchor}`,
      })),
      tableMetadata: {
        tableNotation: {
          label: "Notation Glossary",
          url: `${siteUrl}/#table-notation`,
          title: "Notation and ASCII/PDF alias reference for GuardWAM",
        },
        table1Motus50Tasks: {
          label: "Table 1",
          url: `${siteUrl}/#table-1`,
          title: "Comparison of execution rules on the frozen Motus backbone",
          scope: "All 50 RoboTwin 2.0 tasks (50 paired episodes per task)",
          units: {
            sr: "%",
            policyCalls: "calls/episode",
            execHorizon: "steps",
            episodeTimeS: "seconds",
            fir: "%",
          },
        },
        table2FeedbackSources: {
          label: "Table 2",
          url: `${siteUrl}/#table-2`,
          title: "Comparison of execution feedback sources on frozen Motus",
          scope: "Fixed H = 16 with two-check persistence (q = 2)",
          units: { sr: "%", fir: "%", recall: "%" },
        },
        table3CrossBackbone: {
          label: "Table 3",
          url: `${siteUrl}/#table-3`,
          title:
            "Transfer of GuardWAM across frozen WAM architectures (Motus and τ₀-WM / tau0-WM)",
          scope:
            "Same backbone and control rate per block; modelTimeS sums policy, rollout, encoding, and scoring",
          units: {
            sr: "%",
            policyCalls: "calls/episode",
            wallTimeS: "seconds",
            modelTimeS: "seconds",
          },
        },
        fig5Perturbations12Tasks: {
          label: "Figure 5",
          url: `${siteUrl}/#table-perturbation`,
          title:
            "Robustness under physical perturbations and distribution shifts",
          scope:
            "12-task diagnostic subset across six controlled perturbation and shift conditions",
          units: {
            openLoopH16: "%",
            singleFuture: "%",
            guardWAM: "%",
            gainVsOpenLoopPp: "percentage points",
          },
        },
        relatedWorkComparison: {
          label: "Related Work Comparison",
          url: `${siteUrl}/#table-related-work`,
          title:
            "Positioning GuardWAM against related robotic execution and WAM monitoring paradigms",
        },
      },
      tables: PAPER.tables,
      keyDesignAblations: {
        secRef: "Sec. 4.3",
        aurocSummary: "0.76 AUROC",
        preExecutionFailureAUROC: 0.76,
        diagnosticNormalizedTauU: 0.57,
        sharedCacheTimeSavedSecondsPerEpisode: 10.6,
        spreadNormalizationFirReductionPercent: { without: 8.3, with: 4.2 },
        twoStepPersistenceFirReductionPercent: { without: 9.2, with: 4.2 },
        staleContinuationAfterPerturbationSteps: {
          openLoopH16: 7.5,
          guardWAM: 2.1,
          reductionFactor: 3.57,
        },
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
      faqs: PAPER.faqs.map((f) => ({
        ...f,
        url: `${siteUrl}/#${f.id}`,
      })),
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
