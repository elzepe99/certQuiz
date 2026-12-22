import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { RotateCcw, ArrowRight, Eraser, LayoutGrid, X, Zap } from 'lucide-react';
import { TopBar } from '@/components/TopBar';
import { StatusScreen } from '@/components/StatusScreen';
import { QuestionMap } from '@/components/QuestionMap';
import { TopicsList } from '@/components/TopicsList';
import { OptionList } from '@/components/OptionList';
import { ExplanationBlock } from '@/components/ExplanationBlock';
import { RichText } from '@/components/RichText';
import { QuestionDiagram } from '@/components/QuestionDiagram';
import { ActionBar } from '@/components/ActionBar';
import { SessionTimer } from '@/components/SessionTimer';
import { PerformanceCard } from '@/components/PerformanceCard';
import { RightPanel, type RightPaneId } from '@/components/RightPanel';
import { RushDock, RushEffects } from '@/components/rush/RushGame';
import { useDeck, useManifest } from '@/lib/decks';
import { useQuiz, useSetInfo } from '@/state/quizStore';
import { isMultiCorrectPrompt } from '@/lib/quiz';
import { SET_SIZE_OPTIONS } from '@/lib/sets';
import { useShortcuts } from '@/lib/shortcuts';

export function QuizView() {
  const { deckId } = useParams<{ deckId: string }>();
  const navigate = useNavigate();
  const manifest = useManifest();
  const deckLoad = useDeck(deckId);
  const [searchParams] = useSearchParams();

  const loadDeck = useQuiz((s) => s.loadDeck);
  const idx = useQuiz((s) => s.progress.currentIdx);
  const questions = useQuiz((s) => s.questions);
  const restart = useQuiz((s) => s.restart);
  const restartSet = useQuiz((s) => s.restartSet);
  const jumpToNextUnseen = useQuiz((s) => s.jumpToNextUnseen);
  const goToSet = useQuiz((s) => s.goToSet);
  const setSetSize = useQuiz((s) => s.setSetSize);
  const setSize = useQuiz((s) => s.progress.setSize);
  const submitted = useQuiz((s) => s.progress.submitted);
  const total = questions.length;
  const { setIdx, count, start, end, size } = useSetInfo();

  const [paneTab, setPaneTab] = useState<RightPaneId>('comments');

  // On a phone the left sidebar opens over the question. Picking a question
  // closes it, since that is what it was opened for.
  const [navOpen, setNavOpen] = useState(false);
  useEffect(() => setNavOpen(false), [idx, deckId]);

  useEffect(() => {
    if (deckLoad.status === 'ready') {
      loadDeck(deckLoad.deck, deckLoad.questions);
    }
  }, [deckLoad, loadDeck]);

  // "Start set 3 →" arrives as /deck/:id?set=2. Consume it once the deck is in
  // the store, then strip it so a refresh doesn't fling the reader back to the
  // top of the set they have since moved on from.
  useEffect(() => {
    if (deckLoad.status !== 'ready' || !deckId) return;
    const raw = searchParams.get('set');
    if (raw === null) return;
    const n = Number(raw);
    if (Number.isInteger(n) && n >= 0) goToSet(n);
    // Not `setSearchParams({})`: react-router turns an empty param set into a
    // bare "?", which resolves relative and drops the reader on the deck picker.
    navigate(`/deck/${deckId}`, { replace: true });
  }, [deckLoad.status, deckId, searchParams, navigate, goToSet]);

  // The set number rides in the query string so the results screen still knows
  // which set was just finished after a reload.
  const handleFinish = () => {
    if (deckId) navigate(`/deck/${deckId}/complete?set=${setIdx}`);
  };

  useShortcuts({ onFinish: handleFinish });

  const q = questions[idx];
  const isMulti = useMemo(
    () => (q ? isMultiCorrectPrompt(q.question, q.correct) : false),
    [q],
  );
  const answeredCount = Object.keys(submitted).length;

  // Progress is reported for the set being worked, with the deck-wide figure
  // kept underneath — the set is the sitting, the deck is the campaign.
  let setAnswered = 0;
  for (let i = start; i < end; i++) {
    if (submitted[i]) setAnswered++;
  }
  const setPct = size > 0 ? Math.round((setAnswered / size) * 100) : 0;

  if (deckLoad.status === 'loading') {
    return (
      <StatusScreen>Loading deck…</StatusScreen>
    );
  }

  if (deckLoad.status === 'not-found') {
    return (
      <StatusScreen>
        Deck not found.{' '}
        <Link to="/" className="ml-2 underline" style={{ color: 'var(--accent)' }}>
          Back to decks
        </Link>
      </StatusScreen>
    );
  }

  if (deckLoad.status === 'error') {
    return (
      <StatusScreen tone="danger">Failed to load deck: {deckLoad.message}</StatusScreen>
    );
  }

  if (!q) {
    return null;
  }

  const decks = manifest.status === 'ready' ? manifest.decks : undefined;

  return (
    <div className="flex h-screen flex-col" style={{ background: 'var(--bg-canvas)' }}>
      <TopBar currentDeck={deckLoad.deck} decks={decks} />

      <div className="grid h-[calc(100vh-60px)] grid-cols-1 md:grid-cols-[300px_1fr] xl:grid-cols-[300px_1fr_340px]">
        {/* Left sidebar */}
        <aside
          id="deck-nav"
          className={`overflow-y-auto border-r p-5 md:static md:z-auto md:block ${
            navOpen ? 'fixed inset-x-0 bottom-0 top-[60px] z-50' : 'hidden'
          }`}
          style={{
            background: 'var(--bg-panel)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <button
            type="button"
            onClick={() => setNavOpen(false)}
            className="mb-3 flex w-full items-center justify-between rounded-[8px] border px-3 py-2.5 text-[13px] md:hidden"
            style={{ borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
          >
            Back to question
            <X size={14} />
          </button>
          {/* Deck progress card */}
          <div
            className="rounded-[12px] border p-3.5"
            style={{
              background:
                'linear-gradient(180deg, var(--bg-panel-hi), var(--bg-panel))',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div
              className="text-[14px] font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              {deckLoad.deck.shortName}
            </div>
            <div
              className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em]"
              style={{ color: 'var(--text-faint)' }}
            >
              {count > 1 ? `Set ${setIdx + 1} of ${count} · ${size} questions` : `${total} questions`}
            </div>
            <div className="mt-3 flex items-baseline justify-between font-mono text-[10.5px]">
              <span style={{ color: 'var(--text-secondary)' }}>
                {count > 1 ? 'Set progress' : 'Session progress'}
              </span>
              <span
                className="font-semibold tabular-nums"
                style={{ color: 'var(--accent)' }}
              >
                {setPct}%
              </span>
            </div>
            <div
              className="mt-1.5 h-1 overflow-hidden rounded-full"
              style={{ background: 'var(--border-subtle)' }}
            >
              <div
                className="h-full rounded-full transition-[width] duration-300"
                style={{ width: `${setPct}%`, background: 'var(--accent)' }}
              />
            </div>
            {count > 1 ? (
              <div
                className="mt-2 font-mono text-[10px] tabular-nums"
                style={{ color: 'var(--text-faint)' }}
              >
                Deck · {answeredCount} / {total} answered
              </div>
            ) : null}
          </div>

          {/* Question map */}
          <section className="mt-6">
            <h4 className="mb-2.5 flex items-center justify-between font-mono text-[10px] font-medium uppercase tracking-[0.16em]">
              <span style={{ color: 'var(--text-faint)' }}>Questions</span>
              <span style={{ color: 'var(--text-secondary)' }}>
                {count > 1 ? `${setAnswered} / ${size}` : `${answeredCount} / ${total}`}
              </span>
            </h4>
            <QuestionMap />
          </section>

          {/* Topics */}
          <section className="mt-6">
            <h4
              className="mb-2 font-mono text-[10px] font-medium uppercase tracking-[0.16em]"
              style={{ color: 'var(--text-faint)' }}
            >
              Topics
            </h4>
            <TopicsList />
          </section>

          {/* Footer actions */}
          <section
            className="mt-5 flex flex-col gap-1 border-t pt-4"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div
              className="mb-1 font-mono text-[10px] font-medium uppercase tracking-[0.16em]"
              style={{ color: 'var(--text-faint)' }}
            >
              Questions per set
            </div>
            <div className="mb-2 flex gap-1">
              {SET_SIZE_OPTIONS.map((opt) => {
                const active = setSize === opt;
                return (
                  <button
                    key={opt}
                    onClick={() => setSetSize(opt)}
                    title={
                      opt === 0
                        ? 'One set — the whole deck, as it was before'
                        : `Split into balanced sets of at most ${opt}`
                    }
                    className="flex-1 rounded-[6px] border py-1 font-mono text-[11px] tabular-nums transition-colors"
                    style={
                      active
                        ? {
                            background: 'var(--accent-bg)',
                            borderColor: 'var(--accent-border)',
                            color: 'var(--accent)',
                          }
                        : {
                            background: 'transparent',
                            borderColor: 'var(--border-default)',
                            color: 'var(--text-secondary)',
                          }
                    }
                  >
                    {opt === 0 ? 'All' : opt}
                  </button>
                );
              })}
            </div>
            {count > 1 ? (
              <SidebarAction
                icon={<Eraser size={13} />}
                label={`Restart set ${setIdx + 1}`}
                onClick={() => {
                  if (window.confirm(`Clear your answers for set ${setIdx + 1}?`)) {
                    restartSet();
                  }
                }}
              />
            ) : null}
            <SidebarAction
              icon={<RotateCcw size={13} />}
              label="Restart deck"
              onClick={() => {
                if (window.confirm('Reset all progress for this deck?')) {
                  restart();
                }
              }}
            />
            <SidebarAction
              icon={<ArrowRight size={13} />}
              label="Jump to next unseen"
              onClick={jumpToNextUnseen}
            />
            <SidebarAction
              icon={<Zap size={13} />}
              label={count > 1 ? `Blitz set ${setIdx + 1}` : 'Blitz this deck'}
              onClick={() => navigate(`/deck/${deckLoad.deck.id}/blitz?source=set`)}
            />
          </section>
        </aside>

        {/* Main content */}
        <main className="relative overflow-y-auto px-6 py-7 sm:px-10">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at 60% -10%, rgba(122, 184, 255, 0.04), transparent 60%)',
            }}
          />
          {/* data-rush-zone: what the Jackpot Rush streak lights may warp. */}
          <div className="relative" data-rush-zone>
            <button
              type="button"
              onClick={() => setNavOpen(true)}
              aria-expanded={navOpen}
              aria-controls="deck-nav"
              className="mb-4 flex items-center gap-2 rounded-[8px] border px-3 py-2.5 text-[13px] font-medium md:hidden"
              style={{
                background: 'var(--bg-panel)',
                borderColor: 'var(--border-default)',
                color: 'var(--text-primary)',
              }}
            >
              <LayoutGrid size={14} />
              Questions and sets
            </button>
            <Breadcrumbs
              deckName={deckLoad.deck.shortName}
              cat={q._cat || 'General'}
              idx={idx}
              total={total}
              setLabel={count > 1 ? `Set ${setIdx + 1} of ${count}` : undefined}
            />

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Chip accent>{q._cat || 'General'}</Chip>
              {isMulti ? <Chip>Multi-correct</Chip> : null}
              <span className="flex-1" />
              {count > 1 ? <Chip muted>Set {setIdx + 1}/{count}</Chip> : null}
              <Chip muted>
                Q · {String(idx + 1).padStart(3, '0')} / {total}
              </Chip>
            </div>

            <h1
              key={`q-${idx}`}
              className="mt-3 max-w-[68ch] animate-fade-in text-[28px] leading-[1.3] tracking-[-0.012em] sm:text-[30px]"
              // The face is the reader's choice — see lib/prefs.ts and the gear
              // in the top bar. Serif is the default, as it always was.
              style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-question)' }}
            >
              <RichText text={q.question} size="md" />
            </h1>

            <QuestionDiagram questionId={q.id} />

            <div className="mt-7">
              <OptionList />
            </div>

            <ExplanationBlock />

            <ActionBar onFinish={handleFinish} />
          </div>
        </main>

        {/* Right sidebar */}
        <aside
          className="hidden flex-col gap-3 overflow-y-auto border-l p-5 xl:flex"
          style={{
            background: 'var(--bg-panel)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <SessionTimer />
          <PerformanceCard />
          <RightPanel active={paneTab} onChange={setPaneTab} />
        </aside>
      </div>

      {/* Jackpot Rush lives in the right sidebar's Rush tab; the corner card is
          only for screens too narrow to show that sidebar. */}
      <RushEffects deckId={deckLoad.deck.id} />
      <div className="xl:hidden">
        <RushDock />
      </div>
    </div>
  );
}

function Breadcrumbs({
  deckName,
  cat,
  idx,
  total,
  setLabel,
}: {
  deckName: string;
  cat: string;
  idx: number;
  total: number;
  setLabel?: string;
}) {
  return (
    <div className="flex items-center gap-2.5 font-mono text-[10.5px] uppercase tracking-[0.14em]">
      <span style={{ color: 'var(--text-secondary)' }}>{deckName}</span>
      <span style={{ color: 'var(--text-faint)' }}>/</span>
      {setLabel ? (
        <>
          <span style={{ color: 'var(--text-secondary)' }}>{setLabel}</span>
          <span style={{ color: 'var(--text-faint)' }}>/</span>
        </>
      ) : null}
      <span style={{ color: 'var(--text-secondary)' }}>{cat}</span>
      <span style={{ color: 'var(--text-faint)' }}>/</span>
      <span style={{ color: 'var(--accent)' }}>
        Question {idx + 1} of {total}
      </span>
    </div>
  );
}

function Chip({
  children,
  accent,
  muted,
}: {
  children: React.ReactNode;
  accent?: boolean;
  muted?: boolean;
}) {
  return (
    <span
      className="rounded-[6px] border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em]"
      style={
        accent
          ? {
              background: 'var(--accent-bg)',
              borderColor: 'var(--accent-border)',
              color: 'var(--accent)',
            }
          : muted
            ? {
                background: 'transparent',
                borderColor: 'var(--border-default)',
                color: 'var(--text-secondary)',
              }
            : {
                background: 'var(--bg-panel)',
                borderColor: 'var(--border-default)',
                color: 'var(--text-secondary)',
              }
      }
    >
      {children}
    </span>
  );
}

function SidebarAction({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-2.5 rounded-[6px] px-2.5 py-1.5 text-left text-[13px] transition-colors hover:bg-[color:var(--bg-panel-hi)]"
      style={{ color: 'var(--text-secondary)' }}
    >
      <span style={{ opacity: 0.85 }}>{icon}</span>
      {label}
    </button>
  );
}
