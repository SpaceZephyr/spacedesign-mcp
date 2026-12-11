<p align="center"><img src="assets/logo.png" width="96" alt="SpaceDesign"></p>

<h1 align="center">SpaceDesign MCP</h1>

<p align="center">Give your coding agent taste: 800+ curated design references with bilingual breakdowns, and 202 UI styles (DESIGN.md + source) for Claude Code, Cursor and Codex.</p>

<p align="center"><a href="https://spacedesign.art/en/mcp/">Website</a> · <a href="https://spacedesign.art/en/styles/">202 styles</a> · <a href="https://spacedesign.art/en/design-md/">What is DESIGN.md</a> · <a href="#中文">中文</a></p>

---

Two MCP servers, one library:

| | Inspiration server (this repo) | SpaceDesign app |
| --- | --- | --- |
| Source | Open source, MIT | Proprietary desktop app |
| Runs on | Any OS with Node.js 18+, via `npx` | macOS 14+, Windows 10 / 11 |
| What your agent gets | Search 800+ UI and motion design references and read each full breakdown with a ready-to-use prompt | Everything on the left, plus 202 style systems, prototypes in a chosen style and PRDs |
| Tools | 3 | 16 |

## Inspiration server (open source)

Your agent searches a hand-picked library of 800+ UI and motion design cases (motion, product, web, branding, 3D, illustration, print) and reads a full design breakdown for each one: what makes it work, how it was built, a bilingual design vocabulary, pitfalls, and a prompt for rebuilding the look. No account or API key.

### Install

<details open>
<summary><b>Claude Code</b></summary>

```bash
claude mcp add -s user spacedesign-inspiration -- npx -y github:SpaceZephyr/spacedesign-mcp
```

</details>

<details>
<summary><b>Cursor, Claude Desktop, VS Code and other clients</b></summary>

```json
{
  "mcpServers": {
    "spacedesign-inspiration": {
      "command": "npx",
      "args": ["-y", "github:SpaceZephyr/spacedesign-mcp"]
    }
  }
}
```

</details>

<details>
<summary><b>Codex</b></summary>

Add to `~/.codex/config.toml`:

```toml
[mcp_servers.spacedesign-inspiration]
command = "npx"
args = ["-y", "github:SpaceZephyr/spacedesign-mcp"]
```

</details>

Then ask in one sentence:

> Find three onboarding motion references in the SpaceDesign inspiration library and rebuild the best one for our signup flow.

### Tools

| Tool | What it does |
| --- | --- |
| `search_inspirations` | Search by keyword in English or Chinese, filter by category, page through results |
| `get_inspiration` | Read one case in full: overview, prompt (English and Chinese), highlights, vocabulary, techniques, use cases, pitfalls, practice, poster, video and original post |
| `list_inspiration_categories` | List the categories and how many cases each has |

### Data and configuration

