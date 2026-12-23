#!/usr/bin/env python3
"""Load the reviewed markdown draft into site.json and posts.json (English).

Usage: python3 scripts/load-draft.py DRAFT.md [FIRST_UNREVIEWED_SLUG]
With a slug, posts from that heading on are left as they are.
Lines starting with "> " are review notes and are dropped. Chinese copy is
translated by hand afterwards.
"""
import json
import re
import sys

text = open(sys.argv[1], encoding="utf-8").read()
text = "\n".join(l for l in text.split("\n") if not l.startswith(">"))
main, posts_md = text.split("\n# POSTS\n")
if len(sys.argv) > 2:
    posts_md, _ = posts_md.split(f"\n## {sys.argv[2]}\n")


def block(name):
    m = re.search(rf"^\*\*{re.escape(name)}\*\*[^\n]*\n(.*?)(?=^\*\*|^---|\Z)", main, re.S | re.M)
    if not m:
        sys.exit(f"missing section: {name}")
    return [l.strip() for l in m[1].split("\n") if l.strip()]


def rows(name, keys, optional=0):
    out = []
    for l in block(name):
        parts = [p.strip() for p in l.removeprefix("- ").split(" | ")]
        if len(keys) - optional <= len(parts) < len(keys):
            parts += [""] * (len(keys) - len(parts))
        if len(parts) != len(keys):
            sys.exit(f"{name}: expected {len(keys)} parts in: {l}")
        out.append(dict(zip(keys, parts)))
    return out


def save(path, data):
    with open(path, "w", encoding="utf-8") as f:
        f.write(json.dumps(data, ensure_ascii=False, indent=2) + "\n")


site = json.load(open("src/data/site.json", encoding="utf-8"))
site["site"].update(
    tagline=" ".join(block("Tagline")),
    bio=" ".join(block("Bio")),
    x="https://x.com/ricv_build",
    tiktok="https://www.tiktok.com/@ricav42",
    instagram="https://www.instagram.com/ricav42/",
)
for name, slug in (("Soulor", "soulor-ai"), ("VNportal", "vnportal")):
    p = next(p for p in site["projects"] if p["slug"] == slug)
    b = block(name)
    p["description"] = " ".join(l for l in b if not l.startswith("Tags:"))
    p["tags"] = next(l for l in b if l.startswith("Tags:"))[5:].strip().split(" · ")
site["aboutCards"] = rows("About cards", ("period", "title", "description"))
site["currentlyLearning"] = rows("Currently", ("label", "title", "detail"))
site["timeline"] = rows("Timeline", ("date", "title", "detail"), optional=1)
save("src/data/site.json", site)

posts = json.load(open("src/data/posts.json", encoding="utf-8"))
by_slug = {p["slug"]: p for p in posts}
seen = set()
for chunk in re.split(r"^## ", posts_md, flags=re.M)[1:]:
    slug, body = chunk.split("\n", 1)
    p = by_slug[slug.strip()]
    seen.add(p["slug"])
    p["title"] = re.search(r"^Title: (.+)$", body, re.M)[1].strip()
    p["excerpt"] = re.search(r"^Excerpt: (.+)$", body, re.M)[1].strip()
    body = re.sub(r"^(Title|Excerpt): .*$", "", body, flags=re.M)
    p["paragraphs"] = [" ".join(x.split()) for x in re.split(r"\n\s*\n", body) if x.strip()]
save("src/data/posts.json", posts)
print(f"loaded {len(seen)} posts; not in draft: {sorted(set(by_slug) - seen) or 'none'}")
