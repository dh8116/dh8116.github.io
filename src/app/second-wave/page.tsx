import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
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

  const written = essay.chapters.filter((c) => c.blocks.length > 0);

  return (
    <article className="font-serif mx-auto max-w-3xl px-6 py-20">
      <header data-shot="cover" className="pb-12">
        <p className="font-sans text-xs font-medium uppercase tracking-[0.2em] text-zinc-500">
          {site.name} · December 2026
        </p>
        <h1 className="mt-4 text-5xl font-bold tracking-tight text-zinc-50 sm:text-6xl">
          {essay.title}
        </h1>
        <p className="mt-5 text-xl leading-8 text-zinc-400 italic">
          {essay.subtitle}
        </p>

        <nav
          aria-label="Contents"
          className="mt-12 border-y border-black/10 py-6"
        >
          <p className="font-sans text-xs font-medium uppercase tracking-[0.2em] text-zinc-500">
            Contents
          </p>
          <ol className="mt-4 flex flex-col gap-2.5">
            {essay.chapters.map((chapter) => {
              const ready = chapter.blocks.length > 0;
              return (
                <li key={chapter.id} className="flex items-baseline gap-4">
                  <span className="w-24 shrink-0 font-sans text-sm text-zinc-500">
                    {chapter.label}
                  </span>
                  {ready ? (
                    <a
                      href={`#${chapter.id}`}
                      className="text-lg text-zinc-200 underline-offset-4 hover:underline"
                    >
                      {chapter.title}
                    </a>
                  ) : (
                    <span className="text-lg text-zinc-600">
                      {chapter.title}
                      <span className="ml-3 font-sans text-xs uppercase tracking-widest">
                        coming
                      </span>
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      </header>

      {written.map((chapter) => (
        <section
          key={chapter.id}
          id={chapter.id}
          className="scroll-mt-8 border-t border-black/10 pt-14 pb-6"
        >
          <p className="font-sans text-xs font-medium uppercase tracking-[0.2em] text-zinc-500">
            {chapter.label === "Introduction"
              ? chapter.label
              : `Chapter ${chapter.label}`}
          </p>
          <h2 className="mt-3 text-4xl font-bold tracking-tight text-zinc-50">
            {chapter.title}
          </h2>

          {chapter.blocks.map((block, i) => (
            <div
              key={i}
              data-shot={`${chapter.id}-${i + 1}`}
              className="mt-10"
            >
              <p className="text-2xl leading-9 font-semibold text-zinc-50">
                {block.headline}
              </p>
              {block.paragraphs.map((paragraph, j) => (
                <p key={j} className="mt-4 text-[1.2rem] leading-8 text-zinc-300">
                  {paragraph}
                </p>
              ))}
            </div>
          ))}
        </section>
      ))}

      <section className="mt-10 border-t border-black/10 pt-10">
        <h2 className="text-2xl font-bold text-zinc-50">About this essay</h2>
        <p className="mt-4 text-lg leading-8 text-zinc-300">{essay.note}</p>
        <h2 className="mt-10 text-2xl font-bold text-zinc-50">Sources</h2>
        <ol className="mt-4 list-decimal pl-6 font-sans text-sm leading-7 text-zinc-400">
          {essay.sources.map((source) => (
            <li key={source.url}>
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-zinc-50"
              >
                {source.label}
              </a>
            </li>
          ))}
        </ol>
      </section>

      <footer className="mt-10 border-t border-black/10 pt-8 font-sans text-sm text-zinc-500">
        <Link href="/blog" className="text-zinc-300 underline underline-offset-4">
          Other writing
        </Link>
      </footer>
    </article>
  );
}
