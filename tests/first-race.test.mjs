import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import { parse } from "parse5";

const walk = (node) => [node, ...(node.childNodes || []).flatMap(walk)];
const attr = (node, name) => node.attrs?.find((a) => a.name === name)?.value;
const text = (node) =>
  walk(node)
    .filter((n) => n.nodeName === "#text")
    .map((n) => n.value)
    .join("")
    .replace(/\s+/g, " ")
    .trim();

const html = await readFile(
  new URL("../invite/index.html", import.meta.url),
  "utf8",
);
const nodes = walk(parse(html));
const section = nodes.find((n) => attr(n, "id") === "first-race");

// The app's guide uses the same five titles word for word.
const titles = [
  "Join with your pace",
  "Get ready at home",
  "At the start, tap I'm ready",
  "Run and chase",
  "Your result",
];

test("the invitation explains a first race in the app's five steps", () => {
  assert.ok(section, "first-race section");
  const steps = walk(section).filter((n) => n.tagName === "li");
  assert.equal(steps.length, 5);
  assert.deepEqual(
    steps.map((li) => text(walk(li).find((n) => n.tagName === "h3"))),
    titles,
  );
});

test("each step has a described, sized picture that exists", async () => {
  const images = walk(section).filter((n) => n.tagName === "img");
  assert.equal(images.length, 5);
  for (const img of images) {
    assert.ok((attr(img, "alt") || "").length > 20, "meaningful alt");
    assert.equal(attr(img, "width"), "350");
    assert.equal(attr(img, "height"), "200");
    await stat(new URL(".." + attr(img, "src"), import.meta.url));
  }
});

test("the handoff links to the steps and the steps stay inside the invitation", () => {
  const content = nodes.find((n) => attr(n, "id") === "invite-content");
  assert.ok(walk(content).includes(section), "inside invite-content");
  assert.ok(
    nodes.some((n) => n.tagName === "a" && attr(n, "href") === "#first-race"),
  );
});
