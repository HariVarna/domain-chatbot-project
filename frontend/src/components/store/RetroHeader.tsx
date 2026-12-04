import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PixelIcon } from '../icons/PixelIcons';

interface RetroHeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenAi: () => void;
}

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Explore Games', href: '#explore' },
  { label: 'Categories', href: '#categories' },
  { label: 'Platforms', href: '#platforms' },
  { label: 'Deals', href: '#deals' },
  { label: 'Free Games', href: '#free-games' },
];

export const RetroHeader: React.FC<RetroHeaderProps> = ({
  searchQuery,
  onSearchChange,
  onOpenAi,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b-2 border-violet-500/40 bg-[#080914]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <a href="#home" className="flex items-center gap-2.5 shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded border-2 border-cyan-400/70 bg-[#11152B] shadow-[0_0_12px_rgba(34,211,238,0.25)]">
            <PixelIcon name="arcade" size={22} />
          </div>
          <div>
            <span className="gn-font-pixel text-xs sm:text-sm text-[#FEF3C7] tracking-tight">
              GAMENEXUS
            </span>
            <span className="ml-1.5 hidden rounded border border-orange-500/60 bg-orange-500/15 px-1.5 py-0.5 gn-font-retro text-xs text-orange-300 sm:inline-block">
              ARCADE
            </span>
          </div>
        </a>

        {/* Desktop Navigation */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-4">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="gn-font-retro text-lg tracking-wide text-slate-300 transition-colors hover:text-[#22D3EE]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Search + AI Launcher */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="relative hidden sm:block">
            <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2">
              <PixelIcon name="search" size={14} />
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search games..."
              aria-label="Search store games"
              className="w-40 md:w-52 rounded border-2 border-violet-500/40 bg-[#11152B] py-1.5 pl-8 pr-2.5 text-xs text-[#FEF3C7] placeholder-slate-400 focus:border-[#22D3EE] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={onOpenAi}
            className="gn-arcade-btn inline-flex items-center gap-2 rounded border-2 border-[#22D3EE]/80 bg-gradient-to-r from-violet-700 to-indigo-700 px-3 py-1.5 text-xs font-semibold text-[#FEF3C7] hover:from-violet-600 hover:to-cyan-600 cursor-pointer"
          >
            <PixelIcon name="aiRobot" size={16} />
            <span className="gn-font-retro text-base leading-none tracking-wide">
              AI ASSIST
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded border-2 border-violet-500/40 bg-[#11152B] text-slate-200 lg:hidden cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-violet-500/30 bg-[#0D1021] px-4 py-3 lg:hidden space-y-3">
          <div className="relative sm:hidden">
            <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2">
              <PixelIcon name="search" size={14} />
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search games..."
              aria-label="Mobile search store games"
              className="w-full rounded border-2 border-violet-500/40 bg-[#11152B] py-1.5 pl-8 pr-2.5 text-xs text-[#FEF3C7] placeholder-slate-400 focus:border-[#22D3EE] focus:outline-none"
            />
          </div>
          <nav className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded border border-violet-500/25 bg-[#11152B] px-3 py-1.5 gn-font-retro text-lg text-slate-200 hover:border-[#22D3EE] hover:text-[#22D3EE]"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
};
