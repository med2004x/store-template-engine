import express, { type NextFunction, type Request, type Response } from "express";
import { ZodError } from "zod";
import { loadConfig, loadThemes } from "./config.js";
import { renderPage, renderRequestSchema } from "./renderer.js";
import { ThemeCatalog } from "./themeCatalog.js";

export function createApp(): express.Express {
  const config = loadConfig();
  const catalog = new ThemeCatalog(loadThemes(config.themeConfigPath));
  const app = express();

  app.use(express.json({ limit: "1mb" }));

  app.get("/healthz", (_request: Request, response: Response) => {
    response.json({ status: "ok", themesLoaded: catalog.list().length });
  });

  app.get("/themes", (_request: Request, response: Response) => {
    response.json({ themes: catalog.list() });
  });

  app.post("/preview", (request: Request, response: Response, next: NextFunction) => {
    try {
      const payload = renderRequestSchema.parse(request.body);
      const rendered = renderPage(payload, catalog.get(payload.themeId));
      response.json(rendered);
    } catch (error) {
      next(error);
    }
  });

  app.post("/build", (request: Request, response: Response, next: NextFunction) => {
    try {
      const payload = renderRequestSchema.parse(request.body);
      const rendered = renderPage(payload, catalog.get(payload.themeId));
      response.json({
        artifactName: `${payload.tenantId}-${payload.themeId}.html`,
        contentType: "text/html",
        rendered,
      });
    } catch (error) {
      next(error);
    }
  });

  app.use((error: unknown, _request: Request, response: Response, _next: NextFunction) => {
    if (error instanceof ZodError) {
      response.status(422).json({ error: "invalid_request", issues: error.issues });
      return;
    }

    if (error instanceof Error) {
      response.status(400).json({ error: "render_failed", message: error.message });
      return;
    }

    response.status(500).json({ error: "internal_error" });
  });

  return app;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const config = loadConfig();
  const app = createApp();
  app.listen(config.appPort, () => {
    process.stdout.write(`store-template-engine listening on ${config.appPort}\n`);
  });
}
