import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36";

async function resolveYouTubeId(query: string): Promise<string | null> {
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
  const res = await fetch(url, {
    headers: {
      "User-Agent": UA,
      "Accept-Language": "en-US,en;q=0.9",
    },
    cache: "no-store",
  });
  if (!res.ok) return null;
  const html = await res.text();

  const m = html.match(/"videoId":"([a-zA-Z0-9_-]{11})"/);
  if (m && m[1]) return m[1];

  const m2 = html.match(/\/watch\?v=([a-zA-Z0-9_-]{11})/);
  return m2 && m2[1] ? m2[1] : null;
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const q = url.searchParams.get("q");
    if (!q) return NextResponse.json({ error: "q required" }, { status: 400 });

    const vid = await resolveYouTubeId(q);
    if (!vid) return NextResponse.json({ error: "no result" }, { status: 404 });

    return NextResponse.json(
      {
        videoId: vid,
        embed: `https://www.youtube.com/embed/${vid}?autoplay=1&rel=0&modestbranding=1`,
        watch: `https://www.youtube.com/watch?v=${vid}`,
      },
      {
        headers: {
          "Cache-Control": "public, max-age=3600, s-maxage=3600",
        },
      }
    );
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "error" }, { status: 500 });
  }
}
