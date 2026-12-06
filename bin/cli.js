#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { instructions, parse } from './core.js';

const { version } = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const help = `xiaolv-vocab-convert ${version}
小驴刷词（Xiaolv Vocab）词书转换工具：把两列 Excel 或 AI 整理的 TXT 转成背单词、背短语用的个人词书。
官网：https://snaprefresh.cn/
iOS App Store：https://apps.apple.com/cn/app/id6773385774

用法：
  xiaolv-vocab-convert instructions
  xiaolv-vocab-convert convert <draft.txt|book.xlsx|book.xls|-> [-o book.txt] [--json]
  xiaolv-vocab-convert validate <book.txt|book.xlsx|book.xls|-> [--json]
  xiaolv-vocab-convert mcp

基础分割规则：
  TXT：UTF-8 纯文本，每行一条，用空格或半角 | 分隔英文和中文释义（短语推荐用 |，如 take care of | 照顾）。
  Excel：A 列英文、B 列中文释义。
  convert 统一输出为「英文 | 中文」，不覆盖已有文件。
mcp：启动本地 stdio MCP Server，供 Antigravity、Claude、Codex、Cursor 等 AI Agent 直接调用。
PDF / Word 由你的 AI 读取；本工具在本地处理 Excel 和 TXT，不调用模型或上传文件。
退出码：0 成功，1 格式错误，2 参数或文件错误。`;

let json = process.argv.includes('--json');
try {
  const args = process.argv.slice(2);
  const command = args.shift();
  if (!command || command === '--help' || command === '-h') {
    console.log(help);
  } else if (command === '--version') {
    console.log(version);
  } else if (command === 'instructions') {
    if (args.length) throw new Error('instructions 不接受其他参数');
    console.log(instructions);
  } else if (command === 'mcp') {
    if (args.length) throw new Error('mcp 不接受其他参数');
    const { runMcpServer } = await import('./mcp.js');
    await runMcpServer(version);
  } else {
    if (!['convert', 'validate'].includes(command)) throw new Error('未知命令，请运行 --help');
    let input, output;
    for (let i = 0; i < args.length; i++) {
      const arg = args[i];
      if (arg === '--json') continue;
      if (arg === '-o' || arg === '--output') {
        if (output !== undefined || !args[i + 1] || args[i + 1].startsWith('-')) throw new Error('请指定一个输出文件');
        output = args[++i];
      } else if ((arg.startsWith('-') && arg !== '-') || input !== undefined) {
        throw new Error('参数错误，请运行 --help');
      } else input = arg;
    }
    if (!input) throw new Error('请指定 TXT 文件或 -（标准输入）');
    if (command === 'validate' && output) throw new Error('validate 不接受输出文件');
    if (json && command === 'convert' && !output) throw new Error('convert --json 需要 -o 输出文件');
    const extension = extname(input).toLowerCase();
    const isExcel = extension === '.xlsx' || extension === '.xls';
    if (input !== '-' && !isExcel && extension !== '.txt') throw new Error('请先让 AI 读取源文档并整理为 .txt 文件');
    if (output && extname(output).toLowerCase() !== '.txt') throw new Error('输出文件必须以 .txt 结尾');
    if (output && input !== '-' && resolve(input) === resolve(output)) throw new Error('输入与输出文件不能相同');
    let bytes;
    if (input === '-') {
      const chunks = [];
      for await (const chunk of process.stdin) chunks.push(chunk);
      bytes = Buffer.concat(chunks);
    } else bytes = await readFile(input);
    const { entries, errors } = isExcel
      ? (await import('./excel.js')).parseExcel(bytes, parse)
      : parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    if (errors.length) {
      const report = { ok: false, count: entries.length, errors };
      (json ? console.log : console.error)(json ? JSON.stringify(report) : errors.map(e => `第 ${e.line} 行：${e.message}`).join('\n'));
      process.exitCode = 1;
    } else {
      if (command === 'convert') {
        const result = entries.join('\n') + '\n';
        if (output) await writeFile(output, result, { encoding: 'utf8', flag: 'wx' });
        else process.stdout.write(result);
      }
      const report = { ok: true, count: entries.length, ...(output ? { output } : {}) };
      if (json) console.log(JSON.stringify(report));
      else if (command === 'validate' || output) console.error(`校验通过：${entries.length} 个词条${output ? `，已保存 ${output}` : ''}`);
    }
  }
} catch (error) {
  const message = error.code === 'EEXIST' ? '输出文件已存在，请另选文件名' : error.message;
  if (json) console.log(JSON.stringify({ ok: false, errors: [{ message }] }));
  else console.error(message);
  process.exitCode = 2;
}
