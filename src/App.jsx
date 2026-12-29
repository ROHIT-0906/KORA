import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { useGSAP } from '@gsap/react';
import { RESIDENCES } from './data/residences.js';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion.js';
import { useSmoothScroll } from './hooks/useSmoothScroll.js';
import { useConcierge } from './hooks/useConcierge.js';
import { gsap, ScrollTrigger } from './motion/gsapAnimations.js';
import { GSAP_EDITORIAL_EASE, MOTION_DURATIONS } from './motion/tokens.js';
import { scrollToSection } from './utils/scrollToSection.js';
import { Navbar } from './components/Navbar.jsx';
import { Footer } from './components/Footer.jsx';
import { CustomCursor } from './components/CustomCursor.jsx';
import { ConciergeLauncher } from './components/concierge/ConciergeLauncher.jsx';
import { HeroSection } from './sections/HeroSection.jsx';
import { PhilosophySection } from './sections/PhilosophySection.jsx';

const loadResidencesSection = () =>
  import('./sections/ResidencesSection.jsx').then((m) => ({ default: m.ResidencesSection }));
const loadMaterialitySection = () =>
  import('./sections/MaterialitySection.jsx').then((m) => ({ default: m.MaterialitySection }));
const loadConnectivitySection = () =>
  import('./sections/ConnectivitySection.jsx').then((m) => ({ default: m.ConnectivitySection }));
const loadViewingFormSection = () =>
  import('./sections/ViewingFormSection.jsx').then((m) => ({ default: m.ViewingFormSection }));
const loadConciergeWindow = () => import('./components/concierge/ConciergeWindow.jsx');

const ResidencesSection = lazy(loadResidencesSection);
const MaterialitySection = lazy(loadMaterialitySection);
const ConnectivitySection = lazy(loadConnectivitySection);
const ViewingFormSection = lazy(loadViewingFormSection);
const ConciergeWindow = lazy(loadConciergeWindow);

gsap.registerPlugin(useGSAP);

/**
 * Refreshes GSAP ScrollTrigger positions once deferred below-fold sections commit,
 * keeping sticky triggers and reveal boundaries aligned without layout flicker.
 */
function LazySectionMount({ children }) {
  useEffect(() => {
    ScrollTrigger.refresh();
  }, []);

  return children;
}

/**
 * Stage 6 Complete Single-Page Architecture:
 * Hero + Philosophy load eagerly for crisp above-the-fold TTI; Sections 3–6 code-split cleanly
 * with anchor-preserving Suspense fallbacks and background idle prefetch.
 */
