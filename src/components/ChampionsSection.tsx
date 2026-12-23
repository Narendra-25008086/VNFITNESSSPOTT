import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Trophy, X } from 'lucide-react';
import { CHAMPIONS } from '../data/gymData';
import { GymImage } from './GymImage';

export function ChampionsSection() {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const selected = selectedIndex !== null ? CHAMPIONS[selectedIndex] : null;

  const close = () => setSelectedIndex(null);
  const goPrev = () =>
    setSelectedIndex((prev) =>
      prev === null ? null : (prev - 1 + CHAMPIONS.length) % CHAMPIONS.length
    );
  const goNext = () =>
    setSelectedIndex((prev) =>
      prev === null ? null : (prev + 1) % CHAMPIONS.length
    );

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex]);

  return (
    <section
      id="champions"
      aria-labelledby="champions-heading"
      className="border-b border-outline bg-surface"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-20">
        <div className="text-center mb-8 md:mb-10">
          <div className="inline-flex items-center justify-center gap-2 mb-2 text-primary">
            <Trophy className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="font-mono text-xs uppercase tracking-wider">
              Hall of Pride
            </span>
          </div>
          <h2
            id="champions-heading"
            className="font-headline text-[32px] md:text-[46px] leading-tight text-on-surface uppercase tracking-[0.8px]"
          >
            Champions <span className="text-primary">of Our Gym</span>
          </h2>
          <p className="font-body text-sm md:text-base text-on-surface-variant mt-1.5">
            Hard work, stage discipline, and real victories built on our floor.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 md:gap-4">
          {CHAMPIONS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              aria-label={`View champion photo full size`}
              className="group relative overflow-hidden rounded-sm border border-outline hover:border-outline-gold bg-surface-container-high transition-colors cursor-pointer block w-[calc(50%-0.375rem)] sm:w-[calc(33.333%-0.667rem)] lg:w-[calc(25%-0.75rem)] h-64 sm:h-72"
            >
              <img
                src={item.src}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover object-top blur-md scale-110 opacity-35"
              />
              <GymImage
                src={item.src}
                alt={item.alt}
                fallbackLabel="Champions of Our Gym"
                className="relative w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-300"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Fullscreen Lightbox Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Champions of Our Gym"
          onClick={close}
          className="fixed inset-0 z-50 bg-surface/95 backdrop-blur-sm flex flex-col items-center justify-center p-4 md:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl flex flex-col items-center"
          >
            <div className="w-full flex items-center justify-between mb-3">
              <span className="font-mono text-xs text-primary uppercase tracking-wider">
                Champions of Our Gym
              </span>
              <button
                type="button"
                onClick={close}
                aria-label="Close lightbox"
                className="w-11 h-11 bg-surface-container border border-primary text-primary hover:bg-primary hover:text-on-primary rounded-sm flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative w-full min-h-[300px] flex items-center justify-center bg-surface-container border border-outline-gold rounded-sm overflow-hidden">
              <GymImage
                src={selected.src}
                alt={selected.alt}
                fallbackLabel="Champions of Our Gym"
                loading="eager"
                className="max-w-full max-h-[75vh] object-contain"
              />

              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous champion photo"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 bg-surface/85 border border-outline hover:border-primary text-on-surface hover:text-primary rounded-sm flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next champion photo"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 bg-surface/85 border border-outline hover:border-primary text-on-surface hover:text-primary rounded-sm flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
