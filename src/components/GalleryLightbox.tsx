import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { GALLERY_ITEMS } from '../data/gymData';
import { GymImage } from './GymImage';

export function GalleryLightbox() {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const selected = selectedIndex !== null ? GALLERY_ITEMS[selectedIndex] : null;

  const close = () => setSelectedIndex(null);
  const goPrev = () =>
    setSelectedIndex((prev) =>
      prev === null ? null : (prev - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
    );
  const goNext = () =>
    setSelectedIndex((prev) =>
      prev === null ? null : (prev + 1) % GALLERY_ITEMS.length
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
      id="gallery"
      aria-labelledby="gallery-heading"
      className="border-b border-outline"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-6 md:mb-8">
          <h2
            id="gallery-heading"
            className="font-headline text-[30px] md:text-[42px] leading-tight text-on-surface uppercase tracking-[0.8px]"
          >
            Inside <span className="text-primary">VN Fitness Spott</span>
          </h2>
          <p className="font-mono text-xs text-on-surface-variant uppercase">
            Tap any photo to inspect
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {GALLERY_ITEMS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className="group relative block w-full overflow-hidden rounded-sm border border-outline hover:border-primary transition-colors text-left cursor-pointer bg-surface-container"
            >
              <GymImage
                src={item.src}
                alt={item.alt}
                fallbackLabel={item.caption}
                className="w-full h-48 sm:h-56 md:h-64 object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-surface/95 via-surface/60 to-transparent p-3 pt-8">
                <span className="font-mono text-[11px] font-semibold text-on-surface group-hover:text-primary uppercase tracking-wider transition-colors">
                  {item.caption}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Fullscreen Lightbox Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.caption}
          onClick={close}
          className="fixed inset-0 z-50 bg-surface/95 backdrop-blur-sm flex flex-col items-center justify-center p-4 md:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl flex flex-col items-center"
          >
            <div className="w-full flex items-center justify-between mb-3">
              <span className="font-mono text-xs text-on-surface-variant uppercase">
                {(selectedIndex ?? 0) + 1} / {GALLERY_ITEMS.length} · {selected.caption}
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

            <div className="relative w-full flex items-center justify-center bg-surface-container border border-outline-gold rounded-sm overflow-hidden">
              <GymImage
                src={selected.src}
                alt={selected.alt}
                fallbackLabel={selected.caption}
                loading="eager"
                className="max-w-full max-h-[72vh] object-contain"
              />

              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 bg-surface/85 border border-outline hover:border-primary text-on-surface hover:text-primary rounded-sm flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 bg-surface/85 border border-outline hover:border-primary text-on-surface hover:text-primary rounded-sm flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <p className="font-mono text-xs text-primary mt-3 uppercase tracking-wider">
              {selected.caption}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
