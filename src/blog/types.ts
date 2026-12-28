export type TocItem = { id: string; label: string; depth: number; eyebrow?: string };

export type Block =
  | { type: "html"; html: string }
  | { type: "code"; lang: string; code: string; html: string; output?: string }
  | { type: "agent-loop" }
  | { type: "token-filter" };

export type Post = {
  slug: string;
  title: string;
  dek: string;
  /** False when the post has no subtitle; dek is then only the share description. */
  showDek: boolean;
  /** Share text: meta descriptions and the card subtitle (frontmatter `description`, `\n` for a card line break); defaults to dek. */
  description: string;
  date: string;
  /** Eyebrow label: "Essay" unless frontmatter `kind` says otherwise (e.g. "Story"). */
  kind: string;
  /** Share-card picture in scripts/og/ (frontmatter `card`); defaults to the portrait. */
  cardImage?: string;
  /** False when the share card should show only the title (frontmatter `card_dek: false`). */
  cardDek: boolean;
  /** False when the opening paragraph should not get a drop cap (frontmatter `drop_cap: false`). */
  dropCap: boolean;
  readingMinutes: number;
  toc: TocItem[];
  blocks: Block[];
};
