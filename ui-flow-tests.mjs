// Controller integration with a small DOM stub; this does not replace phone/browser visual QA.
import assert from 'node:assert/strict';
import{QUESTION_BANK as B}from'./dist/question-bank.mjs';
import{CHARACTERS}from'./dist/content.mjs';
import{slidesFor}from'./dist/journey.mjs';
import{CATALOG_CHARACTERS as C}from'./dist/catalog.mjs';
const names=['document','window','location','localStorage','addEventListener','scrollTo','fetch','setTimeout'];
const original=Object.fromEntries(names.map(k=>[k,globalThis[k]]));
try{
 const els=new Map(),listeners={};let saved=null,hash='#/';
 const el=id=>{if(!els.has(id))els.set(id,{innerHTML:'',dataset:{},value:'1',width:1,height:1,focus(){},click(){},addEventListener(){},getContext(){return{lineWidth:0,lineCap:'',strokeStyle:'',beginPath(){},moveTo(){},lineTo(){},stroke(){}};},getBoundingClientRect(){return{left:0,top:0,width:1,height:1};},setPointerCapture(){},classList:{add(){},remove(){}}});return els.get(id);};
 globalThis.document={documentElement:{dataset:{}},body:{dataset:{}},querySelector:el,querySelectorAll:()=>[],addEventListener:(n,f)=>listeners['doc:'+n]=f};
 globalThis.window=globalThis;globalThis.scrollTo=()=>{};globalThis.addEventListener=(n,f)=>listeners[n]=f;
 globalThis.location={get hash(){return hash;},set hash(v){hash=v.startsWith('#')?v:'#'+v;}};
 globalThis.localStorage={getItem:()=>null,setItem:(_,v)=>saved=JSON.parse(v)};
 globalThis.setTimeout=()=>0; // auto-advance is driven by explicit clicks below
 globalThis.fetch=async()=>({ok:true,json:async()=>({entries:{}})});
 await import('./dist/app.mjs');
 const view=()=>el('#app').innerHTML;
 const navigate=path=>{location.hash='#/'+path;listeners.hashchange();};
 const click=async data=>{const before=hash;await listeners['doc:click']({target:{closest:()=>({dataset:data})}});if(before!==hash)listeners.hashchange();};
 el('#welcome-name').value='CK';listeners['doc:submit']({target:{id:'welcome-form'},preventDefault(){}});listeners.hashchange();
 assert(view().includes('Take my level check'));
 await click({action:'begin-diagnostic'});assert(view().includes('1 / 20'));
 for(const q of B.startingCheck){if(q.listening)await click({action:'preview-listening'});await click({answer:q.correct[0]});assert(view().includes('Moving to the next question'));await click({action:'next-question'});}
 assert(view().includes('Your suggested starting points'));assert.equal((view().match(/TBCL 2</g)||[]).length,2,'both suggestions use the scored answers, even when listening items were previewed');assert.equal(saved.startingChecks.length,1);assert.equal(saved.attempts.length,0);
 el('#result-start').value='1*';await click({action:'accept-start'});assert(view().includes('A path made for you'));assert(view().includes('topic-icon'));for(const t of ['about-me','everyday-life','people-work','community','nature-places','culture-arts','around-world']){await click({topic:t});assert(hash==='#/topic/'+t,'topic opens: '+t);assert(view().includes('Characters are grouped from easiest to hardest')&&view().includes('data-character='),'topic page lists characters by level: '+t);assert(!view().includes('#/topic/'+t+'/'),'no separate level step: '+t);navigate('path');}
 navigate('profile');assert(view().includes('Retake level check'));assert.equal(saved.start,'1*');
 navigate('team');assert(view().includes('64 source character sets'));
 const group=B.fullBank.find(g=>g.character==='好');await click({teamGroup:group.id});
 for(const q of group.questions){
  if(q.listening)await click({action:'preview-listening'});
  if(q.kind==='matching'){for(const p of q.pairs)await listeners['doc:change']({target:{id:'',dataset:{match:p.id},value:p.answer}});await click({action:'check-matching'});}
  else await click({answer:q.correct[0]});
  await click({action:'next-question'});
 }
 assert(view().includes('Worksheet preview complete'));assert.equal(saved.teamAttempts.length,5);assert.equal(saved.teamHistory.length,1);assert.equal(saved.attempts.length,0);assert.equal(saved.quizHistory.length,0);assert.equal(saved.stagePasses.length,0);
 navigate('progress');assert(view().includes('0 practice answers'));assert(view().includes('5 responses'));
 navigate('lesson/le');assert(view().includes('Which sound would you like to learn first?'));assert(view().includes('lè'));assert(view().includes('yuè'));assert(!view().includes('Notice the sound of 好'));assert(slidesFor(CHARACTERS.find(c=>c.id==='le')).some(s=>s.kind==='sort'));
 // After every sound: match words to sounds across the character, then a five-question character check.
 const leC=C.find(c=>c.char==='樂');await click({action:'start-review',id:leC.id});assert(view().includes('Match each word to the sound'),'review opens with the matching task');
 for(const[word,readingId]of slidesFor(leC,'review')[0].pairs){await click({matchWord:word});await click({matchReading:readingId});}
 await click({action:'next-card'});assert(view().includes('You matched every'),'review end screen');assert(view().includes('5-question check'));
 await click({action:'lesson-quiz',id:leC.id});assert(view().includes('1 / 5'),'five-question character check starts');
 console.log('Controller flow passed: nickname → how-to → full 20-item check → suggested start → retake entry → five mixed-format draft items → reading picker → separate history and unchanged learning metrics.');
}finally{for(const[k,v]of Object.entries(original)){if(v===undefined)delete globalThis[k];else globalThis[k]=v;}}
