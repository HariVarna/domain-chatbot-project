import type { PixelIconName } from '../components/icons/PixelIcons';
import type { CategoryId } from './mockGames';

export interface MockCategory {
  id: CategoryId;
  name: string;
  icon: PixelIconName;
  accent: string;
}

export const MOCK_CATEGORIES: MockCategory[] = [
  { id: 'action', name: 'Action', icon: 'action', accent: '#22D3EE' },
  { id: 'adventure', name: 'Adventure', icon: 'adventure', accent: '#22C55E' },
  { id: 'rpg', name: 'RPG', icon: 'rpg', accent: '#8B5CF6' },
  { id: 'racing', name: 'Racing', icon: 'racing', accent: '#F97316' },
  { id: 'sports', name: 'Sports', icon: 'sports', accent: '#22C55E' },
  { id: 'shooting', name: 'Shooting', icon: 'shooting', accent: '#F97316' },
  { id: 'horror', name: 'Horror', icon: 'horror', accent: '#E2E8F0' },
  { id: 'simulation', name: 'Simulation', icon: 'simulation', accent: '#22D3EE' },
  { id: 'strategy', name: 'Strategy', icon: 'strategy', accent: '#FBBF24' },
  { id: 'fighting', name: 'Fighting', icon: 'fighting', accent: '#F97316' },
  { id: 'survival', name: 'Survival', icon: 'survival', accent: '#FB923C' },
  { id: 'indie', name: 'Indie', icon: 'indie', accent: '#8B5CF6' },
];
