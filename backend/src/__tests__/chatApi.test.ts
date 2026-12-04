import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../app.js';
import { detectIntent } from '../services/intentRouter.js';
import { CheapSharkService } from '../services/providers/cheapSharkService.js';
import { GameCatalogService } from '../services/providers/gameCatalogService.js';
import { GamerPowerService } from '../services/providers/gamerPowerService.js';
import { IgdbService } from '../services/providers/igdbService.js';
import { RawgService } from '../services/providers/rawgService.js';
import { SteamService } from '../services/providers/steamService.js';
import { TtlCache } from '../utils/ttlCache.js';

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

describe('Phase 03 Security, Rate Limiting, Caching & Token Refresh', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('enforces rate limits, security headers, and oversized payload protection', async () => {
    const { app, closeDb } = createApp({
      dbPath: ':memory:',
      corsOrigin: '*',
      enableIgdb: false,
      enableRawg: false,
      enableSteam: false,
      enableCheapShark: false,
      enableGamerPower: false,
      rateLimitWindowMs: 60_000,
      rateLimitMaxRequests: 2,
    });

    try {
      const res1 = await request(app).post('/api/messages').send({ message: 'Hi GameNexus' });
      expect(res1.status).toBe(201);
      expect(res1.headers['x-content-type-options']).toBe('nosniff');
      expect(res1.headers['x-frame-options']).toBe('DENY');

      const res2 = await request(app).post('/api/messages').send({ message: 'Best RPG?' });
      expect(res2.status).toBe(201);

      const res3 = await request(app).post('/api/messages').send({ message: 'Third request' });
      expect(res3.status).toBe(429);
      expect(res3.headers['retry-after']).toBeDefined();

      const oversized = await request(app)
        .post('/api/conversations')
        .send({ title: 'A'.repeat(75_000) });
      expect(oversized.status).toBe(413);
    } finally {
      closeDb();
    }
  });

  it('evicts expired and excess entries in TtlCache', async () => {
    const cache = new TtlCache<string>(50, 2);
    cache.set('k1', 'v1');
    cache.set('k2', 'v2');
    cache.set('k3', 'v3');
    expect(cache.size()).toBe(2);
    expect(cache.get('k1')).toBeUndefined();
    expect(cache.get('k3')).toBe('v3');

    await new Promise((r) => setTimeout(r, 70));
    expect(cache.get('k3')).toBeUndefined();
  });

  it('acquires Twitch OAuth token and refreshes on 401 in IgdbService', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    fetchSpy
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ access_token: 'tok-1', expires_in: 3600, token_type: 'bearer' }), {
          status: 200,
        })
      )
      .mockResolvedValueOnce(new Response('Unauthorized', { status: 401 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ access_token: 'tok-2', expires_in: 3600, token_type: 'bearer' }), {
          status: 200,
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify([{ id: 1942, name: 'The Witcher 3: Wild Hunt' }]), {
          status: 200,
        })
      );

    const igdb = new IgdbService({
      enabled: true,
      clientId: 'test-id',
      clientSecret: 'test-secret',
    });

    const games = await igdb.searchGames('Witcher 3', 1);
    expect(games).toHaveLength(1);
    expect(games[0].title).toBe('The Witcher 3: Wild Hunt');
    expect(fetchSpy).toHaveBeenCalledTimes(4);
  });

  it('handles Steam cc=in pricing, is_free, and unavailable/incomplete responses', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    fetchSpy
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            '1091500': {
              success: true,
              data: {
                steam_appid: 1091500,
                name: 'Cyberpunk 2077',
                price_overview: { currency: 'INR', final_formatted: '₹ 2,999', discount_percent: 0 },
              },
            },
          }),
          { status: 200 }
        )
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ '999999999': { success: false } }), { status: 200 })
      );

    const steam = new SteamService({ enabled: true, countryCode: 'in', language: 'english' });
    const game = await steam.getGameById('1091500');
    expect(game?.priceInfo?.currency).toBe('INR');
    expect(game?.priceInfo?.finalFormatted).toBe('₹ 2,999');
    expect(fetchSpy.mock.calls[0][0]).toContain('cc=in');

    const missing = await steam.getGameById('999999999');
    expect(missing).toBeNull();
  });

  it('handles CheapShark stores, game details, and provider downtime gracefully', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    fetchSpy
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify([
            { storeID: '1', storeName: 'Steam', isActive: 1 },
            { storeID: '99', storeName: 'InactiveStore', isActive: 0 },
          ]),
          { status: 200 }
        )
      )
      .mockResolvedValueOnce(new Response('Service Unavailable', { status: 503 }));

    const cs = new CheapSharkService({ enabled: true });
    const stores = await cs.getStores();
    expect(stores).toHaveLength(1);
    expect(stores[0].storeName).toBe('Steam');

    await expect(cs.getGameDetails('612')).rejects.toThrow(/HTTP 503/);
  });

  it('filters expired GamerPower giveaways and handles empty status:0 responses', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    fetchSpy
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify([
            {
              id: 1,
              title: 'Active Game',
              worth: '$9.99',
              platforms: 'PC, Steam',
              type: 'Game',
              end_date: '2099-12-31 23:59:00',
              open_giveaway_url: 'https://www.gamerpower.com/open/active-game',
              thumbnail: 'https://www.gamerpower.com/thumb.jpg',
              status: 'Active',
            },
            {
              id: 2,
              title: 'Expired Game',
              worth: '$19.99',
              platforms: 'PC',
              type: 'Game',
              end_date: '2020-01-01 00:00:00',
              open_giveaway_url: 'https://www.gamerpower.com/open/expired',
              status: 'Active',
            },
          ]),
          { status: 200 }
        )
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ status: 0, status_message: 'No active giveaways' }), {
          status: 200,
        })
      );

    const gp = new GamerPowerService({ enabled: true });
    const active = await gp.getActiveGiveaways(5, 'steam', 'game');
    expect(active).toHaveLength(1);
    expect(active[0].title).toBe('Active Game');
    expect(active[0].thumbnail).toBe('https://www.gamerpower.com/thumb.jpg');

    const empty = await gp.getActiveGiveaways(5, 'ps5', 'loot');
    expect(empty).toEqual([]);
  });
});
