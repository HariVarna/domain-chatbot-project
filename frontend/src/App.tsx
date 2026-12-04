import React from 'react';
import { Gamepad2, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { GameNexusWidget } from './components/chat/GameNexusWidget';
import { GameNexusLogo } from './components/ui/GameNexusLogo';

const FEATURED_TITLES = [
  {
    title: 'Baldur’s Gate 3',
    genre: 'CRPG • Turn-Based',
    badge: 'Top Rated',
    price: '$59.99',
  },
  {
    title: 'Helldivers 2',
    genre: 'Co-op Shooter • Squad',
    badge: 'Trending Co-op',
    price: '$39.99',
  },
  {
    title: 'Hades II',
    genre: 'Action Roguelike • Indie',
    badge: 'Editor Pick',
    price: '$29.99',
  },
];

export const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100">
      {/* Top Navigation Preview */}
      <header className="border-b border-slate-800/80 bg-[#0A101E]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-500/35 bg-violet-500/10">
              <GameNexusLogo size={22} />
            </div>
            <div>
              <span className="gn-font-display text-base font-bold tracking-tight text-white">
                GameNexus
              </span>
              <span className="ml-2 rounded-md border border-violet-500/30 bg-violet-500/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-violet-300">
                Phase 01
              </span>
            </div>
          </div>

          <div className="hidden items-center gap-6 text-xs font-medium text-slate-400 sm:flex">
            <span className="text-slate-200">Standalone Mode</span>
            <span>Embeddable Widget Ready</span>
            <span>Mock AI Active</span>
          </div>
        </div>
      </header>

      {/* Hero / Host Storefront Simulation */}
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="max-w-2xl space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Universal Game Store Companion</span>
          </div>

          <h1 className="gn-font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
            GameNexus AI
          </h1>

          <p className="text-sm leading-relaxed text-slate-400 sm:text-base">
            A standalone and embeddable gaming AI assistant built for game discovery,
            competitive FPS tuning, co-op squad picks, and hardware recommendations.
            Click the floating launcher in the bottom-right corner to open the mini
            chat or expand into fullscreen.
          </p>

          <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-[#0D1424] p-4">
              <Gamepad2 className="mb-2 h-5 w-5 text-violet-400" />
              <h2 className="text-xs font-semibold text-white">Dual View Modes</h2>
              <p className="mt-1 text-xs text-slate-400">
                Seamless switching between floating mini window and fullscreen sidebar view.
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0D1424] p-4">
              <Zap className="mb-2 h-5 w-5 text-blue-400" />
              <h2 className="text-xs font-semibold text-white">Persistent Sessions</h2>
              <p className="mt-1 text-xs text-slate-400">
                Conversations and messages persist in SQLite across view transitions.
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0D1424] p-4">
              <ShieldCheck className="mb-2 h-5 w-5 text-cyan-400" />
              <h2 className="text-xs font-semibold text-white">Shadow DOM Ready</h2>
              <p className="mt-1 text-xs text-slate-400">
                Isolated widget bundle ready to embed on any host storefront.
              </p>
            </div>
          </div>
        </div>

        {/* Sample Storefront Cards */}
        <section className="mt-14">
          <h2 className="gn-font-display mb-4 text-sm font-semibold uppercase tracking-wider text-slate-400">
            Host Storefront Context Preview
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {FEATURED_TITLES.map((game) => (
              <div
                key={game.title}
                className="rounded-2xl border border-slate-800/90 bg-[#0D1424] p-5 transition-colors hover:border-slate-700"
              >
                <span className="inline-block rounded-md bg-violet-500/15 px-2 py-0.5 text-[11px] font-medium text-violet-300">
                  {game.badge}
                </span>
                <h3 className="gn-font-display mt-3 text-base font-semibold text-white">
                  {game.title}
                </h3>
                <p className="mt-1 text-xs text-slate-400">{game.genre}</p>
                <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-3">
                  <span className="text-sm font-semibold text-slate-200">{game.price}</span>
                  <span className="text-[11px] text-slate-500">Ask GameNexus AI →</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Floating GameNexus AI Widget */}
      <GameNexusWidget />
    </div>
  );
};

export default App;
