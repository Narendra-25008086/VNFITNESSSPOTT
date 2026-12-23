import { MessageCircle, Sparkles, Tag } from 'lucide-react';
import { GYM_CONTACT } from '../data/gymData';

export function OffersSection() {
  return (
    <section
      id="offers"
      aria-labelledby="offers-heading"
      className="border-b border-outline bg-surface"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-16">
        <div className="relative overflow-hidden bg-surface-container border border-outline-gold rounded-sm p-7 sm:p-10 md:p-12 text-center">
          {/* Subtle gold ambient glow */}
          <div
            className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-80 h-40 rounded-full bg-primary/10 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative z-10 flex flex-col items-center gap-3 max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-primary-container border border-outline-gold px-3 py-1 rounded-xs">
              <Tag className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
              <span className="font-mono text-[11px] text-primary uppercase tracking-widest">
                Offers
              </span>
            </div>

            <h2
              id="offers-heading"
              className="font-headline text-[34px] sm:text-[42px] md:text-[50px] leading-tight text-on-surface uppercase tracking-[0.8px]"
            >
              No Offers <span className="text-primary">Right Now</span>
            </h2>

            <p className="inline-flex items-center justify-center gap-1.5 font-mono text-xs sm:text-sm text-primary uppercase tracking-wider">
              <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Wait for it… something big is coming soon</span>
            </p>

            <p className="font-body text-sm md:text-base text-on-surface-variant leading-relaxed">
              We&apos;re cooking up special festive &amp; seasonal deals for our members.
              Check back soon—or drop a message to be the first to know.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <a
                href={GYM_CONTACT.whatsappOffersUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="gold-sheen-btn inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-bright text-on-primary font-label text-xs sm:text-sm font-bold px-5 py-3 rounded-sm uppercase tracking-wider transition-colors min-h-[44px]"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Notify Me on WhatsApp</span>
              </a>
              <a
                href="#enquiry"
                className="inline-flex items-center justify-center bg-surface-container-high border border-outline hover:border-primary text-on-surface hover:text-primary font-label text-xs sm:text-sm font-bold px-5 py-3 rounded-sm uppercase tracking-wider transition-colors min-h-[44px]"
              >
                Start Your Trial
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
