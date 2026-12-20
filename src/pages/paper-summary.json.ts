import type { APIRoute } from "astro";
import { PAPER, resolveSiteUrl } from "../data/paper";

export const GET: APIRoute = ({ site }) => {
  const siteUrl = resolveSiteUrl(site);
  const payload = {
    schemaVersion: "1.0",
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
      codeAvailability: PAPER.codeStatement,
      keywords: PAPER.keywords,
      oneLinePitch: PAPER.oneLinePitch,
      plainLanguageSummary: PAPER.plainLanguageSummary,
      abstract: PAPER.abstract,
      headlineMetrics: PAPER.headlineMetrics,
      innovations: PAPER.innovations,
      hyperparameters: PAPER.hyperparameters,
      tables: PAPER.tables,
      keyDesignAblations: {
        preExecutionFailureAUROC: 0.76,
        sharedCacheTimeSavedSecondsPerEpisode: 10.6,
        spreadNormalizationFirReductionPercent: { without: 8.3, with: 4.2 },
        twoStepPersistenceFirReductionPercent: { without: 9.2, with: 4.2 },
        staleContinuationAfterPerturbationSteps: { openLoopH16: 7.5, guardWAM: 2.1 },
        bestCheckedFixedHorizonSweep: {
          horizonH: 6,
          srPercent: 91.4,
          episodeTimeSeconds: 63.5,
          guardWamSrAdvantagePp: 3.0,
          guardWamSpeedAdvantageSeconds: 5.9,
        },
      },
      algorithm1: PAPER.algorithm1,
      faqs: PAPER.faqs,
    },
  };

  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
};
