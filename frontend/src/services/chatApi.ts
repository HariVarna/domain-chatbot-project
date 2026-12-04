import type {
  Conversation,
  ConversationWithMessages,
  SendMessageResponse,
  StreamChunkEvent,
  SuggestedPrompt,
} from '@gamenexus/shared';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export class ChatApiClient {
  private readonly baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
  }

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}${path}`, {
        ...init,
        headers: {
          'Content-Type': 'application/json',
          ...(init?.headers ?? {}),
        },
      });
    } catch {
      throw new ApiError(
        'Unable to reach GameNexus AI server. Please check that the backend is running.'
      );
    }

    if (response.status === 204) {
      return undefined as T;
    }

    let data: unknown;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (!response.ok) {
      const errorMessage =
        typeof data === 'object' && data !== null && 'error' in data
          ? String((data as { error: unknown }).error)
          : `Request failed with status ${response.status}`;
      throw new ApiError(errorMessage, response.status);
    }

    return data as T;
  }

  async getHealth(): Promise<{ status: string; providers?: Record<string, boolean> }> {
    return this.request<{ status: string; providers?: Record<string, boolean> }>('/health');
  }

  async getSuggestedPrompts(): Promise<SuggestedPrompt[]> {
    const data = await this.request<{ prompts: SuggestedPrompt[] }>('/prompts');
    return data.prompts;
  }

  async listConversations(): Promise<Conversation[]> {
    const data = await this.request<{ conversations: Conversation[] }>('/conversations');
    return data.conversations;
  }

  async createConversation(title?: string): Promise<Conversation> {
    const data = await this.request<{ conversation: Conversation }>('/conversations', {
      method: 'POST',
      body: JSON.stringify(title ? { title } : {}),
    });
    return data.conversation;
  }

  async getConversation(id: string, signal?: AbortSignal): Promise<ConversationWithMessages> {
    return this.request<ConversationWithMessages>(`/conversations/${encodeURIComponent(id)}`, {
      signal,
    });
  }

  async deleteConversation(id: string): Promise<void> {
    return this.request<void>(`/conversations/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  }

  async sendMessage(message: string, conversationId?: string): Promise<SendMessageResponse> {
    return this.request<SendMessageResponse>('/messages', {
      method: 'POST',
      body: JSON.stringify({
        message,
        ...(conversationId ? { conversationId } : {}),
      }),
    });
  }

  async sendMessageStream(
    message: string,
    conversationId: string | undefined,
    onEvent: (event: StreamChunkEvent) => void,
    signal?: AbortSignal
  ): Promise<void> {
    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}/messages/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          ...(conversationId ? { conversationId } : {}),
        }),
        signal,
      });
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        throw err;
      }
      throw new ApiError(
        'Unable to reach GameNexus AI server. Please check that the backend is running.'
      );
    }

    if (!response.ok) {
      let msg = `Request failed with status ${response.status}`;
      try {
        const errBody = (await response.json()) as { error?: string };
        if (errBody?.error) msg = errBody.error;
      } catch {
        // ignore JSON parse failure
      }
      throw new ApiError(msg, response.status);
    }

    if (!response.body) {
      const fallback = await this.sendMessage(message, conversationId);
      onEvent({
        type: 'done',
        conversation: fallback.conversation,
        userMessage: fallback.userMessage,
        assistantMessage: fallback.assistantMessage,
      });
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const parts = buffer.split('\n\n');
      buffer = parts.pop() ?? '';

      for (const block of parts) {
        const line = block
          .split('\n')
          .find((l) => l.startsWith('data: '));
        if (!line) continue;
        try {
          const parsed = JSON.parse(line.slice(6)) as StreamChunkEvent;
          onEvent(parsed);
        } catch {
          // ignore malformed SSE chunk
        }
      }
    }
  }
}
