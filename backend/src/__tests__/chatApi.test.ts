import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';

describe('GameNexus AI Backend API', () => {
  let app: ReturnType<typeof createApp>['app'];
  let closeDb: () => void;

  beforeEach(() => {
    const instance = createApp({
      dbPath: ':memory:',
      corsOrigin: '*',
      mockAiMinDelayMs: 0,
      mockAiMaxDelayMs: 0,
    });
    app = instance.app;
    closeDb = instance.closeDb;
  });

  afterEach(() => {
    closeDb();
  });

  it('returns health status and suggested prompts', async () => {
    const healthRes = await request(app).get('/api/health');
    expect(healthRes.status).toBe(200);
    expect(healthRes.body.status).toBe('ok');

    const promptsRes = await request(app).get('/api/prompts');
    expect(promptsRes.status).toBe(200);
    expect(Array.isArray(promptsRes.body.prompts)).toBe(true);
    expect(promptsRes.body.prompts.length).toBeGreaterThanOrEqual(4);
  });

  it('creates a conversation, handles multiple messages, and persists history', async () => {
    const firstMsg = await request(app)
      .post('/api/messages')
      .send({ message: 'What are the best story RPGs right now?' });

    expect(firstMsg.status).toBe(201);
    expect(firstMsg.body.conversation.id).toBeTruthy();
    expect(firstMsg.body.userMessage.role).toBe('user');
    expect(firstMsg.body.assistantMessage.role).toBe('assistant');
    expect(firstMsg.body.assistantMessage.content).toContain("Baldur's Gate 3");

    const conversationId = firstMsg.body.conversation.id;

    const secondMsg = await request(app)
      .post('/api/messages')
      .send({
        conversationId,
        message: 'How can I optimize my FPS settings?',
      });

    expect(secondMsg.status).toBe(201);
    expect(secondMsg.body.conversation.id).toBe(conversationId);

    const historyRes = await request(app).get(`/api/conversations/${conversationId}`);
    expect(historyRes.status).toBe(200);
    expect(historyRes.body.messages).toHaveLength(4);
  });

  it('validates empty messages and deletes conversations', async () => {
    const invalidRes = await request(app).post('/api/messages').send({ message: '   ' });
    expect(invalidRes.status).toBe(400);

    const convRes = await request(app)
      .post('/api/conversations')
      .send({ title: 'Test Session' });
    expect(convRes.status).toBe(201);

    const deleteRes = await request(app).delete(
      `/api/conversations/${convRes.body.conversation.id}`
    );
    expect(deleteRes.status).toBe(204);

    const missingRes = await request(app).get(
      `/api/conversations/${convRes.body.conversation.id}`
    );
    expect(missingRes.status).toBe(404);
  });
});
