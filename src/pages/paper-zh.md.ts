import type { APIRoute } from "astro";
import { resolveSiteUrl } from "../data/paper";
import { buildChineseMarkdown } from "../data/paper-zh";

export const GET: APIRoute = ({ site }) => {
  const siteUrl = resolveSiteUrl(site);
  return new Response(buildChineseMarkdown(siteUrl), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
    },
  });
};
