// Pure conflict resolution used by the classroom Daily Bloom adapter.
export const DAILY='vm.daily.nsw7.v1',PREVIEW='viorosa.y7.preview.v1';
const object=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
export function parseState(raw){try{return object(JSON.parse(raw||'{}'));}catch{return {};}}
export function validDay(key,d){
 return /^\d{4}-\d{2}-\d{2}$/.test(key)&&d?.date===key&&typeof d.finished==='boolean'&&
  Array.isArray(d.questions)&&d.questions.length===5&&new Set(d.questions.map(q=>q?.id)).size===5&&
  d.questions.every(q=>q&&['id','topic','skill','prompt','answer','solution'].every(k=>typeof q[k]==='string'))&&d.questions.every(q=>q.options===undefined||(Array.isArray(q.options)&&q.options.length>=2&&q.options.length<=8&&q.options.every(x=>typeof x==='string'&&x.length<=256)&&q.options.includes(q.answer)))&&
  Array.isArray(d.answers)&&d.answers.length<=5&&d.answers.every(a=>a&&typeof a.given==='string'&&typeof a.correct==='boolean')&&
  (!d.finished||d.answers.length===5);
}
function trueUnion(a,b){const r={...object(b),...object(a)};for(const [k,v] of Object.entries(object(b)))if(v===true)r[k]=true;return r;}
export function mergeClassroomState(key,confirmed,local){
 const a=object(confirmed),b=object(local),merged={...a,...b};
 if(key===DAILY||['vm.daily.nsw8.v1','vm.daily.vic7.v1','vm.daily.vic8.v1','vm.daily.on7.v1','vm.daily.on8.v1','vm.daily.bc7.v1','vm.daily.bc8.v1'].includes(key)){
  merged.days={};
  for(const [k,v] of Object.entries(object(a.days)))if(validDay(k,v))merged.days[k]=v;
  for(const [k,v] of Object.entries(object(b.days))){
   if(!validDay(k,v))continue;
   const prior=merged.days[k];
   if(!prior||(!prior.finished&&(v.finished||v.answers.length>prior.answers.length)))merged.days[k]=v;
  }
 }else if(key===PREVIEW||['viorosa.y8.daily-bloom.preview.v1','viorosa.vic7.daily-bloom.preview.v1','viorosa.vic8.daily-bloom.preview.v1','viorosa.on7.daily-bloom.preview.v1','viorosa.on8.daily-bloom.preview.v1','viorosa.bc7.daily-bloom.preview.v1','viorosa.bc8.daily-bloom.preview.v1'].includes(key)){
  merged.visits=trueUnion(a.visits,b.visits);
  merged.blooms=trueUnion(a.blooms,b.blooms);
  const dates=[a.daily,b.daily].filter(x=>typeof x==='string').sort();
  if(dates.length)merged.daily=dates.at(-1);
 }
 return merged;
}
// Structural comparison independent of JSON property ordering from PostgREST.
const canonical=v=>Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;
export const sameState=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));

// Preview flowers must agree with the actual challenge completion record.
export function previewFromDays(preview,daily){
 const result={...object(preview)},blooms={};
 for(const [date,record] of Object.entries(object(daily?.days)))if(validDay(date,record)&&record.finished)blooms[date]=true;
 result.blooms=blooms;
 const last=Object.keys(blooms).sort().at(-1);
 if(last)result.daily=last;else delete result.daily;
 return result;
}
