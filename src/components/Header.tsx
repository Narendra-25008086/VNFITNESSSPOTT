import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import {
  GYM_CONTACT,
  GYM_IMAGES,
  HIGHLIGHT_MENU_ITEMS,
  NAV_ITEMS,
} from '../data/gymData';
import { DumbbellThemePull } from './DumbbellThemePull';
import { GymImage } from './GymImage';

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [highlightsOpen, setHighlightsOpen] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const updateScroll = () => {
      const h = document.documentElement;
      const total = h.scrollHeight - h.clientHeight;
      const pct = total > 0 ? (h.scrollTop / total) * 100 : 0;
      setScrollPct(Math.min(100, Math.max(0, pct)));
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  useEffect(() => {
    if (!highlightsOpen && !menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setHighlightsOpen(false);
        setMenuOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (
        highlightsOpen &&
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setHighlightsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onClickOutside);
    };
  }, [highlightsOpen, menuOpen]);

  const closeAll = () => {
    setMenuOpen(false);
    setHighlightsOpen(false);
  };

  return (
    <>
      {/* Scroll progress bar with running athlete silhouette */}
      <div
        className="fixed top-0 left-0 right-0 z-40 h-1 bg-surface-container-high pointer-events-none"
        aria-hidden="true"
      >
        <div
          className="h-full bg-primary relative transition-[width] duration-75"
          style={{ width: `${scrollPct}%` }}
        >
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4 text-primary-bright absolute -right-2 -top-1.5"
            aria-hidden="true"
          >
            <path
              fill="currentColor"
              d="M13.5 5.5c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zM9.8 8.9L7 23h2.1l1.8-8 2.1 2v6h2v-7.5l-2.1-2 .6-3C14.8 12 16.8 13 19 13v-2c-1.9 0-3.5-1-4.3-2.4l-1-1.6c-.4-.6-1-1-1.7-1-.3 0-.5.1-.8.1L6 8.3V13h2V9.6l1.8-.7"
            />
          </svg>
        </div>
      </div>

      {/* Sticky Header */}
      <header className="sticky top-1 z-30 bg-surface/92 backdrop-blur-md border-b border-outline">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-5">
          {/* Brand Zone */}
          <a
            href="#home"
            onClick={closeAll}
            className="flex items-center gap-2 sm:gap-2.5 shrink-0 whitespace-nowrap min-w-0"
          >
            <GymImage
              src={GYM_IMAGES.logoIcon}
              alt={GYM_CONTACT.brandName}
              fallbackLabel="VN"
              loading="eager"
              className="h-9 w-9 sm:h-10 sm:w-10 rounded-xs border border-outline-gold object-contain shrink-0"
            />
            <span className="flex flex-col sm:flex-row sm:items-baseline sm:gap-2 min-w-0">
              <span className="font-headline text-lg sm:text-xl leading-none text-on-surface tracking-wider uppercase whitespace-nowrap">
                VN Fitness <span className="text-primary">Spott</span>
              </span>
              <span className="font-mono text-[10px] sm:text-[11px] leading-tight text-on-surface-variant xl:hidden">
                {GYM_CONTACT.locationShort}
              </span>
            </span>
          </a>

          {/* Desktop Navigation Links (xl+ avoids crowding on tablets/small laptops) */}
          <nav
            aria-label="Primary navigation"
            className="hidden xl:flex items-center gap-5"
          >
            {NAV_ITEMS.filter((item) => item.label !== 'Home').map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="font-label text-xs font-semibold uppercase tracking-wider text-on-surface-variant hover:text-primary transition-colors whitespace-nowrap shrink-0 relative py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-0 after:h-[1.5px] after:bg-primary hover:after:w-full after:transition-all"
              >
                {item.label}
              </a>
            ))}

            {/* Highlights Dropdown Menu */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setHighlightsOpen((prev) => !prev)}
                aria-expanded={highlightsOpen}
                aria-haspopup="menu"
                aria-controls="highlights-dropdown-menu"
                className="inline-flex items-center gap-1 font-label text-xs font-semibold uppercase tracking-wider text-primary hover:text-primary-bright border border-outline-gold hover:border-primary bg-surface-container/80 px-3 py-1.5 rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Explore</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    highlightsOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {highlightsOpen && (
                <div
                  id="highlights-dropdown-menu"
                  role="menu"
                  aria-label="Featured sections"
                  className="absolute right-0 mt-2 w-60 bg-surface-container border border-outline-gold rounded-sm shadow-2xl py-1.5 z-50"
                >
                  {HIGHLIGHT_MENU_ITEMS.map((item) => (
                    <a
                      key={item.href}
                      role="menuitem"
                      href={item.href}
                      onClick={closeAll}
                      className={`block px-4 py-2.5 font-label text-xs font-semibold uppercase tracking-wider transition-colors hover:bg-surface-container-high ${
                        item.accent
                          ? 'text-primary border-t border-outline mt-1 pt-2.5'
                          : 'text-on-surface hover:text-primary'
                      }`}
                    >
                      {item.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Actions Zone */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href="#enquiry"
              onClick={closeAll}
              className="gold-sheen-btn bg-primary hover:bg-primary-bright text-on-primary font-label text-[11px] sm:text-xs font-bold px-3 sm:px-4 py-2.5 rounded-sm uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors"
            >
              Join Now
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu-drawer"
              className="xl:hidden w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center bg-surface-container border border-outline hover:border-primary rounded-sm text-on-surface transition-colors cursor-pointer"
            >
              {menuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Navigation Drawer */}
        {menuOpen && (
          <nav
            id="mobile-menu-drawer"
            aria-label="Mobile navigation"
            className="xl:hidden bg-surface-container border-t border-outline-gold px-4 sm:px-6 py-4 max-h-[calc(100dvh-4.5rem)] overflow-y-auto"
          >
            <div className="max-w-3xl mx-auto flex flex-col gap-4">
              <div>
                <p className="font-mono text-[11px] text-primary uppercase tracking-wider mb-2">
                  Explore Sections
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {HIGHLIGHT_MENU_ITEMS.map((item) => (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        onClick={closeAll}
                        className={`block py-2.5 px-3 rounded-xs border transition-colors font-label text-xs sm:text-sm font-semibold uppercase tracking-wider ${
                          item.accent
                            ? 'bg-primary text-on-primary border-primary hover:bg-primary-bright'
                            : 'bg-surface-container-high border-outline hover:border-outline-gold text-on-surface hover:text-primary'
                        }`}
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-outline pt-3">
                <p className="font-mono text-[11px] text-on-surface-variant uppercase tracking-wider mb-2">
                  Main Menu
                </p>
                <ul className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 font-headline text-[22px] sm:text-[24px] leading-tight uppercase tracking-wider">
                  {NAV_ITEMS.map((item) => (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        onClick={closeAll}
                        className={`block py-2 px-2 rounded-xs transition-colors hover:bg-surface-container-high hover:text-primary ${
                          item.accent ? 'text-primary' : 'text-on-surface'
                        }`}
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </nav>
        )}
      </header>

      {/* Hanging Dumbbell Pull-Cord Theme Switch */}
      <DumbbellThemePull hidden={menuOpen} />
    </>
  );
}
