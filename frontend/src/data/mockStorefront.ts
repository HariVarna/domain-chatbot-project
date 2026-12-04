import type { PixelIconName } from '../components/icons/PixelIcons';

export interface StoreFeatureTile {
  id: string;
  label: string;
  subtitle: string;
  icon: PixelIconName;
  targetSection: string;
}

export const MOCK_STORE_FEATURES: StoreFeatureTile[] = [
  { id: 'best-sellers', label: 'Best Sellers', subtitle: 'Top arcade picks', icon: 'trophy', targetSection: '#explore' },
  { id: 'new-releases', label: 'New Releases', subtitle: 'Fresh cartridges', icon: 'gamepad', targetSection: '#explore' },
  { id: 'upcoming', label: 'Upcoming Games', subtitle: 'Wishlist radar', icon: 'arcade', targetSection: '#upcoming' },
  { id: 'free-to-play', label: 'Free-to-Play', subtitle: 'Zero-coin entry', icon: 'freeGames', targetSection: '#free-games' },
  { id: 'game-deals', label: 'Game Deals', subtitle: 'Price drops', icon: 'deals', targetSection: '#deals' },
  { id: 'dlc', label: 'DLC & Expansions', subtitle: 'Extra stages', icon: 'download', targetSection: '#explore' },
  { id: 'bundles', label: 'Game Bundles', subtitle: 'Multi-pack deals', icon: 'cart', targetSection: '#deals' },
  { id: 'community', label: 'Community Favorites', subtitle: 'Player voted', icon: 'multiplayer', targetSection: '#explore' },
  { id: 'updated', label: 'Recently Updated', subtitle: 'Latest patches', icon: 'settings', targetSection: '#explore' },
  { id: 'anticipated', label: 'Most Anticipated', subtitle: 'Coming soon', icon: 'achievements', targetSection: '#upcoming' },
];

export interface MockDealCard {
  id: string;
  title: string;
  store: string;
  normalPrice: string;
  salePrice: string;
  discountPercent: number;
  isMock: true;
}

export const MOCK_DEALS: MockDealCard[] = [
  {
    id: 'deal-witcher3',
    title: 'The Witcher 3: Wild Hunt',
    store: 'Sample PC Store',
    normalPrice: '₹1,999',
    salePrice: '₹799',
    discountPercent: 60,
    isMock: true,
  },
  {
    id: 'deal-cyberpunk',
    title: 'Cyberpunk 2077',
    store: 'Sample PC Store',
    normalPrice: '₹2,999',
    salePrice: '₹1,499',
    discountPercent: 50,
    isMock: true,
  },
  {
    id: 'deal-gtav',
    title: 'Grand Theft Auto V',
    store: 'Sample PC Store',
    normalPrice: '₹2,499',
    salePrice: '₹999',
    discountPercent: 60,
    isMock: true,
  },
];

export interface MockGiveawayCard {
  id: string;
  title: string;
  platform: string;
  worth: string;
  endsLabel: string;
  isMock: true;
}

export const MOCK_FREE_GAMES: MockGiveawayCard[] = [
  {
    id: 'free-1',
    title: 'Retro Dungeon Quest',
    platform: 'PC (Sample)',
    worth: '₹499',
    endsLabel: 'Sample Event',
    isMock: true,
  },
  {
    id: 'free-2',
    title: 'Neon Drift Turbo',
    platform: 'PC / Steam (Sample)',
    worth: '₹699',
    endsLabel: 'Sample Event',
    isMock: true,
  },
  {
    id: 'free-3',
    title: 'Starlight Tactical Arena',
    platform: 'PC / Epic (Sample)',
    worth: '₹899',
    endsLabel: 'Sample Event',
    isMock: true,
  },
];

export interface MockUpcomingRelease {
  id: string;
  title: string;
  genre: string;
  window: string;
  platforms: string;
  isMock: true;
}

export const MOCK_UPCOMING_RELEASES: MockUpcomingRelease[] = [
  {
    id: 'up-1',
    title: 'Chrono Blade Odyssey',
    genre: 'Action RPG',
    window: 'TBA (Sample)',
    platforms: 'PC • PS5 • Xbox',
    isMock: true,
  },
  {
    id: 'up-2',
    title: 'Pixel Apex Rally',
    genre: 'Arcade Racing',
    window: 'Q3 (Sample)',
    platforms: 'PC • Switch',
    isMock: true,
  },
  {
    id: 'up-3',
    title: 'Voidwalker Protocol',
    genre: 'Co-op Sci-Fi',
    window: 'Q4 (Sample)',
    platforms: 'PC • PS5',
    isMock: true,
  },
];
