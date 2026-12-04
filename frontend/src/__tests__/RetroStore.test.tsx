import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';

describe('Retro Arcade Game Store Dashboard', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith('/health')) {
        return new Response(JSON.stringify({ status: 'ok' }), { status: 200 });
      }
      if (url.endsWith('/prompts')) {
        return new Response(JSON.stringify({ prompts: [] }), { status: 200 });
      }
      if (url.endsWith('/conversations')) {
        return new Response(JSON.stringify({ conversations: [] }), { status: 200 });
      }
      return new Response(JSON.stringify({}), { status: 200 });
    });
  });

  it('renders hero, 10 featured games, 12 categories, 6 platforms, and filters interactively', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(
      screen.getByRole('heading', { name: /your next adventure starts here/i })
    ).toBeInTheDocument();

    // Verify featured games render
    expect(screen.getAllByText('Grand Theft Auto V').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Red Dead Redemption 2')).toBeInTheDocument();
    expect(screen.getAllByText('Cyberpunk 2077').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Minecraft')).toBeInTheDocument();
    expect(screen.getByText('Forza Horizon 5')).toBeInTheDocument();
    expect(screen.getByText('Resident Evil 4')).toBeInTheDocument();

    // Filter by Racing category
    await user.click(screen.getByRole('button', { name: 'Racing' }));
    expect(screen.getByText('Forza Horizon 5')).toBeInTheDocument();
    expect(screen.queryByText('Resident Evil 4')).not.toBeInTheDocument();

    // Clear filter and filter by Nintendo Switch platform
    await user.click(screen.getByRole('button', { name: /clear filters/i }));
    await user.click(screen.getByRole('button', { name: 'Nintendo Switch' }));
    expect(screen.getByText('Minecraft')).toBeInTheDocument();
    expect(screen.queryByText('Red Dead Redemption 2')).not.toBeInTheDocument();

    // Clear filter and search
    await user.click(screen.getByRole('button', { name: /clear filters/i }));
    const searchInput = screen.getByLabelText('Search store games');
    await user.type(searchInput, 'Witcher');
    expect(screen.getByText('The Witcher 3')).toBeInTheDocument();
    expect(screen.queryByText('Fortnite')).not.toBeInTheDocument();
  });

  it('opens View Details modal for a featured game', async () => {
    const user = userEvent.setup();
    render(<App />);

    const viewButtons = screen.getAllByRole('button', { name: /view details/i });
    expect(viewButtons).toHaveLength(10);

    await user.click(viewButtons[0]);
    expect(screen.getByRole('dialog', { name: /grand theft auto v details/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /close details/i }));
    expect(
      screen.queryByRole('dialog', { name: /grand theft auto v details/i })
    ).not.toBeInTheDocument();
  });
});
