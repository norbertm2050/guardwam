import type { APIRoute } from "astro";
import { buildAiBriefMarkdownZh } from "../lib/ai-brief-content";
import { resolveSiteUrl } from "../data/paper";

export const GET: APIRoute = ({ site }) => {
  const siteUrl = resolveSiteUrl(site);
  return new Response(buildAiBriefMarkdownZh(siteUrl), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
};
