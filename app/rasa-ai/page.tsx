"use client";

import { useState } from "react";
import Link from "next/link";
import { usePlayer, Track } from "@/lib/player-context";
import { IconPlay, IconPause, IconHeart, IconQueue } from "@/components/player/Icons";

type Response = {
  vibe: string;
  language_lean: string;
  discovery_score: number;
  picks: Track[];
  serendipity_pick: Track | null;
  error?: string;
  raw?: string;
};

const EXAMPLES: { label: string; text: string; language: string }[] = [
  { label: "🌧️ Monsoon evening + chai", text: "monsoon evening with chai, want something warm, mostly instrumental or soft vocals", language: "Hindi" },
  { label: "🚗 Ooty road-trip at 6am", text: "6am road-trip through Ooty, want fresh Tamil indie, nothing I've heard 100 times", language: "Tamil" },
  { label: "😢 Sad late-night in Kolkata", text: "late night, feeling low, want Bengali indie or folk, not the mainstream stuff", language: "Bengali" },
  { label: "🎧 Focus for 90 min of deep work", text: "need focus music for 90 minutes, no lyrics or minimal lyrics, calm carnatic-ish", language: "Multi" },
  { label: "🎉 Punjabi wedding pre-game", text: "getting ready for a Punjabi wedding, want sufi + folk energy, not the same club songs", language: "Punjabi" },
];

const LANGS = ["auto-detect", "Hindi", "Tamil", "Telugu", "Bengali", "Malayalam", "Punjabi", "Marathi", "Multi"];

export default function RasaAiPage() {
  const p = usePlayer();
  const [mood, setMood] = useState("");
  const [language, setLanguage] = useState("auto-detect");
  const [serendipity, setSerendipity] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Response | null>(null);

  async function run(prefill?: { text: string; language: string }) {
    const m = prefill?.text ?? mood;
    const l = prefill?.language ?? language;
    if (prefill) { setMood(prefill.text); setLanguage(prefill.language); }
    if (!m.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/rasa-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mood: m, language: l, serendipity }),
      });
      const data = await res.json();
      setResult(data);
    } catch (e: any) {
      setResult({ vibe: "", language_lean: "", discovery_score: 0, picks: [], serendipity_pick: null, error: e?.message || "failed" });
    }
    setLoading(false);
  }

  function playAllFromResult() {
    if (!result) return;
    const all = [...result.picks, ...(result.serendipity_pick ? [result.serendipity_pick] : [])];
    p.playAll(all, 0);
  }

  return (
    <main className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-6">
        <Link href="/" className="text-white/60 hover:text-white text-sm">← Back</Link>
        <div className="flex items-center gap-3">
          <button
            onClick={() => p.setDrawer(!p.state.drawerOpen)}
            className="text-white/60 hover:text-white text-sm flex items-center gap-1"
            title="Queue (Q)"
          >
            <IconQueue size={16} /> Queue ({p.state.queue.length})
          </button>
          <Link href="/review-engine" className="text-gaana-red hover:underline text-sm">
            See the workflow that inspired this →
          </Link>
        </div>
      </div>

      <h1 className="text-3xl sm:text-4xl font-bold">
        Rasa AI <span className="text-white/40 text-base font-normal">· mood-native music discovery for Gaana</span>
      </h1>
      <p className="text-white/70 mt-2 max-w-3xl">
        Describe your mood, moment or setting in any language. Rasa picks 4 tracks matched to your vibe plus 1
        Serendipity Pick that intentionally breaks your usual pattern. Tap play — the full player at the
        bottom has shuffle, repeat, seek, volume, sleep timer, playlists, likes and keyboard shortcuts.
      </p>

      <section className="mt-6 card p-5">
        <div className="text-sm text-white/60 mb-3">Try a preset — or write your own:</div>
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((e) => (
            <button key={e.label} onClick={() => run(e)} className="chip hover:bg-white/10">
              {e.label}
            </button>
          ))}
        </div>

        <div className="mt-5 grid sm:grid-cols-[1fr_180px_auto] gap-2">
          <input
            value={mood}
            onChange={(e) => setMood(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && run()}
            placeholder="e.g. thunderstorm outside, need something calm in Malayalam"
            className="input"
          />
          <select value={language} onChange={(e) => setLanguage(e.target.value)} className="input">
            {LANGS.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
          <button onClick={() => run()} disabled={loading} className="btn-primary">
            {loading ? "Finding…" : "Discover"}
          </button>
        </div>

        <label className="mt-3 inline-flex items-center gap-2 text-sm text-white/80">
          <input type="checkbox" checked={serendipity} onChange={(e) => setSerendipity(e.target.checked)} />
          Serendipity Mode <span className="text-white/40">— bias hard toward stuff outside my usual taste</span>
        </label>
      </section>

      {result && (
        <section className="mt-6 space-y-4">
          {result.error ? (
            <div className="card p-4 text-red-300">
              Error: {result.error}
              {result.raw && <pre className="text-xs mt-2 text-white/50 whitespace-pre-wrap">{result.raw}</pre>}
            </div>
          ) : (
            <>
              <div className="card p-5">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="chip tag-red">Vibe</span>
                  <div className="text-lg">{result.vibe}</div>
                </div>
                <div className="flex gap-2 mt-3 flex-wrap items-center">
                  <span className="chip">Language lean · {result.language_lean}</span>
                  <span className="chip">Discovery Score · {result.discovery_score}/100</span>
                  <span className="chip">{result.picks.length} picks + 1 serendipity</span>
                  <button onClick={playAllFromResult} className="btn-primary ml-auto flex items-center gap-2">
                    <IconPlay size={16} /> Play all
                  </button>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                {result.picks.map((t) => (
                  <TrackCard key={t.id} t={t} />
                ))}
              </div>

              {result.serendipity_pick && (
                <div className="card p-5 border-gaana-red/40">
                  <div className="flex items-center justify-between mb-3">
                    <div className="chip tag-red">🎲 Serendipity Pick — outside your usual pattern</div>
                    <TrackActions t={result.serendipity_pick} compact />
                  </div>
                  <TrackBody t={result.serendipity_pick} />
                </div>
              )}

              <div className="text-xs text-white/40">
                Rasa AI never plays a song that isn&apos;t in Gaana&apos;s catalog. This demo streams previews via
                YouTube search; in production Gaana would stream from its licensed library with real-time filters
                for recently-played, do-not-recommend, and profile context.
              </div>
            </>
          )}
        </section>
      )}

      <section className="mt-10 card p-5">
        <h3 className="font-semibold">Why this is AI-native (not just a rewrite of the algorithm)</h3>
        <ul className="mt-3 list-disc pl-6 text-white/80 space-y-1 text-sm">
          <li>Reads free-form mood + code-mixed language (Hinglish, Tanglish) — CF recommenders can&apos;t.</li>
          <li>Reasons across mood ↔ era ↔ instrumentation ↔ language in one prompt.</li>
          <li>Explicitly boosts low-popularity, indie, regional tracks — the exact opposite of what CF does.</li>
          <li>&ldquo;Why&rdquo; explanation for each pick turns discovery into a conversation, not a black box.</li>
        </ul>
      </section>

      <section className="mt-6 card p-5">
        <div className="text-sm text-white/50 mb-2">Keyboard shortcuts</div>
        <div className="grid sm:grid-cols-3 gap-2 text-xs text-white/70">
          <div><kbd className="kbd">Space</kbd> Play / pause</div>
          <div><kbd className="kbd">←</kbd>/<kbd className="kbd">→</kbd> Seek ±10s</div>
          <div><kbd className="kbd">Shift</kbd>+<kbd className="kbd">←</kbd>/<kbd className="kbd">→</kbd> Prev / next</div>
          <div><kbd className="kbd">↑</kbd>/<kbd className="kbd">↓</kbd> Volume ±5</div>
          <div><kbd className="kbd">M</kbd> Mute</div>
          <div><kbd className="kbd">L</kbd> Like current</div>
          <div><kbd className="kbd">S</kbd> Shuffle</div>
          <div><kbd className="kbd">R</kbd> Cycle repeat</div>
          <div><kbd className="kbd">Q</kbd> Queue drawer</div>
        </div>
      </section>
    </main>
  );
}

