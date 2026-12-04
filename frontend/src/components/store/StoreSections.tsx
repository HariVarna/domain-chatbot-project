import React from 'react';
import { MOCK_CATEGORIES } from '../../data/mockCategories';
import type { CategoryId, PlatformId } from '../../data/mockGames';
import { MOCK_PLATFORMS } from '../../data/mockPlatforms';
import {
  MOCK_DEALS,
  MOCK_FREE_GAMES,
  MOCK_STORE_FEATURES,
  MOCK_UPCOMING_RELEASES,
} from '../../data/mockStorefront';
import { PixelIcon } from '../icons/PixelIcons';

interface CategoriesSectionProps {
  selectedCategory: CategoryId | null;
  onSelectCategory: (id: CategoryId | null) => void;
}

export const CategoriesSection: React.FC<CategoriesSectionProps> = ({
  selectedCategory,
  onSelectCategory,
}) => (
  <section id="categories" className="border-t border-violet-500/20 bg-[#0A0C1B] py-12">
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <div className="mb-6">
        <span className="gn-font-retro text-lg text-[#F97316]">CHOOSE YOUR GENRE</span>
        <h2 className="gn-font-pixel mt-1 text-base text-[#FEF3C7] sm:text-lg">
          GAME CATEGORIES
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {MOCK_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(active ? null : cat.id)}
              className={`gn-arcade-btn flex items-center gap-2.5 rounded-lg border-2 px-3 py-2.5 text-left cursor-pointer ${
                active
                  ? 'border-[#22D3EE] bg-[#171C3A] text-[#22D3EE]'
                  : 'border-violet-500/30 bg-[#11152B] text-slate-200 hover:border-violet-400'
              }`}
            >
              <PixelIcon name={cat.icon} size={20} />
              <span className="gn-font-retro text-lg tracking-wide">{cat.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  </section>
);

interface PlatformsSectionProps {
  selectedPlatform: PlatformId | null;
  onSelectPlatform: (id: PlatformId | null) => void;
}

export const PlatformsSection: React.FC<PlatformsSectionProps> = ({
  selectedPlatform,
  onSelectPlatform,
}) => (
  <section id="platforms" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
    <div className="mb-6">
      <span className="gn-font-retro text-lg text-[#22D3EE]">SELECT HARDWARE</span>
      <h2 className="gn-font-pixel mt-1 text-base text-[#FEF3C7] sm:text-lg">
        GAMING PLATFORMS
      </h2>
    </div>

    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {MOCK_PLATFORMS.map((plat) => {
        const active = selectedPlatform === plat.id;
        return (
          <button
            key={plat.id}
            type="button"
            onClick={() => onSelectPlatform(active ? null : plat.id)}
            className={`gn-arcade-btn flex flex-col items-center justify-center gap-2 rounded-lg border-2 p-4 text-center cursor-pointer ${
              active
                ? 'border-[#22C55E] bg-[#171C3A] text-[#4ADE80]'
                : 'border-violet-500/30 bg-[#11152B] text-slate-200 hover:border-[#22D3EE]'
            }`}
          >
            <PixelIcon name={plat.icon} size={26} />
            <span className="gn-font-retro text-lg">{plat.name}</span>
          </button>
        );
      })}
    </div>
  </section>
);

export const StoreFeaturesSection: React.FC = () => (
  <section className="border-t border-violet-500/20 bg-[#0A0C1B] py-12">
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
        <div>
          <span className="gn-font-retro text-lg text-[#8B5CF6]">STOREFRONT DIRECTORY • UI DEMO</span>
          <h2 className="gn-font-pixel mt-1 text-base text-[#FEF3C7] sm:text-lg">
            EXPLORE THE ARCADE
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
        {MOCK_STORE_FEATURES.map((tile) => (
          <a
            key={tile.id}
            href={tile.targetSection}
            className="flex items-start gap-2.5 rounded-lg border border-violet-500/30 bg-[#11152B] p-3 transition-colors hover:border-[#22D3EE]"
          >
            <PixelIcon name={tile.icon} size={20} className="mt-0.5 shrink-0" />
            <div className="min-w-0">
              <div className="gn-font-retro text-lg leading-none text-[#FEF3C7]">
                {tile.label}
              </div>
              <div className="mt-1 text-[11px] text-slate-400">{tile.subtitle}</div>
            </div>
          </a>
        ))}
      </div>
    </div>
  </section>
);

export const DealsAndGiveawaysSection: React.FC<{ onAskAi: (prompt: string) => void }> = ({
  onAskAi,
}) => (
  <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6">
    {/* Current Game Deals */}
    <section id="deals">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="gn-font-retro text-lg text-[#F97316]">
            MOCK PREVIEW • READY FOR CHEAPSHARK & STEAM
          </span>
          <h2 className="gn-font-pixel mt-1 text-base text-[#FEF3C7] sm:text-lg">
            CURRENT GAME DEALS
          </h2>
        </div>
        <button
          type="button"
          onClick={() => onAskAi('Which is cheaper, Portal 2 or The Witcher 3?')}
          className="gn-arcade-btn rounded border border-[#F97316] bg-[#11152B] px-3 py-1.5 gn-font-retro text-base text-orange-300 hover:bg-[#171C3A] cursor-pointer"
        >
          CHECK LIVE DEALS VIA AI →
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {MOCK_DEALS.map((deal) => (
          <div
            key={deal.id}
            className="flex items-center justify-between rounded-lg border-2 border-orange-500/35 bg-[#11152B] p-4"
          >
            <div>
              <span className="rounded bg-orange-500/15 px-1.5 py-0.5 gn-font-retro text-xs text-orange-300">
                SAMPLE DEAL
              </span>
              <h3 className="gn-font-retro mt-1.5 text-xl text-[#FEF3C7]">{deal.title}</h3>
              <p className="text-xs text-slate-400">{deal.store}</p>
            </div>
            <div className="text-right">
              <div className="text-sm font-bold text-[#4ADE80]">{deal.salePrice}</div>
              <div className="text-xs text-slate-500 line-through">{deal.normalPrice}</div>
              <span className="mt-1 inline-block rounded bg-[#22C55E]/20 px-1.5 py-0.5 gn-font-retro text-sm text-[#4ADE80]">
                -{deal.discountPercent}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>

    {/* Free Game Giveaways */}
    <section id="free-games">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="gn-font-retro text-lg text-[#4ADE80]">
            MOCK PREVIEW • READY FOR GAMERPOWER
          </span>
          <h2 className="gn-font-pixel mt-1 text-base text-[#FEF3C7] sm:text-lg">
            FREE GAME GIVEAWAYS
          </h2>
        </div>
        <button
          type="button"
          onClick={() => onAskAi('Show me free games.')}
          className="gn-arcade-btn rounded border border-[#22C55E] bg-[#11152B] px-3 py-1.5 gn-font-retro text-base text-[#4ADE80] hover:bg-[#171C3A] cursor-pointer"
        >
          FETCH LIVE GIVEAWAYS VIA AI →
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {MOCK_FREE_GAMES.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between rounded-lg border-2 border-[#22C55E]/35 bg-[#11152B] p-4"
          >
            <div className="flex items-center gap-3">
              <PixelIcon name="freeGames" size={28} />
              <div>
                <h3 className="gn-font-retro text-xl text-[#FEF3C7]">{item.title}</h3>
                <p className="text-xs text-slate-400">
                  {item.platform} • {item.endsLabel}
                </p>
              </div>
            </div>
            <span className="rounded bg-[#22C55E]/20 px-2 py-1 gn-font-retro text-base text-[#4ADE80]">
              FREE ({item.worth})
            </span>
          </div>
        ))}
      </div>
    </section>

    {/* Upcoming Releases */}
    <section id="upcoming">
      <div className="mb-5">
        <span className="gn-font-retro text-lg text-[#22D3EE]">
          MOCK PREVIEW • READY FOR IGDB / RAWG
        </span>
        <h2 className="gn-font-pixel mt-1 text-base text-[#FEF3C7] sm:text-lg">
          UPCOMING RELEASES
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {MOCK_UPCOMING_RELEASES.map((up) => (
          <div
            key={up.id}
            className="rounded-lg border-2 border-cyan-500/30 bg-[#11152B] p-4"
          >
            <div className="flex items-center justify-between">
              <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 gn-font-retro text-sm text-[#22D3EE]">
                {up.window}
              </span>
              <PixelIcon name="arcade" size={18} />
            </div>
            <h3 className="gn-font-retro mt-2 text-xl text-[#FEF3C7]">{up.title}</h3>
            <p className="mt-1 text-xs text-slate-400">
              {up.genre} • {up.platforms}
            </p>
          </div>
        ))}
      </div>
    </section>
  </div>
);
