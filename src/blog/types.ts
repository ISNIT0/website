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
  date: string;
  /** Share-card picture in scripts/og/ (frontmatter `card`); defaults to the portrait. */
  cardImage?: string;
  /** False when the share card should show only the title (frontmatter `card_dek: false`). */
  cardDek: boolean;
  /** The share card's own subtitle (frontmatter `card_dek: <text>`, `\n` for a line break); defaults to dek. */
  cardText?: string;
  readingMinutes: number;
  toc: TocItem[];
  blocks: Block[];
};
