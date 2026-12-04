import type { GameNexusWidgetConfig } from '@gamenexus/shared';

function resolveDefaultApiBaseUrl(): string {
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return `${window.location.protocol}//${host}:4000/api`;
    }
    return `${window.location.origin}/api`;
  }
  return '/api';
}

export const DEFAULT_WIDGET_CONFIG: Required<GameNexusWidgetConfig> = {
  apiBaseUrl: resolveDefaultApiBaseUrl(),
  position: 'bottom-right',
  brandName: 'GameNexus AI',
  logoUrl: '',
  primaryColor: '#7c3aed',
  secondaryColor: '#2563eb',
  theme: 'dark',
  statusText: 'Online • Gaming Assistant',
  welcomeMessage:
    "Hey! I'm GameNexus AI. Ask me for game recommendations, PC graphics tuning, co-op squad picks, or hardware advice.",
  suggestedPrompts: [],
  accentPreset: 'purple-blue',
  defaultOpen: false,
  zIndex: 9999,
};

export function mergeWidgetConfig(
  overrides?: Partial<GameNexusWidgetConfig>
): Required<GameNexusWidgetConfig> {
  return {
    ...DEFAULT_WIDGET_CONFIG,
    ...overrides,
    apiBaseUrl: overrides?.apiBaseUrl || DEFAULT_WIDGET_CONFIG.apiBaseUrl,
  };
}
