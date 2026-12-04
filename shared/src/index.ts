import { z } from 'zod';

export const MessageRoleSchema = z.enum(['user', 'assistant', 'system']);
export type MessageRole = z.infer<typeof MessageRoleSchema>;

export const ChatMessageSchema = z.object({
  id: z.string(),
  conversationId: z.string(),
  role: MessageRoleSchema,
  content: z.string(),
  createdAt: z.string(),
});
export type ChatMessage = z.infer<typeof ChatMessageSchema>;

export const ConversationSchema = z.object({
  id: z.string(),
  title: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  messageCount: z.number().int().nonnegative().optional(),
  lastMessagePreview: z.string().optional(),
});
export type Conversation = z.infer<typeof ConversationSchema>;

export const SendMessageRequestSchema = z.object({
  conversationId: z.string().min(1).optional(),
  message: z
    .string()
    .trim()
    .min(1, 'Message cannot be empty')
    .max(2000, 'Message must be 2000 characters or fewer'),
});
export type SendMessageRequest = z.infer<typeof SendMessageRequestSchema>;

export const CreateConversationRequestSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
});
export type CreateConversationRequest = z.infer<typeof CreateConversationRequestSchema>;

export interface SendMessageResponse {
  conversation: Conversation;
  userMessage: ChatMessage;
  assistantMessage: ChatMessage;
}

export interface ConversationWithMessages {
  conversation: Conversation;
  messages: ChatMessage[];
}

export interface SuggestedPrompt {
  id: string;
  label: string;
  prompt: string;
  category: 'recommendations' | 'hardware' | 'guides' | 'deals';
}

export interface GameNexusWidgetConfig {
  /** Base URL for the GameNexus AI backend API (e.g. "http://localhost:4000/api") */
  apiBaseUrl: string;
  /** Position of the floating launcher */
  position?: 'bottom-right' | 'bottom-left';
  /** Brand title displayed in the header */
  brandName?: string;
  /** Subtitle / status text */
  statusText?: string;
  /** Initial greeting shown in empty conversations */
  welcomeMessage?: string;
  /** Accent theme preset */
  accentPreset?: 'purple-blue' | 'electric-cyan';
  /** Start with chat window open */
  defaultOpen?: boolean;
  /** Z-index for the floating widget container */
  zIndex?: number;
}
