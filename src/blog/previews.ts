import type { Post } from "./types";

/**
 * Unlisted posts: kept out of the feed, sitemap and post-to-post links. Each one's URL
 * is prerendered as the 404 page (noindex) carrying the post's share tags and card, so
 * a preview link unfurls in chats; the post itself loads, as its own chunk, only when
 * the URL carries ?preview=<PREVIEW_KEY>. The site repo is public, so this hides a
 * draft from visitors, not from someone reading the source.
 * To publish one, move its import into posts.ts and add it to the feed and sitemap.
 */
export const PREVIEW_KEY = "or4471";

const previews: Record<string, () => Promise<{ default: Post }>> = {
  "report-from-the-frontier": () => import("@/content/posts/report-from-the-frontier.md"),
};

// Same shape as postPath in posts.ts, which can't be imported here without pulling in every post.
const pathOf = (slug: string) => `/blog/${slug}/`;

/** Every preview post, loaded: for the build (share cards and tags), not the browser. */
export const loadPreviewPosts = () => Promise.all(Object.values(previews).map(async (load) => (await load()).default));

export function previewFor(path: string) {
  const normalised = path.endsWith("/") ? path : `${path}/`;
  return Object.entries(previews).find(([slug]) => pathOf(slug) === normalised)?.[1];
}

export const hasPreviewKey = (search: string) => new URLSearchParams(search).get("preview") === PREVIEW_KEY;
