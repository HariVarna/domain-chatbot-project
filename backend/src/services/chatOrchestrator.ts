import type {
  ChatMessage,
  ChatMessageMetadata,
  GameCard,
  GiveawayItem,
  PriceDeal,
  SourceCitation,
  SuggestedPrompt,
} from '@gamenexus/shared';
import type { GeminiService } from './geminiService.js';
import { detectIntent } from './intentRouter.js';
import type { CheapSharkService } from './providers/cheapSharkService.js';
import type { GameCatalogService } from './providers/gameCatalogService.js';
import type { GamerPowerService } from './providers/gamerPowerService.js';

export const PHASE_02_SUGGESTED_PROMPTS: SuggestedPrompt[] = [
  {
    id: 'prompt-gtav-specs',
    label: 'Can my PC run GTA V?',
    prompt: 'Can my PC run GTA V?',
    category: 'hardware',
  },
  {
    id: 'prompt-openworld',
    label: 'Best open-world games?',
    prompt: 'Best open-world games?',
    category: 'recommendations',
  },
  {
    id: 'prompt-elden-ds',
    label: 'Compare Elden Ring and Dark Souls.',
    prompt: 'Compare Elden Ring and Dark Souls.',
    category: 'guides',
  },
  {
    id: 'prompt-free-games',
    label: 'Show me free games.',
    prompt: 'Show me free games.',
    category: 'deals',
  },
  {
    id: 'prompt-upcoming-pc',
    label: 'Upcoming PC releases?',
    prompt: 'Upcoming PC releases?',
    category: 'recommendations',
  },
];

export interface OrchestratedReply {
  content: string;
  metadata: ChatMessageMetadata;
}

export class ChatOrchestrator {
  constructor(
    private readonly gemini: GeminiService,
    private readonly catalog: GameCatalogService,
    private readonly cheapShark: CheapSharkService,
    private readonly gamerPower: GamerPowerService
  ) {}

  getSuggestedPrompts(): SuggestedPrompt[] {
    return PHASE_02_SUGGESTED_PROMPTS;
  }

  deriveConversationTitle(firstMessage: string): string {
    const cleaned = firstMessage.replace(/\s+/g, ' ').trim();
    if (cleaned.length <= 44) return cleaned;
    return `${cleaned.slice(0, 41).trimEnd()}...`;
  }

