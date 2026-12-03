// Guided learning journey: character → words → sentences, one small step at a time.
const LEVEL_RANK=['1','1*','2','2*','3','3*','4','4*','5','6','7'];
const rank=level=>{const i=LEVEL_RANK.indexOf(String(level??'').trim());return i<0?LEVEL_RANK.length:i;};
// Words a learner meets for one reading. Prefer words at or below the learner's vocabulary level
// (from the level check), easiest first; fall back to the easiest words that exist.
export function practiceWords(reading,{wordLevel=null,limit=2}={}){
 const words=reading.words.filter(word=>word.text.length>1);
 if(!wordLevel)return words.slice(0,limit);
 const ceiling=rank(wordLevel);
 const sorted=words.map((word,index)=>({word,index,r:rank(word.level)})).sort((a,b)=>(a.r>ceiling)-(b.r>ceiling)||a.r-b.r||a.index-b.index);
 return sorted.slice(0,limit).map(item=>item.word);
}
const reviewedSentences=reading=>(reading.sentences||[]).filter(sentence=>(sentence.status??sentence.source?.status)==='approved');
const approvedExamples=word=>(word.examples||[]).filter(example=>example.status==='approved'&&example.lines?.length);

export function slidesFor(character,selectedReadingId=null,{wordLevel=null}={}){
 const readings=selectedReadingId?character.readings.filter(reading=>reading.id===selectedReadingId):character.readings;
 // One chosen reading: guide up to four words. Whole-character tour: two words per reading keeps it short.
 const limit=selectedReadingId?4:2;
 const wordsFor=reading=>practiceWords(reading,{wordLevel,limit});
 const slides=selectedReadingId?[]:[{id:`${character.id}:intro`,kind:'intro',reading:character.readings[0]}];
 const canIdentifyAudio=readings.length>1&&readings.every(reading=>wordsFor(reading).length>0);
 for(const[readingIndex,reading]of readings.entries()){
  slides.push(
   {id:`${reading.id}:listen`,kind:'listen',readingIndex,reading},
   {id:`${reading.id}:meaning`,kind:'meaning',readingIndex,reading},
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
   slides.push({id:`${reading.id}:word:${index}`,kind:'word',readingIndex,reading,word,others});
  }
  slides.push(...reviewedSentences(reading).map((sentence,index)=>({id:`${reading.id}:sentence:${index}`,kind:'sentence',readingIndex,reading,sentence})));
 }
 const pairs=readings.flatMap(reading=>wordsFor(reading).map(word=>[word.text,reading.id]));
 if(!selectedReadingId&&new Set(pairs.map(([,readingId])=>readingId)).size>1)slides.push({id:`${character.id}:mixed-review`,kind:'sort',reading:character.readings[0],pairs});
 return slides;
}
export function followingCharacter(characters,id,state,mode,isUnlocked){const index=characters.findIndex(character=>character.id===id);return characters.slice(index+1).find(character=>mode==='explore'||isUnlocked(state,character.level))||null;}
export function resumeIndex(character,resume,selectedReadingId=null,options={}){const slides=slidesFor(character,selectedReadingId,options);if(resume?.characterId!==character.id||resume?.readingId!==selectedReadingId)return 0;return Math.max(0,Math.min(Number.isInteger(resume.index)?resume.index:0,slides.length));}
