import type { ChatIntent } from '@gamenexus/shared';

export interface DetectedIntent {
  intent: ChatIntent;
  extractedQueries: string[];
}

const GAMING_KEYWORDS =
  /\b(game|games|gaming|gamer|pc|steam|playstation|ps4|ps5|xbox|nintendo|switch|android|ios|mobile game|rpg|fps|moba|mmorpg|roguelike|indie|esports|dlc|expansion|patch|update|walkthrough|boss|quest|build|gpu|cpu|rtx|radeon|ryzen|intel|ram|vram|fps|1080p|1440p|4k|cross-platform|crossplay|multiplayer|co-op|coop|server|unity|unreal|godot|shader|frame rate|framerate|latency|ping|controller|handheld|steam deck|giveaway|free game|deal|discount|cheaper|price|requirements|specs|run|play|elden ring|gta|cyberpunk|fortnite|valorant|baldur|hades|witcher|minecraft|helldivers)\b/i;

const OUT_OF_SCOPE_KEYWORDS =
  /\b(quantum physics|relativity|calculus|algebra|biology|chemistry|photosynthesis|tax|taxes|stock market|real estate|mortgage|legal advice|medical|symptoms|diagnosis|recipe|cooking|resume|cover letter|essay|poem|react|express|sql|python|javascript|typescript|java|html|css)\b/i;

const GAME_TECH_EXCEPTION =
  /\b(game|unity|unreal|godot|shader|game server|netcode|opengl|vulkan|directx|fps|gpu|gaming|steam|modding|mod)\b/i;

export function detectIntent(message: string): DetectedIntent {
  const trimmed = message.trim();

  // Check out-of-scope first unless it's explicitly about game dev / gaming hardware / servers
  if (
    OUT_OF_SCOPE_KEYWORDS.test(trimmed) &&
    !GAME_TECH_EXCEPTION.test(trimmed) &&
    !GAMING_KEYWORDS.test(trimmed)
  ) {
    return { intent: 'out_of_scope', extractedQueries: [] };
  }

  if (/\b(free game|free games|giveaway|giveaways|epic free)\b/i.test(trimmed)) {
    return { intent: 'giveaways', extractedQueries: [] };
  }

  const compareMatch = trimmed.match(
    /(?:which is cheaper|compare(?: price)?|cheaper between)\s+(.+?)\s+(?:or|vs\.?|and)\s+(.+?)[\?\.\!]*$/i
  );
  if (compareMatch) {
    return {
      intent: 'price_comparison',
      extractedQueries: [cleanTitle(compareMatch[1]), cleanTitle(compareMatch[2])],
    };
  }

  if (/\b(cheaper|price|deal|deals|discount|on sale|cost|historical low)\b/i.test(trimmed)) {
    return {
      intent: 'price_comparison',
      extractedQueries: [extractTitleCandidate(trimmed)],
    };
  }

  if (/\b(latest.*news|latest.*updates|gaming news|announcements|recent patch notes)\b/i.test(trimmed)) {
    return {
      intent: 'latest_news',
      extractedQueries: [extractTitleCandidate(trimmed)],
    };
  }

  if (/\b(can my|will my|run |system requirements|minimum specs|recommended specs|hardware|compatible|gpu|laptop)\b/i.test(trimmed)) {
    return {
      intent: 'hardware_compatibility',
      extractedQueries: [extractTitleCandidate(trimmed)],
    };
  }

  if (/\b(cross-platform|crossplay|cross play|cross progression)\b/i.test(trimmed)) {
    return {
      intent: 'cross_platform',
      extractedQueries: [extractTitleCandidate(trimmed)],
    };
  }

  if (/\b(games like|similar to|recommend|recommendations|best .* games|suggest)\b/i.test(trimmed)) {
    return {
      intent: 'recommendations',
      extractedQueries: [extractTitleCandidate(trimmed)],
    };
  }

  if (/\b(what is|tell me about|who made|release date|platforms for|details for)\b/i.test(trimmed)) {
    return {
      intent: 'game_lookup',
      extractedQueries: [extractTitleCandidate(trimmed)],
    };
  }

  if (GAMING_KEYWORDS.test(trimmed)) {
    return {
      intent: 'general_gaming',
      extractedQueries: [],
    };
  }

  // Ambiguous short query -> let Gemini handle with strict gaming system instruction
  return {
    intent: 'general_gaming',
    extractedQueries: [],
  };
}

function cleanTitle(raw: string): string {
  return raw
    .replace(/^(the game|game)\s+/i, '')
    .replace(/[\?\!\.,]+$/g, '')
    .trim();
}

export function extractTitleCandidate(message: string): string {
  const patterns = [
    /(?:what is|tell me about|details for|can my .*? run|will my .*? run|games like|similar to|price of|how much is|is)\s+(.+?)(?:\s+cross-?platform|\s+crossplay|\s+worth it|\s+on sale|\s+requirements|\?|$)/i,
  ];
  for (const pattern of patterns) {
    const match = message.match(pattern);
    if (match?.[1]) {
      const cleaned = cleanTitle(match[1]);
      if (cleaned.length >= 2 && cleaned.length <= 60) {
        return cleaned;
      }
    }
  }
  return cleanTitle(message).slice(0, 60);
}
