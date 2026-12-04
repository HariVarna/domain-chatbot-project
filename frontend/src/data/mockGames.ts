export type PlatformId =
  | 'pc'
  | 'playstation'
  | 'xbox'
  | 'switch'
  | 'android'
  | 'ios';

export type CategoryId =
  | 'action'
  | 'adventure'
  | 'rpg'
  | 'racing'
  | 'sports'
  | 'shooting'
  | 'horror'
  | 'simulation'
  | 'strategy'
  | 'fighting'
  | 'survival'
  | 'indie';

export interface MockFeaturedGame {
  id: string;
  title: string;
  genre: string;
  categoryIds: CategoryId[];
  platforms: PlatformId[];
  mockRating: number;
  mockPrice: string;
  accentFrom: string;
  accentTo: string;
  tagline: string;
  releaseYear: number;
  isMock: true;
}

export const MOCK_FEATURED_GAMES: MockFeaturedGame[] = [
  {
    id: 'gta-v',
    title: 'Grand Theft Auto V',
    genre: 'Action • Open World',
    categoryIds: ['action', 'adventure', 'shooting'],
    platforms: ['pc', 'playstation', 'xbox'],
    mockRating: 96,
    mockPrice: '₹999 (Sample)',
    accentFrom: '#8B5CF6',
    accentTo: '#F97316',
    tagline: 'Switch between three protagonists across Los Santos and Blaine County.',
    releaseYear: 2013,
    isMock: true,
  },
  {
    id: 'rdr-2',
    title: 'Red Dead Redemption 2',
    genre: 'Adventure • Western',
    categoryIds: ['adventure', 'action', 'shooting'],
    platforms: ['pc', 'playstation', 'xbox'],
    mockRating: 97,
    mockPrice: '₹1,499 (Sample)',
    accentFrom: '#DC2626',
    accentTo: '#F97316',
    tagline: 'Epic frontier outlaw saga with reactive open-world storytelling.',
    releaseYear: 2018,
    isMock: true,
  },
  {
    id: 'cyberpunk-2077',
    title: 'Cyberpunk 2077',
    genre: 'RPG • Sci-Fi',
    categoryIds: ['rpg', 'action', 'shooting'],
    platforms: ['pc', 'playstation', 'xbox'],
    mockRating: 90,
    mockPrice: '₹1,499 (Sample)',
    accentFrom: '#22D3EE',
    accentTo: '#8B5CF6',
    tagline: 'Cyber-enhanced mercenary action RPG set in neon-lit Night City.',
    releaseYear: 2020,
    isMock: true,
  },
  {
    id: 'minecraft',
    title: 'Minecraft',
    genre: 'Survival • Sandbox',
    categoryIds: ['survival', 'adventure', 'indie'],
    platforms: ['pc', 'playstation', 'xbox', 'switch', 'android', 'ios'],
    mockRating: 93,
    mockPrice: '₹1,999 (Sample)',
    accentFrom: '#22C55E',
    accentTo: '#06B6D4',
    tagline: 'Infinite block-building survival and creative worlds across every device.',
    releaseYear: 2011,
    isMock: true,
  },
  {
    id: 'elden-ring',
    title: 'Elden Ring',
    genre: 'RPG • Soulslike',
    categoryIds: ['rpg', 'action', 'adventure'],
    platforms: ['pc', 'playstation', 'xbox'],
    mockRating: 96,
    mockPrice: '₹2,499 (Sample)',
    accentFrom: '#FBBF24',
    accentTo: '#8B5CF6',
    tagline: 'Vast dark-fantasy realm crafted by Hidetaka Miyazaki and George R.R. Martin.',
    releaseYear: 2022,
    isMock: true,
  },
  {
    id: 'fortnite',
    title: 'Fortnite',
    genre: 'Shooting • Battle Royale',
    categoryIds: ['shooting', 'action', 'survival'],
    platforms: ['pc', 'playstation', 'xbox', 'switch', 'android', 'ios'],
    mockRating: 88,
    mockPrice: 'Free-to-Play (Sample)',
    accentFrom: '#3B82F6',
    accentTo: '#22D3EE',
    tagline: 'Cross-platform battle royale, zero-build modes, and creator islands.',
    releaseYear: 2017,
    isMock: true,
  },
  {
    id: 'gow-ragnarok',
    title: 'God of War Ragnarök',
    genre: 'Action • Mythology',
    categoryIds: ['action', 'adventure'],
    platforms: ['pc', 'playstation'],
    mockRating: 94,
    mockPrice: '₹2,999 (Sample)',
    accentFrom: '#06B6D4',
    accentTo: '#3B82F6',
    tagline: 'Kratos and Atreus journey across the Nine Realms as Fimbulwinter closes in.',
    releaseYear: 2022,
    isMock: true,
  },
  {
    id: 'witcher-3',
    title: 'The Witcher 3',
    genre: 'RPG • Fantasy',
    categoryIds: ['rpg', 'adventure'],
    platforms: ['pc', 'playstation', 'xbox', 'switch'],
    mockRating: 95,
    mockPrice: '₹799 (Sample)',
    accentFrom: '#6D28D9',
    accentTo: '#22D3EE',
    tagline: 'Hunt monsters and shape kingdoms as Geralt of Rivia.',
    releaseYear: 2015,
    isMock: true,
  },
  {
    id: 'forza-horizon-5',
    title: 'Forza Horizon 5',
    genre: 'Racing • Open World',
    categoryIds: ['racing', 'sports', 'simulation'],
    platforms: ['pc', 'xbox'],
    mockRating: 92,
    mockPrice: '₹1,749 (Sample)',
    accentFrom: '#F97316',
    accentTo: '#FBBF24',
    tagline: 'High-speed festival racing across vibrant Mexican landscapes.',
    releaseYear: 2021,
    isMock: true,
  },
  {
    id: 'resident-evil-4',
    title: 'Resident Evil 4',
    genre: 'Horror • Survival',
    categoryIds: ['horror', 'survival', 'shooting'],
    platforms: ['pc', 'playstation', 'xbox', 'ios'],
    mockRating: 93,
    mockPrice: '₹1,999 (Sample)',
    accentFrom: '#EF4444',
    accentTo: '#6D28D9',
    tagline: 'Modernized survival horror classic with tense parries and resource management.',
    releaseYear: 2023,
    isMock: true,
  },
];
