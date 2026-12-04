import type { ChatMessage, SuggestedPrompt } from '@gamenexus/shared';

export interface MockAiOptions {
  minDelayMs: number;
  maxDelayMs: number;
}

interface KnowledgeRule {
  id: string;
  keywords: RegExp;
  responses: string[];
}

export const SUGGESTED_PROMPTS: SuggestedPrompt[] = [
  {
    id: 'prompt-rpg',
    label: 'Best story RPGs right now',
    prompt: 'What are the best story-driven RPGs I should play right now?',
    category: 'recommendations',
  },
  {
    id: 'prompt-fps',
    label: 'Competitive FPS settings',
    prompt: 'How can I optimize my PC settings for competitive FPS games?',
    category: 'hardware',
  },
  {
    id: 'prompt-coop',
    label: 'Co-op games for 4 players',
    prompt: 'Recommend fun co-op games for a squad of 4 friends.',
    category: 'recommendations',
  },
  {
    id: 'prompt-gpu',
    label: '1440p GPU recommendation',
    prompt: 'Which GPU gives the best value for 1440p high-refresh gaming?',
    category: 'hardware',
  },
];

const GAMING_KNOWLEDGE_RULES: KnowledgeRule[] = [
  {
    id: 'rpg',
    keywords: /\b(rpg|roleplay|story|narrative|baldur|elden|witcher|cyberpunk|quest|fantasy)\b/i,
    responses: [
      `For top-tier story-driven RPGs, three standouts cover very different moods:\n\n• **Baldur's Gate 3** — Unmatched player agency, deep turn-based tactical combat, and reactive companions.\n• **Cyberpunk 2077: Phantom Liberty** — Crisp first-person build variety, gripping espionage pacing, and a dense Night City.\n• **Elden Ring** — Minimal hand-holding, massive atmospheric exploration, and rewarding boss mastery.\n\nIf you tell me whether you prefer turn-based tactics or real-time action, I can narrow this down to a specific pick.`,
      `If you're looking to sink 40–100 hours into a rich RPG world:\n\n1. **The Witcher 3: Complete Edition** — Still the benchmark for morally gray side quests.\n2. **Metaphor: ReFantazio** — Stylish turn-based combat with a sharp political fantasy storyline.\n3. **Kingdom Come: Deliverance II** — Grounded medieval immersion where preparation actually matters.\n\nWhat platform are you playing on?`,
    ],
  },
  {
    id: 'fps-competitive',
    keywords: /\b(fps|shooter|valorant|cs2|apex|cod|aim|latency|hz|refresh|competitive|settings|frame)\b/i,
    responses: [
      `For competitive FPS responsiveness, prioritize **frame pacing and input latency** over ultra textures:\n\n• **Display:** Lock to your monitor's native refresh rate or slightly below (e.g., 237 FPS on 240Hz) with G-Sync/FreeSync enabled.\n• **Latency:** Turn **NVIDIA Reflex (On + Boost)** or **AMD Anti-Lag** on.\n• **Graphics:** Set Shadows, Volumetrics, and Reflections to Low; keep Textures on Medium/High if VRAM allows.\n• **Audio:** Disable spatial reverb enhancements so footstep cues stay crisp.\n\nWhich shooter are you tuning for?`,
      `To get cleaner aim consistency and higher 1% low framerates:\n\n1. Use **Exclusive Fullscreen** (or Flip Model Borderless in Windows 11).\n2. Disable Mouse Acceleration ("Enhance pointer precision" off) and keep eDPI in a comfortable 250–400 range for tac-shooters.\n3. Cap background overlays that hook into DirectX.\n\nLet me know your GPU and target resolution if you want exact preset numbers.`,
    ],
  },
  {
    id: 'coop-multiplayer',
    keywords: /\b(co-op|coop|squad|friends|multiplayer|party|team|helldivers|deep rock|lethal)\b/i,
    responses: [
      `Great 4-player co-op picks depending on your squad's energy:\n\n• **Helldivers 2** — Chaotic tactical Extraction/horde missions with hilarious friendly-fire moments.\n• **Deep Rock Galactic** — Endless replayability, distinct dwarf classes, and destructible caves.\n• **Baldur's Gate 3 (4-Player Co-op)** — Full campaign together if your group can commit to a weekly session.\n• **Monster Hunter Wilds / World** — Satisfying boss-hunt loop and gear progression.\n\nDo you want something casual for short sessions or a long-term campaign?`,
    ],
  },
  {
    id: 'hardware-gpu',
    keywords: /\b(gpu|graphics card|1440p|4k|1080p|cpu|ram|ssd|pc build|upgrade|steam deck|handheld)\b/i,
    responses: [
      `For **1440p high-refresh gaming**, aim for at least **12GB–16GB of VRAM** so modern Unreal Engine 5 titles don't stutter on texture streaming:\n\n• **Sweet Spot Tier:** RTX 4070 Super / RTX 5070 or RX 7800 XT / RX 9070 — comfortably pushes 100+ FPS in most titles with DLSS/FSR Quality.\n• **CPU Pairing:** A Ryzen 7 7800X3D or 9800X3D eliminates CPU bottlenecks in open-world and sim games.\n• **Memory:** 32GB DDR5-6000 CL30 is the practical baseline now.\n\nWhat's your current rig and budget?`,
    ],
  },
  {
    id: 'indie-gems',
    keywords: /\b(indie|roguelike|metroidvania|hades|hollow knight|balatro|deckbuilder|pixel|chill)\b/i,
    responses: [
      `Here are a few standout indie titles that respect your time:\n\n• **Hades II** — Tight combat flow, sharp writing, and rewarding run variety.\n• **Balatro** — Deceptively deep poker-roguelike that's dangerously easy to play for "just one more run."\n• **Hollow Knight** — Precision platforming and atmospheric world design.\n• **Animal Well** — Clever puzzle-box metroidvania packed with secrets.\n\nAre you in the mood for fast action or strategic thinking?`,
    ],
  },
  {
    id: 'store-deals',
    keywords: /\b(deal|discount|sale|bundle|price|buy|store|wishlist|worth it|edition)\b/i,
    responses: [
      `When evaluating store editions and bundles:\n\n• **Standard vs. Deluxe:** Skip Deluxe editions that only bundle early-game cosmetics or digital artbooks—check if actual story expansions are included.\n• **Historical Lows:** Major seasonal sales typically discount 1–2 year old AAA titles by 50–70%.\n• **Game Pass / Subscriptions:** Great for testing 10-hour campaigns before committing to a full library purchase.\n\nWhich title are you thinking about picking up?`,
    ],
  },
];