  async prepareContext(userMessage: string): Promise<{
    metadata: ChatMessageMetadata;
    groundedPrompt: string;
    directReply?: string;
  }> {
    const { intent, extractedQueries } = detectIntent(userMessage);
    const games: GameCard[] = [];
    const deals: PriceDeal[] = [];
    const giveaways: GiveawayItem[] = [];
    const citations: SourceCitation[] = [];
    const providerNotes: string[] = [];

    if (intent === 'out_of_scope') {
      return {
        metadata: { intent, isOutOfScope: true },
        groundedPrompt: userMessage,
        directReply:
          "I'm **GameNexus AI**, a gaming-specialist assistant. I can't help with unrelated topics, but I'd be happy to help you with video games, PC/console hardware, game deals, free giveaways, walkthroughs, or game development questions!",
      };
    }

    if (intent === 'latest_news') {
      return {
        metadata: { intent, usedFallback: true },
        groundedPrompt: userMessage,
        directReply:
          "I don't currently have a verified live gaming news feed configured, so I won't guess or invent recent announcements. However, I can look up **specific game details**, **current PC deals**, or **active free game giveaways** right now if you'd like!",
      };
    }

    if (intent === 'giveaways') {
      try {
        const active = await this.gamerPower.getActiveGiveaways(5);
        giveaways.push(...active);
        if (active.length > 0) {
          citations.push({
            provider: 'gamerpower',
            label: 'GamerPower Giveaways',
            url: 'https://www.gamerpower.com/giveaways',
            fetchedAt: active[0].fetchedAt,
          });
        } else {
          providerNotes.push('No active free game giveaways were returned by GamerPower.');
        }
      } catch (err) {
        providerNotes.push(
          `GamerPower giveaway lookup unavailable: ${err instanceof Error ? err.message : 'error'}`
        );
      }
    }

    if (intent === 'price_comparison') {
      const queries = extractedQueries.filter(Boolean).slice(0, 2);
      for (const q of queries) {
        try {
          const foundDeals = await this.cheapShark.searchDeals(q, 2);
          deals.push(...foundDeals);
        } catch (err) {
          providerNotes.push(
            `CheapShark lookup failed for "${q}": ${err instanceof Error ? err.message : 'error'}`
          );
        }
      }
      if (deals.length > 0) {
        citations.push({
          provider: 'cheapshark',
          label: 'CheapShark PC Deals',
          url: 'https://www.cheapshark.com',
          fetchedAt: deals[0].fetchedAt,
        });
      }
    }

    if (
      intent === 'game_lookup' ||
      intent === 'hardware_compatibility' ||
      intent === 'cross_platform' ||
      intent === 'recommendations'
    ) {
      const query = extractedQueries[0] || userMessage;
      const result = await this.catalog.searchGames(query, 3);
      games.push(...result.games);
      citations.push(...result.citations);
      if (result.errors.length > 0) {
        providerNotes.push(...result.errors);
      }
    }

    const dataContext = this.buildGroundedContext(games, deals, giveaways, providerNotes);
    const groundedPrompt = dataContext
      ? `USER_QUESTION:\n${userMessage}\n\nVERIFIED_EXTERNAL_DATA (fetched ${new Date().toISOString()}):\n${dataContext}\n\nAnswer the user's question accurately using the verified data above where applicable. Distinguish verified data from general gaming knowledge, and never invent missing specs or prices.`
      : userMessage;

    return {
      metadata: {
        intent,
        ...(games.length > 0 ? { games } : {}),
        ...(deals.length > 0 ? { deals } : {}),
        ...(giveaways.length > 0 ? { giveaways } : {}),
        ...(citations.length > 0 ? { citations } : {}),
      },
      groundedPrompt,
    };
  }

  async generateResponse(
    userMessage: string,
    history: ChatMessage[]
  ): Promise<OrchestratedReply> {
    const prepared = await this.prepareContext(userMessage);
    if (prepared.directReply) {
      return { content: prepared.directReply, metadata: prepared.metadata };
    }

    if (!this.gemini.isConfigured()) {
      return {
        content: this.buildFallbackReply(userMessage, prepared.metadata),
        metadata: { ...prepared.metadata, usedFallback: true },
      };
    }

    try {
      const content = await this.gemini.generateReply(history, prepared.groundedPrompt);
      const citations = [...(prepared.metadata.citations ?? [])];
      citations.push({
        provider: 'gemini',
        label: 'Google Gemini AI',
        fetchedAt: new Date().toISOString(),
      });
      return {
        content,
        metadata: { ...prepared.metadata, citations },
      };
    } catch (err) {
      const reason = err instanceof Error ? err.message : 'AI service error';
      return {
        content: this.buildFallbackReply(userMessage, prepared.metadata, reason),
        metadata: { ...prepared.metadata, usedFallback: true },
      };
    }
  }

  async streamResponse(
    userMessage: string,
    history: ChatMessage[],
    callbacks: {
      onMeta: (metadata: ChatMessageMetadata) => void;
      onDelta: (delta: string) => void;
    }
  ): Promise<OrchestratedReply> {
    const prepared = await this.prepareContext(userMessage);

    if (prepared.directReply) {
      callbacks.onMeta(prepared.metadata);
      callbacks.onDelta(prepared.directReply);
      return { content: prepared.directReply, metadata: prepared.metadata };
    }

    if (!this.gemini.isConfigured()) {
      const fallbackMeta = { ...prepared.metadata, usedFallback: true };
      const fallbackText = this.buildFallbackReply(userMessage, prepared.metadata);
      callbacks.onMeta(fallbackMeta);
      callbacks.onDelta(fallbackText);
      return { content: fallbackText, metadata: fallbackMeta };
    }

    const citations = [
      ...(prepared.metadata.citations ?? []),
      {
        provider: 'gemini' as const,
        label: 'Google Gemini AI',
        fetchedAt: new Date().toISOString(),
      },
    ];
    const finalMeta: ChatMessageMetadata = { ...prepared.metadata, citations };
    callbacks.onMeta(finalMeta);

    try {
      const content = await this.gemini.streamReply(
        history,
        prepared.groundedPrompt,
        callbacks.onDelta
      );
      return { content, metadata: finalMeta };
    } catch (err) {
      const reason = err instanceof Error ? err.message : 'AI service error';
      const fallbackText = this.buildFallbackReply(userMessage, prepared.metadata, reason);
      callbacks.onDelta(fallbackText);
      return {
        content: fallbackText,
        metadata: { ...prepared.metadata, usedFallback: true },
      };
    }
  }

