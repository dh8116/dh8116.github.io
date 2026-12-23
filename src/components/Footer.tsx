import Link from "next/link";
import { site } from "@/data/site";

export default function Footer() {
  return (
    <footer className="border-t border-black/10">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-6 py-8 text-sm text-zinc-500 sm:flex-row">
        <p>
          &copy; {new Date().getFullYear()} {site.name}
        </p>
        <div className="flex items-center gap-4">
          <a
            href={site.github}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-zinc-50"
          >
            GitHub
          </a>
          <a
            href={site.x}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-zinc-50"
          >
            X
          </a>
          <a
            href={site.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-zinc-50"
          >
            LinkedIn
          </a>
          <a
            href={site.tiktok}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-zinc-50"
          >
            TikTok
          </a>
          <a
            href={site.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-zinc-50"
          >
            Instagram
          </a>
          <a
            href={site.coffee}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-black/15 px-3 py-0.5 transition-colors hover:border-zinc-50 hover:text-zinc-50"
          >
            Buy me a coffee
          </a>
          <Link
            href="/admin"
            aria-label="Admin sign in"
            title="Admin sign in"
            className="transition-colors hover:text-zinc-50"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <rect x="4" y="11" width="16" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
          </Link>
        </div>
      </div>
    </footer>
  );
}
