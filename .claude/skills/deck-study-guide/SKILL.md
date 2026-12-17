---
name: deck-study-guide
description: Write a study guide for a deck in public/decks/ — find the vendor's official exam outline, re-classify every question against it, name the sub-objectives the deck never asks, and teach those gaps from rendered documentation. Produces one hand-maintained shell-less HTML fragment written for the learner, wires it into scripts/build-guide.mjs and public/decks/manifest.json, and verifies the built page. Use this whenever the user asks for a study guide, revision guide, field guide, exam guide or cheat sheet for a deck or certification; whenever they ask what the deck does not cover, where the gaps are, or how the deck compares to the real exam outline; and whenever they ask to update, extend or rebuild an existing guide.
---

# Write a study guide for a deck

A fact-check makes the deck's answers right. A study guide answers a different
question: **is the deck the right set of questions at all?** Five guides now exist
and every one of them found the same thing — the deck is a scrape of an older
version of the exam, and the most valuable page in the guide is the list of
objectives the deck never asks about.

So the deliverable is not a summary of the deck. It is the deck measured against
the vendor's published outline, plus the missing material taught from the
documentation.

**This skill never moves an answer key.** If the documentation contradicts a deck
item while you are writing — and it will, that is the point of the exercise —
record it in the guide's "where the deck is older than the exam" section and tell
the user. Moving the key needs `factcheck-deck`, because a key change ships a
citation and a correction notice and a guide ships neither.

## Before starting

Confirm which deck, then tell the user two numbers up front: the deck's question
count and the exam's. They are usually very different (147 against 45 on
Databricks, 222 against 60 on App Builder) and the ratio sets how much the deck
over-drills.

## Phase 1 — Find the official exam outline

**This is the step that differs per vendor, and getting it wrong wastes the whole
pass**, because the domain weights are the spine of the guide.

### Salesforce

The outline lives in a Help article whose id clusters around `0052989xx` and
**the ids are neither alphabetical nor contiguous** — `005298964` is App Builder, its
neighbours are unrelated exams, and Agentforce Specialist sits at `005298924`, far
below the `955`–`994` run where most of the certification guides live. Help's own
search fails on these.

**Do not sweep the range.** Three ids were found on 2026-09-26 with one
`WebSearch` call each, restricted to the vendor's own host, which beat probing by
an order of magnitude:

```
WebSearch  query: "Salesforce Certified <exam name> Exam Guide" articleView
           allowed_domains: ["help.salesforce.com"]
```

Then **confirm the id in the in-app browser** before trusting it — navigate to
`https://help.salesforce.com/s/articleView?id=<id>&type=1&language=en_US`, wait ~7s
for the SPA, and read `document.title`. One top-level navigate per id, no iframes
(see failure pattern 4b in `CLAUDE.md`). Search gets you the candidate; the
rendered title is what makes it a fact. Search also returns stale twins — Data 360
came back as both `005298940` and `005314086`, and only the first renders as the
live guide.

`get_page_text` on the confirmed page returns the entire guide, outline and all, in
one call. No PDF, unlike Databricks.

| Exam | Article id |
|---|---|
| Agentforce Specialist | `005298924` |
| Agentforce Sales Consultant | `005298976` |
| Agentforce Sales Foundations | `005298982` |
| Agentforce Service Consultant | `005298989` |
| Agentforce Life Sciences Consultant | `005305357` |
| Agentforce Revenue Management Consultant | `005298978` |
| Data 360 Consultant | `005298940` |
| Identity and Access Management Architect | `005298975` |
| MuleSoft Hyperautomation Developer | `005298960` |
| Omnistudio Consultant | `005298970` |
| Omnistudio Developer | `005298971` |
| Platform Administrator | `005298966` |
| Platform App Builder | `005298964` |
| Platform Data Architect | `005298972` |
| Platform Development Lifecycle and Deployment Architect | `005298968` |
| Platform Developer (formerly Platform Developer I) | `005298965` |
| Platform Developer II | `005298967` |
| Platform Integration Architect | `005298980` |
| Platform Sharing and Visibility Architect | `005298977` |
| Slack Administrator | `005298990` |
| Slack Consultant | `005298991` |
| Tableau Architect | `005298985` |
| Tableau Next Consultant | `005387158` |

Add a row here every time you find one. That table is the compounding asset for
this skill, the way `references/verified-docs.md` is for `factcheck-deck`.

