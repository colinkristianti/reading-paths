// Applies the team review Sheet (「一字多音平台｜學習內容資料庫」) to the platform content.
// Input: content/sheet/字與讀音.json, 生詞.json, 例句.json — each { tab, header, rows } copied from the Sheet tabs of the same name.
// Output: content/team-content-catalog.json, dist/team-content-catalog.{json,mjs}, content/sentence-annotations.json.
// Then run: node build-sentence-annotations.mjs && node tests.mjs
// Usage: node apply-sheet.mjs   (fails if a Sheet row cannot be matched to a character, reading or sentence)
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const read = async file => JSON.parse(await fs.readFile(path.join(root, file), 'utf8'));
const tab = async name => {
  const { header, rows } = await read(`content/sheet/${name}.json`);
  return rows.map(row => Object.fromEntries(header.map((key, i) => [key, String(row[i] ?? '').trim()])));
};
const zyBase = zhuyin => String(zhuyin).replace(/（限讀）/, '').trim();
const isLevel = level => /^第[1-7]\*?級$/.test(level);

const catalog = await read('content/team-content-catalog.json');
const annotations = await read('content/sentence-annotations.json');
const [readingRows, wordRows, sentenceRows] = await Promise.all(['字與讀音', '生詞', '例句'].map(tab));
const byChar = new Map(catalog.characters.map(c => [c.char, c]));
const problems = [];
const counts = { readings: 0, meanings: 0, decisions: 0, words: 0, demoWords: 0, addedWords: 0, sentences: 0, newSentences: 0 };
const { CHARACTERS: DEMO } = await import('./dist/content.mjs');
const demoWords = new Set(DEMO.flatMap(c => c.readings.flatMap(r => r.words.map(w => `${c.char}|${w.text}`))));
catalog.demoWordOverrides = {};

// 字與讀音: one row per character reading, keyed by 字 + 讀音序.
for (const row of readingRows) {
  const reading = byChar.get(row['字'])?.readings.find(r => r.order === row['讀音序']);
  if (!reading) { problems.push(`字與讀音: ${row['字']} reading ${row['讀音序']} not in catalog`); continue; }
  if (zyBase(reading.zhuyin) !== zyBase(row['注音'])) problems.push(`字與讀音: ${row['字']} ${row['讀音序']} zhuyin ${row['注音']} ≠ catalog ${reading.zhuyin}`);
  if (row['拼音']) reading.pinyin = row['拼音'];
  if (row['英文意思']) { reading.meaning = row['英文意思']; counts.meanings++; }
  if (row['團隊決定']) { reading.teamDecision = row['團隊決定']; counts.decisions++; } else delete reading.teamDecision;
  counts.readings++;
}

