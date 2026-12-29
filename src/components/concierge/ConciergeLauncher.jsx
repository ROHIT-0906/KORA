import { forwardRef } from 'react';
import { MessageSquare, X } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { MOTION_EASE_CSS } from '../../motion/tokens.js';

/**
 * Floating luxury estate concierge trigger anchored subtly at bottom-right.
 * - Desktop (>= 640px): Deep Basalt architectural pill bar ("Ask Kora") transforming cleanly to Close.
 * - Mobile (< 640px): Compact 48x48px touch trigger respecting safe-area insets; hidden cleanly when sheet opens.
 */
export const ConciergeLauncher = forwardRef(function ConciergeLauncher(
  { isOpen, onToggle, className = '' },
  ref,
) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.55, delay: 0.65, ease: MOTION_EASE_CSS }}
      className={`fixed bottom-5 right-4 z-40 sm:bottom-7 sm:right-7 ${
        isOpen ? 'hidden sm:block' : 'block'
      } ${className}`}
      style={{
        marginBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      <button
        ref={ref}
        type="button"
        onClick={onToggle}
        data-testid="concierge-launcher"
        aria-expanded={isOpen}
        aria-controls="kora-concierge-dialog"
        aria-label={isOpen ? 'Close KORA Concierge' : 'Ask Kora — Open AI estate concierge'}
        className="group inline-flex min-h-[48px] min-w-[48px] cursor-pointer items-center justify-center gap-3 rounded-none border border-[#2F2E2B] bg-[#141514] px-3 text-[#F4F1EA] shadow-[0_10px_28px_rgba(20,21,20,0.22)] transition-colors duration-300 hover:border-[#9A7B56] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#9A7B56] sm:h-[50px] sm:px-5"
      >
        {isOpen ? (
          <>
            <X size={16} strokeWidth={1.35} aria-hidden="true" className="text-[#9A7B56]" />
            <span className="tech-label hidden text-[#F4F1EA] sm:inline">Close</span>
          </>
        ) : (
          <>
            <MessageSquare
              size={16}
              strokeWidth={1.35}
              aria-hidden="true"
              className="text-[#9A7B56] transition-transform duration-300 group-hover:scale-105"
            />
            <span className="tech-label hidden whitespace-nowrap text-[#F4F1EA] sm:inline">
              Ask Kora
            </span>
          </>
        )}
      </button>
    </motion.div>
  );
});
