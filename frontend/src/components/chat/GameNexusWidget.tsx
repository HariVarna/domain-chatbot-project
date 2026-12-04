import React, { useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import type { GameNexusWidgetConfig } from '@gamenexus/shared';
import { mergeWidgetConfig } from '../../config/widgetConfig';
import { useChatSession } from '../../hooks/useChatSession';
import { FloatingLauncher } from './FloatingLauncher';
import { FullscreenChat } from './FullscreenChat';
import { MiniChatWindow } from './MiniChatWindow';

interface GameNexusWidgetProps {
  config?: Partial<GameNexusWidgetConfig>;
}

export const GameNexusWidget: React.FC<GameNexusWidgetProps> = ({ config }) => {
  const resolved = mergeWidgetConfig(config);
  const chat = useChatSession({
    apiBaseUrl: resolved.apiBaseUrl,
    defaultOpen: resolved.defaultOpen,
    customSuggestedPrompts: resolved.suggestedPrompts,
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (chat.viewMode === 'fullscreen') {
          chat.exitFullscreen();
        } else if (chat.viewMode === 'mini') {
          chat.closeChat();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [chat]);

  return (
    <div
      className="gn-widget-root"
      data-theme={resolved.theme}
      style={
        {
          '--gn-primary': resolved.primaryColor,
          '--gn-secondary': resolved.secondaryColor,
        } as React.CSSProperties
      }
    >
      <AnimatePresence>
        {chat.viewMode === 'mini' && (
          <MiniChatWindow
            key="mini-chat"
            brandName={resolved.brandName}
            statusText={resolved.statusText}
            welcomeMessage={resolved.welcomeMessage}
            position={resolved.position}
            zIndex={resolved.zIndex}
            isOnline={chat.isOnline}
            messages={chat.messages}
            suggestedPrompts={chat.suggestedPrompts}
            isLoadingHistory={chat.isLoadingHistory}
            isSending={chat.isSending}
            error={chat.error}
            canRetry={chat.canRetry}
            onRetry={chat.retryLastMessage}
            onNewConversation={chat.startNewConversation}
            onMinimize={chat.minimizeChat}
            onFullscreen={chat.enterFullscreen}
            onClose={chat.closeChat}
            onSendMessage={chat.sendMessage}
            onDismissError={chat.clearError}
          />
        )}

        {chat.viewMode === 'fullscreen' && (
          <FullscreenChat
            key="fullscreen-chat"
            brandName={resolved.brandName}
            statusText={resolved.statusText}
            welcomeMessage={resolved.welcomeMessage}
            zIndex={resolved.zIndex}
            isOnline={chat.isOnline}
            conversations={chat.conversations}
            activeConversationId={chat.activeConversationId}
            activeConversationTitle={chat.activeConversation?.title}
            messages={chat.messages}
            suggestedPrompts={chat.suggestedPrompts}
            isLoadingHistory={chat.isLoadingHistory}
            isSending={chat.isSending}
            error={chat.error}
            canRetry={chat.canRetry}
            onRetry={chat.retryLastMessage}
            onSelectConversation={chat.selectConversation}
            onNewConversation={chat.startNewConversation}
            onDeleteConversation={chat.deleteConversation}
            onExitFullscreen={chat.exitFullscreen}
            onClose={chat.closeChat}
            onSendMessage={chat.sendMessage}
            onDismissError={chat.clearError}
          />
        )}
      </AnimatePresence>

      {chat.viewMode !== 'fullscreen' && (
        <FloatingLauncher
          isOpen={chat.viewMode === 'mini'}
          position={resolved.position}
          zIndex={resolved.zIndex}
          brandName={resolved.brandName}
          logoUrl={resolved.logoUrl}
          primaryColor={resolved.primaryColor}
          secondaryColor={resolved.secondaryColor}
          onClick={chat.toggleLauncher}
        />
      )}
    </div>
  );
};
