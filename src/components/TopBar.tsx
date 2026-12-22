import { Link, NavLink, useNavigate } from 'react-router-dom';
import { BookOpen, ChevronDown, ClipboardCheck, PenLine } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { DeckMeta } from '@/types';
import { SettingsMenu } from '@/components/SettingsMenu';
import { FocusMenu } from '@/components/FocusMenu';

type Props = {
  currentDeck?: DeckMeta;
  decks?: DeckMeta[];
};

export function TopBar({ currentDeck, decks }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  return (
    <header
      className="flex h-[60px] shrink-0 items-center gap-2 border-b px-3 sm:gap-4 sm:px-4"
      style={{ background: 'var(--bg-panel)', borderColor: 'var(--border-subtle)' }}
    >
      <Link to="/" className="flex shrink-0 items-center gap-2">
        <span
          className="block h-4 w-4 rounded-[3px]"
          style={{
            background: 'var(--accent)',
            boxShadow: '0 0 12px rgba(122, 184, 255, 0.35)',
          }}
        />
        {/* The mark alone carries the home link on a phone; the wordmark is the
            cheapest thing to trade for the deck name staying readable. */}
        <span
          className="hidden font-serif text-[19px] tracking-tight sm:block"
          style={{ color: 'var(--text-primary)' }}
        >
          CertPrep
        </span>
      </Link>

      {currentDeck && decks ? (
        <div ref={ref} className="relative min-w-0">
          <button
            onClick={() => setOpen((v) => !v)}
            className="flex w-full min-w-0 items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors hover:border-[color:var(--border-strong)]"
            style={{
              background: 'var(--bg-panel-hi)',
              borderColor: 'var(--border-default)',
              color: 'var(--text-primary)',
            }}
          >
            <span className="truncate">{currentDeck.shortName}</span>
            <ChevronDown size={14} className="shrink-0" style={{ color: 'var(--text-muted)' }} />
          </button>
          {open ? (
            <div
              className="absolute left-0 top-full z-30 mt-2 w-72 max-w-[calc(100vw-48px)] rounded-lg border p-1 shadow-xl"
              style={{
                background: 'var(--bg-panel-hi)',
                borderColor: 'var(--border-default)',
              }}
            >
              {decks.map((d) => (
                <button
                  key={d.id}
                  onClick={() => {
                    setOpen(false);
                    if (d.id !== currentDeck.id) navigate(`/deck/${d.id}`);
                  }}
                  className="flex w-full flex-col gap-0.5 rounded-[6px] px-3 py-2 text-left text-sm transition-colors hover:bg-[color:var(--bg-panel)]"
                  style={{ color: 'var(--text-primary)' }}
                >
                  <span className="font-medium">{d.name}</span>
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {d.shortName}
                  </span>
                </button>
              ))}
              <div
                className="my-1 border-t"
                style={{ borderColor: 'var(--border-subtle)' }}
              />
              <Link
                to="/"
                onClick={() => setOpen(false)}
                className="block rounded-[6px] px-3 py-2 text-xs transition-colors hover:bg-[color:var(--bg-panel)]"
                style={{ color: 'var(--text-secondary)' }}
              >
                Browse all decks →
              </Link>
            </div>
          ) : null}
        </div>
      ) : null}

      <nav className="ml-auto flex shrink-0 items-center gap-1">
        {currentDeck ? (
          <>
            <NavTab to={`/deck/${currentDeck.id}`} end label="Practice" icon={<PenLine size={13} />} />
            <NavTab
              to={`/deck/${currentDeck.id}/review`}
              label="Review"
              icon={<ClipboardCheck size={13} />}
            />
            {currentDeck.guide ? <GuideTab guide={currentDeck.guide} /> : null}
          </>
        ) : null}
      </nav>

      {/* The gear is real now, so it stays on a phone. The avatar beside it is
          still decorative and is the first thing to drop when the bar runs out
          of room. */}
      <div className="flex shrink-0 items-center gap-2">
        <FocusMenu />
        <SettingsMenu />
        <div
          className="hidden h-7 w-7 rounded-full sm:block"
          style={{
            background: 'linear-gradient(135deg, #6fb3ff 0%, #4a7fbf 100%)',
            border: '1px solid var(--border-default)',
          }}
        />
      </div>
    </header>
  );
}

/**
 * Sits alongside the Practice/Review tabs but is deliberately not a NavLink:
 * a guide is a standalone static page under /guides, outside the router. It
 * opens in a new tab so an in-progress attempt is never navigated away from.
 */
function GuideTab({ guide }: { guide: string }) {
  return (
    <a
      href={`${import.meta.env.BASE_URL}${guide}`}
      target="_blank"
      rel="noopener noreferrer"
      title="Open the study guide in a new tab"
      aria-label="Guide"
      className="flex items-center gap-1.5 rounded-md px-2 py-1.5 sm:px-3 text-xs uppercase tracking-[0.1em] transition-colors hover:bg-[color:var(--bg-panel-hi)]"
      style={{
        color: 'var(--text-secondary)',
        fontFamily: 'JetBrains Mono, ui-monospace, monospace',
      }}
    >
      <BookOpen size={13} className="shrink-0" />
      <span className="hidden sm:inline">Guide</span>
    </a>
  );
}

/** Icon only on a phone, where three words would leave the deck name no room. */
function NavTab({
  to,
  end,
  label,
  icon,
}: {
  to: string;
  end?: boolean;
  label: string;
  icon: React.ReactNode;
}) {
  return (
    <NavLink
      to={to}
      end={end}
      aria-label={label}
      className={({ isActive }) =>
        `rounded-md px-2 py-1.5 sm:px-3 text-xs uppercase tracking-[0.1em] transition-colors ${
          isActive ? '' : 'hover:bg-[color:var(--bg-panel-hi)]'
        }`
      }
      style={({ isActive }) => ({
        color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
        background: isActive ? 'var(--accent-bg)' : 'transparent',
        fontFamily: 'JetBrains Mono, ui-monospace, monospace',
      })}
    >
      <span className="sm:hidden">{icon}</span>
      <span className="hidden sm:inline">{label}</span>
    </NavLink>
  );
}
