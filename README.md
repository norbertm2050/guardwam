# GuardWAM: Training-Free Adaptive Execution for World Action Models

Bilingual (English `/` + 中文 `/zh/`) academic project page built with [Astro](https://astro.build/) based on [Roman Hauksson's Academic Project Page Template](https://github.com/RomanHauksson/academic-project-astro-template), hosted on GitHub Pages at `https://guardwam.219214.xyz`.

## Endpoints

- **English Canonical Page:** `https://guardwam.219214.xyz/`
- **Chinese Page (中文解读):** `https://guardwam.219214.xyz/zh/`
- **LLM Directory Index:** `https://guardwam.219214.xyz/llms.txt`
- **Full Markdown Digest:** `https://guardwam.219214.xyz/llms-full.txt` & `https://guardwam.219214.xyz/paper.md`
- **Structured JSON Card:** `https://guardwam.219214.xyz/paper-summary.json`
- **Sitemap & Robots:** `https://guardwam.219214.xyz/sitemap.xml` & `https://guardwam.219214.xyz/robots.txt`

## Cloudflare DNS Setup (DNS-Only / 灰云 — Recommended)

In Cloudflare DNS for `219214.xyz`:

| Type | Name | Target | Proxy status |
| :--- | :--- | :--- | :--- |
| `CNAME` | `guardwam` | `norbertm2050.github.io` | **DNS only (灰云 / 仅 DNS)** |

Using **DNS only (灰云)** lets GitHub Pages issue and auto-renew HTTPS certificates cleanly and ensures Cloudflare WAF / Bot Fight Mode never returns `403` to AI search crawlers (`OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`, `GPTBot`, `Googlebot`, `Bingbot`).

## Local Development

```bash
npm install
npm run dev
SITE_URL=https://guardwam.219214.xyz npm run build
```
