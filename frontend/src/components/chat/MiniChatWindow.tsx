import React from 'react';
import { motion } from 'framer-motion';
import { Maximize2, Minus, SquarePen, X } from 'lucide-react';
import type { ChatMessage, SuggestedPrompt } from '@gamenexus/shared';
import { GameNexusLogo } from '../ui/GameNexusLogo';
import { IconButton } from '../ui/IconButton';
import { StatusBadge } from '../ui/StatusBadge';
import { ChatInput } from './ChatInput';
import { ChatThread } from './ChatThread';

interface MiniChatWindowProps {
  brandName: string;
  statusText: string;
  welcomeMessage: string;
  position: 'bottom-right' | 'bottom-left';
  zIndex: number;
  isOnline: boolean;
  messages: ChatMessage[];
  suggestedPrompts: SuggestedPrompt[];
  isLoadingHistory: boolean;
  isSending: boolean;
  error: string | null;
  canRetry?: boolean;
  onRetry?: () => void;
  onNewConversation: () => void;
  onMinimize: () => void;
  onFullscreen: () => void;
  onClose: () => void;
  onSendMessage: (message: string) => void;
  onDismissError: () => void;
}

export const MiniChatWindow: React.FC<MiniChatWindowProps> = ({
  brandName,
  statusText,
  welcomeMessage,
  position,
  zIndex,
  isOnline,
  messages,
  suggestedPrompts,
  isLoadingHistory,
  isSending,
  error,
  canRetry,
  onRetry,
  onNewConversation,
  onMinimize,
  onFullscreen,
  onClose,
  onSendMessage,
  onDismissError,
}) => {
  const posClass =
    position === 'bottom-left'
      ? 'bottom-20 left-3 right-3 sm:right-auto sm:left-6 sm:bottom-24'
      : 'bottom-20 left-3 right-3 sm:left-auto sm:right-6 sm:bottom-24';

  return (
    <motion.section
      role="dialog"
      aria-label={`${brandName} mini chat`}
      initial={{ opacity: 0, y: 18, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 18, scale: 0.96 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      style={{ zIndex }}
      className={`gn-window-shadow fixed ${posClass} flex h-[min(560px,calc(100dvh-110px))] sm:w-[405px] flex-col overflow-hidden rounded-xl border-2 border-[#8B5CF6]/70 bg-[#080914]`}
    >
      {/* Arcade Terminal Header */}
      <header className="flex items-center justify-between border-b-2 border-[#8B5CF6]/45 bg-gradient-to-r from-[#11152B] via-[#171C3A] to-[#11152B] px-3.5 py-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 border-[#22D3EE]/60 bg-[#080914]">
            <GameNexusLogo size={20} />
          </div>
          <div className="min-w-0">
            <h2 className="gn-font-pixel truncate text-[11px] text-[#FEF3C7]">
              {brandName}
            </h2>
            <StatusBadge isOnline={isOnline} label={statusText} />
          </div>
        </div>

        <div className="flex items-center gap-1">
          <IconButton
            label="New conversation"
            onClick={onNewConversation}
            className="h-7 w-7"
          >
            <SquarePen className="h-3.5 w-3.5" />
          </IconButton>
          <IconButton
            label="Minimize chat"
            onClick={onMinimize}
            className="h-7 w-7"
          >
            <Minus className="h-3.5 w-3.5" />
          </IconButton>
          <IconButton
            label="Expand to fullscreen"
            onClick={onFullscreen}
            className="h-7 w-7"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </IconButton>
          <IconButton
            label="Close chat"
            onClick={onClose}
            className="h-7 w-7"
          >
            <X className="h-3.5 w-3.5" />
          </IconButton>
        </div>
      </header>

      {/* Messages */}
      <ChatThread
        messages={messages}
        suggestedPrompts={suggestedPrompts}
        welcomeMessage={welcomeMessage}
        isLoadingHistory={isLoadingHistory}
        isSending={isSending}
        error={error}
        canRetry={canRetry}
        onRetry={onRetry}
        onSelectPrompt={onSendMessage}
        onDismissError={onDismissError}
      />

      {/* Input */}
      <ChatInput onSend={onSendMessage} isSending={isSending} />
    </motion.section>
  );
};
