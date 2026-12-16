"use client";

// The Second Wave: the publish switch for /second-wave, the essay text, a
// preview of the page and the X images, and one ready-to-post X post per
// chapter (exact text, the two page images, the reply with the chapter link).
// Saving commits second-wave.json, which redeploys the site; the deploy
// re-takes the X images from the new text.
//
// The essay text is read through the GitHub API, so it isn't bundled into
// this public admin page.

import { useEffect, useState } from "react";
import { AdminHeader, SaveBar } from "@/components/admin/AdminChrome";
import { useAdminSession } from "@/components/admin/AdminGate";
import { usePublish } from "@/components/admin/usePublish";
import { readJson } from "@/lib/github";
import { EssayArticle } from "@/components/essay/EssayArticle";
import { EssayCards } from "@/components/essay/EssayCards";
import type { Essay, EssayBlock } from "@/lib/essay";

const ESSAY_PATH = "src/data/second-wave.json";
const SITE = "https://dh8116.github.io";
const OUTREACH_COMMAND = "continue-outreach: Second Wave launch";
const GROUPS: [string, string][] = [
  ["warm", "Warm contacts"],
  ["cited", "Cited in a chapter"],
  ["sf", "SF amplifiers"],
];
const STATUSES = ["todo", "drafted", "sent", "replied", "skip"];
const TABS = [
  ["launch", "Launch"],
  ["text", "Edit text"],
  ["preview", "Preview"],
  ["cards", "X pages"],
] as const;
type Tab = (typeof TABS)[number][0];

// Paragraphs are edited as one textarea, split on blank lines. Empty ones are
// kept while typing so the text round-trips, and dropped when saving.
const PARAGRAPH_BREAK = /\n[ \t]*\n/;

function tidy(essay: Essay): Essay {
  return {
    ...essay,
    chapters: essay.chapters.map((c) => ({
      ...c,
      blocks: c.blocks.map((b) => ({
        headline: b.headline.trim(),
        paragraphs: b.paragraphs.map((t) => t.trim()).filter(Boolean),
      })),
    })),
  };
}

