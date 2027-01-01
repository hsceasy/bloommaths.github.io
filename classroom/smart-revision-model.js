import {catalog} from './curriculum-catalog.js?v=20261228-advanced-final1';
import {topicsForClass,gradeValue,advancedYear} from './course-scope.js?v=20261228-advanced-final1';
import {STAGES,parseTicketTitle,findTicket} from './exit-ticket-core.js?v=20261228-exit1';
import {buildStudentHeatmap,studentCell,learningLinks} from './student-heatmap-model.js?v=20261228-studentheat1';

export function localDay(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function dateValue(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return null;const [y,m,d]=s.split('-').map(Number),date=new Date(y,m-1,d,12);return localDay(date)===s?date:null;}
export function addDays(s,n){const d=dateValue(s);if(!d)return null;d.setDate(d.getDate()+n);return localDay(d);}
export function datesBetween(from,to,weekdays){const dates=[];for(let d=from;d<to&&dates.length<91&&d;d=addDays(d,1)){if(weekdays.includes(dateValue(d).getDay()))dates.push(d);}return dates;}
const scoped=(row,m)=>row&&(row.student_id==null||String(row.student_id)===String(m.id))&&(row.class_id==null||String(row.class_id)===String(m.class_id));
const validCount=v=>v!=null&&v!==''&&typeof v!=='boolean'&&Number.isInteger(Number(v))&&Number(v)>=0?Number(v):null;
const validScore=v=>v!=null&&v!==''&&typeof v!=='boolean'&&Number.isFinite(Number(v))&&Number(v)>=0&&Number(v)<=100?Number(v):null;
function url(file,m){const u=new URL('../'+file,'https://example.invalid/classroom/student.html');u.searchParams.set('classroom',m.id);return '..'+u.pathname+u.search+u.hash;}
function topicKey(t){return t.assessmentTopic||t.file.replace(/_hub\.html$|\.html$/,'');}
function singleTopicEvidence(member,payload,topics){
 const output=new Map();
 if(!Array.isArray(payload?.assessments)||!Array.isArray(payload?.history))return output;
 const known=new Set(topics.map(t=>t.id)),byId=new Map(),countById=new Map();
 for(const a of payload.assessments)if(scoped(a,member)&&typeof a.assessment_id==='string'&&a.assessment_id&&a.is_published!==false){
  countById.set(a.assessment_id,(countById.get(a.assessment_id)||0)+1);byId.set(a.assessment_id,a);
 }
 const records=new Map(),seen=new Map();
 for(const h of payload.history)if(scoped(h,member)&&h.attempt_id&&byId.has(h.assessment_id)&&Number.isFinite(Date.parse(h.completed_at))){
  const id=h.assessment_id;if(!records.has(id))records.set(id,[]);records.get(id).push(h);seen.set(h.attempt_id,(seen.get(h.attempt_id)||0)+1);
 }
 for(const [id,a] of byId){
  const completed=validCount(a.completed_attempts),total=validCount(a.attempt_count),rows=records.get(id)||[];
  if(countById.get(id)!==1||!known.has(a.topic_id)||parseTicketTitle(a.title)||completed===null||total===null||completed<1||completed>total||rows.length!==completed||rows.some(h=>seen.get(h.attempt_id)!==1||validCount(h.attempt_number)===null||validCount(h.attempt_number)<1)||new Set(rows.map(h=>Number(h.attempt_number))).size!==rows.length)continue;
  rows.sort((x,y)=>Number(y.attempt_number)-Number(x.attempt_number)||Date.parse(y.completed_at)-Date.parse(x.completed_at));
  const last=rows[0],score=validScore(last.score);if(score===null)continue;
  const prev=output.get(a.topic_id);
  if(!prev||Date.parse(last.completed_at)>Date.parse(prev.date))output.set(a.topic_id,{score,date:last.completed_at,title:a.title,href:'assessment.html?'+new URLSearchParams({student:member.id,assessment:id})+'#attempt-history'});
 }
 return output;
}
export function revisionEvidence(member,payload){
 if(!member?.id||!member.classroom||String(member.classroom.id)!==String(member.class_id))return {available:false,topics:[]};
 const c=member.classroom,year=advancedYear(c),source=topicsForClass(catalog,c.curriculum,gradeValue(c));
 const topics=source.map(t=>({id:topicKey(t),title:t.topic,href:url(t.file,member),course:t.course||'',skills:[],assessment:null}));
 const ordinary=singleTopicEvidence(member,payload,topics);
 for(const t of topics)t.assessment=ordinary.get(t.id)||null;
 const dataAvailable=Array.isArray(payload?.assessments)&&Array.isArray(payload?.history);
 if(year&&dataAvailable){
  const hm=buildStudentHeatmap(c,payload.assessments.filter(a=>scoped(a,member)),payload.history.filter(h=>scoped(h,member)),member.id);
  const byTopic=new Map(topics.map(t=>[t.id,t]));
  for(const l of hm.lessons){
   const t=byTopic.get(l.topic);if(!t)continue;
   // Revisit the earliest actually graded weak stage. Do not assume a missing stage failed.
   const cells=STAGES.map(s=>studentCell(hm,l,s)),index=cells.findIndex(x=>x.score!==undefined&&x.score<3);
   if(index<0)continue;
   const st=STAGES[index],cell=cells[index];
   t.skills.push({id:l.id,stage:st.id,stageLabel:st.label,title:l.sublesson||l.title,group:l.group,score:cell.score,links:learningLinks(l,member.id,st)});
  }
  for(const t of topics)t.skills.sort((a,b)=>a.score-b.score||STAGES.findIndex(s=>s.id===a.stage)-STAGES.findIndex(s=>s.id===b.stage)||a.title.localeCompare(b.title));
 }
 // Generic NSW senior classes include multiple courses; show course in labels.
 for(const t of topics)if(c.curriculum==='NSW'&&!year&&t.course)t.title+=' ('+t.course+')';
 return {available:true,active:c.is_active!==false,year,dataAvailable,topics,memberId:member.id,dailyBloom:['7','8'].includes(gradeValue(c))&&['NSW','Victoria','Ontario','British Columbia'].includes(c.curriculum)?'../daily-bloom.html?classroom='+encodeURIComponent(member.id):null};
}
export function validatePreferences(p,evidence,today){
 if(!dateValue(today)||!dateValue(p?.exam)||p.exam<=today||p.exam>addDays(today,90))return 'Choose a test date from tomorrow to 90 days away.';
 if(!Number.isInteger(p.minutes)||p.minutes<10||p.minutes>90||p.minutes%5!==0)return 'Choose 10–90 minutes in 5-minute steps.';
 if(!Array.isArray(p.weekdays)||!p.weekdays.length||new Set(p.weekdays).size!==p.weekdays.length||p.weekdays.some(d=>!Number.isInteger(d)||d<0||d>6))return 'Choose at least one day of the week.';
 const ids=new Set(evidence.topics.map(t=>t.id));
 if(!Array.isArray(p.topics)||!p.topics.length||new Set(p.topics).size!==p.topics.length||p.topics.some(t=>!ids.has(t)))return 'Select at least one topic from this class.';
 if(!Array.isArray(p.focus)||p.focus.some(t=>!p.topics.includes(t)))return 'Priority topics must be included in your plan.';
 if(!datesBetween(today,p.exam,p.weekdays).length)return 'There are no study days before the test. Choose another study day or a later date.';
 return null;
}
const rankTopic=(t,focus)=> (focus.includes(t.id)?4:0)+(t.skills.length?3+(3-t.skills[0].score)/3:0)+(t.assessment&&t.assessment.score<75?(75-t.assessment.score)/75*2:0);
// A saved plan contains only choices and self-marked diary items. Assessment grades
// stay in memory, and links are regenerated from the approved course catalogue.
export function buildPlan(p,evidence,today,previous=null){
 const error=validatePreferences(p,evidence,today);if(error)throw Error(error);
 const selected=evidence.topics.filter(t=>p.topics.includes(t.id)),byId=new Map(selected.map(t=>[t.id,t]));
 const keep=(previous?.sessions||[]).filter(s=>s.done&&s.date<p.exam&&s.topics.every(t=>byId.has(t))&&dateValue(s.date));
 const usedDates=new Set(keep.map(s=>s.date));
 let dates=datesBetween(today,p.exam,p.weekdays).filter(d=>!usedDates.has(d));
 const counts=new Map(selected.map(t=>[t.id,0])),last=new Map(),skillCounts=new Map();
 for(const s of keep.sort((a,b)=>a.date.localeCompare(b.date))){for(const id of s.topics){counts.set(id,counts.get(id)+1);last.set(id,s.date);}if(s.skill)skillCounts.set(s.skill.id,(skillCounts.get(s.skill.id)||0)+1);}
 const sessions=[...keep];
 // Reserve the final session for a mixed self-check only if every topic can
 // have its own first visit (or was already covered). Otherwise cover breadth.
 const notCovered=selected.filter(t=>counts.get(t.id)===0).length;
 const reserve=selected.length>1&&dates.length>notCovered&&dates.length>1;
 const finalDate=reserve?dates.pop():null;
 for(const d of dates){
  const ranked=selected.slice().sort((a,b)=>{
   const ac=counts.get(a.id),bc=counts.get(b.id);
   if((ac===0)!==(bc===0))return ac===0?-1:1;
   // Give every selected topic a first visit; then increase weak/priority frequency.
   const ar=rankTopic(a,p.focus)/(ac+1)-ac*.6,br=rankTopic(b,p.focus)/(bc+1)-bc*.6;
   return br-ar||(last.get(a.id)||'').localeCompare(last.get(b.id)||'')||a.title.localeCompare(b.title);
  });
  const t=ranked[0],count=counts.get(t.id),skills=t.skills.slice().sort((a,b)=>(skillCounts.get(a.id)||0)-(skillCounts.get(b.id)||0)||a.score-b.score);
  const skill=skills[0],type=skill?'targeted':count===0&&!t.assessment?'baseline':count===0?'review':'retrieval';
  const session={date:d,minutes:p.minutes,topics:[t.id],type,done:false};
  if(skill){session.skill={id:skill.id,stage:skill.stage};skillCounts.set(skill.id,(skillCounts.get(skill.id)||0)+1);}
  sessions.push(session);counts.set(t.id,count+1);last.set(t.id,d);
 }
 if(finalDate)sessions.push({date:finalDate,minutes:p.minutes,topics:selected.map(t=>t.id),type:'mixed',done:false});
 const covered=new Set(sessions.filter(s=>s.type!=='mixed').flatMap(s=>s.topics));
 return {version:1,prefs:{exam:p.exam,minutes:p.minutes,weekdays:[...p.weekdays],topics:[...p.topics],focus:[...p.focus]},sessions:sessions.sort((a,b)=>a.date.localeCompare(b.date)),uncovered:selected.filter(t=>!covered.has(t.id)).map(t=>t.id)};
}
export function validateSavedPlan(raw,evidence){
 if(raw?.version!==1||!raw.prefs||!Array.isArray(raw.sessions)||raw.sessions.length>180||!Array.isArray(raw.prefs.topics)||!Array.isArray(raw.prefs.focus)||!Array.isArray(raw.prefs.weekdays)||!dateValue(raw.prefs.exam))return null;
 const ids=new Set(evidence.topics.map(t=>t.id)),p=raw.prefs,seen=new Set();
 if(!p.topics.length||new Set(p.topics).size!==p.topics.length||p.topics.some(t=>!ids.has(t))||p.focus.some(t=>!p.topics.includes(t))||!Number.isInteger(p.minutes)||p.minutes<10||p.minutes>90||p.minutes%5||!p.weekdays.length||p.weekdays.some(d=>!Number.isInteger(d)||d<0||d>6))return null;
 for(const s of raw.sessions){
  if(!s||!dateValue(s.date)||s.date>=p.exam||seen.has(s.date)||!Number.isInteger(s.minutes)||s.minutes<10||s.minutes>90||s.minutes%5||typeof s.done!=='boolean'||!Array.isArray(s.topics)||!s.topics.length||s.topics.some(t=>!p.topics.includes(t))||!['targeted','baseline','review','retrieval','mixed'].includes(s.type)||s.type!=='mixed'&&s.topics.length!==1)return null;
  if(s.skill&&(typeof s.skill.id!=='string'||!STAGES.some(st=>st.id===s.skill.stage)))return null;
  seen.add(s.date);
 }
 const covered=new Set(raw.sessions.filter(s=>s.type!=='mixed').flatMap(s=>s.topics));
 return {version:1,prefs:p,sessions:raw.sessions.slice().sort((a,b)=>a.date.localeCompare(b.date)),uncovered:p.topics.filter(t=>!covered.has(t))};
}
export function sessionDetails(session,evidence){
 const topics=session.topics.map(id=>evidence.topics.find(t=>t.id===id)).filter(Boolean);
 const t=topics[0],skills=t?.skills||[];
 let skill=session.skill?skills.find(s=>s.id===session.skill.id&&s.stage===session.skill.stage):null;
 // Keep saved sessions stable even if a newer grade changes the recommendation.
 // Resolve a saved skill only against the approved catalogue and selected topic.
 if(!skill&&session.skill&&evidence.year&&evidence.memberId){
  const l=findTicket(session.skill.id),stage=STAGES.find(s=>s.id===session.skill.stage);
  if(l&&stage&&l.year===evidence.year&&l.topic===t?.id)skill={id:l.id,stage:stage.id,stageLabel:stage.label,title:l.sublesson||l.title,group:l.group,links:learningLinks(l,evidence.memberId,stage)};
 }
 const warm=Math.min(5,Math.floor(session.minutes/3)),review=Math.min(5,Math.floor(session.minutes/3)),work=session.minutes-warm-review;
 let title=session.type==='mixed'?'Mixed self-check':skill?'Review '+skill.title:t?.title||'Review topic';
 const items=session.type==='mixed'?[
  {minutes:warm,text:'Recall key methods without notes.'},{minutes:work,text:'Choose practice questions across the selected topics. Rotate topics rather than trying to finish every bank.'},{minutes:review,text:'Check your answers and note what to revisit.'}
 ]:[
  {minutes:warm,text:'Recall a definition, formula or method without looking at your notes.'},
  {minutes:work,text:skill?'Review the worked example and practise this skill.':session.type==='baseline'?'Review key ideas and try a few questions to see what you remember.':'Practise questions from the topic and revisit an earlier mistake.'},
  {minutes:review,text:'Check your working and write down one next step.'}
 ];
 const links=skill?[{label:'Review notes',href:skill.links.notes},{label:'Practise skill',href:skill.links.skill},{label:'Independent '+skill.stageLabel.toLowerCase()+' check',href:skill.links.independent}]:topics.map(x=>({label:'Open '+x.title,href:x.href}));
 if(session.type!=='mixed'&&evidence.year&&t)links.push({label:'Check prerequisite skills',href:'../prerequisite-checker.html?'+new URLSearchParams({topic:t.id,from:'planner'})});
 if(evidence.dailyBloom)links.push({label:'Optional Daily Bloom warm-up',href:evidence.dailyBloom});
 if(session.type!=='mixed'&&t?.assessment&&!skill)links.push({label:'Review past assessment',href:t.assessment.href});
 return {title,items,links,skill};
}
