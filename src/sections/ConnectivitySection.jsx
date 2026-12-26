import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { LOCATION_DATA } from '../data/locations.js';
import { gsap } from '../motion/gsapAnimations.js';
import { GSAP_EDITORIAL_EASE } from '../motion/tokens.js';
import { CurtainPlate } from '../components/CurtainPlate.jsx';
import { SectionEyebrow } from '../components/SectionEyebrow.jsx';
import { SplitHeadline } from '../components/SplitHeadline.jsx';
import GradientWaves from '../components/GradientWaves.jsx';

/**
 * Section 5: Deep Basalt (#141514) Atmospheric Connectivity & Access (#location).
 * Features React Bits GradientWaves in the Coastal Stone & Teak palette
 * and React Bits FocusLens on the twilight architectural plate.
 */
export function ConnectivitySection() {
  const sectionRef = useRef(null);
  const [isMobileViewport, setIsMobileViewport] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }

    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobileViewport(Boolean(mq.matches));
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useGSAP(
    () => {
      if (!sectionRef.current) return undefined;

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.set(sectionRef.current, { backgroundColor: '#141514' });

        const headerRule = sectionRef.current.querySelector('[data-location-header-rule]');
        if (headerRule) {
          gsap.fromTo(
            headerRule,
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 0.95,
              ease: GSAP_EDITORIAL_EASE,
              clearProps: 'transform',
              scrollTrigger: {
                trigger: headerRule,
                start: 'top 88%',
                once: true,
              },
            },
          );
        }

        const ledgerList = sectionRef.current.querySelector('[data-distance-ledger]');
        if (ledgerList) {
          const rows = ledgerList.querySelectorAll('[data-distance-row]');
          const rules = ledgerList.querySelectorAll('[data-distance-rule]');

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: ledgerList,
              start: 'top 82%',
              once: true,
            },
          });

          tl.fromTo(
            rules,
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 0.8,
              stagger: 0.1,
              ease: GSAP_EDITORIAL_EASE,
              clearProps: 'transform',
            },
            0,
          ).fromTo(
            rows,
            { opacity: 0, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: 0.72,
              stagger: 0.11,
              ease: GSAP_EDITORIAL_EASE,
              clearProps: 'transform,opacity',
            },
            0.08,
          );
        }
      });

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(sectionRef.current, { backgroundColor: '#141514' });
        const animated = sectionRef.current.querySelectorAll(
          '[data-location-header-rule], [data-distance-rule], [data-distance-row]',
        );
        gsap.set(animated, { clearProps: 'all', opacity: 1, y: 0, scaleX: 1 });
      });

      return undefined;
    },
    { scope: sectionRef },
  );

  return (
    <section
      id="location"
      ref={sectionRef}
      aria-labelledby="location-heading"
      className="relative overflow-hidden bg-[#141514] py-24 text-[#F4F1EA] sm:py-32 lg:py-40"
    >
      {/* React Bits GradientWaves — Coastal Stone & Teak Palette across desktop, tablet, mobile, and settled reduced motion */}
      <div
        aria-hidden="true"
        data-testid="connectivity-waves-layer"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-hidden"
      >
        <GradientWaves
          shadowColor="#141514"
          horizonColor="#292823"
          sandColor="#9C8C75"
          accentColor="#9A7653"
          waveColor="#BDAE96"
          crestColor="#E7D9C3"
          amplitude={isMobileViewport ? 2.25 : 2.5}
          swell={isMobileViewport ? 32 : 35}
          waveScale={isMobileViewport ? 0.72 : 0.6}
          lightAngle={120}
          speed={isMobileViewport ? 0.28 : 0.4}
          opacity={isMobileViewport ? 0.88 : 0.86}
          brightness={0.94}
          sheen={0}
          quality={isMobileViewport ? 'low' : 'medium'}
          dpr={isMobileViewport ? 1.25 : 1.5}
          intro={false}
          mouseInteraction={false}
          swellOnClick={false}
          className="h-full w-full"
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        {/* Dramatic Atmospheric Headline Band */}
        <div className="pb-12 lg:pb-16">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
            <SectionEyebrow dark={true}>{LOCATION_DATA.eyebrow}</SectionEyebrow>
            <span className="tech-label text-[#B8B2A8]">{LOCATION_DATA.locationStamp}</span>
          </div>

          <div
            aria-hidden="true"
            data-location-header-rule="true"
            className="mb-10 h-px w-full origin-left bg-[#D8D2C7]/20 lg:mb-12"
          />

          <SplitHeadline
            as="h2"
            id="location-heading"
            lines={LOCATION_DATA.headlineLines}
            autoReveal={true}
            className="max-w-[1100px] font-display text-[clamp(2.45rem,5.2vw,4.75rem)] font-light leading-[1.04] tracking-[-0.03em] text-[#F4F1EA]"
          />
        </div>

        {/* Twilight Architecture Plate + 4-Row Typographic Distance Ledger */}
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-16 xl:gap-20">
          {/* Twilight Portrait Composition */}
          <figure className="group lg:col-span-5">
            <CurtainPlate
              src={LOCATION_DATA.image}
              alt={LOCATION_DATA.imageAlt}
              width={LOCATION_DATA.width}
              height={LOCATION_DATA.height}
              aspectClass="aspect-[4/5]"
              frameClassName="bg-[#1D1E1C]"
              enableCursorZone={true}
              enableFocusLens={true}
              revealVariant="up"
            />
            <figcaption className="mt-4 flex flex-wrap items-baseline justify-between gap-3 border-t border-[#F4F1EA]/25 pt-3.5">
              <span className="tech-label text-[#F4F1EA]">
                Sasawane · Mandwa Approach
              </span>
              <span className="tech-label text-[#F4F1EA]/85">Conceptual Study</span>
            </figcaption>
          </figure>

          {/* Four-Row Editorial Connectivity Ledger */}
          <div className="lg:col-span-7">
            <ol data-distance-ledger="true" aria-label="Connectivity travel estimates">
              {LOCATION_DATA.distances.map((item, idx) => (
                <li key={item.destination} className="relative">
                  <div
                    aria-hidden="true"
                    data-distance-rule="true"
                    className="h-px w-full origin-left bg-[#F4F1EA]/25"
                  />

                  <div
                    data-distance-row="true"
                    className="grid gap-3 py-7 sm:grid-cols-[180px_minmax(0,1fr)] sm:items-baseline sm:gap-8 sm:py-9"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="inline-block h-px w-4 shrink-0 bg-[#9A7B56]"
                      />
                      <span
                        data-testid={`distance-time-${idx}`}
                        className="font-mono text-2xl font-normal tracking-[0.02em] text-[#F4F1EA] sm:text-[1.75rem]"
                      >
                        {item.time}
                      </span>
                    </div>

                    <div>
                      <p className="font-display text-[1.65rem] font-light leading-snug tracking-[-0.015em] text-[#F4F1EA] sm:text-[1.95rem]">
                        {item.destination}
                      </p>
                      {item.detail ? (
                        <p className="mt-1.5 text-sm leading-relaxed text-[#E6E1D8]">
                          {item.detail}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </li>
              ))}
            </ol>

            <div className="border-t border-[#F4F1EA]/25 pt-6">
              <p className="text-xs leading-relaxed text-[#E6E1D8]/90">
                {LOCATION_DATA.illustrativeNote}{' '}
                <span className="text-[#F4F1EA]">
                  Illustrative concept figures · Not live verified navigation ETAs.
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
