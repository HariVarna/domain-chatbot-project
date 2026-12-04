import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  ChatMessage,
  Conversation,
  SuggestedPrompt,
} from '@gamenexus/shared';
import { ChatApiClient } from '../services/chatApi';

export type ChatViewMode = 'closed' | 'mini' | 'fullscreen';

interface UseChatSessionOptions {
  apiBaseUrl: string;
  defaultOpen?: boolean;
}

export function useChatSession({ apiBaseUrl, defaultOpen = false }: UseChatSessionOptions) {
  const api = useMemo(() => new ChatApiClient(apiBaseUrl), [apiBaseUrl]);

  const [viewMode, setViewMode] = useState<ChatViewMode>(defaultOpen ? 'mini' : 'closed');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [suggestedPrompts, setSuggestedPrompts] = useState<SuggestedPrompt[]>([]);

  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(true);

  const loadInitialData = useCallback(async () => {
    setIsLoadingHistory(true);
    try {
      const [health, prompts, convList] = await Promise.all([
        api.getHealth().catch(() => ({ status: 'offline' })),
        api.getSuggestedPrompts().catch(() => []),
        api.listConversations().catch(() => []),
      ]);
      setIsOnline(health.status === 'ok');
      setSuggestedPrompts(prompts);
      setConversations(convList);
    } finally {
      setIsLoadingHistory(false);
    }
  }, [api]);

  useEffect(() => {
    void loadInitialData();
  }, [loadInitialData]);

  const openMini = useCallback(() => {
    setViewMode('mini');
  }, []);

  const closeChat = useCallback(() => {
    setViewMode('closed');
  }, []);

  const minimizeChat = useCallback(() => {
    setViewMode('closed');
  }, []);

  const enterFullscreen = useCallback(() => {
    setViewMode('fullscreen');
  }, []);

  const exitFullscreen = useCallback(() => {
    setViewMode('mini');
  }, []);

  const toggleLauncher = useCallback(() => {
    setViewMode((prev) => (prev === 'closed' ? 'mini' : 'closed'));
  }, []);

  const startNewConversation = useCallback(() => {
    setActiveConversationId(null);
    setMessages([]);
    setError(null);
  }, []);

  const selectConversation = useCallback(
    async (conversationId: string) => {
      if (conversationId === activeConversationId && messages.length > 0) {
        return;
      }
      setIsLoadingHistory(true);
      setError(null);
      try {
        const data = await api.getConversation(conversationId);
        setActiveConversationId(data.conversation.id);
        setMessages(data.messages);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load conversation');
      } finally {
        setIsLoadingHistory(false);
      }
    },
    [activeConversationId, api, messages.length]
  );

  const deleteConversation = useCallback(
    async (conversationId: string) => {
      setError(null);
      try {
        await api.deleteConversation(conversationId);
        setConversations((prev) => prev.filter((c) => c.id !== conversationId));
        if (activeConversationId === conversationId) {
          setActiveConversationId(null);
          setMessages([]);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to delete conversation');
      }
    },
    [activeConversationId, api]
  );

  const sendMessage = useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || isSending) return;

      setError(null);
      setIsSending(true);

      const optimisticUserMsg: ChatMessage = {
        id: `temp-${Date.now()}`,
        conversationId: activeConversationId ?? 'pending',
        role: 'user',
        content: trimmed,
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, optimisticUserMsg]);

      try {
        const response = await api.sendMessage(trimmed, activeConversationId ?? undefined);
        setIsOnline(true);
        setActiveConversationId(response.conversation.id);

        setMessages((prev) => [
          ...prev.filter((m) => m.id !== optimisticUserMsg.id),
          response.userMessage,
          response.assistantMessage,
        ]);

        setConversations((prev) => {
          const withoutCurrent = prev.filter((c) => c.id !== response.conversation.id);
          return [
            {
              ...response.conversation,
              lastMessagePreview: response.assistantMessage.content.slice(0, 90),
            },
            ...withoutCurrent,
          ];
        });
      } catch (err) {
        setMessages((prev) => prev.filter((m) => m.id !== optimisticUserMsg.id));
        const message =
          err instanceof Error ? err.message : 'Failed to send message. Please try again.';
        setError(message);
        if (message.toLowerCase().includes('unable to reach')) {
          setIsOnline(false);
        }
      } finally {
        setIsSending(false);
      }
    },
    [activeConversationId, api, isSending]
  );

  const clearError = useCallback(() => setError(null), []);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeConversationId) ?? null,
    [conversations, activeConversationId]
  );

  return {
    viewMode,
    conversations,
    activeConversation,
    activeConversationId,
    messages,
    suggestedPrompts,
    isLoadingHistory,
    isSending,
    error,
    isOnline,
    openMini,
    closeChat,
    minimizeChat,
    enterFullscreen,
    exitFullscreen,
    toggleLauncher,
    startNewConversation,
    selectConversation,
    deleteConversation,
    sendMessage,
    clearError,
  };
}
