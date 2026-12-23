import type { APIRoute } from "astro";
import { buildAgentsJson } from "../lib/ai-brief-content";
import { resolveSiteUrl } from "../data/paper";

export const GET: APIRoute = ({ site }) => {
  const siteUrl = resolveSiteUrl(site);
  return new Response(JSON.stringify(buildAgentsJson(siteUrl), null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
};
