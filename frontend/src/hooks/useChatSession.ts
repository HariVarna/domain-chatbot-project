import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  customSuggestedPrompts?: SuggestedPrompt[];
}

export function useChatSession({
  apiBaseUrl,
  defaultOpen = false,
  customSuggestedPrompts,
}: UseChatSessionOptions) {
  const api = useMemo(() => new ChatApiClient(apiBaseUrl), [apiBaseUrl]);
  const abortRef = useRef<AbortController | null>(null);

  const [viewMode, setViewMode] = useState<ChatViewMode>(defaultOpen ? 'mini' : 'closed');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [suggestedPrompts, setSuggestedPrompts] = useState<SuggestedPrompt[]>([]);

  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFailedMessage, setLastFailedMessage] = useState<string | null>(null);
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
    return () => {
      abortRef.current?.abort();
    };
  }, [loadInitialData]);

  const openMini = useCallback(() => setViewMode('mini'), []);
  const closeChat = useCallback(() => setViewMode('closed'), []);
  const minimizeChat = useCallback(() => setViewMode('closed'), []);
  const enterFullscreen = useCallback(() => setViewMode('fullscreen'), []);
  const exitFullscreen = useCallback(() => setViewMode('mini'), []);
  const toggleLauncher = useCallback(() => {
    setViewMode((prev) => (prev === 'closed' ? 'mini' : 'closed'));
  }, []);

  const startNewConversation = useCallback(() => {
    abortRef.current?.abort();
    setActiveConversationId(null);
    setMessages([]);
    setError(null);
    setLastFailedMessage(null);
    setIsSending(false);
  }, []);

  const selectConversation = useCallback(
    async (conversationId: string) => {
      if (conversationId === activeConversationId && messages.length > 0) {
        return;
      }
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setIsLoadingHistory(true);
      setError(null);
      try {
        const data = await api.getConversation(conversationId, controller.signal);
        setActiveConversationId(data.conversation.id);
        setMessages(data.messages);
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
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
      setLastFailedMessage(null);
      setIsSending(true);

      const tempUserId = `temp-user-${Date.now()}`;
      const tempAssistantId = `temp-ai-${Date.now()}`;

      const optimisticUserMsg: ChatMessage = {
        id: tempUserId,
        conversationId: activeConversationId ?? 'pending',
        role: 'user',
        content: trimmed,
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, optimisticUserMsg]);

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        await api.sendMessageStream(
          trimmed,
          activeConversationId ?? undefined,
          (event) => {
          if (event.type === 'meta') {
            setIsOnline(true);
            if (event.conversation) {
              setActiveConversationId(event.conversation.id);
            }
            const streamAssistantMsg: ChatMessage = {
              id: tempAssistantId,
              conversationId: event.conversation?.id ?? activeConversationId ?? 'pending',
              role: 'assistant',
              content: '',
              createdAt: new Date().toISOString(),
              metadata: event.metadata,
            };
            setMessages((prev) => [
              ...prev.filter((m) => m.id !== tempUserId),
              ...(event.userMessage ? [event.userMessage] : [optimisticUserMsg]),
              streamAssistantMsg,
            ]);
          } else if (event.type === 'delta' && event.delta) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === tempAssistantId
                  ? { ...m, content: m.content + event.delta }
                  : m
              )
            );
          } else if (event.type === 'done' && event.conversation && event.assistantMessage) {
            setIsOnline(true);
            setActiveConversationId(event.conversation.id);

            setMessages((prev) => [
              ...prev.filter(
                (m) =>
                  m.id !== tempUserId &&
                  m.id !== tempAssistantId &&
                  m.id !== event.userMessage?.id &&
                  m.id !== event.assistantMessage?.id
              ),
              ...(event.userMessage ? [event.userMessage] : []),
              event.assistantMessage!,
            ]);

            setConversations((prev) => {
              const withoutCurrent = prev.filter((c) => c.id !== event.conversation!.id);
              return [
                {
                  ...event.conversation!,
                  lastMessagePreview: event.assistantMessage!.content.slice(0, 90),
                },
                ...withoutCurrent,
              ];
            });
          } else if (event.type === 'error') {
            throw new Error(event.error || 'Streaming failed');
          }
        },
        controller.signal
        );
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
        setMessages((prev) =>
          prev.filter((m) => m.id !== tempUserId && m.id !== tempAssistantId)
        );
        const message =
          err instanceof Error ? err.message : 'Failed to send message. Please try again.';
        setError(message);
        setLastFailedMessage(trimmed);
        if (message.toLowerCase().includes('unable to reach')) {
          setIsOnline(false);
        }
      } finally {
        setIsSending(false);
      }
    },
    [activeConversationId, api, isSending]
  );

  const retryLastMessage = useCallback(() => {
    if (!lastFailedMessage || isSending) return;
    const msg = lastFailedMessage;
    setLastFailedMessage(null);
    void sendMessage(msg);
  }, [isSending, lastFailedMessage, sendMessage]);

  const clearError = useCallback(() => {
    setError(null);
    setLastFailedMessage(null);
  }, []);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeConversationId) ?? null,
    [conversations, activeConversationId]
  );

  const effectivePrompts =
    customSuggestedPrompts && customSuggestedPrompts.length > 0
      ? customSuggestedPrompts
      : suggestedPrompts;

  return {
    viewMode,
    conversations,
    activeConversation,
    activeConversationId,
    messages,
    suggestedPrompts: effectivePrompts,
    isLoadingHistory,
    isSending,
    error,
    canRetry: Boolean(lastFailedMessage),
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
    retryLastMessage,
    clearError,
  };
}
