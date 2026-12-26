import { useEffect, useState } from 'react';
import { GymImage } from './GymImage';

interface LoadingScreenProps {
  onDismissed?: () => void;
}

export function LoadingScreen({ onDismissed }: LoadingScreenProps) {
  const [fading, setFading] = useState(false);
  const [hidden, setHidden] = useState(false);

  const dismiss = () => {
    setFading(true);
    window.setTimeout(() => {
      setHidden(true);
      onDismissed?.();
    }, 380);
  };

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(dismiss, prefersReduced ? 150 : 1200);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') {
        dismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  if (hidden) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="VN Fitness Spott loading"
      aria-live="polite"
      className={`fixed inset-0 z-50 bg-surface flex flex-col items-center justify-center p-6 transition-opacity duration-300 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="w-full max-w-xs sm:max-w-sm flex flex-col items-center gap-4 text-center">
        <GymImage
          src="/assets/aistudio/image_b6428a85.png"
          alt="VN Fitness Spott emblem"
          fallbackLabel="VN"
          loading="eager"
          className="w-24 h-24 sm:w-28 sm:h-28 rounded-sm border-2 border-outline-gold object-contain shadow-lg bg-surface-container"
        />

        <h1 className="font-headline text-[38px] sm:text-[46px] leading-none text-on-surface uppercase tracking-[1.2px] font-bold">
          VN Fitness <span className="text-primary">Spott</span>
        </h1>

        <svg viewBox="0 0 120 70" className="w-28 h-16 text-primary" aria-hidden="true">
          <g className="deadlift-bar">
            <rect x="10" y="42" width="100" height="3" fill="currentColor" />
            <rect x="14" y="32" width="6" height="23" rx="1" fill="currentColor" />
            <rect x="22" y="35" width="4" height="17" rx="1" fill="var(--color-secondary)" />
            <rect x="100" y="32" width="6" height="23" rx="1" fill="currentColor" />
            <rect x="94" y="35" width="4" height="17" rx="1" fill="var(--color-secondary)" />
          </g>
          <path
            d="M52 16 C52 10, 68 10, 68 16 L72 28 L68 42 L52 42 L48 28 Z"
            fill="var(--color-on-surface)"
            opacity="0.9"
          />
          <circle cx="60" cy="9" r="5" fill="var(--color-primary)" />
        </svg>

        <p className="font-mono text-xs text-primary uppercase tracking-widest text-center">
          Loading Iron · Mannady
        </p>

        <button
          type="button"
          onClick={dismiss}
          className="mt-1 px-4 py-2 font-label text-xs text-on-surface-variant hover:text-primary underline uppercase tracking-wider cursor-pointer transition-colors"
        >
          Enter Gym
        </button>
      </div>
    </div>
  );
}
