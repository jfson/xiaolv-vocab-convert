# AGENTS.md — Xiaolv Vocab Convert (小驴刷词词书转换工具)

This repository contains `xiaolv-vocab-convert`, the official open-source CLI, Agent Skill, and MCP Server for **Xiaolv Vocab (小驴刷词)**.

- **Official Website (小驴刷词官网)**: https://snaprefresh.cn/
- **iOS App Store**: https://apps.apple.com/cn/app/id6773385774
- **PDF / Word / Excel Guide**: https://snaprefresh.cn/guides/pdf-word-excel-to-vocabulary.html
- **AI Vocabulary Guide**: https://snaprefresh.cn/guides/ai-vocabulary.html
- **IELTS / DET / PTE Sample Wordbooks**: https://snaprefresh.cn/guides/exam-vocabulary-wordbook.html
- **21-Day Plan & AI Audio Guide**: https://snaprefresh.cn/guides/21-day-vocabulary-plan-and-audio.html

## Purpose

Help AI Agents (Antigravity, Codex, Claude Code, Cursor, etc.) convert two-column English–Chinese Excel files (`.xlsx` / `.xls`) or entries extracted from PDF, Word, and study notes into UTF-8 TXT vocabulary books for mobile spaced review (21-day plan) and AI audio listening in Xiaolv Vocab.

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

## Basic Format Rules

- Encoding: UTF-8 plain text, one entry per line.
- Delimiter: separate English and Chinese meaning with a space or `|` (use `|` for phrases and full sentences, e.g. `keep up with | 跟上`).
- Output is standardized as `English | Chinese`.
- No Markdown headers, numbering, tables, or code fences.
- `convert` never overwrites an existing output file.
- Exit codes: `0` success, `1` format error, `2` argument/file error.

## Repo Layout

- `bin/cli.js` — CLI entry point (`instructions`, `convert`, `validate`, `mcp`)
- `bin/core.js` — shared converter, validator, and file I/O
- `bin/excel.js` — two-column `.xlsx`/`.xls` reader
- `bin/mcp.js` — zero-dependency stdio MCP server
- `skills/xiaolv-vocab-convert/SKILL.md` — Agent Skill definition
- `examples/` — sample IELTS, DET, PTE, Kaoyan TXT files and sample Excel file
- `test/` — Node.js built-in test runner suite (`npm test`)

## Development Checks

Run `npm test` (requires Node.js >= 20) before committing any change.