function TrackCard({ t }: { t: Track }) {
  const p = usePlayer();
  const isCurrent = p.currentTrack?.id === t.id;
  return (
    <div className={`card p-4 ${isCurrent ? "border-gaana-red/60" : ""}`}>
      <TrackBody t={t} />
      <div className="mt-3 flex items-center gap-2">
        <TrackActions t={t} />
      </div>
    </div>
  );
}

function TrackActions({ t, compact }: { t: Track; compact?: boolean }) {
  const p = usePlayer();
  const isCurrent = p.currentTrack?.id === t.id;
  const isPlaying = isCurrent && p.state.playing;
  const isLiked = !!p.state.liked[t.id];
  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => {
          if (isCurrent) p.toggle();
          else p.playOne(t);
        }}
        className="btn-primary text-sm py-1.5 px-3 flex items-center gap-1"
      >
        {isPlaying ? <IconPause size={14} /> : <IconPlay size={14} />}
        {isPlaying ? "Playing" : "Play"}
      </button>
      {!compact && (
        <button
          onClick={() => p.addToEnd(t)}
          className="btn-ghost text-sm py-1.5 px-3"
          title="Add to queue"
        >
          + Queue
        </button>
      )}
      <button
        onClick={() => p.toggleLike(t.id)}
        className={`text-sm p-1.5 rounded transition ${isLiked ? "text-gaana-red" : "text-white/50 hover:text-white"}`}
        title="Like (L)"
      >
        <IconHeart size={16} filled={isLiked} />
      </button>
    </div>
  );
}

function TrackBody({ t }: { t: Track }) {
  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="font-semibold">{t.title}</div>
          <div className="text-sm text-white/60">{t.artist} · {t.language}</div>
        </div>
        <span className="chip">pop {t.popularity}</span>
      </div>
      <div className="mt-2 flex gap-2 flex-wrap">
        {t.mood.slice(0, 3).map((m) => (
          <span key={m} className="chip text-[11px]">{m}</span>
        ))}
      </div>
      {t.why && (
        <div className="mt-3 text-sm text-white/85 border-l-2 border-gaana-red/60 pl-3">
          {t.why}
        </div>
      )}
    </>
  );
}
