// End-to-end test: starts the server over stdio with a three-case fixture and calls every tool.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const entry = fileURLToPath(new URL("../src/index.js", import.meta.url));
const fixtures = fileURLToPath(new URL("./fixtures", import.meta.url));
let client;

before(async () => {
  client = new Client({ name: "test", version: "0.0.0" });
  await client.connect(new StdioClientTransport({
    command: process.execPath,
    args: [entry],
    env: { ...process.env, SPACEDESIGN_DATA_DIR: fixtures },
    stderr: "ignore",
  }));
});

after(() => client?.close());

test("initialize reports the server and its instructions", () => {
  assert.equal(client.getServerVersion().name, "spacedesign-inspiration");
  assert.match(client.getInstructions(), /search_inspirations/);
});

test("lists three read-only tools", async () => {
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map((t) => t.name).sort(), ["get_inspiration", "list_inspiration_categories", "search_inspirations"]);
  for (const t of tools) {
    assert.ok(t.description.length > 80, `${t.name} needs a real description`);
    assert.equal(t.annotations.readOnlyHint, true);
  }
});

test("counts categories", async () => {
  const r = await client.callTool({ name: "list_inspiration_categories", arguments: {} });
  assert.equal(r.structuredContent.total, 3);
  assert.deepEqual(r.structuredContent.categories.map((c) => [c.slug, c.count]), [["motion", 2], ["web", 1]]);
});

test("searches by English tag, Chinese tag and category", async () => {
  let r = await client.callTool({ name: "search_inspirations", arguments: { query: "drag handle" } });
  assert.equal(r.structuredContent.matchMode, "all");
  assert.equal(r.structuredContent.items[0].id, "4561071cd9b4c7d5");

  r = await client.callTool({ name: "search_inspirations", arguments: { query: "可中断动画" } });
  assert.equal(r.structuredContent.items[0].id, "3602c4a166ebcab6");

  r = await client.callTool({ name: "search_inspirations", arguments: { category: "web" } });
  assert.deepEqual(r.structuredContent.items.map((i) => i.id), ["f728292cd39e5056"]);
});

test("falls back to partial matches and pages results", async () => {
  let r = await client.callTool({ name: "search_inspirations", arguments: { query: "swiss nonexistentword" } });
  assert.equal(r.structuredContent.matchMode, "any");
  assert.equal(r.structuredContent.items[0].id, "f728292cd39e5056");

  r = await client.callTool({ name: "search_inspirations", arguments: { limit: 2 } });
  assert.equal(r.structuredContent.returned, 2);
  assert.equal(r.structuredContent.nextOffset, 2);
  r = await client.callTool({ name: "search_inspirations", arguments: { limit: 2, offset: 2 } });
  assert.equal(r.structuredContent.returned, 1);
  assert.equal(r.structuredContent.nextOffset, undefined);
});

test("rejects an unknown category", async () => {
  const r = await client.callTool({ name: "search_inspirations", arguments: { category: "fashion" } });
  assert.equal(r.isError, true);
});

test("reads a full breakdown by id and by title", async () => {
  for (const id of ["3602c4a166ebcab6", "interruptible ui animation"]) {
    const r = await client.callTool({ name: "get_inspiration", arguments: { id } });
    const text = r.content[0].text;
    assert.ok(!r.isError);
    assert.match(text, /^How to use this case/);
    assert.match(text, /## Prompt for AI Agents \(English\)/);
    assert.match(text, /## Techniques/);
    assert.match(text, /- Video: https:\/\/media\.spacedesign\.art\/media\/3602c4a166ebcab6\.mp4/);
    assert.doesNotMatch(text, /^---/);
    assert.doesNotMatch(text, /<img /);
  }
});

test("explains a missing case", async () => {
  const r = await client.callTool({ name: "get_inspiration", arguments: { id: "no-such-case" } });
  assert.equal(r.isError, true);
  assert.match(r.content[0].text, /search_inspirations/);
});
