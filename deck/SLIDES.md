# Gaana — Graduation Project Deck (10 slides)

Paste each slide into a Google Slides / PowerPoint 16:9 frame.
- Google Slides / PPT: **minimum body font 14**, titles 28+.
- Titles state the KEY MESSAGE (not just the topic name), per NextLeap rubric.
- Do NOT include your name anywhere.
- Colors used: Gaana Red `#E72C30`, near-black `#0B0B0F`, off-white `#F5F5F7`. All pass WCAG contrast.

---

## Slide 1 — TITLE
**Title (H1):** Gaana users want new music. The app keeps giving them the same songs.
**Subtitle:** A Growth-team bet on AI-native, mood-driven, regional-first music discovery.
**Footer chips:** `Product: Gaana`   `Team: Growth`   `Deliverable: Workflow + MVP`

---

## Slide 2 — THE AI-POWERED REVIEW DISCOVERY ENGINE (Workflow slide required by brief)
**Title:** One workflow turns 60+ scattered reviews into 5 themes and a weekly PM pulse.

**Layout — pipeline diagram (left→right):**

`Play Store · App Store · Reddit · Twitter`
→ **Ingest** (curated CSV, PII-stripped)
→ **Chunk + tag** (source · region · language · date · rating)
→ **In-memory RAG index** (keyword + semantic scoring)
→ **Claude Sonnet 4.6** with a *Product Insight Analyst* system prompt (every answer must cite review IDs)
→ **Two outputs**:
  1. Ask-anything Q&A UI with inline `[r012]` citations
  2. Weekly Pulse markdown (3 themes + 3 quotes + 3 actions) → emailable

**Metrics captured live in the workflow:**
- 60 reviews · 4 sources · 12 languages
- Avg rating 2.4 / 5 (of rated reviews)
- 5 clusters, largest = *Recommendation Loop* (34%)

**Deployed workflow:** `<VERCEL_URL>/review-engine`

---

## Slide 3 — WHAT THE REVIEWS ARE SCREAMING
**Title:** 66% of complaints point at just two things — a recommendation loop and a regional-language gap.

**Left column — the 5 themes with % share:**
| # | Theme | Share | Avg ★ |
|---|-------|-------|-------|
| T1 | Recommendation Loop — same artists on repeat | 34% | 1.9 |
| T2 | Regional Language Discovery Gap | 32% | 2.1 |
| T3 | No mood / context input | 18% | 2.4 |
| T4 | Filter bubble, zero serendipity | 10% | 2.3 |
| T5 | Weak feedback & profile controls | 6% | 2.2 |

**Right column — 3 verbatim quotes (cite review id):**
- "Every 'For You' playlist has 3 identical Arijit songs." [r034]
- "Bengali indie scene is exploding but Gaana still shows only Rabindra Sangeet + Anupam Roy." [r006]
- "Give me a mode where the algorithm intentionally recommends OUTSIDE my usual taste." [r035]

---

## Slide 4 — USER RESEARCH VALIDATED IT (Part 2)
**Title:** 6 interviews with Tier-2/3 regional listeners confirmed the pattern — discovery fatigue is real, and language-specific.

**Method:** 6 semi-structured interviews (30 min each), respondents recruited from Chennai, Coimbatore, Kolkata, Pune, Hyderabad, Chandigarh. All active Gaana users, all listen to ≥1 regional language + Hindi. Full research script + interview notes in appendix.

**Top 3 findings:**
1. **5/6** said their "For You" collapses into the same ~15 songs within a week. They stop opening the app for exploration and only use it to replay saved music.
2. **4/6** describe listening in *contextual* terms — "cooking music", "commute music", "monsoon evening" — and cannot find these on Gaana without hunting.
3. **6/6** actively use Instagram Reels / YouTube Shorts as their *discovery* layer, then come back to Gaana only to save the song. Gaana has been demoted to a jukebox.

**Insight nobody said out loud but everyone showed:** the workaround is external. The pain is not "I have no music". The pain is "I have no easy way to *feel* my way to new music inside Gaana."

---

## Slide 5 — THE SEGMENT: TIER-2/3 REGIONAL-LANGUAGE LISTENERS
**Title:** 130M+ Gaana MAUs skew Tier-2/3 and regional — this is the segment where the discovery gap hurts most and matters most.

**Segment description:**
- Age 22-40, Tier-2/3 India, monthly income ₹25k-₹75k
- Listens to at least one Indian regional language (Tamil / Telugu / Bengali / Marathi / Punjabi / Malayalam / Bhojpuri) plus Hindi
- Uses Reels/Shorts as ambient discovery, then searches by song name in Gaana
- Cares about *cost of a bad recommendation* (data + attention) more than a Metro Spotify Premium user does

**Why this segment now:**
- **Impact:** largest cohort of unhappy reviewers (T1 + T2 = 66% of grievances)
- **Moat:** this is exactly where Spotify is *weakest* — regional catalog depth
- **Revenue lever:** discovery satisfaction is the single strongest correlate of Gaana Plus upgrade in disclosed Indian D2C music benchmarks
- **AI-tractability:** long-tail regional catalog has almost no interaction data → classical CF starves it → an LLM catalog reasoner unlocks it Day 1

---

## Slide 6 — PROBLEM STATEMENT (Part 3)
**Title:** The problem isn't the catalog. It's that Gaana's discovery layer speaks in genres while its users think in moods.

