import React from 'react';
import { Sparkles } from 'lucide-react';
import type { SuggestedPrompt } from '@gamenexus/shared';

interface SuggestedQuestionsProps {
  prompts: SuggestedPrompt[];
  onSelect: (promptText: string) => void;
  disabled?: boolean;
}

export const SuggestedQuestions: React.FC<SuggestedQuestionsProps> = ({
  prompts,
  onSelect,
  disabled = false,
}) => {
  if (prompts.length === 0) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">
        <Sparkles className="h-3.5 w-3.5 text-violet-400" />
        <span>Suggested Questions</span>
      </div>
      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        {prompts.map((item) => (
          <button
            key={item.id}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(item.prompt)}
            className="group flex items-center justify-between rounded-xl border border-slate-700/60 bg-[#11192B]/90 px-3 py-2 text-left text-xs font-medium text-slate-200 transition-all hover:border-violet-500/50 hover:bg-[#17223A] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/70 disabled:opacity-50 cursor-pointer"
          >
            <span className="line-clamp-1">{item.label}</span>
            <span className="ml-2 text-violet-400 opacity-0 transition-opacity group-hover:opacity-100">
              →
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
