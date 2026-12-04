import React, { useState } from 'react';
import { X } from 'lucide-react';
import type { CategoryId, MockFeaturedGame, PlatformId } from '../../data/mockGames';
import { PixelIcon } from '../icons/PixelIcons';

interface FeaturedGamesSectionProps {
  games: MockFeaturedGame[];
  selectedCategory: CategoryId | null;
  selectedPlatform: PlatformId | null;
  searchQuery: string;
  onClearFilters: () => void;
  onAskAboutGame: (gameTitle: string) => void;
}

const PLATFORM_LABELS: Record<PlatformId, string> = {
  pc: 'PC',
  playstation: 'PS',
  xbox: 'XBOX',
  switch: 'NSW',
  android: 'AND',
  ios: 'iOS',
};

export const FeaturedGamesSection: React.FC<FeaturedGamesSectionProps> = ({
  games,
  selectedCategory,
  selectedPlatform,
  searchQuery,
  onClearFilters,
  onAskAboutGame,
}) => {
  const [activeGame, setActiveGame] = useState<MockFeaturedGame | null>(null);
  const hasFilters = Boolean(selectedCategory || selectedPlatform || searchQuery.trim());

  return (
    <section id="explore" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <PixelIcon name="library" size={18} />
            <span className="gn-font-retro text-lg text-[#22D3EE]">
              ARCADE CATALOG • SAMPLE SHOWCASE
            </span>
          </div>
          <h2 className="gn-font-pixel mt-1 text-base text-[#FEF3C7] sm:text-lg">
            FEATURED GAMES
          </h2>
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="gn-arcade-btn rounded border border-orange-500/70 bg-[#11152B] px-3 py-1 gn-font-retro text-base text-orange-300 hover:bg-[#171C3A] cursor-pointer"
          >
            CLEAR FILTERS ({games.length} SHOWN)
          </button>
        )}
      </div>

      {games.length === 0 ? (
        <div className="gn-pixel-border rounded-lg bg-[#11152B] p-8 text-center">
          <p className="gn-font-retro text-xl text-slate-300">
            NO CARTRIDGES MATCH YOUR CURRENT FILTER.
          </p>
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-3 rounded border border-[#22D3EE] bg-[#080914] px-4 py-1.5 gn-font-retro text-base text-[#22D3EE] cursor-pointer"
          >
            RESET FILTERS
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {games.map((game) => (
            <article
              key={game.id}
              className="group flex flex-col overflow-hidden rounded-lg border-2 border-violet-500/35 bg-[#11152B] transition-all hover:-translate-y-1 hover:border-[#22D3EE]"
            >
              {/* Pixel Cover Artwork Placeholder */}
              <div
                style={{
                  background: `linear-gradient(135deg, ${game.accentFrom}33, ${game.accentTo}44)`,
                }}
                className="relative flex h-32 items-center justify-center border-b-2 border-violet-500/30 p-3"
              >
                <PixelIcon name={game.categoryIds[0] || 'gamepad'} size={42} />
                <span className="absolute left-2 top-2 rounded border border-slate-600/80 bg-[#080914]/90 px-1.5 py-0.5 gn-font-retro text-xs text-slate-300">
                  MOCK DATA
                </span>
                <span className="absolute right-2 top-2 rounded border border-amber-400/60 bg-[#080914]/90 px-1.5 py-0.5 gn-font-retro text-sm text-amber-300">
                  ★ {game.mockRating}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-3.5">
                <h3 className="gn-font-retro text-xl leading-tight text-[#FEF3C7] group-hover:text-[#22D3EE]">
                  {game.title}
                </h3>
                <p className="mt-1 text-xs text-slate-400">{game.genre}</p>

                <div className="mt-2.5 flex flex-wrap gap-1">
                  {game.platforms.map((p) => (
                    <span
                      key={p}
                      className="rounded border border-slate-700 bg-[#080914] px-1.5 py-0.5 gn-font-retro text-xs text-slate-300"
                    >
                      {PLATFORM_LABELS[p]}
                    </span>
                  ))}
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-slate-800 pt-3 mt-4">
                  <span className="text-xs font-semibold text-[#4ADE80]">
                    {game.mockPrice}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveGame(game)}
                    className="gn-arcade-btn rounded border border-[#8B5CF6] bg-[#171C3A] px-2.5 py-1 gn-font-retro text-sm text-[#FEF3C7] hover:border-[#22D3EE] hover:text-[#22D3EE] cursor-pointer"
                  >
                    VIEW DETAILS
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Game Details Modal */}
      {activeGame && (
        <div
          role="dialog"
          aria-label={`${activeGame.title} details`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <div className="gn-pixel-border w-full max-w-md rounded-lg bg-[#11152B] p-5 text-slate-100">
            <div className="flex items-start justify-between gap-3 border-b border-violet-500/30 pb-3">
              <div>
                <span className="rounded bg-amber-500/15 px-1.5 py-0.5 gn-font-retro text-xs text-amber-300">
                  SAMPLE CATALOG ENTRY • NOT LIVE API DATA
                </span>
                <h3 className="gn-font-pixel mt-2 text-sm text-[#FEF3C7]">
                  {activeGame.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close details"
                onClick={() => setActiveGame(null)}
                className="rounded border border-slate-700 p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {activeGame.tagline}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded border border-slate-800 bg-[#080914] p-2.5">
                <div className="text-slate-500">Genre</div>
                <div className="mt-0.5 font-medium text-slate-200">{activeGame.genre}</div>
              </div>
              <div className="rounded border border-slate-800 bg-[#080914] p-2.5">
                <div className="text-slate-500">Sample Price</div>
                <div className="mt-0.5 font-medium text-[#4ADE80]">{activeGame.mockPrice}</div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setActiveGame(null)}
                className="rounded border border-slate-700 px-3 py-1.5 gn-font-retro text-base text-slate-300 hover:text-white cursor-pointer"
              >
                CLOSE
              </button>
              <button
                type="button"
                onClick={() => {
                  const title = activeGame.title;
                  setActiveGame(null);
                  onAskAboutGame(title);
                }}
                className="gn-arcade-btn inline-flex items-center gap-1.5 rounded border border-[#22D3EE] bg-violet-700 px-3.5 py-1.5 gn-font-retro text-base text-[#FEF3C7] hover:bg-violet-600 cursor-pointer"
              >
                <PixelIcon name="aiRobot" size={16} />
                <span>GET LIVE INFO VIA AI</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