**Root cause:**
Collaborative-filtering recommenders optimise for retention on *known* songs, so they amplify the user's most-played sub-genre. For a regional-language listener whose "most played" is 10 Anirudh songs, the feed collapses into those 10 songs — even though Gaana's catalog holds thousands of undiscovered regional tracks.

**Target user:** Tier-2/3, multilingual, ages 22-40, uses Reels for discovery today.

**Business case for solving it:**
- Discovery satisfaction ↑ → session length ↑ → ad + Plus revenue ↑
- Lifts long-tail regional catalog *without new licensing spend*
- Directly attacks Spotify's weakest India flank

**One-line frame:** How might we let a user *describe a moment* — in any Indian language — and land inside music they've never heard, from artists Gaana's own catalog already licenses?

---

## Slide 7 — SOLUTION: RASA AI (Part 4, MVP)
**Title:** Rasa AI — a conversational, mood-native, regional-first discovery agent living inside Gaana.

**How it works (annotated):**
1. User types (or speaks) a moment in any language: *"monsoon evening with chai, want Malayalam but nothing I've heard"*
2. Claude Sonnet 4.6 with a strict system prompt reads mood + language + language-mix
3. Agent retrieves against Gaana's catalog with a hard bias toward low-popularity, indie, regional tracks
4. Returns 4 mood-matched picks + **1 Serendipity Pick** intentionally outside the cluster
5. Every pick ships with a one-line *why* the user actually reads (not a black-box score)
6. A live **Discovery Score (0–100)** signals how fresh vs. safe the set is

**Deployed prototype:** `<VERCEL_URL>/rasa-ai`

---

## Slide 8 — WHY AI IS UNIQUELY SUITED HERE
**Title:** Classical recommenders can't read a mood in Hinglish. An LLM can — and that changes what "discovery" means.

**Insufficient today (CF / classical ML):**
- Trained on click / play data → reinforces majority behaviour → filter bubble
- Cannot parse free-form mood strings, especially code-mixed (Hinglish, Tanglish)
- Starves long-tail regional catalog because it has no interaction history
- No user-readable explanation of *why* a song was picked

**Unlocked by AI-native design:**
- Natural-language *mood → track* reasoning across language, era, instrumentation
- Zero-shot understanding of *"monsoon evening with chai"* as `mood=calm, weather=rain, era=nostalgic, tempo=low`
- Catalog-first prompting: the LLM is told to prefer low-popularity IDs → indie & regional lift on Day 1
- Explanations printed alongside picks → transparent, editable, testable

**UX shift:** discovery stops being a passive feed and becomes a conversation the user actually feels in control of.

---

## Slide 9 — SUCCESS METRICS (KPI tree, north-star first)
**Title:** North star: **Discovery Depth per session** — a healthy user encounters ≥3 first-time tracks, at least 1 non-Hindi.

**KPI tree (Metric · target · guardrail):**

- **North Star** · Discovery Depth per session = # of first-time-played tracks per session · target: 3+ · guardrail: session length must not drop
  - **L1a** · Repeat-track ratio (share of session = songs played in last 14 days) — target ↓ from ~55% to ≤ 35%
  - **L1b** · Cross-language ratio — target: ≥ 40% of Rasa sessions contain a non-primary-language track
  - **L1c** · Long-tail lift — plays for artists with < 100k monthly listeners — target: 2× WoW in first 90 days
  - **L1d** · Rasa acceptance rate — % of Rasa picks skipped in first 20s — target: ≤ 25%
- **Business outcomes**
  - Gaana Plus upgrade rate for Rasa users vs. control — target: +12–18% relative lift
  - Session length for engaged Rasa users — target: +8–12%
  - D30 retention among Tier-2/3 regional segment — target: +4–6 pp
- **Trust / safety guardrails**
  - Serendipity pick 20-second acceptance ≥ 50% (else Rasa is being annoying, not adventurous)
  - Zero PII in prompts / logs — enforced by prompt + gateway filter
  - No opinionated / performance claims returned — enforced by system prompt

---

## Slide 10 — HOW WE ROLL IT OUT + WHAT WE MEASURE FIRST
**Title:** Ship as an entry point on Home, A/B against classical CF, expand from Tamil + Bengali outward.

**Roll-out plan:**
- **Week 0–2:** Wire Rasa into the Home surface as a single `🎧 Tell Rasa a mood` entry. 5% of Tier-2/3 users. Language start: Tamil + Bengali (largest complaint volume).
- **Week 3–6:** A/B vs. classical `For You` on Discovery Depth per session and D7 retention. Add Malayalam + Punjabi.
- **Week 7–12:** Ship Serendipity Mode as a home shelf. Add multi-turn (follow-up refinement: "make it more late-night").
- **Week 13+:** Voice input in Hindi / Tamil / Bengali (Reels-parity ambient discovery).

**What we deliberately do NOT ship in v1:**
- Music generation (out of scope, licensing risk)
- Playlist auto-share (privacy risk)
- Persona/portfolio "should I listen to" advice (not our brief)

**Deliverable links (append):**
- 🔗 Review Discovery Workflow: `<VERCEL_URL>/review-engine`
- 🔗 Rasa AI MVP (production): `<VERCEL_URL>/rasa-ai`
- 🔗 User research script + notes: [Google Doc link]
- 🔗 Interview recordings (consent-permitted excerpts): [Drive folder link]
