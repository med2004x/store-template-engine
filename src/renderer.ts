import { createHash } from "node:crypto";
import { z } from "zod";
import type { RenderRequest, RenderedPage, SectionInput, ThemeDefinition } from "./types.js";

const sectionSchema = z.object({
  type: z.string().min(1),
  heading: z.string().optional(),
  body: z.string().optional(),
  items: z.array(z.string()).optional(),
});

export const renderRequestSchema = z.object({
  tenantId: z.string().min(1),
  themeId: z.string().min(1),
  pageTitle: z.string().min(1),
  sections: z.array(sectionSchema).min(1),
});

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderItems(items: string[] | undefined): string {
  if (!items || items.length === 0) {
    return "";
  }

  const entries = items.map((entry) => `<li>${escapeHtml(entry)}</li>`).join("");
  return `<ul class="section-items">${entries}</ul>`;
}

function renderSection(section: SectionInput): string {
  const heading = section.heading ? `<h2>${escapeHtml(section.heading)}</h2>` : "";
  const body = section.body ? `<p>${escapeHtml(section.body)}</p>` : "";
  const items = renderItems(section.items);
  return `<section class="section section-${escapeHtml(section.type)}">${heading}${body}${items}</section>`;
}

export function renderPage(request: RenderRequest, theme: ThemeDefinition): RenderedPage {
  const normalized = renderRequestSchema.parse(request);
  const bodyMarkup = normalized.sections.map(renderSection).join("");
  const html = [
    "<!doctype html>",
    `<html lang="en" data-tenant="${escapeHtml(normalized.tenantId)}" data-theme="${escapeHtml(theme.id)}">`,
    "<head>",
    '<meta charset="utf-8" />',
    '<meta name="viewport" content="width=device-width, initial-scale=1" />',
    `<title>${escapeHtml(normalized.pageTitle)}</title>`,
    `<style>
      :root { --accent: ${theme.accentColor}; --surface: ${theme.backgroundColor}; --font: ${theme.fontFamily}; }
      body { margin: 0; background: var(--surface); color: #16212f; font-family: var(--font); }
      .shell { max-width: 960px; margin: 0 auto; padding: 48px 24px 72px; }
      .section { margin-top: 24px; padding: 24px; background: rgba(255,255,255,0.86); border-left: 6px solid var(--accent); border-radius: 16px; }
      .section h2 { margin: 0 0 12px; }
      .section-items { margin: 12px 0 0; padding-left: 20px; }
      .page-header { padding: 24px 0 8px; border-bottom: 2px solid var(--accent); }
      .page-header p { margin: 10px 0 0; opacity: 0.75; }
    </style>`,
    "</head>",
    "<body>",
    `<main class="shell ${escapeHtml(theme.containerClass)}">`,
    `<header class="page-header"><h1>${escapeHtml(normalized.pageTitle)}</h1><p>${escapeHtml(theme.name)} theme for ${escapeHtml(normalized.tenantId)}</p></header>`,
    bodyMarkup,
    "</main>",
    "</body>",
    "</html>",
  ].join("");

  const checksum = createHash("sha256").update(html).digest("hex");
  return {
    html,
    metadata: {
      tenantId: normalized.tenantId,
      themeId: normalized.themeId,
      sectionCount: normalized.sections.length,
      generatedAt: new Date().toISOString(),
      checksum,
    },
  };
}
