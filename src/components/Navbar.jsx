import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { BRAND, NAVIGATION } from '../data/brand.js';
import { MOTION_EASE_CSS } from '../motion/tokens.js';

export function Navbar({ onNavigate, overDarkHero = true }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  const useLightInk = overDarkHero && !isScrolled && !menuOpen;

  const handleLinkClick = (sectionId) => {
    setMenuOpen(false);
    onNavigate?.(sectionId);
  };

  return (
    <>
      <header
        data-scrolled={isScrolled ? 'true' : 'false'}
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-500 ${
          isScrolled || !overDarkHero || menuOpen
            ? 'border-b border-[#D8D2C7] bg-[#F4F1EA] text-[#1A1B1A]'
            : 'border-b border-transparent bg-transparent text-[#F4F1EA]'
        }`}
      >
        <nav
          aria-label="Primary"
          className="mx-auto flex h-20 max-w-[1360px] items-center justify-between px-5 sm:px-8 md:grid md:grid-cols-[1fr_auto_1fr] lg:px-12"
        >
          <a
            href="#top"
            onClick={(event) => {
              event.preventDefault();
              handleLinkClick('top');
            }}
            className="hero-nav-wordmark inline-flex min-h-[44px] items-center justify-self-start font-display text-2xl font-normal tracking-[0.22em] transition-opacity duration-300 hover:opacity-75"
          >
            {BRAND.monogram}
          </a>

          <ul className="hidden items-center justify-center gap-10 md:flex">
            {NAVIGATION.links.map((item) => (
              <li key={item.id} className="hero-nav-link">
                <a
                  href={`#${item.id}`}
                  onClick={(event) => {
                    event.preventDefault();
                    handleLinkClick(item.id);
                  }}
                  className={`tech-label relative inline-flex min-h-[44px] items-center transition-colors duration-300 after:absolute after:bottom-2.5 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:transition-transform after:duration-300 hover:after:scale-x-100 ${
                    useLightInk
                      ? 'text-[#F4F1EA]/90 hover:text-[#F4F1EA] after:bg-[#F4F1EA]'
                      : 'text-[#1A1B1A]/85 hover:text-[#1A1B1A] after:bg-[#9A7B56]'
                  }`}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-self-end gap-3">
            <a
              href={`#${NAVIGATION.cta.id}`}
              onClick={(event) => {
                event.preventDefault();
                handleLinkClick(NAVIGATION.cta.id);
              }}
              className={`hero-nav-cta tech-label hidden min-h-[44px] items-center border px-5 transition-colors duration-300 md:inline-flex ${
                useLightInk
                  ? 'border-[#F4F1EA]/55 text-[#F4F1EA] hover:border-[#F4F1EA] hover:bg-[#F4F1EA] hover:text-[#1A1B1A]'
                  : 'border-[#1A1B1A]/35 text-[#1A1B1A] hover:border-[#9A7B56] hover:bg-[#1A1B1A] hover:text-[#F4F1EA]'
              }`}
            >
              {NAVIGATION.cta.label}
            </a>

            <button
              type="button"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMenuOpen((prev) => !prev)}
              className={`inline-flex h-11 w-11 items-center justify-center border transition-colors duration-300 md:hidden ${
                useLightInk
                  ? 'border-[#F4F1EA]/45 text-[#F4F1EA]'
                  : 'border-[#D8D2C7] text-[#1A1B1A]'
              }`}
            >
              {menuOpen ? <X size={18} strokeWidth={1.35} /> : <Menu size={18} strokeWidth={1.35} />}
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.32, ease: MOTION_EASE_CSS }}
            className="fixed inset-0 z-30 flex flex-col justify-between bg-[#F4F1EA] px-6 pb-10 pt-28 text-[#1A1B1A] md:hidden"
          >
            <div className="space-y-2 border-t border-[#D8D2C7] pt-8">
              {[...NAVIGATION.links, NAVIGATION.cta].map((item, idx) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(event) => {
                    event.preventDefault();
                    handleLinkClick(item.id);
                  }}
                  className="flex min-h-[56px] items-center justify-between border-b border-[#D8D2C7] py-3 font-display text-3xl font-light tracking-[-0.02em] text-[#1A1B1A]"
                >
                  <span>{item.label}</span>
                  <span className="tech-label text-[#6B665E]">0{idx + 1}</span>
                </a>
              ))}
            </div>

            <div className="space-y-2 border-t border-[#D8D2C7] pt-5">
              <p className="tech-label text-[#6B665E]">{BRAND.projectName}</p>
              <p className="text-xs text-[#6B665E]">
                {BRAND.location} · {BRAND.developer}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
