<p align="center"><img src="assets/logo.png" width="96" alt="SpaceDesign"></p>

<h1 align="center">SpaceDesign MCP</h1>

<p align="center">Give your coding agent taste: 202 UI styles (DESIGN.md + source) and 800+ design references for Claude Code, Cursor and Codex.</p>

<p align="center"><a href="https://spacedesign.art/en/mcp/">Website</a> · <a href="https://spacedesign.art/en/styles/">202 styles</a> · <a href="https://spacedesign.art/en/design-md/">What is DESIGN.md</a> · <a href="#中文">中文</a></p>

---

SpaceDesign MCP is a local MCP server built into the [SpaceDesign](https://spacedesign.art/) desktop app. Your agent searches design references, reads full style systems and builds prototypes and PRDs in the style you pick, from one sentence.

> This repository holds documentation and client configuration. The server ships inside the SpaceDesign app for macOS and Windows and runs locally over stdio. Its source is not published here.

![Connect SpaceDesign to your agent](assets/agent.png)

## Install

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

## Tools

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

## Free and Pro

Free: connect the MCP, search both libraries, read the first half of each `DESIGN.md` and inspiration breakdown, and try one design and one PRD.

A [Pro license key](https://spacedesign.art/en/mcp/) unlocks full style source, full breakdowns and unlimited designs on one device.

## Related

- [What is DESIGN.md](https://spacedesign.art/en/design-md/): the format, a blank template and how to load it in Claude Code, Cursor and Codex
- [awesome-design-for-agents](https://github.com/SpaceZephyr/awesome-design-for-agents): 778 design references with bilingual breakdowns, free and open source

<!-- glama:begin (add after the Glama listing exists)
## Try it on Glama

[![SpaceDesign MCP server](https://glama.ai/mcp/servers/SpaceZephyr/spacedesign-mcp/badges/card.svg)](https://glama.ai/mcp/servers/SpaceZephyr/spacedesign-mcp)

On the [Glama listing](https://glama.ai/mcp/servers/SpaceZephyr/spacedesign-mcp) you can browse the server's tools and check its quality score.
glama:end -->

---

## 中文

SpaceDesign MCP 内置在 [SpaceDesign](https://spacedesign.art/mcp/) 桌面应用里，通过 stdio 在本机运行。Agent 可以搜索 800 多个设计案例，读取 202 套风格的 DESIGN.md 和完整源码，再按你选的风格做原型、写 PRD。

安装应用后，在左下角「Agent」里点你用的 Agent 旁边的「连接」即可；手动配置见上面的命令。免费版可以搜索两个库、读取每份 DESIGN.md 和设计解读的前半部分，并试做一个设计和一份 PRD；Pro 激活码解锁完整风格源码。详细说明：[spacedesign.art/mcp](https://spacedesign.art/mcp/)

---

## License

The documentation and configuration in this repository are released under the [MIT License](LICENSE). The SpaceDesign app is proprietary software and is not covered by this license, nor are the SpaceDesign name and logo.
