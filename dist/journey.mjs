// Guided learning journey: character → words → sentences, one small step at a time.
const LEVEL_RANK=['1','1*','2','2*','3','3*','4','4*','5','6','7'];
const rank=level=>{const i=LEVEL_RANK.indexOf(String(level??'').trim());return i<0?LEVEL_RANK.length:i;};
// Words a learner meets for one reading. Prefer words at or below the learner's vocabulary level
// (from the level check), easiest first; fall back to the easiest words that exist.
const hasAnnotatedExample=word=>(word.examples||[]).some(example=>example.lines?.length&&example.lines.every(line=>line.pinyin&&line.en));
export function practiceWords(reading,{wordLevel=null,limit=2}={}){
 const words=reading.words.filter(word=>word.text.length>1);
 if(!wordLevel)return words.slice(0,limit);
 const ceiling=rank(wordLevel);
 // Within the learner's level, prefer words that already have an annotated example sentence.
 const sorted=words.map((word,index)=>({word,index,r:rank(word.level),ex:hasAnnotatedExample(word)})).sort((a,b)=>(a.r>ceiling)-(b.r>ceiling)||b.ex-a.ex||a.r-b.r||a.index-b.index);
 return sorted.slice(0,limit).map(item=>item.word);
}
const reviewedSentences=reading=>(reading.sentences||[]).filter(sentence=>(sentence.status??sentence.source?.status)==='approved');
// Learners only see example sentences that already have pinyin and English (new 2026 examples wait for the 例句 Sheet).
const approvedExamples=word=>(word.examples||[]).filter(example=>example.status==='approved'&&example.lines?.length&&example.lines.every(line=>line.pinyin&&line.en));

const UNKNOWN='Meaning under review';
export const knownMeaning=text=>!!text&&text!==UNKNOWN;
// The closing review for a character: match words to their sounds, across all of its readings.
export const REVIEW_ID='review';
export function reviewPairs(character){return character.readings.flatMap(reading=>practiceWords(reading,{limit:2}).map(word=>[word.text,reading.id]));}

export function slidesFor(character,selectedReadingId=null,{wordLevel=null}={}){
 if(selectedReadingId===REVIEW_ID){const pairs=reviewPairs(character);return new Set(pairs.map(([,id])=>id)).size>1?[{id:`${character.id}:mixed-review`,kind:'sort',reading:character.readings[0],pairs}]:[];}
 const readings=selectedReadingId?character.readings.filter(reading=>reading.id===selectedReadingId):character.readings;
 // Meaning questions need English for this reading and at least one other reading to choose from.
 const meaningsKnown=reading=>knownMeaning(reading.meaning)&&character.readings.some(other=>other.id!==reading.id&&knownMeaning(other.meaning)&&other.meaning!==reading.meaning);
 // One chosen reading: guide up to four words. Whole-character tour: two words per reading keeps it short.
 const limit=selectedReadingId?4:2;
 const wordsFor=reading=>practiceWords(reading,{wordLevel,limit});
 const slides=selectedReadingId?[]:[{id:`${character.id}:intro`,kind:'intro',reading:character.readings[0]}];
 const canIdentifyAudio=readings.length>1&&readings.every(reading=>wordsFor(reading).length>0);
 for(const[readingIndex,reading]of readings.entries()){
  slides.push(
   {id:`${reading.id}:listen`,kind:'listen',readingIndex,reading},
   ...(meaningsKnown(reading)?[{id:`${reading.id}:meaning`,kind:'meaning',readingIndex,reading}]:[]),
   {id:`${reading.id}:speak`,kind:'speak',readingIndex,reading},
   {id:`${reading.id}:write`,kind:'write',readingIndex,reading}
  );
  const words=wordsFor(reading);
  if(canIdentifyAudio)slides.push({id:`${reading.id}:audio-check`,kind:'audio-choice',readingIndex,reading});
  if(words.length)slides.push({id:`${reading.id}:words-intro`,kind:'words-intro',readingIndex,reading,words});
  for(const[index,word]of words.entries()){
   const others=words.filter(item=>item!==word);
   slides.push({id:`${reading.id}:word:${index}:card`,kind:'word-card',readingIndex,reading,word,wordIndex:index,wordCount:words.length});
   for(const[exampleIndex,example]of approvedExamples(word).entries())
    slides.push({id:`${reading.id}:word:${index}:example:${exampleIndex}`,kind:'word-sentence',readingIndex,reading,word,example,exampleIndex,exampleCount:approvedExamples(word).length});
   // "What does this word mean?" needs the word's English and at least one other English option.
   const distractors=[...others.map(x=>x.gloss),...character.readings.filter(x=>x.id!==reading.id).map(x=>x.meaning)].filter(g=>knownMeaning(g)&&g!==word.gloss);
   if(knownMeaning(word.gloss)&&distractors.length)slides.push({id:`${reading.id}:word:${index}`,kind:'word',readingIndex,reading,word,others});
  }
  slides.push(...reviewedSentences(reading).map((sentence,index)=>({id:`${reading.id}:sentence:${index}`,kind:'sentence',readingIndex,reading,sentence})));
 }
 const pairs=readings.flatMap(reading=>wordsFor(reading).map(word=>[word.text,reading.id]));
 if(!selectedReadingId&&new Set(pairs.map(([,readingId])=>readingId)).size>1)slides.push({id:`${character.id}:mixed-review`,kind:'sort',reading:character.readings[0],pairs});
 return slides;
}
export function followingCharacter(characters,id,state,mode,isUnlocked){const index=characters.findIndex(character=>character.id===id);return characters.slice(index+1).find(character=>mode==='explore'||isUnlocked(state,character.level))||null;}
export function resumeIndex(character,resume,selectedReadingId=null,options={}){const slides=slidesFor(character,selectedReadingId,options);if(resume?.characterId!==character.id||resume?.readingId!==selectedReadingId)return 0;return Math.max(0,Math.min(Number.isInteger(resume.index)?resume.index:0,slides.length));}
