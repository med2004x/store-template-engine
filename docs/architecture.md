# Architecture

`store-template-engine` is a stateless rendering service that converts tenant page payloads into deterministic storefront HTML.

## Components

- `Express API`: exposes health, theme inspection, preview, and build endpoints.
- `Theme Catalog`: loads theme manifests from JSON at startup and keeps rendering policy out of route handlers.
- `Renderer`: transforms section payloads into themed HTML and build metadata.
- `Consumers`: designers use preview responses, while deployment jobs consume build artifacts.

## Runtime Topology

The service runs as a single Node.js process and keeps all configuration local to the container. It does not require a database because the current scope is deterministic rendering from request payloads and theme manifests.

## Failure Boundaries

- Invalid section payloads are rejected with `422`.
- Missing theme ids are rejected with `400`.
- The renderer is pure and side-effect free, which keeps preview/build failures contained to the request.
