# CLAUDE.md

See [AGENTS.md](./AGENTS.md) and [skills/xiaolv-vocab-convert/SKILL.md](./skills/xiaolv-vocab-convert/SKILL.md) for full agent instructions, format rules, and exam vocabulary workflows for **Xiaolv Vocab (小驴刷词)**.

## Quick Start in Claude Code

- Convert Excel or TXT: `npx --yes xiaolv-vocab-convert convert <input> -o book.txt --json`
- Validate TXT: `npx --yes xiaolv-vocab-convert validate book.txt --json`
- Start MCP Server: `npx --yes xiaolv-vocab-convert mcp`
- Run tests: `npm test`
