import test from "node:test";
import assert from "node:assert/strict";
import { renderPage } from "../src/renderer.js";
import type { ThemeDefinition } from "../src/types.js";

const theme: ThemeDefinition = {
  id: "linen-grid",
  name: "Linen Grid",
  fontFamily: "Georgia, serif",
  accentColor: "#bc5f28",
  backgroundColor: "#f5efe5",
  containerClass: "linen-grid",
};

test("renderPage produces deterministic themed html", () => {
  const rendered = renderPage(
    {
      tenantId: "tenant-atlas",
      themeId: "linen-grid",
      pageTitle: "Spring Collection",
      sections: [{ type: "hero", heading: "Spring", body: "Fresh arrivals", items: ["Ceramics", "Textiles"] }],
    },
    theme,
  );

  assert.match(rendered.html, /Linen Grid theme for tenant-atlas/);
  assert.match(rendered.html, /Ceramics/);
  assert.equal(rendered.metadata.sectionCount, 1);
  assert.equal(rendered.metadata.themeId, "linen-grid");
  assert.equal(rendered.metadata.checksum.length, 64);
});
