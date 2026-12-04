import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { PixelIcon } from '../icons/PixelIcons';

interface RetroHeroProps {
  onAskFeatured: (gameTitle: string) => void;
}

export const RetroHero: React.FC<RetroHeroProps> = ({ onAskFeatured }) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="home"
      className="relative overflow-hidden border-b-2 border-violet-500/30 bg-[#080914] py-12 sm:py-16"
    >
      <div className="gn-retro-grid absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="gn-crt-scanlines pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded border-2 border-[#22C55E]/60 bg-[#22C55E]/10 px-3 py-1">
            <PixelIcon name="trophy" size={14} />
            <span className="gn-font-retro text-base tracking-wider text-[#4ADE80]">
              INSERT COIN • PLAYER 1 READY
            </span>
          </div>

          <h1 className="gn-font-pixel text-xl leading-relaxed text-[#FEF3C7] sm:text-3xl sm:leading-snug">
            YOUR NEXT ADVENTURE STARTS HERE
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Explore legendary games across every platform. Browse curated arcade
            picks, compare deals, or ask <strong className="text-[#22D3EE]">GameNexus AI</strong> for
            specs, walkthroughs, and live pricing.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#explore"
              className="gn-arcade-btn inline-flex items-center gap-2 rounded border-2 border-[#22D3EE] bg-[#8B5CF6] px-5 py-2.5 gn-font-retro text-lg tracking-wider text-[#FEF3C7] hover:bg-violet-500"
            >
              <PixelIcon name="gamepad" size={18} />
              <span>EXPLORE GAMES</span>
            </a>
            <a
              href="#deals"
              className="gn-arcade-btn inline-flex items-center gap-2 rounded border-2 border-[#F97316] bg-[#11152B] px-5 py-2.5 gn-font-retro text-lg tracking-wider text-[#FDBA74] hover:bg-[#171C3A]"
            >
              <PixelIcon name="deals" size={18} />
              <span>DISCOVER DEALS</span>
            </a>
          </div>
        </div>

        {/* Featured Arcade Spotlight Banner */}
        <motion.div
          animate={prefersReducedMotion ? undefined : { y: [0, -4, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="lg:col-span-5"
        >
          <div className="gn-pixel-border relative overflow-hidden rounded-lg bg-gradient-to-br from-[#171C3A] via-[#11152B] to-[#080914] p-5">
            <div className="flex items-center justify-between border-b border-violet-500/30 pb-3">
              <span className="gn-font-retro text-base text-[#22D3EE]">
                FEATURED CARTRIDGE • SAMPLE
              </span>
              <div className="flex items-center gap-1.5">
                <PixelIcon name="arcade" size={16} />
                <span className="rounded bg-orange-500/20 px-1.5 py-0.5 gn-font-retro text-sm text-orange-300">
                  96 SCORE
                </span>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded border-2 border-amber-400/60 bg-gradient-to-br from-amber-500/20 to-violet-600/30">
                <PixelIcon name="rpg" size={40} />
              </div>
              <div className="min-w-0">
                <h2 className="gn-font-pixel text-sm text-[#FEF3C7]">ELDEN RING</h2>
                <p className="mt-1.5 text-xs text-slate-300">
                  RPG • Soulslike • PC / PlayStation / Xbox
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onAskFeatured('Elden Ring')}
                    className="gn-arcade-btn inline-flex items-center gap-1.5 rounded border border-[#22D3EE]/70 bg-[#080914] px-2.5 py-1 gn-font-retro text-base text-[#22D3EE] hover:bg-[#171C3A] cursor-pointer"
                  >
                    <PixelIcon name="aiRobot" size={14} />
                    <span>ASK AI ABOUT THIS GAME</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
