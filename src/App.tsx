import { useEffect, useState } from 'react';
import {
  BadgeCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cog,
  Dumbbell,
  Flame,
  Footprints,
  Instagram,
  Mail,
  MessageCircle,
  Music2,
  Phone,
  ShieldCheck,
  UserCheck,
  Utensils,
} from 'lucide-react';
import { Analytics } from '@vercel/analytics/react';
import { ChampionsSection } from './components/ChampionsSection';
import { ContactSection } from './components/ContactSection';
import { EnquiryForm } from './components/EnquiryForm';
import { GalleryLightbox } from './components/GalleryLightbox';
import { GymImage } from './components/GymImage';
import { Header } from './components/Header';
import { LoadingScreen } from './components/LoadingScreen';
import { OffersSection } from './components/OffersSection';
import { PricingSection } from './components/PricingSection';
import { Reveal } from './components/Reveal';
import { StatsSection } from './components/StatsSection';
import { TrainersSection } from './components/TrainersSection';
import { TransformationSlider } from './components/TransformationSlider';
import {
  ABOUT_PILLARS,
  GYM_CONTACT,
  GYM_IMAGES,
  type InterestOption,
  type ServiceItem,
  SERVICES,
  TESTIMONIALS,
  WHY_CHOOSE_US,
} from './data/gymData';

function ServiceIcon({
  icon,
}: {
  icon: 'dumbbell' | 'run' | 'coach' | 'nutrition' | 'supplements' | 'music';
}) {
  switch (icon) {
    case 'dumbbell':
      return <Dumbbell className="w-5 h-5" aria-hidden="true" />;
    case 'run':
      return <Footprints className="w-5 h-5" aria-hidden="true" />;
    case 'coach':
      return <UserCheck className="w-5 h-5" aria-hidden="true" />;
    case 'nutrition':
      return <Utensils className="w-5 h-5" aria-hidden="true" />;
    case 'supplements':
      return <BadgeCheck className="w-5 h-5" aria-hidden="true" />;
    case 'music':
      return <Music2 className="w-5 h-5" aria-hidden="true" />;
  }
}

function PillarIcon({ icon }: { icon: 'precision' | 'verified' | 'flame' }) {
  switch (icon) {
    case 'precision':
      return <Cog className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />;
    case 'verified':
      return <ShieldCheck className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />;
    case 'flame':
      return <Flame className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />;
  }
}

