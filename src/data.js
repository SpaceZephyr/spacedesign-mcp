// Loads and searches the SpaceDesign inspiration library.
// The data lives in the public repo SpaceZephyr/awesome-design-for-agents (MIT):
// data/index.json holds one entry per case, inspirations/<category>/<id>.md holds the full breakdown.
import { readFile } from "node:fs/promises";
import path from "node:path";

const REPO = "SpaceZephyr/awesome-design-for-agents";
export const DEFAULT_BASES = [
  `https://raw.githubusercontent.com/${REPO}/main/`,
  `https://cdn.jsdelivr.net/gh/${REPO}@main/`,
];
const INDEX_TTL_MS = 60 * 60 * 1000;
const FETCH_TIMEOUT_MS = 15000;

export function createLibrary({ dataDir = process.env.SPACEDESIGN_DATA_DIR, dataUrl = process.env.SPACEDESIGN_DATA_URL, fetchImpl = globalThis.fetch } = {}) {
  const bases = dataUrl ? [dataUrl.endsWith("/") ? dataUrl : dataUrl + "/"] : DEFAULT_BASES;
  let cached = null; // { at, items }
  const caseCache = new Map();

  async function readText(rel) {
    if (dataDir) return readFile(path.join(dataDir, rel), "utf8");
    let lastError = new Error("no data source");
    for (const base of bases) {
      try {
        const res = await fetchImpl(base + rel, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
        if (res.ok) return await res.text();
        lastError = new Error(`${base + rel} answered ${res.status}`);
      } catch (e) {
        lastError = e;
      }
    }
    throw new Error(
      `Could not load the inspiration library (${lastError.message}). ` +
      "Check the network, or set SPACEDESIGN_DATA_DIR to a local clone of github.com/" + REPO + "."
    );
  }

  async function items() {
    if (cached && Date.now() - cached.at < INDEX_TTL_MS) return cached.items;
    const raw = JSON.parse(await readText("data/index.json"));
    const list = Array.isArray(raw) ? raw : raw.items || [];
    cached = { at: Date.now(), items: list };
    return list;
  }

  async function categories() {
    const counts = new Map();
    for (const it of await items()) {
      const key = it.categorySlug || String(it.category || "").toLowerCase();
      const row = counts.get(key) || { slug: key, name: it.category, nameZh: it.categoryZh || it.category, count: 0 };
      row.count += 1;
      counts.set(key, row);
    }
    return [...counts.values()].sort((a, b) => b.count - a.count);
  }

  async function search({ query = "", category = "", limit = 10, offset = 0 } = {}) {
    let list = await items();
    if (category) {
      const c = category.toLowerCase();
      list = list.filter((it) => (it.categorySlug || "").toLowerCase() === c || String(it.category || "").toLowerCase() === c);
    }
    const terms = tokenize(query);
    let matchMode = "all";
    if (terms.length) {
      const scored = list.map((it) => scoreItem(it, terms));
      let hits = scored.filter((s) => s.matched === terms.length);
      if (!hits.length && terms.length > 1) {
        matchMode = "any";
        hits = scored.filter((s) => s.matched > 0);
      }
      hits.sort((a, b) => b.matched - a.matched || b.score - a.score);
      list = hits.map((s) => s.item);
    }
    const page = list.slice(offset, offset + limit).map(summarize);
    const result = { total: list.length, offset, returned: page.length, matchMode, items: page };
    if (offset + page.length < list.length) result.nextOffset = offset + page.length;
    return result;
  }

  async function find(idOrTitle) {
    const q = String(idOrTitle || "").trim();
    const list = await items();
    const byId = list.find((it) => it.id === q);
    if (byId) return { item: byId };
    const lower = q.toLowerCase();
    const byTitle = list.filter((it) => String(it.title || "").toLowerCase() === lower);
    if (byTitle.length === 1) return { item: byTitle[0] };
    if (byTitle.length > 1) return { candidates: byTitle.map(summarize) };
    const partial = list.filter((it) => String(it.title || "").toLowerCase().includes(lower));
    if (partial.length === 1) return { item: partial[0] };
    return { candidates: partial.slice(0, 10).map(summarize) };
  }

  async function caseMarkdown(item) {
    if (caseCache.has(item.id)) return caseCache.get(item.id);
    const md = await readText(item.file);
    caseCache.set(item.id, md);
    return md;
  }

  return { items, categories, search, find, caseMarkdown };
}

export function tokenize(query) {
  return String(query || "").toLowerCase().split(/[\s,，、;；]+/).map((t) => t.trim()).filter(Boolean);
}

function scoreItem(item, terms) {
  const title = String(item.title || "").toLowerCase();
  const tags = [...(item.tags || []), ...(item.tagsZh || [])].map((t) => String(t).toLowerCase());
  const rest = [item.summary, item.creator, item.category, item.categoryZh].join(" ").toLowerCase();
  let matched = 0;
  let score = 0;
  for (const t of terms) {
    let s = 0;
    if (title.includes(t)) s = Math.max(s, 4);
    if (tags.some((tag) => tag === t)) s = Math.max(s, 3);
    else if (tags.some((tag) => tag.includes(t))) s = Math.max(s, 2);
    if (rest.includes(t)) s = Math.max(s, 1);
    if (s) { matched += 1; score += s; }
  }
  return { item, matched, score };
}

export function summarize(it) {
  return {
    id: it.id,
    title: it.title,
    category: it.category,
    categorySlug: it.categorySlug,
    creator: it.creator,
    summary: it.summary,
    tags: it.tags || [],
    tagsZh: it.tagsZh || [],
    sourceUrl: it.sourceUrl,
    cardUrl: it.cardUrl,
    poster: it.poster,
    video: it.video || undefined,
  };
}

// Turns the repo card into agent-friendly Markdown: drops the front matter and the HTML image block,
// lists the media links, and adds the reuse rule up front.
export function renderCase(item, md) {
  let body = String(md || "").replace(/^---\n[\s\S]*?\n---\n*/, "");
  body = body.replace(/<p>\s*<a [^>]*>\s*<img [^>]*\/?>\s*<\/a>\s*<\/p>\n*/g, "");
  const media = [
    `- Poster: ${item.poster}`,
    item.video ? `- Video: ${item.video}` : null,
    `- Original post: ${item.sourceUrl}`,
    `- Live preview: ${item.cardUrl}`,
  ].filter(Boolean).join("\n");
  const rule =
    "How to use this case: borrow the structure, rhythm and interaction feel. Do not copy the original brand name, logo or copy, " +
    "and take colors, type and radii from the current project. Credit " + item.creator + " when you cite it.";
  return `${rule}\n\n${body.trim()}\n\n## Media\n\n${media}\n`;
}
