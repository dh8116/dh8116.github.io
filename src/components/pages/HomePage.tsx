import Image from "next/image";
import Link from "next/link";
import {
  getSite,
  getProjects,
  getAboutCards,
  getSkills,
  getTimeline,
  getCurrentlyLearning,
  getPosts,
  getStatusLabel,
} from "@/data/content";
import { type Lang, localePath, ui } from "@/data/i18n";
import PersonalDetailsCard from "@/components/PersonalDetailsCard";
import FadeInSection from "@/components/FadeInSection";
import SkillPills from "@/components/SkillPills";
import DiscussPreview from "@/components/discuss/DiscussPreview";
import { discussUi } from "@/data/discuss";
import JsonLd, {
  ORIGIN,
  PERSON_ID,
  personSchema,
  projectSchemas,
} from "@/components/JsonLd";
import { RESUME_FILENAME, RESUME_PDF } from "@/components/pages/ResumePage";

export default function HomePage({ lang }: { lang: Lang }) {
  const t = ui[lang];
  const site = getSite(lang);
  const projects = getProjects(lang);
  const aboutCards = getAboutCards(lang);
  const skills = getSkills(lang);
  const timeline = getTimeline(lang);
  const currentlyLearning = getCurrentlyLearning(lang);
  const latestPosts = getPosts(lang).slice(0, 2);

  return (
    <div className="mx-auto max-w-5xl px-6 lg:pr-40">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              "@id": `${ORIGIN}/#website`,
              url: `${ORIGIN}/`,
              name: `${site.name} (dh8116)`,
              inLanguage: lang === "zh" ? "zh-Hans" : "en",
              publisher: { "@id": PERSON_ID },
            },
            personSchema(),
            ...projectSchemas(),
          ],
        }}
      />
      <section className="grid grid-cols-1 items-center gap-12 py-24 lg:grid-cols-[1fr_auto]">
        <FadeInSection className="flex flex-col gap-6">
          <p className="text-sm font-medium uppercase tracking-widest text-brand-blue-light">
            {t.home.greeting}
          </p>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            <span className="text-brand-blue-light">{site.firstName}</span>
            <span>{site.lastName}</span>
          </h1>
          <p className="text-lg font-medium text-brand-yellow">
            {site.tagline}
          </p>
          <p className="max-w-xl leading-relaxed text-zinc-400">{site.bio}</p>
          <div className="flex flex-wrap gap-4 pt-2">
            <a
              href="#projects"
              className="rounded-full bg-brand-blue px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-light"
            >
              {t.home.viewProjects}
            </a>
            <a
              href={site.github}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-brand-yellow px-5 py-2.5 text-sm font-semibold text-brand-yellow transition-colors hover:bg-brand-yellow hover:text-white"
            >
              GitHub
            </a>
            <a
              href={site.x}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-black/20 px-5 py-2.5 text-sm font-semibold text-zinc-200 transition-colors hover:border-brand-blue-light hover:text-brand-blue-light"
            >
              X
            </a>
            <a
              href={`mailto:${site.email}`}
              className="rounded-full border border-black/20 px-5 py-2.5 text-sm font-semibold text-zinc-200 transition-colors hover:border-brand-blue-light hover:text-brand-blue-light"
            >
              {t.home.email}
            </a>
            <a
              href={site.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-black/20 px-5 py-2.5 text-sm font-semibold text-zinc-200 transition-colors hover:border-brand-blue-light hover:text-brand-blue-light"
            >
              LinkedIn
            </a>
            <a
              href={site.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-black/20 px-5 py-2.5 text-sm font-semibold text-zinc-200 transition-colors hover:border-brand-blue-light hover:text-brand-blue-light"
            >
              TikTok
            </a>
            <a
              href={site.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-black/20 px-5 py-2.5 text-sm font-semibold text-zinc-200 transition-colors hover:border-brand-blue-light hover:text-brand-blue-light"
            >
              Instagram
            </a>
            <a
              href={site.call}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-black/20 px-5 py-2.5 text-sm font-semibold text-zinc-200 transition-colors hover:border-brand-blue-light hover:text-brand-blue-light"
            >
              {lang === "zh" ? "约个通话" : "Book a call"}
            </a>
          </div>
        </FadeInSection>
        <div className="group relative h-56 w-56 overflow-hidden rounded-3xl border border-black/10 bg-card transition-all duration-200 hover:-translate-y-1 hover:border-brand-blue/50 hover:shadow-xl hover:shadow-brand-blue/10 sm:h-64 sm:w-64">
          <Image
            src={site.avatar}
            alt={site.name}
            fill
            sizes="256px"
            className="object-cover transition-transform duration-200 group-hover:scale-105"
            priority
          />
        </div>
      </section>

      <FadeInSection>
        <section id="about" className="scroll-mt-24 py-16">
          <SectionHeading lang={lang} heading={t.home.about} />
          <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_320px]">
            <div className="grid self-start auto-rows-fr gap-6 sm:grid-cols-2">
              {aboutCards.map((card) => (
                <div
                  key={card.title}
                  className="rounded-2xl border border-black/10 bg-card p-6"
                >
                  <p className="text-xs font-medium uppercase tracking-widest text-brand-blue-light">
                    {card.period}
                  </p>
                  <h3 className="mt-2 font-semibold">{card.title}</h3>
                  <p className="mt-2 text-sm text-zinc-400">
                    {card.description}
                  </p>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-6">
              <PersonalDetailsCard lang={lang} />
              <div className="rounded-2xl border border-black/10 bg-card p-6">
                <h3 className="text-lg font-semibold">{t.currently}</h3>
                <div className="mt-4 flex flex-col gap-4">
                  {currentlyLearning.map((item) => (
                    <div key={item.title}>
                      <p className="text-xs font-medium uppercase tracking-widest text-brand-blue-light">
                        {item.label}
                      </p>
                      <p className="mt-1 text-sm">
                        {item.href ? (
                          <a
                            href={item.href}
                            className="font-semibold underline-offset-4 hover:underline"
                          >
                            {item.title}
                          </a>
                        ) : (
                          <span className="font-semibold">{item.title}</span>
                        )}
                        <span className="text-zinc-400"> · {item.detail}</span>
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </FadeInSection>

      <FadeInSection>
        <section id="skills" className="scroll-mt-24 py-16">
          <SectionHeading lang={lang} heading={t.home.skills} />
          <SkillPills skills={skills} />
        </section>
      </FadeInSection>

      <FadeInSection>
        <section id="projects" className="scroll-mt-24 py-16">
          <SectionHeading lang={lang} heading={t.home.projects} />
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {projects.map((project) => (
              <div
                key={project.slug}
                className="flex flex-col rounded-2xl border border-black/10 bg-card p-6 transition-all duration-200 hover:-translate-y-1 hover:scale-[1.01] hover:border-brand-blue/50 hover:shadow-xl hover:shadow-brand-blue/10"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold">{project.name}</h3>
                  {project.status && (
                    <span className="rounded-full border border-brand-yellow/40 px-2.5 py-1 text-xs font-medium text-brand-yellow">
                      {getStatusLabel(lang, project.status)}
                    </span>
                  )}
                </div>
                <p className="mt-3 flex-1 text-sm text-zinc-400">
                  {project.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-brand-blue/10 px-2.5 py-1 text-xs text-brand-blue-light"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="mt-5 flex gap-4 text-sm font-medium">
                  {project.url && (
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand-blue-light hover:underline"
                    >
                      {t.projects.visit} &rarr;
                    </a>
                  )}
                  {project.repo && (
                    <a
                      href={project.repo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand-yellow hover:underline"
                    >
                      {t.projects.source} &rarr;
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </FadeInSection>

      <FadeInSection>
        <section id="timeline" className="scroll-mt-24 py-16">
          <SectionHeading lang={lang} heading={t.home.timeline} />
          <ol className="mt-10 border-l border-black/10">
            {timeline.map((item) => (
              <li
                key={`${item.date}-${item.title}`}
                className="grid gap-1 pb-6 pl-6 last:pb-0 sm:grid-cols-[6rem_1fr] sm:gap-6"
              >
                <p className="text-sm text-zinc-500">{item.date}</p>
                <p className="text-sm">
                  <span className="font-semibold">{item.title}</span>
                  {item.detail && (
                    <span className="text-zinc-400"> · {item.detail}</span>
                  )}
                </p>
              </li>
            ))}
          </ol>
        </section>
      </FadeInSection>

      <FadeInSection>
        <section id="resume" className="scroll-mt-24 py-16">
          <SectionHeading lang={lang} heading={t.home.resume} />
          <Link
            href={localePath("/resume", lang)}
            aria-label={t.resume.view}
            className="group relative mt-8 block overflow-hidden rounded-2xl border border-black/10 bg-card p-2 transition-all duration-200 hover:-translate-y-1 hover:scale-[1.01] hover:border-brand-blue/50 hover:shadow-xl hover:shadow-brand-blue/10 sm:p-3"
          >
            <Image
              src="/resume-preview.png"
              alt=""
              width={1546}
              height={279}
              sizes="(min-width: 1024px) 760px, 100vw"
              className="h-auto w-full rounded-xl"
            />
            {/* Fades the cut-off last line so the crop reads as "more below". */}
            <div className="pointer-events-none absolute inset-x-2 bottom-2 h-1/3 rounded-b-xl bg-gradient-to-t from-card to-transparent sm:inset-x-3 sm:bottom-3" />
            <span className="absolute bottom-4 right-5 rounded-full bg-brand-blue px-4 py-1.5 text-xs font-semibold text-white shadow-lg transition-colors group-hover:bg-brand-blue-light">
              {t.resume.view} &rarr;
            </span>
          </Link>
          <div className="mt-6">
            <a
              href={RESUME_PDF}
              download={RESUME_FILENAME}
              className="inline-block rounded-full border border-brand-yellow px-5 py-2.5 text-sm font-semibold text-brand-yellow transition-colors hover:bg-brand-yellow hover:text-white"
            >
              {t.resume.download}
            </a>
          </div>
        </section>
      </FadeInSection>

      <FadeInSection>
        <section className="py-16">
          <div className="flex items-baseline justify-between">
            <SectionHeading lang={lang} heading={t.home.writing} />
            <Link
              href={localePath("/blog", lang)}
              className="text-sm font-medium text-brand-blue-light hover:underline"
            >
              {t.home.allPosts} &rarr;
            </Link>
          </div>
          <div className="mt-8 flex flex-col gap-6">
            {latestPosts.map((post) => (
              <Link
                key={post.slug}
                href={localePath(`/blog/${post.slug}`, lang)}
                className="group block rounded-2xl border border-black/10 bg-card p-6 transition-all duration-200 hover:-translate-y-1 hover:scale-[1.01] hover:border-brand-yellow/50 hover:shadow-xl hover:shadow-brand-yellow/10"
              >
                <p className="text-xs font-medium uppercase tracking-widest text-zinc-500">
                  {post.date}
                </p>
                <h3 className="mt-2 text-lg font-semibold group-hover:text-brand-yellow">
                  {post.title}
                </h3>
                <p className="mt-2 text-zinc-400">{post.excerpt}</p>
              </Link>
            ))}
          </div>
        </section>
      </FadeInSection>

      <FadeInSection>
        <section id="discuss" className="scroll-mt-24 py-16">
          <SectionHeading lang={lang} heading={discussUi[lang].heading.discussion} />
          <DiscussPreview lang={lang} kind="discussion" />
        </section>
      </FadeInSection>

      <FadeInSection>
        <section id="faq" className="scroll-mt-24 py-16">
          <SectionHeading lang={lang} heading={discussUi[lang].heading.faq} />
          <DiscussPreview lang={lang} kind="faq" />
        </section>
      </FadeInSection>
    </div>
  );
}

function SectionHeading({
  lang,
  heading,
}: {
  lang: Lang;
  heading: { eyebrow: string; title: string };
}) {
  return (
    <div>
      <h2 className="text-2xl font-semibold tracking-tight">
        {heading.eyebrow}
        {/* Chinese sets its own spacing; a Latin word break would read as a gap. */}
        {lang === "en" ? " " : ""}
        <span className="text-brand-blue-light">{heading.title}</span>
      </h2>
      <div className="mt-3 h-1 w-12 rounded-full bg-brand-blue" />
    </div>
  );
}
