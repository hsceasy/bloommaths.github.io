import {catalog} from './curriculum-catalog.js?v=20261228-advanced-final1';
import {revisionCandidates} from './assessment-revision.js?v=20270101-targeted-revision1';
import {isNotLearned} from './assessment-diagnostic.js?v=20261228-unit1';
const normalize=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const clean=s=>String(s||'').trim();
const sum=(rows,key)=>rows.reduce((n,r)=>n+r[key],0);
const unique=a=>[...new Set(a.filter(Boolean))];
// Explicit, topic-specific groupings. Other courses use the catalogue's own lesson
// groups, exact labels and diagnostic skills; never guess a fuzzy match.
const aliases={
 year7_linear_relationships:[
  {title:'Coordinates and the Cartesian plane',lessons:['The Cartesian plane','Fractional coordinates'],skills:['Coordinates']},
  {title:'Patterns, rules and tables',lessons:['Geometric patterns','Increasing and decreasing patterns','Rules and substitution','Tables of values'],skills:['Patterns and tables','Patterns','Rules','Substitution','Tables','Completing tables of values','Describing patterns using algebra','Finding rules from tables','Geometric patterns']},
  {title:'Linear graphs and relationships',lessons:['Drawing straight-line graphs','Comparing graphs','Linear and non-linear relationships'],skills:['Graphs','Finding rules from graphs']},
  {title:'Applications of linear models',lessons:['Real-world linear models'],skills:['Applications']},
  {title:'Graphical solutions and intersections',lessons:['Solving equations graphically','Intersecting lines'],skills:['Graphical solutions']}
 ],
 year7_integers:[
  {title:'Directed numbers and ordering',lessons:['Direction and magnitude','Number lines and ordering'],skills:['Integer ordering','Coordinates','Number lines','Opposites and distance','Ordering']},
  {title:'Adding and subtracting integers',lessons:['Adding integers','Subtracting integers','Directed number sentences'],skills:['Adding integers','Subtracting integers','Addition','Missing numbers']},
  {title:'Multiplying and dividing integers',lessons:['Multiplying integers','Dividing integers'],skills:['Multiplying integers','Dividing integers','Multiplication','Division']},
  {title:'Order of operations',lessons:['Grouping symbols and powers','Mixed operations'],skills:['Order of operations']},
  {title:'Problem solving',lessons:['Problem solving and digital checks'],skills:['Applications']}
 ]
};
function courseTopic(classroom,id){
 return catalog.find(t=>t.region===classroom.curriculum&&
  (t.assessmentTopic===id||t.file===id+'_hub.html'||t.file===id+'.html'));
}
function tally(qs,grouped,completed){
 let correct=0,incorrect=0,notLearned=0,skipped=0;
 for(const q of qs){
  const unsure=new Set((q.question_data?.options||[]).filter(o=>isNotLearned(o.text)).map(o=>String(o.id)));
  const seen=new Set();let answered=0;
  for(const r of grouped.get(q.id)||[]){
   if(seen.has(r.attempt_id)||r.selected_answer==null||answered>=completed)continue;
   seen.add(r.attempt_id);answered++;
   if(r.is_correct===true)correct++;else if(unsure.has(String(r.selected_answer)))notLearned++;else incorrect++;
  }
  skipped+=Math.max(0,completed-answered);
 }
 const possible=qs.length*completed,answered=correct+incorrect+notLearned;
 return {questions:qs.length,possible,correct,incorrect,notLearned,skipped,answered,accuracy:answered?correct/answered:null,coverage:possible?answered/possible:0};
}
function priority(s,completed){
 const limited=s.questions<2||completed<5||s.coverage<.6;
 if(!s.answered)return {level:'unchecked',label:'Check understanding',weight:1.25,advice:'Check understanding, then teach unassessed content.',limited};
 const missed=s.incorrect+s.notLearned+s.skipped;
 const proportion=s.possible?s.correct/s.possible:0;
 if(proportion<.6)return {level:'priority',label:'Teach & revisit',weight:2.5+(1-proportion),advice:'Explicit teaching and guided practice.',limited};
 if(missed)return {level:'developing',label:'Targeted practice',weight:proportion<.8?2:1.65,advice:'Review missed skills, then practise.',limited};
 return {level:'strong',label:'Consolidate & extend',weight:limited?1.05:.75,advice:limited?'Brief check, then consolidate.':'Brief retrieval, then extend.',limited};
}
export function unitEvidence({classroom,assessment,questions,grouped,completed}){
 const topic=courseTopic(classroom,assessment?.topic_id),topicTitle=topic?.topic||assessment?.title||'Selected topic';
 const labels=aliases[assessment?.topic_id]||[],groups=[],map=new Map(),aliasMap=new Map(),byId=new Map(),byTitle=new Map();
 function add(title,kind='catalog'){
  const g={title,lessons:[],content:[],assessedIds:new Set(),kind,qs:[],order:groups.length};groups.push(g);return g;
 }
 function remember(label,g){
  const key=normalize(label);if(!key)return;
  if(!map.has(key))map.set(key,g);else if(map.get(key)!==g)map.set(key,null);
 }
 for(const a of labels){const g=add(a.title);for(const name of [...a.lessons,...a.skills])remember(name,g);for(const name of a.lessons)aliasMap.set(normalize(name),g);}
 for(const l of topic?.lessons||[]){
  const title=clean(l.title),group=clean(l.group)||title;
  if(!group)continue;
  let g=aliasMap.get(normalize(title))||aliasMap.get(normalize(l.sublesson))||byTitle.get(normalize(group));
  if(!g){g=add(group);byTitle.set(normalize(group),g);}
  g.lessons.push(title);g.content.push({id:l.id,title:clean(l.sublesson)||title, href:l.href||l.id});byId.set(l.id,g);
  for(const label of [group,title,l.sublesson])remember(label,g);
 }
 for(const q of [...questions].sort((a,b)=>a.question_number-b.question_number)){
  const m=q.revisionMeta||{skill:clean(q.skill)||'Unclassified skill',lesson:clean(q.question_data?.lesson),sublesson:''};
  const name=m.skill||'Unclassified skill',lesson=m.lesson||'';
  let g=null;
  // Use the same exact lesson matches as targeted revision, then unique catalogue labels.
  if(!m.unmapped){
   const match=revisionCandidates(topic,[{...m,name,missed:1,affected:[]}]).suggested;
   if(match.length===1){g=byId.get(match[0].lesson.id);if(g&&(grouped.get(q.id)||[]).some(r=>r.selected_answer!=null))g.assessedIds.add(match[0].lesson.id);}
   if(!g)g=map.get(normalize(m.sublesson))||map.get(normalize(name))||map.get(normalize(lesson));
  }
  if(!g){
   const display=m.unmapped?'Questions without a specific skill label':lesson||name,k=normalize(display);
   g=groups.find(x=>x.kind==='diagnostic'&&normalize(x.title)===k)||add(display,'diagnostic');
  }
  g.qs.push(q);
 }
 // Preserve each curriculum block even if untested. Do not merge untested groups
 // into a single undifferentiated wall of content.
 const result=groups.filter(g=>g.qs.length||g.content.length).map(g=>{
  const evidence=tally(g.qs,grouped,completed),subskills=unique(g.qs.map(q=>clean(q.skill)||'Unclassified skill')).map(name=>({name,...tally(g.qs.filter(q=>(clean(q.skill)||'Unclassified skill')===name),grouped,completed)}));
  const decision=priority(evidence,completed);
  const contentAssessed=g.assessedIds.size;
  if(g.content.length&&contentAssessed<g.content.length){
   if(decision.level==='strong'){decision.label='Check & consolidate';decision.advice='Check unassessed content, then consolidate.';decision.weight=Math.max(1.2,decision.weight);}
   decision.limited=true;
  }
  if(subskills.some(s=>s.possible&&s.correct/s.possible<.6&&s.answered)&&decision.level!=='priority'){
   decision.level='developing';decision.label='Target weak skills';decision.weight=Math.max(2.1,decision.weight);decision.advice='Revisit the missed skills before extending.';
  }
  const breadth=Math.min(2.35,Math.max(1,Math.sqrt(Math.max(g.lessons.length,subskills.length,1)/2)));
  return {...g,...evidence,...decision,contentAssessed,weight:decision.weight*breadth,subskills,lessons:unique(g.lessons)};
 });
 const hasCatalogue=result.some(g=>g.kind==='catalog');
 const curriculum=result.filter(g=>g.kind==='catalog'),unmapped=result.filter(g=>g.kind==='diagnostic');
 return {topicTitle,groups:result,teachingGroups:hasCatalogue?curriculum:unmapped,hasCatalogue,unlinked:curriculum.filter(g=>!g.questions).flatMap(g=>g.lessons),unmappedSkills:hasCatalogue?unmapped.map(g=>g.title):[],unmapped:hasCatalogue?unmapped:[]};
}
const rank={priority:0,developing:1,unchecked:2,strong:3};
function summaryGroup(gs){
 const strongest=gs.slice().sort((a,b)=>rank[a.level]-rank[b.level])[0];
 return {groups:gs,title:gs.map(g=>g.title).join(' + '),weight:sum(gs,'weight'),level:strongest.level};
}
export function recommendUnit(evidence,lessons,minutes,review=1){
 if(!Number.isInteger(lessons)||lessons<1||lessons>120||!Number.isInteger(minutes)||minutes<10||minutes>180||!Number.isInteger(review)||review<0||review>=lessons)throw Error('Enter 1–120 lessons, 10–180 minutes per lesson, and fewer review lessons than total lessons.');
 const available=lessons-review,teaching=evidence.teachingGroups||evidence.groups;
 if(!teaching.length)throw Error('This assessment has no identifiable teaching content.');
 const blocks=teaching.map(g=>summaryGroup([g]));
 const totalWeight=sum(blocks,'weight'),ideal=b=>available*b.weight/totalWeight;
 // Keep curriculum order. Combine neighbouring blocks only where required by
 // a short schedule; protect weak areas where other pairings are possible.
 function bestPair(onlyStrong){
  let index=-1,best=Infinity;
  for(let i=0;i<blocks.length-1;i++){
   const a=blocks[i],b=blocks[i+1],gs=[...a.groups,...b.groups];
   if(onlyStrong&&(gs.length!==2||gs.some(g=>g.level!=='strong')||ideal(a)+ideal(b)>1.45))continue;
   const cost=(a.weight+b.weight)*(1+.25*(gs.length-2))*(gs.some(g=>g.level==='priority')?1.3:1);
   if(cost<best){best=cost;index=i;}
  }
  return index;
 }
 function merge(index){blocks.splice(index,2,summaryGroup([...blocks[index].groups,...blocks[index+1].groups]));}
 while(blocks.length>available)merge(bestPair(false));
 // If an otherwise fully allocated unit needs extra attention, combine two
 // adjacent well-answered compact blocks only when their combined share fits.
 // Cap optional combinations; unassessed content is never treated as mastered.
 for(let i=0;i<2&&available-blocks.length<2;i++){
  const needsExtra=blocks.some(b=>['priority','developing'].includes(b.level)&&ideal(b)>=1.5);
  if(!needsExtra)break;
  const index=bestPair(true);if(index<0)break;
  merge(index);
 }
 const counts=blocks.map(()=>1);
 for(let i=blocks.length;i<available;i++){
  let best=0;
  for(let j=1;j<blocks.length;j++)if(ideal(blocks[j])-counts[j]>ideal(blocks[best])-counts[best])best=j;
  counts[best]++;
 }
 let start=1;
 const outline=blocks.map((b,i)=>{const count=counts[i],row={...b,count,start,end:start+count-1,minutes:count*minutes};start+=count;return row;});
 if(review)outline.push({title:'Mixed revision and progress check',level:'review',groups:[],count:review,start,end:lessons,minutes:review*minutes});
 return {lessons,minutes,review,outline,compressed:blocks.some(b=>b.groups.length>1),totalMinutes:lessons*minutes,teachingMinutes:available*minutes,contentCount:sum(teaching.map(g=>({n:g.content?.length||g.lessons.length})),'n')};
}
const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
const pct=n=>n===null?'—':Math.round(100*n)+'%';
function evidenceText(g){
 if(!g.questions)return 'Not assessed';
 if(!g.answered)return 'No answers yet';
 return g.correct+'/'+g.possible+' correct'+(g.notLearned?' · '+g.notLearned+' not learned':'')+(g.skipped?' · '+g.skipped+' skipped':'');
}
function missedSkills(g){
 return g.subskills.filter(s=>s.possible>s.correct).sort((a,b)=>a.correct/a.possible-b.correct/b.possible||a.name.localeCompare(b.name));
}
function rowFocus(g){
 const lows=missedSkills(g),names=lows.slice(0,2).map(s=>s.name);
 return names.length?'Revisit: '+names.join('; ')+(lows.length>2?' + '+(lows.length-2)+' more':''):g.advice;
}
function range(r){return r.start===r.end?'Lesson '+r.start:'Lessons '+r.start+'–'+r.end;}
export function renderUnitPlanner(context){
 const root=el('section');root.className='unit-planner';
 root.append(el('h3','Plan my unit'),el('p','Choose your teaching time. Generate a suggested teaching sequence based on the assessment. Adjust the timing and regenerate as needed.'));
 if(!context.completed){root.append(el('p','Publish a topic diagnostic and wait for at least one completed attempt before generating a results-based plan.'));return root;}
 const evidence=unitEvidence(context);
 root.append(el('p',evidence.topicTitle+' · '+context.completed+' of '+context.students.length+' students · '+(context.mode==='retry'?'Latest completed retries':'First attempts')),el('p','Results describe the questions assessed, not mastery of every sublesson. Keep untested syllabus content in your plan.'));
 if(context.mode==='retry'){const p=el('p','For pre-unit planning, switch to First attempts. Retries can be useful for a follow-up unit.');p.className='unit-notice';root.append(p);}
 if(context.completed<5||context.completed<context.students.length*.75){const p=el('p','Provisional plan: participation is incomplete or the class sample is small. Refresh after more submissions.');p.className='unit-notice';root.append(p);}
 const form=el('form');form.className='unit-form';
 function field(label,initial,min,max){const l=el('label',label),inp=el('input');inp.type='number';inp.min=String(min);inp.max=String(max);inp.step='1';inp.value=String(initial);inp.required=true;l.append(inp);form.append(l);return inp;}
 const num=field('Number of lessons',12,1,120),minutes=field('Minutes per lesson',55,10,180),review=field('Lessons reserved for mixed revision',1,0,119);review.max='11';
 num.addEventListener('input',()=>{review.max=String(Math.max(0,Number(num.value)-1));if(Number(review.value)>Number(review.max))review.value=review.max;});
 const submit=el('button','Generate unit outline');submit.type='submit';form.append(submit);root.append(form);
 const out=el('div');out.className='unit-output';out.setAttribute('aria-live','polite');root.append(out);
 function draw(plan){
  out.replaceChildren();
  const header=el('div');header.className='unit-plan-heading';header.append(el('h4','Suggested teaching sequence'),el('p',plan.lessons+' lessons · '+plan.minutes+' min each · '+plan.totalMinutes.toLocaleString('en-AU')+' min total'));out.append(header);
  const teaching=plan.lessons-plan.review;
  if(plan.contentCount>teaching*3||plan.compressed){
   const p=el('p',plan.contentCount+' curriculum sublessons across '+teaching+' teaching lessons. This is a pacing outline, not a promise of full coverage. Combine related material, check understanding, and allow more lessons if needed.');p.className='unit-notice';out.append(p);
  }
  if(!evidence.hasCatalogue||evidence.unmappedSkills.length){
   const p=el('p',!evidence.hasCatalogue?'No verified curriculum catalogue is available. The outline covers only the identified assessment skills.':'Some diagnostic skills could not be matched to a specific curriculum block. Review them separately below.');p.className='unit-notice';out.append(p);
  }
  if(!evidence.groups.some(g=>g.kind==='catalog'&&g.answered)&&evidence.hasCatalogue){
   const p=el('p','No answered questions are mapped to the curriculum blocks yet. This is a curriculum-based outline, not a results-based recommendation.');p.className='unit-notice';out.append(p);
  }
  const lines=[evidence.topicTitle,context.completed+' of '+context.students.length+' students ('+(context.mode==='retry'?'latest completed retries':'first attempts')+')',plan.lessons+' lessons / '+plan.minutes+' minutes each / '+plan.totalMinutes+' minutes total','Suggested pacing outline — check against syllabus and teacher judgement.'];
  const list=el('ol');list.className='unit-list';
  for(const r of plan.outline){
   const item=el('li');item.className='unit-row unit-'+r.level;
   const grid=el('div');grid.className='unit-row-grid';
   const meta=el('div');meta.className='unit-row-meta';meta.append(el('strong',range(r)),el('span',r.minutes+' min'));
   const focus=el('div');focus.className='unit-row-focus';
   const tags=el('div');tags.className='unit-row-evidence';
   grid.append(meta,focus,tags);item.append(grid);
   if(!r.groups.length){focus.append(el('h4',r.title),el('p','Revisit priority skills and check progress.'));tags.append(el('span','Review'));lines.push('',range(r)+' · '+r.minutes+' min: '+r.title);list.append(item);continue;}
   const count=r.groups.reduce((n,g)=>n+g.content.length,0);
   const details=el('details');details.open=false;details.className='unit-coverage';
   details.append(el('summary','Lesson content'+(count?' ('+count+' sublessons)':'')));
   for(const g of r.groups){
    focus.append(el('h4',g.title),el('p',rowFocus(g)));
    const tag=el('div');tag.className='unit-evidence-tag unit-tag-'+g.level;tag.append(el('strong',g.label),el('small',evidenceText(g)));if(g.content.length&&g.questions)tag.append(el('small',g.contentAssessed+'/'+g.content.length+' sublessons sampled'));tags.append(tag);
    const body=el('div');body.className='unit-coverage-body';
    if(r.groups.length>1)body.append(el('h5',g.title));
    if(g.content.length){
     const ul=el('ul');for(const c of g.content){
      const li=el('li');
      if(c.href){const a=el('a',c.title);a.href='../'+c.href;a.target='_blank';a.rel='noopener noreferrer';li.append(a);}else li.textContent=c.title;
      ul.append(li);
     }
     body.append(ul);
    }
    const misses=missedSkills(g);if(misses.length){body.append(el('h5','Diagnostic priorities'));const ul=el('ul');for(const m of misses)ul.append(el('li',m.name+' — '+evidenceText(m)));body.append(ul);}
    if(g.questions&&g.limited)body.append(el('p','Limited evidence — check understanding before moving on.'));
    if(g.questions&&g.content.length>g.contentAssessed)body.append(el('p',(g.content.length-g.contentAssessed)+' sublessons have no directly matched answered question; keep them in the teaching plan.'));
    details.append(body);
    lines.push('',range(r)+' · '+r.minutes+' min: '+g.title,g.label+' — '+evidenceText(g)+(g.content.length&&g.questions?' · '+g.contentAssessed+'/'+g.content.length+' sublessons sampled':''),rowFocus(g));
    if(g.content.length)lines.push('Content:',...g.content.map(c=>'  • '+c.title));
   }
   item.append(details);list.append(item);
  }
  out.append(list);
  if(evidence.unmapped?.length){const d=el('details');d.open=false;d.className='unit-unmapped';d.append(el('summary','Diagnostic skills without a specific curriculum match'));const ul=el('ul');for(const g of evidence.unmapped){ul.append(el('li',g.title+' — '+evidenceText(g)));lines.push('Unmapped diagnostic skill: '+g.title+' — '+evidenceText(g));}d.append(ul);out.append(d);}
  const save=el('button','Download outline');save.type='button';save.onclick=()=>{const blob=new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download='Viorosa-unit-outline.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};out.append(save);
 }
 form.onsubmit=e=>{e.preventDefault();try{draw(recommendUnit(evidence,Number(num.value),Number(minutes.value),Number(review.value)));}catch(e){out.textContent=e.message;}};
 return root;
}
