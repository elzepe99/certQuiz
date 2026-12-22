/**
 * Regression tests for src/state/quizStore.ts — what counts as a submittable
 * answer, and where sequential movement stops.
 *
 *   npm run test:quiz
 *
 * The bug this guards: the Submit button waited for enough options on a
 * "choose 2", but Enter went straight to the store, which locked in a half
 * answer as wrong. The store itself has to refuse.
 */
import { check, loadTs, tally } from './lib/harness.mjs';

const saved = new Map();
globalThis.window = {
  localStorage: {
    getItem: (k) => saved.get(k) ?? null,
    setItem: (k, v) => saved.set(k, String(v)),
    removeItem: (k) => saved.delete(k),
  },
};

const { useQuiz } = await loadTs('src/state/quizStore.ts');
const s = () => useQuiz.getState();
const q = (id, correct) => ({
  id, question: `Q ${id}`, optionA: 'a', optionB: 'b', optionC: 'c', correct, explanation: '', _cat: 'T',
});

s().loadDeck({ id: 'd' }, [q('one', 'A'), q('two', 'A,C'), q('three', 'B'), q('four', 'B')]);

s().submit();
check('nothing picked is not submitted', !!s().progress.submitted[0], false);
s().selectOption('B');
s().submit();
check('a single answer submits', s().progress.submitted[0], true);

s().next();
s().toggleMultiSelect('A');
s().submit();
check('one of two is not submitted', !!s().progress.submitted[1], false);
s().toggleMultiSelect('B');
s().toggleMultiSelect('C');
s().submit();
check('three of two is not submitted', !!s().progress.submitted[1], false);
s().toggleMultiSelect('B');
s().submit();
check('two of two submits', s().progress.submitted[1], true);
check('and is graded correct', s().status(1), 'correct');

// Sets of two: questions 0-1 and 2-3.
s().setSetSize(2);
s().next();
check('next stops at the end of the set', s().progress.currentIdx, 1);
s().goTo(2);
s().prev();
check('prev stops at the start of the set', s().progress.currentIdx, 2);
s().next();
s().prev();
check('prev moves inside the set', s().progress.currentIdx, 2);

const { pass, fail } = tally();
console.log(`\n${pass} passed, ${fail} failed\n`);
process.exit(fail ? 1 : 0);
