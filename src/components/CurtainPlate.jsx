import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { animateImageCurtain, gsap, ScrollTrigger } from '../motion/gsapAnimations.js';
import FocusLens from './FocusLens.jsx';

/**
 * Reusable architectural photography frame with clip-path curtain reveal
 * (`inset(12% 0% 0% 0%) -> inset(0%)`) on desktop and subtle fade/rise on mobile.
 * Integrates React Bits FocusLens + `.cursor-zone` when `enableFocusLens` is set,
 * keeping 1:1 optical alignment and zero layout shift (`CLS = 0`).
 */
export function CurtainPlate({
  src,
  alt,
  width,
  height,
  aspectClass = 'aspect-[4/5]',
  imageClassName = '',
  frameClassName = 'bg-[#EAE4D8]',
  enableCursorZone = false,
  enableFocusLens = false,
  revealVariant = 'up',
  revealDelay = 0,
  loading = 'lazy',
  decoding = 'async',
  className = '',
  onImageLoad,
}) {
  const containerRef = useRef(null);
  const frameRef = useRef(null);
  const mediaWrapRef = useRef(null);

  useGSAP(
    () => {
      if (!containerRef.current || !frameRef.current) return undefined;

      const mm = gsap.matchMedia();

      mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        animateImageCurtain(frameRef.current, mediaWrapRef.current, {
          desktop: true,
          variant: revealVariant,
          delay: revealDelay,
          trigger: containerRef.current,
          start: 'top 84%',
        });
      });

      mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
        animateImageCurtain(frameRef.current, mediaWrapRef.current, {
          desktop: false,
          variant: 'fade',
          delay: 0,
          trigger: containerRef.current,
          start: 'top 88%',
        });
      });

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set([frameRef.current, mediaWrapRef.current], {
          clearProps: 'all',
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 1,
          y: 0,
          scale: 1,
        });
      });

      return undefined;
    },
    { scope: containerRef, dependencies: [revealVariant, revealDelay] },
  );

  const handleLoad = () => {
    ScrollTrigger.refresh();
    onImageLoad?.();
  };

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <div
        ref={frameRef}
        data-curtain-frame="true"
        className={`relative w-full overflow-hidden ${frameClassName} ${aspectClass} ${
          enableCursorZone ? 'cursor-zone' : ''
        }`}
      >
        <div
          ref={mediaWrapRef}
          data-curtain-media="true"
          className="h-full w-full will-change-transform"
        >
          {enableFocusLens ? (
            <FocusLens
              src={src}
              alt={alt}
              imgWidth={width}
              imgHeight={height}
              loading={loading}
              decoding={decoding}
              fillParent={true}
              radius={0}
              showBadge={false}
              zoom={1.88}
              diameter={180}
              refraction={0.42}
              dispersion={0.2}
              softness={0.15}
              onImageLoad={handleLoad}
            />
          ) : (
            <img
              src={src}
              alt={alt}
              width={width}
              height={height}
              loading={loading}
              decoding={decoding}
              onLoad={handleLoad}
              className={`plate-hover-zoom h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${imageClassName}`}
            />
          )}
        </div>
      </div>
    </div>
  );
}
