# Embedding Guide

GameNexus AI can be embedded into any website via a single `<script>` tag (Shadow DOM isolated) or imported directly as a React component.

## 1. Script-Based Website Integration

Build the widget bundle (`npm run build:widget`) to generate `frontend/dist-widget/gamenexus-widget.js`, host it on your CDN/static server, and add:

```html
<script
  src="https://YOUR-DOMAIN/gamenexus-widget.js"
  data-api-url="https://YOUR-API-DOMAIN"
  data-theme="dark"
  data-position="bottom-right"
  data-brand-name="GameNexus AI"
></script>
```

### Supported `data-*` Attributes

| Attribute | Default | Description |
| :--- | :--- | :--- |
| `data-api-url` | Script origin + `/api` | Backend API base URL |
| `data-theme` | `dark` | `dark` or `light` |
| `data-position` | `bottom-right` | `bottom-right` or `bottom-left` |
| `data-brand-name` | `GameNexus AI` | Header & launcher brand title |
| `data-logo-url` | Built-in SVG | Optional custom logo image URL |
| `data-primary-color` | `#7c3aed` | Launcher & primary accent hex color |
| `data-secondary-color` | `#2563eb` | Launcher gradient secondary hex color |
| `data-welcome-message` | Built-in greeting | Initial assistant greeting |
| `data-default-open` | `false` | Set `"true"` to open mini chat on load |
| `data-z-index` | `9999` | Floating widget z-index |
| `data-auto-init` | `true` | Set `"false"` to initialize manually via JS |

### Manual JavaScript Initialization

```html
<script src="https://YOUR-DOMAIN/gamenexus-widget.js" data-auto-init="false"></script>
<script>
  window.GameNexusAI.init({
    apiBaseUrl: 'https://YOUR-API-DOMAIN/api',
    brandName: 'Store Assistant',
    theme: 'dark',
    position: 'bottom-right',
    primaryColor: '#7c3aed',
    secondaryColor: '#2563eb',
  });
</script>
```

## 2. React Integration

Import `GameNexusWidget` from `frontend/src/index.ts` (or `@gamenexus/frontend`):

```tsx
import { GameNexusWidget } from './index';

export function StoreLayout() {
  return (
    <main>
      <GameNexusWidget
        config={{
          apiBaseUrl: 'https://YOUR-API-DOMAIN/api',
          brandName: 'GameNexus AI',
          theme: 'dark',
        }}
      />
    </main>
  );
}
```

## 3. Troubleshooting

- **CORS Errors**: Ensure your host website's origin is listed in the backend `CORS_ORIGIN` environment variable.
- **CSS Conflicts**: The script bundle mounts inside an open `ShadowRoot` (`#gamenexus-ai-widget-host`), isolating styles from the host page.
