import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EssayArticle } from "@/components/essay/EssayArticle";
import { essay } from "@/data/second-wave";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: `${essay.title} — ${site.name}`,
  description: essay.subtitle,
  // Hidden until the admin switch publishes it.
  robots: essay.published ? "index, follow" : "noindex, nofollow",
  openGraph: {
    type: "article",
    title: essay.title,
    description: essay.subtitle,
    publishedTime: essay.date,
  },
};

export default function SecondWavePage() {
  // The switch lives in /admin/essay; until it's on, this route is a 404.
  if (!essay.published && !process.env.ESSAY_PREVIEW) notFound();

  return <EssayArticle essay={essay} />;
}
