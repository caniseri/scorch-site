import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parse } from "parse5";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url));
const walk = (node) => [node, ...(node.childNodes || []).flatMap(walk)];
const attr = (node, key) => node.attrs?.find((a) => a.name === key)?.value;
test("share cards have the correct dimensions and a local JPEG for each page", () => {
  for (const path of ["", "demo/", "pilot-routes/", "support/"]) {
    const nodes = walk(parse(read(path + "index.html").toString()));
    const find = (key) =>
      attr(
        nodes.find((n) => attr(n, "property") === key),
        "content",
      );
    const card = path === "pilot-routes/" ? "courses" : "race";
    const rel = "assets/share-" + card + ".jpg";
    assert.equal(find("og:image"), "https://catchfire.run/" + rel);
    assert.equal(find("og:image:height"), "630");
    assert.equal(find("og:image:width"), "1200");
    assert.ok(find("og:image:alt").length > 20);
    const bytes = read(rel);
    assert.equal(bytes.readUInt16BE(0), 0xffd8);
    const frame = bytes.indexOf(Buffer.from([0xff, 0xc0]));
    assert.ok(frame > 0);
    assert.equal(bytes.readUInt16BE(frame + 5), 630);
    assert.equal(bytes.readUInt16BE(frame + 7), 1200);
  }
});
