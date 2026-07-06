import { NextResponse } from "next/server";
import { chat } from "@/lib/llm";
import { allReviews, allThemes } from "@/lib/retrieval";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SYSTEM = `You are writing a Weekly Pulse for the Gaana Growth PM.

CONSTRAINTS
- Max 220 words total.
- Use ONLY the CONTEXT provided.
- Cite review ids in brackets like [r012].
- Output plain markdown with these sections and nothing else:
  ## Top 3 Themes This Week
  ## 3 Real User Quotes
  ## 3 Action Ideas
- Do not include usernames, emails or any PII.
`;

export async function POST() {
  try {
    const themes = allThemes();
    const reviews = allReviews().slice(0, 40);

    const context = [
      "THEMES:",
      ...themes.map(
        (t) =>
          `- ${t.id} · ${t.name} (${t.share_of_reviews_pct}% share): ${t.description}`
      ),
      "",
      "REVIEWS SAMPLE:",
      ...reviews.map(
        (r) => `[${r.id}] ${r.source} · ${r.language} · ${r.region} · ${r.date} · "${r.text}"`
      ),
    ].join("\n");

    const text = await chat({
      system: SYSTEM,
      user: `CONTEXT\n---\n${context}\n---\n\nWrite the Weekly Pulse for the week ending today.`,
      maxTokens: 900,
    });

    return NextResponse.json({ pulse: text });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "error" }, { status: 500 });
  }
}
