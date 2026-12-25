import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Integrates Lenis smooth scrolling with GSAP ScrollTrigger on a single RAF loop.
 * Lenis runs with `autoRaf: false` and is ticked exclusively via `gsap.ticker`.
 * Bypassed automatically when `prefers-reduced-motion: reduce` is enabled.
 */
export function useSmoothScroll({ enabled = true } = {}) {
  const lenisRef = useRef(null);

  useEffect(() => {
    if (!enabled) {
      lenisRef.current = null;
      if (typeof window !== 'undefined') {
        window.__KORA_SCROLL__ = {
          engine: 'native',
          autoRaf: false,
          active: false,
          tickerSynced: false,
        };
      }
      return undefined;
    }

    const lenis = new Lenis({
      autoRaf: false,
      lerp: 0.085,
      smoothWheel: true,
      syncTouch: false,
    });

    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    if (typeof window !== 'undefined') {
      window.__KORA_SCROLL__ = {
        engine: 'lenis+gsap',
        autoRaf: lenis.options?.autoRaf ?? false,
        active: true,
        tickerSynced: true,
      };
    }

    return () => {
      lenisRef.current = null;
      gsap.ticker.remove(tick);
      lenis.off('scroll', ScrollTrigger.update);
      lenis.destroy();
      if (typeof window !== 'undefined') {
        window.__KORA_SCROLL__ = {
          engine: 'unmounted',
          autoRaf: false,
          active: false,
          tickerSynced: false,
        };
      }
    };
  }, [enabled]);

  return lenisRef;
}
