import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CustomEase } from 'gsap/CustomEase';
import { GSAP_EDITORIAL_EASE, MOTION_DURATIONS } from './tokens.js';

gsap.registerPlugin(ScrollTrigger, CustomEase);
CustomEase.create(GSAP_EDITORIAL_EASE, '0.16, 1, 0.3, 1');

/**
 * Animates overflow-masked serif headline lines upward cleanly.
 * Clears inline transform/opacity upon completion so fallback state stays clean.
 */
export function animateLineMasks(targets, { delay = 0, duration = MOTION_DURATIONS.lineMask, stagger = 0.12, scrollTrigger } = {}) {
  return gsap.fromTo(
    targets,
    { yPercent: 108, opacity: 0.001 },
    {
      yPercent: 0,
      opacity: 1,
      duration,
      delay,
      stagger,
      ease: GSAP_EDITORIAL_EASE,
      clearProps: 'transform,opacity',
      ...(scrollTrigger ? { scrollTrigger } : {}),
    },
  );
}

/**
 * Architectural image reveal helper supporting varied editorial curtain geometry
 * ('up' | 'right' | 'fade') while gracefully softening under mobile & reduced motion.
 */
export function animateImageCurtain(
  frameEl,
  mediaEl,
  { desktop = true, variant = 'up', delay = 0, trigger = frameEl, start = 'top 84%' } = {},
) {
  if (!frameEl) return null;

  const tl = gsap.timeline({
    delay,
    scrollTrigger: {
      trigger,
      start,
      once: true,
    },
  });

  if (desktop && variant !== 'fade') {
    const startClip = variant === 'right' ? 'inset(0% 10% 0% 0%)' : 'inset(12% 0% 0% 0%)';
    tl.fromTo(
      frameEl,
      { clipPath: startClip, opacity: 0.9 },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        opacity: 1,
        duration: MOTION_DURATIONS.curtainReveal,
        ease: GSAP_EDITORIAL_EASE,
        clearProps: 'clipPath,opacity',
      },
      0,
    );
  } else {
    tl.fromTo(
      frameEl,
      { opacity: 0, y: 18 },
      {
        opacity: 1,
        y: 0,
        duration: desktop ? 0.9 : 0.75,
        ease: GSAP_EDITORIAL_EASE,
        clearProps: 'transform,opacity',
      },
      0,
    );
  }

  if (mediaEl) {
    tl.fromTo(
      mediaEl,
      { scale: desktop ? 1.07 : 1.03 },
      {
        scale: 1,
        duration: 1.25,
        ease: GSAP_EDITORIAL_EASE,
        clearProps: 'transform',
      },
      0,
    );
  }

  return tl;
}

export { gsap, ScrollTrigger, CustomEase };
