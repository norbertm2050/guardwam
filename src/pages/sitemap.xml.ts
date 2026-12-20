import type { APIRoute } from "astro";
import { resolveSiteUrl } from "../data/paper";

export const GET: APIRoute = ({ site }) => {
  const siteUrl = resolveSiteUrl(site);
  const lastmod = new Date().toISOString().split("T")[0];
  const urls = [
    { loc: `${siteUrl}/`, priority: "1.0", changefreq: "weekly" },
    { loc: `${siteUrl}/zh/`, priority: "0.9", changefreq: "weekly" },
    { loc: `${siteUrl}/llms.txt`, priority: "0.9", changefreq: "weekly" },
    { loc: `${siteUrl}/llms-full.txt`, priority: "0.9", changefreq: "weekly" },
    { loc: `${siteUrl}/paper.md`, priority: "0.9", changefreq: "weekly" },
    { loc: `${siteUrl}/paper-summary.json`, priority: "0.8", changefreq: "weekly" },
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
};
