import { ExternalLink, Instagram, MapPin, MessageCircle, Phone } from 'lucide-react';
import { GYM_CONTACT } from '../data/gymData';

export function ContactSection() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="border-b border-outline"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-20">
        <h2
          id="contact-heading"
          className="font-headline text-[30px] md:text-[42px] leading-tight text-on-surface uppercase tracking-[0.8px] mb-6 md:mb-8"
        >
          Find <span className="text-primary">The Gym</span>
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6 items-stretch">
          {/* Address & Hours Card */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-4">
            <div className="bg-surface-container border border-outline-gold rounded-sm p-5 md:p-6 flex-1">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-xs text-primary uppercase block tracking-wider">
                    {GYM_CONTACT.landmark}
                  </span>
                  <p className="font-body text-sm md:text-base text-on-surface mt-2 leading-relaxed">
                    {GYM_CONTACT.address}
                  </p>
                  <div className="font-body text-sm text-on-surface-variant mt-3 space-y-1">
                    <p>
                      <strong className="text-on-surface">Open 7 Days:</strong>{' '}
                      {GYM_CONTACT.timings}
                    </p>
                    <p>
                      <strong className="text-on-surface">{GYM_CONTACT.ladiesTimings}</strong>
                    </p>
                    <p>
                      <strong className="text-on-surface">{GYM_CONTACT.sundayTimings}</strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 mt-3">
                    <span className="font-mono text-xs text-primary uppercase tracking-wider">
                      Phone / WhatsApp:
                    </span>
                    <a
                      href={GYM_CONTACT.phoneHref}
                      aria-label="Call VN Fitness Spott"
                      className="inline-flex items-center justify-center w-8 h-8 rounded-sm border border-outline-gold bg-surface-container-high text-primary hover:bg-primary hover:text-on-primary transition-colors"
                    >
                      <Phone className="w-4 h-4" aria-hidden="true" />
                    </a>
                    <a
                      href={GYM_CONTACT.whatsappVisitUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="WhatsApp VN Fitness Spott"
                      className="inline-flex items-center justify-center w-8 h-8 rounded-sm border border-outline-gold bg-surface-container-high text-primary hover:bg-primary hover:text-on-primary transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    </a>
                  </div>
                  <p className="font-mono text-xs text-on-surface-variant mt-1.5">
                    Instagram:{' '}
                    <a
                      href={GYM_CONTACT.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      {GYM_CONTACT.instagramHandle}
                    </a>
                  </p>
                  <p className="font-mono text-xs text-on-surface-variant mt-1.5">
                    Email:{' '}
                    <a
                      href={GYM_CONTACT.emailHref}
                      className="text-primary hover:underline break-all"
                    >
                      {GYM_CONTACT.email}
                    </a>
                  </p>
                </div>
                <MapPin
                  className="w-8 h-8 text-primary shrink-0"
                  fill="rgba(245, 184, 0, 0.2)"
                  aria-hidden="true"
                />
              </div>
            </div>

            {/* 4-Button Action Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 md:gap-3">
              <a
                href={GYM_CONTACT.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 bg-surface-container border border-outline hover:border-primary text-on-surface font-label text-xs font-semibold py-3.5 px-2 rounded-sm text-center uppercase tracking-wider transition-colors min-h-[44px]"
              >
                <ExternalLink className="w-3.5 h-3.5 hidden sm:inline" aria-hidden="true" />
                Directions
              </a>
              <a
                href={GYM_CONTACT.whatsappContactUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="gold-sheen-btn inline-flex items-center justify-center gap-1.5 bg-primary hover:bg-primary-bright text-on-primary font-label text-xs font-bold py-3.5 px-2 rounded-sm text-center uppercase tracking-wider transition-colors min-h-[44px]"
              >
                <MessageCircle className="w-3.5 h-3.5 hidden sm:inline" aria-hidden="true" />
                WhatsApp
              </a>
              <a
                href={GYM_CONTACT.phoneHref}
                className="inline-flex items-center justify-center gap-1.5 bg-surface-container border border-primary hover:bg-primary-container text-primary font-label text-xs font-bold py-3.5 px-2 rounded-sm text-center uppercase tracking-wider transition-colors min-h-[44px]"
              >
                <Phone className="w-3.5 h-3.5 hidden sm:inline" aria-hidden="true" />
                Call Now
              </a>
              <a
                href={GYM_CONTACT.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 bg-surface-container border border-outline-gold hover:border-primary hover:text-primary text-on-surface font-label text-xs font-semibold py-3.5 px-2 rounded-sm text-center uppercase tracking-wider transition-colors min-h-[44px]"
              >
                <Instagram className="w-3.5 h-3.5 hidden sm:inline" aria-hidden="true" />
                Instagram
              </a>
            </div>
          </div>

          {/* Stylized Dark-and-Gold George Town Location Map Card */}
          <a
            href={GYM_CONTACT.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open VN Fitness Spott on Google Maps"
            className="lg:col-span-6 relative min-h-[220px] bg-[var(--map-bg)] border border-outline hover:border-primary rounded-sm overflow-hidden flex items-center justify-center group transition-colors"
          >
            <svg
              viewBox="0 0 600 320"
              className="w-full h-full"
              preserveAspectRatio="xMidYMid meet"
              aria-hidden="true"
            >
              <rect width="600" height="320" fill="var(--map-bg)" />

              {/* Subtle city blocks matching real layout */}
              <g fill="var(--map-block)" stroke="var(--map-block-stroke)" strokeWidth="1">
                {/* East side of Prakasam Road / Broadway */}
                <rect x="348" y="8" width="236" height="58" rx="2" />
                <rect x="342" y="76" width="242" height="56" rx="2" />
                <rect x="333" y="142" width="251" height="54" rx="2" />
                <rect x="323" y="208" width="261" height="52" rx="2" />
                <rect x="314" y="270" width="270" height="44" rx="2" />
                {/* Northwest corner block (VN Fitness Spott) */}
                <rect x="198" y="14" width="118" height="72" rx="2" stroke="var(--color-outline-gold)" fill="var(--map-gym-fill)" />
                <rect x="28" y="14" width="150" height="68" rx="2" />
                {/* Southwest blocks along P V Iyer St & Metro approach */}
                <rect x="52" y="122" width="90" height="42" rx="2" />
                <rect x="158" y="122" width="60" height="32" rx="2" />
                <rect x="118" y="190" width="62" height="68" rx="2" />
              </g>

              {/* Metro / Bus bay loop road southwest of Prakasam Road */}
              <path
                d="M312 152 Q265 130 225 148 Q198 162 195 208 L184 320"
                stroke="var(--map-minor-road)"
                strokeWidth="12"
                fill="none"
              />
              <path
                d="M150 110 L122 320"
                stroke="var(--map-minor-road)"
                strokeWidth="10"
                fill="none"
              />

              {/* P V Iyer St (runs horizontally west from Prakasam Road) */}
              <path
                d="M0 90 L322 104"
                stroke="var(--map-road)"
                strokeWidth="13"
                fill="none"
              />

              {/* Broadway / Prakasam Road (runs NNE → SSW) */}
              <path
                d="M336 0 L286 320"
                stroke="var(--map-road)"
                strokeWidth="22"
                fill="none"
              />

              {/* Subtle center dashed lane on Prakasam Road */}
              <path
                d="M336 0 L286 320"
                stroke="var(--map-lane)"
                strokeWidth="1.5"
                strokeDasharray="6 8"
                fill="none"
              />

              {/* Street Labels (clear of walking route) */}
              <text
                x="110"
                y="102"
                fill="var(--map-label)"
                fontFamily="Space Mono, monospace"
                fontSize="10.5"
                transform="rotate(2.6 110 102)"
              >
                P V IYER ST
              </text>
              <text
                x="352"
                y="24"
                fill="var(--map-label-muted)"
                fontFamily="Space Mono, monospace"
                fontSize="9.5"
                transform="rotate(-81 352 24)"
              >
                BROADWAY
              </text>
              <text
                x="338"
                y="214"
                fill="var(--map-label)"
                fontFamily="Space Mono, monospace"
                fontSize="10.5"
                transform="rotate(-81 338 214)"
              >
                PRAKASAM ROAD
              </text>

              {/* Walking Route: Straight North up Prakasam Road directly to the building entrance */}
              <path
                d="M276 258 L292 258 L320 72 L308 70"
                stroke="var(--map-accent)"
                strokeWidth="3"
                strokeDasharray="5 4"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              {/* Directional Arrowhead pointing straight into the Prakasam Road entrance */}
              <polygon points="301,69 313,64 311,76" fill="var(--map-accent)" />

              {/* Mannadi Metro Station Marker (south-southwest beside Prakasam Rd) */}
              <circle cx="272" cy="258" r="14" fill="var(--map-accent)" fillOpacity="0.16" />
              <circle cx="272" cy="258" r="7" fill="var(--map-card-bg)" stroke="var(--map-accent)" strokeWidth="2.5" />
              <rect
                x="88"
                y="244"
                width="166"
                height="28"
                rx="3"
                fill="var(--map-card-bg)"
                stroke="var(--color-outline)"
                strokeWidth="1.2"
              />
              <text
                x="171"
                y="262"
                textAnchor="middle"
                fill="var(--map-card-text)"
                fontFamily="Space Mono, monospace"
                fontSize="10"
              >
                MANNADI METRO STATION
              </text>

              {/* VN Fitness Spott Gold Pin (Prakasam Road entrance of the same corner building) */}
              <circle cx="288" cy="64" r="21" fill="var(--map-accent)" fillOpacity="0.2" />
              <circle cx="288" cy="64" r="9.5" fill="var(--map-accent)" />
              <circle cx="288" cy="64" r="3.6" fill="var(--map-pin-center)" />

              {/* Leader line to label card */}
              <line x1="298" y1="62" x2="352" y2="54" stroke="var(--map-accent)" strokeWidth="1.5" />

              <rect
                x="352"
                y="34"
                width="196"
                height="38"
                rx="3"
                fill="var(--map-card-bg)"
                stroke="var(--map-accent)"
                strokeWidth="1.5"
              />
              <text
                x="364"
                y="52"
                fill="var(--map-accent)"
                fontFamily="Bebas Neue, sans-serif"
                fontSize="16"
                letterSpacing="1"
              >
                VN FITNESS SPOTT
              </text>
              <text
                x="364"
                y="65"
                fill="var(--map-label)"
                fontFamily="Space Mono, monospace"
                fontSize="8.8"
              >
                #179 · PRAKASAM RD · 2ND FL
              </text>

              {/* Subtle North compass indicator */}
              <g transform="translate(28, 30)">
                <circle r="13" fill="var(--map-card-bg)" stroke="var(--color-outline)" strokeWidth="1" />
                <polygon points="0,-9 -3.5,1 0,-1 3.5,1" fill="var(--map-accent)" />
                <text
                  y="9"
                  textAnchor="middle"
                  fill="var(--map-label)"
                  fontFamily="Space Mono, monospace"
                  fontSize="7"
                >
                  N
                </text>
              </g>
            </svg>

            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 bg-surface/90 border border-outline-gold text-primary font-mono text-[11px] uppercase px-2.5 py-1 rounded-xs group-hover:bg-primary group-hover:text-on-primary transition-colors">
              Open Maps
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
