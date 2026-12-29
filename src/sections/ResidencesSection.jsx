import { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { RESIDENCES, RESIDENCES_SECTION_META } from '../data/residences.js';
import { MOTION_EASE_CSS } from '../motion/tokens.js';
import { SectionEyebrow } from '../components/SectionEyebrow.jsx';
import { ResidencePanel } from '../components/ResidencePanel.jsx';
import { SplitHeadline } from '../components/SplitHeadline.jsx';

/**
 * Section 3: Interactive Three-Residence Showcase (#residences).
 * Semantic WAI-ARIA tablist paired with Motion AnimatePresence cross-transitions
 * and sliding #9A7B56 Burnished Bronze underline.
 */
export function ResidencesSection({
  activeResidenceId: controlledResidenceId,
  onSelectResidence,
  onEnquireResidence,
}) {
  const [internalActiveId, setInternalActiveId] = useState(RESIDENCES[0].id);
  const [hasSwitched, setHasSwitched] = useState(false);
  const tabRefs = useRef([]);
  const prefersReducedMotion = useReducedMotion();

  const activeId = controlledResidenceId ?? internalActiveId;

  const activeIndex = Math.max(
    0,
    RESIDENCES.findIndex((item) => item.id === activeId),
  );
  const activeResidence = RESIDENCES[activeIndex] ?? RESIDENCES[0];

  const selectTabByIndex = (nextIndex, shouldFocus = false) => {
    const normalizedIndex = (nextIndex + RESIDENCES.length) % RESIDENCES.length;
    const nextResidence = RESIDENCES[normalizedIndex];
    if (!nextResidence) return;
    setInternalActiveId(nextResidence.id);
    onSelectResidence?.(nextResidence.id);
    setHasSwitched(true);
    if (shouldFocus) {
      tabRefs.current[normalizedIndex]?.focus();
    }
  };

  const handleTabKeyDown = (event, index) => {
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        event.preventDefault();
        selectTabByIndex(index + 1, true);
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        event.preventDefault();
        selectTabByIndex(index - 1, true);
        break;
      case 'Home':
        event.preventDefault();
        selectTabByIndex(0, true);
        break;
      case 'End':
        event.preventDefault();
        selectTabByIndex(RESIDENCES.length - 1, true);
        break;
      default:
        break;
    }
  };

  const indicatorTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.52, ease: MOTION_EASE_CSS };

  return (
    <section
      id="residences"
      aria-labelledby="residences-heading"
      className="border-t border-[#D8D2C7] bg-[#F4F1EA] py-24 text-[#1A1B1A] sm:py-32 lg:py-36"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        {/* Chapter Header */}
        <div className="grid gap-6 pb-8 lg:grid-cols-12 lg:items-end lg:pb-9">
          <div className="lg:col-span-7">
            <SectionEyebrow className="mb-5">
              {RESIDENCES_SECTION_META.eyebrow}
            </SectionEyebrow>
            <SplitHeadline
              as="h2"
              id="residences-heading"
              lines={[RESIDENCES_SECTION_META.title]}
              autoReveal={true}
              className="font-display text-[clamp(2.25rem,3.8vw,3.75rem)] font-light leading-[1.06] tracking-[-0.025em] text-[#1A1B1A]"
            />
          </div>

          <div className="lg:col-span-5 lg:text-right">
            <p className="text-xs leading-relaxed text-[#6B665E] lg:ml-auto lg:max-w-[38ch]">
              {RESIDENCES_SECTION_META.illustrativeNotice}
            </p>
          </div>
        </div>

        {/* Restrained Architectural Tab Bar — Vertical ledger rows on <768px, single hairline strip on >=768px */}
        <div
          role="tablist"
          aria-label="Residence typologies"
          className="flex flex-col border-t border-[#D8D2C7] md:flex-row md:items-center md:gap-8 md:border-t-0 md:border-b lg:gap-14"
        >
          {RESIDENCES.map((villa, index) => {
            const isSelected = villa.id === activeResidence.id;
            return (
              <button
                key={villa.id}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                type="button"
                role="tab"
                id={`residence-tab-${villa.id}`}
                aria-selected={isSelected}
                aria-controls={`residence-panel-${villa.id}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => selectTabByIndex(index, false)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className={`relative flex min-h-[52px] cursor-pointer items-center justify-between gap-4 border-b border-[#D8D2C7] py-3 text-left transition-colors duration-300 md:justify-start md:border-b-0 md:py-4 ${
                  isSelected
                    ? 'text-[#1A1B1A]'
                    : 'text-[#6B665E] hover:text-[#1A1B1A]'
                }`}
              >
                <span className="tech-label whitespace-nowrap">
                  <span className="text-[#6B665E]">{villa.tabIndexLabel} / </span>
                  <span className={isSelected ? 'text-[#1A1B1A]' : 'text-[#6B665E]'}>
                    {villa.name}
                  </span>
                </span>

                <span className="text-xs text-[#6B665E] md:hidden">
                  {villa.configuration}
                </span>

                {isSelected && (
                  <motion.span
                    layoutId="residence-active-underline"
                    transition={indicatorTransition}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-[-1px] h-[2px] bg-[#9A7B56]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Interactive Residence Panel Showcase */}
        <AnimatePresence mode="wait" initial={false}>
          <ResidencePanel
            key={activeResidence.id}
            residence={activeResidence}
            hasSwitched={hasSwitched}
            onEnquire={onEnquireResidence}
          />
        </AnimatePresence>
      </div>
    </section>
  );
}
