import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { parse } from "parse5";

function* artwork(node) {
  if (node.tagName === "img") {
    const { src, srcset } = Object.fromEntries(
      node.attrs.map(({ name, value }) => [name, value]),
    );
    if (/^\/assets\/(screens|first-race)\//.test(src)) {
      yield src;
      for (const candidate of srcset?.split(",") ?? []) {
        yield candidate.trim().split(/\s+/)[0];
      }
    }
  }
  for (const child of node.childNodes ?? []) yield* artwork(child);
}

for (const page of ["index.html", "demo/index.html", "invite/index.html"]) {
  test(`${page} refreshes cached app artwork when its contents change`, async () => {
    const root = new URL("../", import.meta.url);
    const html = await readFile(new URL(page, root), "utf8");
    const sources = new Set(artwork(parse(html)));
    assert.ok(sources.size > 0);
    for (const source of sources) {
      const url = new URL(source, "https://catchfire.run/");
      const data = await readFile(new URL("." + url.pathname, root));
      const version = createHash("sha256").update(data).digest("hex").slice(0, 12);
      assert.equal(url.searchParams.get("v"), version, source);
    }
  });
}
