import { useEffect, useRef, useState } from 'react';
import { STATS } from '../data/gymData';

function AnimatedCounter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [value, setValue] = useState(target);
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setValue(target);
      return;
    }

    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting) && !started) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [started, target]);

  useEffect(() => {
    if (!started) return;
    let rafId = 0;
    const duration = 900;
    const startTime = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    setValue(0);
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [started, target]);

  return (
    <span
      ref={ref}
      className="font-stat text-[38px] md:text-[52px] leading-none text-primary gold-glow-text tabular-nums block tracking-[0.8px]"
    >
      {value}
      {suffix}
    </span>
  );
}

export function StatsSection() {
  return (
    <section
      id="stats"
      aria-labelledby="stats-heading"
      className="border-b border-outline bg-surface"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-20">
        <div className="flex items-center justify-between gap-4 mb-8">
          <div>
            <h2
              id="stats-heading"
              className="font-headline text-[30px] md:text-[42px] leading-tight text-on-surface uppercase tracking-[0.8px]"
            >
              Proven On The <span className="text-primary">Floor</span>
            </h2>
            <svg
              viewBox="0 0 180 10"
              className="w-36 md:w-48 h-2.5 text-primary mt-1"
              aria-hidden="true"
            >
              <path
                d="M2 7 Q45 2, 95 6 T176 4"
                stroke="currentColor"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <svg
            viewBox="0 0 64 64"
            className="w-14 h-14 md:w-16 md:h-16 text-primary shrink-0"
            aria-hidden="true"
          >
            <circle cx="32" cy="14" r="6" fill="var(--color-on-surface)" />
            <path d="M22 24 L42 24 L39 44 L25 44 Z" fill="var(--color-primary)" />
            <g className="curl-arm">
              <rect x="16" y="24" width="6" height="18" rx="2" fill="var(--color-on-surface)" />
              <rect x="42" y="24" width="6" height="18" rx="2" fill="var(--color-on-surface)" />
              <rect x="8" y="40" width="48" height="3" fill="var(--color-secondary)" />
            </g>
          </svg>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {STATS.map((stat) => (
            <div
              key={stat.id}
              className="bg-surface-container border border-outline p-5 md:p-6 rounded-sm"
            >
              {stat.target !== undefined ? (
                <AnimatedCounter target={stat.target} suffix={stat.suffix} />
              ) : (
                <span className="font-stat text-[38px] md:text-[52px] leading-none text-primary gold-glow-text tabular-nums block tracking-[0.8px]">
                  {stat.displayText}
                </span>
              )}
              <span className="font-label text-xs text-on-surface-variant uppercase tracking-wider mt-2 block">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
