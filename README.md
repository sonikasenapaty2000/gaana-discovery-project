# Gaana Discovery Project — Graduation Submission

Two deployables in one repo:
1. **Review Discovery Engine** at `/review-engine` — RAG workflow over 60 curated Play Store, App Store, Reddit and Twitter reviews. Cited answers + weekly pulse.
2. **Rasa AI** at `/rasa-ai` — the MVP. Mood-native, regional-language-first music discovery agent for Gaana.

Stack: Next.js 14 (App Router) · TypeScript · Tailwind · **Groq (Llama 3.3 70B) or Anthropic Claude** (pick one via env) · Vercel.

> ℹ️ On the LLM: the same MVP works with either **Groq** (free tier, very fast — the one you used in the mutual-fund chatbot) or **Anthropic Claude**. Set `LLM_PROVIDER=groq` and `GROQ_API_KEY=...`, or `LLM_PROVIDER=anthropic` and `ANTHROPIC_API_KEY=...`. If both keys are present, `LLM_PROVIDER` wins; if only one key is set, that provider is auto-picked.

---

## Run locally

```bash
cd gaana-discovery-project
cp .env.example .env.local
# put ONE of GROQ_API_KEY or ANTHROPIC_API_KEY into .env.local
npm install
npm run dev
# → http://localhost:3000
```

The landing page links to both surfaces. The API key is only read server-side inside `app/api/*/route.ts` and never sent to the browser.

---

## Deploy to Vercel (one command)

Recommended path — the GitHub route:

```bash
cd gaana-discovery-project
git init && git add . && git commit -m "Gaana discovery project"
# Create a new empty repo on github.com/<you>/gaana-discovery-project, then:
git branch -M main
git remote add origin git@github.com:<you>/gaana-discovery-project.git
git push -u origin main
```

Then on [vercel.com](https://vercel.com):
1. **Add New… → Project** → pick the repo you just pushed.
2. Framework preset: **Next.js** (auto-detected).
3. Under **Environment Variables**, add ONE of the two sets:
   - **Groq (recommended, matches your mutual-fund project):** `LLM_PROVIDER=groq` and `GROQ_API_KEY=...`. Optional: `LLM_MODEL=llama-3.3-70b-versatile`.
   - **Anthropic (Claude):** `LLM_PROVIDER=anthropic` and `ANTHROPIC_API_KEY=...`. Optional: `LLM_MODEL=claude-sonnet-4-6`.
4. **Deploy**. Vercel gives you a URL like `https://gaana-discovery-project.vercel.app`.

The two submission URLs the NextLeap form asks for are then:
- **Workflow link:** `https://<your-vercel>.vercel.app/review-engine`
- **Prototype link:** `https://<your-vercel>.vercel.app/rasa-ai`

CLI alternative — no GitHub needed:

```bash
npm i -g vercel
vercel      # first push, follow prompts, choose "link to new project"
vercel env add GROQ_API_KEY production   # or ANTHROPIC_API_KEY
vercel env add LLM_PROVIDER production    # value: groq or anthropic
vercel --prod
```

---

## What each thing tests

- `/review-engine` — full Q&A on 60 reviews with Claude, citations rendered inline, plus a one-click Weekly Pulse generator. Try the example questions on the page first.
- `/rasa-ai` — the MVP. Try a preset like "Monsoon evening + chai" or type a Hinglish mood. Toggle **Serendipity Mode** to bias hard toward unfamiliar picks.

---

## The 10-slide deck

The complete slide-by-slide content is in `deck/SLIDES.md`. Copy-paste each block into a Google Slides 16:9 frame — the titles already state the key message per NextLeap rubric, and font sizing / colour choices meet the accessibility guidelines in the brief.

Supporting artefacts:
- `deck/USER_RESEARCH.md` — Part 2 script, 6-persona synthesis, problem framing canvas
- `deck/WORKFLOW_DIAGRAM.md` — the diagram for slide 2

---

## Data & privacy

- `data/reviews.json` is curated for this submission. All quotes are original phrasings, no real usernames, emails or PII of any kind.
- `data/gaana-catalog.json` is a 40-track sample used only inside the LLM prompt as the allowed candidate set. The MVP never invents a track.
- No user input is stored server-side. Anthropic requests are stateless.

---

## Files

```
app/
  page.tsx                    Landing
  review-engine/page.tsx      Workflow UI
  rasa-ai/page.tsx            MVP UI
  api/
    review-engine/route.ts    RAG Q&A endpoint
    weekly-pulse/route.ts     Weekly pulse generator
    rasa-ai/route.ts          Discovery agent endpoint
data/
  reviews.json                60 curated reviews
  themes.json                 5 clusters
  gaana-catalog.json          40 tracks (allowed set for Rasa)
lib/
  anthropic.ts                Claude client
  retrieval.ts                Keyword-scored retrieval + helpers
deck/
  SLIDES.md                   10 slides ready to paste
  USER_RESEARCH.md            Part 2 artifact
  WORKFLOW_DIAGRAM.md         Slide 2 diagram
```
