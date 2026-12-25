import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { MATERIALITY_DATA } from '../data/materiality.js';
import { gsap } from '../motion/gsapAnimations.js';
import { GSAP_EDITORIAL_EASE } from '../motion/tokens.js';
import { CurtainPlate } from '../components/CurtainPlate.jsx';
import { SectionEyebrow } from '../components/SectionEyebrow.jsx';
import { SplitHeadline } from '../components/SplitHeadline.jsx';

const PLATE_CHOREOGRAPHY = [
  { variant: 'up', delay: 0, objectClass: 'object-center' },
  { variant: 'fade', delay: 0.14, objectClass: 'object-[50%_46%]' },
  { variant: 'right', delay: 0, objectClass: 'object-center' },
  { variant: 'up', delay: 0.14, objectClass: 'object-[50%_42%]' },
];

/**
 * Section 4: Asymmetric Architectural Photography Exhibition (#materiality).
 * Uses two complementary asymmetric bands mixing 4:5 portrait and 16:9 landscape plates,
 * varied GSAP reveal geometry, and understated annotations ending cleanly before Deep Basalt.
 */
export function MaterialitySection() {
  const sectionRef = useRef(null);

  useGSAP(
    () => {
      if (!sectionRef.current) return undefined;

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const curatorEl = sectionRef.current.querySelector('.materiality-curator-note');
        if (curatorEl) {
          gsap.fromTo(
            curatorEl,
            { opacity: 0, y: 12 },
            {
              opacity: 1,
              y: 0,
              duration: 0.72,
              ease: GSAP_EDITORIAL_EASE,
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: curatorEl,
                start: 'top 86%',
                once: true,
              },
            },
          );
        }

        const figures = sectionRef.current.querySelectorAll('[data-materiality-figure]');
        figures.forEach((figureEl) => {
          const captionEl = figureEl.querySelector('[data-materiality-caption]');
          if (!captionEl) return;

          gsap.fromTo(
            captionEl,
            { opacity: 0, y: 10 },
            {
              opacity: 1,
              y: 0,
              duration: 0.65,
              delay: 0.16,
              ease: GSAP_EDITORIAL_EASE,
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: figureEl,
                start: 'top 84%',
                once: true,
              },
            },
          );
        });
      });

      mm.add('(prefers-reduced-motion: reduce)', () => {
        const curatorEl = sectionRef.current.querySelector('.materiality-curator-note');
        const captions = sectionRef.current.querySelectorAll('[data-materiality-caption]');
        gsap.set([curatorEl, ...captions].filter(Boolean), {
          clearProps: 'all',
          opacity: 1,
          y: 0,
        });
      });

      return undefined;
    },
    { scope: sectionRef },
  );

  const [plateOne, plateTwo, plateThree, plateFour] = MATERIALITY_DATA.plates;

  return (
    <section
      id="materiality"
      ref={sectionRef}
      aria-labelledby="materiality-heading"
      className="border-t border-[#D8D2C7] bg-[#F4F1EA] py-24 text-[#1A1B1A] sm:py-32 lg:py-36"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        {/* Asymmetric Exhibition Header */}
        <div className="grid gap-6 border-b border-[#D8D2C7] pb-10 lg:grid-cols-12 lg:items-end lg:pb-12">
          <div className="lg:col-span-7">
            <SectionEyebrow className="mb-5">{MATERIALITY_DATA.eyebrow}</SectionEyebrow>
            <SplitHeadline
              as="h2"
              id="materiality-heading"
              lines={['Stone, Lime, Timber', '& Monsoon Shade']}
              autoReveal={true}
              className="font-display text-[clamp(2.25rem,4vw,3.85rem)] font-light leading-[1.06] tracking-[-0.025em] text-[#1A1B1A]"
            />
          </div>

          <div className="lg:col-span-5 lg:pb-1 lg:text-right">
            <p className="materiality-curator-note text-sm leading-relaxed text-[#6B665E] lg:ml-auto lg:max-w-[38ch]">
              {MATERIALITY_DATA.curatorNote}
            </p>
          </div>
        </div>

        {/* Band 1: Tall 4:5 Focal Plate + Elevated 16:9 Architectural Detail */}
        <div className="mt-14 grid gap-12 md:grid-cols-12 md:items-start md:gap-10 lg:mt-16 lg:gap-16">
          {[plateOne, plateTwo].map((plate, idx) => {
            const motionConfig = PLATE_CHOREOGRAPHY[idx];
            const colClass = idx === 0 ? 'md:col-span-7' : 'md:col-span-5 md:pt-20 lg:pt-36';
            return (
              <figure
                key={plate.id}
                data-materiality-figure={plate.index}
                className={`group ${colClass}`}
              >
                <CurtainPlate
                  src={plate.image}
                  alt={plate.imageAlt}
                  width={plate.width}
                  height={plate.height}
                  aspectClass={plate.aspectClass}
                  enableCursorZone={true}
                  enableFocusLens={true}
                  revealVariant={motionConfig.variant}
                  revealDelay={motionConfig.delay}
                />
                <figcaption
                  data-materiality-caption="true"
                  className="mt-4 flex items-baseline justify-between gap-4 border-t border-[#D8D2C7] pt-3.5"
                >
                  <span className="tech-label text-[#1A1B1A]">{plate.caption}</span>
                  <span className="tech-label hidden shrink-0 text-[#6B665E] sm:inline">
                    {plate.aspect === 'portrait' ? '4:5 Study' : '16:9 Study'}
                  </span>
                </figcaption>
              </figure>
            );
          })}
        </div>

        {/* Band 2: Panoramic Verandah Study + Intimate Botanical Court */}
        <div className="mt-14 grid gap-12 md:mt-20 md:grid-cols-12 md:items-end md:gap-10 lg:mt-28 lg:gap-16">
          {[plateThree, plateFour].map((plate, offsetIdx) => {
            const globalIdx = offsetIdx + 2;
            const motionConfig = PLATE_CHOREOGRAPHY[globalIdx];
            const colClass =
              offsetIdx === 0
                ? 'md:col-span-7 lg:col-span-7'
                : 'md:col-span-5 lg:col-span-4 lg:col-start-9';
            return (
              <figure
                key={plate.id}
                data-materiality-figure={plate.index}
                className={`group ${colClass}`}
              >
                <CurtainPlate
                  src={plate.image}
                  alt={plate.imageAlt}
                  width={plate.width}
                  height={plate.height}
                  aspectClass={plate.aspectClass}
                  enableCursorZone={true}
                  enableFocusLens={true}
                  revealVariant={motionConfig.variant}
                  revealDelay={motionConfig.delay}
                />
                <figcaption
                  data-materiality-caption="true"
                  className="mt-4 flex items-baseline justify-between gap-4 border-t border-[#D8D2C7] pt-3.5"
                >
                  <span className="tech-label text-[#1A1B1A]">{plate.caption}</span>
                  <span className="tech-label hidden shrink-0 text-[#6B665E] sm:inline">
                    {plate.aspect === 'portrait' ? '4:5 Study' : '16:9 Study'}
                  </span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
