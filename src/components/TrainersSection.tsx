import { useState } from 'react';
import { ChevronDown, ChevronUp, MessageCircle } from 'lucide-react';
import { GYM_CONTACT, TRAINERS } from '../data/gymData';
import { GymImage } from './GymImage';

export function TrainersSection() {
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});

  const toggleTrainer = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="trainers"
      aria-labelledby="trainers-heading"
      className="border-b border-outline"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-20">
        <h2
          id="trainers-heading"
          className="font-headline text-[30px] md:text-[42px] leading-tight text-on-surface uppercase tracking-[0.8px] mb-1"
        >
          Your <span className="text-primary">Coaches</span>
        </h2>
        <p className="font-body text-sm md:text-base text-on-surface-variant mb-6 md:mb-8">
          Tap a coach to see credentials and focus.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 items-start max-w-4xl mx-auto">
          {TRAINERS.map((trainer) => {
            const isOpen = Boolean(openIds[trainer.id]);
            const waText = encodeURIComponent(
              `Hi VN Fitness Spott, I'd like to book a training session enquiry with ${trainer.name} (${trainer.role}).`
            );
            return (
              <div
                key={trainer.id}
                className={`bg-surface-container border rounded-sm overflow-hidden transition-colors ${
                  isOpen ? 'border-primary' : 'border-outline hover:border-primary'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleTrainer(trainer.id)}
                  aria-expanded={isOpen}
                  aria-controls={`trainer-bio-${trainer.id}`}
                  className="w-full text-left flex items-center md:flex-col md:items-stretch gap-4 md:gap-0 p-3 md:p-0 cursor-pointer"
                >
                  <div className="relative w-24 h-28 md:w-full md:h-[420px] overflow-hidden rounded-xs md:rounded-none shrink-0 bg-surface-container-high">
                    <img
                      src={trainer.image}
                      alt=""
                      aria-hidden="true"
                      className="hidden md:block absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-35 pointer-events-none"
                    />
                    <GymImage
                      src={trainer.image}
                      alt={trainer.alt}
                      fallbackLabel={trainer.name}
                      className="relative w-full h-full object-contain object-center"
                    />
                  </div>
                  <div className="flex-1 min-w-0 md:p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-headline text-[26px] leading-tight text-on-surface uppercase tracking-[0.6px]">
                          {trainer.name}
                        </h3>
                        <p className="font-label text-xs text-primary uppercase tracking-wider mt-0.5">
                          {trainer.role}
                        </p>
                      </div>
                      <span className="text-on-surface-variant shrink-0 mt-1" aria-hidden="true">
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-primary" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </span>
                    </div>
                    <span className="font-mono text-xs text-on-surface-variant mt-2 inline-block">
                      {isOpen ? 'Hide bio −' : 'Tap for bio +'}
                    </span>
                  </div>
                </button>

                {isOpen && (
                  <div
                    id={`trainer-bio-${trainer.id}`}
                    className="px-4 pb-4 pt-3 border-t border-outline bg-surface-container-high"
                  >
                    <p className="font-mono text-[11px] text-primary uppercase mb-1.5">
                      {trainer.certification} · {trainer.experience}
                    </p>
                    <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                      {trainer.bio}
                    </p>
                    {trainer.highlights && trainer.highlights.length > 0 && (
                      <ul className="mt-2.5 space-y-1.5 font-body text-xs text-on-surface">
                        {trainer.highlights.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <span className="text-primary font-bold leading-none mt-0.5">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {trainer.motto && (
                      <p className="mt-3 font-mono text-[11px] text-primary font-bold tracking-wider">
                        {trainer.motto}
                      </p>
                    )}
                    <a
                      href={`https://wa.me/${GYM_CONTACT.whatsappNumber}?text=${waText}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 font-label text-xs font-bold uppercase tracking-wider text-primary hover:text-primary-bright transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      Book session enquiry
                    </a>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
