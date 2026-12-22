import type { DeckProgress, Question } from '@/types';
import { applyQuestionOrder, DEFAULT_SET_SIZE } from '@/lib/sets';
import { writeJson } from '@/lib/localJson';

export const PROGRESS_KEY = (deckId: string) => `quiz:progress:${deckId}`;

/**
 * A stored `setSize` from an older blob may be missing entirely, or garbage.
 * Both load branches spread `...parsed`, so without this a bad value would ride
 * straight through into the boundary math.
 */
function coerceSetSize(value: unknown): number {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return DEFAULT_SET_SIZE;
  return Math.floor(n);
}

function buildQuestionOrder(total: number): number[] {
  return Array.from({ length: total }, (_, i) => i);
}

// Unit-separator joiner — must match the separator used in buildQuestionSignatures
// so the single-question helpers below produce identical signatures.
const SIG_SEP = String.fromCharCode(31);

/**
 * Deterministic *content* fingerprint for a single question. Superseded by the
 * question's `id` as the durable key (see questionKey) — retained because it is
 * how keys were derived before ids existed, and is still needed to migrate
 * progress saved under the old scheme.
 */
export function questionSignature(q: Question): string {
  return [
    q.question,
    q.optionA,
    q.optionB,
    q.optionC,
    q.optionD ?? '',
    q.optionE ?? '',
    q.correct,
    q._cat ?? '',
  ].join(SIG_SEP);
}

/**
 * Compact, URL/DB-friendly hash (FNV-1a, 32-bit, hex) of a question signature.
 * Every question's `id` was seeded with this value.
 */
