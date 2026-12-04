"use client";

// The Second Wave: the publish switch for /second-wave, and one ready-to-post
// X post per chapter (exact text, the two page images, the reply with the
// chapter link). Saving commits second-wave.json, which redeploys the site.
//
// The essay text is read through the GitHub API, so it isn't bundled into
// this public admin page.

import { useEffect, useState } from "react";
import { AdminHeader, SaveBar } from "@/components/admin/AdminChrome";
import { useAdminSession } from "@/components/admin/AdminGate";
import { usePublish } from "@/components/admin/usePublish";
import { readJson } from "@/lib/github";
import type { Essay } from "@/data/second-wave";

const ESSAY_PATH = "src/data/second-wave.json";

function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      onClick={() => {
        void navigator.clipboard.writeText(text).then(() => {
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        });
      }}
      className="rounded-full border border-black/15 px-3 py-1 text-xs font-semibold hover:border-zinc-50"
    >
      {done ? "Copied" : label}
    </button>
  );
}

export default function EssayAdmin() {
  const { token } = useAdminSession();
  const { state, publish, reset } = usePublish();
  const [essay, setEssay] = useState<Essay | null>(null);
  const [loaded, setLoaded] = useState("");
  const [problem, setProblem] = useState("");

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const data = await readJson<Essay>(token, ESSAY_PATH);
        if (cancelled) return;
        setEssay(data);
        setLoaded(JSON.stringify(data));
      } catch (e) {
        if (!cancelled) setProblem(`Could not load the essay: ${String(e)}`);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const busy = state.phase === "saving" || state.phase === "deploying";

  async function save() {
    if (!essay) return;
    setProblem("");
    reset();
    const ok = await publish(
      [{ path: ESSAY_PATH, json: essay }],
      essay.published ? "Publish The Second Wave" : "Update The Second Wave (hidden)"
    );
    if (ok) setLoaded(JSON.stringify(essay));
  }

  if (!essay) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16">
        <AdminHeader title="The Second Wave" />
        <p className="text-sm text-zinc-500">{problem || "Loading…"}</p>
      </div>
    );
  }

  const chapters = essay.chapters.filter((c) => c.x);

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <AdminHeader title="The Second Wave" />

      <section className="rounded-2xl border border-black/10 bg-card p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-semibold">
              /second-wave is {essay.published ? "public" : "hidden"}
            </p>
            <p className="mt-1 text-sm text-zinc-500">
              Hidden means the page and its X image route are a 404 for
              everyone. The text is still in the public GitHub repo.
            </p>
          </div>
          <button
            role="switch"
            aria-checked={essay.published}
            onClick={() => setEssay({ ...essay, published: !essay.published })}
            className={`relative h-7 w-12 shrink-0 rounded-full transition ${
              essay.published ? "bg-zinc-50" : "bg-zinc-700"
            }`}
          >
            <span
              className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${
                essay.published ? "left-6" : "left-1"
              }`}
            />
          </button>
        </div>
      </section>

      <h2 className="mt-12 text-xl font-bold">X posts, one per chapter</h2>
      <p className="mt-2 text-sm text-zinc-500">
        Post the text with both images, then reply with the chapter link. Paste
        the post&apos;s URL here so it&apos;s tracked.
      </p>

      <div className="mt-6 flex flex-col gap-8">
        {chapters.map((chapter, n) => {
          const x = chapter.x!;
          const images = [1, 2].map((i) => `/second-wave/x/${chapter.id}-${i}.png`);
          return (
            <section
              key={chapter.id}
              className="rounded-2xl border border-black/10 p-6"
            >
              <p className="text-xs font-medium uppercase tracking-widest text-zinc-500">
                Part {n + 1} · {chapter.title}
                {x.postedUrl ? " · posted" : ""}
              </p>
              <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-card p-4 font-sans text-sm">
                {x.text}
              </pre>
              <p className="mt-1 text-xs text-zinc-500">{x.text.length}/280</p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {images.map((src) => (
                  <a key={src} href={src} download className="block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt=""
                      className="w-full rounded-lg border border-black/10"
                    />
                  </a>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <CopyButton text={x.text} label="Copy post" />
                <a
                  href={`https://x.com/intent/post?text=${encodeURIComponent(x.text)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-zinc-50 px-3 py-1 text-xs font-semibold text-white"
                >
                  Open in X
                </a>
                <CopyButton text={x.reply} label="Copy reply with link" />
              </div>
              <label className="mt-4 block text-xs text-zinc-500">
                Posted URL
                <input
                  value={x.postedUrl}
                  placeholder="https://x.com/RicaV42/status/…"
                  onChange={(e) =>
                    setEssay({
                      ...essay,
                      chapters: essay.chapters.map((c) =>
                        c.id === chapter.id
                          ? { ...c, x: { ...x, postedUrl: e.target.value } }
                          : c
                      ),
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-zinc-50"
                />
              </label>
              {x.postedUrl && (
                <a
                  href={x.postedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-xs underline"
                >
                  Open the post
                </a>
              )}
            </section>
          );
        })}
      </div>

      <SaveBar
        label="Save and publish"
        busy={busy}
        onSave={() => void save()}
        state={state}
        problem={problem}
        dirty={JSON.stringify(essay) !== loaded}
      />
    </div>
  );
}
