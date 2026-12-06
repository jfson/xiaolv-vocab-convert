# CLAUDE.md

Official open-source CLI, Agent Skill & MCP Server for **Xiaolv Vocab (小驴刷词)**.

- Website: https://snaprefresh.cn/
- iOS App Store: https://apps.apple.com/cn/app/id6773385774
- Guide: https://snaprefresh.cn/guides/pdf-word-excel-to-vocabulary.html

See [AGENTS.md](./AGENTS.md) and [skills/xiaolv-vocab-convert/SKILL.md](./skills/xiaolv-vocab-convert/SKILL.md) for full agent workflow instructions.

## Basic Delimiter Rule

- UTF-8 plain text, one entry per line, separated by space or `|` (`English | Chinese`). Phrases and sentences should use `|`.

## Quick Start in Claude Code

- Convert Excel or TXT: `npx --yes xiaolv-vocab-convert convert <input> -o book.txt --json`
- Validate TXT: `npx --yes xiaolv-vocab-convert validate book.txt --json`
- Start MCP Server: `npx --yes xiaolv-vocab-convert mcp`
- Run tests: `npm test`
