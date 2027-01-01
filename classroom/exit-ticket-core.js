import {exitTickets} from './exit-ticket-catalog.js?v=20261228-exit1';
export const STAGES=[
 {id:'foundation',label:'Foundation',title:'1. Foundation',description:'Check the essential knowledge and fluency.'},
 {id:'application',label:'Application',title:'2. Application',description:'Apply what you know in a less familiar question.'},
 {id:'mastery',label:'Mastery',title:'3. Mastery',description:'Challenge your reasoning and connect ideas.'}
];
export function ticketTitle(lesson,stage){const s=STAGES.find(s=>s.id===stage);if(!s)throw Error('Invalid exit ticket stage');return 'Exit ticket: '+lesson.title+' — '+s.title;}
export function parseTicketTitle(title){
 const m=String(title||'').match(/^Exit ticket: (.+) — ([123])\. (Foundation|Application|Mastery)$/);
 if(!m)return null;const s=STAGES[Number(m[2])-1];return s.label===m[3]?{lesson:m[1],stage:s.id,index:Number(m[2])-1,label:s.label}:null;
}
export function sortStudentTickets(list){
 const ordered=[],groups=new Map();
 for(const a of list){const parsed=parseTicketTitle(a.title);if(!parsed){ordered.push(a);continue;}const key=(a.topic_id||'')+'|'+parsed.lesson;if(!groups.has(key)){const g=[];groups.set(key,g);ordered.push(g);}groups.get(key).push(a);}
 return ordered.flatMap(a=>Array.isArray(a)?a.slice().sort((a,b)=>parseTicketTitle(a.title).index-parseTicketTitle(b.title).index):[a]);
}
export function nextAssignedStage(list,current){
 const t=parseTicketTitle(current?.title);if(!t||t.index>=2)return null;
 return list.find(a=>{const p=parseTicketTitle(a.title);return p&&p.lesson===t.lesson&&p.index===t.index+1&&(!current.topic_id||!a.topic_id||a.topic_id===current.topic_id);})||null;
}
export function ticketsForYear(year){return exitTickets.filter(l=>l.year===Number(year));}
export function findTicket(id){return exitTickets.find(l=>l.id===id);}
export async function getTicketQuestions(lesson){
 if(!lesson||![11,12].includes(lesson.year))throw Error('Select a registered Advanced lesson.');
 const bank=lesson.year===11?(await import('./assessment-bank-y11-advanced.js?v=20261228-advanced-final1')).advanced11Bank:(await import('./assessment-bank-y12-advanced.js?v=20261228-advanced-final1')).advanced12Bank;
 const cache=new Map(bank.filter(q=>q.topic===lesson.topic&&q.lesson===lesson.group).map(q=>[q.key,q]));
 const used=new Set();
 return lesson.stages.map(s=>{const stage=STAGES.find(t=>t.id===s.stage),questions=s.keys.map(k=>{const q=cache.get(k);if(!q||used.has(k)||!q.options.some(o=>o.id===q.answer))throw Error('The exit ticket bank is incomplete. Install the latest Advanced bank.');used.add(k);return q;});if(questions.length!==3||!stage)throw Error('Invalid exit ticket.');return {...stage,questions};});
}
export function scoreTicket(questions,answers){return questions.reduce((n,q,i)=>n+(String(answers[i])===String(q.answer)?1:0),0);}
export function stageAdvice(score,stage){
 if(score===3)return stage==='mastery'?'All three correct. Excellent evidence of understanding on this ticket.':'All three correct. You’re ready to try the next stage.';
 if(score===2)return 'Two correct. Review the missed question, then try the next stage when you feel ready.';
 return 'Review the worked solutions and revisit the lesson. Retry when you feel ready.';
}