The server reads the library from [awesome-design-for-agents](https://github.com/SpaceZephyr/awesome-design-for-agents) on GitHub and falls back to the jsDelivr mirror, so new cases show up without an update. Nothing is fetched until the first tool call.

| Variable | Use |
| --- | --- |
| `SPACEDESIGN_DATA_DIR` | Read from a local clone of awesome-design-for-agents instead, for offline use |
| `SPACEDESIGN_DATA_URL` | Read from another mirror of that repo |

### Development

```bash
npm install
npm test
npx @modelcontextprotocol/inspector node src/index.js
```

### Try it on Glama

[![SpaceDesign MCP server](https://glama.ai/mcp/servers/SpaceZephyr/spacedesign-mcp/badges/card.svg)](https://glama.ai/mcp/servers/SpaceZephyr/spacedesign-mcp)

On the [Glama listing](https://glama.ai/mcp/servers/SpaceZephyr/spacedesign-mcp) you can browse the server's tools, check its quality score and test it online with the [MCP Inspector](https://glama.ai/mcp/inspector) before installing anything.

## SpaceDesign app (full server)

The [SpaceDesign](https://spacedesign.art/) desktop app has a local MCP server built in. Your agent searches design references, reads full style systems and builds prototypes and PRDs in the style you pick, from one sentence. It runs locally over stdio; its source is not published.

![Connect SpaceDesign to your agent](assets/agent.png)

### Install

**1. Install the app.** macOS 14+ or Windows 10 / 11 (64-bit): [download from spacedesign.art](https://spacedesign.art/en/mcp/). No API key or account needed.

**2. Connect your agent.** Easiest: open **Agent** at the bottom left of the app and click **Connect** next to your agent. To add it by hand:

<details open>
<summary><b>Claude Code</b></summary>

macOS:

```bash
claude mcp add -s user spacedesign -- /Applications/SpaceDesign.app/Contents/MacOS/SpaceDesign --mcp
```

Windows (PowerShell):

```powershell
claude mcp add -s user spacedesign -- "$env:LOCALAPPDATA\Programs\SpaceDesign\SpaceDesign.exe" --mcp
```

</details>

<details>
<summary><b>Cursor</b></summary>

Add to `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "spacedesign": {
      "command": "/Applications/SpaceDesign.app/Contents/MacOS/SpaceDesign",
      "args": ["--mcp"]
    }
  }
}
```

On Windows, use `C:\\Users\\YourName\\AppData\\Local\\Programs\\SpaceDesign\\SpaceDesign.exe` as the command.

</details>

<details>
<summary><b>Codex</b></summary>

Add to `~/.codex/config.toml`:

```toml
[mcp_servers.spacedesign]
command = '/Applications/SpaceDesign.app/Contents/MacOS/SpaceDesign'
args = ["--mcp"]
```

On Windows, use `'C:\Users\YourName\AppData\Local\Programs\SpaceDesign\SpaceDesign.exe'` as the command.

</details>

<details>
<summary><b>Claude Desktop, VS Code, Gemini CLI and other clients</b></summary>

Use the same `mcpServers` JSON as Cursor. For Claude Desktop the file is `~/Library/Application Support/Claude/claude_desktop_config.json` on macOS or `%APPDATA%\Claude\claude_desktop_config.json` on Windows; restart Claude after saving. Any client can launch the server with:

```bash
/Applications/SpaceDesign.app/Contents/MacOS/SpaceDesign --mcp
```

</details>

**3. Start with one sentence.**

> Find a few scroll storytelling cases in the SpaceDesign inspiration library, then build our landing page in the A24 Indie Film Gallery style.

### Tools

| Tool | What it does |
| --- | --- |
| `list_inspirations` | Search the inspiration library by keyword or category |
| `get_inspiration_case` | Read a case: cover, motion video, source link and design breakdown |
| `get_inspiration` | Get a reference site's URL and what's worth learning from it |
| `list_styles` | List style systems, filtered by platform or keyword |
| `get_style` | Read a style's `DESIGN.md` and sample pages |
| `get_style_source` | Read the full HTML source of a style's sample pages |
| `create_prototype` | Build a prototype in a style, optionally mixing other styles |
| `add_page` | Add a page to an existing design in its style |
| `revise_prototype` | Revise a prototype in place, keeping the style |
| `list_prototypes` / `get_prototype` | List or open local prototypes |
| `create_doc` | Write a PRD from a prototype with a template |
| `list_docs` / `get_doc` | List or open docs and templates |
| `list_elements` / `get_element` | Browse and fetch motion, component, icon, palette and font code |

![The style library](assets/library.png)

### Free and Pro

Free: connect the MCP, search both libraries, read the first half of each `DESIGN.md` and inspiration breakdown, and try one design and one PRD.

A [Pro license key](https://spacedesign.art/en/mcp/) unlocks full style source, full breakdowns and unlimited designs on one device.

## Related

- [What is DESIGN.md](https://spacedesign.art/en/design-md/): the format, a blank template and how to load it in Claude Code, Cursor and Codex
- [awesome-design-for-agents](https://github.com/SpaceZephyr/awesome-design-for-agents): the inspiration library as Markdown and JSON, the data source of the open-source server

---

## 中文

这个仓库有两部分：

- **灵感库 MCP（开源，就在这个仓库）**：任何装了 Node.js 18+ 的电脑都能用。Agent 可以搜索 800 多个精选 UI 和动效案例，读取每个案例的完整设计解读和可直接用的提示词。不需要账号。Claude Code 一行接入：

  ```bash
  claude mcp add -s user spacedesign-inspiration -- npx -y github:SpaceZephyr/spacedesign-mcp
  ```

- **SpaceDesign 应用内置的完整 MCP**：在 macOS 和 Windows 上通过 stdio 在本机运行，除了灵感库，还能读取 202 套风格的 DESIGN.md 和完整源码，按你选的风格做原型、写 PRD。安装应用后，在左下角「Agent」里点你用的 Agent 旁边的「连接」即可。免费版可以搜索两个库、读取每份 DESIGN.md 和设计解读的前半部分，并试做一个设计和一份 PRD；Pro 激活码解锁完整风格源码。详细说明：[spacedesign.art/mcp](https://spacedesign.art/mcp/)

---

## License

The inspiration server code, documentation and configuration in this repository are released under the [MIT License](LICENSE). The design breakdowns it serves come from [awesome-design-for-agents](https://github.com/SpaceZephyr/awesome-design-for-agents) (MIT); the original animations, screenshots and designs remain the copyright of their creators, credited in every case. The SpaceDesign app is proprietary software and is not covered by this license, nor are the SpaceDesign name and logo.
