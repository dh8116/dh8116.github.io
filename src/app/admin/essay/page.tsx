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
const SITE = "https://dh8116.github.io";
const OUTREACH_COMMAND = "continue-outreach: Second Wave launch";
const GROUPS: [string, string][] = [
  ["warm", "Warm contacts"],
  ["cited", "Cited in a chapter"],
  ["sf", "SF amplifiers"],
];
const STATUSES = ["todo", "drafted", "sent", "replied", "skip"];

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

      <h2 className="mt-12 text-xl font-bold">Launch checklist</h2>
      <ul className="mt-4 flex flex-col gap-2">
        {essay.checklist.map((item) => (
          <li key={item.id} className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              checked={item.done}
              onChange={() =>
                setEssay({
                  ...essay,
                  checklist: essay.checklist.map((c) =>
                    c.id === item.id ? { ...c, done: !c.done } : c
                  ),
                })
              }
              className="mt-0.5 h-4 w-4 accent-zinc-50"
            />
            <span className={item.done ? "text-zinc-600 line-through" : ""}>
              <span className="mr-2 font-mono text-xs text-zinc-500">{item.date}</span>
              {item.label}
            </span>
          </li>
        ))}
      </ul>

      <h2 className="mt-12 text-xl font-bold">Teaser ({essay.teaser.date})</h2>
      <section className="mt-4 rounded-2xl border border-black/10 p-6">
        <p className="text-xs text-zinc-500">Plain text, no images.</p>
        <pre className="mt-2 whitespace-pre-wrap rounded-lg bg-card p-4 font-sans text-sm">
          {essay.teaser.text}
        </pre>
        <p className="mt-1 text-xs text-zinc-500">{essay.teaser.text.length}/280</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <CopyButton text={essay.teaser.text} label="Copy teaser" />
          <a
            href={`https://x.com/intent/post?text=${encodeURIComponent(essay.teaser.text)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-zinc-50 px-3 py-1 text-xs font-semibold text-white"
          >
            Open in X
          </a>
        </div>
        <label className="mt-4 block text-xs text-zinc-500">
          Posted URL
          <input
            value={essay.teaser.postedUrl}
            onChange={(e) =>
              setEssay({ ...essay, teaser: { ...essay.teaser, postedUrl: e.target.value } })
            }
            className="mt-1 w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-zinc-50"
          />
        </label>
      </section>

      <h2 className="mt-12 text-xl font-bold">Outreach list</h2>
      <p className="mt-2 text-sm text-zinc-500">
        One personal line and the chapter link, no ask to share. A static site
        can&apos;t send messages, so run the command below in a Claude session:
        it finds more people, drafts, and sends after you approve.
      </p>
      <div className="mt-3">
        <CopyButton text={OUTREACH_COMMAND} label={`Copy "${OUTREACH_COMMAND}"`} />
      </div>
      {GROUPS.map(([group, heading]) => (
        <div key={group} className="mt-6">
          <h3 className="text-sm font-semibold uppercase tracking-widest text-zinc-500">
            {heading}
          </h3>
          <div className="mt-3 flex flex-col gap-3">
            {essay.outreach
              .map((row, i) => ({ row, i }))
              .filter(({ row }) => row.group === group)
              .map(({ row, i }) => {
                const update = (patch: Partial<typeof row>) =>
                  setEssay({
                    ...essay,
                    outreach: essay.outreach.map((r, j) => (j === i ? { ...r, ...patch } : r)),
                  });
                const message = `${row.draft} ${SITE}/second-wave#${row.chapter}`;
                return (
                  <div key={i} className="rounded-xl border border-black/10 p-4 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p>
                        <span className="font-semibold">{row.name}</span>
                        <span className="ml-2 text-zinc-500">{row.handle || "handle needed"}</span>
                      </p>
                      <select
                        value={row.status}
                        onChange={(e) => update({ status: e.target.value })}
                        className="rounded-md border border-black/15 bg-white px-2 py-1 text-xs"
                      >
                        {STATUSES.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                    <textarea
                      value={row.draft}
                      rows={2}
                      onChange={(e) => update({ draft: e.target.value })}
                      className="mt-2 w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm"
                    />
                    <div className="mt-2 flex items-center gap-3">
                      <CopyButton text={message} label="Copy message + link" />
                      <span className="text-xs text-zinc-500">sends {row.chapter}</span>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      ))}
      <button
        onClick={() =>
          setEssay({
            ...essay,
            outreach: [
              ...essay.outreach,
              { name: "New person", handle: "", group: "sf", chapter: "chapter-1", draft: "", status: "todo" },
            ],
          })
        }
        className="mt-4 rounded-full border border-black/15 px-3 py-1 text-xs font-semibold"
      >
        Add a person
      </button>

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
