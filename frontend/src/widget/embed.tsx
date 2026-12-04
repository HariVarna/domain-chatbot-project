import React from 'react';
import ReactDOM from 'react-dom/client';
import type { GameNexusWidgetConfig } from '@gamenexus/shared';
import { GameNexusWidget } from '../components/chat/GameNexusWidget';
import widgetStyles from '../styles/theme.css?inline';

const HOST_ELEMENT_ID = 'gamenexus-ai-widget-host';

interface MountedWidget {
  host: HTMLElement;
  root: ReactDOM.Root;
}

let activeInstance: MountedWidget | null = null;

function normalizeApiUrl(rawUrl: string): string {
  const trimmed = rawUrl.replace(/\/+$/, '');
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
}

export function initGameNexusWidget(config?: Partial<GameNexusWidgetConfig>): void {
  if (activeInstance) {
    destroyGameNexusWidget();
  }

  const host = document.createElement('div');
  host.id = HOST_ELEMENT_ID;
  document.body.appendChild(host);

  const shadowRoot = host.attachShadow({ mode: 'open' });

  const styleEl = document.createElement('style');
  styleEl.textContent = widgetStyles;
  shadowRoot.appendChild(styleEl);

  const mountPoint = document.createElement('div');
  mountPoint.id = 'gamenexus-shadow-root';
  shadowRoot.appendChild(mountPoint);

  const root = ReactDOM.createRoot(mountPoint);
  root.render(
    <React.StrictMode>
      <GameNexusWidget config={config} />
    </React.StrictMode>
  );

  activeInstance = { host, root };
}

export function destroyGameNexusWidget(): void {
  if (!activeInstance) return;
  activeInstance.root.unmount();
  activeInstance.host.remove();
  activeInstance = null;
}

declare global {
  interface Window {
    GameNexusAI?: {
      init: typeof initGameNexusWidget;
      destroy: typeof destroyGameNexusWidget;
    };
  }
}

window.GameNexusAI = {
  init: initGameNexusWidget,
  destroy: destroyGameNexusWidget,
};

// Auto-initialize unless explicitly disabled with data-auto-init="false"
if (typeof document !== 'undefined') {
  const currentScript = document.currentScript as HTMLScriptElement | null;
  if (currentScript && currentScript.dataset.autoInit !== 'false') {
    const rawApiUrl = currentScript.dataset.apiUrl;
    const derivedOrigin = currentScript.src ? new URL(currentScript.src).origin : window.location.origin;
    const apiBaseUrl = rawApiUrl ? normalizeApiUrl(rawApiUrl) : `${derivedOrigin}/api`;

    const position = currentScript.dataset.position as
      | 'bottom-right'
      | 'bottom-left'
      | undefined;
    const theme = currentScript.dataset.theme as 'dark' | 'light' | undefined;
    const brandName = currentScript.dataset.brandName;
    const logoUrl = currentScript.dataset.logoUrl;
    const primaryColor = currentScript.dataset.primaryColor;
    const secondaryColor = currentScript.dataset.secondaryColor;
    const welcomeMessage = currentScript.dataset.welcomeMessage;
    const defaultOpen = currentScript.dataset.defaultOpen === 'true';
    const zIndex = currentScript.dataset.zIndex ? Number(currentScript.dataset.zIndex) : undefined;

    const boot = () =>
      initGameNexusWidget({
        apiBaseUrl,
        ...(position ? { position } : {}),
        ...(theme ? { theme } : {}),
        ...(brandName ? { brandName } : {}),
        ...(logoUrl ? { logoUrl } : {}),
        ...(primaryColor ? { primaryColor } : {}),
        ...(secondaryColor ? { secondaryColor } : {}),
        ...(welcomeMessage ? { welcomeMessage } : {}),
        ...(defaultOpen ? { defaultOpen } : {}),
        ...(Number.isFinite(zIndex) ? { zIndex } : {}),
      });

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', boot, { once: true });
    } else {
      boot();
    }
  }
}
