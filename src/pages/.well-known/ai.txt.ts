import type { APIRoute } from "astro";
import { buildAiTxt } from "../../lib/ai-brief-content";
import { resolveSiteUrl } from "../../data/paper";

export const GET: APIRoute = ({ site }) => {
  const siteUrl = resolveSiteUrl(site);
  return new Response(buildAiTxt(siteUrl), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
};
