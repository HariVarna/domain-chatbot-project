import React, { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, Monitor, Star, Tag } from 'lucide-react';
import type { GameCard, GiveawayItem, PriceDeal } from '@gamenexus/shared';

export const GameCardPreview: React.FC<{ game: GameCard }> = ({ game }) => {
  const [showShots, setShowShots] = useState(false);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-700/70 bg-[#0E1526] transition-colors hover:border-violet-500/50">
      <div className="flex gap-3 p-3">
        {game.coverUrl && (
          <img
            src={game.coverUrl}
            alt={game.title}
            loading="lazy"
            className="h-20 w-16 shrink-0 rounded-lg object-cover border border-slate-700/60"
          />
        )}
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-start justify-between gap-2">
            {game.url ? (
              <a
                href={game.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-white hover:text-violet-300"
              >
                <span className="line-clamp-1">{game.title}</span>
                <ExternalLink className="h-3 w-3 shrink-0 opacity-75" />
              </a>
            ) : (
              <span className="line-clamp-1 text-xs font-semibold text-white">
                {game.title}
              </span>
            )}

            <span className="shrink-0 rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-medium uppercase text-violet-300">
              {game.provider}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
            {typeof game.rating === 'number' && (
              <span className="inline-flex items-center gap-0.5 text-amber-300">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                {game.rating}/100
              </span>
            )}
            {game.releaseDate && <span>{game.releaseDate}</span>}
            {game.priceInfo?.finalFormatted && (
              <span className="font-semibold text-emerald-400">
                {game.priceInfo.finalFormatted}
                {game.priceInfo.discountPercent ? ` (-${game.priceInfo.discountPercent}%)` : ''}
              </span>
            )}
          </div>

          {game.platforms && game.platforms.length > 0 && (
            <div className="flex flex-wrap items-center gap-1 pt-0.5">
              <Monitor className="h-3 w-3 text-slate-500" />
              {game.platforms.slice(0, 4).map((p) => (
                <span
                  key={p}
                  className="rounded bg-slate-800/90 px-1.5 py-0.5 text-[10px] text-slate-300"
                >
                  {p}
                </span>
              ))}
              {game.platforms.length > 4 && (
                <span className="text-[10px] text-slate-500">
                  +{game.platforms.length - 4}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {game.screenshots && game.screenshots.length > 0 && (
        <div className="border-t border-slate-800/80 px-3 py-1.5">
          <button
            type="button"
            onClick={() => setShowShots((s) => !s)}
            className="flex w-full items-center justify-between text-[11px] text-slate-400 hover:text-slate-200 cursor-pointer"
          >
            <span>Screenshots ({game.screenshots.length})</span>
            {showShots ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
          {showShots && (
            <div className="mt-2 grid grid-cols-2 gap-1.5 pb-1">
              {game.screenshots.map((shot, idx) => (
                <a
                  key={shot}
                  href={shot}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block overflow-hidden rounded-md border border-slate-800"
                >
                  <img
                    src={shot}
                    alt={`${game.title} screenshot ${idx + 1}`}
                    loading="lazy"
                    className="h-16 w-full object-cover hover:opacity-90"
                  />
                </a>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const DealCardPreview: React.FC<{ deal: PriceDeal }> = ({ deal }) => (
  <a
    href={deal.dealUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="flex items-center justify-between gap-2.5 rounded-xl border border-slate-700/70 bg-[#0E1526] px-3 py-2 text-xs transition-colors hover:border-emerald-500/50"
  >
    <div className="min-w-0 flex-1">
      <div className="truncate font-semibold text-white">{deal.title}</div>
      <div className="mt-0.5 text-[11px] text-slate-400">
        {deal.storeName}
        {deal.historicalLow ? ` • Historical low: ${deal.historicalLow}` : ''}
      </div>
    </div>
    <div className="shrink-0 text-right">
      <div className="font-bold text-emerald-400">{deal.salePrice}</div>
      {deal.savingsPercent > 0 && (
        <div className="text-[10.5px] text-slate-400">
          <span className="line-through mr-1">{deal.normalPrice}</span>
          <span className="text-emerald-300">-{deal.savingsPercent}%</span>
        </div>
      )}
    </div>
  </a>
);

export const GiveawayCardPreview: React.FC<{ item: GiveawayItem }> = ({ item }) => (
  <a
    href={item.openGiveawayUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="flex items-center justify-between gap-2.5 rounded-xl border border-slate-700/70 bg-[#0E1526] px-3 py-2 text-xs transition-colors hover:border-cyan-500/50"
  >
    <div className="flex min-w-0 flex-1 items-center gap-2.5">
      {item.thumbnail && (
        <img
          src={item.thumbnail}
          alt={item.title}
          loading="lazy"
          className="h-10 w-14 shrink-0 rounded-md object-cover border border-slate-700/60"
        />
      )}
      <div className="min-w-0 flex-1">
        <div className="truncate font-semibold text-white">{item.title}</div>
        <div className="mt-0.5 text-[11px] text-slate-400">
          {item.platforms} • Ends {item.endDate}
        </div>
      </div>
    </div>
    <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-cyan-500/15 px-2 py-0.5 text-[10.5px] font-semibold text-cyan-300">
      <Tag className="h-3 w-3" />
      Free ({item.worth})
    </span>
  </a>
);
