import { Compass } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { MOTION_EASE_CSS } from '../../motion/tokens.js';
import { ResidenceRecommendation } from './ResidenceRecommendation.jsx';

/**
 * Renders individual user or AI messages strictly as sanitized plain text (never innerHTML)
 * paired cleanly with grounded ResidenceRecommendation cards and approved section actions.
 */
export function ChatMessage({
  message,
  onExploreResidence,
  onRequestViewing,
  onExploreLocation,
}) {
  const prefersReducedMotion = useReducedMotion();
  const isUser = message.role === 'user';
  const showLocationAction =
    !isUser &&
    Array.isArray(message.actions) &&
    message.actions.includes('EXPLORE_LOCATION');
  const showViewingOnlyAction =
    !isUser &&
    (!Array.isArray(message.residenceIds) || message.residenceIds.length === 0) &&
    Array.isArray(message.actions) &&
    message.actions.includes('REQUEST_VIEWING');

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.3, ease: MOTION_EASE_CSS }}
      className={isUser ? 'flex justify-end' : 'space-y-3'}
    >
      {isUser ? (
        <div className="max-w-[85%] border border-[#141514] bg-[#141514] px-4 py-3 text-[0.875rem] leading-[1.6] text-[#F4F1EA]">
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        </div>
      ) : (
        <>
          <div className="border-l-2 border-[#9A7B56] pl-4">
            {message.isLocalFallback && (
              <p className="tech-label mb-1.5 text-[10px] text-[#6B665E]">
                Estate Catalogue Summary · AI Offline
              </p>
            )}
            <p className="whitespace-pre-wrap break-words text-[0.9rem] leading-[1.65] text-[#1A1B1A]">
              {message.content}
            </p>
          </div>

          {Array.isArray(message.residenceIds) && message.residenceIds.length > 0 && (
            <div className="space-y-3 pt-1">
              {message.residenceIds.map((residenceId) => (
                <ResidenceRecommendation
                  key={residenceId}
                  residenceId={residenceId}
                  onExploreResidence={onExploreResidence}
                  onRequestViewing={onRequestViewing}
                />
              ))}
            </div>
          )}

          {(showLocationAction || showViewingOnlyAction) && (
            <div className="flex flex-wrap gap-2 pl-4 pt-1">
              {showLocationAction && (
                <button
                  type="button"
                  onClick={() => onExploreLocation?.()}
                  className="tech-label inline-flex min-h-[40px] cursor-pointer items-center gap-2 border border-[#D8D2C7] bg-transparent px-3 py-2 text-[10px] tracking-[0.16em] text-[#1A1B1A] transition-colors duration-200 hover:border-[#9A7B56]"
                >
                  <Compass size={13} strokeWidth={1.35} aria-hidden="true" className="text-[#9A7B56]" />
                  <span>Explore Location</span>
                </button>
              )}

              {showViewingOnlyAction && (
                <button
                  type="button"
                  onClick={() => onRequestViewing?.()}
                  className="tech-label inline-flex min-h-[40px] cursor-pointer items-center gap-2 border border-[#1A1B1A] bg-[#1A1B1A] px-3 py-2 text-[10px] tracking-[0.16em] text-[#F4F1EA] transition-colors duration-200 hover:border-[#9A7B56] hover:bg-[#9A7B56]"
                >
                  <span>Request Private Viewing</span>
                </button>
              )}
            </div>
          )}
        </>
      )}
    </motion.div>
  );
}
