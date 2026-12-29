import { useEffect, useRef, useState } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { MOTION_EASE_CSS } from '../../motion/tokens.js';
import { ChatInput } from './ChatInput.jsx';
import { ChatMessage } from './ChatMessage.jsx';
import { SuggestedQuestions } from './SuggestedQuestions.jsx';
import { ThinkingIndicator } from './ThinkingIndicator.jsx';

/**
 * Lazy-loaded architectural AI concierge panel/sheet.
 * Preserves Lenis page scroll behind an independent `data-lenis-prevent` scroll container,
 * honors mobile `100dvh` + `visualViewport` virtual keyboard resizing, and returns focus cleanly.
 */
export default function ConciergeWindow({
  isOpen,
  messages,
  isLoading,
  errorState,
  announcement,
  onClose,
  onSendMessage,
  onCancelPending,
  onRetry,
  onClearConversation,
  onShowOfflineComparison,
  onExploreResidence,
  onRequestViewing,
  onExploreLocation,
  launcherRef,
}) {
  const prefersReducedMotion = useReducedMotion();
  const scrollAreaRef = useRef(null);
  const inputRef = useRef(null);
  const nearBottomRef = useRef(true);
  const wasOpenRef = useRef(false);

  const [mobileViewportHeight, setMobileViewportHeight] = useState(null);

  // Sync dynamic mobile visualViewport height cleanly when soft keyboard opens/closes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.visualViewport) return undefined;

    const vv = window.visualViewport;
    const syncViewport = () => {
      if (window.innerWidth < 640) {
        setMobileViewportHeight(Math.round(vv.height));
      } else {
        setMobileViewportHeight(null);
      }
    };

    syncViewport();
    vv.addEventListener('resize', syncViewport);
    window.addEventListener('resize', syncViewport);
    return () => {
      vv.removeEventListener('resize', syncViewport);
      window.removeEventListener('resize', syncViewport);
    };
  }, []);

  // Manage open focus, Escape closing, and restoring focus to the launcher button
  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 60);

      const handleKeyDown = (event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          onClose();
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => {
        clearTimeout(timer);
        window.removeEventListener('keydown', handleKeyDown);
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      launcherRef?.current?.focus({ preventScroll: true });
    }
    return undefined;
  }, [isOpen, onClose, launcherRef]);

  // Auto-scroll to newest turn only when conversation has begun; keep welcome headline anchored at top
  useEffect(() => {
    const el = scrollAreaRef.current;
    if (!el || !isOpen) return;
    if (messages.length === 0) {
      el.scrollTop = 0;
      return;
    }
    if (nearBottomRef.current || isLoading) {
      el.scrollTo({
        top: el.scrollHeight,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    }
  }, [messages, isLoading, errorState, isOpen, prefersReducedMotion]);

  const handleScroll = () => {
    const el = scrollAreaRef.current;
    if (!el) return;
    nearBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 90;
  };

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.section
      id="kora-concierge-dialog"
      role="dialog"
      aria-modal="false"
      aria-labelledby="kora-concierge-title"
      data-testid="concierge-window"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.99 }}
      transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.34, ease: MOTION_EASE_CSS }}
      style={mobileViewportHeight ? { height: `${mobileViewportHeight}px` } : undefined}
      className="fixed inset-0 z-50 flex h-[100dvh] w-full flex-col overflow-hidden border-[#D8D2C7] bg-[#F4F1EA] text-[#1A1B1A] shadow-[0_20px_54px_rgba(20,21,20,0.22)] sm:inset-auto sm:bottom-[5.25rem] sm:right-7 sm:h-[min(640px,calc(100dvh-7.25rem))] sm:w-[min(416px,calc(100vw-3rem))] sm:border"
    >
      {/* Polite screen reader live announcement for assistant responses */}
      <div className="sr-only" aria-live="polite" role="status">
        {announcement}
      </div>

      {/* Editorial Header */}
      <header className="shrink-0 border-b border-[#D8D2C7] bg-[#F4F1EA] px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-3.5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-baseline gap-2.5">
              <span className="font-display text-xl font-normal tracking-[0.2em] text-[#1A1B1A]">
                KORA
              </span>
              <span id="kora-concierge-title" className="font-display text-lg font-light text-[#1A1B1A]">
                AI Concierge
              </span>
            </div>
            <p className="tech-label mt-0.5 text-[10px] tracking-[0.18em] text-[#6B665E]">
              Private Estate Assistance
            </p>
          </div>

          <div className="flex items-center gap-1">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={onClearConversation}
                data-testid="concierge-clear"
                aria-label="Clear conversation"
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-transparent text-[#6B665E] transition-colors duration-200 hover:border-[#D8D2C7] hover:text-[#1A1B1A]"
              >
                <RotateCcw size={15} strokeWidth={1.35} aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              data-testid="concierge-close"
              aria-label="Close KORA Concierge"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-[#D8D2C7] text-[#1A1B1A] transition-colors duration-200 hover:border-[#9A7B56] hover:text-[#9A7B56]"
            >
              <X size={16} strokeWidth={1.35} aria-hidden="true" />
            </button>
          </div>
        </div>

        <p className="mt-2.5 border-t border-[#D8D2C7]/70 pt-2 text-[11px] leading-snug text-[#6B665E]">
          AI portfolio assistant for a fictional demonstration · Messages are processed by an external AI service; avoid sharing personal details.
        </p>
      </header>

      {/* Independent Scrollable Conversation Body (Lenis scroll prevented internally) */}
      <div
        ref={scrollAreaRef}
        onScroll={handleScroll}
        data-lenis-prevent="true"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5"
      >
        {messages.length === 0 ? (
          <div className="py-1">
            <p className="tech-label text-[10px] text-[#9A7B56]">Sasawane, Alibaug</p>
            <h3 className="mt-1.5 font-display text-[1.85rem] font-light leading-[1.08] tracking-[-0.02em] text-[#1A1B1A]">
              How may I assist you?
            </h3>
            <p className="mt-2.5 text-[0.875rem] leading-[1.6] text-[#6B665E]">
              Welcome to Kora Alibaug. I can help you explore our residences, compare architectural details and request a private viewing.
            </p>
            <SuggestedQuestions
              disabled={isLoading}
              onSelect={(q) => {
                nearBottomRef.current = true;
                void onSendMessage(q);
              }}
            />
          </div>
        ) : (
          <div className="space-y-5">
            {messages.map((msg) => (
              <ChatMessage
                key={msg.id}
                message={msg}
                onExploreResidence={onExploreResidence}
                onRequestViewing={onRequestViewing}
                onExploreLocation={onExploreLocation}
              />
            ))}

            {isLoading && <ThinkingIndicator />}

            {errorState && (
              <div
                role="alert"
                data-testid="concierge-error-panel"
                className="border border-[#D8D2C7] bg-[#FAF8F4] p-4"
              >
                <p className="text-[0.85rem] leading-relaxed text-[#1A1B1A]">{errorState.text}</p>

                {errorState.kind === 'unavailable' && (
                  <div className="mt-3.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onExploreResidence?.('banyan')}
                      className="tech-label inline-flex min-h-[38px] cursor-pointer items-center border border-[#141514] bg-[#141514] px-3 py-1.5 text-[10px] tracking-[0.14em] text-[#F4F1EA] hover:border-[#9A7B56] hover:bg-[#9A7B56]"
                    >
                      Explore Residences
                    </button>
                    <button
                      type="button"
                      onClick={onShowOfflineComparison}
                      className="tech-label inline-flex min-h-[38px] cursor-pointer items-center border border-[#D8D2C7] px-3 py-1.5 text-[10px] tracking-[0.14em] text-[#1A1B1A] hover:border-[#9A7B56]"
                    >
                      Compare Villas
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestViewing?.()}
                      className="tech-label inline-flex min-h-[38px] cursor-pointer items-center border border-[#D8D2C7] px-3 py-1.5 text-[10px] tracking-[0.14em] text-[#1A1B1A] hover:border-[#9A7B56]"
                    >
                      Private Viewing
                    </button>
                  </div>
                )}

                {errorState.canRetry && (
                  <button
                    type="button"
                    onClick={onRetry}
                    className="tech-label mt-3 inline-flex min-h-[34px] cursor-pointer items-center border-b border-[#9A7B56] py-1 text-[10px] tracking-[0.16em] text-[#1A1B1A] hover:text-[#9A7B56]"
                  >
                    Retry Inquiry
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Prompt Composer */}
      <ChatInput
        isLoading={isLoading}
        onSend={(text) => {
          nearBottomRef.current = true;
          return onSendMessage(text);
        }}
        onCancel={onCancelPending}
        inputRef={inputRef}
      />
        </motion.section>
      ) : null}
    </AnimatePresence>
  );
}
