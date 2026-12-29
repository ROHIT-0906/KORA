import { ArrowUpRight, FileText } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { MOTION_EASE_CSS } from '../../motion/tokens.js';
import { RESIDENCE_LOOKUP } from '../../services/conciergeApi.js';

/**
 * Interactive luxury editorial villa dossier card displayed inline inside AI replies.
 * Reads every specification, photo, and illustrative PDF strictly from centralized data.
 */
export function ResidenceRecommendation({
  residenceId,
  onExploreResidence,
  onRequestViewing,
}) {
  const prefersReducedMotion = useReducedMotion();
  const residence = RESIDENCE_LOOKUP[residenceId];
  if (!residence) return null;

  return (
    <motion.article
      data-testid={`concierge-card-${residence.id}`}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.42, ease: MOTION_EASE_CSS }}
      className="border border-[#D8D2C7] bg-[#FAF8F4] text-[#1A1B1A]"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EAE4D8]">
        <img
          src={residence.image}
          alt={residence.imageAlt}
          width={residence.width}
          height={residence.height}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-center"
        />
      </div>

      <div className="p-4">
        <div className="flex items-baseline justify-between gap-2">
          <span className="tech-label text-[10px] text-[#6B665E]">
            {residence.tabIndexLabel} · {residence.configuration}
          </span>
          <span className="tech-label text-[10px] text-[#6B665E]">
            {residence.availability}
          </span>
        </div>

        <h4 className="mt-1.5 font-display text-[1.4rem] font-light leading-tight tracking-[-0.02em] text-[#1A1B1A]">
          {residence.name}
        </h4>

        <p className="mt-1.5 text-xs leading-relaxed text-[#6B665E]">
          {residence.highlights.join(' · ')}
        </p>

        <dl className="mt-3.5 grid grid-cols-3 gap-2 border-y border-[#D8D2C7] py-2.5 text-left">
          <div>
            <dt className="text-[10px] text-[#6B665E]">Plot Area</dt>
            <dd className="mt-0.5 font-mono text-[11px] text-[#1A1B1A]">{residence.plotArea}</dd>
          </div>
          <div className="border-l border-[#D8D2C7] pl-2.5">
            <dt className="text-[10px] text-[#6B665E]">Built-Up</dt>
            <dd className="mt-0.5 font-mono text-[11px] text-[#1A1B1A]">{residence.builtUpArea}</dd>
          </div>
          <div className="border-l border-[#D8D2C7] pl-2.5">
            <dt className="text-[10px] text-[#6B665E]">Indicative</dt>
            <dd className="mt-0.5 font-mono text-[11px] text-[#1A1B1A]">
              {residence.indicativePrice}
            </dd>
          </div>
        </dl>

        <div className="mt-3.5 grid grid-cols-1 gap-2">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onExploreResidence?.(residence.id)}
              className="group tech-label inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 border border-[#1A1B1A] bg-[#1A1B1A] px-2.5 py-2 text-[10px] tracking-[0.14em] text-[#F4F1EA] transition-colors duration-200 hover:border-[#9A7B56] hover:bg-[#9A7B56]"
            >
              <span>Explore Residence</span>
              <ArrowUpRight size={12} strokeWidth={1.35} aria-hidden="true" />
            </button>

            <a
              href={residence.specPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Download illustrative specification PDF for ${residence.name}`}
              className="tech-label inline-flex min-h-[40px] items-center justify-center gap-1.5 border border-[#D8D2C7] bg-transparent px-2.5 py-2 text-[10px] tracking-[0.14em] text-[#1A1B1A] transition-colors duration-200 hover:border-[#9A7B56]"
            >
              <FileText size={12} strokeWidth={1.35} aria-hidden="true" />
              <span>Illustrative Specs</span>
            </a>
          </div>

          <button
            type="button"
            onClick={() => onRequestViewing?.(residence.id)}
            className="tech-label inline-flex min-h-[40px] w-full cursor-pointer items-center justify-between border border-[#D8D2C7] px-3 py-2 text-[10px] tracking-[0.14em] text-[#1A1B1A] transition-colors duration-200 hover:border-[#9A7B56] hover:text-[#9A7B56]"
          >
            <span>Request Private Viewing</span>
            <ArrowUpRight size={12} strokeWidth={1.35} aria-hidden="true" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
