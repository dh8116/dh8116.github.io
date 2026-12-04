import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EssayCards } from "@/components/essay/EssayCards";
import { essay } from "@/data/second-wave";

// Source for the X images. Built only for a local preview (ESSAY_PREVIEW=1)
// or once the essay is public; each page is screenshotted on its own.
export const metadata: Metadata = {
  title: "The Second Wave — X pages",
  robots: "noindex, nofollow",
};

export default function SecondWaveCards() {
  if (!essay.published && !process.env.ESSAY_PREVIEW) notFound();

  return <EssayCards essay={essay} />;
}
