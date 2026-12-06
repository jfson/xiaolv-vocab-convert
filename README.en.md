# Xiaolv Vocab Convert (`xiaolv-vocab-convert`)

[![npm version](https://img.shields.io/npm/v/xiaolv-vocab-convert.svg)](https://www.npmjs.com/package/xiaolv-vocab-convert)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)
[![Node.js >= 20](https://img.shields.io/badge/node-%3E%3D20-brightgreen.svg)](https://nodejs.org/)

[中文文档](./README.md) · [Xiaolv Vocab Website](https://snaprefresh.cn/) · [iOS App Store](https://apps.apple.com/cn/app/id6773385774) · [PDF/Word/Excel Guide](https://snaprefresh.cn/guides/pdf-word-excel-to-vocabulary.html)

**`xiaolv-vocab-convert`** is the official open-source **CLI, Agent Skill, and zero-dependency MCP Server** for **[Xiaolv Vocab (小驴刷词)](https://snaprefresh.cn/)**.

It converts two-column **Excel (`.xlsx` / `.xls`)** wordlists and AI-extracted entries from **PDF, Word, and English study notes** into validated UTF-8 `English | Chinese` TXT vocabulary books — ready to import into Xiaolv Vocab for **21-day spaced review** and **AI voice listening** (words, full phrases, and complete sentences).

Built for **IELTS Speaking**, **Duolingo English Test (DET)**, **PTE Academic**, and **Kaoyan English (考研英语)** learners, as well as AI coding/desktop agents like **Antigravity, Claude Code, Codex, and Cursor**.

---

## Use with AI Agents (Antigravity, Claude Code, Codex, Cursor)

### 1. Install as an Agent Skill

```sh
npx skills add jfson/xiaolv-vocab-convert
```

Or install in Claude Code:

```text
/plugin marketplace add jfson/xiaolv-vocab-convert
/plugin install xiaolv-vocab-convert@xiaolv-vocab-marketplace
```

### 2. Connect as a Local stdio MCP Server

```json
{
  "mcpServers": {
    "xiaolv-vocab-convert": {
      "command": "npx",
      "args": ["--yes", "xiaolv-vocab-convert", "mcp"]
    }
  }
}
```

Exposed MCP tools:
- `get_vocab_instructions` — Get extraction and formatting guidelines for PDF, Word, Excel, and exam notes.
- `convert_vocab` — Convert `.xlsx`, `.xls`, `.txt`, or inline text into validated `English | Chinese` TXT (optional safe file output).
- `validate_vocab` — Validate `.xlsx`, `.xls`, `.txt`, or inline text and report exact 1-based line numbers on error.

### 3. Direct CLI Usage

```sh
# Install globally (Node.js >= 20)
npm install -g xiaolv-vocab-convert

# Convert two-column Excel to Xiaolv Vocab TXT
xiaolv-vocab-convert convert examples/sample-vocab.xlsx -o book.txt --json

# Validate a vocabulary book
xiaolv-vocab-convert validate book.txt --json

# Print Agent workflow instructions
xiaolv-vocab-convert instructions
```

---

## Exam Scenarios & Ready-to-Use Examples

- **IELTS Speaking Collocations**: [`examples/ielts-speaking-collocations.txt`](./examples/ielts-speaking-collocations.txt)
- **Duolingo English Test (DET) Spelling Mistakes**: [`examples/det-spelling-mistakes.txt`](./examples/det-spelling-mistakes.txt)
- **PTE Academic Reading Collocations**: [`examples/pte-reading-collocations.txt`](./examples/pte-reading-collocations.txt)
- **Kaoyan English Contextual Meanings**: [`examples/kaoyan-reading-vocab.txt`](./examples/kaoyan-reading-vocab.txt)
- **Two-Column Excel Sample**: [`examples/sample-vocab.xlsx`](./examples/sample-vocab.xlsx)

## Basic Format

- **TXT**: UTF-8 plain text, one entry per line, separated by a space or `|` (use `|` for phrases and full sentences). Output is standardized as `English | Chinese`.
- **Excel**: Two columns — Column A for English, Column B for Chinese meaning.

## Privacy & Safety

- Runs **100% locally** on your machine — never uploads files or calls external LLM APIs.
- Refuses partial writes on format errors and never overwrites existing files.
- Structured `--json` output and clear exit codes (`0` OK, `1` format error, `2` CLI/file error).

## Official Links

- **Xiaolv Vocab Official Website**: https://snaprefresh.cn/
- **iOS App Store**: https://apps.apple.com/cn/app/id6773385774
- **PDF / Word / Excel Guide**: https://snaprefresh.cn/guides/pdf-word-excel-to-vocabulary.html
- **AI Vocabulary & Import Guide**: https://snaprefresh.cn/guides/ai-vocabulary.html
- **IELTS / DET / PTE Sample Wordbooks**: https://snaprefresh.cn/guides/exam-vocabulary-wordbook.html
- **21-Day Plan & AI Audio Guide**: https://snaprefresh.cn/guides/21-day-vocabulary-plan-and-audio.html
- **npm Package**: https://www.npmjs.com/package/xiaolv-vocab-convert

## License

[MIT](./LICENSE) © Xiaolv Vocab (小驴刷词)
