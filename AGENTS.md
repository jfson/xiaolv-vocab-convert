# AGENTS.md — Xiaolv Vocab Convert (小驴刷词词书转换工具)

This repository contains `xiaolv-vocab-convert`, the official open-source CLI, Agent Skill, and MCP Server for **Xiaolv Vocab (小驴刷词)** (`https://snaprefresh.cn/`).

## Purpose

Help AI Agents (Antigravity, Codex, Claude Code, Cursor, etc.) convert two-column English–Chinese Excel files (`.xlsx` / `.xls`) or entries extracted from PDF, Word, and study notes into validated UTF-8 `English | Chinese` TXT vocabulary books for mobile spaced review (21-day plan) and AI audio listening in Xiaolv Vocab.

## Quick Commands for Agents

```sh
# Print full agent workflow instructions
npx --yes xiaolv-vocab-convert instructions

# Convert two-column Excel or draft TXT to validated book.txt
npx --yes xiaolv-vocab-convert convert words.xlsx -o book.txt --json

# Validate a TXT or Excel vocabulary book
npx --yes xiaolv-vocab-convert validate book.txt --json

# Run as a local stdio MCP server
npx --yes xiaolv-vocab-convert mcp
```

## Format Rules

- Encoding: UTF-8 plain text (no BOM required; BOM and CRLF are normalized).
- One entry per line: `English | Chinese` (half-width `|` only; full-width `｜` is rejected).
- Words, full phrases (`keep up with | 跟上`), and full sentences (`I commute by train every morning. | 我每天早上坐火车通勤。`) are all supported.
- No Markdown headers, numbering, tables, or code fences.
- `convert` never overwrites an existing output file and never writes partial output on error.
- Exit codes: `0` success, `1` format error (with 1-based line numbers), `2` argument/file error.

## Repo Layout

- `bin/cli.js` — CLI entry point (`instructions`, `convert`, `validate`, `mcp`)
- `bin/core.js` — shared parser, validator, and file I/O
- `bin/excel.js` — two-column `.xlsx`/`.xls` parser
- `bin/mcp.js` — zero-dependency stdio MCP server
- `skills/xiaolv-vocab-convert/SKILL.md` — Agent Skill definition
- `examples/` — sample IELTS, DET, PTE, Kaoyan TXT files and sample Excel file
- `test/` — Node.js built-in test runner suite (`npm test`)

## Development Checks

Run `npm test` (requires Node.js >= 20) before committing any change.
