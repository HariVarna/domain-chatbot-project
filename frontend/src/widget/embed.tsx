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

// Auto-initialize if script tag provides data-auto-init="true"
if (typeof document !== 'undefined') {
  const currentScript = document.currentScript as HTMLScriptElement | null;
  if (currentScript?.dataset.autoInit === 'true') {
    const apiBaseUrl = currentScript.dataset.apiUrl;
    const position = currentScript.dataset.position as
      | 'bottom-right'
      | 'bottom-left'
      | undefined;
    const brandName = currentScript.dataset.brandName;

    const boot = () =>
      initGameNexusWidget({
        ...(apiBaseUrl ? { apiBaseUrl } : {}),
        ...(position ? { position } : {}),
        ...(brandName ? { brandName } : {}),
      });

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', boot, { once: true });
    } else {
      boot();
    }
  }
}
