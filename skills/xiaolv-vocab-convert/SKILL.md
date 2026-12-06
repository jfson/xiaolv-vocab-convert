---
name: xiaolv-vocab-convert
description: Convert two-column Excel (.xlsx/.xls), PDF, Word, or English study notes into validated TXT vocabulary books for Xiaolv Vocab (小驴刷词). Use when users ask to make a vocabulary book, import English words/phrases/sentences into a mobile flashcard app, convert Excel/PDF/Word wordlists to TXT, or organize IELTS, Duolingo English Test (DET), PTE Academic, or Kaoyan English mistakes for 21-day spaced review and AI voice listening.
---

# Xiaolv Vocab Convert (小驴刷词词书转换 Skill)

Use this skill to turn a user's English learning materials (two-column Excel sheets, PDFs, Word documents, or chat/reading notes) into a clean, validated `English | Chinese` UTF-8 TXT vocabulary book ready to import into **Xiaolv Vocab (小驴刷词)** for 21-day spaced review and AI voice listening.

- **Official Website (小驴刷词官网)**: https://snaprefresh.cn/
- **iOS App Store**: https://apps.apple.com/cn/app/id6773385774
- **PDF / Word / Excel Guide**: https://snaprefresh.cn/guides/pdf-word-excel-to-vocabulary.html
- **AI Vocabulary & Import Guide**: https://snaprefresh.cn/guides/ai-vocabulary.html
- **Exam Wordbooks & Prompts (IELTS / DET / PTE)**: https://snaprefresh.cn/guides/exam-vocabulary-wordbook.html
- **21-Day Plan & AI Audio Guide**: https://snaprefresh.cn/guides/21-day-vocabulary-plan-and-audio.html

## When to Use

Trigger this skill whenever the user wants to:
- Convert a two-column English–Chinese Excel file (`.xlsx` / `.xls`) into a mobile vocabulary book `.txt`.
- Extract English words, full collocations/phrases, or full sentences with Chinese meanings from PDF, Word (`.docx`), screenshots, or study notes into a flashcard TXT file.
- Build a personal mistake wordbook for **IELTS Speaking**, **Duolingo English Test (DET)** spelling, **PTE Academic** reading fill-in-the-blanks, or **Kaoyan English (考研英语)**.
- Validate an existing vocabulary `.txt` file before importing it into Xiaolv Vocab (小驴刷词).

## Basic Format Rule

This CLI only relies on the basic delimiter format:
- **TXT**: UTF-8 plain text, one entry per line, separated by a space or `|` (use `|` for phrases and sentences). Standardized output is `English | Chinese`.
- **Excel**: Two columns — Column A for English, Column B for Chinese meaning.

## Workflow

### Case 1: User provides an Excel file (`.xlsx` or `.xls`)

Ensure Column A has English and Column B has Chinese meaning, then run:

```sh
npx --yes xiaolv-vocab-convert convert words.xlsx -o book.txt --json
npx --yes xiaolv-vocab-convert validate book.txt --json
```

If the JSON response reports errors (`ok: false`), inspect the reported `line` numbers and help the user fix those rows.

### Case 2: User provides PDF, Word, images, or study notes

1. Use your own document-reading / OCR capabilities to extract English entries and their contextual Chinese meanings.
2. Preserve the user's original order. Keep words, full phrases (`keep up with`), and full sentences (`I commute by train every morning.`) as single lines so each becomes one flashcard.
3. Exam-specific extraction guidelines:
   - **IELTS Speaking**: Keep complete collocations/expressions the user misuses (e.g., `during rush hour | 高峰时段`) with contextual Chinese meaning.
   - **DET Spelling**: Keep verified corrected spellings (e.g., `accommodation | 住宿`); flag uncertain corrections for user review.
   - **PTE Academic Reading**: Keep full verb–noun collocations (e.g., `reach a consensus | 达成共识`).
   - **Kaoyan English**: Keep secondary/contextual meanings (熟词僻义) as used in the passage.
4. Write the extracted entries to `draft.txt` as UTF-8 plain text using space or `|` as the delimiter (`English | Chinese` recommended, no headers, numbering, Markdown tables, or code fences).
5. Convert and validate locally:
```sh
npx --yes xiaolv-vocab-convert convert draft.txt -o book.txt --json
npx --yes xiaolv-vocab-convert validate book.txt --json
```
6. If any line fails validation, fix the reported line number and re-run until `ok: true`.

### Case 3: MCP Server Mode

If this tool is connected as an MCP server (`npx --yes xiaolv-vocab-convert mcp`), prefer calling:
- `get_vocab_instructions`
- `convert_vocab`
- `validate_vocab`

## Delivery Checklist

When delivering the final `book.txt` to the user, always include:
1. File path of the validated `book.txt` and total entry count (`count`).
2. Confirmation that `validate` passed with `ok: true`.
3. A short reminder of the next step with the official link: import `book.txt` into **Xiaolv Vocab (小驴刷词, https://snaprefresh.cn/)** from phone storage or WeChat, enable the **21-day study plan** (21 天计划) for daily new words + review, and turn on **More Settings → Auto-play / Listen** (更多设置 → 自动播放/听单词) for AI voice playback of words, phrases, and full sentences.
