import agents from "@/content/posts/agents-are-just-string-concatenation.md";
import frontier from "@/content/posts/frontier.md";
import lucky from "@/content/posts/lucky.md";
import waymo from "@/content/posts/waymo.md";
import spelling from "@/content/posts/spelling-mistakes.md";
import type { Post } from "./types";

export const posts: Post[] = [lucky, frontier, waymo, spelling, agents];

export const postPath = (slug: string) => `/blog/${slug}/`;
