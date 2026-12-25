import { useEffect, useRef } from 'react';
import { gsap } from '../motion/gsapAnimations.js';

const INTERACTIVE_EXCLUSION_SELECTOR =
  'a, button:not([data-cursor-focus-lens="true"]), input, textarea, select, option, [role="tab"], label[for], [contenteditable="true"]';

/**
 * High-Contrast Dual-Tone Architectural Drafting Reticle:
 * - Strictly active inside `.cursor-zone` photography/media containers on fine-pointer desktop devices.
 * - Never renders outside image zones or over navigation, forms, buttons, or editorial text.
 * - Dual-tone stroke (#141514 outer halo + #F4F1EA 2px ring + cardinal ticks + inner bronze/travertine ring)
 *   paired with subtle shadow guarantees legibility over both sunlit limestone and dark basalt water.
 * - Reconciles pointer containment on window scroll and disables cleanly on touch / reduced motion.
 */
export function CustomCursor() {
  const hostRef = useRef(null);
  const innerRef = useRef(null);
  const outerPosRef = useRef(null);
  const outerDialRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }

    const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const noReducedMotionQuery = window.matchMedia('(prefers-reduced-motion: no-preference)');

    let activeCleanup = null;

    const syncActivation = () => {
      if (activeCleanup) {
        activeCleanup();
        activeCleanup = null;
      }

      const hostEl = hostRef.current;
      const innerEl = innerRef.current;
      const outerPosEl = outerPosRef.current;
      const outerDialEl = outerDialRef.current;

      if (
        !finePointerQuery.matches ||
        !noReducedMotionQuery.matches ||
        !hostEl ||
        !innerEl ||
        !outerPosEl ||
        !outerDialEl
      ) {
        if (hostEl) {
          hostEl.style.opacity = '0';
          hostEl.style.display = 'none';
        }
        if (innerEl && outerPosEl) {
          gsap.set([innerEl, outerPosEl], { opacity: 0 });
        }
        return;
      }

      hostEl.style.display = '';

      let activeZone = null;
      let zoneVisible = false;
      let isPressed = false;
      let hasPointerSample = false;
      let lastClientX = -9999;
      let lastClientY = -9999;

      gsap.set([innerEl, outerPosEl], {
        xPercent: -50,
        yPercent: -50,
        force3D: true,
      });
      gsap.set(innerEl, { opacity: 0, scale: 0.84, force3D: true });
      gsap.set(outerPosEl, { opacity: 0, force3D: true });
      gsap.set(outerDialEl, { rotate: -12, scale: 0.9, force3D: true });

      const innerXTo = gsap.quickTo(innerEl, 'x', { duration: 0.08, ease: 'power3.out', force3D: true });
      const innerYTo = gsap.quickTo(innerEl, 'y', { duration: 0.08, ease: 'power3.out', force3D: true });
      const outerXTo = gsap.quickTo(outerPosEl, 'x', { duration: 0.22, ease: 'power3.out', force3D: true });
      const outerYTo = gsap.quickTo(outerPosEl, 'y', { duration: 0.22, ease: 'power3.out', force3D: true });

      const hideReticle = () => {
        if (!zoneVisible) return;
        zoneVisible = false;
        gsap.to(innerEl, { opacity: 0, scale: 0.84, duration: 0.16, ease: 'power2.out' });
        gsap.to(outerPosEl, { opacity: 0, duration: 0.18, ease: 'power2.out' });
        gsap.to(outerDialEl, { rotate: 10, scale: 0.9, duration: 0.2, ease: 'power2.out' });
      };

      const showReticle = () => {
        if (zoneVisible) return;
        zoneVisible = true;
        hostEl.style.opacity = '1';
        gsap.to(innerEl, {
          opacity: 1,
          scale: isPressed ? 0.84 : 1,
          duration: 0.2,
          ease: 'power3.out',
        });
        gsap.to(outerPosEl, { opacity: 1, duration: 0.22, ease: 'power2.out' });
        gsap.to(outerDialEl, {
          rotate: 0,
          scale: isPressed ? 0.85 : 1.04,
          duration: 0.34,
          ease: 'power3.out',
        });
      };

      const reconcilePointerAt = (target, clientX, clientY) => {
        const zone = target && typeof target.closest === 'function' ? target.closest('.cursor-zone') : null;
        const excluded =
          target && typeof target.closest === 'function'
            ? target.closest(INTERACTIVE_EXCLUSION_SELECTOR)
            : null;

        activeZone = zone;

        if (!zone || excluded) {
          hideReticle();
          return;
        }

        if (!zoneVisible) {
          gsap.set([innerEl, outerPosEl], { x: clientX, y: clientY, force3D: true });
          showReticle();
        } else {
          innerXTo(clientX);
          innerYTo(clientY);
          outerXTo(clientX);
          outerYTo(clientY);
        }
      };

      const handlePointerMove = (event) => {
        if (event.pointerType && event.pointerType !== 'mouse' && event.pointerType !== 'pen') {
          return;
        }
        hasPointerSample = true;
        lastClientX = event.clientX;
        lastClientY = event.clientY;
        reconcilePointerAt(event.target, event.clientX, event.clientY);
      };

      const handleScrollReconcile = () => {
        if (!hasPointerSample || (!zoneVisible && !activeZone)) return;
        const underPointer = document.elementFromPoint(lastClientX, lastClientY);
        reconcilePointerAt(underPointer, lastClientX, lastClientY);
      };

      const handlePointerDown = (event) => {
        if (!activeZone || !zoneVisible) return;
        if (event.pointerType && event.pointerType !== 'mouse' && event.pointerType !== 'pen') {
          return;
        }
        isPressed = true;
        gsap.to(innerEl, { scale: 0.8, duration: 0.12, ease: 'power2.out' });
        gsap.to(outerDialEl, { scale: 0.84, duration: 0.14, ease: 'power2.out' });
      };

      const handlePointerUp = () => {
        if (!isPressed) return;
        isPressed = false;
        if (zoneVisible) {
          gsap.to(innerEl, { scale: 1, duration: 0.24, ease: 'power3.out' });
          gsap.to(outerDialEl, { scale: 1.04, duration: 0.26, ease: 'power3.out' });
        }
      };

      const handleWindowLeave = () => {
        activeZone = null;
        hideReticle();
      };

      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      window.addEventListener('pointerdown', handlePointerDown, { passive: true });
      window.addEventListener('pointerup', handlePointerUp, { passive: true });
      window.addEventListener('scroll', handleScrollReconcile, { passive: true });
      document.addEventListener('mouseleave', handleWindowLeave);
      window.addEventListener('blur', handleWindowLeave);

      activeCleanup = () => {
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerdown', handlePointerDown);
        window.removeEventListener('pointerup', handlePointerUp);
        window.removeEventListener('scroll', handleScrollReconcile);
        document.removeEventListener('mouseleave', handleWindowLeave);
        window.removeEventListener('blur', handleWindowLeave);
        gsap.killTweensOf([innerEl, outerPosEl, outerDialEl]);
        if (hostEl) hostEl.style.opacity = '0';
      };
    };

    syncActivation();
    finePointerQuery.addEventListener('change', syncActivation);
    noReducedMotionQuery.addEventListener('change', syncActivation);

    return () => {
      if (activeCleanup) activeCleanup();
      finePointerQuery.removeEventListener('change', syncActivation);
      noReducedMotionQuery.removeEventListener('change', syncActivation);
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      data-testid="drafting-reticle"
      style={{ opacity: 0 }}
      className="pointer-events-none fixed inset-0 z-50 hidden overflow-hidden md:block"
    >
      {/* 44px Dual-Tone Outer Ring (2px Warm Travertine over Deep Basalt halo) + Cardinal Ticks */}
      <div
        ref={outerPosRef}
        data-testid="drafting-reticle-outer"
        className="pointer-events-none fixed left-0 top-0 h-[44px] w-[44px] will-change-transform"
        style={{ filter: 'drop-shadow(0 1px 3px rgba(20, 21, 20, 0.45))' }}
      >
        <div ref={outerDialRef} className="h-full w-full will-change-transform">
          <svg viewBox="0 0 44 44" fill="none" className="h-full w-full">
            {/* Dark Basalt contrast underlay */}
            <circle cx="22" cy="22" r="17" stroke="#141514" strokeOpacity="0.82" strokeWidth="3.4" />
            {/* 2px Light Travertine primary architectural ring */}
            <circle cx="22" cy="22" r="17" stroke="#F4F1EA" strokeOpacity="0.96" strokeWidth="2" />

            {/* Four short cardinal measurement ticks (dual-tone contrast) */}
            <line x1="22" y1="1.5" x2="22" y2="6.5" stroke="#141514" strokeOpacity="0.85" strokeWidth="3" />
            <line x1="22" y1="1.5" x2="22" y2="6.5" stroke="#F4F1EA" strokeOpacity="0.98" strokeWidth="1.6" />

            <line x1="22" y1="37.5" x2="22" y2="42.5" stroke="#141514" strokeOpacity="0.85" strokeWidth="3" />
            <line x1="22" y1="37.5" x2="22" y2="42.5" stroke="#F4F1EA" strokeOpacity="0.98" strokeWidth="1.6" />

            <line x1="1.5" y1="22" x2="6.5" y2="22" stroke="#141514" strokeOpacity="0.85" strokeWidth="3" />
            <line x1="1.5" y1="22" x2="6.5" y2="22" stroke="#F4F1EA" strokeOpacity="0.98" strokeWidth="1.6" />

            <line x1="37.5" y1="22" x2="42.5" y2="22" stroke="#141514" strokeOpacity="0.85" strokeWidth="3" />
            <line x1="37.5" y1="22" x2="42.5" y2="22" stroke="#F4F1EA" strokeOpacity="0.98" strokeWidth="1.6" />
          </svg>
        </div>
      </div>

      {/* 18px Inner Concentric Ring & Dual-Tone Center Point */}
      <div
        ref={innerRef}
        data-testid="drafting-reticle-inner"
        className="pointer-events-none fixed left-0 top-0 h-[18px] w-[18px] will-change-transform"
        style={{ filter: 'drop-shadow(0 1px 2px rgba(20, 21, 20, 0.5))' }}
      >
        <svg viewBox="0 0 18 18" fill="none" className="h-full w-full">
          <circle cx="9" cy="9" r="6.25" stroke="#141514" strokeOpacity="0.72" strokeWidth="2.1" />
          <circle cx="9" cy="9" r="6.25" stroke="#F4F1EA" strokeOpacity="0.9" strokeWidth="1" />
          <circle cx="9" cy="9" r="2.7" fill="#141514" fillOpacity="0.88" />
          <circle cx="9" cy="9" r="1.6" fill="#F4F1EA" />
        </svg>
      </div>
    </div>
  );
}
