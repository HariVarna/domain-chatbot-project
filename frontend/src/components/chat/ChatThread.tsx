import React, { useEffect, useRef } from 'react';
import { AlertCircle, Loader2, RotateCcw, X } from 'lucide-react';
import type { ChatMessage, SuggestedPrompt } from '@gamenexus/shared';
import { GameNexusLogo } from '../ui/GameNexusLogo';
import { MessageBubble } from './MessageBubble';
import { SuggestedQuestions } from './SuggestedQuestions';
import { TypingIndicator } from './TypingIndicator';

interface ChatThreadProps {
  messages: ChatMessage[];
  suggestedPrompts: SuggestedPrompt[];
  welcomeMessage: string;
  isLoadingHistory: boolean;
  isSending: boolean;
  error: string | null;
  canRetry?: boolean;
  onRetry?: () => void;
  onSelectPrompt: (prompt: string) => void;
  onDismissError: () => void;
}

export const ChatThread: React.FC<ChatThreadProps> = ({
  messages,
  suggestedPrompts,
  welcomeMessage,
  isLoadingHistory,
  isSending,
  error,
  canRetry = false,
  onRetry,
  onSelectPrompt,
  onDismissError,
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isSending]);

  return (
    <div className="gn-scrollbar gn-crt-scanlines flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-[#080914]">
      {isLoadingHistory ? (
        <div className="flex h-full min-h-[180px] flex-col items-center justify-center gap-2 text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin text-violet-400" />
          <span className="text-xs">Loading conversation...</span>
        </div>
      ) : (
        <>
          {messages.length === 0 && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-[#121B30] to-[#0E1525] p-4">
                <div className="mb-2.5 flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-500/30 bg-violet-500/10">
                    <GameNexusLogo size={22} />
                  </div>
                  <div>
                    <h3 className="gn-font-display text-sm font-semibold text-white">
                      Welcome to GameNexus AI
                    </h3>
                    <p className="text-[11.5px] text-slate-400">
                      Your gaming discovery & optimization co-pilot
                    </p>
                  </div>
                </div>
                <p className="text-[13px] leading-relaxed text-slate-300">
                  {welcomeMessage}
                </p>
              </div>

              <SuggestedQuestions
                prompts={suggestedPrompts}
                onSelect={onSelectPrompt}
                disabled={isSending}
              />
            </div>
          )}

          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}

          {isSending && <TypingIndicator />}

          {error && (
            <div
              role="alert"
              className="flex items-start justify-between gap-2 rounded-xl border border-rose-500/40 bg-rose-950/40 px-3 py-2.5 text-xs text-rose-200"
            >
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <div className="space-y-1.5">
                  <div>{error}</div>
                  {canRetry && onRetry && (
                    <button
                      type="button"
                      onClick={onRetry}
                      className="inline-flex items-center gap-1 rounded-md border border-rose-400/40 bg-rose-900/40 px-2 py-0.5 text-[11px] font-medium text-rose-100 hover:bg-rose-800/60 cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Retry</span>
                    </button>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={onDismissError}
                aria-label="Dismiss error"
                className="rounded p-0.5 text-rose-300 hover:bg-rose-900/50 hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <div ref={bottomRef} />
        </>
      )}
    </div>
  );
};
