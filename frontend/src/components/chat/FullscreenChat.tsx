import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  MessageSquare,
  Minimize2,
  PanelLeft,
  Plus,
  Settings,
  Trash2,
  X,
} from 'lucide-react';
import type { ChatMessage, Conversation, SuggestedPrompt } from '@gamenexus/shared';
import { formatConversationDate } from '../../utils/formatters';
import { GameNexusLogo } from '../ui/GameNexusLogo';
import { IconButton } from '../ui/IconButton';
import { StatusBadge } from '../ui/StatusBadge';
import { ChatInput } from './ChatInput';
import { ChatThread } from './ChatThread';

interface FullscreenChatProps {
  brandName: string;
  statusText: string;
  welcomeMessage: string;
  zIndex: number;
  isOnline: boolean;
  conversations: Conversation[];
  activeConversationId: string | null;
  activeConversationTitle?: string;
  messages: ChatMessage[];
  suggestedPrompts: SuggestedPrompt[];
  isLoadingHistory: boolean;
  isSending: boolean;
  error: string | null;
  canRetry?: boolean;
  onRetry?: () => void;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
  onDeleteConversation: (id: string) => void;
  onExitFullscreen: () => void;
  onClose: () => void;
  onSendMessage: (message: string) => void;
  onDismissError: () => void;
}

export const FullscreenChat: React.FC<FullscreenChatProps> = ({
  brandName,
  statusText,
  welcomeMessage,
  zIndex,
  isOnline,
  conversations,
  activeConversationId,
  activeConversationTitle,
  messages,
  suggestedPrompts,
  isLoadingHistory,
  isSending,
  error,
  canRetry,
  onRetry,
  onSelectConversation,
  onNewConversation,
  onDeleteConversation,
  onExitFullscreen,
  onClose,
  onSendMessage,
  onDismissError,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [scanlinesEnabled, setScanlinesEnabled] = useState(true);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#080D19] border-r border-slate-800/80">
      <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-violet-500/35 bg-violet-500/10">
            <GameNexusLogo size={20} />
          </div>
          <span className="gn-font-display text-sm font-semibold text-white">
            {brandName}
          </span>
        </div>
        <IconButton
          label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="h-7 w-7 md:hidden"
        >
          <X className="h-4 w-4" />
        </IconButton>
      </div>

      <div className="p-3">
        <button
          type="button"
          onClick={() => {
            onNewConversation();
            setSidebarOpen(false);
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:from-violet-500 hover:to-blue-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>New Conversation</span>
        </button>
      </div>

      <div className="px-4 pb-1.5 gn-font-retro text-base tracking-wider text-[#22D3EE]">
        CONVERSATION HISTORY
      </div>

      <div className="gn-scrollbar flex-1 overflow-y-auto px-2.5 pb-4 space-y-1">
        {conversations.length === 0 ? (
          <div className="px-3 py-6 text-center text-xs text-slate-500">
            No saved sessions yet. Start chatting to create one.
          </div>
        ) : (
          conversations.map((conv) => {
            const isActive = conv.id === activeConversationId;
            return (
              <div
                key={conv.id}
                className={`group flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 transition-colors ${
                  isActive
                    ? 'bg-[#162038] text-white border border-violet-500/35'
                    : 'text-slate-300 hover:bg-[#11192C] border border-transparent'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectConversation(conv.id);
                    setSidebarOpen(false);
                  }}
                  className="flex min-w-0 flex-1 items-start gap-2.5 text-left cursor-pointer focus:outline-none"
                >
                  <MessageSquare
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      isActive ? 'text-violet-400' : 'text-slate-500'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-medium">{conv.title}</div>
                    <div className="mt-0.5 text-[10.5px] text-slate-500">
                      {formatConversationDate(conv.updatedAt)}
                    </div>
                  </div>
                </button>
                <IconButton
                  label={`Delete conversation ${conv.title}`}
                  onClick={() => onDeleteConversation(conv.id)}
                  className="h-6 w-6 opacity-60 group-hover:opacity-100 hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </IconButton>
              </div>
            );
          })
        )}
      </div>

      {/* Retro Settings Toggle */}
      <div className="border-t border-slate-800/80 p-3">
        <button
          type="button"
          onClick={() => setSettingsOpen((v) => !v)}
          className="flex w-full items-center justify-between rounded-lg border border-violet-500/35 bg-[#11152B] px-3 py-2 text-xs text-slate-200 hover:border-[#22D3EE] cursor-pointer"
        >
          <span className="inline-flex items-center gap-2 gn-font-retro text-base">
            <Settings className="h-3.5 w-3.5 text-[#22D3EE]" />
            <span>ARCADE SETTINGS</span>
          </span>
          <span className="text-[10px] text-slate-400">{settingsOpen ? 'HIDE' : 'OPEN'}</span>
        </button>

        {settingsOpen && (
          <div className="mt-2 rounded-lg border border-slate-800 bg-[#0D1021] p-2.5 text-xs">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-slate-300">CRT Scanlines</span>
              <input
                type="checkbox"
                checked={scanlinesEnabled}
                onChange={(e) => setScanlinesEnabled(e.target.checked)}
                className="accent-violet-500"
              />
            </label>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <motion.section
      role="dialog"
      aria-label={`${brandName} fullscreen chat`}
      initial={{ opacity: 0, scale: 0.985 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.985 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      style={{ zIndex: zIndex + 10 }}
      className="fixed inset-0 flex bg-[#070B14] text-slate-100"
    >
      {/* Desktop Sidebar */}
      <aside className="hidden w-72 shrink-0 md:block">{sidebarContent}</aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-30 flex md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-black/65 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              className="relative z-10 w-72 max-w-[82vw]"
            >
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Chat Area */}
      <div className="flex min-w-0 flex-1 flex-col bg-[#090E1A]">
        <header className="flex items-center justify-between border-b border-slate-800/80 bg-[#0C1324] px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <IconButton
              label="Toggle conversation sidebar"
              variant="subtle"
              onClick={() => setSidebarOpen(true)}
              className="h-8 w-8 md:hidden"
            >
              <PanelLeft className="h-4 w-4" />
            </IconButton>
            <div className="min-w-0">
              <h2 className="gn-font-display truncate text-sm sm:text-base font-semibold text-white">
                {activeConversationTitle || brandName}
              </h2>
              <StatusBadge isOnline={isOnline} label={statusText} />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onExitFullscreen}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/70 bg-[#131C31] px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-[#1A2540] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 cursor-pointer"
            >
              <Minimize2 className="h-3.5 w-3.5 text-violet-400" />
              <span className="hidden sm:inline">Exit Fullscreen</span>
            </button>
            <IconButton
              label="Close chat"
              variant="subtle"
              onClick={onClose}
              className="h-8 w-8"
            >
              <X className="h-4 w-4" />
            </IconButton>
          </div>
        </header>

        <div
          className={`mx-auto flex min-h-0 w-full max-w-4xl flex-1 flex-col ${
            scanlinesEnabled ? '' : '[&_.gn-crt-scanlines]:bg-none'
          }`}
        >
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
          <ChatInput onSend={onSendMessage} isSending={isSending} />
        </div>
      </div>
    </motion.section>
  );
};
