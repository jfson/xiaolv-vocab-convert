import { read, utils } from 'xlsx';

const englishHeaders = new Set(['英文', '英语', '英文单词', '英文词条', '单词', '词条', '短语', 'english', 'word', 'phrase', 'term']);
const meaningHeaders = new Set(['中文', '中文释义', '中文意思', '中文翻译', '释义', '翻译', 'chinese', 'meaning', 'definition', 'translation']);

export function parseExcel(bytes, parseEntry) {
  const workbook = read(bytes, { type: 'buffer', sheets: 0 });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  if (!sheet) throw new Error('工作簿没有可读取的第一张工作表');
  const rows = new Map();
  for (const [address, cell] of Object.entries(sheet)) {
    if (address.startsWith('!') || (!cell.f && !String(cell.v ?? '').trim())) continue;
    const { r, c } = utils.decode_cell(address);
    if (!rows.has(r)) rows.set(r, new Map());
    rows.get(r).set(c, cell);
  }

  const entries = [], errors = [];
  let first = true;
  for (const row of [...rows.keys()].sort((a, b) => a - b)) {
    const cells = rows.get(row);
    const front = cells.get(0), back = cells.get(1);
    const english = String(front?.v ?? '').trim(), meaning = String(back?.v ?? '').trim();
    const isHeader = first && englishHeaders.has(english.toLowerCase()) && meaningHeaders.has(meaning.toLowerCase());
    first = false;
    let message;
    if ([...cells.keys()].some(column => column > 1)) message = '请只保留 A 列英文和 B 列中文释义';
    else if ([front, back].some(cell => cell?.f)) message = '请将公式粘贴为文本值';
    else if (isHeader) continue;
    else if (front?.t !== 's' || back?.t !== 's' || !english || !meaning) message = 'A、B 两列都需要填写文本';
    else if (/[\r\n|]/u.test(english + meaning)) message = '单元格只能包含一行文本，不能含有分隔符 |';
    else {
      const result = parseEntry(english + ' | ' + meaning);
      if (!result.errors.length) entries.push(result.entries[0]);
      else message = result.errors[0].message;
    }
    if (message) errors.push({ line: row + 1, message });
  }
  if (!entries.length && !errors.length) errors.push({ line: 0, message: '工作表中没有词条' });
  return { entries, errors };
}
