import {STAGES,findTicket} from './exit-ticket-core.js?v=20261228-exit1';
import {followupQuestionsByLesson} from './followup-question-catalog.js?v=20261229-revision1';
export const PREFIX='vm-followup-v1|';
export const PATHS=[{id:'support',label:'Revisit essentials',offset:-1,instruction:'Read the key ideas and worked examples first, then try the three questions.'},{id:'consolidate',label:'Consolidate',offset:0,instruction:'Try the questions independently. Use the notes to check any steps you are unsure about.'},{id:'extend',label:'Stretch',offset:1,instruction:'Try the questions without the notes first. Explain why each answer is correct before checking the solutions.'}];
export function defaultPath(score){return Number.isInteger(score)&&score>=0&&score<=3?(score<=1?'support':score===2?'consolidate':'extend'):'none';}
export function targetStage(source,path){const i=STAGES.findIndex(x=>x.id===source),p=PATHS.find(x=>x.id===path);if(i<0||!p)throw Error('Invalid revision pathway');return STAGES[Math.max(0,Math.min(2,i+p.offset))];}
export function makeFollowupId(lesson,source,path,round){targetStage(source,path);if(!/^[a-f0-9]{16}$/.test(round)||!findTicket(lesson.id))throw Error('Invalid revision task');const id=PREFIX+[source,path,round,lesson.id].join('|');if(id.length>200)throw Error('Revision identifier too long');return id;}
export function parseFollowupId(id){const m=String(id||'').match(/^vm-followup-v1\|(foundation|application|mastery)\|(support|consolidate|extend)\|([a-f0-9]{16})\|(.+)$/);if(!m)return null;const lesson=findTicket(m[4]);if(!lesson)return null;return {lesson,source:m[1],path:m[2],round:m[3],stage:targetStage(m[1],m[2])};}
export function followupTitle(lesson,stage){return 'Revision practice: '+lesson.title+' ('+stage.label+')';}
export function followupLabel(id){const p=parseFollowupId(id);return p?followupTitle(p.lesson,p.stage):null;}
const cache=new Map();
export async function getFollowupQuestions(lesson,stage){
 const id=typeof stage==='string'?stage:stage.id,keys=followupQuestionsByLesson[lesson.id]?.[id];
 if(!keys||keys.length!==3||new Set(keys).size!==3)throw Error('Revision bank unavailable.');
 if(!cache.has(lesson.year)){const bank=lesson.year===11?(await import('./assessment-bank-y11-advanced.js?v=20261228-advanced-final1')).advanced11Bank:(await import('./assessment-bank-y12-advanced.js?v=20261228-advanced-final1')).advanced12Bank;cache.set(lesson.year,new Map(bank.map(q=>[q.key,q])));}
 return keys.map(key=>{const q=cache.get(lesson.year).get(key);if(!q||q.topic!==lesson.topic||q.lesson!==lesson.group||!q.options?.some(o=>o.id===q.answer)||!q.solution)throw Error('Revision bank incomplete.');return q;});
}
