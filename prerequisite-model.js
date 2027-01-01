import {skills,topics} from './prerequisite-data.js?v=20261229-prereq1';
export const unsure='__unsure';
const skillMap=new Map(skills.map(s=>[s.id,s]));
export function findTopic(id){return topics.find(t=>t.id===id)||null;}
export function topicSkills(topic){return (topic?.skills||[]).map(id=>skillMap.get(id)).filter(Boolean);}
export function makeCheck(topic,variant=0){
 if(!topic||![0,1].includes(variant))throw Error('Choose a valid topic and check set.');
 const selected=topicSkills(topic),items=[];
 // Interleave skills, so students retrieve a method rather than repeating a pattern.
 for(let pass=0;pass<2;pass++)for(const s of selected){
  const idx=variant*2+pass,q=s.questions[idx];items.push({...q,id:s.id+'-'+idx,skill:s.id});
 }
 return items;
}
export function evaluate(topic,items,answers){
 const expected=topicSkills(topic),bySkill=new Map(expected.map(s=>[s.id,{skill:s,correct:0,unsure:0,incorrect:0,items:[]}]));
 for(const q of items){
  const selected=answers[q.id];
  if(selected!==unsure&&!q.options.includes(selected))throw Error('Choose an answer or “I’m not sure yet” for every question.');
  const r=bySkill.get(q.skill);if(!r)throw Error('Unknown skill.');
  const correct=selected===q.answer;
  if(correct)r.correct++;else if(selected===unsure)r.unsure++;else r.incorrect++;
  r.items.push({question:q,selected,correct});
 }
 if([...bySkill.values()].some(r=>r.items.length!==2))throw Error('Incomplete check.');
 return [...bySkill.values()].map(r=>({...r,status:r.correct===2?'went-well':r.correct===1?'review':'revisit'})).sort((a,b)=>a.correct-b.correct||b.unsure-a.unsure);
}