  private buildGroundedContext(
    games: GameCard[],
    deals: PriceDeal[],
    giveaways: GiveawayItem[],
    notes: string[]
  ): string {
    const sections: string[] = [];

    if (games.length > 0) {
      sections.push(
        'GAMES:\n' +
          JSON.stringify(
            games.map((g) => ({
              provider: g.provider,
              title: g.title,
              releaseDate: g.releaseDate,
              platforms: g.platforms,
              genres: g.genres,
              developers: g.developers,
              publishers: g.publishers,
              rating: g.rating,
              priceInfo: g.priceInfo,
              systemRequirements: g.systemRequirements,
              summary: g.summary?.slice(0, 300),
              fetchedAt: g.fetchedAt,
            })),
            null,
            2
          )
      );
    }

    if (deals.length > 0) {
      sections.push('PC_DEALS (CheapShark):\n' + JSON.stringify(deals, null, 2));
    }

    if (giveaways.length > 0) {
      sections.push('FREE_GIVEAWAYS (GamerPower):\n' + JSON.stringify(giveaways, null, 2));
    }

    if (notes.length > 0) {
      sections.push('PROVIDER_NOTES:\n- ' + notes.join('\n- '));
    }

    return sections.join('\n\n');
  }

  private buildFallbackReply(
    userMessage: string,
    metadata: ChatMessageMetadata,
    errorReason?: string
  ): string {
    const parts: string[] = [];

    if (metadata.games && metadata.games.length > 0) {
      const top = metadata.games[0];
      parts.push(
        `Here is the verified game data I retrieved from **${top.provider.toUpperCase()}** for **${top.title}**:`
      );
      if (top.platforms?.length) parts.push(`• **Platforms:** ${top.platforms.join(', ')}`);
      if (top.genres?.length) parts.push(`• **Genres:** ${top.genres.join(', ')}`);
      if (top.releaseDate) parts.push(`• **Release Date:** ${top.releaseDate}`);
      if (top.priceInfo?.finalFormatted) {
        parts.push(`• **Current Price:** ${top.priceInfo.finalFormatted}`);
      }
      if (top.summary) parts.push(`\n${top.summary}`);
    } else if (metadata.deals && metadata.deals.length > 0) {
      parts.push('Here are the verified PC price deals from **CheapShark**:');
      for (const d of metadata.deals) {
        parts.push(
          `• **${d.title}** — **${d.salePrice}** (was ${d.normalPrice}, -${d.savingsPercent}%) at ${d.storeName}${d.historicalLow ? ` • Historical low: ${d.historicalLow}` : ''}`
        );
      }
    } else if (metadata.giveaways && metadata.giveaways.length > 0) {
      parts.push('Here are the currently active free game giveaways from **GamerPower**:');
      for (const g of metadata.giveaways) {
        parts.push(`• **${g.title}** (${g.platforms}) — Worth ${g.worth}, ends ${g.endDate}`);
      }
    } else {
      parts.push(
        `I received your gaming question ("${userMessage.slice(0, 80)}"), but the Gemini AI service is currently ${errorReason ? `unavailable (${errorReason})` : 'not configured with an API key'}.`
      );
      parts.push(
        'Once `GEMINI_API_KEY` is configured in the backend `.env`, I can provide full AI-powered gaming explanations alongside live database, deal, and giveaway lookups.'
      );
    }

    return parts.join('\n');
  }
}
