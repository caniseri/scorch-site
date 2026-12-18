// Generate display data locally from the reviewed, non-test app dataset.
// Usage: node scripts/course-assets.mjs <app checkout> <Natural Earth ne_110m_land.geojson>
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { parse } from "parse5";

const [, , root, coast] = process.argv;
const source = "1f62ac6f2b45eb53f6346e20001b601ef5e72c64";
const ts = createRequire(resolve(root, "package.json"))("typescript");
const code = execFileSync(
  "git",
  ["-C", root, "show", source + ":src/data/cityCourseLines.ts"],
  { encoding: "utf8" },
);
const file = ts.createSourceFile(
  "lines.ts",
  code,
  ts.ScriptTarget.Latest,
  true,
);
const statement = file.statements.find(
  (s) =>
    ts.isVariableStatement(s) &&
    s.declarationList.declarations[0].name.text === "cityLines",
);
const literal =
  statement.declarationList.declarations[0].initializer.expression;
const lines = new Map(
  literal.properties.map((property) => [
    property.name.text,
    property.initializer.elements.map((pair) =>
      pair.elements.map((num) => Number(num.getText())),
    ),
  ]),
);
const keys = [
  "reservoir",
  "brooklyn",
  "riverside",
  "harlemHill",
  "miami",
  "sf",
  "london",
  "paris",
  "istanbul",
  "berlin",
  "chicago",
  "sydney",
  "tokyo",
  "boston",
];
assert.deepEqual([...lines.keys()], keys);
const walk = (node) => [node, ...(node.childNodes || []).flatMap(walk)];
const contents = (node) =>
  walk(node)
    .map((n) => n.value || "")
    .join("")
    .trim();
const dom = parse(readFileSync("pilot-routes/index.html", "utf8"));
const rows = walk(dom).filter((n) =>
  n.attrs?.some((a) => a.name === "data-city"),
);
assert.equal(rows.length, keys.length);
const features = rows.map((row, i) => {
  const coordinates = lines.get(keys[i]);
  assert.ok(
    coordinates.length > 1 &&
      coordinates.every(
        (pair) => pair.length === 2 && pair.every(Number.isFinite),
      ),
  );
  const name = contents(walk(row).find((n) => n.tagName === "b"));
  const id = name.replace(/ 5K$/, "").toLowerCase().replaceAll(" ", "-");
  const city = row.attrs.find((a) => a.name === "data-city").value;
  return {
    type: "Feature",
    id,
    properties: { name, city },
    geometry: { type: "LineString", coordinates },
  };
});
const collection = {
  type: "FeatureCollection",
  attribution:
    "© OpenStreetMap contributors via OpenFreeMap / OpenMapTiles. Catchfire mapped suggestions, not surveyed distances.",
  license: "https://opendatacommons.org/licenses/odbl/1-0/",
  features,
};
writeFileSync(
  "pilot-routes/courses.geojson",
  JSON.stringify(collection) + "\n",
);

// Equirectangular coastlines from Natural Earth 1:110m land. Same projection as atlas.mjs.
const land = JSON.parse(readFileSync(coast, "utf8"));
const paths = [];
for (const { geometry } of land.features) {
  assert.equal(geometry.type, "Polygon");
  for (const ring of geometry.coordinates) {
    if (ring.every(([, lat]) => lat < -58)) continue;
    const pts = ring.map(([lng, lat]) =>
      [Math.round((lng + 155) * 3), Math.round((82 - lat) * 3)].join(","),
    );
    paths.push(
      "M" + pts.filter((point, i) => point !== pts[i - 1]).join(" ") + "Z",
    );
  }
}
writeFileSync(
  "assets/land.svg",
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1020 432"><title>Land outlines from Natural Earth</title><defs><pattern id="dots" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="3" height="3" fill="#434343"/></pattern></defs><path fill="url(#dots)" fill-rule="evenodd" d="' +
    paths.join("") +
    '"/></svg>\n',
);
