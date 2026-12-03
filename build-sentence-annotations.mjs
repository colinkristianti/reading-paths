// Builds dist/sentence-annotations.mjs from content/sentence-annotations.json.
// Source rows: { zh, pinyin, en, status }. Zhuyin is derived from the pinyin here, so only pinyin needs editing.
// Usage: node build-sentence-annotations.mjs   (fails if any pinyin cannot be split into one syllable per character)
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const source = path.join(root, 'content/sentence-annotations.json');
const output = path.join(root, 'dist/sentence-annotations.mjs');

const INITIALS = { b: 'ㄅ', p: 'ㄆ', m: 'ㄇ', f: 'ㄈ', d: 'ㄉ', t: 'ㄊ', n: 'ㄋ', l: 'ㄌ', g: 'ㄍ', k: 'ㄎ', h: 'ㄏ', j: 'ㄐ', q: 'ㄑ', x: 'ㄒ', zh: 'ㄓ', ch: 'ㄔ', sh: 'ㄕ', r: 'ㄖ', z: 'ㄗ', c: 'ㄘ', s: 'ㄙ' };
const FINALS = { a: 'ㄚ', o: 'ㄛ', e: 'ㄜ', ai: 'ㄞ', ei: 'ㄟ', ao: 'ㄠ', ou: 'ㄡ', an: 'ㄢ', en: 'ㄣ', ang: 'ㄤ', eng: 'ㄥ', ong: 'ㄨㄥ', er: 'ㄦ', i: 'ㄧ', ia: 'ㄧㄚ', ie: 'ㄧㄝ', iao: 'ㄧㄠ', iu: 'ㄧㄡ', ian: 'ㄧㄢ', in: 'ㄧㄣ', iang: 'ㄧㄤ', ing: 'ㄧㄥ', iong: 'ㄩㄥ', u: 'ㄨ', ua: 'ㄨㄚ', uo: 'ㄨㄛ', uai: 'ㄨㄞ', ui: 'ㄨㄟ', uan: 'ㄨㄢ', un: 'ㄨㄣ', uang: 'ㄨㄤ', v: 'ㄩ', ve: 'ㄩㄝ', van: 'ㄩㄢ', vn: 'ㄩㄣ' };
const ZERO = { yi: 'ㄧ', ya: 'ㄧㄚ', ye: 'ㄧㄝ', yao: 'ㄧㄠ', you: 'ㄧㄡ', yan: 'ㄧㄢ', yin: 'ㄧㄣ', yang: 'ㄧㄤ', ying: 'ㄧㄥ', yong: 'ㄩㄥ', yu: 'ㄩ', yue: 'ㄩㄝ', yuan: 'ㄩㄢ', yun: 'ㄩㄣ', wu: 'ㄨ', wa: 'ㄨㄚ', wo: 'ㄨㄛ', wai: 'ㄨㄞ', wei: 'ㄨㄟ', wan: 'ㄨㄢ', wen: 'ㄨㄣ', wang: 'ㄨㄤ', weng: 'ㄨㄥ', a: 'ㄚ', o: 'ㄛ', e: 'ㄜ', ai: 'ㄞ', ei: 'ㄟ', ao: 'ㄠ', ou: 'ㄡ', an: 'ㄢ', en: 'ㄣ', ang: 'ㄤ', eng: 'ㄥ', er: 'ㄦ', r: 'ㄦ' };
const TONE_MARKS = { 'ā': ['a', 1], 'á': ['a', 2], 'ǎ': ['a', 3], 'à': ['a', 4], 'ē': ['e', 1], 'é': ['e', 2], 'ě': ['e', 3], 'è': ['e', 4], 'ī': ['i', 1], 'í': ['i', 2], 'ǐ': ['i', 3], 'ì': ['i', 4], 'ō': ['o', 1], 'ó': ['o', 2], 'ǒ': ['o', 3], 'ò': ['o', 4], 'ū': ['u', 1], 'ú': ['u', 2], 'ǔ': ['u', 3], 'ù': ['u', 4], 'ǖ': ['v', 1], 'ǘ': ['v', 2], 'ǚ': ['v', 3], 'ǜ': ['v', 4], 'ü': ['v', 0] };
const TONE_ZHUYIN = ['˙', '', 'ˊ', 'ˇ', 'ˋ'];

