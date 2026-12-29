import { useRef, useState } from 'react';
import { ArrowUp, Square } from 'lucide-react';

const MAX_LENGTH = 700;

/**
 * Controlled concierge prompt input supporting Enter-to-send, Shift+Enter multiline,
 * active request cancellation, duplicate-submit protection, and safe-area padding.
 */
export function ChatInput({
  isLoading,
  onSend,
  onCancel,
  inputRef: forwardedInputRef,
}) {
  const [draft, setDraft] = useState('');
  const localRef = useRef(null);
  const textareaRef = forwardedInputRef ?? localRef;

  const trimmed = draft.trim();
  const remaining = MAX_LENGTH - draft.length;

  const resizeTextarea = (el) => {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 108)}px`;
  };

  const handleSubmit = async (event) => {
    event?.preventDefault();
    if (isLoading || !trimmed || draft.length > MAX_LENGTH) return;
    const textToSend = draft;
    setDraft('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    await onSend(textToSend);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent?.isComposing) {
      event.preventDefault();
      void handleSubmit();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="shrink-0 border-t border-[#D8D2C7] bg-[#F4F1EA] px-4 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))]"
    >
      <div className="flex items-end gap-2 border-b border-[#D8D2C7] pb-2 focus-within:border-[#9A7B56]">
        <label htmlFor="kora-concierge-input" className="sr-only">
          Ask KORA Concierge a question
        </label>
        <textarea
          ref={textareaRef}
          id="kora-concierge-input"
          rows={1}
          maxLength={MAX_LENGTH}
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value);
            resizeTextarea(event.target);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Ask about villas, budget, or viewing..."
          className="max-h-[108px] min-h-[42px] w-full resize-none bg-transparent py-2 text-[0.9rem] leading-[1.45] text-[#1A1B1A] placeholder:text-[#6B665E]/75 focus:outline-none"
        />

        {isLoading ? (
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel pending request"
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center border border-[#141514] bg-[#141514] text-[#F4F1EA] transition-colors duration-200 hover:border-[#9A7B56] hover:bg-[#9A7B56]"
          >
            <Square size={14} strokeWidth={1.5} aria-hidden="true" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!trimmed}
            aria-label="Send message"
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center border border-[#141514] bg-[#141514] text-[#F4F1EA] transition-colors duration-200 hover:border-[#9A7B56] hover:bg-[#9A7B56] disabled:cursor-not-allowed disabled:border-[#D8D2C7] disabled:bg-transparent disabled:text-[#6B665E]"
          >
            <ArrowUp size={16} strokeWidth={1.5} aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-[#6B665E]">
        <span>Enter to send · Shift+Enter for new line</span>
        {draft.length > 520 && (
          <span className="font-mono text-[10px]" aria-live="polite">
            {remaining} chars left
          </span>
        )}
      </div>
    </form>
  );
}
