import { StrictMode } from "react";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { App } from "./App";
import { PostPage } from "./blog/PostPage";
import { NotFound } from "./NotFound";
import { postPath } from "./blog/posts";
import { loadPreviewPosts } from "./blog/previews";
import { cardFor, ogCards as listedCards, postFor, postHead, previewHead } from "./routes";

export { routes } from "./routes";

const previewPosts = await loadPreviewPosts();

export const ogCards = [...listedCards, ...previewPosts.map(cardFor)];

/** Unlisted preview pages: the 404 body with the post's share tags. */
export const previewPages = previewPosts.map((post) => ({ route: postPath(post.slug), head: previewHead(post) }));

/** HTML for a route, plus head tags to swap in (none for the homepage). */
export function render(path: string): { html: string; head?: string } {
  const post = postFor(path);
  const page = post ? <PostPage post={post} /> : <App />;
  return {
    html: renderToString(<StrictMode>{page}</StrictMode>),
    head: post ? postHead(post) : undefined,
  };
}

// Static only: the 404 page ships no JavaScript.
export function renderNotFound() {
  return renderToStaticMarkup(<NotFound />);
}
