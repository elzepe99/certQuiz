/**
 * Regression tests for src/lib/storage.ts — carrying saved progress across a
 * deck change. Run it after touching loadProgress:
 *
 *   npm run test:progress
 *
 * The bug this guards: progress is indexed by DISPLAY position, but a deck
 * change (an import, a dedupe) is detected in DECK order. The remap used to
 * apply the deck-order map straight to display-indexed answers, and reset a
 * shuffled order to identity whenever the deck length changed — so after
 * "Restart deck" (which shuffles) plus any deck update, every answer was
 * re-attached to a different question and the score screen graded nonsense.
 */
import { check, loadTs, tally } from './lib/harness.mjs';

const store = new Map();
globalThis.window = {
  localStorage: {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  },
};

const { loadOrderedProgress, saveProgress, emptyProgressForQuestions } = await loadTs(
  'src/lib/storage.ts',
);
const { isCorrect } = await loadTs('src/lib/quiz.ts');

const mk = (id, correct = 'A') => ({
  id,
  question: `Q ${id}`,
  optionA: 'a',
  optionB: 'b',
  optionC: 'c',
  correct,
});

/** Per-question verdicts keyed by id — what a learner actually sees. */
function verdicts(deckId, questions) {
  const { progress: p, questions: qs } = loadOrderedProgress(deckId, questions);
  const out = {};
  qs.forEach((q, i) => {
    if (p.submitted[i]) out[q.id] = isCorrect(p.answers[i], q.correct) ? 'right' : 'wrong';
  });
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
}

/** Save progress for `deck` shown in `order`, answering per `ans` (id -> letter). */
function seed(deckId, deck, order, ans, extra = {}) {
  const p = emptyProgressForQuestions(deck);
  p.questionOrder = order;
  order.forEach((orig, d) => {
    const q = deck[orig];
    if (ans[q.id]) {
      p.answers[d] = ans[q.id];
      p.submitted[d] = true;
      p.timeOnQ[d] = 10 + orig;
    }
  });
  Object.assign(p, extra);
  saveProgress(deckId, p);
}

const v1 = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => mk(id));
const answers = { a: 'A', b: 'B', c: 'A', d: 'C', e: 'A' }; // a,c,e right; b,d wrong
const expected = { a: 'right', b: 'wrong', c: 'right', d: 'wrong', e: 'right' };

// Unchanged deck, shuffled order: the fast path.
seed('t1', v1, [3, 0, 5, 1, 4, 2], answers);
check('unchanged deck keeps every verdict', verdicts('t1', v1), expected);

// Shuffled order + a question removed (a dedupe).
seed('t2', v1, [3, 0, 5, 1, 4, 2], answers);
const removed = v1.filter((q) => q.id !== 'f');
check('removal keeps every verdict', verdicts('t2', removed), expected);

// Shuffled order + a question added (an import).
seed('t3', v1, [3, 0, 5, 1, 4, 2], answers);
const added = [...v1.slice(0, 2), mk('new'), ...v1.slice(2)];
check('addition keeps every verdict', verdicts('t3', added), expected);
{
  const { progress: p, questions: qs } = loadOrderedProgress('t3', added);
  check('surviving questions keep their display order', qs.slice(0, 6).map((q) => q.id), [
    'd', 'a', 'f', 'b', 'e', 'c',
  ]);
  check('the new question is appended at the end', qs[6].id, 'new');
  check('nothing is submitted on the new question', !!p.submitted[6], false);
  check('time follows its question', p.timeOnQ[1], 10 + 0);
}

// Shuffled order + an answered question removed: the rest keep their verdicts.
seed('t4', v1, [3, 0, 5, 1, 4, 2], answers, { currentIdx: 4, flagged: [4], skipped: [2] });
const noB = v1.filter((q) => q.id !== 'b');
{
  const exp = { ...expected };
  delete exp.b;
  check('removing an answered question drops only its verdict', verdicts('t4', noB), exp);
  const { progress: p, questions: qs } = loadOrderedProgress('t4', noB);
  check('current question follows its id', qs[p.currentIdx].id, 'e');
  check('flags follow their id', p.flagged.map((i) => qs[i].id), ['e']);
  check('skips follow their id', p.skipped.map((i) => qs[i].id), ['f']);
}

// Shuffled order + questions appended at the END of the deck: every stored
// signature still matches a prefix, which used to take the unchanged-deck path.
seed('t6', v1, [3, 0, 5, 1, 4, 2], answers);
check('appending at the end keeps every verdict', verdicts('t6', [...v1, mk('z')]), expected);

// Identity order + change: still fine (the case that always worked).
seed('t5', v1, [0, 1, 2, 3, 4, 5], answers);
check('identity order survives an import', verdicts('t5', added), expected);

const { pass, fail } = tally();
console.log(`
${pass} passed, ${fail} failed
`);
process.exit(fail ? 1 : 0);
