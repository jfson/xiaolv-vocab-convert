import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const cli = new URL('../bin/cli.js', import.meta.url);
const runMcp = (messages) => {
  const input = messages.map(m => JSON.stringify(m)).join('\n') + '\n';
  const res = spawnSync(process.execPath, [cli.pathname, 'mcp'], { input, encoding: 'utf8' });
  assert.equal(res.status, 0, res.stderr);
  return res.stdout.trim().split('\n').filter(Boolean).map(line => JSON.parse(line));
};

test('MCP Server 支持 initialize、tools/list 与 tools/call 完整闭环', () => {
  const dir = mkdtempSync(join(tmpdir(), 'xiaolv-mcp-'));
  try {
    const outPath = join(dir, 'book.txt');
    const responses = runMcp([
      { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'test', version: '1.0' } } },
      { jsonrpc: '2.0', method: 'notifications/initialized' },
      { jsonrpc: '2.0', id: 2, method: 'tools/list' },
      { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'get_vocab_instructions', arguments: {} } },
      { jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'convert_vocab', arguments: { text: 'keep up with | 跟上\napple 苹果', output_path: outPath } } },
      { jsonrpc: '2.0', id: 5, method: 'tools/call', params: { name: 'validate_vocab', arguments: { input_path: outPath } } }
    ]);

    assert.equal(responses.length, 5);
    assert.equal(responses[0].result.serverInfo.name, 'xiaolv-vocab-convert');
    assert.deepEqual(responses[1].result.tools.map(t => t.name), ['get_vocab_instructions', 'convert_vocab', 'validate_vocab']);
    assert.match(responses[2].result.content[0].text, /小驴刷词/);

    const convertPayload = JSON.parse(responses[3].result.content[0].text);
    assert.equal(convertPayload.ok, true);
    assert.equal(convertPayload.count, 2);
    assert.equal(readFileSync(outPath, 'utf8'), 'keep up with | 跟上\napple | 苹果\n');

    const validatePayload = JSON.parse(responses[4].result.content[0].text);
    assert.equal(validatePayload.ok, true);
    assert.equal(validatePayload.count, 2);
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test('MCP Server 拒绝非法格式并返回行号错误', () => {
  const responses = runMcp([
    { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'validate_vocab', arguments: { text: 'apple | 苹果\n坏行' } } }
  ]);
  assert.equal(responses[0].result.isError, true);
  const payload = JSON.parse(responses[0].result.content[0].text);
  assert.equal(payload.ok, false);
  assert.equal(payload.errors[0].line, 2);
});