const FALLBACK_RESPONSES = [
  `I'm **GameNexus AI** — your gaming assistant. I can help you discover games by genre or mood, optimize PC graphics settings, compare hardware upgrades, or plan co-op nights.\n\nTell me what genres you enjoy (e.g., RPGs, tactical shooters, indie roguelikes) or what platform you play on, and we'll dial in your next pick.`,
  `Got it! Based on our current session, I can tailor recommendations to your playstyle. Are you looking for **single-player immersion**, **competitive multiplayer**, or **hardware/performance tuning**?`,
];

export class MockAiService {
  constructor(private readonly options: MockAiOptions) {}

  async generateReply(userMessage: string, history: ChatMessage[]): Promise<string> {
    await this.simulateTypingDelay();

    const normalized = userMessage.trim();
    const matchedRule = GAMING_KNOWLEDGE_RULES.find((rule) => rule.keywords.test(normalized));

    if (matchedRule) {
      const turnIndex = history.filter((m) => m.role === 'assistant').length;
      return matchedRule.responses[turnIndex % matchedRule.responses.length];
    }

    if (/\b(hello|hi|hey|yo|sup|greetings)\b/i.test(normalized)) {
      return `Hey there! Welcome to **GameNexus AI**. Whether you're hunting for your next RPG obsession, tuning FPS settings, or building a co-op shortlist, I'm ready. What are you playing lately?`;
    }

    if (history.length > 2) {
      const lastUserMsg = [...history].reverse().find((m) => m.role === 'user' && m.content !== userMessage);
      if (lastUserMsg) {
        return `Continuing from your earlier question ("${lastUserMsg.content.slice(0, 48)}${lastUserMsg.content.length > 48 ? '...' : ''}"): I'd suggest narrowing down by **target playtime** (10-hour focused campaign vs. 60+ hour sandbox) and **platform** (PC, PS5, Xbox, Switch, or Steam Deck). Which fits your schedule best right now?`;
      }
    }

    const fallbackIdx = history.length % FALLBACK_RESPONSES.length;
    return FALLBACK_RESPONSES[fallbackIdx];
  }

  deriveConversationTitle(firstMessage: string): string {
    const cleaned = firstMessage.replace(/\s+/g, ' ').trim();
    if (cleaned.length <= 42) return cleaned;
    return `${cleaned.slice(0, 39).trimEnd()}...`;
  }

  getSuggestedPrompts(): SuggestedPrompt[] {
    return SUGGESTED_PROMPTS;
  }

  private async simulateTypingDelay(): Promise<void> {
    const min = Math.max(0, this.options.minDelayMs);
    const max = Math.max(min, this.options.maxDelayMs);
    const delay = min === max ? min : Math.floor(Math.random() * (max - min + 1)) + min;
    if (delay > 0) {
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
}
