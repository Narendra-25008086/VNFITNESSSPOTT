import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

type ThemeMode = 'dark' | 'light';

const STORAGE_KEY = 'vn_fitness_theme';
const PULL_THRESHOLD = 28;
const MAX_PULL = 56;

function readInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

interface DumbbellThemePullProps {
  hidden?: boolean;
}

export function DumbbellThemePull({ hidden = false }: DumbbellThemePullProps) {
  const [theme, setTheme] = useState<ThemeMode>(readInitialTheme);
  const [pullY, setPullY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [justToggled, setJustToggled] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const startYRef = useRef(0);
  const maxPullRef = useRef(0);
  const pointerIdRef = useRef<number | null>(null);
  const triggeredRef = useRef(false);
  const popTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [theme]);

  useEffect(() => {
    return () => {
      if (popTimerRef.current !== null) {
        window.clearTimeout(popTimerRef.current);
      }
    };
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
    setJustToggled(true);
    if (popTimerRef.current !== null) {
      window.clearTimeout(popTimerRef.current);
    }
    popTimerRef.current = window.setTimeout(() => {
      setJustToggled(false);
    }, 300);
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    pointerIdRef.current = e.pointerId;
    startYRef.current = e.clientY;
    maxPullRef.current = 0;
    triggeredRef.current = false;
    setIsDragging(true);
    setShowHint(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!isDragging || pointerIdRef.current !== e.pointerId) return;
    const rawDelta = Math.max(0, e.clientY - startYRef.current);
    const damped = rawDelta <= MAX_PULL
      ? rawDelta
      : MAX_PULL + (rawDelta - MAX_PULL) * 0.25;
    const clamped = Math.min(damped, MAX_PULL + 14);
    maxPullRef.current = Math.max(maxPullRef.current, rawDelta);
    setPullY(clamped);

    if (rawDelta >= PULL_THRESHOLD && !triggeredRef.current) {
      triggeredRef.current = true;
      toggleTheme();
    }
  };

  const endDrag = (e: ReactPointerEvent<HTMLButtonElement>, allowTapToggle: boolean) => {
    if (pointerIdRef.current !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    pointerIdRef.current = null;
    setIsDragging(false);

    // Quick click/tap without dragging also toggles theme smoothly
    if (allowTapToggle && !triggeredRef.current && maxPullRef.current < 8) {
      toggleTheme();
    }
    setPullY(0);
    window.setTimeout(() => setShowHint(false), 600);
  };

  const isDark = theme === 'dark';
  const pastThreshold = pullY >= PULL_THRESHOLD;
  const cordScaleY = 1 + pullY / 36;

  return (
    <div
      className={`fixed top-[68px] right-3 sm:right-6 lg:right-8 z-20 flex flex-col items-center select-none pointer-events-none transition-opacity duration-150 ${
        hidden ? 'opacity-0' : 'opacity-100'
      }`}
      aria-live="polite"
      aria-hidden={hidden}
    >
      {/* Anchor bracket attached seamlessly to the bottom border of the header */}
      <span
        className="w-4 h-1.5 rounded-b-xs bg-outline-gold border-x border-b border-outline-gold pointer-events-none"
        aria-hidden="true"
      />

      <div className={isDragging ? '' : 'dumbbell-sway'}>
        {/* Vertical hanging cord that stretches as you pull */}
        <div className="flex justify-center pointer-events-none" aria-hidden="true">
          <div
            className="w-[2px] h-[36px] bg-gradient-to-b from-outline-gold via-primary to-primary origin-top"
            style={{
              transform: `scaleY(${cordScaleY})`,
              transition: isDragging
                ? 'none'
                : 'transform 360ms cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
          />
        </div>

        {/* Draggable / Tappable Dumbbell Pull Handle */}
        <div
          style={{
            transform: `translateY(${pullY}px)`,
            transition: isDragging
              ? 'none'
              : 'transform 360ms cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
          className="relative flex flex-col items-center -mt-1"
        >
          <button
            type="button"
            role="switch"
            aria-checked={!isDark}
            aria-label={
              isDark
                ? 'Pull dumbbell down to switch to light theme'
                : 'Pull dumbbell down to switch to dark theme'
            }
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={(e) => endDrag(e, true)}
            onPointerCancel={(e) => endDrag(e, false)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleTheme();
              }
            }}
            onMouseEnter={() => setShowHint(true)}
            onMouseLeave={() => {
              if (!isDragging) setShowHint(false);
            }}
            onFocus={() => setShowHint(true)}
            onBlur={() => setShowHint(false)}
            tabIndex={hidden ? -1 : 0}
            className={`${hidden ? 'pointer-events-none' : 'pointer-events-auto'} group flex flex-col items-center justify-center min-w-[48px] min-h-[44px] -mt-2 touch-none cursor-grab active:cursor-grabbing rounded-sm focus-visible:outline-2 focus-visible:outline-primary ${
              justToggled ? 'dumbbell-pop' : ''
            }`}
          >
            {/* Ring eyelet attaching cord to dumbbell handle */}
            <span
              className="w-2.5 h-2.5 rounded-full border-2 border-primary bg-surface -mb-1 relative z-10"
              aria-hidden="true"
            />

            {/* Stylized Iron & Gold Dumbbell */}
            <svg
              viewBox="0 0 60 28"
              className={`w-12 h-6 sm:w-14 sm:h-7 drop-shadow-md transition-transform duration-150 ${
                pastThreshold
                  ? 'scale-110'
                  : 'group-hover:scale-105'
              }`}
              aria-hidden="true"
            >
              {/* Handle bar */}
              <rect
                x="14"
                y="11"
                width="32"
                height="6"
                rx="2"
                fill="var(--color-on-surface)"
              />
              {/* Center grip knurling */}
              <line x1="25" y1="11" x2="25" y2="17" stroke="var(--color-surface)" strokeWidth="1" opacity="0.45" />
              <line x1="30" y1="11" x2="30" y2="17" stroke="var(--color-surface)" strokeWidth="1" opacity="0.45" />
              <line x1="35" y1="11" x2="35" y2="17" stroke="var(--color-surface)" strokeWidth="1" opacity="0.45" />

              {/* Left weight plates */}
              <rect x="4" y="4" width="6" height="20" rx="2" fill="var(--color-primary)" />
              <rect x="11" y="6.5" width="4.5" height="15" rx="1.5" fill="var(--color-on-surface)" />

              {/* Right weight plates */}
              <rect x="50" y="4" width="6" height="20" rx="2" fill="var(--color-primary)" />
              <rect x="44.5" y="6.5" width="4.5" height="15" rx="1.5" fill="var(--color-on-surface)" />
            </svg>

            {/* Small mode indicator underneath dumbbell */}
            <span className="mt-0.5 inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-xs bg-surface-container border border-outline-gold text-primary shadow-sm">
              {isDark ? (
                <Moon className="w-2.5 h-2.5" aria-hidden="true" />
              ) : (
                <Sun className="w-2.5 h-2.5" aria-hidden="true" />
              )}
              <span>{pastThreshold ? 'Switched' : isDark ? 'Dark' : 'Light'}</span>
            </span>
          </button>

          {/* Subtle pull cue tooltip */}
          {showHint && (
            <span className="mt-1 whitespace-nowrap font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-xs bg-surface-container border border-outline text-on-surface shadow-md pointer-events-none">
              {isDragging
                ? pastThreshold
                  ? 'Release'
                  : 'Pull down'
                : isDark
                  ? 'Pull for Light'
                  : 'Pull for Dark'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
