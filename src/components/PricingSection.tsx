import { useState } from 'react';
import { CheckCircle2, Clock, Dumbbell, HeartPulse, Sparkles, UserCheck } from 'lucide-react';
import {
  ADMISSION_FEE,
  type InterestOption,
  MEMBERSHIP_CATEGORIES,
  type MembershipCategoryId,
} from '../data/gymData';

interface PricingSectionProps {
  onSelectPlan: (planName: string, price: string, interest: InterestOption) => void;
}

function CategoryIcon({ id }: { id: MembershipCategoryId }) {
  switch (id) {
    case 'gym':
      return <Dumbbell className="w-4 h-4 shrink-0" aria-hidden="true" />;
    case 'gym-cardio':
      return <HeartPulse className="w-4 h-4 shrink-0" aria-hidden="true" />;
    case 'ladies':
      return <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />;
    case 'personal-training':
      return <UserCheck className="w-4 h-4 shrink-0" aria-hidden="true" />;
  }
}

export function PricingSection({ onSelectPlan }: PricingSectionProps) {
  const [activeId, setActiveId] = useState<MembershipCategoryId>('gym');

  const activeCategory =
    MEMBERSHIP_CATEGORIES.find((cat) => cat.id === activeId) ?? MEMBERSHIP_CATEGORIES[0];

  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="border-b border-outline"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-20">
        {/* Heading + Admission Fee Callout */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="font-mono text-xs text-primary uppercase tracking-wider block mb-1.5">
              Unisex A/C Gym · Get Fit For Life
            </span>
            <h2
              id="pricing-heading"
              className="font-headline text-[30px] md:text-[42px] leading-tight text-on-surface uppercase tracking-[0.8px]"
            >
              Membership <span className="text-primary">Plans</span>
            </h2>
            <p className="font-body text-sm md:text-base text-on-surface-variant mt-1">
              Choose your program — Gym, Gym &amp; Cardio, Ladies Only, or Personal Training.
            </p>
          </div>

          <div className="self-start md:self-auto bg-surface-container-high border border-outline-gold px-4 py-2.5 rounded-sm flex items-center gap-3">
            <span className="font-mono text-[11px] text-on-surface-variant uppercase tracking-wider">
              Admission Fee
            </span>
            <span className="font-stat text-[26px] leading-none text-primary tabular-nums">
              {ADMISSION_FEE}
            </span>
          </div>
        </div>

        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="Membership categories"
          className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 mb-6"
        >
          {MEMBERSHIP_CATEGORIES.map((category) => {
            const isActive = category.id === activeId;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                id={`tab-${category.id}`}
                aria-selected={isActive}
                aria-controls={`panel-${category.id}`}
                onClick={() => setActiveId(category.id)}
                className={`inline-flex items-center justify-center gap-2 px-3 py-3 rounded-sm font-label text-xs md:text-sm font-bold uppercase tracking-wider border transition-colors cursor-pointer min-h-[48px] ${
                  isActive
                    ? 'bg-primary text-on-primary border-primary gold-sheen-btn'
                    : 'bg-surface-container text-on-surface-variant hover:text-primary hover:border-outline-gold border-outline'
                }`}
              >
                <CategoryIcon id={category.id} />
                <span>{category.tabLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Active Category Panel */}
        <div
          role="tabpanel"
          id={`panel-${activeCategory.id}`}
          aria-labelledby={`tab-${activeCategory.id}`}
        >
          {/* Category Info & Timing Strip */}
          <div className="bg-surface-container border border-outline-gold rounded-sm p-4 md:p-5 mb-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div>
              <h3 className="font-headline text-[24px] leading-tight text-on-surface uppercase tracking-[0.6px]">
                {activeCategory.title}
              </h3>
              <p className="font-body text-sm text-on-surface-variant mt-0.5">
                {activeCategory.subtitle}
              </p>
            </div>
            <div className="inline-flex items-start sm:items-center gap-2 font-mono text-xs text-primary shrink-0">
              <Clock className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
              <span>{activeCategory.timing}</span>
            </div>
          </div>

          {/* 4-Card Plan Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
            {activeCategory.plans.map((plan) => (
              <article
                key={plan.id}
                className={`relative bg-surface-container rounded-sm p-5 md:p-6 flex flex-col justify-between gap-5 ${
                  plan.popular
                    ? 'border-2 border-primary popular-pulse'
                    : 'border border-outline hover:border-outline-gold transition-colors'
                }`}
              >
                {plan.popular && (
                  <span className="absolute -top-3 left-4 bg-primary text-on-primary font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-xs uppercase tracking-wider">
                    Most Popular
                  </span>
                )}

                <div>
                  <div className="flex items-start justify-between gap-2 pt-1">
                    <div>
                      <h4 className="font-headline text-[26px] leading-tight text-on-surface uppercase tracking-[0.6px]">
                        {plan.name}
                      </h4>
                      <span className="font-mono text-[11px] text-on-surface-variant uppercase block">
                        {plan.durationLabel}
                      </span>
                    </div>
                    {plan.savings && (
                      <span className="font-mono text-[11px] text-secondary font-bold uppercase whitespace-nowrap pt-1">
                        {plan.savings}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="font-stat text-[40px] md:text-[44px] leading-none text-primary tabular-nums">
                      {plan.price}
                    </span>
                  </div>
                  {plan.perMonth && (
                    <span className="font-mono text-[11px] text-on-surface-variant block mt-1">
                      {plan.perMonth}
                    </span>
                  )}

                  <p className="font-body text-sm text-on-surface-variant mt-3.5 leading-relaxed">
                    {plan.description}
                  </p>
                </div>

                <a
                  href="#enquiry"
                  onClick={() =>
                    onSelectPlan(
                      `${activeCategory.tabLabel} – ${plan.name}`,
                      plan.price,
                      plan.interestValue
                    )
                  }
                  className={`w-full text-center font-label text-sm font-bold py-3.5 rounded-sm uppercase tracking-wider transition-colors min-h-[46px] flex items-center justify-center ${
                    plan.popular
                      ? 'gold-sheen-btn bg-primary hover:bg-primary-bright text-on-primary'
                      : 'bg-surface-container-high hover:bg-primary-container text-primary border border-primary'
                  }`}
                >
                  Enquire Now
                </a>
              </article>
            ))}
          </div>

          {/* Personal Training Highlights (shown when Personal Training tab is active) */}
          {activeCategory.highlights && (
            <div className="mt-6 bg-surface-container-high border border-outline-gold p-4 md:p-5 rounded-sm">
              <span className="font-mono text-xs text-primary uppercase tracking-wider block mb-3">
                What Our Coaches Help You With
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                {activeCategory.highlights.map((item) => (
                  <div
                    key={item}
                    className="inline-flex items-center gap-2 font-label text-xs text-on-surface font-semibold"
                  >
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Summary Strip */}
        <div className="mt-6 bg-surface-container-high border border-outline p-4 md:p-5 rounded-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <span className="font-mono text-xs text-primary uppercase tracking-wider">
            Good To Know
          </span>
          <p className="font-body text-sm text-on-surface-variant">
            One-time admission fee of <strong className="text-primary">{ADMISSION_FEE}</strong>{' '}
            applies to all new memberships · Dedicated Ladies batch:{' '}
            <strong className="text-on-surface">11:00 AM – 3:30 PM</strong>
          </p>
        </div>
      </div>
    </section>
  );
}