function TextEditor({ essay, onChange }: { essay: Essay; onChange: (e: Essay) => void }) {
  const [chapterId, setChapterId] = useState(essay.chapters[0]?.id ?? "");
  const chapter = essay.chapters.find((c) => c.id === chapterId) ?? essay.chapters[0];
  const field = "mt-1 w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm";

  const setBlocks = (blocks: EssayBlock[]) =>
    onChange({
      ...essay,
      chapters: essay.chapters.map((c) => (c.id === chapter.id ? { ...c, blocks } : c)),
    });
  const setBlock = (i: number, patch: Partial<EssayBlock>) =>
    setBlocks(chapter.blocks.map((b, j) => (j === i ? { ...b, ...patch } : b)));
  const move = (i: number, by: number) => {
    const blocks = [...chapter.blocks];
    const [b] = blocks.splice(i, 1);
    blocks.splice(i + by, 0, b);
    setBlocks(blocks);
  };

  return (
    <div className="mt-8">
      <label className="block text-xs text-zinc-500">
        Subtitle
        <input
          value={essay.subtitle}
          onChange={(e) => onChange({ ...essay, subtitle: e.target.value })}
          className={field}
        />
      </label>

      <div className="mt-8 flex flex-wrap gap-2">
        {essay.chapters.map((c) => (
          <button
            key={c.id}
            onClick={() => setChapterId(c.id)}
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${
              c.id === chapter.id
                ? "border-zinc-50 bg-zinc-50 text-white"
                : "border-black/15 hover:border-zinc-50"
            }`}
          >
            {c.label === "Introduction" ? "Intro" : c.label}
          </button>
        ))}
      </div>

      <label className="mt-6 block text-xs text-zinc-500">
        Chapter title
        <input
          value={chapter.title}
          onChange={(e) =>
            onChange({
              ...essay,
              chapters: essay.chapters.map((c) =>
                c.id === chapter.id ? { ...c, title: e.target.value } : c
              ),
            })
          }
          className={`${field} text-base font-semibold`}
        />
      </label>

      <div className="mt-6 flex flex-col gap-5">
        {chapter.blocks.map((block, i) => (
          <section key={i} className="rounded-2xl border border-black/10 p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-zinc-500">Section {i + 1}</span>
              <div className="flex gap-1 text-xs">
                <button
                  disabled={i === 0}
                  onClick={() => move(i, -1)}
                  className="rounded-full border border-black/15 px-2 py-0.5 disabled:opacity-30"
                >
                  Up
                </button>
                <button
                  disabled={i === chapter.blocks.length - 1}
                  onClick={() => move(i, 1)}
                  className="rounded-full border border-black/15 px-2 py-0.5 disabled:opacity-30"
                >
                  Down
                </button>
                <button
                  onClick={() => setBlocks(chapter.blocks.filter((_, j) => j !== i))}
                  className="rounded-full border border-black/15 px-2 py-0.5 text-red-600"
                >
                  Remove
                </button>
              </div>
            </div>
            <input
              value={block.headline}
              placeholder="Headline"
              onChange={(e) => setBlock(i, { headline: e.target.value })}
              className={`${field} font-semibold`}
            />
            <textarea
              value={block.paragraphs.join("\n\n")}
              rows={Math.max(4, Math.ceil(block.paragraphs.join("\n\n").length / 75) + block.paragraphs.length * 2)}
              onChange={(e) => setBlock(i, { paragraphs: e.target.value.split(PARAGRAPH_BREAK) })}
              className={`${field} leading-6`}
            />
            <p className="mt-1 text-xs text-zinc-500">
              Blank line = new paragraph. On the X pages each sentence becomes a bullet.
            </p>
          </section>
        ))}
      </div>
      <button
        onClick={() => setBlocks([...chapter.blocks, { headline: "", paragraphs: [""] }])}
        className="mt-4 rounded-full border border-black/15 px-3 py-1 text-xs font-semibold"
      >
        Add a section
      </button>

      <label className="mt-10 block text-xs text-zinc-500">
        About this essay
        <textarea
          value={essay.note}
          rows={4}
          onChange={(e) => onChange({ ...essay, note: e.target.value })}
          className={field}
        />
      </label>
    </div>
  );
}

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

const DRAFT_KEY = "admin:essay-draft";

function readDraft(): { base: string; draft: Essay } | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeDraft(value: { base: string; draft: Essay }) {
  try {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(value));
  } catch {
    /* storage full or blocked; the edit still lives on the page */
  }
}

function clearDraft() {
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* nothing to clean up */
  }
}

export default function EssayAdmin() {
  const { token } = useAdminSession();
  const { state, publish, reset } = usePublish();
  const [essay, setEssay] = useState<Essay | null>(null);
  const [loaded, setLoaded] = useState("");
  const [problem, setProblem] = useState("");
  const [notice, setNotice] = useState("");
  const [tab, setTab] = useState<Tab>("launch");
  // The X images are rebuilt on every deploy, so skip the browser's cached copy.
  const [imageVersion] = useState(() => Date.now());

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const data = await readJson<Essay>(token, ESSAY_PATH);
        if (cancelled) return;
        const base = JSON.stringify(data);
        const kept = readDraft();
        // Only restore edits made on top of what is on main now; a draft based
        // on an older copy would quietly undo whatever changed since.
        if (kept && kept.base === base) {
          setEssay(kept.draft);
          setNotice("Restored your unsaved edits from last time.");
        } else {
          if (kept) clearDraft();
          setEssay(data);
        }
        setLoaded(base);
      } catch (e) {
        if (!cancelled) setProblem(`Could not load the essay: ${String(e)}`);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  // Unsaved edits live in this browser until they are published, so having to
  // sign in again (which leaves the page) does not throw them away.
  useEffect(() => {
    if (!essay || !loaded) return;
    if (JSON.stringify(essay) === loaded) clearDraft();
    else writeDraft({ base: loaded, draft: essay });
  }, [essay, loaded]);

  const busy = state.phase === "saving" || state.phase === "deploying";

  async function save() {
    if (!essay) return;
    setProblem("");
    reset();
    const clean = tidy(essay);
    const ok = await publish(
      [{ path: ESSAY_PATH, json: clean }],
      essay.published ? "Publish The Second Wave" : "Update The Second Wave (hidden)"
    );
    if (ok) {
      setEssay(clean);
      setLoaded(JSON.stringify(clean));
    }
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

      <nav className="mb-8 flex flex-wrap gap-2">
        {TABS.map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${
              tab === id ? "border-zinc-50 bg-zinc-50 text-white" : "border-black/15 hover:border-zinc-50"
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      {notice && (
        <p className="mb-6 flex items-center justify-between gap-3 rounded-lg border border-black/10 bg-card px-3 py-2 text-sm text-zinc-500">
          {notice}
          <button
            onClick={() => {
              clearDraft();
              setEssay(JSON.parse(loaded) as Essay);
              setNotice("");
            }}
            className="rounded-full border border-black/15 px-3 py-1 text-xs font-semibold"
          >
            Discard
          </button>
        </p>
      )}

      {tab === "text" && <TextEditor essay={essay} onChange={setEssay} />}

      {tab === "preview" && (
        <div className="-mx-6 rounded-2xl border border-black/10">
          <p className="px-6 pt-4 text-xs text-zinc-500">
            Exactly what /second-wave will show, including unsaved edits.
          </p>
          <EssayArticle essay={essay} />
        </div>
      )}

      {tab === "cards" && (
        <div className="-mx-6 overflow-x-auto rounded-2xl">
          <p className="px-6 pb-2 text-xs text-zinc-500">
            The X images, drawn live from the text. After you save, the deploy
            takes new screenshots of these (a few minutes).
          </p>
          <EssayCards essay={essay} />
        </div>
      )}

      {tab === "launch" && (
        <>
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
              const images = [1, 2].map((i) => `/second-wave/x/${chapter.id}-${i}.png?v=${imageVersion}`);
              return (
                <section
                  key={chapter.id}
                  className="rounded-2xl border border-black/10 p-6"
                >
                  <p className="text-xs font-medium uppercase tracking-widest text-zinc-500">
                    Part {n + 1} · {chapter.title}
                    {x.postedUrl ? " · posted" : ""}
                  </p>
                  <textarea
                    value={x.text}
                    rows={4}
                    onChange={(e) =>
                      setEssay({
                        ...essay,
                        chapters: essay.chapters.map((c) =>
                          c.id === chapter.id ? { ...c, x: { ...x, text: e.target.value } } : c
                        ),
                      })
                    }
                    className="mt-3 w-full rounded-lg bg-card p-4 font-sans text-sm"
                  />
                  <p className="mt-1 text-xs text-zinc-500">{x.text.length}/280</p>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    {images.map((src) => (
                      <a key={src} href={src} download target="_blank" rel="noopener noreferrer" className="block">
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
        </>
      )}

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
