import { useEffect, useState } from 'react';
import {
  Calendar,
  Check,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  Tag,
} from 'lucide-react';
import { GYM_CONTACT, type InterestOption } from '../data/gymData';
import { GymImage } from './GymImage';

// Offer runs Dec 25 – 29, 2026 (ends Dec 29 at 11:59:59 PM IST)
const OFFER_END_MS = new Date('2026-12-29T23:59:59+05:30').getTime();

interface OfferTier {
  duration: string;
  regularPrice: string;
  offerPrice: string;
  savings?: string;
  highlight?: boolean;
}

const GYM_ONLY_OFFERS: OfferTier[] = [
  { duration: '1 Month', regularPrice: '₹1,200', offerPrice: '₹1,000' },
  { duration: '3 Months', regularPrice: '₹3,000', offerPrice: '₹2,000' },
  { duration: '6 Months', regularPrice: '₹5,500', offerPrice: '₹3,500' },
  {
    duration: '1 Year',
    regularPrice: '₹9,000',
    offerPrice: '₹4,500',
    savings: '50% OFF',
    highlight: true,
  },
];

const GYM_CARDIO_OFFERS: OfferTier[] = [
  { duration: '1 Month', regularPrice: '₹1,600', offerPrice: '₹1,400' },
  { duration: '3 Months', regularPrice: '₹4,000', offerPrice: '₹3,000' },
  { duration: '6 Months', regularPrice: '₹5,500', offerPrice: '₹4,500' },
  {
    duration: '1 Year',
    regularPrice: '₹11,000',
    offerPrice: '₹5,500',
    savings: '50% OFF',
    highlight: true,
  },
];

interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

