import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../app.js';
import { detectIntent } from '../services/intentRouter.js';
import { GameCatalogService } from '../services/providers/gameCatalogService.js';
import { IgdbService } from '../services/providers/igdbService.js';
import { RawgService } from '../services/providers/rawgService.js';
import { SteamService } from '../services/providers/steamService.js';

describe('Intent Router', () => {
  it('classifies gaming and out-of-scope queries accurately', () => {
    expect(detectIntent('What is GTA V?').intent).toBe('game_lookup');
    expect(detectIntent('Can my laptop run Cyberpunk 2077?').intent).toBe('hardware_compatibility');
    expect(detectIntent('Is Fortnite cross-platform?').intent).toBe('cross_platform');
    expect(detectIntent('Find games like Elden Ring.').intent).toBe('recommendations');
    expect(detectIntent('Which is cheaper, Elden Ring or Hades II?').intent).toBe('price_comparison');
    expect(detectIntent('Are there any free games?').intent).toBe('giveaways');
    expect(detectIntent('Tell me the latest gaming updates.').intent).toBe('latest_news');
    expect(detectIntent('Explain quantum physics.').intent).toBe('out_of_scope');
    // Technical question about game dev should NOT be rejected
    expect(detectIntent('How do I write a custom shader in Unity?').intent).not.toBe('out_of_scope');
  });
});

describe('GameCatalogService Provider Fallback', () => {
  it('falls back from IGDB to RAWG to Steam without crashing on failures', async () => {
    const igdb = new IgdbService({ enabled: true, clientId: 'id', clientSecret: 'sec' });
    const rawg = new RawgService({ enabled: true, apiKey: 'key' });
    const steam = new SteamService({ enabled: true });

    vi.spyOn(igdb, 'searchGames').mockRejectedValue(new Error('IGDB 500'));
    vi.spyOn(rawg, 'searchGames').mockResolvedValue([]);
    vi.spyOn(steam, 'searchGames').mockResolvedValue([
      {
        id: '1091500',
        provider: 'steam',
        title: 'Cyberpunk 2077',
        platforms: ['Windows'],
        fetchedAt: new Date().toISOString(),
      },
    ]);

    const catalog = new GameCatalogService(igdb, rawg, steam);
    const result = await catalog.searchGames('Cyberpunk 2077', 1);

    expect(result.games).toHaveLength(1);
    expect(result.games[0].provider).toBe('steam');
    expect(result.citations[0].provider).toBe('steam');
    expect(result.errors).toContain('IGDB 500');
  });
});

describe('GameNexus AI Phase 02 Backend API', () => {
  let app: ReturnType<typeof createApp>['app'];
  let closeDb: () => void;

  beforeEach(() => {
    const instance = createApp({
      dbPath: ':memory:',
      corsOrigin: '*',
      enableIgdb: false,
      enableRawg: false,
      enableSteam: false,
      enableCheapShark: false,
      enableGamerPower: false,
    });
    app = instance.app;
    closeDb = instance.closeDb;
  });

  afterEach(() => {
    closeDb();
  });

  it('reports health and provider configuration flags without exposing secrets', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.providers).toEqual({
      gemini: false,
      igdb: false,
      rawg: false,
      steam: false,
      cheapshark: false,
      gamerpower: false,
    });
  });

  it('politely rejects out-of-scope questions and refuses to invent latest news', async () => {
    const oosRes = await request(app)
      .post('/api/messages')
      .send({ message: 'Explain quantum physics.' });
    expect(oosRes.status).toBe(201);
    expect(oosRes.body.assistantMessage.metadata?.isOutOfScope).toBe(true);
    expect(oosRes.body.assistantMessage.content).toMatch(/gaming-specialist/i);

    const newsRes = await request(app)
      .post('/api/messages')
      .send({ message: 'Tell me the latest gaming updates.' });
    expect(newsRes.status).toBe(201);
    expect(newsRes.body.assistantMessage.content).toMatch(/news feed/i);
  });

  it('handles missing API keys gracefully, persists conversations, and supports simultaneous requests', async () => {
    const [r1, r2] = await Promise.all([
      request(app).post('/api/messages').send({ message: 'What is Elden Ring?' }),
      request(app).post('/api/messages').send({ message: 'Recommend a co-op shooter' }),
    ]);

    expect(r1.status).toBe(201);
    expect(r2.status).toBe(201);
    expect(r1.body.conversation.id).not.toBe(r2.body.conversation.id);

    const followUp = await request(app)
      .post('/api/messages')
      .send({
        conversationId: r1.body.conversation.id,
        message: 'Is it good on Steam Deck?',
      });
    expect(followUp.status).toBe(201);

    const history = await request(app).get(`/api/conversations/${r1.body.conversation.id}`);
    expect(history.status).toBe(200);
    expect(history.body.messages).toHaveLength(4);

    const del = await request(app).delete(`/api/conversations/${r1.body.conversation.id}`);
    expect(del.status).toBe(204);
  });
});
