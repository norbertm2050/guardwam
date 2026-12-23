import type { APIRoute } from "astro";
import { buildAiBriefPayload } from "../lib/ai-brief-content";
import { buildEvidenceComparisons, resolveSiteUrl } from "../data/paper";

export const GET: APIRoute = ({ site }) => {
  const siteUrl = resolveSiteUrl(site);
  const payload = buildAiBriefPayload(
    siteUrl,
    buildEvidenceComparisons(siteUrl),
  );
  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
};
