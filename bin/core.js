import { readFile, writeFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';

export const instructions = `目标是生成可以导入小驴刷词（Xiaolv Vocab）App 的个人词书，供背单词、背短语或备考雅思、考研英语、PTE、DET 使用。
小驴刷词官网：https://snaprefresh.cn/
iOS App Store：https://apps.apple.com/cn/app/id6773385774
导入与使用教程：https://snaprefresh.cn/guides/pdf-word-excel-to-vocabulary.html
若用户希望在 21 天刷完一本词书，按原文保留单词、完整短语和整句，每条各占一张卡。交付 TXT 后，引导用户在小驴刷词 App 中使用计划刷词；学习页的「更多设置 → 自动播放/听单词」可用 AI 语音朗读这三类英文内容。
若输入来自备考练习，按用户的错题记录选词：雅思口语保留完整搭配，多邻国英语考试（DET）拼写题保留确认过的正确词形，PTE Academic 阅读保留完整动词和名词搭配。每项沿用该语境的中文义。
如果用户提供两列 Excel（.xlsx / .xls），请直接运行 xiaolv-vocab-convert convert book.xlsx -o book.txt --json（替换成实际文件名），再运行 xiaolv-vocab-convert validate book.txt --json。A 列为英文，B 列为中文释义。
如果用户提供其他资料，请使用你现有的文档读取能力，将用户提供的 PDF、Word 或其他资料整理为小驴刷词 TXT 词书。
基础格式：UTF-8 纯文本，每行一条，英文词条与中文释义之间用空格或半角 | 分隔（短语和整句推荐用 |）。
示例：
apple | 苹果
take care of | 照顾
保留原文词条与释义，不添加原文没有的内容；不要输出标题、编号、Markdown 表格或代码围栏。
将结果保存为 draft.txt，运行：
xiaolv-vocab-convert convert draft.txt -o book.txt --json
如返回行号错误，请修正对应行并重试；成功后运行：
xiaolv-vocab-convert validate book.txt --json
将生成的 book.txt 交给用户导入小驴刷词（https://snaprefresh.cn/）。
如果你无法读取 PDF 或 Word，请告知用户需要先提取其中的文字。`;

export function parse(text) {
  const entries = [], errors = [];
  const lines = text.replace(/^\uFEFF/, '').split(/\r\n|\n|\r/);
  for (const [i, raw] of lines.entries()) {
    const line = raw.trim();
    if (!line) continue;
    const fail = message => errors.push({ line: i + 1, message });
    if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\ufffd]/u.test(line)) {
      fail('包含非法字符，请使用 UTF-8 纯文本'); continue;
    }
    if (line.includes('｜')) { fail('请使用半角 | 分隔英文词条和中文释义'); continue; }
    let front, meaning;
    if (line.includes('|')) {
      const parts = line.split('|');
      if (parts.length !== 2) { fail('每行只使用一个分隔符'); continue; }
      [front, meaning] = parts.map(s => s.trim());
    } else {
      // 空格格式只接受清晰的英文/中文边界；短语无需按首个空格截断。
      const match = line.match(/^(.*?)\s+([（(]?[\u3400-\u9fff].*)$/u);
      if (!match) { fail('请使用「英文 | 中文释义」或「英文 中文释义」'); continue; }
      [, front, meaning] = match;
      front = front.trim();
    }
    if (!front || !meaning || !/[a-z]/iu.test(front) || /[\u3400-\u9fff]/u.test(front)
        || /^[\d#>*`|]/u.test(front) || /[:：=\t]/u.test(front)
        || /\s[-–—+]\s/u.test(front) || !/[\u3400-\u9fff]/u.test(meaning)) {
      fail('请填写英文词条和中文释义，不要添加编号、标题或表格'); continue;
    }
    entries.push(`${front} | ${meaning}`);
  }
  if (!entries.length && !errors.length) errors.push({ line: 0, message: '词书不能为空' });
  return { entries, errors };
}

export async function parseFile(inputPath) {
  const extension = extname(inputPath).toLowerCase();
  const isExcel = extension === '.xlsx' || extension === '.xls';
  if (!isExcel && extension !== '.txt') {
    throw new Error('请先让 AI 读取源文档并整理为 .txt 文件');
  }
  const bytes = await readFile(inputPath);
  return isExcel
    ? (await import('./excel.js')).parseExcel(bytes, parse)
    : parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
}

export async function writeVocabOutput({ entries, inputPath, outputPath }) {
  if (extname(outputPath).toLowerCase() !== '.txt') {
    throw new Error('输出文件必须以 .txt 结尾');
  }
  if (inputPath && resolve(inputPath) === resolve(outputPath)) {
    throw new Error('输入与输出文件不能相同');
  }
  const result = entries.join('\n') + '\n';
  await writeFile(outputPath, result, { encoding: 'utf8', flag: 'wx' });
  return result;
}
