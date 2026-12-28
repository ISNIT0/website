import { postPath, posts } from "./blog/posts";
import type { Post } from "./blog/types";
import { formatDate } from "./lib/articles";

const SITE = "https://simmsreeve.com";

/** Share cards for prerender.mjs to draw: written to out/og/<name>.png. */
export const cardFor = (p: Post) => ({
  name: p.slug,
  eyebrow: `${p.kind} · ${formatDate(p.date)}`,
  title: p.title,
  dek: p.cardDek ? p.description : undefined,
  image: p.cardImage,
});

export const ogCards = [
  {
    name: "home",
    eyebrow: "Technology, Politics, Optimism",
    title: "Joe Reeve",
    dek: "Technologist & Proactivist\nFormerly of ElevenLabs & Amplitude",
    big: true,
    footer: "simmsreeve.com",
  },
  ...posts.map(cardFor),
];

export const routes = ["/", ...posts.map((p) => postPath(p.slug))];

export function postFor(path: string): Post | undefined {
  const normalised = path.endsWith("/") ? path : `${path}/`;
  return posts.find((p) => postPath(p.slug) === normalised);
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Head tags for a post page. The homepage keeps the ones in index.html. */
export function postHead(post: Post) {
  return postHeadTags(post).join("\n    ");
}

/**
 * Head tags for an unlisted preview post: the 404 page's title, noindex, and only the
 * share tags, so a preview link pasted into a chat shows the card. No canonical or
 * structured data, and og:url is the bare URL (the key stays out of the page).
 */
export function previewHead(post: Post) {
  return [
    "<title>404: This page could not be found.</title>",
    '<meta name="robots" content="noindex, nofollow" />',
    ...postHeadTags(post).filter((t) => /^<meta (property="og:|name="twitter:)/.test(t)),
  ].join("\n    ");
}

function postHeadTags(post: Post) {
  const url = `${SITE}${postPath(post.slug)}`;
  const title = `${post.title} · Joe Reeve`;
  const image = `${SITE}/og/${post.slug}.png`;
  const description = post.description.replace(/\n/g, " ");
  const imageAlt = `${post.title}: ${description}`;
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:title" content="${esc(post.title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:site_name" content="Joe Reeve" />`,
    `<meta property="og:locale" content="en_GB" />`,
    `<meta property="og:type" content="article" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:type" content="image/png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(imageAlt)}" />`,
    `<meta property="article:published_time" content="${post.date}" />`,
    `<meta property="article:author" content="${SITE}/" />`,
    `<meta name="author" content="Joe Reeve" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(post.title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    `<meta name="twitter:image:alt" content="${esc(imageAlt)}" />`,
    `<script type="application/ld+json">${JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description,
      datePublished: post.date,
      image: image,
      author: { "@type": "Person", name: "Joe Reeve", url: `${SITE}/` },
      mainEntityOfPage: url,
      url,
    }).replace(/</g, "\\u003c")}</script>`,
  ];
}
