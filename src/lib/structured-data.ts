import { PAPER } from "../data/paper";
import { PAPER_ZH } from "../data/paper-zh";

export interface PageMeta {
  title: string;
  description: string;
  ogImageUrl: string;
  ogImageAlt: string;
}

/**
 * Shared JSON-LD scholarly graph builder for English and Chinese pages.
 * Keeps canonical identity (`#scholarly-article` and all 17 `#bib-*` citations)
 * strictly identical across languages, while localizing only the WebPage and
 * FAQPage nodes.
 */
export function buildStructuredData(
  siteUrl: string,
  lang: "en" | "zh",
  pageMeta: PageMeta,
) {
  const enUrl = `${siteUrl}/`;
  const pageUrl = lang === "en" ? enUrl : `${siteUrl}/zh/`;
  const inLanguage = lang === "en" ? "en" : "zh-CN";
  const faqs = lang === "en" ? PAPER.faqs : PAPER_ZH.faqs;
  const pageKeywords =
    lang === "en" ? PAPER.keywords.join(", ") : PAPER_ZH.keywords.join(", ");

  const markdownUrl = `${siteUrl}/paper.md`;
  const zhMarkdownUrl = `${siteUrl}/paper-zh.md`;
  const factsJsonUrl = `${siteUrl}/paper-facts.json`;
  const jsonUrl = `${siteUrl}/paper-summary.json`;
  const bibUrl = `${siteUrl}/guardwam.bib`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: enUrl,
        name: `${PAPER.shortName} Project Page`,
        description: PAPER.oneLinePitch,
        inLanguage: ["en", "zh-CN"],
      },
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: pageMeta.title,
        description: pageMeta.description,
        keywords: pageKeywords,
        inLanguage,
        datePublished: PAPER.sitePublished,
        dateModified: PAPER.lastModified,
        isPartOf: { "@id": `${siteUrl}/#website` },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: pageMeta.ogImageUrl,
          width: 1200,
          height: 630,
          caption: pageMeta.ogImageAlt,
        },
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ['[data-speakable="tldr"]', '[data-speakable="abstract"]'],
        },
        mainEntity: { "@id": `${siteUrl}/#scholarly-article` },
        hasPart: [{ "@id": `${pageUrl}#faq` }],
      },
      {
        "@type": "ScholarlyArticle",
        "@id": `${siteUrl}/#scholarly-article`,
        headline: PAPER.title,
        alternativeHeadline: PAPER.oneLinePitch,
        name: PAPER.title,
        abstract: PAPER.abstract,
        description: PAPER.metaDescription,
        inLanguage: "en",
        datePublished: PAPER.year,
        dateModified: PAPER.lastModified,
        isAccessibleForFree: true,
        keywords: PAPER.keywords.join(", "),
        image: {
          "@type": "ImageObject",
          url: `${siteUrl}/og-image.png`,
          width: 1200,
          height: 630,
          caption:
            "Overview of GuardWAM: frozen WAM fixed-action future sampling, horizon selection, and spread-normalized online verification",
        },
        url: enUrl,
        mainEntityOfPage: { "@id": `${enUrl}#webpage` },
        associatedMedia: [
          {
            "@type": "MediaObject",
            name: "GuardWAM Markdown research digest",
            contentUrl: markdownUrl,
            encodingFormat: "text/markdown",
            inLanguage: "en",
          },
          {
            "@type": "MediaObject",
            name: "GuardWAM compact facts JSON summary",
            contentUrl: factsJsonUrl,
            encodingFormat: "application/json",
            inLanguage: "en",
          },
          {
            "@type": "MediaObject",
            name: "GuardWAM full structured research summary",
            contentUrl: jsonUrl,
            encodingFormat: "application/json",
            inLanguage: "en",
          },
          {
            "@type": "MediaObject",
            name: "GuardWAM anonymous BibTeX citation",
            contentUrl: bibUrl,
            encodingFormat: "BibTeX",
            inLanguage: "en",
          },
          {
            "@type": "MediaObject",
            name: "GuardWAM Chinese Markdown summary",
            contentUrl: zhMarkdownUrl,
            encodingFormat: "text/markdown",
            inLanguage: "zh-CN",
          },
        ],
        about: [
          { "@type": "Thing", name: "World Action Models", alternateName: "WAM" },
          { "@type": "Thing", name: "Robotic Manipulation" },
          { "@type": "Thing", name: "Closed-Loop Control" },
          { "@type": "Thing", name: "Action Chunking" },
          { "@type": "Thing", name: "Training-Free Adaptive Execution" },
        ],
        mentions: [
          {
            "@type": "SoftwareApplication",
            name: "Motus",
            description:
              "Unified latent action world model evaluated frozen at 10 Hz with H_a = 16.",
            url: "https://arxiv.org/abs/2512.13030",
          },
          {
            "@type": "SoftwareApplication",
            name: "τ₀-WM",
            alternateName: ["τ0-WM", "tau0-WM"],
            description:
              "Unified video-action world model evaluated frozen for cross-backbone transfer.",
            url: "https://arxiv.org/abs/2606.01027",
          },
          {
            "@type": "Dataset",
            name: "RoboTwin 2.0",
            description:
              "50-task bimanual robotic manipulation benchmark with domain randomization.",
            url: "https://arxiv.org/abs/2506.18088",
          },
        ],
        citation: PAPER.citations.map((c) => ({
          "@type": "ScholarlyArticle",
          "@id": `${enUrl}#bib-${c.key}`,
          name: c.title,
          datePublished: String(c.year),
          ...(c.arxivId ? { identifier: c.arxivId } : {}),
          creditText: `${c.authors} (${c.year}). ${c.venue}`,
          ...(c.url ? { url: c.url } : {}),
        })),
      },
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        url: pageUrl,
        inLanguage,
        isPartOf: { "@id": `${pageUrl}#webpage` },
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          "@id": `${pageUrl}#${faq.id}`,
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  };
}
