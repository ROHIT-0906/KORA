import { useState } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { HERO_DATA } from '../data/brand.js';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion.js';
import { SplitHeadline } from '../components/SplitHeadline.jsx';

export function HeroSection({ onNavigate }) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [videoReady, setVideoReady] = useState(false);
  const [videoError, setVideoError] = useState(false);

  const saveDataEnabled =
    typeof navigator !== 'undefined' && navigator.connection?.saveData === true;
  const shouldPlayVideo = Boolean(
    HERO_DATA.videoSrc && !prefersReducedMotion && !saveDataEnabled && !videoError,
  );

  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="cursor-zone relative flex h-[100svh] min-h-[640px] max-h-[1080px] w-full items-end overflow-hidden bg-[#141514] text-[#F4F1EA]"
    >
      {/* Unified Full-Bleed Architectural Film & Immediate Poster Fallback (GSAP scales 1.08 -> 1.0 on load) */}
      <div className="hero-media-frame absolute inset-0 overflow-hidden">
        <div className="hero-media relative h-full w-full will-change-transform">
          <img
            src={HERO_DATA.image}
            alt={HERO_DATA.imageAlt}
            width={HERO_DATA.width}
            height={HERO_DATA.height}
            loading="eager"
            fetchPriority="high"
            decoding="sync"
            className="h-full w-full object-cover object-[52%_44%] sm:object-[50%_42%]"
          />

          {shouldPlayVideo && (
            <video
              data-testid="hero-video"
              aria-hidden="true"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster={HERO_DATA.image}
              onCanPlay={() => setVideoReady(true)}
              onError={() => setVideoError(true)}
              className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-[58%_46%] transition-opacity duration-700 ${
                videoReady ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <source src={HERO_DATA.videoSrc} type="video/mp4" />
            </video>
          )}
        </div>
      </div>

      {/* Restrained directional scrims preserving architectural clarity while ensuring contrast on every frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#141514]/70 via-[#141514]/32 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[80%] bg-gradient-to-t from-[#141514]/90 via-[#141514]/56 to-transparent sm:h-[70%] sm:via-[#141514]/45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(12deg,rgba(20,21,20,0.82)_0%,rgba(20,21,20,0.46)_44%,rgba(20,21,20,0.08)_78%)]"
      />

      {/* Editorial Typography & Actions positioned cleanly within lower-left photography */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1360px] items-end justify-between gap-8 px-5 pb-12 pt-28 sm:px-8 sm:pb-14 lg:px-12 lg:pb-16">
        <div className="max-w-[1140px]">
          <p className="hero-eyebrow tech-label mb-5 text-[#F4F1EA]/90">
            {HERO_DATA.eyebrow}
          </p>

          <SplitHeadline
            as="h1"
            id="hero-heading"
            lines={HERO_DATA.headlineLines}
            lineClassName="hero-line-mask"
            className="display-headline text-[#F4F1EA]"
          />

          <p className="hero-subcaption editorial-body mt-6 max-w-[44ch] text-[#F4F1EA]/90">
            {HERO_DATA.subCaption}
          </p>

          <div className="hero-actions mt-8 flex flex-wrap items-center gap-x-8 gap-y-4 sm:mt-9">
            <a
              href="#private-viewing"
              aria-label={HERO_DATA.primaryCtaAriaLabel}
              onClick={(event) => {
                event.preventDefault();
                onNavigate?.('private-viewing');
              }}
              className="group tech-label inline-flex min-h-[48px] items-center gap-3 border border-[#F4F1EA] bg-[#F4F1EA] px-6 text-[#1A1B1A] transition-colors duration-300 hover:border-[#9A7B56] hover:bg-[#9A7B56] hover:text-[#F4F1EA]"
            >
              <span>{HERO_DATA.primaryCta}</span>
              <ArrowUpRight
                size={14}
                strokeWidth={1.35}
                className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>

            <a
              href="#residences"
              onClick={(event) => {
                event.preventDefault();
                onNavigate?.('residences');
              }}
              className="group tech-label inline-flex min-h-[48px] items-center gap-2 border-b border-[#F4F1EA]/50 py-2 text-[#F4F1EA] transition-colors duration-300 hover:border-[#9A7B56] hover:text-[#D8D2C7]"
            >
              <span>{HERO_DATA.secondaryCta}</span>
              <ArrowDown
                size={13}
                strokeWidth={1.35}
                className="transition-transform duration-300 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>

        {/* Discreet scroll cue entering after headline */}
        <a
          href="#philosophy"
          aria-label="Scroll to estate philosophy"
          onClick={(event) => {
            event.preventDefault();
            onNavigate?.('philosophy');
          }}
          className="hero-scroll-cue group hidden shrink-0 flex-col items-center gap-3 pb-1 text-[#D8D2C7]/85 transition-colors duration-300 hover:text-[#F4F1EA] md:mr-40 md:inline-flex"
        >
          <span className="tech-label text-[10px] tracking-[0.22em]">Scroll</span>
          <span
            aria-hidden="true"
            className="block h-10 w-px bg-[#D8D2C7]/45 transition-all duration-300 group-hover:h-12 group-hover:bg-[#9A7B56]"
          />
        </a>
      </div>
    </section>
  );
}
