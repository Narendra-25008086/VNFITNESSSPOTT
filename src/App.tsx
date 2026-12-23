import { useState } from 'react';
import {
  BadgeCheck,
  CheckCircle2,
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
  Star,
  UserCheck,
  Utensils,
} from 'lucide-react';
import { ChampionsSection } from './components/ChampionsSection';
import { ContactSection } from './components/ContactSection';
import { EnquiryForm } from './components/EnquiryForm';
import { GalleryLightbox } from './components/GalleryLightbox';
import { GymImage } from './components/GymImage';
import { Header } from './components/Header';
import { LoadingScreen } from './components/LoadingScreen';
import { OffersSection } from './components/OffersSection';
import { PricingSection } from './components/PricingSection';
import { StatsSection } from './components/StatsSection';
import { TrainersSection } from './components/TrainersSection';
import { TransformationSlider } from './components/TransformationSlider';
import {
  ABOUT_PILLARS,
  GYM_CONTACT,
  GYM_IMAGES,
  type InterestOption,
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

export default function App() {
  const [selectedInterest, setSelectedInterest] =
    useState<InterestOption>('Weight Training');
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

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
          <GymImage
            src={GYM_IMAGES.heroBg}
            alt="VN Fitness Spott lifting floor in George Town Chennai"
            fallbackLabel="VN Fitness Spott Floor"
            loading="eager"
            className="absolute inset-0 w-full h-full object-cover hero-bg-photo"
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-surface/90 via-surface/75 to-surface"
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 pt-8 pb-12 md:py-16 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              {/* Left Copy & CTAs */}
              <div className="lg:col-span-7 flex flex-col justify-center gap-6">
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
              <div className="lg:col-span-5 flex">
                <div className="relative w-full border border-outline-gold rounded-sm overflow-hidden bg-surface-container lg:rotate-1 flex flex-col">
                  <GymImage
                    src={GYM_IMAGES.heroBodybuilder}
                    alt="VN Fitness Spott athlete performing cable chest flys on the gym floor"
                    fallbackLabel="VN Fitness Spott"
                    loading="eager"
                    className="w-full h-80 sm:h-96 lg:h-full lg:min-h-[420px] object-cover object-top breathe-heavy"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-surface via-surface/80 to-transparent p-4 md:p-5 flex items-end justify-between gap-3">
                    <div>
                      <span className="font-mono text-xs text-primary uppercase block tracking-wider">
                        Iron Discipline
                      </span>
                      <span className="font-headline text-[26px] leading-tight text-on-surface uppercase tracking-[0.6px]">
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

        {/* 4. Stats Section */}
        <StatsSection />

        {/* 5. Services Section (4 Cards) */}
        <section
          id="services"
          aria-labelledby="services-heading"
          className="border-b border-outline"
        >
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-20">
            <div className="mb-8">
              <h2
                id="services-heading"
                className="font-headline text-[30px] md:text-[42px] leading-tight text-on-surface uppercase tracking-[0.8px]"
              >
                What You <span className="text-primary">Train With</span>
              </h2>
              <p className="font-body text-sm md:text-base text-on-surface-variant mt-1">
                Built for serious strength, conditioning, and real-world fat loss.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
              {SERVICES.map((service) => (
                <article
                  key={service.id}
                  className="bg-surface-container border border-outline hover:border-outline-gold rounded-sm overflow-hidden flex flex-col transition-colors"
                >
                  <div className="relative h-64 bg-surface-container-high overflow-hidden">
                    {service.imageFit === 'contain' ? (
                      <>
                        <img
                          src={service.image}
                          alt=""
                          aria-hidden="true"
                          className="absolute inset-0 w-full h-full object-cover object-top blur-md scale-110 opacity-35"
                        />
                        <GymImage
                          src={service.image}
                          alt={service.alt}
                          fallbackLabel={service.title}
                          className="relative w-full h-full object-contain"
                        />
                      </>
                    ) : (
                      <GymImage
                        src={service.image}
                        alt={service.alt}
                        fallbackLabel={service.title}
                        className="w-full h-full object-cover object-top"
                      />
                    )}
                    <span className="absolute top-3 right-3 bg-surface/90 text-primary p-2 rounded-sm border border-outline-gold z-10">
                      <ServiceIcon icon={service.icon} />
                    </span>
                  </div>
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
              <div className="lg:col-span-6">
                <div className="relative bg-surface-container p-2 border border-outline-gold rounded-sm -rotate-1">
                  <span className="absolute -top-3 left-4 z-10 bg-primary text-on-primary font-mono text-xs font-bold px-2.5 py-0.5 rounded-xs uppercase tape-label">
                    Since 2017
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
                      fallbackLabel="Since 2017"
                      className="relative w-full h-full object-contain brightness-120 contrast-105"
                    />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col gap-6">
                <div>
                  <h2
                    id="about-heading"
                    className="font-headline text-[30px] md:text-[42px] leading-tight text-on-surface uppercase tracking-[0.8px]"
                  >
                    Built By <span className="text-primary">Stubbornness</span>
                  </h2>
                  <p className="font-body text-sm md:text-base text-on-surface-variant mt-2.5 text-pretty leading-relaxed">
                    Started in 2017 with six machines and a lot of stubbornness. Today VN
                    Fitness Spott is the heart of George Town&apos;s lifting crowd. No fancy
                    talk, no pressure. Just good equipment, honest coaching, and people who
                    push each other.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2.5">
                  {ABOUT_PILLARS.map((pillar) => (
                    <div
                      key={pillar.id}
                      className="flex items-center gap-3 bg-surface-container border border-outline p-3.5 rounded-sm"
                    >
                      <PillarIcon icon={pillar.icon} />
                      <span className="font-title text-sm md:text-base font-semibold text-on-surface">
                        {pillar.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Why Choose Us */}
        <section
          aria-labelledby="why-heading"
          className="border-b border-outline"
        >
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-16">
            <h2
              id="why-heading"
              className="font-headline text-[30px] md:text-[42px] leading-tight text-on-surface uppercase tracking-[0.8px] mb-5 md:mb-6"
            >
              Why Lifters <span className="text-primary">Stay Here</span>
            </h2>
            <div className="flex flex-wrap gap-2.5 md:gap-3">
              {WHY_CHOOSE_US.map((item) => (
                <div
                  key={item}
                  className="inline-flex items-center gap-2 bg-surface-container border border-outline-gold px-3.5 py-2.5 rounded-sm font-label text-xs md:text-sm font-semibold text-on-surface"
                >
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 8. Trainers Section */}
        <TrainersSection />

        {/* 9. Pricing Section */}
        <PricingSection onSelectPlan={handleSelectPlan} />

        {/* 9b. Offers Section */}
        <OffersSection />

        {/* 10. Transformations Slider */}
        <TransformationSlider />

        {/* 10b. Champions of Our Gym */}
        <ChampionsSection />

        {/* 11. Gallery & Lightbox */}
        <GalleryLightbox />

        {/* 12. Testimonials */}
        <section
          id="testimonials"
          aria-labelledby="testimonials-heading"
          className="border-b border-outline"
        >
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-20">
            <h2
              id="testimonials-heading"
              className="font-headline text-[30px] md:text-[42px] leading-tight text-on-surface uppercase tracking-[0.8px] mb-6 md:mb-8"
            >
              Member <span className="text-primary">Words</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
              {TESTIMONIALS.map((item) => (
                <blockquote
                  key={item.id}
                  className="bg-surface-container border border-outline p-5 rounded-sm flex flex-col justify-between gap-4"
                >
                  <div>
                    <div
                      className="flex gap-1 text-primary mb-3"
                      aria-label={`${item.rating} out of 5 stars`}
                    >
                      {Array.from({ length: item.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-4 h-4 fill-primary text-primary"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <p className="font-body text-sm md:text-base text-on-surface text-pretty leading-relaxed">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>
                  <footer className="font-mono text-xs text-primary">
                    — {item.author}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>

        {/* 13. Enquiry Form */}
        <EnquiryForm
          selectedInterest={selectedInterest}
          selectedPlan={selectedPlan}
          onInterestChange={setSelectedInterest}
          onClearPlan={() => setSelectedPlan(null)}
        />

        {/* 14. Contact & Location */}
        <ContactSection />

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

            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href={GYM_CONTACT.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-mono text-xs text-primary hover:text-primary-bright border border-outline-gold hover:border-primary px-3.5 py-2 rounded-sm transition-colors"
              >
                <Instagram className="w-4 h-4" aria-hidden="true" />
                <span>{GYM_CONTACT.instagramHandle}</span>
              </a>
              <a
                href={GYM_CONTACT.emailHref}
                className="inline-flex items-center gap-2 font-mono text-xs text-primary hover:text-primary-bright border border-outline-gold hover:border-primary px-3.5 py-2 rounded-sm transition-colors"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>{GYM_CONTACT.email}</span>
              </a>
            </div>

            <p className="font-mono text-xs text-on-surface-variant">
              © VN Fitness Spott · George Town, Chennai
            </p>
          </div>
        </footer>
      </main>

      {/* Floating Mobile Action Buttons (Call left + Pulsing WhatsApp right) */}
      <a
        href={GYM_CONTACT.phoneHref}
        aria-label="Call VN Fitness Spott"
        className="lg:hidden fixed bottom-4 left-4 z-30 inline-flex items-center gap-1.5 bg-surface-container border border-primary text-primary font-label text-xs font-bold px-4 py-3 rounded-full shadow-lg uppercase tracking-wider min-h-[44px]"
      >
        <Phone className="w-4 h-4" aria-hidden="true" />
        <span>Call</span>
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
    </div>
  );
}
