import { Router } from 'express';
import {
  CreateConversationRequestSchema,
  SendMessageRequestSchema,
} from '@gamenexus/shared';
import type { ChatRepository } from '../db/chatRepository.js';
import type { MockAiService } from '../services/mockAiService.js';
import { HttpError } from '../middleware/errorHandler.js';

export function createChatRouter(
  repository: ChatRepository,
  aiService: MockAiService
): Router {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'gamenexus-ai-backend',
      timestamp: new Date().toISOString(),
    });
  });

  router.get('/prompts', (_req, res) => {
    res.json({
      prompts: aiService.getSuggestedPrompts(),
    });
  });

  router.get('/conversations', (_req, res) => {
    const conversations = repository.listConversations();
    res.json({ conversations });
  });

  router.post('/conversations', (req, res, next) => {
    try {
      const body = CreateConversationRequestSchema.parse(req.body ?? {});
      const conversation = repository.createConversation(body.title ?? 'New Gaming Session');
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

      let conversation = parsed.conversationId
        ? repository.getConversationById(parsed.conversationId)
        : null;

      if (parsed.conversationId && !conversation) {
        throw new HttpError(404, 'Conversation not found');
      }

      if (!conversation) {
        const title = aiService.deriveConversationTitle(parsed.message);
        conversation = repository.createConversation(title);
      } else if (conversation.title === 'New Gaming Session') {
        const existing = repository.getConversationWithMessages(conversation.id);
        if (existing && existing.messages.length === 0) {
          const derived = aiService.deriveConversationTitle(parsed.message);
          repository.updateConversationTitle(conversation.id, derived);
        }
      }

      const userMessage = repository.addMessage(conversation.id, 'user', parsed.message);
      const history = repository.getConversationWithMessages(conversation.id)?.messages ?? [];
      const replyContent = await aiService.generateReply(parsed.message, history);
      const assistantMessage = repository.addMessage(
        conversation.id,
        'assistant',
        replyContent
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

  return router;
}
