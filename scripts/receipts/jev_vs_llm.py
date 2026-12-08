"""Receipt for The Second Wave, chapter VI: a decision model vs a text-generating LLM.

Same task, same labels, same 200 test messages for both models:
Banking77 (PolyAI), 77 customer-support intents, random 200 of the 3,080 test rows (seed 42).

- Jev (TypeSafe): one Choice question with all 77 intents as options. Returns the pick,
  a probability for every option and a confidence, in one pass.
- LLM: an OpenAI-compatible chat model (default: gpt-oss-20b on Groq's free tier) asked
  to reply with exactly one intent name. Its text is parsed; anything that isn't a label
  counts as wrong.

Measured: accuracy, parse failures, latency (p50/p95), input/output tokens, and for Jev
the accuracy you get if you only act on answers above a confidence threshold.

Run (needs Python 3.10+, no packages):
  TYPESAFE_API_KEY=... GROQ_API_KEY=... python3 scripts/receipts/jev_vs_llm.py
Optional: LLM_BASE_URL, LLM_MODEL, LLM_API_KEY to compare against another model, N=200.
Writes scripts/receipts/jev_vs_llm.results.json and prints a summary table.
"""

import json
import os
import random
import statistics
import time
import urllib.request
from pathlib import Path

N = int(os.environ.get("N", "200"))
SEED = 42
DATASET = "https://datasets-server.huggingface.co"
JEV_URL = "https://api.typesafe.ai/v1/systemone"
LLM_BASE_URL = os.environ.get("LLM_BASE_URL", "https://api.groq.com/openai/v1")
LLM_MODEL = os.environ.get("LLM_MODEL", "openai/gpt-oss-20b")
LLM_KEY = os.environ.get("LLM_API_KEY") or os.environ.get("GROQ_API_KEY")
OUT = Path(__file__).with_name("jev_vs_llm.results.json")
INSTRUCTION = "Which banking customer-support intent does this message express?"


def http_json(url, body=None, headers=None, retries=4):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json", **(headers or {})})
    for attempt in range(retries):
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            # Free tiers rate-limit; back off and retry, fail loudly on anything else.
            if e.code in (429, 500, 502, 503) and attempt < retries - 1:
                time.sleep(2 ** attempt * 5)
                continue
            raise RuntimeError(f"{url} -> {e.code}: {e.read().decode()[:500]}") from e


def load_rows():
    info = http_json(f"{DATASET}/info?dataset=PolyAI/banking77")
    total = info["dataset_info"]["default"]["splits"]["test"]["num_examples"]
    rows, names = [], None
    for offset in range(0, total, 100):
        page = http_json(f"{DATASET}/rows?dataset=PolyAI/banking77&config=default&split=test&offset={offset}&length=100")
        names = names or page["features"][1]["type"]["names"]
        rows += [r["row"] for r in page["rows"]]
    sample = random.Random(SEED).sample(rows, N)
    return [(r["text"], names[r["label"]]) for r in sample], names


def option_text(name):
    return name.replace("_", " ")


def ask_jev(text, labels):
    body = {
        "model": "jev-latest",
        "state": text,
        "questions": {"intent": {"type": "choice", "instructions": INSTRUCTION,
                                 "criteria": {l: option_text(l) for l in labels}}},
    }
    t = time.perf_counter()
    r = http_json(JEV_URL, body, {"Authorization": f"Bearer {os.environ['TYPESAFE_API_KEY']}"})
    ms = (time.perf_counter() - t) * 1000
    a = r["answers"]["intent"]
    return {"pred": a["choice"], "confidence": a["confidence"], "ms": ms,
            "in": r["usage"]["input_tokens"], "out": r["usage"]["output_tokens"], "model": r["model"]}


def ask_llm(text, labels):
    prompt = (f"{INSTRUCTION}\n\nReply with exactly one intent name from this list and nothing else:\n"
              + "\n".join(labels) + f"\n\nMessage: {text}")
    body = {"model": LLM_MODEL, "temperature": 0, "messages": [{"role": "user", "content": prompt}]}
    t = time.perf_counter()
    r = http_json(f"{LLM_BASE_URL}/chat/completions", body, {"Authorization": f"Bearer {LLM_KEY}"})
    ms = (time.perf_counter() - t) * 1000
    raw = (r["choices"][0]["message"]["content"] or "").strip().strip("`'\". ").lower().replace(" ", "_")
    return {"pred": raw if raw in labels else None, "raw": raw[:80], "ms": ms,
            "in": r["usage"]["prompt_tokens"], "out": r["usage"]["completion_tokens"], "model": LLM_MODEL}


def pct(xs, q):
    xs = sorted(xs)
    return xs[min(len(xs) - 1, int(q * len(xs)))]


def summarise(name, results, gold):
    correct = [r["pred"] == g for r, g in zip(results, gold)]
    s = {"model": results[0]["model"], "n": len(results), "accuracy": sum(correct) / len(correct),
         "parse_failures": sum(r["pred"] is None for r in results),
         "p50_ms": statistics.median(r["ms"] for r in results), "p95_ms": pct([r["ms"] for r in results], 0.95),
         "mean_in_tokens": statistics.mean(r["in"] for r in results),
         "mean_out_tokens": statistics.mean(r["out"] for r in results)}
    if "confidence" in results[0]:
        s["by_confidence"] = []
        for th in (0.5, 0.7, 0.9):
            kept = [c for r, c in zip(results, correct) if r["confidence"] >= th]
            s["by_confidence"].append({"threshold": th, "coverage": len(kept) / len(results),
                                       "accuracy": sum(kept) / len(kept) if kept else None})
    return s


def main():
    data, labels = load_rows()
    gold = [g for _, g in data]
    out = {"task": f"Banking77 test, {N} random rows, seed {SEED}, 77 labels", "run_at": time.strftime("%Y-%m-%d %H:%M"),
           "summary": {}, "rows": []}
    jev, llm = [], []
    # Without a TypeSafe key, run the LLM side alone and add Jev later.
    use_jev = bool(os.environ.get("TYPESAFE_API_KEY"))
    for i, (text, g) in enumerate(data):
        if use_jev:
            jev.append(ask_jev(text, labels))
        llm.append(ask_llm(text, labels))
        out["rows"].append({"text": text, "gold": g, "jev": jev[-1] if use_jev else None, "llm": llm[-1]})
        if (i + 1) % 20 == 0:
            print(f"{i + 1}/{N}")
    out["summary"] = {"llm": summarise("llm", llm, gold)}
    if use_jev:
        out["summary"]["jev"] = summarise("jev", jev, gold)
    OUT.write_text(json.dumps(out, indent=1))
    for k, s in out["summary"].items():
        print(f"\n{k} ({s['model']}): accuracy {s['accuracy']:.1%}, parse failures {s['parse_failures']}, "
              f"p50 {s['p50_ms']:.0f} ms, p95 {s['p95_ms']:.0f} ms, tokens in {s['mean_in_tokens']:.0f} / out {s['mean_out_tokens']:.0f}")
        for b in s.get("by_confidence", []):
            acc = f"{b['accuracy']:.1%}" if b["accuracy"] is not None else "n/a"
            print(f"  confidence >= {b['threshold']}: acts on {b['coverage']:.0%}, accuracy {acc}")
    print(f"\nwrote {OUT}")


if __name__ == "__main__":
    main()
