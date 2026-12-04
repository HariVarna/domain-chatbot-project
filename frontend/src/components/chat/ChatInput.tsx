import React, { useRef, useState } from 'react';
import { Loader2, Send } from 'lucide-react';

interface ChatInputProps {
  onSend: (message: string) => void;
  isSending: boolean;
  placeholder?: string;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSend,
  isSending,
  placeholder = 'Ask about games, builds, FPS settings, or deals...',
}) => {
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const submit = () => {
    const trimmed = value.trim();
    if (!trimmed || isSending) return;
    onSend(trimmed);
    setValue('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  };

  const canSend = value.trim().length > 0 && !isSending;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="border-t-2 border-[#8B5CF6]/40 bg-[#0D1021] p-3"
    >
      <div className="flex items-end gap-2 rounded-lg border-2 border-violet-500/45 bg-[#11152B] px-3 py-2 focus-within:border-[#22D3EE] transition-colors">
        <span className="gn-font-retro text-lg leading-6 text-[#22D3EE] select-none" aria-hidden="true">
          &gt;
        </span>
        {value.length === 0 && (
          <span
            aria-hidden="true"
            className="gn-cursor-blink mb-1 h-4 w-2 shrink-0 bg-[#22C55E]"
          />
        )}
        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label="Message input"
          disabled={isSending}
          className="gn-scrollbar max-h-[120px] min-h-[24px] flex-1 resize-none bg-transparent text-[13.5px] text-[#FEF3C7] placeholder-slate-500 focus:outline-none disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={!canSend}
          aria-label="Send message"
          className="gn-arcade-btn inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border-2 border-[#22D3EE]/70 bg-gradient-to-br from-[#8B5CF6] to-[#2563EB] text-white transition-all hover:from-violet-500 hover:to-cyan-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
        >
          {isSending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
      <div className="mt-1.5 flex items-center justify-between px-1 text-[10.5px] text-slate-500">
        <span>Enter to send • Shift+Enter for new line</span>
        <span>GameNexus AI</span>
      </div>
    </form>
  );
};
