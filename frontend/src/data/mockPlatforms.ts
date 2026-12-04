import type { PixelIconName } from '../components/icons/PixelIcons';
import type { PlatformId } from './mockGames';

export interface MockPlatform {
  id: PlatformId;
  name: string;
  shortLabel: string;
  icon: PixelIconName;
  accent: string;
}

export const MOCK_PLATFORMS: MockPlatform[] = [
  { id: 'pc', name: 'PC', shortLabel: 'PC', icon: 'gamingPc', accent: '#22D3EE' },
  { id: 'playstation', name: 'PlayStation', shortLabel: 'PS5 / PS4', icon: 'console', accent: '#3B82F6' },
  { id: 'xbox', name: 'Xbox', shortLabel: 'XBOX', icon: 'controller', accent: '#22C55E' },
  { id: 'switch', name: 'Nintendo Switch', shortLabel: 'SWITCH', icon: 'gamepad', accent: '#F97316' },
  { id: 'android', name: 'Android', shortLabel: 'ANDROID', icon: 'download', accent: '#4ADE80' },
  { id: 'ios', name: 'iOS', shortLabel: 'iOS', icon: 'library', accent: '#A78BFA' },
];
