import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parse } from "parse5";
import { labels, nearestCity, outline } from "../pilot-routes/atlas.mjs";
const file = (name) =>
  readFileSync(new URL("../pilot-routes/" + name, import.meta.url), "utf8");
const { features } = JSON.parse(file("courses.geojson"));

test("each share link identifies the matching mapped course and city", () => {
  const walk = (node) => [node, ...(node.childNodes || []).flatMap(walk)];
  const rows = walk(parse(file("index.html"))).filter((n) =>
    n.attrs?.some((a) => a.name === "data-city"),
  );
  assert.equal(features.length, 14);
  assert.equal(rows.length, features.length);
  assert.equal(new Set(features.map((f) => f.id)).size, 14);
  assert.deepEqual(
    new Set(features.map((f) => f.properties.city)),
    new Set(Object.keys(labels)),
  );
  for (const {
    id,
    properties: { city, name },
  } of features) {
    const row = rows.find((n) =>
      n.attrs.some((a) => a.name === "id" && a.value === id),
    );
    assert.equal(row.attrs.find((a) => a.name === "data-city").value, city);
    assert.equal(
      walk(row).find((n) => n.tagName === "b").childNodes[0].value,
      name,
    );
  }
});
test("all course previews retain both endpoints and repeated laps inside the viewBox", () => {
  for (const {
    geometry: { coordinates },
  } of features) {
    const { points, first, last } = outline(coordinates);
    assert.equal(points.length, coordinates.length);
    assert.deepEqual([first, last], [points[0], points.at(-1)]);
    assert.ok(
      points.every(([x, y]) => x >= 11 && x <= 309 && y >= 11 && y <= 209),
    );
  }
  assert.ok(
    outline(features.find((f) => f.id === "parc-monceau").geometry.coordinates)
      .close,
  );
  assert.ok(
    !outline(
      features.find((f) => f.id === "riverside-park").geometry.coordinates,
    ).close,
  );
});
test("location suggestions are based on course starts within 50 km, never residence", () => {
  for (const {
    geometry,
    properties: { city },
  } of features) {
    const [lon, lat] = geometry.coordinates[0];
    assert.equal(nearestCity(features, lat, lon), city);
  }
  assert.equal(nearestCity(features, 40.66, -73.99), "New York City");
  assert.equal(nearestCity(features, 0, 0), null);
  assert.equal(nearestCity(features, 51, -0.03), null);
});
