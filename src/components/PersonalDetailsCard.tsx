import { getSite } from "@/data/content";
import { type Lang, ui } from "@/data/i18n";

export default function PersonalDetailsCard({ lang }: { lang: Lang }) {
  const site = getSite(lang);
  const t = ui[lang].details;

  return (
    <div className="flex flex-col rounded-2xl border border-black/10 bg-card p-6">
      <h3 className="text-lg font-semibold">{t.heading}</h3>
      <dl className="mt-4 flex flex-1 flex-col justify-between gap-3 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-zinc-500">{t.name}</dt>
          <dd className="text-right text-zinc-300">{site.name}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-zinc-500">{t.location}</dt>
          <dd className="text-right text-zinc-300">{site.location}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-zinc-500">{t.status}</dt>
          <dd className="text-right text-zinc-300">{site.status}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-zinc-500">{t.email}</dt>
          <dd className="text-right">
            <a
              href={`mailto:${site.email}`}
              className="text-brand-blue-light hover:underline"
            >
              {site.email}
            </a>
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-zinc-500">GitHub</dt>
          <dd className="text-right">
            <a
              href={site.github}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-blue-light hover:underline"
            >
              github.com/dh8116
            </a>
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-zinc-500">X</dt>
          <dd className="text-right">
            <a
              href={site.x}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-blue-light hover:underline"
            >
              @ricv_build
            </a>
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-zinc-500">LinkedIn</dt>
          <dd className="text-right">
            <a
              href={site.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-blue-light hover:underline"
            >
              richael-v
            </a>
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-zinc-500">TikTok</dt>
          <dd className="text-right">
            <a
              href={site.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-blue-light hover:underline"
            >
              @ricav42
            </a>
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-zinc-500">Instagram</dt>
          <dd className="text-right">
            <a
              href={site.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-blue-light hover:underline"
            >
              @ricav42
            </a>
          </dd>
        </div>
      </dl>
    </div>
  );
}
