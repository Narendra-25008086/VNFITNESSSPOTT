import { useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { TRANSFORMATIONS } from '../data/gymData';
import { GymImage } from './GymImage';

export function TransformationSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [position, setPosition] = useState(50);

  const current = TRANSFORMATIONS[activeIndex];

  const handleSelectMember = (idx: number) => {
    setActiveIndex(idx);
    setPosition(50);
  };

  return (
    <section
      id="transformations"
      aria-labelledby="transformations-heading"
      className="border-b border-outline"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-20">
        {/* Heading */}
        <div className="mb-6">
          <h2
            id="transformations-heading"
            className="font-headline text-[30px] md:text-[42px] leading-tight text-on-surface uppercase tracking-[0.8px] mb-1.5"
          >
            Real <span className="text-primary">Transformations</span>
          </h2>
          <p className="font-body text-sm md:text-base text-on-surface-variant">
            Select a member below and drag the gold divider to compare before and after.
          </p>
        </div>

        {/* Member Selector Tabs: 5×2 rows on mobile (no overflow), 2×5 rows on tablet/desktop */}
        <div
          role="tablist"
          aria-label="Member transformations"
          className="grid grid-cols-2 md:grid-cols-5 gap-2 md:gap-2.5 mb-6 md:mb-8"
        >
          {TRANSFORMATIONS.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectMember(idx)}
                className={`py-2.5 px-2 md:px-3 rounded-sm cursor-pointer transition-colors min-h-[54px] flex flex-col items-center justify-center text-center min-w-0 ${
                  isActive
                    ? 'bg-primary text-on-primary font-bold'
                    : 'bg-surface-container text-on-surface-variant border border-outline hover:border-primary hover:text-on-surface'
                }`}
              >
                <span className="font-label text-[11px] sm:text-xs uppercase tracking-wider whitespace-nowrap">
                  {item.name}
                </span>
                <span
                  className={`font-mono text-[10px] md:text-[11px] mt-0.5 whitespace-nowrap tabular-nums ${
                    isActive ? 'text-on-primary/90' : 'text-primary'
                  }`}
                >
                  {item.beforeWeight} → {item.afterWeight}
                </span>
              </button>
            );
          })}
        </div>

        <div className="lg:grid lg:grid-cols-12 lg:gap-10 lg:items-center">
          {/* Selected Member Result Summary */}
          <div className="hidden lg:flex lg:col-span-4 flex-col gap-4">
            <div className="bg-surface-container border border-outline-gold p-6 rounded-sm">
              <p className="font-mono text-xs text-on-surface-variant uppercase tracking-wider mb-2">
                Selected Member Result
              </p>
              <p className="font-headline text-[36px] leading-tight text-on-surface uppercase tracking-[0.6px]">
                {current.name}
              </p>
              <p className="font-stat text-[40px] leading-none text-primary mt-3 tabular-nums">
                {current.beforeWeight} → {current.afterWeight}
              </p>
              <p className="font-mono text-xs text-secondary uppercase tracking-wider mt-3">
                {current.result}
              </p>
            </div>
          </div>

          {/* Responsive Before / After Comparison Slider */}
          <div className="lg:col-span-8">
            <div className="relative w-full h-[340px] sm:h-[460px] md:h-[500px] rounded-sm overflow-hidden border border-outline-gold bg-surface-container-high select-none">
              {/* After Layer (Full Background) */}
              <div className="absolute inset-0 bg-surface-container-high">
                <img
                  src={current.after}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover object-top blur-lg scale-110 opacity-30"
                />
                <GymImage
                  src={current.after}
                  alt={`${current.name} after transformation (${current.afterWeight})`}
                  fallbackLabel={`${current.name} After`}
                  loading="eager"
                  className="relative w-full h-full object-contain"
                />
              </div>

              {/* Before Layer (Clipped cleanly with inset so both layers wipe sharply) */}
              <div
                className="absolute inset-0 pointer-events-none bg-surface-container-high"
                style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
              >
                <img
                  src={current.before}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover object-top blur-lg scale-110 opacity-30"
                />
                <GymImage
                  src={current.before}
                  alt={`${current.name} before transformation (${current.beforeWeight})`}
                  fallbackLabel={`${current.name} Before`}
                  loading="eager"
                  className="relative w-full h-full object-contain"
                />
              </div>

              {/* Gold Divider Bar */}
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-primary pointer-events-none z-10"
                style={{ left: `${position}%` }}
                aria-hidden="true"
              >
                <div className="w-9 h-9 -ml-[18px] rounded-full bg-primary text-on-primary flex items-center justify-center absolute top-1/2 -translate-y-1/2 shadow-lg">
                  <ArrowLeftRight className="w-4 h-4" />
                </div>
              </div>

              {/* Accessible Range Control covering the whole frame */}
              <input
                type="range"
                min={10}
                max={90}
                value={position}
                onChange={(e) => setPosition(Number(e.target.value))}
                aria-label={`Before and after comparison slider for ${current.name}`}
                className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize touch-pan-y z-20"
              />

              {/* Corner Labels */}
              <span className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 z-10 bg-surface/90 border border-outline text-on-surface font-mono text-[10px] sm:text-[11px] font-bold px-2 sm:px-2.5 py-1 rounded-xs pointer-events-none whitespace-nowrap">
                BEFORE · {current.beforeWeight.toUpperCase()}
              </span>
              <span className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 z-10 bg-primary text-on-primary font-mono text-[10px] sm:text-[11px] font-bold px-2 sm:px-2.5 py-1 rounded-xs pointer-events-none whitespace-nowrap">
                AFTER · {current.afterWeight.toUpperCase()}
              </span>
            </div>

            <p className="font-title text-base font-semibold text-primary mt-3 lg:hidden">
              {current.caption}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
