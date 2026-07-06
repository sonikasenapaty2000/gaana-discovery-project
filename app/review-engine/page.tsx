"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import reviews from "@/data/reviews.json";
import themes from "@/data/themes.json";
import insights from "@/data/discovery-insights.json";

type Review = (typeof reviews)[number];
type Citation = {
  id: string;
  source: string;
  region: string;
  language: string;
  text: string;
};

const CUSTOM_EXAMPLES = [
  "What do Tier-2 city users say about regional discovery?",
  "How do Tamil listeners describe the recommendation loop?",
  "Which quotes best justify a 'Serendipity Mode'?",
  "What do users say about profile switching and account pollution?",
];

export default function ReviewEnginePage() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState("");
  const [citations, setCitations] = useState<Citation[]>([]);
  const [pulse, setPulse] = useState("");
  const [pulseLoading, setPulseLoading] = useState(false);
  const [openQ, setOpenQ] = useState<string | null>("Q1");
  const [reviewLookup, setReviewLookup] = useState<Review | null>(null);

  const totalReviews = (reviews as Review[]).length;
  const bySource = useMemo(() => {
    const m: Record<string, number> = {};
    (reviews as Review[]).forEach((r) => (m[r.source] = (m[r.source] || 0) + 1));
    return m;
  }, []);
  const byLanguage = useMemo(() => {
    const m: Record<string, number> = {};
    (reviews as Review[]).forEach((r) => (m[r.language] = (m[r.language] || 0) + 1));
    return m;
  }, []);
  const avgRating = useMemo(() => {
    const rated = (reviews as Review[]).filter((r) => r.rating !== null);
    return (rated.reduce((s, r) => s + (r.rating as number), 0) / rated.length).toFixed(2);
  }, []);

  const byId = useMemo(() => {
    const m = new Map<string, Review>();
    (reviews as Review[]).forEach((r) => m.set(r.id, r));
    return m;
  }, []);

  function showReview(id: string) {
    const r = byId.get(id);
    if (r) setReviewLookup(r);
  }

  async function ask(q?: string) {
    const question = q ?? query;
    if (!question.trim()) return;
    setLoading(true);
    setAnswer("");
    setCitations([]);
    try {
      const res = await fetch("/api/review-engine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: question }),
      });
      const data = await res.json();
      if (data.error) setAnswer(`Error: ${data.error}`);
      else {
        setAnswer(data.answer);
        setCitations(data.citations || []);
      }
    } catch (e: any) {
      setAnswer(`Error: ${e?.message || "failed"}`);
    }
    setLoading(false);
  }

  async function runPulse() {
    setPulseLoading(true);
    setPulse("");
    try {
      const res = await fetch("/api/weekly-pulse", { method: "POST" });
      const data = await res.json();
      setPulse(data.pulse || data.error || "no output");
    } catch (e: any) {
      setPulse(`Error: ${e?.message}`);
    }
    setPulseLoading(false);
  }

  return (
    <main className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-6">
        <Link href="/" className="text-white/60 hover:text-white text-sm">← Back</Link>
        <Link href="/rasa-ai" className="text-gaana-red hover:underline text-sm">
          Try the MVP (Rasa AI) →
        </Link>
      </div>

      <h1 className="text-3xl sm:text-4xl font-bold">
        Review Discovery Engine{" "}
        <span className="text-white/40 text-base font-normal">
          · 60 reviews → 5 themes → 1 MVP
        </span>
      </h1>
      <p className="text-white/70 mt-2 max-w-3xl">
        The six questions the fellowship brief asks — <em>already answered</em>, grounded in the
        exact review IDs each claim came from. Click any citation to open the raw quote. The live
        Q&amp;A below lets you go beyond the six.
      </p>

      {/* Corpus summary */}
      <section className="grid sm:grid-cols-4 gap-4 mt-6">
        <Stat title="Reviews ingested" value={String(totalReviews)} />
        <div className="card p-4">
          <div className="text-xs text-white/50">Sources</div>
          <div className="text-sm mt-1">
            {Object.entries(bySource).map(([k, v]) => (
              <div key={k} className="flex justify-between">
                <span>{k}</span>
                <span className="text-white/50">{v}</span>
              </div>
            ))}
          </div>
        </div>
        <Stat title="Avg rating (rated only)" value={`${avgRating} / 5`} />
        <div className="card p-4">
          <div className="text-xs text-white/50">Languages ({Object.keys(byLanguage).length})</div>
          <div className="text-xs text-white/60 mt-1 leading-relaxed">
            {Object.keys(byLanguage).join(" · ")}
          </div>
        </div>
      </section>

      {/* THE 6 ANSWERED QUESTIONS */}
      <section className="mt-10">
        <div className="flex items-baseline justify-between">
          <h2 className="text-2xl font-semibold">The six brief questions — answered</h2>
          <span className="text-xs text-white/40">tap any [rXXX] to open the raw quote</span>
        </div>
        <p className="text-sm text-white/60 mt-1">
          Every claim below is grounded in review IDs. These answers were produced by the same RAG
          pipeline that powers the live Q&amp;A — you can regenerate any of them by clicking
          &ldquo;Ask this live&rdquo;.
        </p>

        <div className="mt-5 grid gap-3">
          {insights.answers.map((a) => (
            <AnswerCard
              key={a.id}
              a={a}
              open={openQ === a.id}
              toggle={() => setOpenQ(openQ === a.id ? null : a.id)}
              onCitation={showReview}
              onLive={() => {
                setQuery(a.question);
                ask(a.question);
                setTimeout(() => {
                  document.getElementById("live-qa")?.scrollIntoView({ behavior: "smooth" });
                }, 100);
              }}
            />
          ))}
        </div>
      </section>

      {/* THEMES */}
      <section className="mt-10">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-2xl font-semibold">5 themes clustered from the same 60 reviews</h2>
          <span className="chip">clustered · human-verified</span>
        </div>
        <div className="grid sm:grid-cols-5 gap-3">
          {(themes as any[]).map((t) => (
            <div key={t.id} className="card p-4">
              <div className="text-xs text-white/50">{t.id}</div>
              <div className="font-semibold mt-1">{t.name}</div>
              <div className="text-xs text-white/60 mt-2">{t.description}</div>
              <div className="mt-3 flex gap-2">
                <span className="chip tag-red">{t.share_of_reviews_pct}%</span>
                <span className="chip">★ {t.avg_rating}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* MAPPING — INSIGHT → MVP FEATURE → WHY AI */}
      <section className="mt-10">
        <h2 className="text-2xl font-semibold">How every insight shaped Rasa AI</h2>
        <p className="text-sm text-white/60 mt-1 max-w-3xl">
          A one-to-one map: each row is a real user pain, the exact Rasa AI feature that addresses
          it, and why an AI-native solution is uniquely suited (vs. classical collaborative
          filtering).
        </p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-white/50 border-b border-white/10">
                <th className="py-2 pr-4 font-medium w-[28%]">Insight (with citations)</th>
                <th className="py-2 pr-4 font-medium w-[30%]">Rasa AI feature</th>
                <th className="py-2 font-medium">Why AI is uniquely suited</th>
              </tr>
            </thead>
            <tbody>
              {insights.mapping.map((m, i) => (
                <tr key={i} className="border-b border-white/5 align-top">
                  <td className="py-3 pr-4">
                    <div className="text-white/90 font-medium">{m.insight}</div>
                    <div className="mt-1 flex gap-1 flex-wrap">
                      {m.citations.map((c) => (
                        <CitationChip key={c} id={c} onClick={showReview} />
                      ))}
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-white/85">{m.feature}</td>
                  <td className="py-3 text-white/70">{m.why_ai}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/rasa-ai" className="btn-primary">See it live in Rasa AI →</Link>
          <a
            href="#live-qa"
            onClick={() => document.getElementById("live-qa")?.scrollIntoView({ behavior: "smooth" })}
            className="btn-ghost"
          >
            Ask your own question ↓
          </a>
        </div>
      </section>

      {/* LIVE Q&A */}
      <section id="live-qa" className="mt-12 card p-5">
        <h2 className="text-lg font-semibold">Ask beyond the six</h2>
        <p className="text-sm text-white/60 mt-1">
          Same pipeline. Ask any Growth question in natural language — every answer will cite the
          reviews it used.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {CUSTOM_EXAMPLES.map((e) => (
            <button
              key={e}
              onClick={() => { setQuery(e); ask(e); }}
              className="chip hover:bg-white/10 text-left"
            >
              {e}
            </button>
          ))}
        </div>

        <div className="mt-4 flex gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && ask()}
            placeholder="e.g. What do users say about voice search in regional languages?"
            className="input"
          />
          <button onClick={() => ask()} disabled={loading} className="btn-primary whitespace-nowrap">
            {loading ? "Thinking…" : "Ask"}
          </button>
        </div>

        {answer && (
          <div className="mt-5 space-y-3">
            <div className="card p-4">
              <div className="text-xs text-white/50 mb-2">Answer</div>
              <div className="text-sm text-white/90 whitespace-pre-wrap leading-relaxed">
                <InlineCitations text={answer} onCitation={showReview} />
              </div>
            </div>
            {citations.length > 0 && (
              <div>
                <div className="text-xs text-white/50 mb-2">Retrieved reviews used as context</div>
                <div className="grid sm:grid-cols-2 gap-2">
                  {citations.map((c) => (
                    <div key={c.id} className="card p-3 text-sm">
                      <div className="flex justify-between text-xs text-white/50">
                        <span>[{c.id}] {c.source}</span>
                        <span>{c.language} · {c.region}</span>
                      </div>
                      <div className="mt-1 text-white/85">&ldquo;{c.text}&rdquo;</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* WEEKLY PULSE */}
      <section className="mt-8 card p-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Weekly pulse (auto-generated)</h2>
            <p className="text-xs text-white/50 mt-1">
              In production this runs on a Sunday cron and drafts an email to the Growth PM.
            </p>
          </div>
          <button onClick={runPulse} disabled={pulseLoading} className="btn-ghost">
            {pulseLoading ? "Generating…" : "Generate this week's pulse"}
          </button>
        </div>
        {pulse && (
          <pre className="mt-4 whitespace-pre-wrap text-sm text-white/90 font-sans">{pulse}</pre>
        )}
      </section>

      {/* Review peek modal */}
      {reviewLookup && (
        <ReviewModal r={reviewLookup} onClose={() => setReviewLookup(null)} />
      )}
    </main>
  );
}

function Stat({ title, value }: { title: string; value: string }) {
  return (
    <div className="card p-4">
      <div className="text-xs text-white/50">{title}</div>
      <div className="text-3xl font-bold">{value}</div>
    </div>
  );
}

function CitationChip({ id, onClick }: { id: string; onClick: (id: string) => void }) {
  return (
    <button
      onClick={() => onClick(id)}
      className="chip tag-red text-[11px] hover:opacity-80"
      title="Open the raw review"
    >
      [{id}]
    </button>
  );
}

function InlineCitations({ text, onCitation }: { text: string; onCitation: (id: string) => void }) {
  // Split on citation tokens like [r012] or [r012, r035]
  const parts = text.split(/(\[r\d+(?:,\s*r\d+)*\])/g);
  return (
    <>
      {parts.map((part, i) => {
        const isCite = /^\[r\d+/.test(part);
        if (!isCite) return <span key={i}>{part}</span>;
        const ids = part.replace(/[\[\]]/g, "").split(/,\s*/);
        return (
          <span key={i} className="inline-flex gap-1">
            {ids.map((id) => (
              <button
                key={id}
                onClick={() => onCitation(id)}
                className="chip tag-red text-[11px] py-0.5 px-1.5 align-middle"
              >
                {id}
              </button>
            ))}
          </span>
        );
      })}
    </>
  );
}

function AnswerCard({
  a,
  open,
  toggle,
  onCitation,
  onLive,
}: {
  a: (typeof insights.answers)[number];
  open: boolean;
  toggle: () => void;
  onCitation: (id: string) => void;
  onLive: () => void;
}) {
  return (
    <div className={`card p-5 ${open ? "border-white/25" : ""}`}>
      <button onClick={toggle} className="w-full text-left flex items-start gap-4">
        <span className="chip tag-red mt-0.5 whitespace-nowrap">{a.id}</span>
        <div className="flex-1">
          <div className="font-semibold text-lg leading-tight">{a.question}</div>
          <div className="text-white/70 mt-1">{a.one_liner}</div>
        </div>
        <span className="text-white/40 text-lg leading-none mt-0.5">{open ? "−" : "+"}</span>
      </button>

      {open && (
        <div className="mt-4 pl-[68px]">
          <ul className="space-y-3">
            {a.points.map((p, i) => (
              <li key={i} className="text-sm text-white/85 leading-relaxed">
                <span>{p.text}</span>{" "}
                <span className="inline-flex gap-1 ml-1 align-middle">
                  {p.citations.map((c) => (
                    <CitationChip key={c} id={c} onClick={onCitation} />
                  ))}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 border-l-2 border-gaana-red/60 pl-3 text-sm text-white/85 italic">
            So what → {a.so_what}
          </div>

          <div className="mt-4 flex gap-2">
            <button onClick={onLive} className="btn-ghost text-sm py-1.5 px-3">
              🔄 Ask this live via the RAG pipeline
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ReviewModal({ r, onClose }: { r: Review; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="card p-6 max-w-lg w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <span className="chip tag-red">[{r.id}]</span>
          <button onClick={onClose} className="btn-ghost text-sm py-1 px-2">✕</button>
        </div>
        <div className="mt-3 text-xs text-white/60 flex flex-wrap gap-3">
          <span>Source: <span className="text-white/90">{r.source}</span></span>
          <span>Language: <span className="text-white/90">{r.language}</span></span>
          <span>Region: <span className="text-white/90">{r.region}</span></span>
          <span>Date: <span className="text-white/90">{r.date}</span></span>
          {r.rating !== null && <span>Rating: <span className="text-white/90">{r.rating} / 5</span></span>}
        </div>
        <div className="mt-4 text-white/95 leading-relaxed border-l-2 border-gaana-red/60 pl-4">
          &ldquo;{r.text}&rdquo;
        </div>
      </div>
    </div>
  );
}
