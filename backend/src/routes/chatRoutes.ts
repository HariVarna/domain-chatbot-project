import { Router } from 'express';
import {
  CreateConversationRequestSchema,
  GameCompareQuerySchema,
  GameSearchQuerySchema,
  SendMessageRequestSchema,
  type StreamChunkEvent,
} from '@gamenexus/shared';
import type { ChatRepository } from '../db/chatRepository.js';
import { HttpError } from '../middleware/errorHandler.js';
import { sanitizeText } from '../middleware/security.js';
import type { ChatOrchestrator } from '../services/chatOrchestrator.js';
import type { CheapSharkService } from '../services/providers/cheapSharkService.js';
import type { GameCatalogService } from '../services/providers/gameCatalogService.js';
import type { GamerPowerService } from '../services/providers/gamerPowerService.js';

export interface ProviderStatusSnapshot {
  gemini: boolean;
  igdb: boolean;
  rawg: boolean;
  steam: boolean;
  cheapshark: boolean;
  gamerpower: boolean;
}

export function createChatRouter(
  repository: ChatRepository,
  orchestrator: ChatOrchestrator,
  catalog: GameCatalogService,
  cheapShark: CheapSharkService,
  gamerPower: GamerPowerService,
  providerStatus: () => ProviderStatusSnapshot
): Router {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'gamenexus-ai-backend',
      timestamp: new Date().toISOString(),
      providers: providerStatus(),
    });
  });

  router.get('/prompts', (_req, res) => {
    res.json({
      prompts: orchestrator.getSuggestedPrompts(),
    });
  });

  router.get('/conversations', (_req, res) => {
    const conversations = repository.listConversations();
    res.json({ conversations });
  });

  router.post('/conversations', (req, res, next) => {
    try {
      const body = CreateConversationRequestSchema.parse(req.body ?? {});
      const title = body.title ? sanitizeText(body.title) : 'New Gaming Session';
      const conversation = repository.createConversation(title || 'New Gaming Session');
      res.status(201).json({ conversation });
    } catch (error) {
      next(error);
    }
  });

  router.get('/conversations/:id', (req, res, next) => {
    try {
      const data = repository.getConversationWithMessages(req.params.id);
      if (!data) {
        throw new HttpError(404, 'Conversation not found');
      }
      res.json(data);
    } catch (error) {
      next(error);
    }
  });

  router.delete('/conversations/:id', (req, res, next) => {
    try {
      const deleted = repository.deleteConversation(req.params.id);
      if (!deleted) {
        throw new HttpError(404, 'Conversation not found');
      }
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  router.post('/messages', async (req, res, next) => {
    try {
      const parsed = SendMessageRequestSchema.parse(req.body);
      const cleanMessage = sanitizeText(parsed.message);
      if (!cleanMessage) {
        throw new HttpError(400, 'Message cannot be empty');
      }
      const conversation = ensureConversation(repository, orchestrator, parsed.conversationId, cleanMessage);

      const historyBefore = repository.getConversationWithMessages(conversation.id)?.messages ?? [];
      const userMessage = repository.addMessage(conversation.id, 'user', cleanMessage);

      const reply = await orchestrator.generateResponse(cleanMessage, historyBefore);
      const assistantMessage = repository.addMessage(
        conversation.id,
        'assistant',
        reply.content,
        reply.metadata
      );

      const updatedConversation = repository.getConversationById(conversation.id)!;

      res.status(201).json({
        conversation: updatedConversation,
        userMessage,
        assistantMessage,
      });
    } catch (error) {
      next(error);
    }
  });

  router.post('/messages/stream', async (req, res, next) => {
    try {
      const parsed = SendMessageRequestSchema.parse(req.body);
      const cleanMessage = sanitizeText(parsed.message);
      if (!cleanMessage) {
        throw new HttpError(400, 'Message cannot be empty');
      }
      const conversation = ensureConversation(repository, orchestrator, parsed.conversationId, cleanMessage);

      const historyBefore = repository.getConversationWithMessages(conversation.id)?.messages ?? [];
      const userMessage = repository.addMessage(conversation.id, 'user', cleanMessage);

      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders();

      const writeEvent = (event: StreamChunkEvent) => {
        res.write(`data: ${JSON.stringify(event)}\n\n`);
      };

      try {
        const reply = await orchestrator.streamResponse(cleanMessage, historyBefore, {
          onMeta: (metadata) => {
            writeEvent({
              type: 'meta',
              conversation,
              userMessage,
              metadata,
            });
          },
          onDelta: (delta) => {
            writeEvent({
              type: 'delta',
              delta,
            });
          },
        });

        const assistantMessage = repository.addMessage(
          conversation.id,
          'assistant',
          reply.content,
          reply.metadata
        );
        const updatedConversation = repository.getConversationById(conversation.id)!;

        writeEvent({
          type: 'done',
          conversation: updatedConversation,
          userMessage,
          assistantMessage,
        });
      } catch (streamErr) {
        writeEvent({
          type: 'error',
          error: streamErr instanceof Error ? streamErr.message : 'Streaming failed',
        });
      } finally {
        res.end();
      }
    } catch (error) {
      next(error);
    }
  });

  router.get('/games/search', async (req, res, next) => {
    try {
      const { q, limit } = GameSearchQuerySchema.parse(req.query);
      const result = await catalog.searchGames(q, limit);
      res.json(result);
    } catch (error) {
      next(error);
    }
  });

  router.get('/games/recommend', async (req, res, next) => {
    try {
      const { q, limit } = GameSearchQuerySchema.parse(req.query);
      const result = await catalog.searchGames(q, limit);
      res.json({
        query: q,
        recommendations: result.games,
        citations: result.citations,
      });
    } catch (error) {
      next(error);
    }
  });

  router.get('/games/compare', async (req, res, next) => {
    try {
      const { a, b } = GameCompareQuerySchema.parse(req.query);
      const [gameARes, gameBRes, dealsA, dealsB] = await Promise.all([
        catalog.searchGames(a, 1),
        catalog.searchGames(b, 1),
        cheapShark.searchDeals(a, 1).catch(() => []),
        cheapShark.searchDeals(b, 1).catch(() => []),
      ]);

      res.json({
        comparedAt: new Date().toISOString(),
        left: {
          query: a,
          game: gameARes.games[0] ?? null,
          deal: dealsA[0] ?? null,
        },
        right: {
          query: b,
          game: gameBRes.games[0] ?? null,
          deal: dealsB[0] ?? null,
        },
      });
    } catch (error) {
      next(error);
    }
  });

  router.get('/games/:provider/:id', async (req, res, next) => {
    try {
      const { provider, id } = req.params;
      if (provider !== 'igdb' && provider !== 'rawg' && provider !== 'steam') {
        throw new HttpError(400, 'Unsupported game provider');
      }
      const game = await catalog.getGameDetails(provider, id);
      if (!game) {
        throw new HttpError(404, 'Game not found');
      }
      res.json({ game });
    } catch (error) {
      next(error);
    }
  });

  router.get('/providers/cheapshark/stores', async (_req, res, next) => {
    try {
      const stores = await cheapShark.getStores();
      res.json({ stores });
    } catch (error) {
      next(error);
    }
  });

  router.get('/providers/cheapshark/games/:id', async (req, res, next) => {
    try {
      const game = await cheapShark.getGameDetails(req.params.id);
      if (!game) {
        throw new HttpError(404, 'CheapShark game not found');
      }
      res.json({ game });
    } catch (error) {
      next(error);
    }
  });

  router.get('/providers/gamerpower/giveaways', async (req, res, next) => {
    try {
      const platform = typeof req.query.platform === 'string' ? req.query.platform : undefined;
      const rawType = typeof req.query.type === 'string' ? req.query.type : 'game';
      const categoryType =
        rawType === 'loot' || rawType === 'beta' || rawType === 'all' ? rawType : 'game';
      const limit = req.query.limit ? Math.min(20, Math.max(1, Number(req.query.limit) || 6)) : 6;
      const giveaways = await gamerPower.getActiveGiveaways(limit, platform, categoryType);
      res.json({ giveaways });
    } catch (error) {
      next(error);
    }
  });

  return router;
}

function ensureConversation(
  repository: ChatRepository,
  orchestrator: ChatOrchestrator,
  conversationId: string | undefined,
  message: string
) {
  let conversation = conversationId ? repository.getConversationById(conversationId) : null;

  if (conversationId && !conversation) {
    throw new HttpError(404, 'Conversation not found');
  }

  if (!conversation) {
    const title = orchestrator.deriveConversationTitle(message);
    conversation = repository.createConversation(title);
  } else if (conversation.title === 'New Gaming Session') {
    const existing = repository.getConversationWithMessages(conversation.id);
    if (existing && existing.messages.length === 0) {
      repository.updateConversationTitle(
        conversation.id,
        orchestrator.deriveConversationTitle(message)
      );
      conversation = repository.getConversationById(conversation.id)!;
    }
  }

  return conversation;
}
