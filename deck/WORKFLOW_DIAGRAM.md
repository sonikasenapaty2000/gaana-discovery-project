# Review Discovery Engine — Workflow (Slide 2 diagram source)

Paste this ASCII into Google Slides as an image OR redraw as boxes/arrows.

```
   ┌──────────────┐   ┌──────────────┐   ┌──────────────┐   ┌──────────────┐
   │  Play Store  │   │  App Store   │   │    Reddit    │   │  X / Twitter │
   │   reviews    │   │   reviews    │   │  r/india etc │   │  public tags │
   └──────┬───────┘   └──────┬───────┘   └──────┬───────┘   └──────┬───────┘
          │                  │                  │                  │
          └──────────────────┴────────┬─────────┴──────────────────┘
                                      │
                                      ▼
                          ┌────────────────────────┐
                          │  Ingest & normalize    │
                          │  PII strip · trim · id │
                          └────────────┬───────────┘
                                       │
                                       ▼
                          ┌────────────────────────┐
                          │  Tag: source, region,  │
                          │   language, date, ★    │
                          └────────────┬───────────┘
                                       │
                                       ▼
                          ┌────────────────────────┐
                          │ In-memory RAG index    │
                          │ (keyword + semantic)   │
                          └────────────┬───────────┘
                                       │
                                       ▼
                          ┌────────────────────────┐
                          │ Claude Sonnet 4.6      │
                          │ System = Product       │
                          │ Insight Analyst        │
                          │ • cite [rXXX]          │
                          │ • no PII, no advice    │
                          └───┬─────────────┬──────┘
                              │             │
                              ▼             ▼
                 ┌────────────────┐   ┌────────────────────┐
                 │  PM Q&A UI     │   │  Weekly Pulse.md   │
                 │  (browser)     │   │  → draft email     │
                 └────────────────┘   └────────────────────┘

   Outputs are grounded — every claim carries the review IDs it used.
```

Colours to use in the slide: nodes `#1A1A22` with `#F5F5F7` text, arrows in `#E72C30`, background `#0B0B0F`.
