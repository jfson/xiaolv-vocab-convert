import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const cli = new URL('../bin/cli.js', import.meta.url);
const run = (args, input) => spawnSync(process.execPath, [cli.pathname, ...args], { input, encoding: 'utf8' });
test('AI 管道支持 BOM、CRLF、半角竖线和短语空格，保留顺序与重复项', () => {
  const result = run(['convert', '-'], '\ufeffapple 苹果\r\ntake care of | 照顾\r\nrun | v. 跑步\napple 苹果\n');
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, 'apple | 苹果\ntake care of | 照顾\nrun | v. 跑步\napple | 苹果\n');
});
test('错误提供原始行号，拒绝空文件、围栏、空释义、歧义列和非 UTF-8', () => {
  for (const input of ['', '```txt\napple | 苹果\n```', 'apple |', 'apple | 苹果 | 水果', Buffer.from([0xff])]) {
    const result = run(['validate', '-', '--json'], input);
    assert.notEqual(result.status, 0);
    assert.equal(JSON.parse(result.stdout).ok, false);
  }
  const result = run(['validate', '-', '--json'], '\napple | 苹果\n坏行');
  assert.equal(JSON.parse(result.stdout).errors[0].line, 3);
});
test('错误不写文件，不覆盖已有文件，正常文件可回读验证', () => {
  const dir = mkdtempSync(join(tmpdir(), 'xiaolv-'));
  try {
    const input = join(dir, 'draft.txt'), output = join(dir, 'book.txt');
    writeFileSync(input, 'apple |');
    assert.equal(run(['convert', input, '-o', output, '--json']).status, 1);
    assert.equal(existsSync(output), false);
    writeFileSync(input, 'apple 苹果');
    assert.equal(run(['convert', input, '-o', output, '--json']).status, 0);
    assert.equal(run(['validate', output, '--json']).status, 0);
    assert.equal(run(['convert', input, '-o', output, '--json']).status, 2);
    assert.equal(readFileSync(output, 'utf8'), 'apple | 苹果\n');
  } finally { rmSync(dir, { recursive: true }); }
});
test('拒绝直接传 PDF/Word 与未知参数，说明可供 AI 使用', () => {
  for (const args of [['convert', 'book.pdf'], ['convert', 'book.docx'], ['convert', '-', '--oops'], ['convert', '-', '--json']]) {
    assert.equal(run(args, 'apple 苹果').status, 2);
  }
  assert.match(run(['instructions']).stdout, /PDF、Word/);
});

test('全角竖线明确拒绝，帮助和 AI 指引仅公开半角竖线', () => {
  for (const command of ['convert', 'validate']) {
    const result = run([command, '-'], 'apple ｜ 苹果');
    assert.equal(result.status, 1);
    assert.match(result.stderr, /半角/);
  }
  for (const command of ['--help', 'instructions']) {
    assert.ok(!run([command]).stdout.includes('｜'));
  }
});

test('PDF 词汇中的括号释义支持空格分隔', () => {
  const result = run(['convert', '-'], 'dead (电池)没电了\nheadphone （头戴式）耳机');
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, 'dead | (电池)没电了\nheadphone | （头戴式）耳机\n');
});

test('Excel 读取第一张表，识别表头并保留整条短语、空行后的行号及重复项', async () => {
  const { utils, write } = await import('xlsx');
  const dir = mkdtempSync(join(tmpdir(), 'xiaolv-excel-'));
  try {
    for (const ext of ['xlsx', 'xls']) {
      const input = join(dir, '词表.' + ext), output = join(dir, ext + '.txt');
      const book = utils.book_new();
      const rows = [['英文', '中文释义'], ['keep up with', '跟上'], [], ['keep up with', '跟上']];
      const sheet = utils.aoa_to_sheet(rows);
      utils.book_append_sheet(book, sheet, '词表');
      utils.book_append_sheet(book, utils.aoa_to_sheet([['忽略']]), '说明');
      writeFileSync(input, write(book, { type: 'buffer', bookType: ext }));
      assert.equal(JSON.parse(run(['validate', input, '--json']).stdout).count, 2);
      const result = run(['convert', input, '-o', output]);
      assert.equal(result.status, 0, result.stderr);
      assert.equal(readFileSync(output, 'utf8'), 'keep up with | 跟上\nkeep up with | 跟上\n');
      utils.sheet_add_aoa(sheet, [['单列'], ['draw', '得出', '备注']], {origin: 'A6'});
      writeFileSync(input, write(book, { type: 'buffer', bookType: ext }));
      const failed = run(['convert', input, '-o', join(dir, 'bad.txt'), '--json']);
      assert.equal(failed.status, 1);
      assert.deepEqual(JSON.parse(failed.stdout).errors.map(e => e.line), [6, 7]);
      assert.ok(!existsSync(join(dir, 'bad.txt')));
    }
  } finally { rmSync(dir, { recursive: true }); }
});
