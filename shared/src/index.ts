import { z } from 'zod';

export const MessageRoleSchema = z.enum(['user', 'assistant', 'system']);
export type MessageRole = z.infer<typeof MessageRoleSchema>;

export type DataProviderName = 'igdb' | 'rawg' | 'steam' | 'cheapshark' | 'gamerpower' | 'gemini';

export interface SourceCitation {
  provider: DataProviderName;
  label: string;
  url?: string;
  fetchedAt: string;
}

export interface GamePriceInfo {
  currency?: string;
  initialFormatted?: string;
  finalFormatted?: string;
  discountPercent?: number;
  storeUrl?: string;
}

export interface GameCard {
  id: string;
  provider: 'igdb' | 'rawg' | 'steam';
  title: string;
  summary?: string;
  coverUrl?: string;
  screenshots?: string[];
  platforms?: string[];
  genres?: string[];
  developers?: string[];
  publishers?: string[];
  releaseDate?: string;
  rating?: number;
  franchises?: string[];
  expansions?: string[];
  systemRequirements?: {
    minimum?: string;
    recommended?: string;
  };
  priceInfo?: GamePriceInfo;
  url?: string;
  fetchedAt: string;
}

export interface PriceDeal {
  title: string;
  storeName: string;
  normalPrice: string;
  salePrice: string;
  savingsPercent: number;
  historicalLow?: string;
  dealUrl: string;
  thumbUrl?: string;
  fetchedAt: string;
}

export interface GiveawayItem {
  id: number;
  title: string;
  worth: string;
  platforms: string;
  type: string;
  endDate: string;
  openGiveawayUrl: string;
  thumbnail?: string;
  description?: string;
  fetchedAt: string;
}

export type ChatIntent =
  | 'game_lookup'
  | 'hardware_compatibility'
  | 'cross_platform'
  | 'recommendations'
  | 'price_comparison'
  | 'giveaways'
  | 'latest_news'
  | 'out_of_scope'
  | 'general_gaming';

export interface ChatMessageMetadata {
  intent?: ChatIntent;
  isOutOfScope?: boolean;
  games?: GameCard[];
  deals?: PriceDeal[];
  giveaways?: GiveawayItem[];
  citations?: SourceCitation[];
  usedFallback?: boolean;
}

export const ChatMessageSchema = z.object({
  id: z.string(),
  conversationId: z.string(),
  role: MessageRoleSchema,
  content: z.string(),
  createdAt: z.string(),
  metadata: z.custom<ChatMessageMetadata>().optional(),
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

export const GameSearchQuerySchema = z.object({
  q: z.string().trim().min(1, 'Search query is required').max(120),
  limit: z.coerce.number().int().min(1).max(20).default(6),
});

export const GameCompareQuerySchema = z.object({
  a: z.string().trim().min(1, 'First game is required').max(120),
  b: z.string().trim().min(1, 'Second game is required').max(120),
});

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

export interface StreamChunkEvent {
  type: 'meta' | 'delta' | 'done' | 'error';
  conversation?: Conversation;
  userMessage?: ChatMessage;
  assistantMessage?: ChatMessage;
  metadata?: ChatMessageMetadata;
  delta?: string;
  error?: string;
}

export interface GameNexusWidgetConfig {
  /** Base URL for the GameNexus AI backend API (e.g. "https://api.example.com/api") */
  apiBaseUrl: string;
  /** Position of the floating launcher */
  position?: 'bottom-right' | 'bottom-left';
  /** Brand title displayed in the header */
  brandName?: string;
  /** Optional custom logo image URL */
  logoUrl?: string;
  /** Primary accent color (hex, e.g. "#7c3aed") */
  primaryColor?: string;
  /** Secondary accent color (hex, e.g. "#2563eb") */
  secondaryColor?: string;
  /** Color theme for the widget */
  theme?: 'dark' | 'light';
  /** Subtitle / status text */
  statusText?: string;
  /** Initial greeting shown in empty conversations */
  welcomeMessage?: string;
  /** Optional custom suggested prompts */
  suggestedPrompts?: SuggestedPrompt[];
  /** Accent theme preset */
  accentPreset?: 'purple-blue' | 'electric-cyan';
  /** Start with chat window open */
  defaultOpen?: boolean;
  /** Z-index for the floating widget container */
  zIndex?: number;
}
