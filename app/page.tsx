import Link from "next/link";

export default function HomePage() {
  return (
    <main className="max-w-5xl mx-auto px-6 py-16">
      <div className="flex items-center gap-3 mb-6">
        <span className="chip tag-red">Graduation Project · NextLeap PM Fellowship</span>
        <span className="chip">Product: Gaana</span>
        <span className="chip">Team: Growth</span>
      </div>

      <h1 className="text-4xl sm:text-6xl font-bold leading-tight tracking-tight">
        Gaana&apos;s <span className="text-gaana-red">Discovery Paradox</span> — users want new
        music, but keep replaying the same songs.
      </h1>

      <p className="mt-6 text-lg text-white/70 max-w-3xl">
        This project ships two artefacts. An AI-powered review discovery engine that turns 60+
        Play Store, App Store, Reddit and Twitter posts into structured product insight. And{" "}
        <span className="text-white font-semibold">Rasa AI</span>, a conversational, mood-native,
        regional-language-first music discovery agent — the MVP that breaks the loop.
      </p>

      <div className="mt-10 grid sm:grid-cols-2 gap-5">
        <Link href="/review-engine" className="card p-6 hover:border-white/20 transition">
          <div className="text-sm text-white/50 mb-2">Part 1 · Workflow</div>
          <div className="text-2xl font-semibold">Review Discovery Engine</div>
          <p className="text-white/70 mt-3">
            All 6 brief questions <span className="text-white">answered upfront</span>, every claim
            citing the exact review IDs. Then a live map of Insight → Rasa AI feature → why AI is
            uniquely suited.
          </p>
          <div className="mt-4 flex gap-2 flex-wrap">
            <span className="chip">6 answered questions</span>
            <span className="chip">Insight → MVP map</span>
            <span className="chip">60 reviews · 4 sources</span>
          </div>
          <div className="mt-6 text-gaana-red font-medium">Open workflow →</div>
        </Link>

        <Link href="/rasa-ai" className="card p-6 hover:border-white/20 transition">
          <div className="text-sm text-white/50 mb-2">Part 4 · MVP</div>
          <div className="text-2xl font-semibold">Rasa AI · Music Discovery Agent</div>
          <p className="text-white/70 mt-3">
            Describe your mood or moment in any Indian language. Get 5 tracks — with a bias
            towards fresh, indie, regional artists you&apos;ve never heard.
          </p>
          <div className="mt-4 flex gap-2 flex-wrap">
            <span className="chip">Conversational</span>
            <span className="chip">Multi-lingual</span>
            <span className="chip">Serendipity Mode</span>
          </div>
          <div className="mt-6 text-gaana-red font-medium">Try the agent →</div>
        </Link>
      </div>

      <section className="mt-16 card p-6">
        <div className="text-sm text-white/50 mb-2">Why AI, and why now</div>
        <ul className="list-disc pl-6 text-white/80 space-y-2">
          <li>
            Traditional collaborative-filtering recommenders reinforce the exact loop users are
            complaining about — they surface more of what you already play.
          </li>
          <li>
            LLMs can read a free-form mood (&quot;monsoon evening with chai&quot;) in Hinglish, Tamil,
            Bengali — and reason about vibe, era, language and instrumentation together.
          </li>
          <li>
            Long-tail regional artists have almost no interaction data, so classical ML starves them.
            An LLM-driven catalog reasoner can lift them into the feed on Day 1.
          </li>
        </ul>
      </section>

      <footer className="mt-16 text-sm text-white/40">
        Built with Next.js · Anthropic Claude · Deployed on Vercel · Facts, quotes and reviews are
        curated from public sources for the purposes of this fellowship submission.
      </footer>
    </main>
  );
}
