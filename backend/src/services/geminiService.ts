import { GoogleGenAI } from '@google/genai';
import type { ChatMessage } from '@gamenexus/shared';

export interface GeminiConfig {
  apiKey: string;
  model: string;
  timeoutMs?: number;
}

export const GAMING_SYSTEM_INSTRUCTION = `You are GameNexus AI, a strict gaming-specialist AI assistant.

SCOPE RULES:
You ONLY answer questions related to video games and gaming:
- PC, PlayStation, Xbox, Nintendo, Android, and iOS games
- Game developers, publishers, release dates, DLCs, expansions, updates, and patches
- Gameplay, walkthroughs, characters, storylines, and game mechanics
- Multiplayer, co-op, and cross-platform play
- System requirements, hardware compatibility, game performance, and optimization
- Gaming prices, deals, bundles, and free game giveaways
- Gaming troubleshooting, gaming events, and esports
- Programming or technical questions ONLY when they specifically concern game development, gaming hardware, game servers, or gaming troubleshooting

OUT-OF-SCOPE PROTECTION:
If a user asks about anything unrelated to gaming (e.g., general programming/web apps unrelated to games, business advice, general academic homework, medical advice, politics, general entertainment/movies unrelated to games), politely decline and redirect them to gaming topics.

ACCURACY & ATTRIBUTION RULES:
1. When VERIFIED_EXTERNAL_DATA is provided in the prompt, treat it as your source of truth. Clearly distinguish verified facts from your own general gaming explanation, and mention the source provider name.
2. NEVER invent or guess prices, discounts, historical lows, release dates, system requirements, or current news if they are not in VERIFIED_EXTERNAL_DATA.
3. If data is missing or a provider is unavailable, explicitly state that the live data could not be verified.
4. Keep responses concise, structured, and practical for gamers.`;

export class GeminiService {
  private readonly client: GoogleGenAI | null;

  constructor(private readonly config: GeminiConfig) {
    this.client = config.apiKey ? new GoogleGenAI({ apiKey: config.apiKey }) : null;
  }

  isConfigured(): boolean {
    return Boolean(this.client);
  }

  private buildContents(history: ChatMessage[], groundedPrompt: string) {
    const recent = history.slice(-10);
    const contents = recent.map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    }));

    contents.push({
      role: 'user',
      parts: [{ text: groundedPrompt }],
    });

    return contents;
  }

  async generateReply(history: ChatMessage[], groundedPrompt: string): Promise<string> {
    if (!this.client) {
      throw new Error('GEMINI_API_KEY is not configured');
    }

    const timeoutMs = this.config.timeoutMs ?? 15000;
    const contents = this.buildContents(history, groundedPrompt);

    const requestPromise = this.client.models.generateContent({
      model: this.config.model,
      contents,
      config: {
        systemInstruction: GAMING_SYSTEM_INSTRUCTION,
        temperature: 0.4,
      },
    });

    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Gemini request timed out')), timeoutMs)
    );

    const response = await Promise.race([requestPromise, timeoutPromise]);
    const text = response.text?.trim();
    if (!text) {
      throw new Error('Gemini returned an empty response');
    }
    return text;
  }

  async streamReply(
    history: ChatMessage[],
    groundedPrompt: string,
    onDelta: (chunk: string) => void
  ): Promise<string> {
    if (!this.client) {
      throw new Error('GEMINI_API_KEY is not configured');
    }

    const contents = this.buildContents(history, groundedPrompt);
    const stream = await this.client.models.generateContentStream({
      model: this.config.model,
      contents,
      config: {
        systemInstruction: GAMING_SYSTEM_INSTRUCTION,
        temperature: 0.4,
      },
    });

    let fullText = '';
    for await (const chunk of stream) {
      const piece = chunk.text ?? '';
      if (piece) {
        fullText += piece;
        onDelta(piece);
      }
    }

    if (!fullText.trim()) {
      throw new Error('Gemini stream produced no output');
    }
    return fullText.trim();
  }
}