**Check the exam's name before you trust the deck's.** Two of the three decks done
on 2026-09-26 sat under a certification Salesforce had since renamed — Revenue
Cloud Consultant is now **Agentforce Revenue Management Consultant**, and Data Cloud
Consultant is now **Data 360 Consultant**. Searching the deck's own name found the
guide anyway, but a rename usually means the *outline* was rebuilt too, not just the
title, and that is the guide's headline finding rather than a footnote.

### Databricks, and the general rule

Databricks publishes the outline **twice, in the open**, and neither is a Help
article:

1. The certification landing page —
   `https://www.databricks.com/learn/certification/<exam-slug>` — carries the
   domain list with weights, the scored-question count, the time limit and the
   fee, in plain text. `get_page_text` on it is the whole of §1 and §2's left-hand
   column.
2. An **exam guide PDF** linked from that page, whose URL carries its own date
   (`...-exam-guide-may-2026-000.pdf`). This is the one that matters: it holds the
   **sub-objectives**, which are what Phase 4 diffs against. Find the link with
   `document.querySelectorAll('a')` filtered on `/guide|pdf/i` rather than
   guessing the path.

**The PDF will not render in the browser pane** — it triggers a download dialog.
Fetch it to the scratchpad with `curl` and extract the text with
`pdfminer` (`python -c "from pdfminer.high_level import extract_text; ..."`),
which is installed. A hand-rolled zlib-inflate of the PDF's content streams does
*not* work on these files: the text is in hex strings under a font CMap and you
get a page of `fi`/`fl` ligatures.

**The generalisable rule:** before assuming a vendor hides its outline behind a
search, open the certification page and look for a link. Salesforce is the
awkward one, not the norm. Record whichever you find here.

**Anthropic (Claude Certified Architect – Foundations) follows the Databricks
pattern.** The Anthropic Academy page,
`https://anthropic.skilljar.com/claude-certified-architect-foundations-access-request`
(it redirects to the partner academy), carries weights, item count, time, fee and pass
mark. Its "Download the exam guide" link points to a PDF on an S3 bucket
(`everpath-course-content...`) that holds the 30 task statements, 6 scenarios, 12
sample questions and explicit in- and out-of-scope lists. The same `querySelectorAll`
filter finds it. `pdfminer` prints "Could not get FontBBox" warnings on it, which are
harmless. **Read the task statements against the deck's "judgment" items**: on this
exam the blueprint itself settled four questions that no product page could.

**Claude Certified Associate – Foundations** works differently: its Skilljar page shows
no download link. The PDF URL is in the catalogue page's inline script, under
`examGuideUrl`. The exam was rebuilt on 7 December 2026 (v1.1, six domains), and search
results still return the seven-domain v1.0, so check the version on the first page.

**Slack is not a vendor outline at all any more**: the Slack consultant, admin and
developer credentials are Salesforce certifications, so the Help-article table above
applies (`005298991` for Consultant). The named form
`https://trailhead.salesforce.com/help?article=<Exam-Guide-Title-With-Hyphens>`
redirects to the numeric id and is worth trying before a search on any Salesforce exam.

Read the PDF's **sample questions** too. Databricks' are labelled "retired from a
previous version of the exam" and one of them keys a legacy cluster mode — which
is direct evidence for the guide's exam-right/production-wrong section, from the
vendor's own hand.

## Phase 2 — Read the whole deck

Dump every question's stem, keyed option text and id:

```bash
node -e "const d=require('./public/decks/<deck>.json');d.forEach((q,i)=>{const k=String(q.correct).split(/[,\s]+/).filter(Boolean);console.log((i+1)+' '+q.id+' ['+q.correct+'] '+q.question.replace(/\s+/g,' ').slice(0,200));console.log('    KEY: '+k.map(L=>(q['option'+L]||'').replace(/\s+/g,' ').slice(0,110)).join(' | '))})"
```

Two hundred characters of stem and a hundred of keyed answer is enough to
classify. Do not dump explanations at this stage — they are the bulk of the file
and you do not need them to place a question in a domain.

## Phase 3 — Re-classify every question

**The deck's own `_cat` tags do not match the published domains, and sometimes
there are no tags at all** — the Databricks deck's 147 questions all carry one
tag naming the certification. Write `study-guides/reclassify-<deck>.mjs`, copying
the shape of the five that exist: a `CALLS` map of id to domain code, `EXAM` with
the weights, `NAMES`, an `UNCOVERED` array, and a runner behind the
`import.meta.url` guard that prints the table.

The runner must report **unclassified and stale ids**. That is what makes the
file survive the next import: run it again after questions are added and it tells
you exactly which ones you have not placed.

Three rules for the calls themselves:

