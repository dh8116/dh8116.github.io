import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cardPost, essay, xChapters } from "@/data/second-wave";

// Source for the X images. Built only for a local preview (ESSAY_PREVIEW=1)
// or once the essay is public; each page is screenshotted on its own.
export const metadata: Metadata = {
  title: "The Second Wave — X pages",
  robots: "noindex, nofollow",
};

export default function SecondWaveCards() {
  if (!essay.published && !process.env.ESSAY_PREVIEW) notFound();

  return (
    <div className="flex flex-col items-center gap-16 bg-zinc-950 py-16">
      {xChapters.map(cardPost).map((post) =>
        post.pages.map((sections, i) => (
          <div
            key={`${post.id}-${i}`}
            data-card={`${post.id}-${i + 1}`}
            className="w-[630px] rounded-2xl border border-black/10 bg-white px-11 pt-11 pb-12 font-sans text-zinc-50"
            style={{ minHeight: 830 }}
          >
            {i === 0 && (
              <p className="mb-6 font-sans text-[22px] leading-snug font-medium">
                {post.title}{" "}
                <mark className="bg-[#fde68a] px-1 text-zinc-50">
                  {post.highlight}
                </mark>
              </p>
            )}
            {sections.map((section) => (
              <section key={section.heading} className="mb-5">
                <p className="text-[13.5px] font-bold">{section.heading}</p>
                <ul className="mt-1.5 list-disc pl-5 text-[12.5px] leading-[1.55] text-zinc-200">
                  {section.bullets.map((bullet) => (
                    <li key={bullet} className="mb-1">
                      {bullet}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ))
      )}
    </div>
  );
}
