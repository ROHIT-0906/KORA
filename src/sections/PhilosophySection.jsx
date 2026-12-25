import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { BRAND, PHILOSOPHY_DATA } from '../data/brand.js';
import { gsap, ScrollTrigger } from '../motion/gsapAnimations.js';
import { GSAP_EDITORIAL_EASE } from '../motion/tokens.js';
import { CurtainPlate } from '../components/CurtainPlate.jsx';
import { SectionEyebrow } from '../components/SectionEyebrow.jsx';
import { SplitHeadline } from '../components/SplitHeadline.jsx';

export function PhilosophySection() {
  const sectionRef = useRef(null);
  const splitRef = useRef(null);
  const leftPinRef = useRef(null);
  const rightStackRef = useRef(null);
  const progressBarRef = useRef(null);
  const ledgerRef = useRef(null);

  const [activePlateIndex, setActivePlateIndex] = useState(0);

  useGSAP(
    () => {
      if (!sectionRef.current || !splitRef.current || !leftPinRef.current || !rightStackRef.current) {
        return undefined;
      }

      const mm = gsap.matchMedia();

      // Desktop sticky ScrollTrigger choreography (>= 1024px)
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const pinTrigger = ScrollTrigger.create({
          trigger: splitRef.current,
          pin: leftPinRef.current,
          pinSpacing: false,
          start: 'top 108px',
          end: () => {
            const rightH = rightStackRef.current?.offsetHeight ?? 0;
            const leftH = leftPinRef.current?.offsetHeight ?? 0;
            const travel = Math.max(1, rightH - leftH);
            return `+=${travel}`;
          },
          invalidateOnRefresh: true,
        });

        // Scrub the fine bronze indicator line from Plate 01 (50%) to Plate 02 (100%)
        if (progressBarRef.current) {
          gsap.fromTo(
            progressBarRef.current,
            { scaleX: 0.5 },
            {
              scaleX: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: rightStackRef.current,
                start: 'top 120px',
                end: 'bottom 68%',
                scrub: 0.35,
                invalidateOnRefresh: true,
              },
            },
          );
        }

        return () => {
          pinTrigger.kill();
        };
      });

      // Smoothly progress the bronze rule across Plate 01 -> Plate 02 on mobile/tablet (< 1024px)
      mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
        if (!progressBarRef.current) return undefined;
        const tween = gsap.fromTo(
          progressBarRef.current,
          { scaleX: 0.5 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: rightStackRef.current,
              start: 'top 62%',
              end: 'bottom 68%',
              scrub: 0.35,
              invalidateOnRefresh: true,
            },
          },
        );
        return () => tween.kill();
      });

      // Active plate caption synchronization across viewports with motion enabled
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const plateEls = rightStackRef.current.querySelectorAll('[data-philosophy-plate]');
        plateEls.forEach((plateEl, idx) => {
          ScrollTrigger.create({
            trigger: plateEl,
            start: 'top 58%',
            end: 'bottom 42%',
            onEnter: () => setActivePlateIndex(idx),
            onEnterBack: () => setActivePlateIndex(idx),
          });
        });

        if (ledgerRef.current) {
          const items = ledgerRef.current.querySelectorAll('.philosophy-spec-item');
          gsap.fromTo(
            items,
            { opacity: 0, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: 0.72,
              stagger: 0.08,
              ease: GSAP_EDITORIAL_EASE,
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: ledgerRef.current,
                start: 'top 86%',
                once: true,
              },
            },
          );
        }

        const bodyEl = leftPinRef.current.querySelector('.philosophy-body');
        if (bodyEl) {
          gsap.fromTo(
            bodyEl,
            { opacity: 0, y: 14 },
            {
              opacity: 1,
              y: 0,
              duration: 0.75,
              delay: 0.14,
              ease: GSAP_EDITORIAL_EASE,
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: leftPinRef.current,
                start: 'top 84%',
                once: true,
              },
            },
          );
        }
      });

      // Immediate settled state under prefers-reduced-motion
      mm.add('(prefers-reduced-motion: reduce)', () => {
        const items = ledgerRef.current?.querySelectorAll('.philosophy-spec-item');
        const bodyEl = leftPinRef.current?.querySelector('.philosophy-body');
        const targets = [progressBarRef.current, bodyEl, ...(items ? [...items] : [])].filter(Boolean);
        gsap.set(targets, { clearProps: 'all', opacity: 1, y: 0 });
        if (progressBarRef.current) {
          gsap.set(progressBarRef.current, { scaleX: 1 });
        }
      });

      let cancelled = false;
      if (typeof document !== 'undefined' && document.fonts?.ready) {
        document.fonts.ready.then(() => {
          if (!cancelled) {
            ScrollTrigger.refresh();
          }
        });
      }

      return () => {
        cancelled = true;
      };
    },
    { scope: sectionRef },
  );

  const activePlate = PHILOSOPHY_DATA.plates[activePlateIndex] ?? PHILOSOPHY_DATA.plates[0];

  return (
    <section
      id="philosophy"
      ref={sectionRef}
      aria-labelledby="philosophy-heading"
      className="border-t border-[#D8D2C7] bg-[#F4F1EA] py-24 text-[#1A1B1A] sm:py-32 lg:py-36"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        {/* 42 / 58 Asymmetric Sticky Narrative Split */}
        <div
          ref={splitRef}
          className="grid gap-12 lg:grid-cols-[42fr_58fr] lg:items-start lg:gap-16 xl:gap-20"
        >
          {/* Left Narrative Column (42% — ScrollTrigger Pinned on Desktop) */}
          <div ref={leftPinRef} data-philosophy-sticky="true" className="lg:pt-2">
            <div className="flex items-center justify-between gap-4 border-b border-[#D8D2C7] pb-4">
              <SectionEyebrow>{PHILOSOPHY_DATA.eyebrow}</SectionEyebrow>
              <span className="tech-label text-[#6B665E]">{BRAND.developer}</span>
            </div>

            <SplitHeadline
              as="h2"
              id="philosophy-heading"
              lines={PHILOSOPHY_DATA.headingLines}
              autoReveal={true}
              className="mt-7 font-display text-[clamp(2.2rem,3.6vw,3.5rem)] font-light leading-[1.06] tracking-[-0.025em] text-[#1A1B1A]"
            />

            <p className="philosophy-body editorial-body mt-7 max-w-[44ch] text-[#1A1B1A]/85">
              {PHILOSOPHY_DATA.body}
            </p>

            {/* ScrollTrigger-Synchronized Architectural Plate Readout */}
            <div className="mt-9 border-t border-[#D8D2C7] pt-5">
              <div className="flex items-center justify-between gap-4">
                <span className="tech-label whitespace-nowrap text-[#6B665E]" data-testid="active-plate-index">
                  Plate · 0{activePlateIndex + 1} / 0{PHILOSOPHY_DATA.plates.length}
                </span>
                <span className="tech-label whitespace-nowrap text-[#6B665E]">{BRAND.estateSize}</span>
              </div>

              <div aria-hidden="true" className="mt-3 h-px w-full overflow-hidden bg-[#D8D2C7]">
                <div
                  ref={progressBarRef}
                  data-philosophy-progress="true"
                  className="h-full w-full origin-left bg-[#9A7B56]"
                  style={{ transform: 'scaleX(0.5)' }}
                />
              </div>

              <p
                aria-live="polite"
                data-testid="active-plate-caption"
                className="mt-4 min-h-[3.25rem] font-display text-[1.25rem] font-light leading-[1.3] tracking-[-0.01em] text-[#1A1B1A] sm:text-[1.35rem]"
              >
                {activePlate.caption}
              </p>
            </div>
          </div>

          {/* Right Architectural Plate Sequence (58%) */}
          <div ref={rightStackRef} className="space-y-14 sm:space-y-20 lg:space-y-28">
            {PHILOSOPHY_DATA.plates.map((plate, index) => {
              const isActive = activePlateIndex === index;
              return (
                <figure
                  key={plate.id}
                  data-philosophy-plate={index}
                  className={`group ${index === 1 ? 'sm:pl-8 lg:pl-14' : ''}`}
                >
                  <CurtainPlate
                    src={plate.image}
                    alt={plate.imageAlt}
                    width={plate.width}
                    height={plate.height}
                    aspectClass={plate.aspectClass}
                    enableCursorZone={true}
                    enableFocusLens={true}
                  />
                  <figcaption
                    className={`mt-4 flex items-baseline justify-between gap-4 border-t pt-3.5 transition-colors duration-500 ${
                      isActive ? 'border-[#9A7B56]' : 'border-[#D8D2C7]'
                    }`}
                  >
                    <span
                      className={`tech-label transition-colors duration-300 ${
                        isActive ? 'text-[#1A1B1A]' : 'text-[#6B665E]'
                      }`}
                    >
                      {plate.caption}
                    </span>
                    <span className="tech-label hidden shrink-0 text-[#6B665E] sm:inline">
                      Conceptual Study
                    </span>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </div>

        {/* Four-Column Architectural Specification Ledger */}
        <div
          ref={ledgerRef}
          aria-label="Estate specifications"
          className="mt-20 border-b border-t border-[#D8D2C7] sm:mt-24 lg:mt-32"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4">
            {PHILOSOPHY_DATA.specs.map((spec, index) => (
              <div
                key={spec.label}
                className={`philosophy-spec-item py-7 sm:py-9 ${
                  index % 2 === 0 ? 'pr-4 sm:pr-6' : 'border-l border-[#D8D2C7] pl-4 sm:pl-6'
                } ${
                  index >= 2 ? 'border-t border-[#D8D2C7] lg:border-t-0' : ''
                } lg:border-l lg:border-[#D8D2C7] lg:px-8 first:lg:border-l-0 first:lg:pl-0 last:lg:pr-0`}
              >
                <div className="mb-4 flex items-center gap-2.5">
                  <span aria-hidden="true" className="block h-px w-5 bg-[#9A7B56]" />
                  <span className="tech-label text-[#6B665E]">0{index + 1}</span>
                </div>
                <p className="font-display text-[1.55rem] font-light leading-[1.08] tracking-[-0.025em] text-[#1A1B1A] sm:text-[2.15rem] xl:text-[2.6rem]">
                  {spec.value}
                </p>
                <p className="mt-2.5 text-xs font-normal tracking-[0.01em] text-[#6B665E] sm:text-sm">
                  {spec.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[#6B665E]">
          <p className="tech-label text-[#6B665E]">{PHILOSOPHY_DATA.illustrativeNote}</p>
          <p className="text-xs text-[#6B665E]">Illustrative Estate Specifications · Not for Sale</p>
        </div>
      </div>
    </section>
  );
}
