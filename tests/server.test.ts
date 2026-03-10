import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createApp } from "../src/server.js";

process.env.THEME_CONFIG_PATH = "src/config/themes.json";

test("GET /themes returns configured themes", async () => {
  const app = createApp();
  const response = await request(app).get("/themes");

  assert.equal(response.status, 200);
  assert.equal(response.body.themes.length, 2);
  assert.equal(response.body.themes[0].id, "linen-grid");
});

test("POST /build returns artifact metadata and html", async () => {
  const app = createApp();
  const response = await request(app)
    .post("/build")
    .send({
      tenantId: "tenant-atlas",
      themeId: "linen-grid",
      pageTitle: "Holiday Drop",
      sections: [{ type: "hero", heading: "Holiday Drop", body: "Small-batch catalog." }],
    });

  assert.equal(response.status, 200);
  assert.equal(response.body.artifactName, "tenant-atlas-linen-grid.html");
  assert.equal(response.body.rendered.metadata.sectionCount, 1);
  assert.match(response.body.rendered.html, /Holiday Drop/);
});