- **Classify by what the question tests, not by the words in it.** A stem about
  Auto Loader that is really asking which cluster to run it on is a compute
  question.
- **Be consistent on boundary pairs.** Two near-identical items must get the same
  code; if `27d6e2a9` (cluster pools for a fast report) is compute selection then
  `e5b58f83` (cluster pools for slow job starts) is too, even though the second
  reads like troubleshooting. Inconsistency here shows up as noise in the table
  that the reader cannot see or correct.
- **A domain code per question, no "other" bucket.** Where a block of questions
  maps to no current sub-objective — the Databricks deck has three on notebook
  mechanics — assign the nearest domain and say so in prose. An escape hatch in
  the data hides the finding.

## Phase 4 — List the sub-objectives with zero questions

**This is the guide's most valuable section and the reason it exists.** Work
through the exam guide's sub-objective bullets and, for each, ask whether any deck
item tests it. Then confirm mechanically, because reading 147 questions leaves you
sure about things you only half-checked:

```bash
node -e "const d=require('./public/decks/<deck>.json');const hay=q=>[q.question,q.optionA,q.optionB,q.optionC,q.optionD,q.optionE,q.explanation].filter(Boolean).join(' ');for(const t of ['COPY INTO','column mask','ABAC','DENY','predictive optimization']){const re=new RegExp(t,'i');const h=d.filter(q=>re.test(hay(q)));console.log(String(h.length).padStart(3),t,h.length&&h.length<7?h.map(q=>q.id).join(' '):'')}"
```

**Read every nonzero hit before believing it.** On the Databricks deck,
"materialized view" returned two hits that were both a gloss on "live table"
inside an explanation, not a question about materialized views; "Volume" returned
three that were all "volume of queries". A keyword hit is evidence the term
appears, not that the objective is covered.

The sweep also catches the reverse — the fact-check's own prose already using the
vendor's new vocabulary while the option text does not, which is a §12 finding.

## Phase 5 — Teach the gaps from rendered documentation

Same standard as `factcheck-deck`: render the page, confirm it says what you are
about to claim. Quote the decisive sentence where a number or a rule turns on it.

`docs.databricks.com` **returns an honest HTTP 404 for an invented path**, so
`check-urls.mjs` from the factcheck skill is sufficient there and no browser is
needed — the opposite of Salesforce Help. Watch for live pages that redirect into
`/archive/`: they render fine and must not be cited. Test the vendor's 404
behaviour once at the start of a pass rather than assuming either shape.

```bash
node .claude/skills/factcheck-deck/scripts/check-urls.mjs urls.txt
```

Prefer the page with the **number** on it. A concept page explains liquid
clustering; the stage-page guide gives you "Max duration 50% more than the 75th
percentile", which is the thing a reader can hold and use.

## Phase 6 — Write the guide

**A guide is ONE hand-maintained file**: `study-guides/<name>.artifact.html`, a
**shell-less fragment** — no doctype, no `<head>`, no `<body>` — because it is also
published as a Claude Artifact, which supplies its own skeleton.
`scripts/build-guide.mjs` wraps it into `public/guides/<out>.html`.

There used to be a Markdown twin per guide, uploaded to NotebookLM. **Both the twins
and the NotebookLM section were removed on 2026-09-28 at the repo owner's request.**
Do not bring either back.

### Write for the learner, not the maintainer

The reader is someone studying for the exam inside this app. Two rules follow, and
`verify-guide.mjs` enforces the first:

- **Never cite a question by its `id`.** The app shows no ids anywhere, so
  `<code>47a349af</code>` gives the reader nothing to look up. Describe the item
  instead — "the deck's control-plane question", "one item keys Merge" — or leave the
  reference out.
- **No maintenance history.** No script names (`reclassify-*.mjs`,
  `find-duplicates.mjs`), no fact-check pass dates, no "the dump keyed", "scraped",
  "imported on", "the repo owner", no notes on how a doc host behaves under WebFetch.
  That belongs in `CLAUDE.md`. A sources section says what each page is for and
  "Last checked <month year>", nothing more.

### The section shape

1. The exam, factually — a vitals strip and a facts table
2. Where the points actually are — the domain table, then **the gap**
3..N One section per domain, in outline order, carrying that domain's gaps
N+1 Numbers to memorise
N+2 Distractor tells, plus "read the question's own verb"
N+3 Where the deck is older than the exam — renames, contradictions, and
    **exam-right, production-wrong**
N+4 Two-week revision plan
N+5 Sources

### House style for the fragment

