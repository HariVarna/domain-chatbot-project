import React, { useMemo, useState } from 'react';
import { GameNexusWidget } from './components/chat/GameNexusWidget';
import { FeaturedGamesSection } from './components/store/FeaturedGamesSection';
import { RetroHeader } from './components/store/RetroHeader';
import { RetroHero } from './components/store/RetroHero';
import {
  CategoriesSection,
  DealsAndGiveawaysSection,
  PlatformsSection,
  StoreFeaturesSection,
} from './components/store/StoreSections';
import {
  MOCK_FEATURED_GAMES,
  type CategoryId,
  type PlatformId,
} from './data/mockGames';

export const App: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | null>(null);
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformId | null>(null);
  const [widgetOpenNonce, setWidgetOpenNonce] = useState(0);

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MOCK_FEATURED_GAMES.filter((g) => {
      if (selectedCategory && !g.categoryIds.includes(selectedCategory)) return false;
      if (selectedPlatform && !g.platforms.includes(selectedPlatform)) return false;
      if (q && !g.title.toLowerCase().includes(q) && !g.genre.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [searchQuery, selectedCategory, selectedPlatform]);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory(null);
    setSelectedPlatform(null);
  };

  const openAssistant = () => {
    setWidgetOpenNonce((n) => n + 1);
  };

  return (
    <div className="min-h-screen bg-[#080914] text-[#F8FAFC]">
      <RetroHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenAi={openAssistant}
      />

      <main>
        <RetroHero onAskFeatured={() => openAssistant()} />

        <FeaturedGamesSection
          games={filteredGames}
          selectedCategory={selectedCategory}
          selectedPlatform={selectedPlatform}
          searchQuery={searchQuery}
          onClearFilters={clearFilters}
          onAskAboutGame={() => openAssistant()}
        />

        <CategoriesSection
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        <PlatformsSection
          selectedPlatform={selectedPlatform}
          onSelectPlatform={setSelectedPlatform}
        />

        <StoreFeaturesSection />

        <DealsAndGiveawaysSection onAskAi={() => openAssistant()} />
      </main>

      <footer className="border-t-2 border-violet-500/30 bg-[#060710] py-8 text-center text-xs text-slate-400">
        <p className="gn-font-retro text-base text-[#FEF3C7]">
          GAMENEXUS AI • RETRO ARCADE EDITION
        </p>
        <p className="mt-1">
          Storefront cards above display clearly labeled sample data. Live game lookups, deals, and giveaways are powered by the AI assistant.
        </p>
      </footer>

      <GameNexusWidget
        key={widgetOpenNonce > 0 ? `open-${widgetOpenNonce}` : 'default'}
        config={widgetOpenNonce > 0 ? { defaultOpen: true } : undefined}
      />
    </div>
  );
};

export default App;
