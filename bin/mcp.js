import { createInterface } from 'node:readline';
import { instructions, parse, parseFile, writeVocabOutput } from './core.js';

const TOOLS = [
  {
    name: 'get_vocab_instructions',
    description:
      'Get the workflow and formatting rules for converting PDF, Word, Excel, or study notes into a Xiaolv Vocab (小驴刷词) TXT vocabulary book for IELTS, DET, PTE, or Kaoyan English.',
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false
    }
  },
  {
    name: 'convert_vocab',
    description:
      'Convert a two-column Excel (.xlsx/.xls) file, a .txt file, or inline English-Chinese text into validated Xiaolv Vocab (小驴刷词) TXT format (English | Chinese). Optionally saves to output_path without overwriting existing files.',
    inputSchema: {
      type: 'object',
      properties: {
        input_path: {
          type: 'string',
          description: 'Path to a local .xlsx, .xls, or .txt file. Provide either input_path or text.'
        },
        text: {
          type: 'string',
          description: 'Inline UTF-8 vocabulary lines (e.g. "keep up with | 跟上"). Provide either input_path or text.'
        },
        output_path: {
          type: 'string',
          description: 'Optional .txt file path to write the converted vocabulary book (fails if file already exists).'
        }
      },
      additionalProperties: false
    }
  },
  {
    name: 'validate_vocab',
    description:
      'Validate a .txt or Excel (.xlsx/.xls) vocabulary file or inline text for Xiaolv Vocab (小驴刷词) import. Returns entry count or 1-based line numbers for format errors.',
    inputSchema: {
      type: 'object',
      properties: {
        input_path: {
          type: 'string',
          description: 'Path to a local .xlsx, .xls, or .txt file. Provide either input_path or text.'
        },
        text: {
          type: 'string',
          description: 'Inline UTF-8 vocabulary lines to validate. Provide either input_path or text.'
        }
      },
      additionalProperties: false
    }
  }
];

function send(message) {
  process.stdout.write(JSON.stringify(message) + '\n');
}

function toolResult(payload, isError = false) {
  return {
    content: [{ type: 'text', text: typeof payload === 'string' ? payload : JSON.stringify(payload, null, 2) }],
    ...(isError ? { isError: true } : {})
  };
}

async function handleToolCall(name, args = {}) {
  try {
    if (name === 'get_vocab_instructions') {
      return toolResult(instructions);
    }
    if (name !== 'convert_vocab' && name !== 'validate_vocab') {
      return toolResult({ ok: false, error: `Unknown tool: ${name}` }, true);
    }
    const hasPath = typeof args.input_path === 'string' && args.input_path.length > 0;
    const hasText = typeof args.text === 'string';
    if (hasPath === hasText) {
      return toolResult({ ok: false, error: 'Provide exactly one of input_path or text' }, true);
    }
    const { entries, errors } = hasPath ? await parseFile(args.input_path) : parse(args.text);
    if (errors.length) {
      return toolResult({ ok: false, count: entries.length, errors }, true);
    }
    if (name === 'validate_vocab') {
      return toolResult({ ok: true, count: entries.length });
    }
    const content = entries.join('\n') + '\n';
    if (args.output_path) {
      await writeVocabOutput({ entries, inputPath: hasPath ? args.input_path : undefined, outputPath: args.output_path });
      return toolResult({
        ok: true,
        count: entries.length,
        output: args.output_path,
        website: 'https://snaprefresh.cn/',
        app_store: 'https://apps.apple.com/cn/app/id6773385774',
        guide: 'https://snaprefresh.cn/guides/pdf-word-excel-to-vocabulary.html',
        next_step: 'Import this TXT file into Xiaolv Vocab (小驴刷词, https://snaprefresh.cn/) to start a 21-day study plan and AI audio playback.'
      });
    }
    return toolResult({
      ok: true,
      count: entries.length,
      txt: content,
      website: 'https://snaprefresh.cn/',
      app_store: 'https://apps.apple.com/cn/app/id6773385774',
      guide: 'https://snaprefresh.cn/guides/pdf-word-excel-to-vocabulary.html',
      next_step: 'Save as book.txt and import into Xiaolv Vocab (小驴刷词, https://snaprefresh.cn/).'
    });
  } catch (error) {
    const message = error.code === 'EEXIST' ? '输出文件已存在，请另选文件名' : error.message;
    return toolResult({ ok: false, errors: [{ message }] }, true);
  }
}

export async function runMcpServer(version) {
  const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
  for await (const line of rl) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    let request;
    try {
      request = JSON.parse(trimmed);
    } catch {
      send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
      continue;
    }
    const { id, method, params } = request;
    if (id === undefined || id === null) {
      // JSON-RPC notification (e.g. notifications/initialized) — no response required.
      continue;
    }
    if (method === 'initialize') {
      send({
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: params?.protocolVersion || '2024-11-05',
          capabilities: { tools: {} },
          serverInfo: { name: 'xiaolv-vocab-convert', version }
        }
      });
    } else if (method === 'ping') {
      send({ jsonrpc: '2.0', id, result: {} });
    } else if (method === 'tools/list') {
      send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
    } else if (method === 'tools/call') {
      const result = await handleToolCall(params?.name, params?.arguments);
      send({ jsonrpc: '2.0', id, result });
    } else {
      send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
    }
  }
}
