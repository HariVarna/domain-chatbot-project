import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GameNexusWidget } from '../components/chat/GameNexusWidget';
import { destroyGameNexusWidget, initGameNexusWidget } from '../widget/embed';

const mockPrompts = [
  {
    id: 'prompt-rpg',
    label: 'Best story RPGs right now',
    prompt: 'What are the best story-driven RPGs I should play right now?',
    category: 'recommendations',
  },
];

function createSseResponse(events: unknown[]) {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      for (const evt of events) {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(evt)}\n\n`));
      }
      controller.close();
    },
  });
  return new Response(stream, {
    status: 200,
    headers: { 'Content-Type': 'text/event-stream' },
  });
}

describe('GameNexusWidget (Phase 02 Streaming & Cards)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input.toString();

      if (url.endsWith('/health')) {
        return new Response(JSON.stringify({ status: 'ok' }), { status: 200 });
      }
      if (url.endsWith('/prompts')) {
        return new Response(JSON.stringify({ prompts: mockPrompts }), { status: 200 });
      }
      if (url.endsWith('/conversations') && (!init || init.method !== 'POST')) {
        return new Response(JSON.stringify({ conversations: [] }), { status: 200 });
      }
      if (url.endsWith('/messages/stream') && init?.method === 'POST') {
        const body = JSON.parse(String(init.body));
        const now = new Date().toISOString();
        const conversation = {
          id: 'conv-1',
          title: 'RPG Picks',
          createdAt: now,
          updatedAt: now,
          messageCount: 2,
        };
        const userMessage = {
          id: 'msg-u1',
          conversationId: 'conv-1',
          role: 'user',
          content: body.message,
          createdAt: now,
        };
        const metadata = {
          games: [
            {
              id: '1086940',
              provider: 'steam',
              title: "Baldur's Gate 3",
              platforms: ['Windows', 'macOS'],
              rating: 96,
              url: 'https://store.steampowered.com/app/1086940',
              fetchedAt: now,
            },
          ],
          citations: [
            {
              provider: 'steam',
              label: 'Steam Store',
              url: 'https://store.steampowered.com/app/1086940',
              fetchedAt: now,
            },
          ],
        };
        const assistantMessage = {
          id: 'msg-a1',
          conversationId: 'conv-1',
          role: 'assistant',
          content: "Try **Baldur's Gate 3** for deep turn-based RPG storytelling.",
          createdAt: now,
          metadata,
        };

        return createSseResponse([
          { type: 'meta', conversation, userMessage, metadata },
          { type: 'delta', delta: "Try **Baldur's Gate 3** " },
          { type: 'delta', delta: 'for deep turn-based RPG storytelling.' },
          { type: 'done', conversation, userMessage, assistantMessage },
        ]);
      }

      return new Response(JSON.stringify({ error: 'Not found' }), { status: 404 });
    });
  });

  it('streams AI reply with game cards & citations, and preserves them across fullscreen toggle', async () => {
    const user = userEvent.setup();
    render(<GameNexusWidget />);

    const launcher = screen.getByRole('button', { name: /open gamenexus ai chat/i });
    await user.click(launcher);

    const input = screen.getByLabelText(/message input/i);
    await user.type(input, 'Recommend a great RPG{enter}');

    await waitFor(() => {
      expect(screen.getByText(/deep turn-based RPG storytelling/i)).toBeInTheDocument();
    });

    expect(screen.getByText('Steam Store')).toBeInTheDocument();

    const expandBtn = screen.getByRole('button', { name: /expand to fullscreen/i });
    await user.click(expandBtn);

    const fullscreenDialog = screen.getByRole('dialog', { name: /fullscreen chat/i });
    expect(within(fullscreenDialog).getByText('Recommend a great RPG')).toBeInTheDocument();
    expect(within(fullscreenDialog).getByText('Steam Store')).toBeInTheDocument();

    const exitBtn = within(fullscreenDialog).getByRole('button', { name: /exit fullscreen/i });
    await user.click(exitBtn);

    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: /fullscreen chat/i })).not.toBeInTheDocument();
    });
    const miniDialog = screen.getByRole('dialog', { name: /mini chat/i });
    expect(within(miniDialog).getByText(/deep turn-based RPG storytelling/i)).toBeInTheDocument();
  });

  it('supports custom branding, light theme, and mobile sidebar toggle', async () => {
    const user = userEvent.setup();
    render(
      <GameNexusWidget
        config={{
          brandName: 'StoreBot Pro',
          theme: 'light',
          welcomeMessage: 'Custom store greeting!',
          defaultOpen: true,
        }}
      />
    );

    const root = document.querySelector('.gn-widget-root');
    expect(root).toHaveAttribute('data-theme', 'light');
    expect(await screen.findByText('Custom store greeting!')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /expand to fullscreen/i }));
    const sidebarBtn = screen.getByRole('button', { name: /toggle conversation sidebar/i });
    await user.click(sidebarBtn);
    expect(screen.getAllByRole('button', { name: /close sidebar/i }).length).toBeGreaterThanOrEqual(2);
  });

  it('mounts and unmounts cleanly inside an isolated Shadow DOM', async () => {
    act(() => {
      initGameNexusWidget({ apiBaseUrl: 'https://api.example.com/api', theme: 'dark' });
    });
    const host = document.getElementById('gamenexus-ai-widget-host');
    expect(host).not.toBeNull();
    expect(host?.shadowRoot).not.toBeNull();

    await waitFor(() => {
      expect(host?.shadowRoot?.querySelector('[aria-label*="Open GameNexus AI"]')).not.toBeNull();
    });

    act(() => {
      destroyGameNexusWidget();
    });
    expect(document.getElementById('gamenexus-ai-widget-host')).toBeNull();
  });
});
