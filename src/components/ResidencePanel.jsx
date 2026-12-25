import { ArrowUpRight, FileText } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { MOTION_EASE_CSS } from '../motion/tokens.js';
import FocusLens from './FocusLens.jsx';

/**
 * Shared architectural dossier view for all three villa typologies.
 * Motion owns all tab enter/exit transitions inside this panel (zero GSAP overlap).
 */
export function ResidencePanel({
  residence,
  hasSwitched = false,
  onEnquire,
}) {
  const prefersReducedMotion = useReducedMotion();

  const photoTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.62, ease: MOTION_EASE_CSS };

  const contentTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.56, ease: MOTION_EASE_CSS };

  const specTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.58, delay: 0.05, ease: MOTION_EASE_CSS };

  const quickExit = prefersReducedMotion
    ? { opacity: 0, transition: { duration: 0 } }
    : { opacity: 0, transition: { duration: 0.24, ease: MOTION_EASE_CSS } };

  const quickExitUp = prefersReducedMotion
    ? { opacity: 0, transition: { duration: 0 } }
    : { opacity: 0, y: -6, transition: { duration: 0.24, ease: MOTION_EASE_CSS } };

  return (
    <motion.div
      id={`residence-panel-${residence.id}`}
      role="tabpanel"
      aria-labelledby={`residence-tab-${residence.id}`}
      tabIndex={0}
      initial={prefersReducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={quickExit}
      transition={contentTransition}
      className="grid gap-8 pt-8 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A7B56] lg:grid-cols-[44fr_56fr] lg:items-start lg:gap-14 xl:gap-18 xl:pt-10"
    >
      {/* Photograph Column — first on mobile, right side (56%) on desktop */}
      <div className="order-1 lg:order-2">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={quickExit}
          transition={photoTransition}
          className="cursor-zone relative aspect-[16/10] w-full overflow-hidden bg-[#EAE4D8]"
        >
          <FocusLens
            key={residence.id}
            src={residence.image}
            alt={residence.imageAlt}
            imgWidth={residence.width}
            imgHeight={residence.height}
            loading={hasSwitched ? 'eager' : 'lazy'}
            decoding="async"
            fillParent={true}
            radius={0}
            showBadge={false}
            zoom={1.88}
            diameter={180}
            refraction={0.42}
            dispersion={0.2}
            softness={0.15}
          />
        </motion.div>

        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-4 border-t border-[#D8D2C7] pt-3.5">
          <p className="tech-label text-[#1A1B1A]">
            {residence.tabIndexLabel} / {residence.name}
          </p>
          <p className="tech-label text-[#6B665E]">
            Conceptual Reference · {residence.configuration}
          </p>
        </div>
      </div>

      {/* Dossier Typography & Specifications Column — left side (43%) on desktop */}
      <div className="order-2 flex flex-col justify-between lg:order-1">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={quickExitUp}
          transition={contentTransition}
        >
          <div className="flex flex-wrap items-center gap-3 text-[#6B665E]">
            <span className="tech-label text-[#6B665E]">
              Typology {residence.tabIndexLabel}
            </span>
            <span aria-hidden="true" className="h-px w-5 bg-[#9A7B56]" />
            <span className="tech-label text-[#1A1B1A]" data-testid="residence-configuration">
              {residence.configuration}
            </span>
          </div>

          <h3
            data-testid="residence-name"
            className="mt-4 font-display text-[clamp(2.15rem,3.4vw,3.15rem)] font-light leading-[1.06] tracking-[-0.025em] text-[#1A1B1A]"
          >
            {residence.name}
          </h3>
        </motion.div>

        {/* Indicative Pricing & Availability — Primary Dossier Readout */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={quickExitUp}
          transition={specTransition}
          className="mt-6 grid grid-cols-2 gap-5 border-b border-t border-[#D8D2C7] py-4 sm:gap-6 sm:py-5"
        >
          <div>
            <p className="text-xs tracking-[0.02em] text-[#6B665E]">Indicative Price</p>
            <p
              data-testid="residence-price"
              className="mt-1.5 whitespace-nowrap font-display text-[1.35rem] font-light leading-tight tracking-[-0.02em] text-[#1A1B1A] sm:text-[1.5rem] xl:text-[1.6rem]"
            >
              {residence.indicativePrice}
            </p>
          </div>

          <div className="border-l border-[#D8D2C7] pl-5 sm:pl-6">
            <p className="text-xs tracking-[0.02em] text-[#6B665E]">Illustrative Availability</p>
            <p
              data-testid="residence-availability"
              className="mt-2 font-mono text-sm tracking-[0.08em] text-[#1A1B1A] uppercase sm:text-base"
            >
              {residence.availability}
            </p>
          </div>
        </motion.div>

        {/* Plot & Built-Up Areas — Technical Specification Ledger */}
        <motion.dl
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={quickExitUp}
          transition={specTransition}
          className="grid grid-cols-2 gap-5 border-b border-[#D8D2C7] py-4 sm:gap-6"
        >
          <div>
            <dt className="text-xs tracking-[0.02em] text-[#6B665E]">Plot Area</dt>
            <dd
              data-testid="residence-plot-area"
              className="mt-1.5 font-mono text-sm tracking-[0.04em] text-[#1A1B1A]"
            >
              {residence.plotArea}
            </dd>
          </div>

          <div className="border-l border-[#D8D2C7] pl-5 sm:pl-6">
            <dt className="text-xs tracking-[0.02em] text-[#6B665E]">Built-Up Area</dt>
            <dd
              data-testid="residence-builtup-area"
              className="mt-1.5 font-mono text-sm tracking-[0.04em] text-[#1A1B1A]"
            >
              {residence.builtUpArea}
            </dd>
          </div>
        </motion.dl>

        {/* Architectural Highlights — Editorial Dossier Annotations */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={quickExitUp}
          transition={specTransition}
          className="pt-5"
        >
          <p className="tech-label text-[#6B665E]">Architectural Highlights</p>
          <ul
            aria-label="Architectural highlights"
            data-testid="residence-highlights"
            className="mt-3 divide-y divide-[#D8D2C7]/70 border-b border-[#D8D2C7]/70"
          >
            {residence.highlights.map((highlight) => (
              <li
                key={highlight}
                className="flex items-center gap-3.5 py-2.5 text-[0.9375rem] leading-relaxed text-[#1A1B1A]/90"
              >
                <span aria-hidden="true" className="block h-px w-4 shrink-0 bg-[#9A7B56]" />
                <span>{highlight}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Dossier Actions — Inquiry Handoff & Illustrative Specification PDF */}
        <div className="mt-6 space-y-3.5">
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <button
              type="button"
              onClick={() => onEnquire?.(residence.id)}
              className="group tech-label inline-flex min-h-[48px] cursor-pointer items-center gap-3 border border-[#1A1B1A] bg-[#1A1B1A] px-6 text-[#F4F1EA] transition-colors duration-300 hover:border-[#9A7B56] hover:bg-[#9A7B56] hover:text-[#F4F1EA]"
            >
              <span>{residence.enquireLabel}</span>
              <ArrowUpRight
                size={14}
                strokeWidth={1.35}
                className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </button>

            <a
              href={residence.specPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              download
              className="group tech-label inline-flex min-h-[48px] items-center gap-2.5 border-b border-[#1A1B1A]/40 py-2 text-[#1A1B1A] transition-colors duration-300 hover:border-[#9A7B56] hover:text-[#6B665E]"
            >
              <FileText size={14} strokeWidth={1.35} aria-hidden="true" />
              <span>{residence.specPdfLabel}</span>
            </a>
          </div>

          <p className="text-xs leading-relaxed text-[#6B665E]">
            Illustrative specification dossier only (no architectural floor plans or construction drawings supplied).
          </p>
        </div>
      </div>
    </motion.div>
  );
}
