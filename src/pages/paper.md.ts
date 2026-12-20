import type { APIRoute } from "astro";
import { buildFullMarkdown, resolveSiteUrl } from "../data/paper";

export const GET: APIRoute = ({ site }) => {
  const siteUrl = resolveSiteUrl(site);
  return new Response(buildFullMarkdown(siteUrl), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
    },
  });
};
