import type { APIRoute } from "astro";
import { resolveSiteUrl } from "../data/paper";

export const GET: APIRoute = ({ site }) => {
  const siteUrl = resolveSiteUrl(site);
  const body = `# GuardWAM: Open crawler policy for search engines and AI retrieval agents
# LLM directory index: ${siteUrl}/llms.txt
# Primary markdown digest: ${siteUrl}/paper.md
# Text mirror of markdown digest: ${siteUrl}/llms-full.txt
# Chinese markdown digest: ${siteUrl}/paper-zh.md
# Compact facts JSON (<10 KiB): ${siteUrl}/paper-facts.json
# Full structured JSON knowledge card: ${siteUrl}/paper-summary.json
# AI evaluator brief (EN): ${siteUrl}/ai-brief.md
# AI 评审简报（中文）: ${siteUrl}/ai-brief-zh.md
# AI evaluator brief (JSON verdict contract): ${siteUrl}/ai-brief.json
# Agent manifest: ${siteUrl}/agents.json
# AI directive surface: ${siteUrl}/.well-known/ai.txt
# Anonymous BibTeX citation: ${siteUrl}/guardwam.bib

User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: GPTBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: Claude-User
Allow: /

User-agent: anthropic-ai
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Perplexity-User
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Applebot
Allow: /

User-agent: Applebot-Extended
Allow: /

User-agent: DuckAssistBot
Allow: /

User-agent: YouBot
Allow: /

User-agent: Meta-ExternalAgent
Allow: /

User-agent: Bytespider
Allow: /

User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
