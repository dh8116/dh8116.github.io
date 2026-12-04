// "The Second Wave", a long essay in chapters. The text lives in
// second-wave.json so /admin/essay can publish it and record the X posts
// through the GitHub API; this file owns the types and the X page layout.

import raw from "./second-wave.json";

export type EssayBlock = { headline: string; paragraphs: string[] };
export type XPost = { text: string; reply: string; postedUrl: string };
export type EssayChapter = {
  id: string;
  label: string;
  title: string;
  blocks: EssayBlock[];
  x?: XPost;
};
export type ChecklistItem = { id: string; date: string; label: string; done: boolean };
export type OutreachRow = {
  name: string;
  handle: string;
  // warm: already know me · cited: named in a chapter · sf: SF amplifiers.
  group: string;
  chapter: string;
  draft: string;
  status: string;
};
export type Essay = {
  published: boolean;
  teaser: { date: string; text: string; postedUrl: string };
  checklist: ChecklistItem[];
  outreach: OutreachRow[];
  title: string;
  subtitle: string;
  date: string;
  note: string;
  sources: { label: string; url: string }[];
  chapters: EssayChapter[];
};

export const essay: Essay = raw;

// The X version of a chapter: two dense pages of bold headings and short
// bullets. Part 1 carries the introduction too, so the first post stands alone.
export type CardSection = { heading: string; bullets: string[] };
export type CardPost = {
  id: string;
  title: string;
  highlight: string;
  pages: CardSection[][];
};

const SENTENCE = /(?<=[.!?])\s+(?=[A-Z"0-9])/;

function toSection(block: EssayBlock): CardSection {
  // Numbered calls stay whole; prose is cut into one bullet per sentence.
  const bullets = block.paragraphs.flatMap((p) =>
    /^\d+\./.test(p) ? [p] : p.split(SENTENCE)
  );
  return { heading: block.headline.replace(/\.$/, ""), bullets };
}

export function cardPost(chapter: EssayChapter): CardPost {
  const intro = essay.chapters.find((c) => c.id === "introduction");
  const blocks =
    chapter.id === "chapter-1" && intro
      ? [...intro.blocks, ...chapter.blocks]
      : chapter.blocks;
  const sections = blocks.map(toSection);
  const half = Math.ceil(sections.length / 2);
  const part = chapter.id.replace("chapter-", "");
  return {
    id: chapter.id,
    title: `The Second Wave, part ${part}:`,
    highlight: chapter.title.toLowerCase(),
    pages: [sections.slice(0, half), sections.slice(half)],
  };
}

export const xChapters = essay.chapters.filter((c) => c.x);