- `.call` for a note, `.call.trap` (amber) for a trap, `.call.alert` (crimson)
  for something that changes what you would answer. Each opens with a
  `<span class="tag">`.
- `.tw` wrapper around every `<table>`; `table.kv` for two-column ones.
- `ol.prose` for numbered lists, `h4` for small uppercase labels,
  `.linklist` with `.why` for the sources.
- `.verdict.gap` / `.over` / `.ok` chips and `.bar` / `.bar.deck` pairs in the
  domain table, both scaled to the largest value.
- `<code>` for identifiers (never question ids). **HTML entities, never literal em
  dashes** — `&mdash;`, `&rarr;`, `&asymp;`. **Never use the section sign (`&sect;`/§)** — the repo owner has asked for it to be left out; write "section&nbsp;3" in cross-references.

**The six fragments share one stylesheet by copy** — lines 5 to 575 are
byte-identical across all of them. Start a new one by copying those lines rather
than retyping, and remember that a palette change has to be made in every file.

```bash
{ printf '%s\n' "$YOUR_TITLE_AND_LINK_LINES"; sed -n '5,575p' study-guides/app-builder.artifact.html; cat body.html; } > study-guides/<name>.artifact.html
```

### Two mechanical traps

- **Writing the file from Python with `newline='\n'` normalizes CRLF to LF**
  and produces a whole-file diff plus a ~1.8 KB size drop that looks like lost
  content and is not. This repo checks out CRLF (`core.autocrlf=true`). Use
  `io.open(p, 'w', encoding='utf-8', newline='')` and keep the endings you read.
- **Bash heredocs with three `<<'EOF'` blocks in one command fail to parse here.**
  Write commit messages and long appends to scratch files first.

## Phase 7 — Wire it up, build, and verify

Three steps, all easy to forget:

1. **Name the fragment by convention** — `study-guides/<name>.artifact.html`, where
   `<name>` is the deck id with any leading `salesforce-` dropped. That is how
   `scripts/lib/guides.mjs` finds it; there is no list in `build-guide.mjs` to edit.
2. **`public/decks/manifest.json`** — add `"guide": "guides/<out>.html"` to the
   deck. This one field is what gets the guide built *and* shown: without it the
   build reports the fragment as an orphan and fails, and the app shows no Guide
   tab (`src/components/TopBar.tsx` renders one only when `deck.guide` is set).
3. Build and check:

```bash
npm run build:guide
grep -ic "<a new heading>" public/guides/<out>.html
node .claude/skills/deck-study-guide/scripts/verify-guide.mjs <out-slug>
```

**Verify with `grep`, never by trusting the build's "built" line** — it prints
for a file it did not need to change.

`verify-guide.mjs` does that grep for every section heading and also checks:
the fragment has no document shell; **it cites no question ids**; the manifest
entry exists; the stylesheet has not diverged; and **the question count the guide
states matches the deck**, which goes stale on every import. Run it with no
argument to check all guides at once. Any FAIL exits non-zero.

**A stale count is rarely only a stale count.** The first run of this script on the
existing guides reported the integration guide claiming 141 and 133 questions against
a deck of 146 — and fixing it meant re-deriving both of that guide's §2 tables, which
had been computed at 133, and then rewriting a paragraph whose *claim* no longer held
at the new numbers ("nothing moved into the requirements domains" had become false).
So when this check fires: re-run the deck's `reclassify-*.mjs`, re-derive every number
that hangs off it, and **re-read the prose built on top of those numbers** rather than
swapping digits. Budget an hour, not five minutes.

That guide drifted because its `reclassify.mjs` **had no runner** and so printed nothing
when invoked — it sat two imports out of date without ever saying so. This is why Phase 3
insists on one.

Finally, load the built page and confirm it renders:

```
mcp__Claude_Browser__preview_start { name: "cert-quiz" }
```

The dev server has a base URL of **`/certQuiz/`**, so the page is at
`http://localhost:5173/certQuiz/guides/<out>.html` — a bare `/guides/...` returns
a one-line "did you mean" page, not your guide. Assert on the DOM rather than a
screenshot: section count, rail link count, and that no `href="#..."` in the rail
points at a missing id.

## Phase 8 — Report

Give the user the domain table, the count of uncovered objectives, and —
separately and explicitly — **anything you found that contradicts the deck**,
flagged as work for `factcheck-deck` rather than done here.

Say where each number came from. The question count and the domain weights both
have a short shelf life, and a guide that does not say when it was measured
invites the next reader to trust a stale figure.

Leave the work uncommitted unless the user asks otherwise.
