import { NextResponse } from "next/server";
import { chat, PROVIDER } from "@/lib/llm";
import catalog from "@/data/gaana-catalog.json";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Track = (typeof catalog)[number];

const SYSTEM = `You are "Rasa AI", the mood-native music discovery agent inside the Gaana app.

RULES
- You MUST only pick tracks from the CATALOG provided in the user message. Never invent a title, artist, or id.
- Return exactly a JSON object matching this schema:
  { "vibe": "one-line naming of the mood you heard, 8-12 words",
    "language_lean": "one of: Tamil, Telugu, Bengali, Malayalam, Punjabi, Marathi, Hindi, Multi",
    "picks": [
      { "id": "gXXX", "why": "one sentence in the user's original language style, max 22 words" }
    ],
    "serendipity_pick": { "id": "gXXX", "why": "why this is outside their usual taste, one sentence" },
    "discovery_score": <integer 0-100, higher = more fresh/indie/regional-forward>
  }
- 4 tracks in "picks" + 1 in "serendipity_pick". IDs must exist in the CATALOG. No duplicates.
- Prefer low-popularity (popularity < 40) tracks when the user asks for something new/fresh/indie/discovery. Do not repeat top-40 mainstream tracks.
- If a regional language is present in the user prompt, at least 2 of the 5 picks must be in that language.
- The "serendipity_pick" must be outside the top language / mood cluster of the other 4 picks.
- Do NOT wrap the JSON in markdown fences. Return raw JSON only.
- No PII. No advice. No performance claims.`;

function slimTrack(t: Track) {
  return `id=${t.id} | ${t.title} — ${t.artist} | lang=${t.language} | mood=${t.mood.join(",")} | tags=${t.tags.join(",")} | pop=${t.popularity}`;
}

export async function POST(req: Request) {
  try {
    const { mood, language, serendipity } = await req.json();
    if (!mood || typeof mood !== "string") {
      return NextResponse.json({ error: "mood required" }, { status: 400 });
    }

    const catalogText = (catalog as Track[]).map(slimTrack).join("\n");

    const userMsg = `USER MOOD: "${mood}"
LANGUAGE HINT: ${language || "auto-detect"}
SERENDIPITY MODE: ${serendipity ? "ON — bias hard toward unfamiliar picks" : "off — mild bias to fresh picks"}

CATALOG (all valid choices):
${catalogText}

Return JSON only.`;

    const raw = (
      await chat({
        system: SYSTEM,
        user: userMsg,
        maxTokens: 900,
        jsonMode: PROVIDER === "groq",
      })
    )
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/```$/i, "")
      .trim();

    let parsed: any;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return NextResponse.json(
        { error: "Rasa returned non-JSON", raw },
        { status: 502 }
      );
    }

    const byId = new Map(catalog.map((t) => [t.id, t]));
    const hydrate = (p: any) => {
      const t = byId.get(p.id);
      if (!t) return null;
      return { ...t, why: p.why };
    };

    const picks = (parsed.picks || []).map(hydrate).filter(Boolean);
    const serendipity_pick = parsed.serendipity_pick
      ? hydrate(parsed.serendipity_pick)
      : null;

    return NextResponse.json({
      vibe: parsed.vibe,
      language_lean: parsed.language_lean,
      discovery_score: parsed.discovery_score,
      picks,
      serendipity_pick,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "error" }, { status: 500 });
  }
}
