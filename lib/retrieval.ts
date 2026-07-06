import reviews from "@/data/reviews.json";
import themes from "@/data/themes.json";

export type Review = (typeof reviews)[number];
export type Theme = (typeof themes)[number];

const STOP = new Set([
  "the","a","an","and","or","but","if","then","of","for","to","in","on","at",
  "is","are","was","were","be","been","being","it","its","this","that","these","those",
  "i","you","we","they","he","she","them","my","your","our","their","me","us","him","her",
  "so","do","does","did","have","has","had","not","no","yes","just","only","also","too","very",
  "about","from","with","as","by","up","down","out","over","under","again","more","most","some",
  "any","all","every","each","would","could","should","will","can","may","might","shall"
]);

function tokens(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9ऀ-ॿঀ-৿஀-௿ఀ-౿ഀ-ൿ ]/g, " ")
    .split(/\s+/)
    .filter((t) => t && !STOP.has(t) && t.length > 2);
}

export function scoreReview(query: string, r: Review): number {
  const q = new Set(tokens(query));
  const t = tokens(`${r.text} ${r.language} ${r.region} ${r.source}`);
  let hits = 0;
  for (const tok of t) if (q.has(tok)) hits += 1;
  return hits;
}

export function retrieve(query: string, k = 8): Review[] {
  const scored = (reviews as Review[])
    .map((r) => ({ r, s: scoreReview(query, r) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, k)
    .map((x) => x.r);
  if (scored.length === 0) return (reviews as Review[]).slice(0, k);
  return scored;
}

export function allThemes(): Theme[] {
  return themes as Theme[];
}

export function allReviews(): Review[] {
  return reviews as Review[];
}