function getCountdown(targetMs: number): CountdownState {
  const diff = targetMs - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, expired: false };
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function useOfferCountdown(targetMs: number): CountdownState {
  const [timeLeft, setTimeLeft] = useState<CountdownState>(() => getCountdown(targetMs));

  useEffect(() => {
    const tick = () => setTimeLeft(getCountdown(targetMs));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [targetMs]);

  return timeLeft;
}

interface OffersSectionProps {
  onSelectPlan?: (planName: string, price: string, interest: InterestOption) => void;
}

function OfferTable({
  title,
  interest,
  offers,
  onSelectPlan,
}: {
  title: string;
  interest: InterestOption;
  offers: OfferTier[];
  onSelectPlan?: (planName: string, price: string, interest: InterestOption) => void;
}) {
  return (
    <div className="bg-surface-container border border-outline rounded-sm overflow-hidden flex flex-col">
      <div className="bg-primary px-4 py-3 text-center">
        <h3 className="font-headline text-[24px] leading-none text-on-primary uppercase tracking-[1px]">
          {title}
        </h3>
      </div>

      <div className="grid grid-cols-[1.05fr_0.85fr_0.95fr_auto] gap-2 px-3 sm:px-3.5 py-2.5 border-b border-outline bg-surface-container-high font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-on-surface-variant items-center">
        <span>Duration</span>
        <span className="text-center">Regular</span>
        <span className="text-right text-primary font-bold">Offer</span>
        <span className="w-[62px] sm:w-[68px] text-center sr-only sm:not-sr-only">Action</span>
      </div>

      <div className="divide-y divide-outline flex-1 flex flex-col">
        {offers.map((tier) => (
          <div
            key={tier.duration}
            className={`grid grid-cols-[1.05fr_0.85fr_0.95fr_auto] gap-2 items-center px-3 sm:px-3.5 py-3 transition-colors flex-1 ${
              tier.highlight ? 'bg-primary-container/35' : ''
            }`}
          >
            <div className="min-w-0">
              <span className="font-label text-xs sm:text-sm font-semibold text-on-surface block leading-tight">
                {tier.duration}
              </span>
              {tier.savings && (
                <span className="font-mono text-[10px] font-bold text-primary uppercase tracking-wider">
                  {tier.savings}
                </span>
              )}
            </div>
            <span className="font-mono text-xs text-on-surface-variant line-through text-center tabular-nums">
              {tier.regularPrice}
            </span>
            <span className="font-stat text-[22px] sm:text-[26px] leading-none text-primary text-right tabular-nums tracking-wide">
              {tier.offerPrice}
            </span>
            <a
              href="#enquiry"
              onClick={() =>
                onSelectPlan?.(
                  `Christmas Offer · ${title} · ${tier.duration}`,
                  tier.offerPrice,
                  interest
                )
              }
              className="gold-sheen-btn inline-flex items-center justify-center bg-primary hover:bg-primary-bright text-on-primary font-label text-[10px] sm:text-[11px] font-bold uppercase tracking-wider px-2.5 sm:px-3 py-2 rounded-xs transition-colors min-h-[36px] min-w-[62px] sm:min-w-[68px]"
            >
              Select
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}

function NoOffersView() {
  return (
    <section
      id="offers"
      aria-labelledby="offers-heading"
      className="relative overflow-hidden border-b border-outline bg-surface"
    >
      {/* Subtle warm top glow matching website offers banner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_at_top,rgba(255,210,63,0.16),transparent_70%)]"
      />

      <div className="relative max-w-3xl mx-auto px-4 md:px-8 py-16 md:py-24 text-center flex flex-col items-center">
        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xs border border-outline-gold bg-primary-container/30 font-mono text-xs uppercase tracking-[0.18em] text-primary mb-6">
          <Tag className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Offers</span>
        </span>

        <h2
          id="offers-heading"
          className="font-headline text-[42px] sm:text-[54px] md:text-[64px] leading-none text-on-surface uppercase tracking-[0.8px]"
        >
          No Offers <span className="text-primary">Right Now</span>
        </h2>

        <p className="inline-flex items-center justify-center gap-2 font-mono text-xs sm:text-sm font-medium uppercase tracking-[0.14em] text-primary mt-5">
          <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Wait for it... Something big is coming soon</span>
        </p>

        <p className="font-body text-sm sm:text-base text-on-surface-variant leading-relaxed max-w-xl mt-4">
          We&apos;re cooking up special festive &amp; seasonal deals for our members. Check back
          soon—or drop a message to be the first to know.
        </p>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 mt-8 w-full sm:w-auto">
          <a
            href={GYM_CONTACT.whatsappOffersNotifyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="gold-sheen-btn inline-flex items-center justify-center gap-2.5 bg-primary hover:bg-primary-bright text-on-primary font-label text-xs sm:text-sm font-bold px-6 py-3.5 rounded-sm uppercase tracking-wider transition-colors min-h-[48px]"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Notify Me on WhatsApp</span>
          </a>
          <a
            href="#enquiry"
            className="inline-flex items-center justify-center gap-2 bg-surface-container border border-outline hover:border-primary text-on-surface hover:text-primary font-label text-xs sm:text-sm font-bold px-6 py-3.5 rounded-sm uppercase tracking-wider transition-colors min-h-[48px]"
          >
            <span>Start Your Admission</span>
          </a>
        </div>
      </div>
    </section>
  );
}

export function OffersSection({ onSelectPlan }: OffersSectionProps) {
  const countdown = useOfferCountdown(OFFER_END_MS);

  if (countdown.expired) {
    return <NoOffersView />;
  }

  const timeUnits = [
    { label: 'Days', value: pad2(countdown.days) },
    { label: 'Hours', value: pad2(countdown.hours) },
    { label: 'Mins', value: pad2(countdown.minutes) },
    { label: 'Secs', value: pad2(countdown.seconds) },
  ];

  return (
    <section
      id="offers"
      aria-labelledby="offers-heading"
      className="border-b border-outline bg-surface"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-20">
        {/* Section Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6 md:mb-8">
          <div>
            <div className="inline-flex items-center gap-2 text-primary mb-1.5">
              <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="font-mono text-xs font-bold uppercase tracking-widest">
                Dec 25 – 29 · Limited Time
              </span>
            </div>
            <h2
              id="offers-heading"
              className="font-headline text-[32px] sm:text-[40px] md:text-[48px] leading-none text-on-surface uppercase tracking-[0.8px]"
            >
              Christmas <span className="text-primary">Special Offer</span>
            </h2>
            <p className="font-body text-sm md:text-base text-on-surface-variant mt-2">
              Get fit this Christmas! Tap Select on any plan to lock in your offer.
            </p>
          </div>
          <span className="self-start sm:self-end font-mono text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-xs bg-primary text-on-primary">
            Up to 50% Off
          </span>
        </div>

        {/* Live Countdown Timer Strip */}
        <div className="mb-6 md:mb-8 bg-surface-container border border-outline-gold rounded-sm p-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-primary">
            <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-widest">
              Offer Ends In
            </span>
          </div>

          <div
            role="timer"
            aria-live="off"
            aria-label={`Offer ends in ${countdown.days} days, ${countdown.hours} hours, ${countdown.minutes} minutes, ${countdown.seconds} seconds`}
            className="grid grid-cols-4 gap-2 sm:gap-3 w-full sm:w-auto"
          >
            {timeUnits.map((unit) => (
              <div
                key={unit.label}
                className="bg-surface-container-high border border-outline rounded-xs px-2.5 sm:px-3.5 py-2 text-center min-w-[60px] sm:min-w-[70px]"
              >
                <span className="font-stat text-[26px] sm:text-[32px] leading-none text-primary tabular-nums block">
                  {unit.value}
                </span>
                <span className="font-mono text-[9px] sm:text-[10px] uppercase tracking-wider text-on-surface-variant block mt-1">
                  {unit.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 2-Column Website-Native Yellow/Gold Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Exact Cropped Model Photo — Matched Aspect Ratio (592x765) */}
          <div className="lg:col-span-4 flex justify-center">
            <div className="w-full max-w-[360px] lg:max-w-none p-[5px] rounded-sm bg-gradient-to-br from-[#FFD23F] via-[#D4A017] to-[#8F6500] shadow-lg flex flex-col">
              <div className="overflow-hidden rounded-[2px] border border-surface/80 bg-surface-container flex flex-col flex-1">
                <div className="aspect-[592/765] w-full overflow-hidden bg-surface-container-high">
                  <GymImage
                    src="/assets/aistudio/christmas_offer_model.jpg"
                    alt="VN Fitness Spott athlete wearing a Santa hat flexing for the Christmas Special Offer"
                    fallbackLabel="VN Fitness Spott Christmas Offer"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <div className="bg-surface-container-high border-t border-outline-gold/60 px-4 py-3.5 text-center mt-auto flex-1 flex flex-col justify-center">
                  <span className="font-mono text-[11px] font-bold text-primary uppercase tracking-widest block">
                    Train · Transform · Thrive
                  </span>
                  <span className="font-headline text-[24px] sm:text-[26px] leading-tight text-on-surface uppercase tracking-[0.8px] block mt-0.5">
                    Get Fit This Christmas!
                  </span>
                  <span className="font-mono text-xs text-on-surface-variant block mt-0.5">
                    Stronger You… Happier You…
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Offer Pricing Tables + Highlights + Actions */}
          <div className="lg:col-span-8 flex flex-col justify-between gap-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
              <OfferTable
                title="Gym Only"
                interest="Weight Training"
                offers={GYM_ONLY_OFFERS}
                onSelectPlan={onSelectPlan}
              />
              <OfferTable
                title="Gym + Cardio"
                interest="Cardio"
                offers={GYM_CARDIO_OFFERS}
                onSelectPlan={onSelectPlan}
              />
            </div>

            {/* Why Choose strip matching flyer */}
            <div className="bg-surface-container border border-outline-gold rounded-sm p-4 sm:p-5 flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                {['Modern Equipment', 'Expert Guidance', 'A Healthier & Stronger You'].map(
                  (item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-2 font-body text-xs sm:text-sm font-semibold text-on-surface"
                    >
                      <Check className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                      <span>{item}</span>
                    </span>
                  )
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <a
                  href={GYM_CONTACT.whatsappOffersUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gold-sheen-btn inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-bright text-on-primary font-label text-xs font-bold px-4 py-3 rounded-sm uppercase tracking-wider transition-colors min-h-[44px]"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Claim on WhatsApp</span>
                </a>
                <a
                  href={GYM_CONTACT.phoneHref}
                  className="inline-flex items-center justify-center gap-2 bg-surface-container-high border border-primary hover:bg-primary-container text-primary font-label text-xs font-bold px-4 py-3 rounded-sm uppercase tracking-wider transition-colors min-h-[44px]"
                >
                  <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Call Now</span>
                </a>
                <a
                  href={GYM_CONTACT.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-surface-container-high border border-outline hover:border-primary text-on-surface hover:text-primary font-label text-xs font-semibold px-4 py-3 rounded-sm uppercase tracking-wider transition-colors min-h-[44px]"
                >
                  <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Directions</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
