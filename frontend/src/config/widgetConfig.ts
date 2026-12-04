import type { GameNexusWidgetConfig } from '@gamenexus/shared';

export const DEFAULT_WIDGET_CONFIG: Required<GameNexusWidgetConfig> = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api',
  position: 'bottom-right',
  brandName: 'GameNexus AI',
  statusText: 'Online • Gaming Assistant',
  welcomeMessage:
    "Hey! I'm GameNexus AI. Ask me for game recommendations, PC graphics tuning, co-op squad picks, or hardware advice.",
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
  };
}
