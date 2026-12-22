# CertPrep — working brief

A static certification practice quiz. Vite + React 18 + TypeScript + Tailwind,
Zustand for per-deck state, React Router v6, progress in localStorage. No backend
and no auth: the whole app is 16 JSON decks in `public/decks/` rendered by a small
React app, deployable to any static host.

**The decks are the product.** The app is stable and rarely needs work; the
valuable, error-prone, ongoing task is making the question content *correct*. Most
sessions here are deck work, not app work.

```sh
npm install && npm run dev     # http://localhost:5173
```

Supabase is optional. It gates an in-app comments feature behind
`VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` (see `.env.example`); with no keys
the app runs fine and comments degrade off. Never treat missing Supabase config as
a bug.

---

## Skill routing — what to invoke when I ask

| When I say something like | Invoke | Notes |
|---|---|---|
| "clean up / fact-check / verify this deck", "are these answers right?", "check these against the docs", "add sources / references / citations", "I found a wrong answer in deck X" | **`factcheck-deck`** | The primary workflow of this repo. Read it in full before touching deck content — it encodes failures that already happened here. |
| "I just scraped / imported a new deck" | **`factcheck-deck`** | Freshly scraped answer keys are the most likely to be wrong. Run `add-question-ids.mjs` first to mint ids, then fact-check. |
| "audit / structurally check a deck" (no doc lookups) | `node scripts/audit-deck.mjs <deck>` | Phase 1 of the skill, standalone. Cheap. Leads, not verdicts. Takes a **path**, not a bare filename. |
| "the questions read badly / the bot reads them wrong", "fix the punctuation", "format these stems" — **without** changing what a question says | `node scripts/reformat-stems.mjs <edits.json>` | Punctuation, spacing and capitalisation only, guarded so a formatting pass cannot alter the words. See the repo map below. Explanations and keys still go through `apply-findings.mjs`. |
| "explain why the wrong answers are wrong" | `apply-findings.mjs` with `clarified` verdicts | Not a fact-check: no key moves, so no correction notice. Integration-architect is the worked example — see the deck table. |
| "write / update a study guide for deck X", "what does this deck NOT cover?", "how does the deck compare to the real exam outline?", "make me a revision guide / cheat sheet" | **`deck-study-guide`** | Sixteen guides exist, one per deck (`study-guides/`). One hand-maintained `.artifact.html` per guide, written for the learner — no question ids, no maintenance history (see "Learner-facing text" below). Never moves an answer key: a contradiction found while writing goes to `factcheck-deck`. |
| "what did users comment on?" | `npm run review-comments` | Needs Supabase keys configured. |
| "build me a chart / dashboard of deck progress" | `dataviz` | |
| "make this a shareable page / artifact" | `artifact-design` | |

**Do not** hand-roll a bespoke deck-fixing script. That is how this repo
accumulated eleven single-use `fix-*.mjs` files (now deleted). The path is:
write a findings JSON → `apply-findings.mjs`. It enforces invariants that are easy
to forget under fatigue.

---

## Repo map

```
src/                  the app — components, lib/quiz.ts (explanation parsing),
                      lib/richtext.ts (code-block detection)
src/diagrams/         hand-authored SVG figures, keyed by question id in
                      registry.ts — see "Questions that need a figure" below
src/components/blitz/ the Kahoot-style game mode — see "Blitz mode" below.
                      lib/blitz.ts is the pure half (scoring, the speech
                      script), lib/speech.ts drives the browser voice,
                      lib/sfx.ts synthesises the sounds, state/blitzStore.ts
                      runs one game
public/decks/         16 decks + manifest.json + deck-template.json
scripts/
  audit-deck.mjs      structural audit — skill Phase 1. Its duplicate-option check
                      compares options with operators intact; the prose normalizer
                      it uses elsewhere flattens `<=` and `>` (and `=` and `==`) to
                      the same string, which on a code deck reports the two answers
                      as identical when the operator IS the question.
                      All 35 of its findings repo-wide were triaged on
                      2026-08-22 and none is outstanding debt. They come in three
                      shapes. "Explanation argues against its own key" is keyword
                      overlap — sharing-visibility reports 10, the repo high, and
                      three spot-checks (42219114, c9f8748f, ced866bb) all name
                      their key correctly. "Answer count does not match choose N"
                      misfires whenever one option contains the N things ("which
                      two permissions" answered by a single option naming both).
                      "Duplicate option text" fired twice: f3b19bee in data-cloud
                      is a FALSE positive — its options B and D differ only in
                      case ('san jose' vs 'SAN JOSE') and the normalizer
                      lowercases, on a question that is *about* case-sensitivity,
                      the same blind spot as the operator flattening above; and
                      5bd76bd3 in databricks is REAL, two byte-identical options,
                      already disclosed in that question's own explanation.
                      Treat a nonzero count on an already-checked deck as expected;
                      the number that matters is whether it MOVED after your own
                      rewrites landed.
                      **A per-option "why the wrong answers are wrong" section
                      inflates the contradiction check**, because naming each
                      distractor puts its words in the explanation. On
                      integration the count went 3 → 4 as those sections landed.
                      The cure is not to drop the section but to open with the
                      KEYED option's own vocabulary rather than the mechanism's
                      generic name — "A Case Trigger on after insert and after
                      update that publishes the Platform Event" instead of
                      "Platform Events are the canonical mechanism". Doing that
                      took integration to **1**, clearing two findings that
                      pre-dated the pass. **The 2026-09-21 programme settled this
                      across all 14 decks: the contradiction count went 20 → 4
                      repo-wide, and the four survivors are all the choose-N
                      misfire.** Sharing-visibility alone went 7 → 0, which is the
                      strongest evidence that this check reports keyword overlap
                      rather than real defects — provided every opener names the
                      key in the key's own words
  find-duplicates.mjs near-duplicate detector. Two entry paths since 2026-08-21:
                      stem Jaccard >= 0.72, or IDF-weighted keyed-answer overlap
                      >= 0.6 with stems still >= 0.6 (those print a `*`). The
                      stem floor on the second path is load-bearing, not timid —
                      see "Duplicates"
  remove-questions.mjs  removes questions by id; refuses ids bound in
                        src/diagrams/registry.ts. Until 2026-08-17 its indent
                        detection matched the first indented `"`, which is the
                        *second* nesting level, so every run doubled the file's
                        indentation. As of 2026-08-22 only integration is still at
                        4 spaces; agentforce, admin, sharing-visibility and iam
                        were normalized back to 2 as a side effect of
                        apply-findings.mjs, which rewrites the whole deck with
                        JSON.stringify(deck, null, 2). Expect any pass over
                        integration to reformat it too, and to bury a one-line
                        content change under a whole-file diff — check
                        `git diff --stat` before believing a pass touched a lot
  add-question-ids.mjs  mints permanent ids; NEW decks only
  reformat-stems.mjs    punctuation/spacing/capitalisation ONLY, on `question`
                        and `optionA`–`optionE`. Takes an edits JSON; refuses
                        `correct` and `explanation`, which belong to
                        apply-findings.mjs. **The guard is the whole point:**
                        every edit must satisfy
                        `normalize(before) === normalize(after)` — letters and
                        digits in order, ignoring case, whitespace and
                        punctuation — so adding a full stop or splitting
                        `Salesforcewith` passes while adding, dropping,
                        reordering or typo-fixing a word fails. One violation
                        aborts the WHOLE run, including the valid edits beside
                        it. Preserves the deck's existing indentation and line
                        endings, so the diff shows only the lines you changed
                        (integration is 4-space CRLF; every other deck is
                        2-space LF). Use it on scraped stems whose sentences
                        have run together — that is not cosmetic, because
                        `splitForSpeech` breaks the Blitz narration at SENTENCE
                        ENDS, so a stem with none is handed to the synthesiser
                        as one 350-character run
  review-comments.mjs   exports in-app comments to markdown
  test-richtext.mjs     regression suite for the code-fence heuristic
  test-blitz.mjs        regression suite for Blitz scoring + the spoken script
  test-rush.mjs         regression suite for the Jackpot Rush clock and odds
  lib/harness.mjs       what the four test suites share: `loadTs()` bundles a
                        module out of src/ with esbuild (which resolves the
                        `@/` alias from tsconfig.json), plus `check`/`ok`/`tally`
  lib/decks.mjs         `listDeckFiles`, `REF_MARKER`, `splitExplanation` —
                        shared by scripts/ and the skill scripts. REF_MARKER
                        must stay identical to the regex in src/lib/quiz.ts
  lib/guides.mjs        the list of study guides, derived from the manifest
  lib/corrections.mjs   stampCorrection() — LOAD-BEARING, see below
  build-guide.mjs       wraps each study guide's shell-less `.artifact.html`
                        fragment into a standalone page under public/guides/.
                        Wired to `npm run build:guide` and to `prebuild`.
                        The list of guides is derived from the manifest's
                        `guide` fields (`scripts/lib/guides.mjs`); a fragment
                        no deck points at fails the build as an ORPHAN
study-guides/         sixteen guides, each ONE hand-edited `<name>.artifact.html`
                      (no doctype/head/body, because it is also published as a
                      Claude Artifact, which supplies its own skeleton). The
                      Markdown/NotebookLM twins were deleted on 2026-09-28 at the
                      repo owner's request — do not recreate them. The sixteen fragments
                      share one stylesheet BY COPY: lines 5–575 are
                      byte-identical, so a palette change must be made in all
                      sixteen. `lib/report.mjs` is the report runner every
                      reclassify script calls. `reclassify-*.mjs` holds one deck's per-question
                      domain calls against the official exam outline, because no
                      deck's `_cat` tags match the published domains
.claude/skills/deck-study-guide/
  SKILL.md            the study-guide workflow
  scripts/verify-guide.mjs   checks the wiring the build cannot: undeclared
                             fragments, every section heading
                             actually present in the built page, no question
                             ids in the text, stylesheet drift, and whether the
                             question count the guide states still matches the
                             deck. Run it after `npm run build:guide`
.claude/skills/factcheck-deck/
  SKILL.md            the deck workflow
  references/deck-format.md    deck + findings schema
  references/verified-docs.md  URLs already confirmed to render — the
                               compounding asset; always check here first
  scripts/            apply-findings.mjs, check-urls.mjs, replace-refs.mjs
