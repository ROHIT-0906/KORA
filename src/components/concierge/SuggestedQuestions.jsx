import { ArrowUpRight } from 'lucide-react';
import { STARTER_QUESTIONS } from '../../services/conciergeApi.js';

/**
 * Minimalist architectural starter list keeping touch ergonomics (>= 44px) and hairline hierarchy.
 */
export function SuggestedQuestions({ onSelect, disabled = false }) {
  return (
    <div className="mt-4 border-t border-[#D8D2C7]">
      <p className="pt-3 pb-1.5 tech-label text-[10px] text-[#6B665E]">Suggested Inquiries</p>
      <ul className="divide-y divide-[#D8D2C7]/80 border-b border-[#D8D2C7]">
        {STARTER_QUESTIONS.map((promptText) => (
          <li key={promptText}>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onSelect(promptText)}
              className="group flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 py-2 text-left text-[0.875rem] font-normal text-[#1A1B1A] transition-colors duration-200 hover:text-[#9A7B56] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>{promptText}</span>
              <ArrowUpRight
                size={14}
                strokeWidth={1.35}
                aria-hidden="true"
                className="shrink-0 text-[#6B665E] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#9A7B56]"
              />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
