import { ArrowUpRight } from 'lucide-react';
import { STARTER_QUESTIONS } from '../../services/conciergeApi.js';

/**
 * Minimal architectural shortcut list: Plus Jakarta Sans 700, 15.5px, 52px rows, hairline dividers.
 */
export function SuggestedQuestions({ onSelect, disabled = false }) {
  return (
    <ul className="mt-6 divide-y divide-[#D8D2C7]/80">
      {STARTER_QUESTIONS.map((item) => (
        <li key={item.label}>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onSelect(item.prompt)}
            className="group flex h-[52px] w-full cursor-pointer items-center justify-between gap-3 text-left font-sans text-[15.5px] font-bold tracking-[-0.01em] text-[#1A1B1A] transition-colors duration-200 hover:text-[#9A7B56] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span>{item.label}</span>
            <ArrowUpRight
              size={15}
              strokeWidth={1.6}
              aria-hidden="true"
              className="shrink-0 text-[#6B665E] transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#9A7B56]"
            />
          </button>
        </li>
      ))}
    </ul>
  );
}
