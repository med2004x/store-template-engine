# Store Template Engine

Store Template Engine renders multi-tenant storefront pages from theme manifests and section payloads, then exposes preview and build endpoints for template consumers. It is built for teams that need a backend-owned theming pipeline instead of embedding raw template logic in every storefront.

## Problem Statement
Storefront theme systems become difficult to maintain when each tenant customizes markup ad hoc and rendering logic leaks into route handlers. This repository solves that by centralizing theme manifests, section rendering rules, and build output generation behind a single TypeScript service.

## Architecture
See [`docs/diagrams/architecture.mmd`](docs/diagrams/architecture.mmd).

## Key Design Decisions
- Theme manifests are loaded from configuration instead of hardcoding styles in route handlers.
- Preview and build operations share the same renderer so what designers preview matches what deployment jobs export.
- Section rendering is data-driven, which keeps tenant customization bounded to template inputs.
- The service returns compiled HTML and metadata rather than coupling itself to a specific frontend runtime.
- Output generation is deterministic, which makes template changes easy to test.

## Tech Stack
- Node.js `22`
- TypeScript `5.8.2`
- Express `4.21.2`
- Zod `3.24.2`

## How It Works
The service loads theme definitions from JSON at startup. `POST /preview` takes a tenant, theme id, and section payloads, then returns rendered HTML. `POST /build` uses the same renderer but returns a packaged page artifact shape that could be written to object storage or a CDN in a larger system. Operators can inspect loaded themes and service health through HTTP endpoints.

## Scalability Model
Rendering is CPU-light and stateless, so the service scales horizontally. The first bottleneck is output size if large product catalogs are rendered synchronously. In a production deployment the build endpoint should enqueue long-running builds rather than holding them in a request thread.

## Running Locally
```bash
npm.cmd install
npm.cmd test
docker compose up --build
```

## Configuration
- `APP_PORT`: HTTP port for the renderer service.
- `THEME_CONFIG_PATH`: JSON path for the theme manifest catalog.

## API Reference or CLI Usage
Preview a page:

```bash
curl -X POST http://localhost:8076/preview \
  -H "Content-Type: application/json" \
  -d '{"tenantId":"tenant-atlas","themeId":"linen-grid","pageTitle":"Spring Collection","sections":[{"type":"hero","heading":"Spring Collection","body":"Fresh inventory for the season."}]}'
```

## Tests
```bash
npm.cmd test
```

The suite covers renderer output and preview/build endpoint behavior.

## License
MIT