function ServiceCardMedia({ service }: { service: ServiceItem }) {
  const slides =
    service.images && service.images.length > 0
      ? service.images
      : [{ src: service.image, alt: service.alt }];
  const [activeIdx, setActiveIdx] = useState(0);
  const current = slides[activeIdx] ?? slides[0];
  const hasMultiple = slides.length > 1;

  const goPrev = () =>
    setActiveIdx((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () =>
    setActiveIdx((prev) => (prev + 1) % slides.length);

  return (
    <div className="relative h-64 bg-surface-container-high overflow-hidden">
      {service.imageFit === 'contain' ? (
        <>
          <img
            src={current.src}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-top blur-md scale-110 opacity-35"
          />
          <GymImage
            src={current.src}
            alt={current.alt}
            fallbackLabel={service.title}
            className="relative w-full h-full object-contain"
          />
        </>
      ) : (
        <GymImage
          src={current.src}
          alt={current.alt}
          fallbackLabel={service.title}
          className="w-full h-full object-cover object-top"
        />
      )}

      {hasMultiple && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label={`Previous ${service.title} photo`}
            className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-sm bg-surface/85 border border-outline hover:border-primary text-on-surface hover:text-primary flex items-center justify-center transition-colors cursor-pointer z-10"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label={`Next ${service.title} photo`}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-sm bg-surface/85 border border-outline hover:border-primary text-on-surface hover:text-primary flex items-center justify-center transition-colors cursor-pointer z-10"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-surface/80 border border-outline px-2 py-1 rounded-sm z-10">
            {slides.map((slide, idx) => (
              <button
                key={slide.src}
                type="button"
                onClick={() => setActiveIdx(idx)}
                aria-label={`Show ${service.title} photo ${idx + 1}`}
                aria-current={idx === activeIdx ? 'true' : undefined}
                className={`w-2 h-2 rounded-full transition-colors cursor-pointer ${
                  idx === activeIdx
                    ? 'bg-primary'
                    : 'bg-on-surface-variant/50 hover:bg-primary/70'
                }`}
              />
            ))}
          </div>
        </>
      )}

      <span className="absolute top-3 right-3 bg-surface/90 text-primary p-2 rounded-sm border border-outline-gold z-10">
        <ServiceIcon icon={service.icon} />
      </span>
    </div>
  );
}

export default function App() {
  const [selectedInterest, setSelectedInterest] =
    useState<InterestOption | ''>('');
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [heroOffset, setHeroOffset] = useState(0);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const onScroll = () => {
      const y = window.scrollY;
      if (y < 900) {
        setHeroOffset(Math.round(y * 0.16));
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSelectPlan = (planName: string, price: string, interest: InterestOption) => {
    setSelectedInterest(interest);
    setSelectedPlan(`${planName} (${price})`);
  };

  const handleSelectService = (interest: InterestOption) => {
    setSelectedInterest(interest);
    setSelectedPlan(null);
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface font-body antialiased selection:bg-primary selection:text-on-primary">
      {/* Subtle Film Grain Overlay */}
      <svg
        className="pointer-events-none fixed inset-0 z-40 w-full h-full opacity-[0.08]"
        aria-hidden="true"
      >
        <filter id="vn-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#vn-grain)" />
      </svg>

      {/* 1. Loading Screen */}
      <LoadingScreen />

      {/* 2. Sticky Navigation + Scroll Progress Bar */}
      <Header />

      <main className="min-h-screen pb-24 lg:pb-0">
        {/* 3. Hero Section */}
        <section
          id="home"
          className="relative overflow-hidden border-b border-outline"
        >
          <div
            className="absolute inset-0 will-change-transform pointer-events-none"
            style={{ transform: `translate3d(0, ${heroOffset}px, 0) scale(1.06)` }}
          >
            <GymImage
              src={GYM_IMAGES.heroBg}
              alt="VN Fitness Spott lifting floor in George Town Chennai"
              fallbackLabel="VN Fitness Spott Floor"
              loading="eager"
              className="w-full h-full object-cover hero-bg-photo"
            />
          </div>
          <div
            className="ambient-orb pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-primary/15 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-surface/90 via-surface/75 to-surface"
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 pt-8 pb-12 md:py-16 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              {/* Left Copy & CTAs */}
              <div className="lg:col-span-6 flex flex-col justify-center gap-6">
                <div className="inline-flex items-center gap-2 self-start bg-surface-container/90 border border-outline-gold px-2.5 py-1 rounded-xs -rotate-1 tape-label">
                  <span className="font-mono text-xs text-primary uppercase tracking-wider">
                    {GYM_CONTACT.established}
                  </span>
                </div>

                <h1 className="font-headline text-[44px] leading-[0.95] sm:text-[56px] lg:text-[72px] text-on-surface uppercase tracking-[1px] text-balance">
                  <span className="reveal-word mr-2.5" style={{ animationDelay: '0.05s' }}>
                    BUILD
                  </span>
                  <span className="reveal-word mr-2.5" style={{ animationDelay: '0.12s' }}>
                    YOUR
                  </span>
                  <span
                    className="reveal-word text-primary gold-glow-text mr-2.5"
                    style={{ animationDelay: '0.20s' }}
                  >
                    BEST SELF
                  </span>
                  <span className="reveal-word mr-2.5" style={{ animationDelay: '0.28s' }}>
                    AT
                  </span>
                  <span
                    className="reveal-word text-primary gold-glow-text"
                    style={{ animationDelay: '0.36s' }}
                  >
                    VN FITNESS SPOTT
                  </span>
                </h1>

                <p className="font-body text-sm md:text-base text-on-surface-variant text-pretty max-w-prose leading-relaxed">
                  Weight training. Cardio. Personal coaching. Nutrition. Right by Mannady
                  Metro. No excuses. Just reps.
                </p>

                {/* Primary Conversion CTAs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl">
                  <a
                    href={GYM_CONTACT.whatsappDefaultUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="gold-sheen-btn inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-bright text-on-primary font-label text-sm font-bold px-6 py-3.5 rounded-sm uppercase tracking-wider shadow-lg transition-colors min-h-[48px]"
                  >
                    <MessageCircle className="w-5 h-5" aria-hidden="true" />
                    <span>Chat on WhatsApp</span>
                  </a>
                  <a
                    href={GYM_CONTACT.phoneHref}
                    className="inline-flex items-center justify-center gap-2 bg-surface-container/90 hover:bg-primary-container text-primary border border-primary font-label text-sm font-bold px-6 py-3.5 rounded-sm uppercase tracking-wider transition-colors min-h-[48px]"
                  >
                    <Phone className="w-5 h-5" aria-hidden="true" />
                    <span>Call Now</span>
                  </a>
                </div>
              </div>

              {/* Right Realistic Bodybuilder Pose Card */}
              <div className="lg:col-span-6 flex items-center hero-float">
                <div className="motion-card relative w-full border border-outline-gold rounded-sm overflow-hidden bg-surface-container flex flex-col">
                  <div className="relative w-full aspect-[1156/534] bg-surface-container-low overflow-hidden">
                    <GymImage
                      src={GYM_IMAGES.heroBodybuilder}
                      alt="VN Fitness Spott athlete performing cable chest flys on the gym floor"
                      fallbackLabel="VN Fitness Spott"
                      loading="eager"
                      className="w-full h-full object-contain object-center"
                    />
                  </div>
                  <div className="border-t border-outline-gold/40 bg-surface-container p-4 md:p-5 flex items-end justify-between gap-3">
                    <div>
                      <span className="font-mono text-xs text-primary uppercase block tracking-wider">
                        Iron Discipline
                      </span>
                      <span className="font-headline text-[24px] md:text-[26px] leading-tight text-on-surface uppercase tracking-[0.6px]">
                        George Town&apos;s Lifting Floor
                      </span>
                    </div>
                    <span className="font-mono text-xs text-on-surface-variant whitespace-nowrap">
                      {GYM_CONTACT.hoursShort}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Infinite Athletic Marquee Strip */}
        <div
          aria-hidden="true"
          className="marquee-wrapper border-b border-outline bg-primary text-on-primary overflow-hidden py-2.5 select-none"
        >
          <div className="marquee-track font-headline text-lg sm:text-xl tracking-[2px] uppercase">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center shrink-0">
                {[
                  'Weight Training',
                  'Cardio Zone',
                  'Personal Coaching',
                  'Diet & Nutrition',
                  'Ladies Only Batch',
                  'Affordable Supplements',
                  'Open 7 Days',
                  'Near Mannady Metro',
                ].map((label) => (
                  <span key={`${dup}-${label}`} className="inline-flex items-center whitespace-nowrap">
                    <span className="px-5">{label}</span>
                    <span className="opacity-60">•</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* 4. Stats Section */}
        <Reveal>
          <StatsSection />
        </Reveal>

        {/* 5. Services Section (4 Cards) */}
        <section
          id="services"
          aria-labelledby="services-heading"
          className="border-b border-outline"
        >
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-20">
            <Reveal className="mb-8">
              <h2
                id="services-heading"
                className="font-headline text-[30px] md:text-[42px] leading-tight text-on-surface uppercase tracking-[0.8px]"
              >
                What You <span className="text-primary">Train With</span>
              </h2>
              <p className="font-body text-sm md:text-base text-on-surface-variant mt-1">
                Built for serious strength, conditioning, and real-world fat loss.
              </p>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
              {SERVICES.map((service, idx) => (
                <Reveal key={service.id} delay={idx * 65} className="flex">
                  <article className="motion-card w-full bg-surface-container border border-outline hover:border-outline-gold rounded-sm overflow-hidden flex flex-col">
                    <ServiceCardMedia service={service} />
                    <div className="p-4 md:p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <h3 className="font-headline text-[26px] leading-tight text-on-surface uppercase tracking-[0.6px]">
                          {service.title}
                        </h3>
                        <p className="font-body text-sm text-on-surface-variant mt-1.5 leading-relaxed">
                          {service.description}
                        </p>
                        {service.tagline && (
                          <p className="font-mono text-xs text-primary font-bold mt-2">
                            {service.tagline}
                          </p>
                        )}
                      </div>
                      <a
                        href="#enquiry"
                        onClick={() => handleSelectService(service.interestValue)}
                        className="font-mono text-xs text-primary hover:text-primary-bright uppercase tracking-wider inline-flex items-center gap-1 transition-colors"
                      >
                        Enquire for this →
                      </a>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 6. About Section */}
        <section
          id="about"
          aria-labelledby="about-heading"
          className="border-b border-outline"
        >
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <Reveal direction="left" className="lg:col-span-6">
                <div className="motion-card relative bg-surface-container p-2 border border-outline-gold rounded-sm -rotate-1">
                  <span className="absolute -top-3 left-4 z-10 bg-primary text-on-primary font-mono text-xs font-bold px-2.5 py-0.5 rounded-xs uppercase tape-label">
                    Since 2020
                  </span>
                  <div className="relative w-full h-44 sm:h-52 lg:h-60 bg-surface-container-high overflow-hidden rounded-xs">
                    <img
                      src={GYM_IMAGES.aboutFloor}
                      alt=""
                      aria-hidden="true"
                      className="absolute inset-0 w-full h-full object-cover blur-md scale-110 opacity-55 brightness-110"
                    />
                    <GymImage
                      src={GYM_IMAGES.aboutFloor}
                      alt="VN Fitness Spott storefront signboard in George Town, Chennai"
                      fallbackLabel="Since 2020"
                      className="relative w-full h-full object-contain brightness-120 contrast-105"
                    />
                  </div>
                </div>
              </Reveal>

              <Reveal direction="right" delay={90} className="lg:col-span-6 flex flex-col gap-6">
                <div>
                  <h2
                    id="about-heading"
                    className="font-headline text-[30px] md:text-[42px] leading-tight text-on-surface uppercase tracking-[0.8px]"
                  >
                    Built By <span className="text-primary">Stubbornness</span>
                  </h2>
                  <p className="font-body text-sm md:text-base text-on-surface-variant mt-2.5 text-pretty leading-relaxed">
                    Started in 2020 with six machines and a lot of stubbornness. Today VN
                    Fitness Spott is the heart of George Town&apos;s lifting crowd. No fancy
                    talk, no pressure. Just good equipment, honest coaching, and people who
                    push each other.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2.5">
                  {ABOUT_PILLARS.map((pillar) => (
                    <div
                      key={pillar.id}
                      className="motion-card flex items-center gap-3 bg-surface-container border border-outline hover:border-outline-gold p-3.5 rounded-sm"
                    >
                      <PillarIcon icon={pillar.icon} />
                      <span className="font-title text-sm md:text-base font-semibold text-on-surface">
                        {pillar.label}
                      </span>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* 7. Why Choose Us */}
        <section
          aria-labelledby="why-heading"
          className="border-b border-outline"
        >
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-16">
            <Reveal>
              <h2
                id="why-heading"
                className="font-headline text-[30px] md:text-[42px] leading-tight text-on-surface uppercase tracking-[0.8px] mb-5 md:mb-6"
              >
                Why Lifters <span className="text-primary">Stay Here</span>
              </h2>
            </Reveal>
            <div className="flex flex-wrap gap-2.5 md:gap-3">
              {WHY_CHOOSE_US.map((item, idx) => (
                <Reveal key={item} direction="scale" delay={idx * 55}>
                  <div className="motion-card inline-flex items-center gap-2 bg-surface-container border border-outline-gold px-3.5 py-2.5 rounded-sm font-label text-xs md:text-sm font-semibold text-on-surface">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                    <span>{item}</span>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 8. Trainers Section */}
        <Reveal>
          <TrainersSection />
        </Reveal>

        {/* 9. Pricing Section */}
        <Reveal>
          <PricingSection onSelectPlan={handleSelectPlan} />
        </Reveal>

        {/* 9b. Offers Section */}
        <Reveal>
          <OffersSection onSelectPlan={handleSelectPlan} />
        </Reveal>

        {/* 10. Transformations Slider */}
        <Reveal>
          <TransformationSlider />
        </Reveal>

        {/* 10b. Champions of Our Gym */}
        <Reveal>
          <ChampionsSection />
        </Reveal>

        {/* 11. Gallery & Lightbox */}
        <Reveal>
          <GalleryLightbox />
        </Reveal>

        {/* 12. Testimonials */}
        <section
          id="testimonials"
          aria-labelledby="testimonials-heading"
          className="border-b border-outline"
        >
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-20">
            <Reveal>
              <h2
                id="testimonials-heading"
                className="font-headline text-[30px] md:text-[42px] leading-tight text-on-surface uppercase tracking-[0.8px] mb-6 md:mb-8"
              >
                Member <span className="text-primary">Words</span>
              </h2>
            </Reveal>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {TESTIMONIALS.map((item, idx) => (
                <Reveal key={item.id} delay={idx * 45} className="flex">
                  <blockquote className="motion-card w-full bg-surface-container border border-outline hover:border-primary/60 p-4 rounded-sm flex flex-col gap-2">
                    <footer className="font-mono text-xs font-bold text-primary uppercase tracking-wider">
                      {item.author}
                    </footer>
                    <p className="font-body text-sm text-on-surface text-pretty leading-relaxed">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </blockquote>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 13. Enquiry Form */}
        <Reveal>
          <EnquiryForm
            selectedInterest={selectedInterest}
            selectedPlan={selectedPlan}
            onInterestChange={setSelectedInterest}
            onClearPlan={() => setSelectedPlan(null)}
          />
        </Reveal>

        {/* 14. Contact & Location */}
        <Reveal>
          <ContactSection />
        </Reveal>

        {/* 15. Final Banner */}
        <section className="bg-surface-container border-b border-outline">
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-14 md:py-20 text-center">
            <h2 className="font-headline text-[38px] md:text-[56px] leading-[1.02] text-on-surface uppercase tracking-[1px] mb-6 text-balance">
              Your Transformation <span className="text-primary">Starts Today.</span>
            </h2>
            <a
              href="#enquiry"
              className="gold-sheen-btn inline-flex items-center justify-center bg-primary hover:bg-primary-bright text-on-primary font-label font-bold text-sm px-8 py-3.5 rounded-sm uppercase tracking-wider transition-colors min-h-[48px]"
            >
              Join VN Fitness Spott
            </a>
          </div>
        </section>

        {/* 16. Footer with Pull-up Bar Animation */}
        <footer className="bg-surface">
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 md:py-12 flex flex-col items-center text-center gap-4">
            <svg
              viewBox="0 0 120 64"
              className="w-24 h-12 text-primary"
              aria-hidden="true"
            >
              <rect x="10" y="8" width="100" height="3" rx="1" fill="var(--color-on-surface)" />
              <g className="pullup-body">
                <circle cx="60" cy="24" r="5" fill="var(--color-primary)" />
                <path d="M50 32 L70 32 L67 48 L53 48 Z" fill="var(--color-on-surface)" />
                <line
                  x1="50"
                  y1="32"
                  x2="42"
                  y2="11"
                  stroke="var(--color-primary)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <line
                  x1="70"
                  y1="32"
                  x2="78"
                  y2="11"
                  stroke="var(--color-primary)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </g>
            </svg>

            <GymImage
              src={GYM_IMAGES.logo}
              alt={GYM_CONTACT.brandName}
              fallbackLabel="VN"
              className="h-14 w-auto rounded-xs border border-outline-gold object-contain"
            />

            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap justify-center gap-5 font-label text-xs text-on-surface-variant uppercase tracking-wider"
            >
              <a href="#about" className="hover:text-primary transition-colors">
                About
              </a>
              <a href="#services" className="hover:text-primary transition-colors">
                Services
              </a>
              <a href="#pricing" className="hover:text-primary transition-colors">
                Pricing
              </a>
              <a href="#contact" className="hover:text-primary transition-colors">
                Contact
              </a>
            </nav>

            <div className="flex items-center justify-center gap-3">
              <a
                href={GYM_CONTACT.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram VN Fitness Spott"
                title="Instagram"
                className="inline-flex items-center justify-center w-11 h-11 text-primary hover:bg-primary hover:text-on-primary bg-surface-container border border-outline-gold hover:border-primary rounded-sm transition-colors"
              >
                <Instagram className="w-5 h-5" aria-hidden="true" />
              </a>
              <a
                href={GYM_CONTACT.emailHref}
                aria-label="Email VN Fitness Spott"
                title="Email"
                className="inline-flex items-center justify-center w-11 h-11 text-primary hover:bg-primary hover:text-on-primary bg-surface-container border border-outline-gold hover:border-primary rounded-sm transition-colors"
              >
                <Mail className="w-5 h-5" aria-hidden="true" />
              </a>
            </div>

            <p className="font-mono text-xs text-on-surface-variant">
              © VN Fitness Spott · George Town, Chennai
            </p>
          </div>
        </footer>
      </main>

      {/* Floating Action Buttons (Call left + Pulsing WhatsApp right) */}
      <a
        href={GYM_CONTACT.phoneHref}
        aria-label="Call VN Fitness Spott"
        className="fixed bottom-4 left-4 z-30 inline-flex items-center gap-1.5 bg-surface-container hover:bg-primary-container border border-primary text-primary font-label text-xs font-bold px-4 py-3 rounded-full shadow-lg uppercase tracking-wider min-h-[44px] transition-colors"
      >
        <Phone className="w-4 h-4" aria-hidden="true" />
        <span>Call Now</span>
      </a>

      <a
        href={GYM_CONTACT.whatsappFloatingUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-4 right-4 z-30 w-13 h-13 flex items-center justify-center"
      >
        <span
          className="wa-pulse absolute inset-0 rounded-full bg-primary pointer-events-none"
          aria-hidden="true"
        />
        <span className="relative w-12 h-12 rounded-full bg-primary hover:bg-primary-bright text-on-primary flex items-center justify-center shadow-lg transition-colors">
          <MessageCircle className="w-6 h-6" aria-hidden="true" />
        </span>
      </a>

      {/* Vercel Web Analytics */}
      <Analytics />
    </div>
  );
}