export function hashSignature(sig: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < sig.length; i++) {
    h ^= sig.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

/**
 * The durable key for a question: its assigned `id` when present, otherwise a
 * hash of its current content. Saved progress keys off it, and comments store
 * it as `question_hash`.
 *
 * Every question's id was seeded with exactly that content hash, so the two
 * branches agree for un-edited questions — which is what lets ids be adopted
 * without migrating a single stored comment. Once a question is edited, only
 * the id branch stays stable, which is the whole point.
 */
export function questionKey(q: Question): string {
  return q.id ?? hashSignature(questionSignature(q));
}

/**
 * Persisted identity for each question, in deck order. Keyed on `id` so that
 * correcting a question's answer no longer scrambles which questions you have
 * already worked through.
 */
function buildQuestionSignatures(questions: Question[]): string[] {
  return questions.map(questionKey);
}

function remapIndexRecord<T>(
  input: Record<number, T> | undefined,
  indexMap: Map<number, number>,
): Record<number, T> {
  if (!input) return {};
  const out: Record<number, T> = {};
  for (const [k, v] of Object.entries(input)) {
    const oldIdx = Number(k);
    if (!Number.isInteger(oldIdx)) continue;
    const nextIdx = indexMap.get(oldIdx);
    if (nextIdx !== undefined) out[nextIdx] = v;
  }
  return out;
}

function remapIndexArray(input: number[] | undefined, indexMap: Map<number, number>): number[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<number>();
  const out: number[] = [];
  for (const oldIdx of input) {
    const nextIdx = indexMap.get(oldIdx);
    if (nextIdx === undefined || seen.has(nextIdx)) continue;
    seen.add(nextIdx);
    out.push(nextIdx);
  }
  return out;
}

function remapTimeOnQ(
  input: number[] | undefined,
  total: number,
  indexMap: Map<number, number>,
): number[] {
  const out = Array(total).fill(0);
  if (!Array.isArray(input)) return out;
  for (let oldIdx = 0; oldIdx < input.length; oldIdx++) {
    const nextIdx = indexMap.get(oldIdx);
    if (nextIdx === undefined) continue;
    out[nextIdx] = Number.isFinite(input[oldIdx]) ? Number(input[oldIdx]) : 0;
  }
  return out;
}

/**
 * Carry the display order across a deck change, and say where each old display
 * position landed.
 *
 * Two index spaces meet here and must not be confused: `indexMap` is in *deck*
 * order (old deck position -> new deck position), while everything the learner
 * did — answers, submissions, time, flags — is keyed by *display* position. So
 * an old display slot `d` is followed through its deck question,
 * `oldOrder[d]`, to that question's new deck position, and then to wherever it
 * sits in the new display order.
 *
 * Surviving questions keep their relative display order; questions new to the
 * deck are appended after them, so an import never reshuffles a set the
 * learner is half-way through.
 */
function remapDisplayOrder(
  storedOrder: number[] | undefined,
  oldTotal: number,
  total: number,
  indexMap: Map<number, number>,
): { order: number[]; displayMap: Map<number, number> } {
  const oldOrder =
    Array.isArray(storedOrder) &&
    storedOrder.length === oldTotal &&
    new Set(storedOrder).size === oldTotal &&
    storedOrder.every((i) => Number.isInteger(i) && i >= 0 && i < oldTotal)
      ? storedOrder
      : buildQuestionOrder(oldTotal);

  const order: number[] = [];
  const displayMap = new Map<number, number>();
  const placed = new Set<number>();
  oldOrder.forEach((oldDeckIdx, oldDisplay) => {
    const nextDeckIdx = indexMap.get(oldDeckIdx);
    if (nextDeckIdx === undefined || placed.has(nextDeckIdx)) return;
    placed.add(nextDeckIdx);
    displayMap.set(oldDisplay, order.length);
    order.push(nextDeckIdx);
  });
  for (let i = 0; i < total; i++) {
    if (!placed.has(i)) order.push(i);
  }
  return { order, displayMap };
}

/**
 * Bring signatures persisted under the pre-`id` scheme into the current key
 * space. Those were raw content strings joined by SIG_SEP; hashing one yields
 * exactly the id that question was seeded with, so old progress keeps matching.
 */
function normalizeStoredSignatures(sigs: string[]): string[] {
  return sigs.map((sig) => (sig.includes(SIG_SEP) ? hashSignature(sig) : sig));
}

function buildIndexMap(oldSigs: string[], nextSigs: string[]): Map<number, number> {
  const slots = new Map<string, number[]>();
  for (let i = 0; i < nextSigs.length; i++) {
    const sig = nextSigs[i];
    const arr = slots.get(sig) ?? [];
    arr.push(i);
    slots.set(sig, arr);
  }
  const map = new Map<number, number>();
  for (let oldIdx = 0; oldIdx < oldSigs.length; oldIdx++) {
    const sig = oldSigs[oldIdx];
    const arr = slots.get(sig);
    if (!arr || arr.length === 0) continue;
    const nextIdx = arr.shift();
    if (nextIdx !== undefined) map.set(oldIdx, nextIdx);
  }
  return map;
}

export function emptyProgress(total: number, questionSignatures?: string[]): DeckProgress {
  return {
    answers: {},
    submitted: {},
    flagged: [],
    skipped: [],
    notes: {},
    currentIdx: 0,
    sessionStartTime: Date.now(),
    accumulatedSessionSeconds: 0,
    timeOnQ: Array(total).fill(0),
    questionOrder: buildQuestionOrder(total),
    questionSignatures: questionSignatures ?? [],
    setSize: DEFAULT_SET_SIZE,
  };
}

export function emptyProgressForQuestions(questions: Question[]): DeckProgress {
  return emptyProgress(questions.length, buildQuestionSignatures(questions));
}

export function loadProgress(deckId: string, questions: Question[]): DeckProgress {
  const total = questions.length;
  const signatures = buildQuestionSignatures(questions);
  if (typeof window === 'undefined') return emptyProgress(total, signatures);
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY(deckId));
    if (!raw) return emptyProgress(total, signatures);
    const parsed = JSON.parse(raw) as Partial<DeckProgress>;
    const base = emptyProgress(total, signatures);
    const storedSigs = Array.isArray(parsed.questionSignatures) ? parsed.questionSignatures : null;
    if (!storedSigs || storedSigs.length === 0) return base;
    const parsedSigs = normalizeStoredSignatures(storedSigs);

    // Length first: a deck that only grew at the end matches every stored
    // signature, and would otherwise take this branch and lose its order.
    const sameSignatures =
      parsedSigs.length === total && parsedSigs.every((sig, i) => sig === signatures[i]);
    if (sameSignatures) {
      return {
        ...base,
        ...parsed,
        accumulatedSessionSeconds: typeof parsed.accumulatedSessionSeconds === 'number' ? parsed.accumulatedSessionSeconds : 0,
        timeOnQ:
          Array.isArray(parsed.timeOnQ) && parsed.timeOnQ.length === total
            ? parsed.timeOnQ
            : base.timeOnQ,
        flagged: Array.isArray(parsed.flagged) ? parsed.flagged : [],
        skipped: Array.isArray(parsed.skipped) ? parsed.skipped : [],
        notes: parsed.notes ?? {},
        answers: parsed.answers ?? {},
        submitted: parsed.submitted ?? {},
        questionOrder:
          Array.isArray(parsed.questionOrder) && parsed.questionOrder.length === total
            ? parsed.questionOrder
            : base.questionOrder,
        questionSignatures: signatures,
        setSize: coerceSetSize(parsed.setSize),
      };
    }

    const indexMap = buildIndexMap(parsedSigs, signatures);
    const { order: questionOrder, displayMap } = remapDisplayOrder(
      parsed.questionOrder,
      parsedSigs.length,
      total,
      indexMap,
    );
    const answers = remapIndexRecord(parsed.answers, displayMap);
    const submitted = remapIndexRecord(parsed.submitted, displayMap);
    const notes = remapIndexRecord(parsed.notes, displayMap);
    const flagged = remapIndexArray(parsed.flagged, displayMap);
    const skipped = remapIndexArray(parsed.skipped, displayMap);
    const timeOnQ = remapTimeOnQ(parsed.timeOnQ, total, displayMap);
    const oldCurrent = Number(parsed.currentIdx) || 0;
    const currentIdx = displayMap.get(oldCurrent) ?? Math.min(Math.max(oldCurrent, 0), Math.max(0, total - 1));

    return {
      ...base,
      ...parsed,
      currentIdx,
      accumulatedSessionSeconds: typeof parsed.accumulatedSessionSeconds === 'number' ? parsed.accumulatedSessionSeconds : 0,
      answers,
      submitted,
      notes,
      flagged,
      skipped,
      timeOnQ,
      questionOrder,
      questionSignatures: signatures,
      setSize: coerceSetSize(parsed.setSize),
    };
  } catch {
    return emptyProgress(total, signatures);
  }
}

/**
 * Saved progress together with the deck in *display* order.
 *
 * Progress is indexed by display position, so a freshly fetched deck has to be
 * put into that order before the two can be read against each other. Every
 * screen that reads progress outside the quiz store goes through here.
 */
export function loadOrderedProgress(
  deckId: string,
  questions: Question[],
): { progress: DeckProgress; questions: Question[] } {
  const progress = loadProgress(deckId, questions);
  return { progress, questions: applyQuestionOrder(questions, progress.questionOrder) };
}

export function saveProgress(deckId: string, p: DeckProgress) {
  // A failed write (quota, private mode) is dropped.
  writeJson(PROGRESS_KEY(deckId), p);
}

/** Whether anything is saved for a deck, without fetching the deck to find out. */
export function hasSavedProgress(deckId: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(PROGRESS_KEY(deckId)) !== null;
  } catch {
    return false;
  }
}

export function clearProgress(deckId: string) {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(PROGRESS_KEY(deckId));
}
