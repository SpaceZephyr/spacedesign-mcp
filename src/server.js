import { readFileSync } from "node:fs";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import * as z from "zod";
import { createLibrary, renderCase } from "./data.js";

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));

export const CATEGORIES = ["motion", "web", "product", "branding", "3d", "illustration", "print"];

const INSTRUCTIONS = `SpaceDesign inspiration library: 800+ hand-picked UI and motion design references, each with a bilingual (English and Chinese) design breakdown.
- To find references, call search_inspirations with keywords for a style, component, motion or industry (English or Chinese), optionally narrowed by category.
- Then call get_inspiration with an id for the full breakdown: highlights, techniques, design vocabulary, use cases, pitfalls and a ready-to-use prompt for rebuilding the look.
- Borrow structure, rhythm and interaction feel. Do not copy the original brand, logo or copy, and credit the creator when you cite a case.
The full SpaceDesign MCP, with 202 style systems (DESIGN.md and source) and prototype tools, ships inside the SpaceDesign desktop app: https://spacedesign.art/en/mcp/`;

const caseShape = {
  id: z.string().describe("Case id; pass it to get_inspiration"),
  title: z.string(),
  category: z.string(),
  categorySlug: z.string(),
  creator: z.string().describe("Original creator's handle on X"),
  summary: z.string().describe("One-sentence design summary (mostly Chinese)"),
  tags: z.array(z.string()).describe("English design tags"),
  tagsZh: z.array(z.string()).describe("Chinese design tags"),
  sourceUrl: z.string().describe("Original post on X"),
  cardUrl: z.string().describe("Live video preview on spacedesign.art"),
  poster: z.string().describe("Poster image URL"),
  video: z.string().optional().describe("Motion video URL, when the case is a video"),
};

function textResult(structured) {
  return { content: [{ type: "text", text: JSON.stringify(structured, null, 2) }], structuredContent: structured };
}

function errorResult(message) {
  return { content: [{ type: "text", text: message }], isError: true };
}

export function createServer(options = {}) {
  const lib = createLibrary(options);
  const server = new McpServer({ name: "spacedesign-inspiration", title: "SpaceDesign Inspiration", version: pkg.version }, { instructions: INSTRUCTIONS });
  const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

  server.registerTool(
    "list_inspiration_categories",
    {
      title: "List inspiration categories",
      description:
        "List the categories of the SpaceDesign inspiration library with the number of cases in each. " +
        "Use the returned slug as the category filter of search_inspirations. Takes no input.",
      inputSchema: {},
      outputSchema: {
        total: z.number().int().describe("Number of cases in the library"),
        categories: z.array(z.object({
          slug: z.string().describe("Value for the category filter of search_inspirations"),
          name: z.string(),
          nameZh: z.string(),
          count: z.number().int(),
        })),
      },
      annotations: readOnly,
    },
    async () => {
      try {
        const categories = await lib.categories();
        return textResult({ total: categories.reduce((n, c) => n + c.count, 0), categories });
      } catch (e) {
        return errorResult(e.message);
      }
    }
  );

  server.registerTool(
    "search_inspirations",
    {
      title: "Search design inspirations",
      description:
        "Search 800+ curated UI and motion design references by keyword, in English or Chinese " +
        "(for example \"onboarding\", \"glassmorphism\", \"pricing card\", \"page transition\", \"深色仪表盘\"). " +
        "Matches titles, English and Chinese tags, summaries and creator handles. Every keyword must match; " +
        "when nothing matches them all, results that match any keyword are returned and matchMode is \"any\". " +
        "Leave query empty to browse a category. Returns a page of cases with id, title, tags, a one-sentence summary, " +
        "the original creator and media links. Call get_inspiration with an id for the full breakdown.",
      inputSchema: {
        query: z.string().max(200).optional().describe("Keywords separated by spaces or commas, English or Chinese. Empty lists everything."),
        category: z.enum(CATEGORIES).optional().describe("Only return cases from this category"),
        limit: z.number().int().min(1).max(50).default(10).describe("Cases per page, 1 to 50"),
        offset: z.number().int().min(0).default(0).describe("Number of cases to skip, for paging; use nextOffset from the previous page"),
      },
      outputSchema: {
        total: z.number().int().describe("Number of matching cases"),
        offset: z.number().int(),
        returned: z.number().int(),
        matchMode: z.enum(["all", "any"]).describe("\"all\": every keyword matched; \"any\": fallback to partial matches"),
        nextOffset: z.number().int().optional().describe("Offset of the next page, when there is one"),
        items: z.array(z.object(caseShape)),
      },
      annotations: readOnly,
    },
    async ({ query, category, limit, offset }) => {
      try {
        return textResult(await lib.search({ query, category, limit, offset }));
      } catch (e) {
        return errorResult(e.message);
      }
    }
  );

  server.registerTool(
    "get_inspiration",
    {
      title: "Get an inspiration breakdown",
      description:
        "Read one inspiration case in full, as Markdown: design overview, a ready-to-use prompt in English and Chinese " +
        "for rebuilding the look, design highlights, a bilingual design vocabulary, implementation techniques, " +
        "best use cases, pitfalls to avoid, a practice exercise, and links to the poster, video and original post. " +
        "Pass the id from search_inspirations; an exact or unique partial title also works.",
      inputSchema: {
        id: z.string().min(1).max(200).describe("Case id from search_inspirations, such as \"3602c4a166ebcab6\", or the case title"),
      },
      annotations: readOnly,
    },
    async ({ id }) => {
      try {
        const found = await lib.find(id);
        if (!found.item) {
          if (found.candidates.length) {
            const list = found.candidates.map((c) => `- ${c.title} (id: ${c.id}, ${c.category}, ${c.creator})`).join("\n");
            return errorResult(`"${id}" matches several cases. Ask the user which one, then call get_inspiration with its id:\n${list}`);
          }
          return errorResult(`No inspiration case matches "${id}". Use search_inspirations to find the id first.`);
        }
        const md = await lib.caseMarkdown(found.item);
        return { content: [{ type: "text", text: renderCase(found.item, md) }] };
      } catch (e) {
        return errorResult(e.message);
      }
    }
  );

  return server;
}