export default function App() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const lenisRef = useSmoothScroll({ enabled: !prefersReducedMotion });
  const appScopeRef = useRef(null);
  const launcherRef = useRef(null);
  const [activeResidenceId, setActiveResidenceId] = useState(RESIDENCES[0].id);
  const [selectedResidenceId, setSelectedResidenceId] = useState(RESIDENCES[0].id);
  const {
    isOpen: isConciergeOpen,
    hasEverOpened: hasOpenedConcierge,
    messages: conciergeMessages,
    isLoading: isConciergeLoading,
    errorState: conciergeError,
    announcement: conciergeAnnouncement,
    closeChat: closeConcierge,
    toggleChat: toggleConcierge,
    submitMessage: sendConciergePrompt,
    cancelPending: cancelConciergePending,
    retryLastMessage: retryConciergePrompt,
    clearConversation: clearConciergeConversation,
    showOfflineComparison: showConciergeOfflineComparison,
  } = useConcierge();

  // Warm deferred section chunks once Hero finishes initial paint
  useEffect(() => {
    let timerId = null;
    let idleId = null;

    const prefetch = () => {
      void loadResidencesSection();
      void loadMaterialitySection();
      void loadConnectivitySection();
      void loadViewingFormSection();
    };

    if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(prefetch, { timeout: 600 });
      return () => window.cancelIdleCallback?.(idleId);
    }

    timerId = setTimeout(prefetch, 180);
    return () => clearTimeout(timerId);
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ defaults: { ease: GSAP_EDITORIAL_EASE } });

        tl.fromTo(
          '.hero-media',
          { scale: 1.08 },
          {
            scale: 1,
            duration: MOTION_DURATIONS.heroKenBurns,
            ease: GSAP_EDITORIAL_EASE,
            clearProps: 'transform',
          },
          0,
        );

        tl.from(
          '.hero-nav-wordmark',
          {
            opacity: 0,
            y: 6,
            duration: 0.65,
            clearProps: 'transform,opacity',
          },
          0.1,
        );

        tl.from(
          '.hero-nav-link',
          {
            opacity: 0,
            y: 6,
            duration: 0.55,
            stagger: 0.06,
            clearProps: 'transform,opacity',
          },
          0.18,
        );

        tl.from(
          '.hero-eyebrow',
          {
            opacity: 0,
            y: 10,
            duration: 0.6,
            clearProps: 'transform,opacity',
          },
          0.22,
        );

        tl.fromTo(
          '.hero-line-mask',
          { yPercent: 108, opacity: 0.001 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.88,
            stagger: 0.12,
            clearProps: 'transform,opacity',
          },
          0.28,
        );

        tl.from(
          ['.hero-subcaption', '.hero-actions'],
          {
            opacity: 0,
            y: 14,
            duration: 0.65,
            stagger: 0.1,
            clearProps: 'transform,opacity',
          },
          0.58,
        );

        tl.from(
          '.hero-scroll-cue',
          {
            opacity: 0,
            y: 10,
            duration: 0.6,
            clearProps: 'transform,opacity',
          },
          0.86,
        );

        tl.from(
          '.hero-nav-cta',
          {
            opacity: 0,
            y: 6,
            duration: 0.55,
            clearProps: 'transform,opacity',
          },
          0.92,
        );
      });

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(
          [
            '.hero-media',
            '.hero-nav-wordmark',
            '.hero-nav-link',
            '.hero-eyebrow',
            '.hero-line-mask',
            '.hero-subcaption',
            '.hero-actions',
            '.hero-scroll-cue',
            '.hero-nav-cta',
          ],
          { clearProps: 'all', opacity: 1, scale: 1, y: 0, yPercent: 0 },
        );
      });
    },
    { scope: appScopeRef, dependencies: [prefersReducedMotion] },
  );

  const handleNavigate = useCallback(
    (sectionId) => {
      if (sectionId === 'top') {
        if (lenisRef.current && !prefersReducedMotion) {
          lenisRef.current.scrollTo(0, { duration: 1.1 });
        } else {
          window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        }
        return;
      }
      scrollToSection(sectionId, lenisRef.current, { prefersReducedMotion });
    },
    [lenisRef, prefersReducedMotion],
  );

  const handleEnquireResidence = useCallback(
    (residenceId) => {
      setSelectedResidenceId(residenceId);
      handleNavigate('private-viewing');
    },
    [handleNavigate],
  );

  const handleExploreResidenceFromConcierge = useCallback(
    (residenceId) => {
      if (residenceId) {
        setActiveResidenceId(residenceId);
      }
      loadResidencesSection();
      closeConcierge();
      handleNavigate('residences');
    },
    [closeConcierge, handleNavigate],
  );

  const handleRequestViewingFromConcierge = useCallback(
    (residenceId) => {
      if (residenceId) {
        setSelectedResidenceId(residenceId);
      }
      loadViewingFormSection();
      closeConcierge();
      handleNavigate('private-viewing');
    },
    [closeConcierge, handleNavigate],
  );

  const handleExploreLocationFromConcierge = useCallback(() => {
    loadConnectivitySection();
    closeConcierge();
    handleNavigate('location');
  }, [closeConcierge, handleNavigate]);

  return (
    <MotionConfig reducedMotion="user">
      <div id="top" ref={appScopeRef} className="min-h-screen bg-[#F4F1EA] text-[#1A1B1A]">
        <Navbar onNavigate={handleNavigate} overDarkHero={true} />

        <CustomCursor />

        <main>
          <HeroSection onNavigate={handleNavigate} />

          <PhilosophySection />

          <Suspense
            fallback={<section id="residences" aria-label="The Residences" className="min-h-[820px] bg-[#F4F1EA]" />}
          >
            <LazySectionMount>
              <ResidencesSection
                activeResidenceId={activeResidenceId}
                onSelectResidence={setActiveResidenceId}
                onEnquireResidence={handleEnquireResidence}
              />
            </LazySectionMount>
          </Suspense>

          <Suspense
            fallback={<section id="materiality" aria-label="Materiality and Spaces" className="min-h-[1200px] bg-[#F4F1EA]" />}
          >
            <LazySectionMount>
              <MaterialitySection />
            </LazySectionMount>
          </Suspense>

          <Suspense
            fallback={<section id="location" aria-label="Location and Access" className="min-h-[860px] bg-[#141514]" />}
          >
            <LazySectionMount>
              <ConnectivitySection />
            </LazySectionMount>
          </Suspense>

          <Suspense
            fallback={<section id="private-viewing" aria-label="Private Viewing" className="min-h-[760px] bg-[#F4F1EA]" />}
          >
            <LazySectionMount>
              <ViewingFormSection
                selectedResidenceId={selectedResidenceId}
                onSelectResidenceId={setSelectedResidenceId}
              />
            </LazySectionMount>
          </Suspense>
        </main>

        <Footer onNavigate={handleNavigate} />

        <ConciergeLauncher
          ref={launcherRef}
          isOpen={isConciergeOpen}
          onToggle={toggleConcierge}
        />

        {hasOpenedConcierge && (
          <Suspense fallback={null}>
            <ConciergeWindow
              isOpen={isConciergeOpen}
              messages={conciergeMessages}
              isLoading={isConciergeLoading}
              errorState={conciergeError}
              announcement={conciergeAnnouncement}
              onClose={closeConcierge}
              onSendMessage={sendConciergePrompt}
              onCancelPending={cancelConciergePending}
              onRetry={retryConciergePrompt}
              onClearConversation={clearConciergeConversation}
              onShowOfflineComparison={showConciergeOfflineComparison}
              onExploreResidence={handleExploreResidenceFromConcierge}
              onRequestViewing={handleRequestViewingFromConcierge}
              onExploreLocation={handleExploreLocationFromConcierge}
              launcherRef={launcherRef}
            />
          </Suspense>
        )}
      </div>
    </MotionConfig>
  );
}