freecram-scraper/     scrape_freecram.py — the scraper only. It cannot see options
                      rendered as IMAGES: freecram serves "which code snippet"
                      questions as screenshots, and those rows arrive with empty
                      optionA–E. The scraper warns ("correct answer X has no option
                      text"); the fix is to read the images and transcribe. See
                      databricks-option-images.json for the letter→image mapping
                      from the 2026-08-15 import
```

`scripts/lib/corrections.mjs` is resolved by absolute path from
`apply-findings.mjs` as `<repo>/scripts/lib/corrections.mjs`. **Never move or
rename it** without updating that resolution, or every findings application breaks.

Raw scrape dumps, past `findings-*.json`, and the one-shot fix scripts were
removed in the Aug 2026 cleanup. They live in git history — recover any with
`git show f9058ab:findings-dev2.json`. Their durable lessons are below; prefer
this file to archaeology.

**They piled up again and were cleared a second time on 2026-09-28**: 56
`findings-*.json` from the August–September passes, plus `admin-dead-refs.json`
and `slack-deck-prep.md`. Recover any with `git show d1c2e45:<file>` (for example
`git show d1c2e45:findings-revenue-cloud-2026-09-15.json`). A findings file is a
pass's working input, not a record — the record is the deck, its correction
notices, and this file. Delete yours once the pass has merged.

### Verification commands

```sh
npm run typecheck        # tsc --noEmit
npm run test:richtext    # 28 tests; run after ANY richtext.ts rule change
npm run test:sets        # 450 tests; the set-chunking arithmetic
npm run test:blitz       # 44 tests; Blitz scoring, time budget and the spoken script
npm run test:progress    # 13 tests; saved progress surviving a deck change. Progress
                         # is keyed by DISPLAY position, deck changes are detected in
                         # DECK order — until 2026-12-12 the remap mixed the two, so a
                         # shuffled deck ("Restart deck") plus any import or dedupe
                         # re-attached answers to other questions and the results
                         # screen graded nonsense
npm run build            # tsc -b && vite build
```

The richtext suite ends with a deck-wide sweep whose block count spikes if a
detection rule starts over-firing. A rule change that leaves the count flat and
the tests green is safe; a spike means the heuristic now eats prose.

`test:blitz` ends with a sweep of its own reporting how many questions carry
code — 115 of 2,031 as of 2026-12-14 (74 before the Platform Developer imports, whose 41 code questions are all real fences or markup options). That number is the *listener's* view of the same
heuristic, since a code block is spoken as "Code shown on screen" rather than
read out, so it moves for exactly the same reasons the richtext count does.

### Blitz mode

A Kahoot-shaped alternative to the exam view, at `/deck/:deckId/blitz`. The
question is read aloud by the browser's own voice, a clock drains, big
colour-and-shape tiles take a single tap, and a podium at the end offers a
rematch over only what you missed. Built 2026-09-05 because the repo owner
loses attention on long stems and skips reading them; the read-aloud is the
point of the mode, not decoration.

**It never writes to `quiz:progress:*`.** Blitz keeps its own two keys —
`quiz:blitz:settings` and `quiz:blitz:best:<deckId>` — and reads deck progress
only to borrow the display order and the active set, so "Set 3" means the same
stretch of deck in both modes. Letting an eight-second guess count as an
answered question would quietly change what the accuracy figure on the deck
picker means, which is the number all the deck work in this file exists to keep
honest. If you are asked to "make blitz count", that is the decision being
overturned.

Six things are load-bearing and easy to undo by accident:

- **Read-aloud is three-way, not a toggle**: question only, question and every
  option, or off (`ReadAloudMode` in `lib/blitz.ts`; `speechScript` takes an
  `includeOptions` flag). The stem is the long part and the part that gets
  skipped; the options are short and already on screen, so reading only the
  question is frequently the quicker way to play rather than a lesser one — a
  144-character stem reads in 7 seconds where a 341-character one plus five
  options took 28. It was a boolean first, so `coerceReadAloud` in
  `blitzStorage.ts` still migrates a stored `true` to `all` and `false` to
  `off`. **Do not drop that migration** while anyone has old settings saved.
- **The clock starts when the reading finishes, not when the question appears.**
  Stems here reach 1,200 characters, about 80 seconds of speech. A timer racing
  the narrator would punish exactly the questions the voice exists to make
  bearable. Answering during the reading is allowed and scores full marks.
- **Option order is never shuffled** — only question order. Explanations name
  options by letter ("Option D is correct because…"), so reordering them would
  make the deck's own prose wrong.
- **Every tile carries a letter, a colour *and* a shape.** Around one man in
  twelve cannot separate the red tile from the green one, and this mode asks for
  an answer in a second.
- **Code is never read aloud.** `speakableText` replaces a block with "Code shown
  on screen" and `timeBudgetSeconds` adds 10 seconds instead — the same bonus a
  question with a `src/diagrams/registry.ts` figure gets. Reading a snippet out
  produces "open brace, public static void".
- **No utterance exceeds 200 characters.** `splitForSpeech` breaks the stem at
  sentence ends. Long single utterances stall or truncate in several browsers,
  and short ones also just sound better.

**Voice quality is a browser choice, not a code choice, and the difference is
enormous.** Chrome on Windows exposes only the SAPI5 voices from the 2000s —
Microsoft David, Zira, Mark — which sound like a satnav. Edge streams
Microsoft's neural voices through the *same* `speechSynthesis` API, named
"Microsoft Aria Online (Natural) - English (United States)" and so on, with
nothing to install and no key. If read-aloud is ever described as unbearable,
the first question is which browser, not which code.

**The picker only offers English voices.** Every question in every deck is
English, and a machine can list a couple of hundred voices across forty
languages — a Spanish voice reading a Salesforce stem is a way to break the
mode, not a feature. `englishVoices()` falls back to the whole list when there
is no English voice at all, since a bad voice beats an empty picker.

`speech.ts` therefore ranks voices by `voiceQuality()`, which reads the tier off
the voice's *name* — there is no API for it. Natural/neural first, then Apple's
"(Enhanced)"/"(Premium)" and Google's, then everything else. **`localService` is
only the last tiebreak, and moving it up would undo the whole thing**: the first
version preferred local voices outright, which on Edge sorts four hundred neural
voices below Microsoft David and hands every new player the worst option on the
machine. The lobby groups the picker by tier and, when nothing better than
`standard` exists, says so and points at Edge.

A stored `voiceURI` is per-engine, so the lobby re-picks a default whenever the
saved one is not in the current list — otherwise opening the app in a second
browser leaves the setting pointing at nothing.

**On a phone it works, with three things done specifically for it.** The tiles
come out at 343x93 and answer on a single tap, and the hotkey hints are hidden
where there is no keyboard. The three that are not obvious:

- **`primeSpeech()` runs inside the Start tap.** Safari on iOS only lets speech
  begin from a real user action, and Blitz's first utterance fires from an
  effect about three seconds later, after the 3-2-1. Without a silent
  zero-volume utterance spoken from the button itself, the narrator would never
  speak on an iPhone — silently, with the clock starting straight away.
- **The full-screen views use `100dvh`, not `100vh`.** iOS reports `100vh` as
  the height with the toolbar *hidden*, so a `h-screen` layout has its last
  rows under the browser chrome until you scroll. `QuizView` and `DeckPicker`
  still use plain `h-screen` and have the same flaw, less visibly.
- **The stall watch resumes a synthesiser it finds paused.** The keep-alive
  pauses and resumes to dodge Chrome's cutoff, and on iOS the resume does not
  always take. A paused engine still reports `speaking`, so nothing else would
  notice — the question would sit there with no clock.

**None of that is verified on real hardware.** It was tested under mobile
emulation (Android UA, touch events, 375x812), which proves the layout and the
tapping and nothing about iOS's speech quirks. If read-aloud is silent on an
iPhone, `primeSpeech` is the first thing to look at.

The Web Speech API is old and fails in ways worth knowing before debugging it.
`getVoices()` is empty on the first call in Chrome and fills in asynchronously.
An utterance referenced only by the call stack can be collected mid-sentence, so
`speech.ts` holds the one in flight in a module reference. `cancel()` fires
`onend` — and an `onerror` of `canceled` — on whatever was speaking, so every
callback is gated on a generation token.

**Chunks are spoken one at a time, each starting the next from its own `onend`.
Do not go back to handing the engine the whole queue at once.** That was the
first design and it cut long questions off mid-sentence, which is the bug the
repo owner reported on 2026-09-05. Three things compounded:

- **Only the last utterance had an `onerror`.** A failure in any earlier chunk
  went unhandled and took the rest of the queue with it. The streamed neural
  voices fetch audio per utterance, so a chunk failing is routine — and the
  longer the question, the more chunks, the likelier it happened. Every
  utterance now handles its own error and simply moves to the next one, so a
  bad chunk costs one chunk.
- **Starting the clock cancelled the voice.** `beginAnswering` changes `phase`,
  and `phase` was a dependency of the narration effect, so the escape hatch for
  a *dead* narrator killed a merely *slow* one. The effect is keyed on
  `narrationToken` now — a counter the store ticks once per question — so
  reading and the clock are independent. A false alarm costs a clock that
  starts early over a voice that keeps going, which is the right way round.
  `feedback`/`done` and the Skip button cancel explicitly, because those are
  the real reasons to stop talking.
- **The stall poll was too twitchy**, at 1.5s of silence. A streamed voice
  pauses that long between chunks routinely. It is 4s now, and on firing it
  steps to the *next chunk* rather than declaring the reading over — verified
  by killing the engine mid-sentence with `speechSynthesis.cancel()` from the
  console, after which the narration resumed in 4.9s and finished the question.

**When the poll steps past a chunk it cancels first, and a stepped-past
utterance cannot move the pointer.** Both guards close a duplication hazard the
first version of the recovery had: `speak()` appends to the engine's queue
rather than replacing it, and a stale utterance still fires `onend` — verified
directly, speaking A then queueing B without cancelling logs `A start, A end, B
start, B end`. So a chunk that was merely slow rather than dead would advance
the pointer a second time when it finally finished, re-queueing the next chunk,
and each duplicate would advance again — the rest of the question spoken twice.
The trigger is a chunk the engine reports as neither `speaking` nor `pending`
while still intending to play it, which is exactly the streamed-voice fetch the
4s threshold exists to tolerate, so the hazard lived in the same case as the
cure.

The poll also resumes an engine it finds `paused`, and `BlitzStage` keeps a
duration watchdog for one stuck speaking forever. **Without those a question
sits there with no clock and no way forward**, which is the failure this mode
cannot afford.

**The `pause()`/`resume()` keep-alive was removed.** It existed for Chrome's old
~15s cutoff, which does not reproduce here — a 24.7s single utterance completed
with one `start` and no keep-alive running. Against that it fired every 9s,
mid-utterance at any rate below about 1.0, and pausing a streamed voice
mid-fetch is a plausible way to lose it. Chunking to 200 characters plus the
per-chunk stall recovery covers the cutoff far better. Re-introduce it only
with a reproduction.

Four bugs found during the build and the review that followed, all worth
recognising again:

- **A verdict screen that skipped itself.** The hold was a countdown in state;
  the effect that reset it and the effect that read it ran in the same commit,
  so the check still saw the previous question's zero and advanced instantly.
  It is a *deadline* now. Any "held for N seconds" UI in React wants a
  timestamp, not a counter.
- **Arriving with `?source=` wiped the saved settings.** The effect that read the
  query parameter ran on the first render, before the deck had loaded and before
  `init` had pulled settings out of localStorage — so `updateSettings` wrote the
  *defaults* back. It is gated on `deckLoad.status === 'ready'` now, which also
  guarantees it runs after `init`. Anything that patches persisted state from a
  URL has this shape.

- **A sound could have swallowed an answer.** `commit` played its verdict sound
  *before* writing state, and `sfx.tone()` had no try/catch. A Web Audio failure
  would have thrown past the `set`, leaving the phase on `answering` with an
  expired clock — so the timeUp effect re-committed and re-threw every 100ms
  forever. Sound now fires after the state is written, and `tone()` swallows its
  own errors. **Never put a best-effort side effect ahead of the state change it
  decorates.**
- **A guard that stranded the podium.** `init` is called from an effect keyed on
  a `useMemo` identity, so it was made idempotent to stop a discarded memo
  wiping a live run. The first version skipped re-init for any phase but
  `lobby` — which meant finishing a run, leaving, and coming back showed the old
  podium again. Only `countdown`/`reading`/`answering`/`feedback` are protected;
  `done` must fall through.

The deck-picker card is worth a note too. It has two destinations, so it cannot
be wrapped in a single `<Link>` — nesting links is invalid and the inner one
stops working. The first fix stretched an invisible `<Link>` across the card,
which works but **paints above its static siblings, so the deck name and
description could no longer be selected**. It is now a click surface with the
real link on the title, and the click handler bails when
`window.getSelection()` is non-empty, so ending a drag-select does not navigate.

Not built, and asked about at the time: survival mode (three lives) and an
audio-only mode that hides the stem until you answer. Both were deliberately
deferred, not overlooked.

### Reading preferences — the gear in the top bar

`lib/prefs.ts` plus `components/SettingsMenu.tsx`. Today it holds one setting,
the **question font**: Serif (the original Instrument Serif), Sans, Inter, System,
or Mono. Added 2026-09-05 at the repo owner's request; Inter joined on 2026-10-11.

Two things about how it is wired, both deliberate:

- **The choice is published as a CSS custom property (`--font-question`) on the
  root element, not threaded through React.** Question text appears in three
  unrelated places — `QuizView`, `BlitzStage` and `ReviewScreen` — and none of
  them needs to re-render when the setting changes; the variable repaints them.
  Adding a fourth place is a one-line style change, not a prop.
- **It is applied in `main.tsx` before the first render**, so a reader who has
  chosen a font never sees a frame of the default one.

Every stack offered is loaded by the single Google Fonts `<link>` in
`index.html` or needs no loading (`system-ui`). **A new face goes into that same
request, never a second one** — a separate fetch would put a font download in
front of the question a reader is waiting to read.

The setting covers the question *stem* only. Options stay in the body sans,
which is already the most legible thing on the screen; pushing the default
serif onto them would make them worse, not better.

**The body sans is Inter since 2026-10-11** (`fontFamily.sans` in
`tailwind.config.js`), at the repo owner's request; it was Source Sans 3. Source
Sans stays loaded because the picker's "Sans" option still offers it for the stem.

### Focus mode — the timer button in the top bar

An optional Pomodoro plus generative focus music, added 2026-10-17 at the repo
owner's request. `lib/pomodoro.ts` (pure timer logic), `state/focusStore.ts`,
`lib/focusMusic.ts`, `components/FocusMenu.tsx`. Decisions the owner made, so do
not "fix" them back:

- **In the top bar, not the right sidebar**, because that sidebar only exists at
  `xl`. On a phone a running clock replaces the icon, and the deck pill shrinks
  to nearly nothing while it shows — accepted.
- **Focus end rolls straight into the break; break end waits** for a click.
  Focus 25/45/50/60, break 5/10/15.
- **The music is independent of the timer** — it keeps playing through breaks
  until switched off, including in Blitz, where it can clash with the narrator.
- **Never writes `quiz:progress:*`.** Its keys are `quiz:focus:settings` and
  `quiz:focus:timer`. A reload resumes a block, catching up on phases that ended
  while the page was closed (no chime for those). `musicOn` is not persisted,
  since audio cannot start without a click.
- **Time is a deadline (`endsAt`), never a counter** — the Blitz verdict-screen
  lesson. One module-level interval runs only while a phase does.
- **The music is composed live, never played back**: a Markov chain over diatonic
  seventh chords (12–20 s each), random-walk bells on the pentatonic (no
  semitones, so they never clash with a chord), a key change every 3–6 minutes,
  and a 3 s lookahead scheduler. Zero audio bytes. It has its own `AudioContext`,
  separate from `sfx.ts`. Verified 2026-10-17 that the context runs and schedules
  oscillators after a real click; how it *sounds* is the owner's call.

### Jackpot Rush — the slot machine in the right sidebar

A joke survival mode added 2026-10-30 at the repo owner's request, deliberately
louder than the rest of the app. `lib/rush.ts` (pure: clock, difficulty,
spin, heat), `state/rushStore.ts`, `components/rush/` (`RushGame.tsx`,
`SlotSymbol.tsx`), styles at the end of `styles/index.css`, tests in
`npm run test:rush`. Decisions the owner made:

- **It lives in the right sidebar as a fourth tab, "Rush"**, beside Comments,
  Notes and Refs, and the tab label carries the live clock. That sidebar only
  exists at `xl`; below it the original corner card (`RushDock`) is kept, but
  **desktop is the only target** — the owner asked not to spend effort on
  mobile.
- **Not a separate route.** It scores whatever is submitted in the exam view,
  by subscribing to the quiz store. So, unlike Blitz, **its answers are
  ordinary answers and do write `quiz:progress:*`**. Its own keys are
  `quiz:rush:settings` (difficulty) and `quiz:rush:best:<deckId>:<difficulty>`.
- **Three difficulties** (`DIFFICULTIES`): Easy 4:00 / +1:00 / −0:15 / jackpot
  +1:00 (the original game), Normal 2:00 / +0:30 / −0:15 / +0:45, Hard 1:00 /
  +0:20 / −0:20 / +0:30. Normal is the default; four minutes felt too long.
- The slot machine spins on each right answer and pays on three of a kind at
  **exactly 1 in 8** (rolled first, not left to independent reels, which would
  be 1 in 49 with seven symbols). A run lives in memory; leaving the deck ends it. **There is no
  cash-out**: it only ended a run early, and the owner found it confusing.
- **The Tincho chip is an easter egg — keep it.** Tincho is the owner's
  colleague, who came up with this mode first. His green casino chip is a
  seventh reel symbol; three of them is **1 in 48 spins** (`TINCHO_SHARE` of
  the jackpots) and pays **double** the jackpot, with its own banner, chip
  rain and fanfare. It is deliberately not listed in the rules.
- **The reel symbols are drawn SVG, never emoji.** Windows renders the keycap
  7 as a grey tile that reads as a calendar, and no emoji set looks like a
  real slot machine.
- Streak lights at 3 / 5 / 8 in a row via `html[data-rush-heat]`: a screen-edge
  glow, then colour cycling, then the question column itself sways. Every effect
  layer is `pointer-events: none`, and `prefers-reduced-motion` stops them all.

### Questions that need a figure

Some scraped items were written against a diagram that did not survive the
scrape. The earlier workaround flattened the picture into a bracketed
`[Diagram — sequence. A -> B: ...]` blob welded onto the stem, which is
unreadable and, for anything whose answer turns on nesting or timing, does not
actually carry the mechanism. **Do not add more of those.** Draw the figure.

`src/diagrams/registry.ts` maps a question `id` to a hand-authored inline SVG.
Nothing changes in the deck JSON — ids are permanent, so the binding survives
stem edits, and an SVG inlined into a deck file would make the content
uneditable. `primitives.tsx` holds the sequence-diagram vocabulary (lifelines,
activation bars, self-calls, leg chips); the two component-style figures are
bespoke.

**A figure is for a diagram, not for code.** The Databricks import arrived with six
questions whose *options* were code screenshots. Those were transcribed into real
`optionA`–`optionE` text, not drawn: `lib/richtext.ts` already renders fenced code in
options, and an SVG of code is unselectable, unsearchable and uncopyable. Only one of
the six needed the registry — `e15b1b0a`, whose *stem* referenced a table-format
exhibit that had no text equivalent.

**A figure for IAM `d182829d` (the SSO landscape) was added on 2026-12-22**, redrawn from the source page without its decorative logo.

**All five current figures are redrawn from the original exam images**, which
the repo owner supplied on 2026-08-11 (and, for `e15b1b0a`, recovered from the
source page during the 2026-08-15 scrape). Two of them had first been drawn from the
stem alone, and comparing them against the originals moved real details — most
sharply in `0ae13744`, where the lettered legs sit on the participant that is
*waiting* (A on the UI Component, B/D/F on the Middleware as it makes each
sub-call), not on the participant being called, which is where a from-the-prose
reading naturally puts them. **Ask for the source image before drawing from a
stem.** The answer key did not move, but the figure was teaching the wrong
convention.

Five rules the existing figures follow:

- **Paint with the CSS variables, never literal hex.** The figure should
  inherit the palette, not sit on top of it.
- **No mark may single out the keyed option.** These render *above* the
  options, before the reader has committed. State the mechanism; leave the
  reasoning alone. Captions say how to read the notation, not what the answer
  works out to.
- **Mark a reconstruction as one.** Set `reconstructed: true` when no original
  figure survived and you drew it from the stem. It renders a chip and a
  figcaption note; a reader deserves to know it is not the exam's own artwork.
  No current figure sets it — the flag exists for the next one drawn blind, and
  comes off once the original turns up and the drawing is checked against it.
- **Do not reproduce the source's typos.** The eligibility figure misspells
  "Eligibility" three times; the redrawing spells it correctly. Fidelity is to
  the structure, not the proofreading.
- **Verify geometry in the browser, not by eye in the source.** Coordinates
  computed while writing collide in practice. Load the question and compare
  every `<text>` bounding box in *screen* space — `getBBox()` ignores `<g
  transform>` and will report false overlaps for anything inside the legend.

The question column is ~550px with both sidebars open, so a five-lifeline
diagram cannot fit legibly. Figures scroll sideways at their `minWidth` and
Expand opens them full-viewport. That overlay stops keystrokes in the capture
phase on purpose — `lib/shortcuts.ts` binds Enter, the arrows and 1–5 on
`window`, so without it paging an expanded diagram would answer the question
underneath.

---

## Deck state — as of 2026-08-25

**2,144 questions across 16 decks, all 2,144 cited with a real URL** (re-measured 2026-12-22, after one duplicate, `40262389`, left the IAM deck; 2,145 on 2026-12-20, after 25 questions went into the IAM deck; 2,120 on 2026-12-16, after the Claude Associate deck was imported; 2,031 across 15 decks on 2026-12-14, after the Platform Developer deck was imported and fact-checked at 90 questions and then grown to 131 from a second dump the same day, to 133 with two questions copied from Dev II, and to 137 with four from a practice-question sample; 1,863 across 14 decks on 2026-09-28, after three duplicates were removed from data-cloud, databricks and dev-2; 1,866 on 2026-09-26 after 106 new questions went into agentforce; the paragraph below is the 1,760 history). Gap zero,
unparsed-marker count zero, re-measured 2026-09-12 after two freecram dumps added 105
questions to app-builder on 2026-09-11 (see its row and the import note below) and a
second duplicate sweep removed 2 the next day — the same 2026-09-11 also put five into
integration, taking the count from 1,652 to 1,657 first. Run the command below before
trusting the number — it is cheap.

Two corrections folded into that figure. The 1,623 this line carried was **one short**
of the truth even on the day it was written: the integration deck holds 141 questions,
not the 140 its row still claims, so the real baseline was 1,624. **The table's Q
column therefore sums to 1,651 while the measured total is 1,652** — the row is the
stale half, not the total, and it is corrected alongside that deck's readability pass.
Measure with the command below rather than adding the column up. And the deck count is
14 again, not because a deck came back but because
**claude-architect-foundations arrived on 2026-09-08** — 28 questions, imported and
fact-checked in the same pass. That is the second time in three weeks a "there is no
next deck" claim was overtaken, after the 2026-08-25 loose-question import; treat the
total as a measurement with a short shelf life, never as a settled fact.

**The "coverage has stopped moving, there is no next deck to cite" claim this section
carried was overtaken on 2026-08-25, in the way it predicted.** No new *deck* arrived;
instead two files of loose exam questions were dropped on the integration deck, and
**7 of the 41 were new** (the other 34 were already in the deck). Fresh questions come
in uncited, so the total moved and the coverage check had to run again. The lesson to
keep: coverage is only stable between imports, and an import does not have to be a
whole deck. The next batch of loose questions brings the problem straight back.

The passes that got there, newest first: data-cloud-consultant 2026-08-21 (100, closing
the last uncited deck), dld 2026-08-20 (138), admin and data-architect
2026-08-19 (154 and 135), slack-consultant 2026-08-18 (37), sharing-visibility and
agentforce 2026-08-17 (136 and 121), revenue-cloud and databricks 2026-08-15 (135 and
148). Per-pass detail is in the deck table below and in the `findings-*.json` files (removed 2026-09-28; recover with `git show d1c2e45:<file>`).

Most of the admin number was not new research: 47 of those questions *already had*
citations the app was silently refusing to render. See failure pattern 4c.

`git show 2dadd33^:public/decks/claude_questions.json` recovers the removed deck below
(74 questions), and restores its ids with it — so Supabase comments left on those
questions would rebind rather than stay orphaned. **This line used to say `HEAD:` and
had silently stopped working**: `HEAD` was the removal commit only on the day the line
was written. Pin the commit, not the ref, in any recovery command you leave behind.

**The claude-questions deck was removed on 2026-08-17** at the repo owner's request —
74 questions of Claude/Anthropic product trivia, uncited and, in their words, "wrong
in many ways". It was never a certification deck and nothing in the app referenced it
beyond its manifest entry. That removal is why the totals dropped from 1,697 / 14 decks.

**Three more questions went the same day, in a separate pass.** Two revenue-cloud
copies (`ac4ee893`, `f5adf9ac`) and one platform-developer-2 copy (`c74b1c3e`), each
a pair its own fact-check had turned from `DIFFERS` into `SAME`. Nothing was lost —
all three pairs were identical in options and in key. That pass also repaired eight
admin reference blocks against rendered documentation (see the admin row).

Measure coverage with a URL test, not by looking for the `References:` marker. The
app's parser (`src/lib/quiz.ts`) treats **every** non-empty line after the marker as
a reference and does not require a URL, so a question can render a References section
with nothing clickable in it — prose like "Salesforce Agentforce Documentation: SDR
Agent Setup > Channels", plus the occasional empty block. It degrades gracefully
(`linkifySegments` only linkifies real URLs) but it is unverifiable by a learner and it
inflates any naive coverage count.

**That gap closed on 2026-08-18 and is still zero: 1,760 marker blocks, 1,760 with a
URL** (re-measured 2026-09-21, after the readability programme touched every deck; the 1,209 this line used to carry was the count at the
time it was written, three deck passes ago). The last of the gap went with the
agentforce pass (24 questions, 88 prose lines) and the admin reference repair (3). Keep
measuring it anyway — the check is cheap, and the next scraped import brings the problem
straight back.

**A block that renders with a URL in it is still only two of the three things that can
go wrong.** The third is a block that never renders at all, which no URL test catches
because there is nothing to test. That is failure pattern 4c, and it is what the admin
deck was hiding.

**Use the app's own regex when you measure, not `^References:`.** This file used to
describe the parser as splitting on a `References:` line "at the start of a line".
The actual expression at `src/lib/quiz.ts:9` is
`/(^|\n)\s*References?\s*:?\s*\n?/i` — it tolerates leading whitespace, a missing
colon, and the singular "Reference". The two agree on today's decks, but they diverge
in the direction that matters: a naive `^References:` count can report a block the app
never renders. The command below uses the app's expression and also counts the
questions where a marker exists but the parser cannot see it.

That corrects a figure this file previously carried. The old row claimed a
106-question gap split agentforce 73 / revenue-cloud 30 / admin 3. Measured per
question, the gap is 39; 73 is close to agentforce's count of URL-less reference
*lines* (79), so the old number appears to have counted lines and labelled them
questions. Count questions, and re-measure rather than copying the previous row:

```sh
node -e "const fs=require('fs'),p=require('path');const d='public/decks';const APP=/(^|\n)\s*References?\s*:?\s*\n?/i;let m=0,c=0,h=0;fs.readdirSync(d).filter(f=>f.endsWith('.json')&&!/manifest|deck-template/.test(f)).forEach(f=>{const qs=JSON.parse(fs.readFileSync(p.join(d,f),'utf8'));if(!Array.isArray(qs))return;qs.forEach(q=>{const e=q.explanation||'';const x=e.match(APP);if(x){m++;if(/https:\/\//.test(e.slice(x.index+x[0].length)))c++;}else if(/References?\s*:/i.test(e))h++;})});console.log('renders',m,'cited',c,'gap',m-c,'| marker present but UNPARSED',h)"
```

The last number is the one this file kept missing. It was **48** before the admin pass
— 47 in admin, 1 elsewhere — then **1**, and is **0** now. That last survivor was
`46cb24ed` in dld: its marker sat mid-sentence, and its two references were bare
`help.salesforce.com/...` strings with no scheme, so they would not have linkified even
if the block had rendered. The dld pass replaced the whole explanation, which is the
only fix that works — see failure pattern 4c. Keep running the check anyway; the next
scraped import brings the problem straight back.

Reference coverage is a *necessary* signal but **not a sufficient one** — the skill
requires a citation on every verdict including `confirmed`, so a fully checked deck
always reaches N/N, but a deck can reach N/N without its answers ever having been
checked. The IAM row below is the worked example. Read the Verification status
column, not the Cited column.

| Deck | Q | Cited | Verification status |
|---|---:|---:|---|
| databricks-data-engineer-associate | 146 | 146 | **Fully checked** (2026-08-15) — 8 keys moved, 11 reasoning fixes, in the same pass that imported it. First non-Salesforce deck. Deduped 148 → 147 on 2026-08-22 (`e22e750b`, which was unanswerable as printed). **Readability pass 2026-09-21, the fourth deck to get one:** 7 stems reformatted and all 147 explanations carry a "Why the other options are wrong:" section — **497 discard lines**, applied as `clarified`, stamps 15 → 15. The stem survey was tiny for a 147-question deck (3 unpunctuated, 4 no-space, 10 over-long with no late comma) and most hits were code (`java.lang.OutofMemoryError`, `jdbc:sqlite:`), so only five run-together sentences, one fused pair (`Databricksto`, `rawJSON`) and one comma were real. The seventh edit is `d4cff52c`, whose scraped SQL had its commas turned into full stops (`count_a. count(*) as count_b.count(col1)`); it is now fenced, so **richtext went 73 → 74 code questions on purpose** — that is the fence, not the heuristic. Its `col > 1` for `col1` and the option-D `nun` typo in `be6c2bbb` are left, since fixing them changes letters. Audit **2 → 2**, both the known findings (#104 choose-N misfire, `5bd76bd3` duplicate options); the contradiction check stayed at 0 throughout. One silent prose fix worth knowing: `47a349af` keys Data and its old explanation also placed notebooks in the customer's cloud account, which the architecture overview it cites contradicts — key unchanged, prose corrected |
| salesforce-platform-developer-2 | 145 | 145 | **Fully checked** — 8 rounds, 2 keys moved. Deduped 148 → 147 on 2026-08-17, then 147 → 146 on 2026-08-22 (`4f119a16`). **Readability pass 2026-09-11, the third deck to get one:** 29 stems reformatted and all 146 explanations carry a "Why the other options are wrong:" section — **421 discard lines**, applied as `clarified`. Audit went **2 → 0** through the pass (both pre-existing findings cleared by keyed-vocabulary openers). **One key moved as a side effect, `474e9918` D → A**: the scrape had welded `AccountTriggerHelperfuture(callout=true) {` together and the earlier pass keyed the CalloutException on the reading that the annotation was malformed; restoring the lost `{`, `@` and line break (punctuation only, guard-verified) shows a correctly annotated future method called once per record, which on a bulk update throws Too many future calls — the only option that is a LimitException, which is what the stem asks for. Applied through `apply-findings.mjs` as `corrected`, not through the readability path. **Five OCR typos left in stems** because fixing them changes letters: `notinyxternalSystem` ×2, `getSemeData`, `ERF Number_c`, `asccuntRisteryManager`, `http objectHttp`. This is a code deck, so the survey's "no space after punctuation" (36) and "over-long sentence" (33) counts are almost all code — `System.assert(`, `acct.Id`, unfenced snippets — and stay put; only the 5 prose joins and 22 terminal stops were real |
| salesforce-integration-architect | 146 | 146 | **Fully checked** — 37 stamps, 15 keys moved. Spot-rechecked 2026-08-10: citations sound, content current, 0 wrong answers found. Grew 133 → 141 on 2026-08-25 from two files of loose exam questions (see the import note below), then **141 → 146 on 2026-09-11** with five questions recovered from the orphaned `feat/integration-8-new-questions` branch (`5db48275`, `43cb606c`, `831af2e0`, `7b684ea4`, `c78d313d`) — fact-checked on 2026-08-24 with every citation read at body level, and the branch's other three were duplicates of items main already held (same option sets at stem 0.72–0.91). Their explanations were laid out in the readability format before landing, so the section count below is 146 of 146. **Readability pass 2026-09-08 — the only deck with one, and the model to copy:** 37 stems reformatted via `reformat-stems.mjs` (27 had no terminal punctuation, 5 held fused words like `Salesforcewith`) and **all explanations now carry a trailing "Why the other options are wrong:" section with one line per non-keyed option** — 350 discard lines, applied as `clarified` verdicts so no key moved and no correction notice fired. Its **27 in-app comments were already worked through** — they are the largest comment set in the repo and read like open disputes ("It is B", "Might be D"), but the repo owner confirmed on 2026-08-17 that they were addressed. Do not re-triage them as new signal |
| salesforce-iam-architect | 140 | 140 | **Deduped 141 → 140 on 2026-12-22** (`40262389`, twin of `3fc81d5f`, reported in a comment). **Grew 116 → 141 on 2026-12-20** from questions the owner pasted (an ExamTopics-style set and the 27 free salesforceexams.com questions), fact-checked in the same pass: 47 pasted, 22 twins of deck items, **25 added, 0 keys moved** (every key the paste or site gave matched the docs; where a twin disagreed, the deck had already moved it, e.g. Delegated Authentication is SOAP-only). The freecram `Identity-and-Access-Management-Architect.v2023-09-29.q122` dump was scraped too and **every one of its 122 rows is already in the deck** (lowest match 0.86), since the deck was built from it; the older `v2023-06-17.q81` was not scraped. salesforceexams.com has 109 questions but only 27 are free. New items lean on the Identity Connect implementation guide PDF (AD-group mappings, the AD Password Sync Plugin) and KB `000385468` (the API Client Certificate is what outbound messages and delegated auth present). **Identity Connect is being retired** (KB `000390663`, security updates only, no replacement), now said in the new items and in the guide. One keyed on judgment: the citizen-registration item keys Login Discovery; the field capture is really the Configurable Self-Reg Page, which is not offered. Audit 0, `find-duplicates.mjs` 1 known pair, guide re-measured (Community now 18.4% against 18%). **Earlier: fully checked** (2026-08-10) — 3 keys moved, 7 reasoning fixes. **Readability pass 2026-09-09, the second deck to get one:** 38 stems reformatted (34 had no terminal punctuation, all of them a trailing "Choose N answers"; 4 hand-written comma insertions) and all 116 explanations now carry a "Why the other options are wrong:" section — **313 discard lines**, applied as `clarified` so no key moved and no notice fired. Its audit **stayed at 0** through the pass, against integration's 3 → 4 → 1, because every rewritten explanation opens in the keyed option's own vocabulary. **Zero fused words** — this scrape did not eat spaces, unlike Dev II's. Read the readability note below before assuming the >200-char metric moves on every deck |
| salesforce-admin | 154 | 154 | **Fully checked** (2026-08-19) — 2 keys moved, 5 flagged, 60 explanations rewritten. 13 keys had already moved in the ADM-201 merge pass. Its real defect was the citation layer: only 36 questions rendered a References block, **47 more carried a marker the parser could not see**, and **24 of the 36 legacy `sf.` ids tested were dead** — see failure patterns 4b and 4c. **Readability pass 2026-09-21:** 29 stems reformatted and all 154 explanations carry a "Why the other options are wrong:" section — **426 discard lines**, applied as `clarified`, stamps 21 → 21. Audit **0 → 0**. The retired-label notes from the 2026-08-19 pass (Critical Updates → Release Updates, the Stage Setup Flow, the Process Builder end-of-support date) all stay above the section |
| claude-architect-foundations | 28 | 28 | **Fully checked** (2026-09-08, in the same pass that imported it) — 1 key moved, 1 flagged reasoning fix, 12 silent clarifications. First Anthropic deck, and the **easiest doc estate in the repo to verify**: `platform.claude.com` returns a real HTTP 404 for an invented id, so URL checking needs no browser. Read the three caveats below before trusting the row. **Readability pass 2026-09-21:** 3 stems reformatted — the smallest survey in the repo, because this deck was authored rather than scraped — and all 28 explanations carry a "Why the other options are wrong:" section, **84 discard lines**, stamps 2 → 2. Audit **2 → 2**, both pre-existing choose-N misfires. The `92663975`/`36351fa3` tension is preserved: their discard lines argue only from each stem's own scenario and never claim split-versus-consolidate is wrong in general |
| claude-associate-foundations | 89 | 89 | **New deck, imported and fully checked on 2026-12-16** from freecram `Anthropic.CCAO-F.v2026-10-10.q75` (75 rows, all parsed) plus 23 questions the owner pasted from a freecram PDF. 98 in, 9 repeats out (one internal to the dump with shuffled options, one a weaker-distractor copy of the Opus item). **0 keys moved**, which by the usual heuristic is a red flag, so read why: this exam is judgment, not product trivia, and the dump is recent. The few product facts that decide an item (memory entries survive chat deletion, incognito chats are kept 30 days, Skills work outside Projects, credit and hiring are high-risk in the Usage Policy) all confirmed the key. All 89 explanations were rewritten from the docs in the readability format; the dump's cited old exam objectives and a nonexistent "Python in Artifacts" feature. **The citation caveat is the Slack one**: many items cite the exam guide or the AI Fluency glossary as orienting, not decisive. **Two keys have a second defensible answer, said in their prose:** the bottleneck item (queue length keyed, cycle time close behind) and the move-to-a-fresh-chat ordering (3,2,4,1,5 keyed; 2,3,4,1,5 also works). The customer-case redaction item also keeps a name and account number the summary does not need. **The exam was rebuilt on 2026-12-07** (guide v1.1: 70 items with 60 scored, 120 min, 720/1000, $99, six domains instead of seven), after the dump was taken; `_cat` uses the six current domains: Task Definition 20, Output Evaluation 14, Capability 12, Workflow 21, Configuration 8, Responsible Use 14. Configuration is 9% of the deck against 15% of the exam, the biggest gap. Options name only Haiku, Sonnet and Opus; the prose mentions Fable. Audit 0, `find-duplicates.mjs` 0. Study guide written the same day, and every explanation was re-read against the pages then: no key moved, two explanations were reworded |
| salesforce-agentforce-specialist | 227 | 227 | **Grew 121 → 227 on 2026-09-26** from freecram `Agentforce-Specialist.v2026-08-19.q164`, fact-checked in the same pass: 106 new questions, **6 keys moved against the dump** (`3641dfeb` Sales Agent → Employee Agent, which is not a documented type; `1f4db906` permission set group → a new Einstein Agent permission set; `eb9f3369` automatic Sales Emails grounding → record merge fields, the dump's own explanation argued it; `23d1457b` context → custom variables; `b95f0351` "Clone" → Save as New Template, since Prompt Builder has no Clone action; `2e95acca` Testing Center → Digital Wallet for credit visibility) and **3 flagged** (`e0390194` before_reasoning timing on a transition is on no page; `361ad781` Case Summaries vs Work Summaries, two defensible options; `c6ff24aa` before reasoning vs start_agent router, both documented). Every new explanation is in the readability format (227/227 sections). **`456918e7` was re-stamped**: Summer '26 made Testing Center runs unmetered, so its option B is now true alongside the key. The other 58 dump rows were twins of deck items (every disagreement was the dump repeating a key the 2026-08-17 pass had already moved), internal duplicates, or redundant restatements (`#40`, `#73`, `#95`, `#162`, `#163` in the dump's numbering). Half the new items cover **Agent Script** (hybrid reasoning, `run` vs `reasoning.actions`, `available when`, `mutable`), which the deck had no questions on before. Audit 0 → 0, `find-duplicates.mjs` 1 pair (the known `e6949181`/`63afa960`), richtext 74 → 74. Verified URLs are in the 2026-09-26 section of `verified-docs.md`. **Earlier pass: fully checked** (2026-08-17) — 16 keys moved across 6 batches. Started from 0 cited, with 26 questions rendering a References block of prose only. One duplicate removed (`b7ffd87e`), resolving the pair this file flagged. **Readability pass 2026-09-21:** 19 stems reformatted and all 121 explanations carry a "Why the other options are wrong:" section — **242 discard lines**, applied as `clarified`, stamps 16 → 16. A prose deck, but its two headline survey hits were stray apostrophes standing in for question marks (`bbe307d2`, `7b9b6189`), and the real work was five requirement lists welded into one sentence (`reconfiguration.What`, `knowledge.What`), now one item per line. Ten of the 19 edits are case-only: the scrape dropped "Specialist" after "An Agentforce" in seven stems, which cannot be restored, so the capital A was lowered instead. Left as scraped because fixing them changes letters: OCR "Al" for AI in six stems, "What should UC da?" (`0160ee78`), "a way personalize" (`16abd9cf`). Audit **5 → 0** |
| salesforce-revenue-cloud | 135 | 135 | **Fully checked twice** — 2026-08-15 (2 keys moved, 88 explanations rewritten; its defect was **fabricated citations, not wrong answers**: 73 explanations quoted invented "Exact Extracts") and again **2026-09-15 (7 keys moved, 5 flagged, 39 silent clarifications, 10 stale notices cleared, all 93 existing URLs re-rendered live)**. The second pass settled 10 of the first pass's 12 "could not settle" items by reading the doc set's own table of contents — see "The 2026-09-15 revenue-cloud re-check" below. **Two of the seven moves are judgment calls the owner may reverse** (`87836da2` flow name, `832c6c98` Contracts permission set). Deduped 137 → 135 on 2026-08-17. **Readability pass 2026-09-21, the sixth deck to get one:** 3 stems reformatted and all 135 explanations carry a "Why the other options are wrong:" section — **270 discard lines** (this is a three-option deck), applied as `clarified`, stamps 26 → 26. The 2026-09-15 re-check had already cleaned the stems, so the survey was nearly empty: `Chicago.When` in `287332c0`, three bullet lines with no terminal stops in `ab527e42` (one 200-character run for the narrator), and a comma in `1742b9ef`. About 20 explanations already carried a discard section in the older `A) …` format from the re-check; all were rewritten to the `Option A (…) — …` shape so the counter sees them. Audit **2 → 1**: the pre-existing contradiction finding on `464876c9` cleared with a keyed-vocabulary opener; the survivor is the known choose-N misfire on `09695b88` |
| salesforce-data-cloud-consultant | 99 | 99 | **Fully checked** (2026-08-21) — 4 keys moved, 6 flagged reasoning fixes, 11 silent clarifications. Its defect shape is **the invented capability**: a "reusable container block", a "Data Segmentation Object", and a phone field type that supposedly normalises to E164 all name things Data Cloud does not have. Two items are defective (three defensible options each), and one explanation resolved its own ambiguity by deferring to "the source" — an exam dump. **All 100 option sets use pre-rename product and permission-set names** — see the Data 360 note below. **Readability pass 2026-09-21:** 17 stems reformatted and all 100 explanations carry a "Why the other options are wrong:" section — **283 discard lines**, applied as `clarified`, stamps 14 → 14. The product-rename decision held: stems and options keep the scraped names, with the current ones named only in prose where the explanation already did so. Audit **2 → 1**, the survivor being the known `f3b19bee` case-sensitivity false positive |
| salesforce-sharing-visibility | 136 | 136 | **Fully checked** (2026-08-17) — 2 keys moved, 6 reasoning fixes, 19 silent clarifications. The 4 earlier 2026-08-04 validation stamps are preserved. **Readability pass 2026-09-21:** 26 stems reformatted and all 136 explanations carry a "Why the other options are wrong:" section — **329 discard lines**, applied as `clarified`, stamps 12 → 12. Two split hyphens were also repaired in *option* text ("Filter -Based", "Read -Only"), which is the same punctuation-only class the guard permits on `optionA`–`optionE`. **Audit went 7 → 0 on the contradiction check** — this deck was the repo high on that finding, and every one cleared once its opener was rewritten in the keyed option's own vocabulary, which is the strongest evidence yet that those findings were keyword overlap rather than real defects. Its 3 remaining findings are the documented choose-N misfire |
| salesforce-app-builder | 222 | 222 | **Readability pass 2026-09-21 on the original 119** (the 105 imported on 2026-09-11 already carried the format): 51 stems reformatted — 50 of them a trailing "Choose N answers" — and all 222 explanations now carry the section, **615 discard lines deck-wide, 335 of them new**, stamps 50 → 50. Audit **2 → 1**, the survivor being the known choose-N misfire on `b873fb5f`. **Fully checked** (2026-08-11) — 4 keys moved, 27 reasoning fixes, 3 defective option sets repaired. Q1–50 spot-rechecked: 10 sampled, 1 defect (a mechanism stated backwards), so the earlier batches read sound. **Grew 119 → 224 on 2026-09-11** from two freecram dumps, fact-checked in the same pass: 16 keys moved (15 against the dump, 1 against the deck — `9ba9345d` B → C, Sharing → Sharing Hierarchy), 5 flagged, 85 silent. The 105 new explanations are already in the readability format; the original 119 are not. **Deduped 224 → 222 on 2026-09-12** (`ef3bdddb`, a noun-swapped twin of `108817b2` the 2026-08-11 pass had missed, and `f862c9c1`, a same-discriminator sandbox item from the import). See "The 2026-09-11 app-builder import" below |
| salesforce-dld | 137 | 137 | **Fully checked** (2026-08-20, one item repaired 2026-08-21, deduped 138 → 137 on 2026-08-22 by removing `21da735a`) — 5 keys moved, 10 reasoning fixes, 103 silent clarifications. **Readability pass 2026-09-21, and its 69 stems are the largest stem count of the whole readability programme** — this scrape had dropped terminal punctuation on about half the deck. All 137 explanations carry a "Why the other options are wrong:" section, **346 discard lines**, applied as `clarified`, stamps 14 → 14. **Audit 0 → 0, which is the number that matters here**: the 2026-08-20 pass went 1 → 3 because two rewritten explanations opened by eliminating a distractor instead of naming the key, and writing every opener in the keyed option's vocabulary kept it flat this time. Its defect shape is **stale platform facts**: an entire item built on the retired Lightning Testing Service, Professional/Enterprise tab allocations taught at 10/25 when they are 1,210/1,225, the Metadata API uncompressed ceiling at 400 MB when it is 600 MB, and quick-deploy eligibility at 4 days when it is 10. Two keys moved on the **same** operating-model quadrant — see the Replication row in `verified-docs.md`. Also holds the repo's last unparsed reference marker, now fixed. **~30 of its citations are topical rather than decisive** — its ALM and Project domains are methodology and governance, which no vendor page settles |
| salesforce-data-architect | 135 | 135 | **Fully checked** (2026-08-19) — 3 keys moved, 18 reasoning fixes, 58 silent clarifications. Its defect shape is **the invented absence**: five explanations denied a capability that exists (external objects can't be reported on ×2, the cross-org Connect adapter is read-only, no native archiving feature exists ×2). Also one fabricated limit (skinny tables taught at 100 columns; documented cap is **200**) and three stale products — Data.com Clean (4 questions), Async SOQL (retired Summer '23), granular locking now the default. **Readability pass 2026-09-21, the fifth deck to get one:** 28 stems reformatted and all 135 explanations carry a "Why the other options are wrong:" section — **356 discard lines**, applied as `clarified`, stamps 21 → 21. Unlike the two code decks before it, the survey meant what it said here: 26 stems had no terminal punctuation (all a trailing "Choose N answers", 9 of them with a colon), 5 sentences had run together, three enumerations (`4bce9573`, `a666ee8e`, `7363aa33`) and one numbered list (`e1bb3531`) went one item per line, two `cloud -based`/`enterprise -wide` hyphens were closed, and `""key""` doubled quotes were halved. Over-long-without-late-comma went **7 → 1**. Left as scraped because fixing them changes letters: `Universals Containers'` (`23b3dd3a`), the trailing stray "Option" on `64fb7668`, "manual and a automated" (`b8dcc15e`), and `e1bb3531`'s "migrate … two month … prior to be split". Audit went **3 → 1 → 0**: the three pre-existing contradiction findings cleared as their openers were rewritten in the keyed option's vocabulary, and the one the pass introduced (`e3a36fd1`, a "backup"/"off platform" overlap with option A) cleared the same way |
| salesforce-slack-consultant | 37 | 37 | **Fully checked** (2026-08-18) — 1 key moved, 3 reasoning fixes, 12 silent clarifications. First non-Salesforce, non-Databricks vendor. **Read the caveat below: only 15 of its 37 questions are decidable by any Slack page**, so the N/N here means less than it does on other decks. **Readability pass 2026-09-21, and the only deck where `reformat-stems.mjs` had nothing to do:** 0 stems, because the survey was empty on every reliable metric and both over-long stems already break on a late comma. All 37 explanations carry a "Why the other options are wrong:" section — **111 discard lines**, stamps 4 → 4. The 22 judgment items now say in their own prose that the reference is orienting rather than decisive, and their discard lines say why each strawman fails without pretending a Slack page settles it. Audit **3 → 0**. One prose alignment: `60708c05` no longer describes User Group Admin as a real role, matching what `ff8a88a6` already said |
| salesforce-platform-developer-1 | 168 | 168 | **New deck, imported and fully checked on 2026-12-14** from freecram `Salesforce.PDI.v2025-12-04.q96`. The certification is now just "Salesforce Certified Platform Developer" (exam guide `005298965`, Summer '25, 60 questions, 105 minutes, 68%), and the deck carries its four domains as `_cat`, the same names Dev II uses. 96 rows scraped, **6 dropped**: four internal duplicates, and two whose code exhibit is missing on the source page. **15 keys moved against the dump in 90 questions, about 17%**, the highest rate of any import in this repo. The moves: `WITH SECURITY_ENFORCED` keyed for record sharing (it is FLS only); an invalid SOSL search group; LWC events "propagating to children"; a choose-three keyed with two; an Apex REST class keyed for a flow callout; the XSS item keying the *escaped* tag; an interface `extends`; a validation rule keyed to block deletes; 500 inserts in a loop keyed 500 (it is 0, an uncatchable LimitException); dynamic actions on page layouts; an uncompilable trigger; `upsert` without the external-ID field; `controller=` for a custom object; a Queueable keyed over bulkifying; the order-of-execution first step. **Six items' options were images** and were transcribed; seven stem exhibits likewise. One exhibit (`3b3865b9`) is partial, lines 11–24 lost, and its stem says so. All 90 explanations are in the readability format. No notices beyond the 15 key moves, per the no-notice rule. **Items with a second defensible answer, kept as keyed and said so in their prose:** `904428d0` (lead conversion also fires triggers), `44956afc` (Salesforce CLI is as valid as a change set), `4946eb1d` (inherited sharing behaves as with sharing from an LWC entry point). `cfb14b6f`'s options were reconstructed because the scrape lost them. Audit 7 → 0, `find-duplicates.mjs` 0 new pairs, richtext 74 → 98 code questions. **Study guide written the same day** (see the study-guide programme table) **Grew 90 → 131 the same day** from freecram `Salesforce.PDI.v2025-10-03.q93` plus a 19-question freecram PDF the owner supplied (the PDF is a subset of that dump). 41 new: 42 dump rows were twins of deck items (every key disagreement on a twin was the dump repeating a key the first pass had already moved: custom-event propagation, the flow callout, `standardController`, `upsert` on the external ID), 8 rows dropped because their code exhibit or options were lost (several "what is the result of the following code" with no code, one with `Option A`–`D` placeholders), 1 dropped as unanswerable (a trigger + flow counter whose answer turns on the unstated flow type), 1 dropped as a redundant deployment-coverage variant. **5 keys moved against the dump**: Edit override in Lightning is a Lightning component, not an action; the SVG steps reference the *property*, not the import; `mediumDeviceSize="4"` gives one row on tablet and desktop (device sizes are additive); `Test.setCurrentPage()` over an extension constructor; `Test.loadData()` + SeeAllData over a test data factory for 500 records (the last is a judgment call). Options repaired at import, before ids were minted: two PDF items lost tags (`<apex:includeLightning/>`, `lightning:flow`), and the SOQL-return-types item's "Object" was restored to sObject. The do-while item is a deliberate variant of an existing one (`x++` alone, answer 1, against `x = 1; x++`, answer 2), so `find-duplicates.mjs` reports it as one `DIFFERS` pair by design. Audit 1 (the "joins two objects" choose-N misfire), richtext 98 → 107 code questions. Guide re-measured. **Then 131 → 133**: the owner asked for the skipped rows to be mined for questions that fill the guide's gaps. None did (every gap-relevant row was already in the deck), so two Dev II questions were copied in instead, `9d81f45b` (`Database` insert with `allOrNone = false`) and `3598b33b` (`connectedCallback`), each keeping its Dev II id. That is safe because comments and progress are keyed per deck. The callout-mock items in Dev II were left out because the PD1 exam guide puts callouts out of scope. **Then 133 → 137**: four questions from the free 18-question sample on certifyforce.com, which the owner pasted into the chat and asked to be added as they stand (stems and options verbatim; explanations written here and keyed from docs, because the paste did not include the site's answers). The four are the ones that fill outline gaps: Dev Assistant deployment, Agentforce Vibes IDE, `WITH USER_MODE`/`stripInaccessible` at API 66.0, and `startTest`/`stopTest` running a Queueable. The other 14 repeat what the deck covers. **The Dev Assistant item has a second defensible answer on the current product**: the rebuilt Agentforce Vibes (v4) documents a `/sf-deploy` skill and "deploy to sandbox" plans, so "ask the assistant to deploy" now works; the item keys the CLI/extensions deploy, which is right on every version, and says so. The owner asked for more from that site; I did not fetch any, since the remaining 294 are its paid bank **Then 137 → 168**: the owner pasted 94 questions from an unnamed practice set (numbered 1–95, no answers given) and asked for them merged. 60 were twins of deck items and 3 were skipped as redundant (a `Database` partial-success item already copied from Dev II, a CI item, a trigger-coverage variant); **31 were added**, keyed from documentation since the paste carried no key, with scrape glitches repaired at import (`__c`, quoting, fenced code, "$1,000$" → $1,000,000). Two have a second defensible answer, said in their prose: the no-sharing-keyword class (keyed "inherited from the calling context", the API 66.0-and-earlier rule; from 67.0 such a class runs `with sharing`) and the Mailing State match flag (keyed Apex trigger; a record-triggered flow also works). The Dev Assistant autocomplete item keys Inline Suggest partly on judgment: the Agentforce Vibes page names it only as required for accept-next-word. Guide re-measured; richtext 107 → 115 code questions. |

**Every citation in app-builder, IAM, Dev II and integration was re-rendered on
2026-08-20 — 370 distinct URLs, zero dead.** The admin deck's two-thirds-dead `sf.` ids
did not generalise to the decks cited in the same era, because the real signature is a
**missing `language` parameter**, not the date. The sweep did fix 15 stale `#fragment`
anchors in integration (failure pattern 4d) and overturned this file's "third state"
claim about help.salesforce.com. So these four rows are now link-verified as well as
content-checked — which is more than any other row in this table can say.

**The IAM deck used to be the trap in this table, and the lesson survives it.**
Before 2026-08-10 it read as complete at 122/122 cited, but those citations came
from a pass that verified *structure*, not answers — only `c18bee92` had ever been
settled against documentation, and 15 of its original 41 URLs were dead. A full
documentation pass then found **3 wrong answers and 7 imprecise explanations** in
the 121 questions that had never been checked. So the rule holds generally:
**full citation coverage is not evidence of correctness.** When a "Cited" number
looks reassuring, check what the pass that produced it actually verified.

The three keys that moved, as a flavour of what full coverage was hiding:
`f5a4335a` C→A (a Connected App's trusted-IP field is scoped to the web server
flow, so profile Login IP Ranges are what restrict a username-password
integration), `efc3d13e` B→C (one MFA prompt across mixed login paths comes from
session security levels, not the org-wide MFA setting), `9f507c0e` A,B→B,D
(Embedded Login is not one of the four documented login page types).

Clean across all 14 decks right now (re-measured 2026-09-21, all 1,760 questions): zero
`U+FFFD` replacement characters, zero literal `"Option B"` placeholder strings, zero keys
pointing at empty options, zero missing ids. The deck count is 14 again as of
2026-09-08, for a different reason than the last time it read 14: that one was the
claude-questions removal leaving the figure stale, this one is a real fourteenth deck.

**The Databricks deck is the counter-example to the IAM trap above, and worth
reading as one.** It also reaches N/N coverage, but its pass moved 8 keys and
rewrote 11 explanations across 153 questions — a ~12% correction rate in the first
two batches, tapering to ~0% in the middle of the deck. That distribution is what a
real pass looks like. Two of its corrections were *invented mechanisms* (a
breakpoint claimed to raise type errors; a bare `TBLPROPERTIES PII` that is a syntax
error), and one was a default reported as a ceiling — the same three shapes this
file already lists under Recurring failure patterns, now confirmed on a second
vendor.

**Revenue Cloud is a third shape again, and its row will look wrong if you apply the
rule above without reading this.** Its pass moved only **2 keys in 137** — a ~1.5%
correction rate that, by the "a pass that corrects nothing is a red flag" heuristic,
should read as a lazy pass. It was not. The defect in that deck was not in the answer
key at all: **73 of 137 explanations quoted fabricated "Exact Extracts" from Salesforce
guides that do not exist** ("Salesforce Revenue Cloud Platform Concepts", "Revenue Cloud
Fulfillment Architecture Notes"), and the quoted sentences return no matches anywhere.
88 explanations were rewritten to strip them.

**Those 49 rewrites no longer carry a per-question correction notice, and this
paragraph is the record.** The stripped fabrication is text no learner will ever
see, the key stands and the current explanation is properly cited, so the notice
gave a reader nothing to act on — while firing on 49 of 137 questions, which
trains a reader to skip the notices that do matter. Revenue Cloud now stamps 31:
3 answer moves, 4 items that could not be settled, 8 defective items, and 16 that
flag residual uncertainty about the key. (33 until the 2026-08-17 dedupe removed
`f5adf9ac` and dropped `f12dffa3`'s notice, which once its twin was gone announced a
contradiction no reader could still see.) The same call was applied to
`0327f145` in the Databricks deck, whose old citation was live but did not support
its claim. Per-question provenance for all 50 is in the findings files, now in git history only (`git show d1c2e45:findings-revenue-cloud.json`).

So the deck was generated with a *sound key and invented supporting prose* — the exact
mirror of the IAM trap, where citations were attached to keys nobody had checked. The
generalised rule is therefore **not** "few corrections means a bad pass" but: *ask which
layer the generator got wrong.* A pass that moves few keys but rewrites most
explanations is as real as one that moves many keys. Check the rewrite count alongside
the correction count before judging either.

**Sharing-visibility (2026-08-17) is a fourth shape: a mostly-sound deck whose defects
were concentrated in what the explanations *denied*.** Only 2 of 136 keys moved, but
six explanations asserted things the documentation contradicts, and one of those
turned a choose-three into an unanswerable item. Its correction rate looks lazy by the
heuristic above and is not; read the reasoning-fix count as the signal here.

**It also produced the pass's best argument for rendering the doc rather than
reasoning from one.** An item keys "override the Edit action on mobile only, no change
for desktop", and three separate sources pointed the other way — `lightning:action
Override` takes effect in "Lightning Experience, Experience Builder Sites, Salesforce
Mobile App", the Aura guide says you override "in **both** Lightning Experience and
mobile", and Considerations for Overriding Standard Buttons says "Button overrides
affect everywhere that action or behavior is available". A key change was one step
away. Assign Action Overrides settles it in the opposite direction: "Specify the
override option for **each user experience**", with a worked example where "the mobile
override specifies the Salesforce Classic override, so mobile users see the Visualforce
page". A separate mobile slot exists. Three plausible-sounding pages agreeing is not
the same as the page that documents the Setup screen.

**Slack Consultant (2026-08-18) is a fifth shape, and the one that most needs its
caveat read: a deck where most questions are not checkable at all.** Only 15 of its
37 questions turn on a fact any Slack page states. The other 22 are consulting and
training judgment against strawman distractors ("Replace their computer's sound
card", "read the user manual during the session"), recoverable by elimination and
settleable by no documentation. It reaches 37/37 coverage, and **that number carries
less weight here than on any other deck in this table** — 12 of those citations are
topical rather than decisive, and are marked as such in the pass report. This is the
IAM trap's cousin: not citations attached to unchecked answers, but citations
attached to answers *no citation could check*. When a deck's subject is advice, ask
what fraction of it documentation could settle before reading its coverage number.

Where the documentation did bite, it bit hard. One key moved (`47e8ec41` C→A: the
keyed option described a channel-creation "justification" setting Slack does not
have — pattern 2, an invented capability, wearing process-advice clothing), and
three explanations taught something false: that Compliance Exports *preserve* data
for legal hold (Slack's actual mechanism is the native **Legal Holds** feature, and
it is absent from that item's options), that Slack offers an IP allowlist confining
member sign-in to an office network (it does not — the documented control is proxy
header based), and that a propose-then-approve channel workflow is a Slack setting
(no native channel-creation approval queue exists). Two of those three are invented
*absences and presences* around the same feature area, which is worth remembering
the next time a channel-governance item looks reasonable.

**Its five duplicate pairs are a detector blind spot that is the mirror of the
documented one, and they were left in place.** `find-duplicates.mjs` reports zero
pairs on this deck, but `#15`/`#34` (both key Org Owner), `#24`/`#32` (both
Workspace Admin), `#5`/`#17` (both channel naming conventions), `#9`/`#16` (both
hands-on workshop) and `#2`/`#28` (both channel-activity analytics) are the same
question reworded, scoring 0.13–0.32 on stem-token Jaccard — far below the 0.72
gate. The documented blind spot is near-identical stems one decisive word apart
scoring as SAME; this is reworded stems with an identical keyed answer not
surfacing at all. **Comparing keyed option text would catch it; stem tokens cannot.**
The fact-check confirmed both copies of every pair are correct, so these are
redundancy rather than error — removing them is the repo owner's call, not a
fact-check outcome, which is why the deck still has 37.

**Claude Architect Foundations (2026-09-08) is a sixth shape, and the one where the
correction rate is most likely to mislead.** It moved **1 key in 28** — about 3.6%,
which by the "a pass that corrects nothing is a red flag" heuristic should read as a
lazy pass. Three things argue it is not. A second wrong key was caught *at import*
rather than during the pass (`76ecf70b` printed `Answer: A` while supplying option
B's explanation verbatim), so it is really 2 in 29. **14 of 28 explanations were
rewritten**, which is the rewrite-count signal Revenue Cloud established. And the
subject matter is current, well-documented material rather than a scrape of
five-year-old trivia. The key that did move is worth knowing as a pattern:
`16885805` keyed JSON Schema type constraints as what most helps Claude supply
correct parameter values, where *Define tools* says detailed descriptions are "by far
the most important factor in tool performance" and *Handle tool calls* prescribes
more-detailed descriptions as the fix for that exact symptom.

Three caveats on that row:

1. **Four of its 28 questions are agent-design judgment no vendor page settles**
   (`e9f005d6`, `5eb4dfc6`, `9de1fc0a`, `a517cd7f`). Each says so in its own prose and
   its citation is marked orienting rather than decisive. This is the Slack caveat
   again, at a smaller scale — read 28/28 as weaker evidence than the same number on
   the tool-design and MCP items, where the documentation genuinely decides.
   **Partly overtaken on 2026-09-28:** the exam guide PDF (v1.0, July 2026), found while
   writing this deck's study guide, states all four keyed answers almost verbatim in task
   statements 5.2 and 5.6. No *product* page settles them, but the exam's own blueprint
   does, so on this exam they are fact. Their explanations still cite orienting sources;
   citing the exam guide instead is a small `factcheck-deck` job, not a defect.
2. **`92663975` is flagged, and the flag is about a real tension in Anthropic's own
   guidance.** *Define tools* says to consolidate related operations behind an
   `action` parameter because that reduces selection ambiguity; *Writing effective
   tools for AI agents* says each tool should have "a clear, distinct purpose".
   Splitting buys parameter accuracy, consolidating buys selection accuracy, and an
   item is only wrong if it claims one move delivers both. This deck keys one question
   each way (`92663975` splits, `36351fa3` consolidates) and both are correct.
3. **`check-urls.mjs` reports every page on `code.claude.com` and
   `modelcontextprotocol.io` as DEAD.** It is a false positive on both hosts — see the
   2026-09-08 section of `references/verified-docs.md`. Do not drop a citation on its
   say-so; verify in the browser.

### The 2026-12-22 key screen: 14 keys moved on "fully checked" decks

Every deck's stems, options and keys were screened (not every explanation or citation),
and each doubt was settled by two independent documentation checks. Moved:

- app-builder `7babd714` C → B; data-cloud `d0755ebe` D → C, `485c7063` A,C → C,D, `4dea9b59` A → D
- admin `0cadd1e2` B → A, `b7e12d88` A → B; integration `5f85d419` A → B, `3e6653bd` A,D → C,D
- IAM `69ba67ca` B → D (from a comment; Salesforce retires the user-agent flow on 2027-02-20), `2350f422` A → B
- data-architect `22459270` B → D; dev-2 `b191ada7` B → D; dev-1 `dcbd778c` A,B → B,D; claude-architect `9bdf39a6` C → A

**Judgment calls the owner may reverse**, because no page settles them outright: `2350f422`,
`3e6653bd`, `485c7063`, `dcbd778c`, and `22459270` (rests on a 2016 locking guide).
Revenue-cloud `f63e3f43` and `11baead8` stay unsettled and keep their keys; their prose says so.
Dev-1 also lost leftover scraped lines from 60 reference blocks, four dead links among them.
The Claude Architect exam guide is now v1.2 (December 2026); that study guide still cites v1.0.

### What to work on next

As of 2026-09-21, **every deck has had a full documentation pass, every question is
cited, and every question carries a "Why the other options are wrong:" section.** Both
of the cross-cutting *content* programmes this file tracked to that point — full
documentation coverage and readability — are finished. That is a real milestone
and also the most dangerous line in this document, because the equivalent claim has
been overtaken three times: on 2026-08-25 when two files of loose questions grew
integration by 7, on 2026-09-08 when claude-architect-foundations arrived as a whole
new deck, and on 2026-09-11 when two freecram dumps added 105 to app-builder. **A pass
ages the moment someone pastes questions into the chat.** Measure before believing any
number here.

**The readability pass is complete across all 14 decks — 1,760 of 1,760 questions,
4,655 discard lines.** The order it ran in, with each deck's stem count:
integration 37 (2026-09-08), IAM 38 (2026-09-09), Dev II 29 (2026-09-11), then on
2026-09-21 databricks 7, data-architect 28, revenue-cloud 3, agentforce 19, slack 0,
app-builder 51, data-cloud 17, admin 29, sharing-visibility 26, claude-architect 3 and
dld 69. Five decks ran as parallel agents in their own git worktrees, which worked;
the one thing to fix next time is that two agents began editing the *primary* checkout
rather than their worktree, so say so explicitly in the brief.

**What the programme established, beyond the decks themselves:**

- **The audit's contradiction check was mostly keyword overlap, and this proved it.**
  Across the 14 decks it went from 20 findings to 4, and the four survivors are all the
  documented choose-N misfire. Sharing-visibility alone went **7 → 0** — the deck this
  file named as the repo high. The cure was always the same: open the explanation in
  the **keyed option's own vocabulary** rather than the mechanism's generic name. Where
  a pass skipped that, the count rose instead (integration 3 → 4 before it was fixed,
  dld 1 → 3 in August).
- **The narration metric is a poor ranking key on a code deck and a good one on prose.**
  Dev II's 42 over-long stems and databricks' 23 were overwhelmingly fenced or unfenced
  code, which is never narrated, so both decks moved 7 and 29 stems rather than the
  headline number. On prose decks the survey meant what it said: dld's 69, app-builder's
  51 and data-architect's 28 were all real. **Read the survey before budgeting from it.**
- **Slack is the one deck where `reformat-stems.mjs` had nothing to do** — 0 stems,
  because that scrape kept its punctuation. Not every deck needs the stem half.

**What remains — all three programmes finished, and the standing debt:**

1. **The third programme, study guides, is complete: all fourteen decks have one** as
   of 2026-09-28. See "The study-guide programme" below. What it leaves behind is a
   maintenance duty rather than a programme: **every import now has a guide to
   re-measure** — re-run that deck's `reclassify-*.mjs` (it reports unclassified ids)
   and `verify-guide.mjs` (it catches a stale question count), then re-read the prose
   built on the numbers that moved. Slack and claude-architect were predicted to be the
   guides that found least; neither did. Claude's found 17 of 30 task statements
   uncovered, and Slack's found the deck is smaller than its exam.
2. **Four of the owner's judgment calls were settled on 2026-09-28, all as keyed.**
   The repo owner kept revenue-cloud's `87836da2` on B (Amend, Renew, and Cancel
   flow) and `832c6c98` on C (Microsoft 365 Word Designer), app-builder's `9ba9345d`
   on C (Sharing Hierarchy, the Lightning route), and data-architect's `ba5e12d5`
   (Data.com Clean) in the deck with its notice. **Do not re-open these without new
   evidence**; the "owner may reverse" wording on their rows below predates the
   decision. Still open: the other data-architect items (the two further Data.com
   Clean questions, Async SOQL) and the data-cloud open items further down.
3. **The duplicate work is partly closed, not closed.** Three more copies were
   removed on 2026-09-28: `e652607d` (data-cloud, keeper `b16bbc31`), `c59ebbbc`
   (databricks, keeper `42c11595`) and `1698e7ee` (dev-2, keeper `fb30207f`), with the
   three guides and their reclassify scripts re-measured. **The five Slack pairs were
   deliberately left**: that deck is already smaller than its exam (37 against 60), so
   each removal thins a sample rather than trimming a surplus. The
   rewritten-stem pairs (`23b3dd3a`/`b8dcc15e` and the four below them) need a human
   reading the deck, because the detector cannot reach them without flooding.
4. **A re-render of the citation URLs on the decks not covered by the 2026-08-20 sweep**
   — that sweep proved app-builder, IAM, Dev II and integration clean, and the missing
   `language` parameter is the signature to check for first.

### The study-guide programme — 2026-09-25 to 2026-09-28, complete at 14 of 14 decks

A guide measures a deck against the vendor's **published exam outline** and teaches the
sub-objectives the deck never asks. It is a different job from a fact-check: a fact-check
makes the deck's answers right, a guide asks whether the deck is the right set of
questions at all. Every one of the fourteen found that it is not — though the three
architect guides of 2026-09-28 found it by a narrower margin than the rest.

The workflow is `deck-study-guide` (the skill), and it was written up on 2026-09-25 from
the five Salesforce guides that already existed plus the Databricks one built to prove it.

| Deck | Guide | Domain finding |
|---|---|---|
| salesforce-integration-architect | yes | the repo's first |
| salesforce-platform-developer-2 | yes | |
| salesforce-iam-architect | yes | |
| salesforce-admin | yes | |
| salesforce-app-builder | yes | best-balanced deck in the repo; the gap was currency, not counts |
| databricks-data-engineer-associate | **2026-09-25** | see below |
| salesforce-revenue-cloud | **2026-09-26** | Implementation Readiness 14% of the exam, 5.9% of the deck; "Agentforce" in 0 of 135 stems |
| salesforce-data-cloud-consultant | **2026-09-26** | activations 32% of the deck against 20%; Zero-Copy a named bullet with 0 coverage |
| salesforce-agentforce-specialist | **2026-09-26** | Governance + Multi-Agent are 15% of the exam and 3 deck questions |
| salesforce-sharing-visibility | **2026-09-28** | Access to Records 55% of the deck against 39%; object/field permissions 16% against 27%; user mode, restriction rules, muting all 0 |
| salesforce-data-architect | **2026-09-28** | MDM double-weighted (10.4% against 5%) yet no implementation style named; Salesforce Data Management 16% against 25% |
| salesforce-dld | **2026-09-28** | best-balanced of the three once re-mapped from 5 old domains to 8; Operating 5% against 10%; DevOps Center in 0 stems |
| salesforce-slack-consultant | **2026-09-28** | deck smaller than the exam (37 against 60); 15 decisive, 10 supported, 12 judgment; Learning and Enablement 8 of 10 judgment; workflows, SAML SSO, admin support model 0 |
| claude-architect-foundations | **2026-09-28** | 17 of 30 task statements uncovered; Agentic Architecture 27% of the exam, 2 deck items; Tool Design 43% of the deck against 18%; Scenario 6 unused |
| salesforce-platform-developer-1 | **2026-12-14** | Process Automation 32.1% of the deck against 28%; Developer Fundamentals 18.5% against 27% (at 168 questions; 34.3% and 16.1% at 137, 38.9% and 17.8% at 90); 6 topics uncovered, led by Apex as an agent action (one item covers only the primitive-type limit on custom actions; Agentforce for Developers now has four), flow Test Mode and flow monitoring. Six deck items drill callouts, which the exam guide puts out of scope. Re-classified to all 21 sub-objectives (`SUB` in its reclassify file); the deck's own `_cat` agrees with the domain on 164 of 168. The second import covered trace flags and a static variable shared across trigger runs, and the two Dev II copies covered `Database` partial success and the LWC lifecycle, and the four sample questions covered Agentforce for Developers, user mode and async testing, which is why the count fell from 11 to 6 |
| claude-associate-foundations | **2026-12-16** | Configuration 9.0% of the deck against 15%, with **0 items on 5.4 Configuration Lifecycle** (diagnosing a setup whose quality slipped), which is one of the guide's three sample questions; Evaluation 15.7% against 20%; Prompting 22.5% against 15%; Workflow 23.6% against 18%. 12 named skills undrilled, among them effort level, the cheaper model as the right answer, upload versus connector, and policy gap versus training gap. All 21 objectives are in `SUB` in its reclassify file, and the deck's `_cat` agrees on 89 of 89. It is the only guide with a **practice section**: ten scenarios written for the guide, labelled as not real exam questions |

**Every deck has a guide** as of 2026-12-16 (16 of 16). See "What to work on next" item 1
for what that leaves behind.

### The three architect guides — 2026-09-28

Sharing and Visibility, Data Architect and DLD, built in one pass. **All three found the
opposite of the consultant guides: the exams have NOT been rebuilt.** They align to Winter
'23 (Sharing and Visibility) and Spring '23 (the other two), so the deck and the exam are
roughly contemporary and the gaps are coverage, not currency. What aged is the *platform*,
which is why each guide's "older than" section is titled "Deck older than the platform"
rather than "than the exam". Exam ids `005298968` (DLD) and `005298977` (Sharing and
Visibility) were found by one `WebSearch` each and added to the skill's table; Data Architect
`005298972` was already there.

- **Two of the three decks already carry the current domain names as `_cat` tags** —
  data-architect and sharing-visibility, the first decks in the programme to do so. The
  re-reading agreed on 122/135 and 129/136. So a tag match is *possible* and still has to
  be measured. DLD's five tags are an older outline against the exam's eight.
- **The DLD exam is 65% to pass**, the highest in the architect set; the other two are 58%.
  Sharing and Visibility is the only one with 120 minutes.
- **`developer.salesforce.com` returned HTTP 403 to `WebFetch` on 2026-09-28**, for every
  page tried. The consultant-guide note that it "renders directly" did not hold this time;
  read it in the browser, where it renders without polling.
- **The Apex user-mode page has been retitled** "Set an Access Mode for Database
  Operations" (same URL), and now opens by saying database operations run in user mode by
  default. `verified-docs.md` still lists it under its old title.
- **A 375px overflow came from an underscored deck path in a colophon**, not from an inline
  code string in prose: `public/decks/sharing_visibility_questions_corrected.json` cannot
  break at underscores. Fixed with `<wbr>`. Hyphenated paths wrap on their own; underscored
  ones do not — measure `scrollWidth` with the page loaded top-level under mobile
  emulation, because a mobile layout viewport silently widens to fit (it read 414, not 375).
- **Guest users and Knowledge are named as sharing-visibility gaps but not taught** — no
  documentation was rendered for them in this pass.
- **Nothing contradicted a deck key.** No finding here needs `factcheck-deck`; the defective
  and retired-product items the guides name were all already flagged by earlier passes.

### The last two guides: Slack Consultant and Claude Architect, 2026-09-28

Built in one pass on a branch stacked on the architect guides. **Both decks are
smaller than their exams** (37 and 28 against 60 each), the only two in the repo that
are, so neither guide can say "the deck over-drills X" the way the others do. Where a
domain has fewer deck items than exam questions, the deck is a sample, not practice.

**How each outline was found, which is the part that generalises:**

- **Slack Consultant is a Salesforce certification now**, not a Slack one. Its exam guide
  is Help article `005298991`, beside Slack Developer (`005298987`) and Slack
  Administrator (`005298990`); Slack's own site does not host it. One `WebSearch` on
  `help.salesforce.com` found it, and its top hit was a **named Trailhead redirect**,
  `trailhead.salesforce.com/help?article=<Title-With-Hyphens>`, that lands on the numeric
  id. That URL form is worth trying first for any Salesforce exam. Summer '24 alignment,
  90 minutes, 67%.
- **Claude Architect follows the Databricks pattern.** The Anthropic Academy page (Skilljar,
  `anthropic.skilljar.com/claude-certified-architect-foundations-access-request`, which
  redirects to the partner academy) carries weights, item count, time, fee and pass mark.
  It links an **exam guide PDF on S3** holding the 30 task statements, 6 scenarios, 12
  sample questions and explicit in-scope and out-of-scope lists. `curl` + `pdfminer`
  extracted it cleanly (the FontBBox warnings it prints are harmless). v1.0, July 2026,
  code `CCAR-F`.

**Slack findings.** The guide's section 3 is the honesty section the deck needed. It
reconstructs the fact-check's split from `findings-slack-b1.json` / `-b2.json` in git
history: **15 decisive, 10 supported, 12 judgment**, listed per id in
`study-guides/reclassify-slack.mjs` as `TIER`. **8 of Learning and Enablement's 10 items
are judgment**, the other two being user troubleshooting. The three false things the
fact-check found (legal hold, sign-in IP allowlist, channel-creation approval queue) are
taught as facts. The uncovered bullets that matter are **workflows** (the outline names
onboarding and standup workflows; "Workflow Builder" returns 0 in stems and options),
**SAML SSO** (0) and **the admin support model** (0). A bare
`slack.com/help/articles/<id>` redirects to the current slug, which is further proof the
slug is cosmetic.

**Claude findings.** **17 of 30 task statements have no keyed deck item.** Agentic
Architecture (27%) and Claude Code (20%) have 2 deck items each, while Tool Design is 12
of 28. **Scenario 6 (Structured Data Extraction) has no deck item**, and with 4 of 6
scenarios drawn it appears on two sittings in three. Four items (`f77a79ec`, `5b0490ba`,
`4a3ae657`, `8248aea1`) map to no task statement. **13 of the 28 keyed answers restate a
task-statement bullet nearly word for word**, which reads as a deck authored from the
blueprint. The guide's section 11 records **five places the exam guide and current docs
disagree**, none of which moves a deck key:

- the **Task** tool is **Agent** since Claude Code v2.1.63 (`system:init` still says Task);
- skill **`allowed-tools`** *restricts* per the exam but *pre-approves* per the docs
  (removal is `disallowed-tools`), so this one is exam-right and product-wrong;
- commands have been merged into skills;
- MCP has three scopes, not two;
- the exam's "4–5 tools, not 18" (role scoping) sits beside the docs' "30–50" (catalogue
  size).

**Nothing contradicted a deck key on either deck.** One optional `factcheck-deck` job:
re-cite the four Claude "judgment" items to the exam guide (see that deck's caveat 1).

**The 375px trap came from underscored paths again.** The Slack colophon's
`public/decks/Salesforce_Slack_Consultant_Questions.json` pushed the page to 407px, the
same way the architect pass found. Fixed with `<wbr>`. Claude's colophon path is underscored too
but 13 characters shorter, and it fit, so the limit is length as well as underscores.

**The Databricks guide is the worked example for a non-Salesforce vendor**, and the
outline step is where it differed. Salesforce hides the outline in a Help article whose
id clusters around `0052989xx` and is not alphabetical, so it has to be probed in the
browser. **Databricks publishes it twice in the open** — the certification landing page
carries the domain weights, the question count and the time limit as plain text, and
links an **exam guide PDF** whose URL carries its own date and whose contents are the
**sub-objectives**, which is the half that matters. The PDF will not render in the
browser pane (it triggers a download dialog); fetch it with `curl` and extract with
`pdfminer`, which is installed. A hand-rolled zlib inflate of its content streams returns
a page of `fi`/`fl` ligatures, because the text is hex strings under a font CMap.

Three findings from that deck worth keeping:

- **The deck has no domain structure at all** — all 147 questions carry the single `_cat`
  "Databricks Certified Data Engineer Associate". Every other deck had tags that merely
  disagreed with the outline; this one had nothing to disagree with, so
  `reclassify-databricks.mjs` is the only view of where its weight sits.
- **It spends 16.3% of itself on a 6% domain** and 8.8% on a 16% one. Twenty-four
  questions ask what a lakehouse is, what the control plane holds and which cluster to
  pick — worth about three questions on a 45-question exam — while Lakeflow Jobs, at 16%,
  gets thirteen that cluster on two of its four sub-objectives. **Thirteen named
  sub-objectives have no deck item at all**, including `COPY INTO`, Lakeflow Connect,
  column masks and row filters, ABAC, `DENY`, predictive optimization, and every job
  trigger other than cron.
- **Four products were renamed between the scrape and the 4 May 2026 exam version** —
  Delta Live Tables → Lakeflow Spark Declarative Pipelines (11 questions), Databricks
  Repos → Git folders (9), Workflows/Jobs → Lakeflow Jobs (13), Databricks Asset Bundles
  → Declarative Automation Bundles (5). The mechanisms did not change. Options stay as
  scraped, per the standing product-rename decision; the guide's §12 carries the mapping.

**Resolved 2026-09-28 as a defective item, not a wrong key.** The fact-check re-rendered
the page: all five options (commit, pull, push, clone, merge) are now in-product, and
the only provider-side step, creating a pull request, is not offered. Merge stays keyed
as the closest option and the exam's answer; explanation and notice now name the pull
request. The original finding follows.

**One deck item the documentation now contradicts, left for a fact-check pass.**
`94a481b8` asks which Git operation must be performed outside Databricks Repos and keys
**Merge**. The Git folders page now documents *Merge branches*, *Resolve merge conflicts*,
*Rebase a branch* and *Reset a branch* as in-product operations and says what you go to
the provider for is to "create a pull request and merge it into the default branch" — and
the exam's own Section 5 objective is written the same way. **The key was not moved**: a
guide ships no citation and no correction notice, so a key change belongs to
`factcheck-deck`. Verified in the browser on 2026-09-25, not just by WebFetch summary.

**`verify-guide.mjs` found a real stale number on its first run, and the fix was four times
bigger than the finding** — worth reading before writing the next guide, because the same
shape will recur. It reported the integration guide stating 141 and 133 questions where the
deck holds 146. The headline count was the small half: **both of that guide's §2 tables were
computed at 133**, so every deck percentage in it was stale, not just the two numbers the
check could name. A count check is a proxy for a whole derived section.

**Why it drifted: `study-guides/reclassify.mjs` had no runner.** It is the oldest of the nine
and predates the pattern the other eight follow, so `node study-guides/reclassify.mjs` printed
nothing and the file sat two imports out of date — 13 questions unclassified, the 8 from
2026-08-25 and the 5 from 2026-09-11. It has one now, and it reports unclassified and stale
ids so the next import says so out loud. Its direct-invocation guard uses `pathToFileURL`
rather than the backslash-escaping regex over `process.argv[1]` the other seven use; that regex
is also why they throw when imported under `node -e`, which is worth knowing the next time you
want to read one's `CALLS` from a scratch script.

The 13 were called 7 Design, 3 Build, and one each Landscape, Translate and Maintain. Both
imports landed items that read as either side of the L/T and B/T boundaries, so the deciding
rule is now written into that file's header: **L when the answer is a fact about the existing
estate that must be discovered, T when it is a property of the integration being designed.**

**One claim needed rewriting rather than renumbering, and that is the part to expect.** The
guide said every re-tag disagreement "shuffled between Design / Build / Maintain" and that
"nothing moved into the requirements domains". At 146 that is false: `998dcfd8` goes Business
Needs → Translate and `7b684ea4` Design → Landscape. The net gain is one question (15 by tag
against 16 by re-tag) so the section's conclusion survives, but its supporting sentence did
not. **A stale count is rarely only a stale count** — re-measuring can overturn the prose
built on top of it, so re-read the surrounding argument rather than swapping digits.

Bar widths were left alone: no deck share moved by more than 0.6 points, which is under a pixel
at the table's 120px scale. `verify-guide.mjs` is at **0 failures and 0 warnings across all
fourteen guides** as of 2026-09-28, after the learner-facing cleanup below.

### The three consultant/specialist guides — 2026-09-26

Revenue Cloud, Data Cloud and Agentforce, built in one pass. **All three found the
same thing, and it is a new shape for this programme: the exam had been rebuilt, not merely
aged.** The five Salesforce guides before these found decks that were stale against a stable
outline. These found outlines that had themselves changed underneath the deck.

**Two of the three certifications have been renamed**, which is the first thing to check on
any future guide — the deck's name is not evidence of the exam's:

| The deck says | The certification is now called | Article id |
|---|---|---|
| Revenue Cloud Consultant | **Agentforce Revenue Management Consultant** | `005298978` |
| Data Cloud Consultant | **Data 360 Consultant** (code still `Data-Con-101`) | `005298940` |
| Agentforce Specialist | unchanged, but with **three new domains** | `005298924` |

The product names moved too, and both are already covered by the standing product-rename
decision (options stay as scraped, current names go in the prose): **Revenue Cloud is now
Revenue Management**, stated in a note on Salesforce's own setup guide, and **Einstein Studio
is now AI Models**, which affects six agentforce items as well as the data-cloud deck.

**The per-deck findings:**

- **revenue-cloud** — Implementation Readiness is 14% of the exam and **5.9%** of the deck;
  "scope of work", "project plan" and "KPI" return zero hits anywhere in it. Asset Management
  is over-drilled at 21.5% against 16%. The largest single gap is **Agentforce itself**: the
  CPQ objective now reads "including using Agentforce" and the word appears in **0 of 135**
  stems and option sets. **Business Rules Engine** is named in the outline and returns 0 in
  stems, options *and* explanations — do not mistake the deck's three decision-*table* items
  for coverage of expression sets or decision matrices. 8 uncovered sub-objectives.
- **data-cloud-consultant** — activations are **32%** of the deck against 20% of the exam.
  **Zero-Copy is a named bullet with zero coverage**, as are Snowflake, BigQuery, Databricks,
  Redshift and "federation". "generative", "predictive" and "prediction" all return zero
  against *two* named AI bullets. Data graphs appear once, as a distractor. 10 uncovered.
- **agentforce-specialist** — **the biggest proportional gap in the repo**: Governance and
  Observability plus Multi-Agent Orchestration are 15% of the exam and **3 deck questions
  between them**. AI Agents matches by volume (34.7% against 35%) and not by content: **Agent
  Script, hybrid reasoning, NGA, Canvas/Script view and template expressions** are all named
  in the outline and appear nowhere in the deck. A2A appears only as a distractor; the Voice
  channel and "standard topics" return zero. 12 uncovered.

**Eight agentforce items map to no current sub-objective at all** — `a5c36a06`, `7fcd0d22`,
`d7a65539`, `03dbb7ca`, `7b9b6189`, `4f60aa61`, `f1ad48dc`, `432e6ed5`, all Einstein-for-Service
(Service Replies, Work Summaries, Call Insights, Service AI Grounding). They are not wrong and
their keys are right; they are 6.6% of a learner's time buying zero marks. Filed under AI Agents
as the nearest domain per the skill's no-escape-hatch rule, and named in that guide's §11.

**Two findings left for `factcheck-deck`, neither acted on here:**

1. **Agent topics are now called "subagents"** — "Beginning in April 2026, agent topics are now
   called subagents. There are no changes to functionality." The Testing Center docs have
   followed (its evaluation is **Subagent Assertion**); **the Spring '26 exam guide has not.**
   This is a clean exam-versus-product split rather than a defect, and the guide tells the
   reader to answer "topic" and expect "subagent" everywhere else.
2. **`a5e3e038`** keys the automatic default retriever, which Salesforce has retired ("Data 360
   no longer creates a default Retriever automatically when you create a search index").
   **Its explanation already records the retirement**, so it reads as a worked
   exam-right/production-wrong item rather than debt. No action needed unless the key is to be
   revisited.

**The method correction worth keeping: do not probe the `0052989xx` range.** The skill said to,
and it would have cost ~30 browser navigations — and **missed Agentforce Specialist entirely**,
because it sits at `005298924`, far below the 955–994 run where the other certification guides
cluster. One `WebSearch` per exam, restricted to `allowed_domains: ["help.salesforce.com"]`,
found all three in one call each; the rendered title is what turns the candidate into a fact.
Search also returns stale twins — Data 360 came back as both `005298940` and `005314086`, and
only the first renders. The skill now carries a **20-row id table** and the search-first recipe.

Two environment notes confirmed again on 2026-09-26. **`WebFetch` returns only the SPA's "CSS
Error" shell for `help.salesforce.com`** from this container, for real and invented ids alike,
so every page here was read in the browser — but `developer.salesforce.com/docs/ai/*` renders
directly and needs no polling, and it is the better source for Agent Script. And the TOC recipe
still works: walking the shadow DOM for `a[href*=articleView]` from one `ind.` article returned
**1,308 titled entries in a single call**, confirming the ~1,300 figure this file already
carried.

**One mechanical trap the browser caught and the build did not.** A single unbreakable
`<code>` string — `developer.salesforce.com/docs/ai/agentforce/*`, 45 characters — pushed the
whole page to 430px at a 375px viewport, because `.tw` only scrolls the *tables* it wraps and a
long `<code>` in prose sits outside it. `verify-guide.mjs` passes such a page and so does the
build. **Measure `document.documentElement.scrollWidth` at 375px on every new guide**, and keep
inline `<code>` under ~30 unbroken characters.

**The readability metric note worth keeping, because IAM is the worked example.**
Its 34 unpunctuated stems all ended in a trailing "Choose N answers" after a question
mark — already a sentence boundary — so appending the full stops left the >200-char
count at 20 and the total sentence count at 388, both unchanged. Its long sentences are
long, not broken. What *did* move is the survey's other number, stems with **no comma
past 120 characters**, which went **9 → 5**: that is the one `hardWrap`'s fallback
actually reads, since it only breaks on a comma once a chunk has passed 60% of the
200-character cap. On a deck whose punctuation is already correct, report that number
rather than the headline one, and expect the real gain to be the explanations.

### The 2026-09-11 app-builder import — two whole dumps, and the ratio flipped

Two freecram dumps were scraped and merged into salesforce-app-builder on 2026-09-11:
`Salesforce.Platform-App-Builder.v2026-09-05.q108` and `…v2026-06-30.q143`, 251 rows
in all, both scraped clean (0 errors, 0 empty stems, one option-image warning on a
formula item that was dropped anyway). **105 were new; the deck went 119 → 224.** That
is the opposite ratio to the 2026-08-25 integration import (7 new of 41) — the
app-builder deck had been built from a much smaller dump than the ones now published,
so do not assume the next drop will be mostly twins. Measure it.

Where the other 146 went: 42 + 61 were twins of deck items, 34 were the same new item
arriving in both dumps, 4 were internal duplicates within one dump, 4 were damaged
beyond repair (three-quarters of the options OCR garbage), and 1 restated an existing
item's mechanism under a new scenario and was left out as redundancy. Twin detection was done
with a scratch comparison — best deck match by stem Jaccard *and* by option-set
Jaccard, plus keyed-option text — and then **every gray-zone pair read side by side**.
Two things from that read worth keeping:

- **Every dump-versus-deck key disagreement on a twin was the dump being wrong** — 24 of
  them, and every one an answer the 2026-08-11 pass had already moved (validation rule
  instead of Apex trigger on the account-delete item, two-step approval instead of
  approval-plus-flow, Checkbox instead of Date as a roll-up type, and so on). A dump
  disagreeing with a checked deck is a lead to re-read the deck item, not a reason to
  move it. One lead did pan out — see `9ba9345d` below.
- **`keyed=1` with different letters is a shuffle, not a disagreement.** Freecram
  reorders options between dump versions; compare keyed option *text*, never letters.

**The pass moved 16 keys and flagged 5, on 105 questions — a 15% correction rate.**
Fifteen of the moves were against the dump's key on a new item, one against the deck.
The shapes, for the next import:

- **Invented settings** (pattern 2's cousin): "form factor checkboxes" in the App
  Builder, "automatic submission" on an approval process, a public group as an
  approval-step approver — none exists. The dump keyed all three.
- **Documentation says the opposite of the key**: the Data Import Wizard *ignores*
  picklist dependencies (dump keyed "only allows matching values"); Partial Copy
  refreshes every 5 days so cannot follow a 3-day sprint (dump keyed Partial Copy);
  a custom New Task action surfaces in the **Activities** component, not the
  highlights panel (dump keyed highlights); converting Date↔Date/Time is listed under
  "can cause data loss" and no page mentions a 12:00 timestamp (dump keyed the
  timestamp).
- **The documented mechanism where the dump keyed a workaround**: Picklist Settings'
  upper bound on inactive values (dump keyed global value sets); a junction object with
  two master-detail relationships (dump keyed one master-detail on each object).
- **`9ba9345d` B → C, the one deck key that moved.** The dump keyed Sharing Hierarchy
  where the deck keyed Sharing, and Who Has Access to Account Records? settles it by
  UI: "in Lightning Experience, click Sharing Hierarchy from the Action Menu … In
  Salesforce Classic, click Sharing … then Expand List." The deck's explanation had
  also claimed Sharing Hierarchy shows role access only and cannot be added to the
  layout, both contradicted. **This is a judgment call the repo owner may reverse**:
  both answers are documented, one per UI, and the exam is Lightning-era.

**Five items are flagged rather than moved, and the flags are worth knowing:**

- `392c6b99` (web service notified on Closed Won): the exam key is workflow+outbound
  message and process+Apex, but since Winter '22 "outbound messages are available as a
  core action in Flow Builder", so the flow option is also true. Three true options.
- `d07b1682` (mobile approval delivery): the documentation names the Approvals navigation
  item as a route, which the option set offers and the key omits.
- `12fa9e7e` (what field updates ignore): field-level security and validation rules are
  documented; the third keyed item, decimal places and character limits, is on no
  current page and neither is its rival option.
- `15524fc6` (Schema Builder capabilities): "showing selected objects" is documented;
  "editing custom settings" is the exam's answer with no page behind it.
- `f9e7f3dd` (daily backup): Data Export Service is the credited tool but runs weekly or
  monthly; the stem's "daily" overstates it.

**Three items are keyed on judgment, said so in their prose, and are the ones to
re-read if a learner disputes them:** `3075c7b3` (unmanaged package over building a
survey in Flow — keyed on the stem's "little time" + "fully customize"), `6be00595`
(master-detail over lookup for "sales reps should have visibility of all
installations" — lookups "don't support sharing"), and `aa47c883` (View and Edit
Converted Leads over a custom report type — standard lead reports already include
converted leads). Two more are cited as orienting only: `d683ac97` (patch/minor/major)
and `99abaa00` (deploying from a preview sandbox).

**All 105 new explanations are in the readability format** — keyed answer first, then
a "Why the other options are wrong:" line per non-keyed option — so the readability
pass still owed on this deck covers the original 119 only. The audit went 2 → 2 (both
pre-existing), `find-duplicates.mjs` reports 0 pairs, richtext stayed at 73 code
questions, blitz and typecheck green.

**A second, wider duplicate sweep on 2026-09-12 found what the detector cannot.** The
repo owner suspected more duplicates, so every pair in the 224 was scored at low
thresholds — stem Jaccard ≥ 0.35 with company names stop-listed, option-set Jaccard
≥ 0.45, IDF-weighted keyed text ≥ 0.5 — and all 64 pairs that surfaced were read.
Two were removed: **`ef3bdddb`**, a noun-swapped twin of `108817b2` (Component/Product
for Asset Inventory/Asset, identical option set and key text, stem 0.42 — the rewritten-
stem blind spot, and both copies pre-dated the import), and **`f862c9c1`**, a Partial
Copy sandbox item from the import whose only difference from `41de0feb` was the number
of gigabytes. The other 62 are the documented flood — distinct scenarios sharing a
short answer ("Flow", "Approval process", "Component visibility filter") — and stay.
No comments on the deck, no registry bindings, so nothing orphaned.

**Scrape damage was repaired at import, before ids were minted**, which is free: OCR
joins, `Issue_c` → `Issue__c`, a truncated "Public Rea", a "Developer File sandbox"
that was Developer Pro, one stem with no question sentence (given one), two garbled
option sets that a dump-2 copy supplied clean. Four items whose options were
unrecoverable were dropped rather than re-authored. The raw scrapes are
`freecram-scraper/app-builder-v2026-09-05.json` and `…v2026-06-30.json`, left
uncommitted like the earlier checkpoints.

### The 2026-08-25 integration import — the shape to expect from loose questions

Two files of exam questions (32 and 9) were dropped on the integration deck. **7 were
new; 34 were already there.** That ratio is the thing to plan around: dedupe first,
fact-check second, or you will spend the budget re-researching questions the deck has
already settled.

Four things worth carrying to the next such import:

- **Match on stems, then read the option sets.** Six incoming items scored under 0.30
  on stem tokens against their true twin, and several high scorers were choose-1
  repackagings of a deck choose-2 or choose-3 (the same option set with one answer
  removed). Those are duplicates, not new questions — adding them creates the intra-deck
  duplicate this repo treats as a defect.
- **Both files contained internal duplicates of each other.** The 32-question file held
  the shipping-services item twice and the phone-classification item twice, in variant
  wordings. Only one of each was added.
- **Two incoming items contradicted the deck's key; both were checked and the deck won.**
  `cb609eba` (the incoming keyed A, the very key a user comment had already overturned
  A→D on 2026-08-04) and `647f738a` (the incoming keyed the platform-event/empApi
  option the deck rejects). The second is now settled by a hard number — see the CometD
  row in `verified-docs.md`. Both explanations were rewritten as `clarified`; neither key
  moved and neither was stamped.
- **A source that disagrees with itself is not evidence.** The two files keyed the *same*
  eligibility question differently — one chose Continuation, one chose the platform-event
  option. The deck's answer set contains Continuation. Where an exam-dump source
  self-contradicts, only documentation settles it.

Things that are **not** deck passes but are queued, most actionable first:

- **~~4 near-duplicate pairs need a documentation call~~ — resolved 2026-08-21, and
  none was a duplicate.** All four are distinct questions; three were decided by
  comparing option sets rather than by any vendor page. Two explanations were fixed
  along the way (both claimed `isAccessible` is not a real Apex member — it is), and
  `7d2c8e5f` was found defective and kept as keyed. Detail in Duplicates below.
- **~~3 true duplicates are ready to remove~~ — removed 2026-08-22.** `e22e750b`
  (databricks), `4f119a16` (dev-2) and `21da735a` (dld) are gone; the totals above
  reflect it. No reference was held only by a dropped copy, so nothing needed merging
  first. The other three new pairs are redundancy or a deliberate variant and stay.
- **~~Two tooling fixes~~ — both done 2026-08-21, and the first one only half
  works.** `apply-findings.mjs` now takes `"unstamp": true` on a `clarified` or
  `confirmed` finding; it is a flag rather than the verdict the old note asked for,
  because the case it was built for (`bd39a845`) needed a rewritten explanation *and*
  the notice gone, and a verdict can only do one. `find-duplicates.mjs` now has its
  keyed-option-text pass — **read the Duplicates section before trusting it**, because
  the naive version floods and what shipped is narrower than what was asked for. It did
  find 6 unknown pairs, 5 of them true duplicates.
- **~~Product renames~~ — decided 2026-08-22: leave every stem and option as
  scraped.** This covers Data Cloud → Data 360 across 100 stems, the four renamed
  permission sets, and the retired-product items (the Data.com Clean trio, Async SOQL,
  the Lightning Testing Service item). The reasoning is recorded under "Old product
  names" below, because it will be asked again.
- **~~Re-render the links on every deck cited before 2026-08-18~~ — done 2026-08-20,
  and the premise was wrong.** All 370 citation URLs across app-builder, IAM, Dev II and
  integration were rendered and title-checked: **zero dead links**. The admin deck's rot
  did not generalise, because the signature is not the era — it is the **missing
  `language` parameter**. Every dead admin id was `sf.<id>&type=5` with no `language`;
  all 200 help URLs in these four decks carry `language=en_US`, and all 200 render.
  Check that parameter before budgeting a re-render on any other deck. The pass did fix
  **15 stale anchor fragments** in integration and corrected two doc-surface claims —
  see failure pattern 4d and the 2026-08-20 section of `references/verified-docs.md`.

### The 2026-09-15 revenue-cloud re-check — a second full pass on a "fully checked" deck

The repo owner asked for the revenue-cloud deck to be fact-checked again, as thoroughly
as possible, four weeks after its first full pass. **It moved 7 keys in 135**, on a deck
whose first pass had moved 2 and whose row above said "fully checked". That is the IAM
lesson again in a new shape: the first pass was not lazy — it stripped 73 fabricated
extracts — but it left **12 items stamped "could not settle"**, and a could-not-settle
stamp is a key nobody has checked against a page. Ten of those twelve were settled this
time, and four of the ten moved.

**What made the difference was not more searching but a better map.** The
help.salesforce.com SPA renders its whole left-hand table of contents on every article
page, and walking the shadow DOM for `a[href*=articleView]` from one `ind.` article
returns the entire Agentforce Revenue Management doc set (~1,300 titled ids) in one
call — see the 2026-09-15 section of `references/verified-docs.md` for the recipe. Every
"I could not find an article that names X" in the August notes turned out to be an
article that existed under a title web search never surfaced (*Turn On Future Dated
Steps*, *Manage Suspend and Resume Billing*, *Use Lot-Based Renewals*, *Backdate Asset
Transactions*). **On this vendor, pull the TOC before searching the web.**

The seven moves, for the next reader:

- **`d38922f8` C → B** — the permission set for changing an activated order is **Place
  Supplemental Orders**, named in the User Permissions block of *Modify Activated Orders
  Before Fulfillment*. The August pass called this its strongest wrong-key candidate and
  left it for lack of a source.
- **`287332c0` B → A** — *Create Billing Profiles* now carries a four-row precedence table:
  the transaction's own values win, then the associated billing profile, then the
  account's default profile, then org defaults. An order with its own billing address
  bills to that address, not to the attached billing account.
- **`99592626` C → A** — Bill Day of Month and Next Billing Date Override are fields
  edited directly on the Billing Schedule Group; Period Boundary Day is an order-product
  field and no page routes a billing-date change through a change order.
- **`f769f864` B → A** — the product-level auto-renew default is *Automatically Renew
  Asset by Default* on the term-based **Product Selling Model** (Summer '25 release
  note). A 2026-08-04 comment had moved this C → B on the true premise that Product2
  has no such field; the Asset field it landed on is the per-deal override.
- **`a152b80a` A → B** — Smart Approvals' only documented stage-versus-step rule is a
  limitation: a step conditioned on "When the stage starts" behind a decision node is
  ineligible, and the fix is to copy the decision's criteria onto the step. Mismatched
  conditions are the cause, matching them the cure — the August reading had it backwards
  on a mechanism it invented.
- **`832c6c98` A → C** — clauses go into a Salesforce Contracts template inside the
  Microsoft 365 Word editor, gated by the **Microsoft 365 Word Designer/User** permission
  sets ("insert Salesforce data such as clauses into documents and templates").
  OmniStudio Admin is in the CLM permission-combination table for document generation,
  so **the owner may want to re-read this one**.
- **`87836da2` C → B** — the documentation registers a single "Amend, Renew, and Cancel
  Salesforce Flow" (`runtime_revenue_arcflows__arcFlow`) and names no separate Renew
  Assets flow. The managed package could still hold a subflow of that name, which no
  page shows, so **this is a judgment call the owner may reverse**.

Four items kept their key but had explanations that taught something false, and are
stamped `reasoning`: `c41101a6` (denied that the Asset's Pricing Source field is part of
lot-based renewal — it is a documented prerequisite), `fddbd719` (said backdating a
cancellation is unsupported — *Backdate Asset Transactions* now documents it, so the
item is stale and keeps the exam's legacy answer with a note), `38db2a91` (dismissed
Document Builder as contract-only — *Document Builder for Quotes* exists, leaving two
defensible options), `a4b16e2c` (treated Monthly as a ramp segment type — the three
types are Free Trial, Yearly, Custom). A fifth, `ef770e8b`, had labelled its
distractor with the key's own letter.

Two of the August "could not settle" items stay unsettled and say so in their prose:
the CML "global constant" wording in `fc7a413b` and the safe-harbor item `355a06ae`
still rest on no page that states them.

**The stamp count went 31 → 26**: 10 notices cleared because the fact they hedged on is
now cited, 12 new ones written (7 moves + 5 reasoning), and the 2026-08-04 comment stamp
on `f769f864` folded into today's note rather than left contradicting the new key. Nine
prose "reference" lines that had survived since the scrape ("Salesforce Subscription
Management Implementation Guide - …") were dropped with `replace-refs.mjs`, so every
line under every References marker is now a rendered URL. The audit stayed at its two
known false positives, `find-duplicates.mjs` reports 0 pairs, richtext and blitz green.

### Open items from the data-architect pass (2026-08-19)

Recorded for a later session. Nothing here blocks the deck — it is at 135/135 and
validates clean.

**Repo-owner decisions, not fact-check outcomes:**

1. **`ba5e12d5` has no correct answer on a current org.** Its keyed option A is
   Data.com Clean, a retired product, and no remaining option works. Kept as keyed
   with a notice saying so. Removing or rewriting the item is your call.
2. **Three more questions key Data.com Clean** — `bc6a239c`, `d944cd7b`, and
   `ba5e12d5` above. Each carries a notice; none was re-keyed, because the exam still
   tests them.
3. **`d0fb5008` keys Async SOQL**, retired Summer '23. No option offers its
   replacement (Bulk API or batch Apex), so the item is stale as printed.
4. **11 intra-deck near-duplicate pairs that `find-duplicates.mjs` does not see.**
   Four are already self-labelled "(Variant)" in their own prose. Removal is a
   dedupe decision, not a fact-check one — all copies were checked and are correct.

**A tooling change worth making, and this pass is the second deck to justify it:**

5. **`find-duplicates.mjs` should compare keyed option text, not only stem tokens.**
   The Slack pass found reworded stems with an identical keyed answer scoring far
   below the gate; this deck confirms it on Salesforce. Measured here:

   | Pair | Stem Jaccard | Keyed-option-text Jaccard |
   |---|---:|---:|
   | `23b3dd3a` / `b8dcc15e` (granular locking) | 0.10 | **1.00** |
   | `9a854137` / `82f8541b` (Partner Community) | 0.11 | **0.67** |
   | `2381fc3c` / `62817718` (data classification) | 0.04 | **0.50** |
   | `9463eb8c` / `4a391507` (skinny tables) | 0.12 | 0.31 |
   | `660b65ef` / `94c7d168` (B2C modelling) | 0.15 | 0.29 |

   The 0.72 stem gate catches none of them. A second pass over keyed option text
   would catch the top three outright.

   **Built 2026-08-21, and this prediction was wrong.** A keyed-text pass does not
   catch the top three, because the guard that makes it usable at all — a 0.6 stem
   floor, without which it reports 64 pairs of which ~6 are real — excludes every row
   in this table, all of which score under 0.16 on stems. What it catches instead is a
   different shape entirely: OCR-damaged twins that fell *just* under 0.72. Six of
   those surfaced, five true duplicates. **These five pairs remain a manual read.**
   See the Duplicates section for the measurements.

6. **~~`apply-findings.mjs` cannot clear a stale `corrected` stamp~~ — fixed
   2026-08-21.** Pass `"unstamp": true` on a `clarified` or `confirmed` finding. It is
   a flag rather than the `unstamp` *verdict* suggested here, because `bd39a845` — the
   case that motivated it — needed a rewritten explanation *and* the notice cleared,
   and a verdict can only do one of those. The script refuses the flag on `corrected`
   and `reasoning`, which write a fresh notice, and refuses it when there is no notice
   to clear.

**Verification debt to be honest about:**

7. **~~22 of this deck's citations are `type=5` URLs verified by title only~~ —
   partly closed 2026-08-22.** The deck cites 15 distinct help.salesforce.com `type=5`
   URLs across 24 question-citations. Six were read at *body* level in the browser,
   covering **16 of the 24**, and all six are live and do carry the fact they are cited
   for:

   | URL id | Questions | What the body confirms |
   |---|---:|---|
   | `platform.users_understanding_license_types` | 5 | "User Licenses"; names Partner Community among the license types |
   | `xcloud.admin_exportdata` | 4 | "Export Backup Data from Salesforce"; weekly/monthly by edition, 48-hour zip retention |
   | `platform.platform_connect_about` | 3 | "Salesforce Connect"; external objects accessed in real time via callouts |
   | `platform.platform_connect_considerations_reports` | 2 | reports **can** include external objects — settles the invented absence |
   | `xcloud.archive_o_overview` | 1 | "Salesforce has three products for archiving data" — settles the other invented absence outright |
   | `platform.xorg_adapter_about` | 1 | carries `1dcb0fad`'s quoted sentence verbatim |

   The remaining 9 are singleton citations still verified by title only. Note what
   nearly went wrong here: a first search of `platform.xorg_adapter_about` for
   "writable"/"read-only"/"write" found none of them and looked like pattern 11, but
   the explanation never claims writability — it quotes a sentence that *is* on the
   page. **Grep for the words the explanation actually uses, not the words the topic
   suggests.**
8. **~19 questions are not settleable by any vendor documentation** — governance,
   MDM strategy, and tooling-judgment items. Each says so in its own prose rather than
   pretending to a citation it does not have. Three licensing items (`653108ec`,
   `9a854137`, `82f8541b`) rest on commercially packaged bundles that change often.
9. **~~`sales.managing_duplicates_overview.htm` may have rotted~~ — resolved 2026-08-20:
   it is live** ("Manage Duplicate Records"), and so are the other three URLs that this
   file and `verified-docs.md` had written off the same way. The generic "Salesforce
   Help" title is **a WebFetch race, not a page state** — the shell title, read before
   the SPA swaps the article title in. There are two states, not three: a real title, or
   the "We looked high and low" 404 sentence. Treat a generic title as *unresolved* and
   re-check it in the browser; never drop a citation on it.

**The doc-surface finding that makes the admin deck cheaper than it looks:**

10. **help.salesforce.com IS title-verifiable from a cloud container via WebFetch** —
    a dead id returns "We looked high and low but couldn't find that page.", a live one
    returns its own article title. And **`type=1` knowledge articles return their full
    body**, while `type=5` product-doc pages return only the title. That contradicts the
    working assumption this file has carried since 4b, and it means the admin deck's
    dead-`sf.`-citation problem can be triaged without a browser. Full detail, including
    the three-state behaviour and the developer.salesforce.com silent-fallback trap, is
    in the Data Architect section of `verified-docs.md`.

### Open items from the dld pass (2026-08-20)

Nothing here blocks the deck — it is at 138/138, the audit is clean, and the richtext
suite is green with dld contributing zero code blocks.

**~~Repo-owner decision~~ — `051864d9` was repaired on 2026-08-21, and it is the worked
example for pattern 5 meeting pattern 8:**

1. The pass had flagged it as a defective choose-2 with only one true option, and
   suspected scrape damage in option A. Both were right, and the fix was recoverable from
   the web. **The scrape had dropped a negation**: option A read "Specifying the test
   method *is* supported in DeployOptions, therefore specify only the test classes",
   a non-sequitur. The original reads "is **not** supported", which makes A true and the
   item answerable, so the intended key was **A,B**. Option A was edited in place (ids are
   frozen, so the id and any comments survive an option edit) and the key moved B,C → A,B.

   Two lessons worth keeping. **A dropped negation is a scrape-damage shape to look for** —
   it inverts a claim while leaving a fluent sentence behind, so nothing reads as corrupt.
   And **the exam dumps had this one wrong**: they key B,C, the very option Salesforce's
   *Running a Subset of Tests in a Deployment* contradicts in one sentence — "You can
   specify only test classes. You can't specify individual test methods." That page is
   written for this exact task and I had not read it during the pass, having settled the
   question from the `runTests` field definition instead. **When an item is about a
   specific task, look for the page written about that task**, not only the reference
   entry for the field it uses.
2. **`9845d66b` rests entirely on a retired tool.** Both keyed statements describe the
   Lightning Testing Service, and Salesforce's guide now says it "is deprecated and no
   longer supported", pointing to Jest, UTAM, Jasmine, Mocha, Selenium and WebdriverIO.
   Kept as what the exam tests, with a notice telling the reader not to install it.
3. **`3f3e8dd7` is weak rather than wrong.** Its second keyed option is the complete-graph
   multi-org topology, which Salesforce's own org-strategy guidance calls "a spider web of
   integrations… very brittle point-to-point connections", and its first distractor
   (consolidate into one org) also delivers a customer 360. The item really tests which
   *named topologies* can deliver a 360 view, not which approach is advisable.

**Verification debt to be honest about:**

4. **~30 of this deck's citations are topical rather than decisive.** Two of its five
   domains — Application Lifecycle Management and Project & Release Management — are
   methodology, governance and role-definition questions that no vendor page settles.
   Each such question says so in its own prose ("this is governance practice rather than
   a Salesforce platform fact… the reference is orienting rather than decisive") rather
   than implying a verification it does not have. **This is the Slack deck's caveat
   again**: read this deck's 138/138 as weaker evidence than the same number on
   Environment Management or Deployment, where the documentation genuinely decides.
   Salesforce's own Trailhead did settle several outright — the Kanban and Scrum options
   in `bc9a1ad1` and `ade048ca` are verbatim from *Scrum and Kanban at Salesforce*.
5. **A pass can introduce pattern-1 defects.** The audit went from 1 finding to 3 after
   the rewrites landed, because two of my explanations opened by eliminating a distractor
   instead of naming the keyed answer. Fixed in a ninth findings file, and the audit is
   now at 0. **Re-run `audit-deck.mjs` after applying, not only before** — the rewrite
   step is itself a source of the defect the audit looks for.


### Open items from the data-cloud-consultant pass (2026-08-21)

Nothing here blocks the deck — it is at 100/100, the audit is back to its two
pre-existing false positives, and the richtext suite is green.

**The deck-wide staleness, which is a repo-owner decision:**

1. **Salesforce renamed the product.** Its own page says "As of October 14, 2025, Data
   Cloud has been rebranded to **Data 360**." All 100 stems and options say "Data Cloud",
   and every current doc title says Data 360. No key is affected. Renaming the deck, its
   manifest entry and its prose is a call for you, not a fact-check outcome.
2. **Every permission-set option name is pre-4-Sept-2025.** Data Cloud Admin is now
   **Data Cloud Architect**, Marketing Specialist is **Activation Specialist**, Marketing
   Manager is **Activation Manager**, and "for Marketing Data Aware Specialist" is just
   **Data Cloud Data Aware Specialist**. Capabilities map 1:1 so four questions keep their
   keys (`860708a5`, `1d6366ff`, `3b0c0a4e`, and `49ee75cb` by implication), and the prose
   now names the current sets — but the *option text* still sends a learner to a Setup node
   that no longer exists. It was left alone as a **product-rename** decision (see "Old
   product names" below), **not** for the reason this line used to give.

   **Correction, 2026-08-25: the old claim that "fixing option text means re-minting ids"
   is false, and it cost a session.** Ids are minted once and frozen.
   `add-question-ids.mjs` returns any question that already has an id untouched
   (`if (typeof q.id === 'string' && q.id.length > 0) ... return q;`), and the app reads
   the stored id, falling back to a hash only when there is none
   (`src/lib/storage.ts:56` — `return q.id ?? hashSignature(questionSignature(q))`). The
   content hash is a *seed*, not a live identity. **Editing a stem, an option, or the key
   is safe and orphans nothing** — which is what the dld `051864d9` note already said
   ("ids are frozen, so the id and any comments survive an option edit"). Demonstrated on
   2026-08-25 by repairing `cb609eba`'s stem and two of its options in the integration
   deck: the id held and its in-app comment stayed bound, confirmed by a
   `add-question-ids.mjs --dry` run reporting 0 new. So the cost of a rename pass is
   review effort, not lost comments.

**Two defective items, kept as keyed:**

3. **`704331e8` has three defensible options.** It keys Data Explorer + Query API and its
   explanation denies that Identity Resolution is a validation surface — but the Resolution
   Summary reports match and reconciliation statistics after every run, and this deck's own
   `a82aca1f` keys Identity Resolution as exactly that. The deck contradicts itself.
4. **`de949f0f` has two true options.** Adding a new dimension (A) and adding a new measure
   (D) are both possible; only removal is blocked. The old explanation admitted this and
   resolved it by deferring to what "the source" marked correct — an exam dump, failure
   pattern 8. Rewritten to teach the add-versus-remove rule instead.

**One item whose keyed mechanism the documentation contradicts:**

5. **`859419eb` keys configuring reconciliation rules on Contact Point Address.** Salesforce
   says reconciliation rules **don't apply to contact points**, and that Source Priority
   sorts DLOs rather than DMOs; the documented way to choose a contact point's source is
   source priority on the *activation*, which this deck keys correctly in `dc2c1055`. Key
   kept because no option describes the documented mechanism.

**Verification debt to be honest about:**

6. **`062012ec` is not settled.** Its "column added or removed triggers a full refresh" and
   the 600K-deletion threshold in its distractor are not stated on any Data Cloud page I
   could render; the closest match was CRM Analytics' `sfdcDigest`, a different product.
   Confirmed on the deck's own reasoning with topical citations only.
7. **~6 citations are topical rather than decisive** — the data-ethics item (`3ce5cecc`),
   the two "which use case fits Data Cloud" items, the Flow-orchestration item
   (`b985f235`), and the LWC/Profile API item (`0e845e09`) rest on judgment or on product
   positioning rather than on a page that settles them.

**The duplicate pair is now resolved as redundancy, not error:**

8. **`b16bbc31` / `e652607d` are the same question with the same intended answer.** Both key
   "value suggestion is still processing"; they differ only in whether the option states the
   documented "up to 24 hours". `find-duplicates.mjs` scores them 0.94 and labels them
   `DIFFERS` purely because the letters differ (D vs A). Both are correct, so removal is a
   dedupe decision — and `b16bbc31` is the copy to keep, since its option carries the number
   the documentation gives. This is the third independent case arguing for the queued
   keyed-option-text comparison.

**A tooling fix worth folding in:**

9. **The four-ids-per-call browser recipe in `verified-docs.md` has a race.** It polls until
   the title stops being `Salesforce Help | Article`, but the shell also serves a bare
   `Salesforce Help` mid-load, which passes the gate and reports live articles as
   unresolved. Treat all three of empty, `Salesforce Help` and `Salesforce Help | Article`
   as unresolved, and keep it to **three** ids per call — six exceeded the 30s tool timeout.

### Duplicates

Cross-deck repeats are fine and deliberate — the same item legitimately appears
in more than one certification. **Only intra-deck duplicates are defects.**

This file used to claim one intra-deck duplicate, in IAM. That was measured with
an exact-match check, which is close to useless here: freecram serves the same
item twice with the options shuffled and OCR noise in the text (`ReplaylD` for
`ReplayId`, `CRH` for `CRM`, `accountsusing`), so no two copies are ever byte-
identical. A token-overlap check found **28 near-duplicate pairs**. Measure with
similarity, never equality:

```sh
# intra-deck pairs: stems at Jaccard >= 0.72, or keyed answers >= 0.6 with stems >= 0.6
node scripts/find-duplicates.mjs
```

**The keyed-option-text second pass shipped on 2026-08-21, and it is narrower than
the three passes that asked for it expected.** The proposal was to compare keyed
option text instead of stem tokens. Measured before building it, a keyed-text gate
with no stem floor reports **64 extra pairs on this repo and roughly 6 are real** —
every Salesforce deck is full of distinct questions that legitimately share a short
answer, so "both key Flow Builder" or "both key Approval Process" is not evidence of
anything. Two guards make it usable: the comparison is **IDF-weighted against the
deck's own keyed answers**, so matching on "granular locking" counts and matching on
"Flow Builder" barely does; and a pair still needs its stems to overlap at 0.6.

What that buys is the **OCR-damaged twin whose stem fell just under the gate** —
`4f119a16` reads "lightninglayout-items im one column" where its twin reads
"lightning-layout-items in one column", and that one mangled sentence cost it 0.02.
Six such pairs surfaced, marked `*` in the output, five of them true duplicates:

All six were read on 2026-08-22. **None has been removed — that is a dedupe
decision** — but everything needed to execute one is checked: no id is bound in
`src/diagrams/registry.ts`, and none of the four affected decks (dev-2, databricks,
dld, sharing-visibility) carries a single in-app comment, so nothing can orphan.

| Pair | Deck | Verdict | Keeper |
|---|---|---|---|
| `e22e750b`/`66dcd37c` | databricks | **true duplicate** — and `e22e750b` is unanswerable as printed: its stem never states the task and all four options are OCR garbage | **`66dcd37c`** |
| `f9c8f7b9`/`4f119a16` | dev-2 | **true duplicate** — identical options, same key, differing only in quote style | **`f9c8f7b9`** |
| `1292cd74`/`21da735a` | dld | **true duplicate** — see below, this one is the interesting case | either; `1292cd74` has the fuller option text |
| `fb30207f`/`1698e7ee` | dev-2 | same question, **different distractor sets**; both keyed correctly and both already stamped | redundancy, not error |
| `42c11595`/`c59ebbbc` | databricks | same webhook-alert fact under two scenario wrappers; identical option texts in different order | redundancy, not error |
| `ea780ddf`/`36f6a143` | sharing-visibility | **not a duplicate** — a choose-1 and its self-labelled "(Variant)" choose-2, which adds role-hierarchy sharing as a second correct answer | keep both |

**`1292cd74`/`21da735a` is the effect this file predicted and could not detect.** Both
keys moved in the dld pass on 2026-08-20 — one C→D, the other D→C — onto the same
Replication-quadrant answer, which is exactly the "a fact-check turns a `DIFFERS` pair
into a `SAME` pair" case described above. The instruction to re-run the detector after a
pass was already here; what was missing was a detector that could see it. The stems score
**0.62**, under the 0.72 gate, so the stem pass never surfaced this pair before or after
the fact-check. The keyed-answer path found it on its first run.

**`weight()` picked the wrong keeper on both duplicates it ranked — the third and fourth
recorded misfires.** On `e22e750b`/`66dcd37c` it prefers `e22e750b`, the *unanswerable*
copy, on the strength of a longer explanation attached to a destroyed stem and option
set. On `f9c8f7b9`/`4f119a16` it prefers `4f119a16`, whose stem reads "lightninglayout-
items im one column" and whose explanation only restates the answer, over a clean copy
that explains the 12-column grid. Both times the longer explanation sat on the worse
question. **Read both copies; the suggestion is a tiebreak, not a recommendation.**

**What it still does not catch, and cannot without flooding:** pairs whose stems were
*rewritten* rather than damaged. `23b3dd3a`/`b8dcc15e` key identical text and score
**0.10** on stems, so no stem floor reaches them while excluding the 64. The
data-architect table below lists four more of that shape. They need a human reading
the deck — the tool is not going to find them, and the open item that asked for this
should be read as partly closed, not closed.

**16 were removed on 2026-08-11** — same question, and the *keyed option text*
matched even where the letter did not. The keeper was the copy with the longer
stem and explanation and more references; one reference held only by a dropped
copy was merged into its keeper first. Use `scripts/remove-questions.mjs`, which
refuses any id still bound in `src/diagrams/registry.ts`.

**A fact-check can turn a `DIFFERS` pair into a `SAME` pair.** On the Databricks
deck, five pairs read as `DIFFERS` only because one copy carried a wrong key. Once
the documentation moved those keys, the pairs agreed and became true duplicates —
so **re-run `find-duplicates.mjs` after a fact-check pass**, not just before one.
Five were removed on 2026-08-15 for exactly this reason, and two more from
revenue-cloud on 2026-08-17 — `ac4ee893` and `f5adf9ac`, the pairs the revenue-cloud
pass had just settled. Both keepers were checked against the blind spot below before
removal: identical option sets, identical reference lists, no `src/diagrams/registry.ts`
binding, and no comments on either dropped id.

**`weight()` does not look at option quality, and it picked the wrong keeper once.**
In the Databricks PII pair it favoured `472fcdb7` for having the longer explanation,
but that copy's options were scrape garbage (`COMMENT "Contains PIT` truncated,
another option reduced to `511`) while its twin held a clean five-option set. The
fix was to move the explanation onto the clean copy and drop the corrupted one.
**Check both option sets before accepting the suggested keeper** — a long
explanation is easy to transfer, a destroyed option set is not.

**All 4 remaining Salesforce pairs were resolved on 2026-08-21, and none was a
duplicate.** Every one turned out to be two distinct questions, for one of two
reasons — and the split is worth knowing before spending documentation time on the
next such pair:

| Pair | Deck | Why they differ |
|---|---|---|
| `e6949181` / `63afa960` | agentforce | **Different option sets.** Only `63afa960` offers Testing Center, the documented answer; `e6949181` omits it and keys Agent Builder as the best available. Both keys right |
| `717f2404` / `cfcdee5c` | iam | **Complementary questions.** One asks about the User-Agent (implicit) flow, the other the Web Server (authorization code) flow. Both keys verified |
| `c095ab36` / `b3eeee28` | sharing-visibility | **Different option sets.** Only `c095ab36` offers `with sharing`; `b3eeee28` omits it, leaving runAs the only real safeguard. Both keys right |
| `681f22f4` / `7d2c8e5f` | sharing-visibility | **Different role in the stem.** Partner *manager* vs partner *user*, which the super-user role table treats differently. Both keep their keys, but `7d2c8e5f` is defective — see below |

**The generalisable lesson: check the option sets before the documentation.** Three
of these four were decided by which options each copy offers, not by any vendor page —
the same shape as `f62513eb`/`c74b1c3e`. A pair whose stems match and whose *option
sets* differ is almost never a duplicate; it is one question that got harder or easier
in the retelling, and both copies can be correctly keyed at once. Only the IAM pair
needed the docs at all, and that was to confirm two flows rather than to choose between
copies.

**`7d2c8e5f` is defective and was kept as keyed.** Super user access reaches records
"at their role level or below" — for the Partner **User** role that means same-role
records only, so the stem's "any user, regardless of role, at the same distributor" is
not delivered by its key or by any other option. Its explanation now says so. Its twin
`681f22f4` asks about the partner **manager** role, where the same mechanism does reach
what its stem describes, so that one is simply correct.

Two rows left that table on 2026-08-21, and both corrections are worth knowing.
`0b45cf29` vs `b7ffd87e` is gone because **`b7ffd87e` was removed in the agentforce
pass on 2026-08-17** and the row outlived it — check that both ids still exist before
budgeting work on a pair. And the agentforce row said "Model Playground vs Testing
Center" when `e6949181` in fact keys **Agent Builder**; anyone resolving it from this
table would have been checking the wrong option. `b16bbc31` vs `e652607d` also left the
table, resolved as redundancy rather than error — see data-cloud-consultant open item 8,
which names `b16bbc31` as the copy to keep.

Four Databricks pairs also remain, all checked and all legitimately distinct:
`7e554787` vs `17bff8a1` differ in their *stems* (`ON VIOLATION FAIL UPDATE` vs
`DROP ROW`), so both keys are right; `d96fcc04` vs `5da4fd9e` grant on a *table*
versus a *database*; `1b743a58` vs `b8d8ba3d` are the same repair action worded as
"Repair the task" and "Repair the run" (the second matches the documented UI label);
`c41ece0b` vs `0327f145` are the same question under the old and new names for
Catalog Explorer. Both copies of the last two are annotated with the naming note.

`find-duplicates.mjs` labelled two of the original eleven `SAME`, and the shape of
its blind spot is worth knowing: `6f99fe4e`/`ac4ee893` differed only in the noun
("AI prompt template" vs "contract extraction template") and `681f22f4`/`7d2c8e5f`
only in the qualifier ("partner *manager* users" vs "*individual* partner users").
One decisive word inside two otherwise identical sentences scores as agreement.
**Read both copies; never remove on the label.**

**The same blind spot runs in the opposite direction, and both dld pairs turned out to
be false positives** (resolved 2026-08-20, which is why they are no longer in the table
above). `a0fc764b`/`ece03577` are "which two situations favor a **Waterfall**
methodology" and "…favor an **Agile** methodology" — deliberately complementary
questions with disjoint option sets, scoring 0.78 on stem tokens. `2b7730d8`/`42760192`
open with the same boilerplate sentence but ask about **production deployment** and
**version control** respectively, scoring 0.77. So a high score means "these stems are
built from the same template", which is as often a matched pair as a duplicate.
**Keyed-option-text Jaccard is ~0 for both**, so the second-pass comparison proposed
under the data-architect open items would not only catch missed duplicates — it would
clear false positives too. That is now two independent reasons to build it.

**`6f99fe4e`/`ac4ee893` has since been resolved, and it is the worked example of why
these pairs are a fact-check rather than a dedupe.** The two carried identical stems
and options with opposite keys, so one had to be wrong. The documentation settled it —
a contract extraction template is *defined* as the thing holding attribute mapping and
context mapping, while the AI prompt template shapes model instructions — so on
2026-08-15 `6f99fe4e` moved B→A to match `ac4ee893`. That made them a true duplicate,
and `ac4ee893` was removed on 2026-08-17; `6f99fe4e` kept the longer explanation and
its notice was rewritten to stand on its own now that the twin it named is gone. The
renewal pair `f5adf9ac`/`f12dffa3` went the same way on the same day — `f5adf9ac`
removed, `f12dffa3` keeping the category (`Subscriptions`) the rest of the
renew-an-asset items use. This is the same effect the Databricks deck showed —
a fact-check turning a `DIFFERS` pair into a `SAME` one — now confirmed on Salesforce.

**The platform-developer-2 pair `f62513eb`/`c74b1c3e` was also resolved on 2026-08-17,
and it needed no documentation at all.** Both asked the same aggregate-50,000-contacts
question and both keyed Batchable + Schedulable; only the option *wording* differed
("Implement Database.Batchable interface" against a bare "Database.Batchable"), which
is why the letters disagreed and the tool called it `DIFFERS`. `f62513eb` was kept for
the fuller option text and a clean explanation; `c74b1c3e`'s stamp (it had invented an
`@future` "50 records per method call" limit) went with it, the limit having never
appeared in the keeper. Reference sets were identical and the deck has no comments.
**So check whether a `DIFFERS` pair actually keys the same option text before booking
it as a fact-check** — this one was a dedupe wearing a fact-check's label.

**Comments orphan silently, so check them before every removal.** Supabase stores
them keyed on question id. It was not configured when the 16 were removed on
2026-08-11, so that pass went unchecked; it *is* configured now (`.env.local`), and
the 2026-08-17 dedupe ran `npm run review-comments salesforce-revenue-cloud` first —
36 comments exist repo-wide, 4 of them on revenue-cloud (`f6c30064`, `6f59e427`,
`f769f864`), none on a removed id. Do the same before the next one.

---

### Old product names — settled 2026-08-22, do not re-open without new evidence

**Leave every stem and option exactly as scraped, even when the product has been
renamed or retired.** This covers Data Cloud → Data 360 across all 100
data-cloud-consultant stems, the four renamed Data Cloud permission sets, the three
Data.com Clean items, the Async SOQL item, and the Lightning Testing Service item.
Say the current name in the *explanation*; leave the option text alone.

The question that prompted it was the right one — *can we prove the exam still uses
the old names?* **No, and the attempt is worth recording so nobody repeats it.**
Salesforce's item bank is confidential; no public source states the wording of exam
questions. The nearest evidence is circumstantial and points both ways:

- Salesforce renamed the *certification itself* to **Salesforce Certified Data 360
  Consultant**, effective 2026-03-27, keeping the exam code `Data-Con-101`. Its
  official guide asks for "broad knowledge of Data 360 and its capabilities and
  terminology" — which argues the exam has moved.
- But the guide publishes no sample items, says nothing about renamed features or a
  transition period, and much of Salesforce's own documentation and Trailhead
  material still says Data Cloud — which argues it has not.

So the rename is unprovable either way, and that asymmetry decides it. Renaming
option text has a **certain** cost and a speculative benefit:

1. **It costs a review of every renamed option, for no proven gain.** (This item used
   to say a rename re-mints ids and orphans comments. That is false — ids are frozen
   once minted, see the 2026-08-25 correction above — so the cost is review effort,
   not lost comments.) The current split, old names in options and current names in
   prose, needs no such review.
2. **A learner who meets the old name on the exam and only ever saw the new one is
   worse off than the reverse.** Recognising "Data Cloud Admin" when the screen says
   "Data Cloud Architect" is a smaller failure than not recognising the name the item
   actually prints.
3. It is the same call failure pattern 8 already makes for legacy exam keys: keep
   what the exam tests, name the modern reality alongside it.

Re-open this only if Salesforce publishes item-level terminology guidance, or if a
learner reports the new names appearing in a real exam.

## Recurring failure patterns

Distilled from every fact-check pass run on this repo. These are the mistakes that
actually happened, most frequent first. Check for them by default.

### 1. The explanation defends an option the key does not name
The single most common defect — five questions in the Platform Developer II deck
alone, plus the one wrong key the IAM audit caught this way. Forms it takes:
- Explanation opens `"Option D is correct because..."` while `correct` is `B`.
- Explanation declares `"Option B (Client-side validation) is correct"`, then
  lists the actual key among options that are `"not directly related"`.
- Explanation walks the options and concludes `"The answer is D"` — but its first
  sentence said C, so anyone skimming takes away the wrong answer.

The first sentence must name the answer the key names. `audit-deck.mjs` catches
some of these by keyword overlap, but its threshold is conservative.

### 2. Invented governor limits
Explanations state limits that do not exist, in a confident register:
- `@future` "has a limit of 50 records per method call" — no such limit. The real
  number is 50 *methods* with the future annotation per Apex invocation.
- The 10,000-row DML governor described as a *per-statement* ceiling. It is
  transaction-wide — and the same deck's cascading-trigger question depended on
  the transaction-wide reading, so the two explanations contradicted each other.

Any number in an explanation is a checkable fact. Verify it.

### 3. A default described as a ceiling
An Apex callout's 10-second timeout is the *default*; `setTimeout()` raises it to
120. A deck asserting a "10-second ceiling" teaches a limit that does not exist —
even when its answer is right.

### 4a. Vendor-specific: how a doc site fails is itself a fact to check
Before trusting any URL check on a **new vendor**, test it: fetch a real article and
a deliberately invented one and compare. `docs.databricks.com` returns an honest
**404** for an invented id, so a status check there is reliable and cheap — the
opposite of Salesforce Help. Assuming the Salesforce failure mode everywhere wastes
effort; assuming the Databricks one everywhere ships dead links.

Two Databricks-specific catches: in a *browser* a 404 renders a friendly "We can't
find the article" page under the generic title `Databricks on AWS`, so it looks soft
while the status underneath is a real 404; and several live pages redirect into
`/archive/` (the JDBC connector page does), which renders fine today and should not
be cited.

**Slack, tested 2026-08-18, is a third data point and a new sub-shape.**
`slack.com/help` fails honestly like Databricks — an invented article id returns a
real **HTTP 404** with no body — so a status check is reliable there. But the URL
*slug is cosmetic*: resolution is by numeric id alone, and
`115001915507-Totally-Wrong-Slug-Here` returns the genuine article with its
canonical title. So on this vendor a plausible-looking slug is no evidence at all,
and a stale slug is **not** a dead link to be "repaired" — Slack renames articles
under stable ids. Verify by rendered title, never by slug.

**One more thing that pass established:** from a cloud container,
`help.salesforce.com` was **not verifiable via `WebFetch`** — the real
`sf.security_networkaccess` and an invented id both returned HTTP 200 with the same
"Sorry to interrupt / CSS Error" shell, because WebFetch did not execute the SPA.

**That is environment-dependent, and the dld pass on 2026-08-20 established the other
half of it.** Run from the repo owner's local Windows machine, `WebFetch` renders
`help.salesforce.com` fully and returns **article bodies** for both `type=1` and
`type=5`, and reports a dead id honestly as "We looked high and low". All 68 URLs in
that pass were verified without opening a browser once. The exceptions that still need
one are `release-notes.*` ids (SPA shell only) and **`architect.salesforce.com`, which
returns HTTP 403 to WebFetch** at the host level.

So the generalisable rule is not "Salesforce needs a browser" but: **how a doc host
behaves depends on where you are fetching from as well as which host it is. Test it
from your own environment at the start of a pass** — the difference is the difference
between 68 browser round-trips and none. Full per-host table in the dld section of
`references/verified-docs.md`.

### 4. Dead citation URLs that return HTTP 200
`help.salesforce.com` is a single-page app and answers **every** article id — real
or invented — with 200 and an identical shell. `developer.salesforce.com/docs/*`
atlas guides do the same, answering any book id with the generic title
"Salesforce Developers". A search-result listing is not proof either.

The IAM deck reached 122/122 coverage with **15 of 41 URLs dead**: plausible ids
with invented suffixes (`security_login_flow_overview` for the real
`security_login_flow`) sitting beside genuine ones. Nothing looked wrong.

Render every URL and confirm the title matches. `"We looked high and low but
couldn't find that page"` is a 404 wearing a 200. Drop a URL you cannot confirm —
one verified link beats three hopeful ones. Then add confirmed URLs to
`references/verified-docs.md`.

### 4b. Salesforce moved a lot of Help articles from `sf.` to `platform.`
Found on 2026-08-17 while repairing eight admin questions. Of the nine distinct
`sf.` article ids those blocks cited, **eight are dead and one lives**
(`sf.security_networkaccess`). Some have a live `platform.` twin at the same id
(`platform.login_ip_ranges`, `platform.lightning_page_components_visibility`), some
were renamed outright (`sf.flow_concepts_scheduled_start` →
`platform.flow_concepts_trigger_schedule`), and some have no equivalent at all
(`sf.flow_builder_overview`). **Swapping the prefix is not a fix — it is another
guess.** `platform.flow_builder_overview` and `platform.workflow_outbound_messages`
are both dead too. Not every live article is `platform.` either:
`sf.adding_actions_using_ple`, `sf.customize_supportrules` and
`sf.security_controlling_access_using_hierarchies` all render today.

Checking is cheap and there is a working recipe. Open the URL in the in-app browser
pane, wait for the SPA, and read `document.title`: a real article gives its own title
("Restrict Login IP Addresses in Profiles | Salesforce Help"), a dead id gives the
generic `Salesforce Help | Article` plus "We looked high and low". One
`javascript_tool` call per URL also greps the rendered text for the term the citation
is supposed to support, which is failure pattern 11 in the same pass —
`platform.sharing_model_fields` renders fine but never says "Grant Access Using
Hierarchies", so it was the wrong page for the question citing it.

**The admin pass on 2026-08-19 put a rate on this: 24 of 36 legacy ids dead, two
thirds.** Every one was the `sf.<id>&type=5` form with no `language` parameter, which
is this repo's scrape signature — so that shape is a reliable smell. It also killed
the prefix-swap shortcut for good: of eight `platform.`/`sales.`/`xcloud.` guesses at
a known-dead `sf.` id, **one** hit. Search for the article *title* instead; the search
index only returns ids that exist.

One thing got faster, recorded in `references/verified-docs.md`: `WebFetch` does render
help.salesforce.com and *does* report "We looked high and low" honestly, so it works as
a parallel first pass. It sometimes returns only the SPA's nav tree instead of the
article, and it caches for 15 minutes, so a retry gives the same answer — fall back to
the browser rather than re-fetching.

**The other speed-up was withdrawn on 2026-08-22: the four-ids-per-call iframe recipe
reports live articles as DEAD.** The framed SPA never bootstraps the article, so every
id settles on the generic title over an identical 633-character "We looked high and low"
body — the 404 sentence. Three ids checked that way all came back dead; navigating to
one of them at top level returned a full 6,734-character article. **It fails toward
deleting good citations**, which is the direction you cannot afford, and the only tell
is that the bodies all have the same length. Use one top-level `navigate` per article
and poll for a real title *and* a body over ~1,500 chars. Two calls per URL, no batching.

### 4c. A citation that renders nowhere because the marker is mid-sentence
Distinct from a dead link, and invisible to every check that greps for `References:`.
The app splits on `/(^|\n)\s*References?\s*:?\s*\n?/i` (`src/lib/quiz.ts:9`), which
requires the marker at the start of a line. A generator that wrote
`...role, or permissions. References: https://help.salesforce.com/...` produces a
question that looks cited in the JSON and renders **no links at all** — the URL is just
prose the reader cannot click.

The admin deck had **47** of these against 36 that rendered, so more than half its
citation work was invisible. Some were corrupted further by line-wrapping mid-URL
(`https://help.salesforce.` + newline + `com/s/...`), which no amount of marker-fixing
would linkify.

`apply-findings.mjs` will not rescue these on its own: it reads existing references
with the same expression, so it cannot see them either, and a `confirmed` verdict
leaves the broken text sitting in the body. **Supply a rewritten `explanation` with the
stray marker stripped** — verdict `clarified` — and the applier emits a clean block and
drops the unreachable URLs with it.

**Zero survivors repo-wide as of 2026-08-20** — the last one, `46cb24ed` in dld, went
with that deck's pass. Measure with the command in Deck state, which counts this case
explicitly, and expect the next scraped import to reintroduce it.

### 4d. A live citation whose `#fragment` no longer exists

The quietest of the four, because every check in this repo passes it: the page renders,
the title is right, the content is still on the page — but the anchor the citation deep-
links to was renamed, so the reader lands at the top of a very long document and has to
hunt for the section the explanation is talking about.

Found on 2026-08-20 on the most-cited URL in the integration deck.
`architect.salesforce.com/.../integration-patterns.html` moved to a kebab-case anchor
scheme, orphaning **15 questions** across two fragments
(`#Remote_Process_Invocation___Fire_And_Forget` →
`#remote-process-invocation--fire-and-forget`, and the Request-and-Reply pair). A dead
fragment returns HTTP 200, the correct title, and no error of any kind.

**When a citation carries a `#fragment`, verify the fragment, not just the page.** In the
browser: `document.getElementById(...)` returns non-null, or `window.scrollY` actually
moved after navigating. Neither WebFetch nor a title check can see this.

### 5. Scrape damage in options and code
Freecram scrapes arrive corrupted in specific ways:
- Options that are the literal strings `"Option B"`, `"Option C"`, `"Option D"`.
- Empty-string options, so a four-option question presents three.
- OCR garbage: `"Test. fixsdSsarchReaulta [)"`, `"Teat.loadData"`.
- Mangled code: missing object names in SOQL, statements shown outside their loop,
  stems wrapped in stray double quotes, truncated fragments.
- A stem referring to "this step" from a **diagram lost in scraping** — the item
  is unanswerable as printed, no matter what the key says.

When repairing, prefer recovering the real option set from a sibling item asking
the same question in different syntax. If you author distractors instead, say so
in the note: "treat the distractors as authored, not original."

### 6. Non-existent API members cited as real
`Test.fixedSearchResults()` does not exist; the method is
`Test.setFixedSearchResults()`. An explanation claimed
`"Opportunities don't have a ContactId field"` — the Object Reference documents
`Opportunity.ContactId` as a standard read-only field. Look up every member name.

### 7. Test-context misconceptions
Recurring and always wrong: that `Test.startTest()` "ensures DML operations are
committed". **A test never commits DML.** Related inversion: the rule is that a
callout goes *inside* `Test.startTest`/`stopTest` while DML stays *outside* — not
"all callouts are made before any DML operations in a transaction".

### 8. Exam-dump sites cited as authority
One explanation cited ExamTopics as its source. Dumps are not sources. Where a
legacy exam key conflicts with current vendor guidance, keep the exam key if that
is what the exam tests, and note the modern recommendation alongside it — e.g.
User-Agent flow is the legacy answer for mobile while Salesforce now favours Web
Server flow with PKCE.

### 9. Stale platform facts
Content rots. Salesforce removed the outbound-message session id in **February
2026**, so "contains the session ID" describes a retired capability and must not
be taught as a reason to pick an answer — even though outbound messaging remained
the correct mechanism for that question. Retention windows, limits, and
feature-capability pairings are the highest-yield things to re-check.

**Three Setup features the admin deck still names by a retired label** (2026-08-19).
None changes an answer — the mechanism survived the rename — but an explanation that
teaches the old name sends a learner looking for a node that is not there:
*Critical Updates* is now **Release Updates**; the *Stage Setup Flow* is no longer
documented under that name, and its configuration now lives in opportunity stage and
lead status setup alongside Path; and Process Builder items still key correctly, since
the 31 Dec 2025 date was end of *support*, not removal. Say the current name in the
prose and leave the key alone.

**Two Apex facts every deck in this repo still teaches the old way**, both found on
sharing-visibility 2026-08-17 and both likely wrong in the Dev II, app-builder and
admin decks too:

- **`runAs` and FLS.** Using the runAs Method now says a runAs block enforces "the
  user's sharing rules and **object-level and field-level permissions**… regardless
  of the sharing mode of the test class". The legacy "runAs only enforces record
  sharing" is no longer documented anywhere. Two items here keyed on that legacy
  reading; both were left keyed (it is what the exam tests) and flagged as defective,
  because the option set now contains more than one true statement.
- **Apex's default access mode.** "In API version **66.0 and earlier**, Apex runs in
  system mode by default… In API version **67.0 and later**, Apex runs in **user
  mode** by default." Separately, an `@AuraEnabled` class that declares no sharing
  keyword has long used an implicit `with sharing`. So a flat "Apex runs in system
  mode, therefore you must enforce visibility yourself" is version-dependent.

### 9a. An invented *absence* — the mirror of an invented limit
Pattern 2 covers explanations that fabricate a limit. The sharing-visibility pass
found the inverse: an explanation asserting a capability **does not exist** when the
vendor's own comparison table says it does. The Enterprise Territory Management item
claimed "you cannot create a public group with Territory or share a report/dashboard
folder with a territory"; Salesforce's Original-TM-vs-ETM table marks both **Yes for
both generations**, which turned a choose-three into five true options.

A fabricated negative is harder to notice than a fabricated number, because it reads
as the explanation being appropriately strict. Check the denials, not only the claims.

**A second instance, found 2026-08-21 in the same deck, and this one is subtler because
the denial is half true.** Two questions dismiss their distractors with "the isShareable
and isAccessible keywords are not valid Apex constructs". `isShareable` is indeed not a
member of Apex's `Schema.DescribeSObjectResult` — but **`isAccessible()` is**, documented
as returning "true if the current user can see this object". The distractor still fails,
for a better reason: it is a describe *method* reporting object-level access, not a
keyword, and it says nothing about individual record visibility. Both explanations were
rewritten to say that; neither key moved.

The lesson is about the shape of the fix, not the fact. When an explanation dismisses
two distractors in one breath, **check them separately** — a sentence that is right
about one and wrong about the other reads as confidently as one that is right about
both, and the reader has no way to tell which half to trust.

### 10. Defective items that no key can fix
Some questions are broken, not wrong: a "choose 2" whose second correct option is
absent; an item where the key is right but a *distractor is also true*; a printed
test snippet that queries `AccountHistory` directly, so no change inside the
method under test would make it pass; a recursion-guard snippet that declares a
static flag but never checks it. Recording "this item is defective and here is
why" is a legitimate outcome and more useful than a confident guess. Flag it to
me in the report.

### 11. A live citation that doesn't support its claim
Distinct from a dead URL and harder to catch, because every automated check
passes: the link renders, it's an official vendor page, and it's on the right
topic. It just doesn't contain the fact.

IAM `#23` cited "SMS Identity Verification" for a claim about how Identity
Verification Credits are consumed. The article renders fine and is topically
adjacent — but **the word "credit" does not appear on it once**. The article that
settles it is "Identity Verification Credits Add-On License Considerations"
(25,000 SMS/month, 300,000 credits/year).

So URL verification has two steps, not one: confirm the page renders *and*
confirm the specific assertion is on it. Grep the rendered text for the key term
before citing — if the term is absent, it is the wrong page.

### 12. Later passes overturning earlier notes
Because `stampCorrection` stores **one record per question**, correcting a
question again *overwrites* the earlier note. This has already caused three
supersessions where a round-2 conclusion was reversed in round 6–8 on deeper
reading. Read the existing `corrected` note first and fold anything still worth
keeping into the new one. Do not re-litigate a settled question without new
evidence — that is churn.

---

### 13. A pass that confirms everything and corrects nothing
The strongest single red flag, and it is now quantified in this repo.

The IAM deck's round-1 pass (2026-08-09) recorded **115 confirmed, 7 reasoning, and
0 corrected** across 122 questions, reaching 122/122 coverage. Round 2 re-checked the
same deck against rendered documentation and found **3 wrong answers and 7 imprecise
explanations — all ten of them in questions round 1 had marked `confirmed`.**

So a verdict distribution with no corrections is not evidence of a clean deck; it is
evidence of a pass that attached citations without letting the documentation decide.
A genuine pass on scraped content finds *something*. When you inherit a fully cited
deck whose findings show zero corrections, sample it before trusting it.

The same pass also produced the dead-URL problem: 15 of its 41 URLs did not render.
Citing and verifying are different activities, and only one of them was done.

**A filing hazard that hid this for a while:** the round-1 findings lived in a file
named `findings-integration-architect.json`, but its `deck` field pointed at the IAM
deck and **all 122 of its findings were IAM ids**. The file was the IAM pass under the
wrong name. Trust the `deck` field and the ids, never the filename.

**The integration deck was then checked against this suspicion and cleared it** — see
its row above. Its findings file did not survive, but a 2026-08-10 spot-check found the
citation base sound and the content current. The lesson to carry is therefore narrower
than "distrust any deck without a findings file": distrust a *verdict distribution with
no corrections*. Integration moved 15 keys; IAM round 1 moved none. That difference,
not the missing file, was the real signal.

## Invariants

- **Never regenerate or hand-edit question `id`s** on a published deck. Ids hash
  `question + optionA..E + correct + _cat`, are written once, then frozen.
  In-app comments bind to the id, so regenerating orphans them. `explanation` is
  deliberately outside the hash, so rewriting prose is always safe.
- **Address questions by `id`, never by position.** Decks get deduped and reordered.
- **A changed key must ship a rewritten explanation.** A new key above prose still
  arguing the old one is worse than the original error, because it looks
  authoritative. `apply-findings.mjs` enforces this.
- **A confirmed answer still gets a citation.** "Nothing to change here" is not a
  reason to leave a question uncited.
- **Never resolve ambiguity by picking whatever the explanation already agreed
  with.** Explanation and key were generated together — agreement between them is
  not evidence. Go to the documentation.
- Explanations use `\n` for paragraph breaks and a trailing `References:` line,
  one URL per line after it. Write findings `explanation` as prose only —
  `apply-findings.mjs` appends the references block and merges duplicates.
- Adding a deck needs no code: drop JSON in `public/decks/`, add a manifest entry.
- Leave deck changes uncommitted unless I ask otherwise.

## Learner-facing text — settled 2026-09-28

Everything a learner reads — explanations, correction-notice `note`s, study guides —
is written for someone studying in the app, not for whoever maintains the deck. The
repo owner asked for this after finding notices like "Absorbed the reasoning from the
near-duplicate 472fcdb7" and guides full of question ids.

- **Never name a question by its id, or by "Q50"/"#15".** The app shows neither, so
  the reader cannot look it up. Say "another question in this deck on X", or leave it
  out. `verify-guide.mjs` fails a guide that contains an id.
- **No maintenance history in learner text**: no "the dump keyed", "scraped", "this
  pass", pass dates, "the repo owner", "flagged for the user", script names, or notes
  on how a doc host behaves. The notice already shows the date and the `from → to`;
  the note says *why*, from the documentation. Maintenance history belongs here, in
  `CLAUDE.md`, or in git.
- **Say "practice sources" for exam dumps** when a disagreement is worth mentioning
  at all.

The 2026-09-28 cleanup rewrote 114 correction notes (and cleared `5e449a1e`'s, which said
nothing once its duplicate reference went) and 8 explanations to this rule
(notes as a text-level swap that left every other byte of the deck alone;
explanations as `clarified` findings through `apply-findings.mjs`), and stripped about
2,000 question ids, every NotebookLM section, and the maintainer paragraphs from all
fourteen guides. **Many older paragraphs in this file cite ids and describe passes —
that is correct here and wrong anywhere a learner reads.**

## Environment

Windows. Both PowerShell and Git Bash are available; this repo's tooling is Node
ESM (`.mjs`) and runs the same in either.

Prefix Python dumps with `PYTHONIOENCODING=utf-8` — deck text contains em dashes
and arrows that crash the default console codec with a `charmap` error. That is a
console limitation, not corrupt data; confirm by counting `U+FFFD` in the file,
which should be zero.

**The GitHub repo was deleted and recreated on 2026-09-28** (same name, same Pages URL) to drop a stale contributor from the sidebar. All commits survived; pull requests numbered before that date no longer exist, and numbering restarted at #1. Commit hashes in this file still resolve.

`gh` CLI **is installed** (`C:/Program Files/GitHub CLI/gh`) and authenticated as
`elzepe99` from the keyring, with `repo`, `workflow`, `read:org` and `gist` scopes —
enough to push a branch and open a PR without further setup. This file claimed the
opposite until 2026-08-17; check `gh auth status` rather than trusting either
statement. Never paste tokens into chat.
