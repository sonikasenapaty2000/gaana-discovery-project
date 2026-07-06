import { NextResponse } from "next/server";
import { chat, PROVIDER, MODEL } from "@/lib/llm";
import { retrieve, allThemes } from "@/lib/retrieval";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SYSTEM = `You are a Product Insight Analyst for Gaana's Growth team.

RULES
- Answer ONLY using the reviews and themes provided in the CONTEXT block. Do not invent quotes, users, or numbers.
- Every claim must cite the review id in brackets like [r012]. Multiple citations allowed: [r012, r035].
- Keep answers under 180 words unless the user explicitly asks for depth.
- Structure: (1) one-sentence direct answer, (2) 2-4 supporting bullets with citations, (3) one "so what for Growth" line.
- If the CONTEXT does not contain enough to answer, say so plainly. Do not speculate.
- Never mention or attempt to identify any real user (no PII).
`;

export async function POST(req: Request) {
  try {
    const { query } = await req.json();
    if (!query || typeof query !== "string") {
      return NextResponse.json({ error: "query required" }, { status: 400 });
    }

    const retrieved = retrieve(query, 10);
    const themes = allThemes();

    const context = [
      "THEMES:",
      ...themes.map(
        (t) =>
          `- ${t.id} · ${t.name} (${t.share_of_reviews_pct}% of reviews, avg rating ${t.avg_rating}): ${t.description}`
      ),
      "",
      "REVIEWS:",
      ...retrieved.map(
        (r) =>
          `[${r.id}] source=${r.source} rating=${r.rating ?? "n/a"} lang=${r.language} region=${r.region} date=${r.date}\n"${r.text}"`
      ),
    ].join("\n");

    const text = await chat({
      system: SYSTEM,
      user: `CONTEXT\n---\n${context}\n---\n\nQUESTION: ${query}`,
      maxTokens: 700,
    });

    return NextResponse.json({
      answer: text,
      provider: PROVIDER,
      model: MODEL,
      citations: retrieved.map((r) => ({
        id: r.id,
        source: r.source,
        region: r.region,
        language: r.language,
        text: r.text,
      })),
    });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "unexpected error" },
      { status: 500 }
    );
  }
}
