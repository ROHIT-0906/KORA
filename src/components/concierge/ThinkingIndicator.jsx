import { motion, useReducedMotion } from 'motion/react';

/**
 * Understated architectural thinking hairline without pulsing orbs or synthetic typing noise.
 */
export function ThinkingIndicator() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      data-testid="concierge-thinking"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.25 }}
      className="border-l-2 border-[#9A7B56] pl-4 py-1.5"
      aria-live="polite"
      aria-label="KORA Concierge is reviewing the estate dossier"
    >
      <p className="tech-label text-[10px] tracking-[0.2em] text-[#6B665E]">
        Consulting Estate Dossier
      </p>
      <div className="mt-2 h-px w-28 overflow-hidden bg-[#D8D2C7]">
        {prefersReducedMotion ? (
          <div className="h-full w-1/2 bg-[#9A7B56]" />
        ) : (
          <motion.div
            animate={{ x: ['-100%', '180%'] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
            className="h-full w-1/2 bg-[#9A7B56]"
          />
        )}
      </div>
    </motion.div>
  );
}
