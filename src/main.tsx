import { StrictMode, type ReactNode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./index.css";
import { hasPreviewKey, previewFor } from "./blog/previews";
import { startGlass } from "./lib/glass";
import { startMeta } from "./lib/meta";

// The cookie question below is only about Meta: this stays cookieless for everyone, with a sample of visits recorded for replay.
startGlass(false);

const root = document.getElementById("root")!;
// Production pages arrive prerendered; dev serves the bare shell, whose only child is
// the <!--app-html--> placeholder comment, so look for an element, not any node.
const isPrerendered = () => root.firstElementChild !== null;

async function page(): Promise<ReactNode | null> {
  // Unlisted post: the prerendered page is the 404, swapped for the post only with the key.
  const preview = previewFor(location.pathname);
  if (preview) {
    if (!hasPreviewKey(location.search)) {
      if (isPrerendered()) return null;
      const { NotFound } = await import("./NotFound");
      return <NotFound />;
    }
    const [{ PostPage }, { default: post }] = await Promise.all([import("./blog/PostPage"), preview()]);
    document.title = `${post.title} · Joe Reeve`;
    root.replaceChildren();
    return <PostPage post={post} preview />;
  }
  // Blog code (and post content) loads only on blog pages.
  if (location.pathname.startsWith("/blog/")) {
    const [{ PostPage }, { postFor }] = await Promise.all([import("./blog/PostPage"), import("./routes")]);
    const post = postFor(location.pathname);
    if (post) return <PostPage post={post} />;
  }
  const { App } = await import("./App");
  return <App />;
}

const content = await page();

if (content) {
  const app = <StrictMode>{content}</StrictMode>;
  if (isPrerendered()) hydrateRoot(root, app);
  else createRoot(root).render(app);
}

// Last, so the page is there before the question about it.
startMeta();
