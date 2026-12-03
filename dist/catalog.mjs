import { CHARACTERS as DEMO_CHARACTERS } from './content.mjs';
import { TEAM_CONTENT } from './team-content-catalog.mjs';
import { SENTENCE_NOTES } from './sentence-annotations.mjs';

export const THEMES = [
  { id: 'about-me', label: 'About Me', description: 'Personal details and feelings' },
  { id: 'everyday-life', label: 'Everyday Life', description: 'Daily routines, learning, food and travel' },
  { id: 'people-work', label: 'People & Work', description: 'Relationships and occupations' },
  { id: 'community', label: 'Community', description: 'Public services and safety' },
  { id: 'nature-places', label: 'Nature & Places', description: 'Nature, time and place' },
  { id: 'culture-arts', label: 'Culture & Arts', description: 'Arts, history and culture' },
  { id: 'around-world', label: 'Around the World', description: 'International life and society' }
];

export const LEVEL_ORDER = ['第1級', '第1*級', '第2級', '第2*級', '第3級', '第3*級', '第4級', '第4*級', '第5級', '第6級', '第7級'];
export const levelLabel = level => String(level || '').replace(/^第/, 'TBCL ').replace(/級$/, '');
export const levelId = level => String(level || '').replace(/^第/, '').replace(/級$/, '');

const demoByChar = new Map(DEMO_CHARACTERS.map(character => [character.char, character]));
const numberLevel = level => levelId(level);
// Some source readings put the tone mark on the wrong vowel of "ou" (e.g. toú). Standard pinyin marks the o.
const OU_FIX = { 'ū': 'ō', 'ú': 'ó', 'ǔ': 'ǒ', 'ù': 'ò' };
const fixToneMark = pinyin => String(pinyin || '').replace(/o([ūúǔù])/g, (_, mark) => OU_FIX[mark] + 'u');
// TBCL example sentences: one field may hold several sentences or a short A/B dialogue.
// Each example keeps the official Chinese; pinyin, zhuyin and English come from sentence-annotations (draft, needs review).
// Source cells sometimes separate sentences with ";"; split on those too and drop empty fragments.
const splitLines = text => String(text || '').split(/[;；]/).flatMap(part => part.match(/[^。！？!?]+[。！？!?]*[」』]?/g) || []).map(line => line.trim()).filter(line => /\p{Script=Han}/u.test(line));
const isDialogueLine = line => /^[A-ZＡ-Ｚ甲乙][：:]/.test(line);
export const buildExamples = (sentence, target) => {
  const examples = [];
  for (const line of splitLines(sentence)) {
    const note = SENTENCE_NOTES[line] || {};
    const entry = { zh: line, pinyin: note.pinyin || '', zhuyin: note.zhuyin || '', en: note.en || '' };
    const last = examples[examples.length - 1];
    if (isDialogueLine(line) && last?.dialogue) last.lines.push(entry);
    else examples.push({ dialogue: isDialogueLine(line), lines: [entry] });
  }
  return examples.map((example, index) => ({
    ...example,
    id: `${target}:ex${index + 1}`,
    target,
    source: 'TBCL 基礎詞彙表',
    status: 'approved',
    annotationStatus: example.lines.every(line => line.pinyin && line.en) ? 'AI draft · needs review' : 'Annotation pending'
  }));
};
const makeWord = word => ({
  text: word.text,
  pinyin: word.pinyin || '',
  zhuyin: word.zhuyin || '',
  level: numberLevel(word.level),
  gloss: word.gloss || word.meaning || 'Meaning under review',
  source: { type: 'tbcl-wordlist', row: word.sourceRow || null },
  editorialStatus: word.contentStatus || 'Draft · team review',
  notes: word.notes || '',
  examples: buildExamples(word.sentence, word.text)
});

// Which readings the platform teaches: the team's decision in the review Sheet, else the system suggestion.
// Only 核心教學 readings are taught, and a character appears only when at least two of its readings are taught
// (with one reading left it is not a heteronym for the learner).
export const readingDecision = reading => reading.teamDecision || reading.systemSuggestion || '';
export const isTaught = reading => readingDecision(reading) === '核心教學';
const levelRank = level => { const i = LEVEL_ORDER.indexOf(`第${levelId(level)}級`); return i < 0 ? LEVEL_ORDER.length : i; };

export const ALL_CATALOG_CHARACTERS = TEAM_CONTENT.characters.map(item => {
  const demo = demoByChar.get(item.char);
  const readings = item.readings.map(sourceReading => {
    const demoReading = demo?.readings.find(reading => reading.pinyin === sourceReading.pinyin);
    const words = sourceReading.words.map(makeWord);
    // The review Sheet can correct hand-written demo words too (see apply-sheet.mjs).
    const mergedWords = (demoReading?.words || []).map(word => {
      const override = TEAM_CONTENT.demoWordOverrides?.[`${item.char}|${word.text}`];
      return override ? { ...word, ...override, ...(override.level ? { level: numberLevel(override.level) } : {}) } : word;
    });
    for (const word of words) {
      const existing = mergedWords.find(item => item.text === word.text);
      if (!existing) mergedWords.push(word);
      else if (!existing.examples?.length && word.examples.length) mergedWords[mergedWords.indexOf(existing)] = { ...existing, examples: word.examples };
    }
    return {
      ...(demoReading || {}),
      id: demoReading?.id || `${demo?.id || `candidate-${item.char.codePointAt(0).toString(16)}`}-r${sourceReading.order}`,
      pinyin: fixToneMark(sourceReading.pinyin) || demoReading?.pinyin || '',
      zhuyin: sourceReading.zhuyin || demoReading?.zhuyin || '',
      meaning: sourceReading.meaning || demoReading?.meaning || mergedWords.find(word => word.gloss && word.gloss !== 'Meaning under review')?.gloss || 'Meaning under review',
      words: mergedWords,
      sentences: demoReading?.sentences || [],
      note: mergedWords.length ? sourceReading.teamDecision || sourceReading.teachingDecision : 'No matched TBCL example yet. This reading remains available for team review.',
      editorialStatus: sourceReading.teamDecision || sourceReading.teachingDecision || sourceReading.dictionaryStatus || 'Draft · team review',
      officialExamples: sourceReading.officialExamples || '',
      dictionaryPage: sourceReading.dictionaryPage || '',
      wordMatchStatus: sourceReading.words.length ? 'matched' : 'pending',
      decision: readingDecision(sourceReading),
      // A reading's level is the level of its easiest TBCL word, so learners meet the easier sound first.
      level: mergedWords.length ? levelId(LEVEL_ORDER[Math.min(...mergedWords.map(word => levelRank(word.level)))] || '') : ''
    };
  });
  return {
    ...(demo || {}),
    id: demo?.id || `candidate-${item.char.codePointAt(0).toString(16)}`,
    char: item.char,
    level: numberLevel(item.level),
    title: demo?.title || `${item.char} · multiple readings`,
    hint: demo?.hint || 'Choose one reading to explore. More examples are being reviewed.',
    readings,
    themes: item.themes?.themes || [],
    themeStatus: item.themes?.status || '待補分類',
    themeNotes: item.themes?.notes || '',
    sourceCharacterId: item.id,
    dictionaryPage: item.dictionaryPage || ''
  };
});

export const CATALOG_CHARACTERS = ALL_CATALOG_CHARACTERS
  .map(character => ({ ...character, readings: character.readings.filter(reading => reading.decision === '核心教學').sort((a, b) => levelRank(a.level) - levelRank(b.level)) }))
  .filter(character => character.readings.length >= 2);

export const CANDIDATE_COUNTS = TEAM_CONTENT.counts;