// 生詞: one row per character + reading + word. Platform shows the actual (sandhi) pronunciation from TBCL 2026.
const patchWord = (word, row, first) => {
  word.zhuyin = row['注音'] || word.zhuyin;
  word.pinyin = row['拼音'] || word.pinyin;
  if (isLevel(row['2026 等級'])) word.level = row['2026 等級'];
  if (first && row['英文']) word.gloss = row['英文'];
  if (row['原調（有變調時）']) word.originalTone = row['原調（有變調時）']; else delete word.originalTone;
};
for (const row of wordRows) {
  if (row['對應讀音（注音）'] === '待確認') continue; // still waiting for the team to pick a reading
  const character = byChar.get(row['字']);
  const reading = character?.readings.find(r => zyBase(r.zhuyin) === row['對應讀音（注音）']);
  if (!reading) { problems.push(`生詞: ${row['字']} ${row['對應讀音（注音）']} ${row['詞語']} has no matching reading`); continue; }
  // Hand-written demo words (dist/content.mjs) are shown before catalog words; dist/catalog.mjs applies these overrides to them.
  if (demoWords.has(`${row['字']}|${row['詞語']}`)) {
    catalog.demoWordOverrides[`${row['字']}|${row['詞語']}`] = { pinyin: row['拼音'], zhuyin: row['注音'], ...(isLevel(row['2026 等級']) ? { level: row['2026 等級'] } : {}), ...(row['英文'] ? { gloss: row['英文'] } : {}) };
    counts.demoWords++;
  }
  const existing = reading.words.filter(w => w.text === row['詞語']);
  if (existing.length) { existing.forEach((w, i) => patchWord(w, row, i === 0)); counts.words++; continue; }
  if (demoWords.has(`${row['字']}|${row['詞語']}`)) continue;
  // A word that was left for manual checking and is now matched to this reading by its TBCL 2026 original tone.
  const index = catalog.unmatchedWords.findIndex(u => u.character === row['字'] && u.text === row['詞語']);
  if (index < 0) { problems.push(`生詞: ${row['字']} ${row['詞語']} is neither in the catalog nor in unmatchedWords`); continue; }
  const [source] = catalog.unmatchedWords.splice(index, 1);
  const { character: _c, targetZhuyin: _z, targetPinyin: _p, ...rest } = source;
  const word = { ...rest, readingMatchStatus: '已對應｜依 TBCL 2026 原調對應（實際念法有變調）', contentStatus: reading.teachingDecision || rest.contentStatus };
  patchWord(word, row, true);
  reading.words.push(word);
  // Remove any further duplicates of the same unmatched word (one per part of speech).
  for (let i = catalog.unmatchedWords.length - 1; i >= 0; i--) {
    const u = catalog.unmatchedWords[i];
    if (u.character === row['字'] && u.text === row['詞語']) {
      const { character: _c2, targetZhuyin: _z2, targetPinyin: _p2, ...more } = catalog.unmatchedWords.splice(i, 1)[0];
      const extra = { ...more, readingMatchStatus: word.readingMatchStatus, contentStatus: word.contentStatus };
      patchWord(extra, row, false);
      reading.words.push(extra);
    }
  }
  counts.addedWords++;
}

// 例句: one row per sentence line. The Chinese line is the key; pinyin and English come from the Sheet.
const byZh = new Map(annotations.map(a => [a.zh, a]));
for (const row of sentenceRows) {
  const label = row['說話者'];
  const zh = label ? `${label}：${row['中文']}` : row['中文'];
  let note = byZh.get(zh);
  if (!note) { note = { zh, pinyin: '', en: '', status: 'AI draft · needs review' }; annotations.push(note); byZh.set(zh, note); counts.newSentences++; }
  note.pinyin = (label ? `${label}: ` : '') + row['拼音'];
  note.en = row['英文'];
  if (row['狀態'] === '已確認') note.status = 'Team reviewed';
  counts.sentences++;
}

if (problems.length) { console.error(problems.join('\n')); process.exit(1); }

const all = catalog.characters.flatMap(c => c.readings.flatMap(r => r.words));
catalog.counts = { ...catalog.counts, matchedWords: all.length, allWordEntries: all.length + catalog.unmatchedWords.length, unmatchedWords: catalog.unmatchedWords.length };
catalog.source = { ...catalog.source, sheets: ['字與讀音', '生詞', '例句'], wordList: 'TBCL 華語文詞表 2026 修訂版 (CC BY 4.0)', generatedAt: new Date().toISOString() };

const json = JSON.stringify(catalog, null, 2);
await fs.writeFile(path.join(root, 'content/team-content-catalog.json'), json);
await fs.writeFile(path.join(root, 'dist/team-content-catalog.json'), json);
await fs.writeFile(path.join(root, 'dist/team-content-catalog.mjs'), `export const TEAM_CONTENT=${JSON.stringify(catalog)};\n`);
await fs.writeFile(path.join(root, 'content/sentence-annotations.json'), JSON.stringify(annotations, null, 1));
console.log(counts, catalog.counts);
