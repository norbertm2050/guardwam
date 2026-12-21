import type { APIRoute } from "astro";
import { buildEvidenceComparisons, PAPER, resolveSiteUrl } from "../data/paper";

export const GET: APIRoute = ({ site }) => {
  const siteUrl = resolveSiteUrl(site);
  const payload = {
    schemaVersion: "1.0",
    canonicalUrl: `${siteUrl}/`,
    lastModified: PAPER.lastModified,
    title: PAPER.title,
    shortName: PAPER.shortName,
    manuscriptYear: PAPER.year,
    authors: PAPER.authorDisplay,
    codeAvailability: PAPER.codeStatement,
    oneLinePitch: PAPER.oneLinePitch,
    compatibilityRequirements: PAPER.compatibilityRequirements,
    hyperparameters: PAPER.hyperparameters,
    evidenceComparisons: buildEvidenceComparisons(siteUrl),
    keyAblations: {
      secRef: "Sec. 4.3",
      preExecutionFailureAUROC: 0.76,
      diagnosticNormalizedTauU: 0.57,
      sharedCacheTimeSavedS: 10.6,
      spreadNormFirPercent: { without: 8.3, with: 4.2 },
      twoStepPersistenceFirPercent: { without: 9.2, with: 4.2 },
      staleStepsAfterPerturbation: { openLoopH16: 7.5, guardWAM: 2.1 },
      perturbationRecovery12Tasks: PAPER.tables.fig5Perturbations12Tasks,
      qualitativeTasks: ["Mug Hanging", "Bread Placement"],
    },
    anchors: {
      figures: Object.fromEntries(PAPER.figureSummaries.map((f) => [f.id, `${siteUrl}/${f.anchor}`])),
      tables: {
        notation: `${siteUrl}/#table-notation`,
        table1: `${siteUrl}/#table-1`,
        table2: `${siteUrl}/#table-2`,
        table3: `${siteUrl}/#table-3`,
        perturbation: `${siteUrl}/#table-perturbation`,
        relatedWork: `${siteUrl}/#table-related-work`,
      },
      equations: Object.fromEntries(PAPER.equations.map((e) => [e.id, `${siteUrl}/${e.anchor}`])),
      faqs: Object.fromEntries(PAPER.faqs.map((f) => [f.id, `${siteUrl}/#${f.id}`])),
    },
    endpoints: {
      html: `${siteUrl}/`,
      zhHtml: `${siteUrl}/zh/`,
      markdown: `${siteUrl}/paper.md`,
      zhMarkdown: `${siteUrl}/paper-zh.md`,
      fullJson: `${siteUrl}/paper-summary.json`,
      bibtex: `${siteUrl}/guardwam.bib`,
      llmsTxt: `${siteUrl}/llms.txt`,
    },
  };

  return new Response(JSON.stringify(payload), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
};
