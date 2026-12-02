import { CHARACTERS as DEMO_CHARACTERS } from './content.mjs';
import { TEAM_CONTENT } from './team-content-catalog.mjs';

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
const makeWord = word => ({
  text: word.text,
  pinyin: word.pinyin || '',
  zhuyin: word.zhuyin || '',
  level: numberLevel(word.level),
  gloss: word.gloss || word.meaning || 'Meaning under review',
  source: { type: 'tbcl-wordlist', row: word.sourceRow || null },
  editorialStatus: word.contentStatus || 'Draft · team review',
  notes: word.notes || ''
});

export const CATALOG_CHARACTERS = TEAM_CONTENT.characters.map(item => {
  const demo = demoByChar.get(item.char);
  const readings = item.readings.map(sourceReading => {
    const demoReading = demo?.readings.find(reading => reading.pinyin === sourceReading.pinyin);
    const words = sourceReading.words.map(makeWord);
    const mergedWords = [...(demoReading?.words || [])];
    for (const word of words) if (!mergedWords.some(existing => existing.text === word.text)) mergedWords.push(word);
    return {
      ...(demoReading || {}),
      id: demoReading?.id || `${demo?.id || `candidate-${item.char.codePointAt(0).toString(16)}`}-r${sourceReading.order}`,
      pinyin: sourceReading.pinyin || demoReading?.pinyin || '',
      zhuyin: sourceReading.zhuyin || demoReading?.zhuyin || '',
      meaning: demoReading?.meaning || mergedWords.find(word => word.gloss && word.gloss !== 'Meaning under review')?.gloss || 'Meaning under review',
      words: mergedWords,
      sentences: demoReading?.sentences || [],
      note: mergedWords.length ? sourceReading.teachingDecision : 'No matched TBCL example yet. This reading remains available for team review.',
      editorialStatus: sourceReading.teachingDecision || sourceReading.dictionaryStatus || 'Draft · team review',
      officialExamples: sourceReading.officialExamples || '',
      dictionaryPage: sourceReading.dictionaryPage || '',
      wordMatchStatus: sourceReading.words.length ? 'matched' : 'pending'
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

export const CANDIDATE_COUNTS = TEAM_CONTENT.counts;