// Spelled syllable (toneless, ü as v) → zhuyin, or null when it is not a Mandarin syllable.
function syllableZhuyin(s) {
  if (ZERO[s]) return ZERO[s];
  const initial = ['zh', 'ch', 'sh'].find(x => s.startsWith(x)) || (INITIALS[s[0]] ? s[0] : null);
  if (!initial) return null;
  let final = s.slice(initial.length);
  if (!final) return null;
  if (final === 'i' && ['zh', 'ch', 'sh', 'r', 'z', 'c', 's'].includes(initial)) return INITIALS[initial];
  if (['j', 'q', 'x'].includes(initial) && final.startsWith('u')) final = 'v' + final.slice(1);
  return FINALS[final] ? INITIALS[initial] + FINALS[final] : null;
}

// Split one pinyin word (letters with tone marks) into syllables: each piece must be a real syllable
// and carry at most one tone mark. Returns the split with the fewest syllables, or null.
function splitWord(word) {
  const letters = [...word.toLowerCase()].map(ch => TONE_MARKS[ch] ? { ch: TONE_MARKS[ch][0], tone: TONE_MARKS[ch][1] } : { ch, tone: null });
  const best = new Array(letters.length + 1).fill(null);
  best[0] = [];
  for (let i = 0; i < letters.length; i++) {
    if (!best[i]) continue;
    for (let j = i + 1; j <= Math.min(letters.length, i + 6); j++) {
      const piece = letters.slice(i, j), tones = piece.filter(x => x.tone !== null && x.tone > 0);
      if (tones.length > 1) continue;
      const spelled = piece.map(x => x.ch).join('');
      const zhuyin = syllableZhuyin(spelled);
      if (!zhuyin) continue;
      const candidate = [...best[i], { spelled, zhuyin, tone: spelled === 'r' ? -1 : tones[0]?.tone || 0 }];
      if (!best[j] || candidate.length < best[j].length) best[j] = candidate;
    }
  }
  return best[letters.length];
}

export function toZhuyin(pinyin) {
  const syllables = [];
  for (const word of pinyin.match(/[A-Za-zÀ-ɏüÜ]+/g) || []) {
    const parts = splitWord(word.replaceAll("'", ''));
    if (!parts) throw Error(`Cannot split "${word}"`);
    syllables.push(...parts);
  }
  return syllables.map(x => x.tone === -1 ? 'ㄦ' : x.tone === 0 ? '˙' + x.zhuyin : x.zhuyin + TONE_ZHUYIN[x.tone]);
}

const hanCount = text => (text.match(/\p{Script=Han}/gu) || []).length - (text.match(/兒(?=[，。！？、」\s]|$)/gu) || []).length;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const rows = JSON.parse(await fs.readFile(source, 'utf8'));
  const notes = {}, problems = [];
  for (const row of rows) {
    let zhuyin = '';
    try {
      // Dialogue lines start with a speaker label (A: / B:) that is not part of the Chinese reading.
      const label = row.pinyin.match(/^\s*([A-Z])\s*:\s*/);
      const syllables = toZhuyin(label ? row.pinyin.slice(label[0].length) : row.pinyin);
      const expected = (row.zh.match(/\p{Script=Han}/gu) || []).length;
      // Erhua (兒 read as -r) shares a syllable with the character before it.
      const erhua = syllables.filter(x => x === 'ㄦ').length && row.pinyin.match(/[a-zàáǎāèéěēìíǐīòóǒōùúǔūǜǘǚǖ]r\b/gi)?.length || 0;
      if (syllables.length + erhua !== expected && syllables.length !== expected) problems.push(`${row.zh} → ${syllables.length} syllables for ${expected} characters`);
      zhuyin = (label ? `${label[1]}: ` : '') + syllables.join(' ');
    } catch (error) { problems.push(`${row.zh} → ${error.message}`); }
    notes[row.zh] = { pinyin: row.pinyin, zhuyin, en: row.en, status: row.status };
  }
  await fs.writeFile(output, `// Generated by build-sentence-annotations.mjs from content/sentence-annotations.json. Do not edit by hand.\nexport const SENTENCE_NOTES = ${JSON.stringify(notes)};\n`);
  console.log(`${rows.length} sentence annotations → ${path.relative(root, output)}`);
  if (problems.length) { console.error(`${problems.length} need checking:\n` + problems.join('\n')); process.exitCode = 1; }
}
