# System Design

## Rendering Model

Both `POST /preview` and `POST /build` call the same renderer. This avoids drift between operator previews and deployment artifacts.

## Theme Configuration

Themes are loaded from `src/config/themes.json` on startup. Each theme defines typography, background, accent color, and layout class metadata.

## Output Contract

Preview responses return rendered HTML and metadata. Build responses wrap that payload in an artifact contract containing a deterministic file name and content type so downstream storage systems can consume it without additional translation.

## Scaling Considerations

This service scales horizontally because it does not keep session state. The main capacity limit is synchronous payload size; larger product or CMS builds should eventually move behind a queue.
