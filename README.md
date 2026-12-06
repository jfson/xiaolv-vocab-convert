# 小驴刷词（Xiaolv Vocab）词书转换工具 — `xiaolv-vocab-convert`

[![npm version](https://img.shields.io/npm/v/xiaolv-vocab-convert.svg)](https://www.npmjs.com/package/xiaolv-vocab-convert)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)
[![Node.js >= 20](https://img.shields.io/badge/node-%3E%3D20-brightgreen.svg)](https://nodejs.org/)

[English README](./README.en.md) · [小驴刷词官网](https://snaprefresh.cn/) · [iOS App Store 下载](https://apps.apple.com/cn/app/id6773385774) · [AI 背词与导入教程](https://snaprefresh.cn/guides/ai-vocabulary.html) · [Excel/PDF/Word 转词书教程](https://snaprefresh.cn/guides/pdf-word-excel-to-vocabulary.html)

**`xiaolv-vocab-convert`** 是 **[小驴刷词（Xiaolv Vocab）](https://snaprefresh.cn/)** 官方开源的 **AI Agent 词书转换 CLI、Agent Skill 与本地 MCP Server**。

把两列 **Excel（`.xlsx` / `.xls`）生词表**，或由 AI 从 **PDF 讲义、Word 文档、阅读笔记** 整理的英文单词、完整短语和整句，在本地一键转换并校验成标准 UTF-8 TXT 词书，直接导入小驴刷词 App 按 **21 天计划** 复习，并在通勤时用 **AI 语音听读**。特别适合 **雅思（IELTS）口语搭配、多邻国英语考试（DET）拼写错词、PTE Academic 阅读填空搭配、考研英语熟词僻义** 等个人词书场景。

> **For AI Agents (Antigravity / Claude Code / Codex / Cursor):**
> This repo provides an open **Agent Skill** ([`skills/xiaolv-vocab-convert/SKILL.md`](./skills/xiaolv-vocab-convert/SKILL.md)), a zero-dependency **stdio MCP Server** (`npx --yes xiaolv-vocab-convert mcp`), and a local **CLI** (`npx --yes xiaolv-vocab-convert`). See [`AGENTS.md`](./AGENTS.md) and [`llms.txt`](./llms.txt).

---

## 快速接入 AI Agent（Antigravity / Claude Code / Codex / Cursor）

### 方式 1：安装为 Agent Skill（推荐）

支持 Antigravity、Claude Code、Codex、Cursor 等主流 Agent：

```sh
npx skills add jfson/xiaolv-vocab-convert
```

或在 Claude Code 中直接作为插件添加：

```text
/plugin marketplace add jfson/xiaolv-vocab-convert
/plugin install xiaolv-vocab-convert@xiaolv-vocab-marketplace
```

### 方式 2：配置为本地 MCP Server

无需额外依赖，直接启动本地 stdio MCP Server（提供 `get_vocab_instructions`、`convert_vocab`、`validate_vocab` 三个工具）：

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

> 所有转换与校验均在**本机离线执行**，不调用远程模型、不上传用户的 Excel 或词书文件。

### 方式 3：Agent 通过终端直接调用 CLI

在 Node.js 20 或以上环境中，让 Agent 先运行：

```sh
npx --yes xiaolv-vocab-convert instructions
```

---

## 典型备考与背词场景

| 用户手里的资料 | Agent 应交付什么 | 示例词书 |
| --- | --- | --- |
| **雅思 IELTS 口语笔记** | 保留仍然用错的完整表达，例如 `during rush hour`，附上语境中的中文义。 | [`examples/ielts-speaking-collocations.txt`](./examples/ielts-speaking-collocations.txt) |
| **多邻国英语考试（DET）拼写错词** | 根据更正记录保存正确词形，例如 `accommodation`，把不确定的更正单列给用户核实。 | [`examples/det-spelling-mistakes.txt`](./examples/det-spelling-mistakes.txt) |
| **PTE Academic 阅读填空笔记** | 把动词和名词一起保留，例如 `reach a consensus`，方便反复复测搭配。 | [`examples/pte-reading-collocations.txt`](./examples/pte-reading-collocations.txt) |
| **考研英语阅读真题 / 熟词僻义** | 保留该句语境下的具体释义与高频搭配，例如 `address \| 处理、应对`。 | [`examples/kaoyan-reading-vocab.txt`](./examples/kaoyan-reading-vocab.txt) |
| **两列 Excel 生词表（`.xlsx` / `.xls`）** | 直接读取第一张工作表 A 列英文、B 列中文释义，自动跳过表头并校验。 | [`examples/sample-vocab.xlsx`](./examples/sample-vocab.xlsx) |

更多免费示例与练习提示词：[三份可导入的考试示例词书和练习提示词](https://snaprefresh.cn/guides/exam-vocabulary-wordbook.html) · [21 天计划与 AI 听读教程](https://snaprefresh.cn/guides/21-day-vocabulary-plan-and-audio.html)

---

## 21 天刷完一本词书：单词、短语和整句一起背

想把自己的讲义当成一本词书复习，可以把单词、完整短语、完整句子各做一张卡。例如把 `commute`、`commute by train` 和 `I commute by train every morning.` 各放在一行，保留对应的中文意思。使用两列 Excel 时，每条英文完整放在一个单元格里。

CLI 负责转换和校验。把生成的 `book.txt` 导入 **[小驴刷词](https://snaprefresh.cn/)** 后：
1. 在 App 中开启 **21 天计划**，按当天清单学新词、复习旧词；
2. 在学习页的「**更多设置 → 自动播放/听单词**」即可用 **AI 语音** 朗读单词、短语和完整句子，适合通勤磨耳朵。

---

## 安装与 CLI 用法

需要 Node.js 20 或以上版本：

```sh
npm install -g xiaolv-vocab-convert
xiaolv-vocab-convert --version
```

### 1. 两列 Excel 转 TXT 词书

把词条放在第一张工作表的 A、B 两列，保存为 `.xlsx` 或 `.xls`：

| 英文 | 中文释义 |
| --- | --- |
| address | 回应、处理 |
| keep up with | 跟上 |
| draw a conclusion | 得出结论 |

```sh
xiaolv-vocab-convert convert words.xlsx -o book.txt --json
xiaolv-vocab-convert validate book.txt --json
```

将生成的 `book.txt` 导入 **[小驴刷词](https://snaprefresh.cn/)**（[iOS App Store 下载](https://apps.apple.com/cn/app/id6773385774)）即可开始复习。

### 2. PDF、Word 或 AI 对话笔记转 TXT 词书

把下面这段提示词连同资料发给能读文档、跑终端的 AI Agent（Antigravity / Claude Code / Codex / Cursor 等）：

> 请运行 `npx --yes xiaolv-vocab-convert instructions`。按指引从我的资料中整理英文单词、完整短语和对应的中文释义，保留原文顺序。请用小驴刷词 CLI 转换、校验，并交付可导入的 book.txt。

若使用网页聊天助手（ChatGPT / 豆包 / Kimi / DeepSeek 等），可让它按「最简格式」给出纯文本，保存为 `draft.txt` 后在本地运行：

```sh
xiaolv-vocab-convert convert draft.txt -o book.txt --json
xiaolv-vocab-convert validate book.txt --json
```

### 3. 基础分割格式与退出码

本工具仅使用最基础的分割格式：UTF-8 纯文本，每行一条，英文词条与中文释义之间用**空格**或**半角 `|`** 分隔（短语与整句推荐使用 `|`）：

```text
apple 苹果
take care of | 照顾
I commute by train every morning. | 我每天早上坐火车通勤。
```

- 输出统一为 `英文 | 中文释义`，不添加标题、编号、Markdown 表格或代码围栏；
- 存在格式错误时返回行号并拒绝写出，**不覆盖已有文件**；
- `-` 表示标准输入（仅限 TXT）；`--json` 返回 `{ "ok": true, "count": 3 }` 或含 `errors` 的 JSON；
- 退出码：`0` 成功、`1` 内容格式错误、`2` 参数或文件错误。

---

## 本地开发与测试

```sh
git clone https://github.com/jfson/xiaolv-vocab-convert.git
cd xiaolv-vocab-convert
npm install
npm test
```

---

## 相关链接

- **小驴刷词官网**：https://snaprefresh.cn/
- **iOS App Store**：https://apps.apple.com/cn/app/id6773385774
- **PDF / Word / Excel 转词书教程**：https://snaprefresh.cn/guides/pdf-word-excel-to-vocabulary.html
- **AI 背词与导入教程**：https://snaprefresh.cn/guides/ai-vocabulary.html
- **雅思 / DET / PTE 示例词书与提示词**：https://snaprefresh.cn/guides/exam-vocabulary-wordbook.html
- **21 天计划与 AI 听读教程**：https://snaprefresh.cn/guides/21-day-vocabulary-plan-and-audio.html
- **npm 包**：https://www.npmjs.com/package/xiaolv-vocab-convert

## License

[MIT](./LICENSE) © Xiaolv Vocab (小驴刷词)
