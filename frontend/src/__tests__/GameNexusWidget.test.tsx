import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GameNexusWidget } from '../components/chat/GameNexusWidget';

const mockPrompts = [
  {
    id: 'prompt-rpg',
    label: 'Best story RPGs right now',
    prompt: 'What are the best story-driven RPGs I should play right now?',
    category: 'recommendations',
  },
];

describe('GameNexusWidget', () => {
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
      if (url.endsWith('/messages') && init?.method === 'POST') {
        const body = JSON.parse(String(init.body));
        const now = new Date().toISOString();
        return new Response(
          JSON.stringify({
            conversation: {
              id: 'conv-1',
              title: 'RPG Picks',
              createdAt: now,
              updatedAt: now,
              messageCount: 2,
            },
            userMessage: {
              id: 'msg-u1',
              conversationId: 'conv-1',
              role: 'user',
              content: body.message,
              createdAt: now,
            },
            assistantMessage: {
              id: 'msg-a1',
              conversationId: 'conv-1',
              role: 'assistant',
              content: 'Try Baldur’s Gate 3 or Cyberpunk 2077.',
              createdAt: now,
            },
          }),
          { status: 201 }
        );
      }

      return new Response(JSON.stringify({ error: 'Not found' }), { status: 404 });
    });
  });

  it('opens mini chat, sends a message, and preserves messages when switching to fullscreen', async () => {
    const user = userEvent.setup();
    render(<GameNexusWidget />);

    const launcher = screen.getByRole('button', { name: /open gamenexus ai chat/i });
    await user.click(launcher);

    expect(screen.getByRole('dialog', { name: /mini chat/i })).toBeInTheDocument();

    const input = screen.getByLabelText(/message input/i);
    await user.type(input, 'Recommend a great RPG{enter}');

    await waitFor(() => {
      expect(screen.getByText(/Try Baldur’s Gate 3/i)).toBeInTheDocument();
    });

    const expandBtn = screen.getByRole('button', { name: /expand to fullscreen/i });
    await user.click(expandBtn);

    const fullscreenDialog = screen.getByRole('dialog', { name: /fullscreen chat/i });
    expect(fullscreenDialog).toBeInTheDocument();
    expect(within(fullscreenDialog).getByText('Recommend a great RPG')).toBeInTheDocument();
    expect(within(fullscreenDialog).getByText(/Try Baldur’s Gate 3/i)).toBeInTheDocument();

    const exitBtn = within(fullscreenDialog).getByRole('button', { name: /exit fullscreen/i });
    await user.click(exitBtn);

    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: /fullscreen chat/i })).not.toBeInTheDocument();
    });
    const miniDialog = screen.getByRole('dialog', { name: /mini chat/i });
    expect(miniDialog).toBeInTheDocument();
    expect(within(miniDialog).getByText(/Try Baldur’s Gate 3/i)).toBeInTheDocument();
  });
});
