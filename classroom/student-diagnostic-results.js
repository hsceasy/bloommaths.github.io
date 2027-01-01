import {diagnosticMetadata,diagnosticResources} from './student-diagnostic-data.js?v=20270101-student-results1';
import {isNotLearned} from './assessment-diagnostic.js?v=20270101-student-results1';
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const stable=v=>Array.isArray(v)?v.map(stable):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,stable(v[k])])):v;
export function questionFingerprint(q){
 const opts=(q?.options||[]).filter(o=>!isNotLearned(o.text)).map(o=>[String(o.id),String(o.text||'')]).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
 const source=JSON.stringify([q?.prompt||'',opts,stable(q?.visual||null)]);
 let h=14695981039346656037n;for(let i=0;i<source.length;i++)h=BigInt.asUintN(64,(h^BigInt(source.charCodeAt(i)))*1099511628211n);
 return h.toString(16).padStart(16,'0');
}
// Reviewed exact diagnostic fingerprints: avoid broad group labels hiding distinct skills.
const exactDiagnosticSubskills={"year11_advanced_exponential-and-logarithmic-functions|5a07d3e64cb5eaed":"Index laws and exponential equations","year11_advanced_exponential-and-logarithmic-functions|814b30ec0d7b550e":"Exponential graphs, domains and ranges","year11_advanced_exponential-and-logarithmic-functions|cf4a3e5157a3fa5f":"Transformations of exponential graphs","year11_advanced_exponential-and-logarithmic-functions|1e263531c0020182":"Exponential growth and decay, including base e","year11_advanced_exponential-and-logarithmic-functions|021f76ae17af31cb":"Euler’s number and exponential gradients","year11_advanced_exponential-and-logarithmic-functions|67f7599548c881f3":"Index laws and exponential equations","year11_advanced_exponential-and-logarithmic-functions|a348307ebbb4a2f0":"Logarithm laws and exact values","year11_advanced_exponential-and-logarithmic-functions|871697e9c230f6f5":"Logarithm laws and exact values","year11_advanced_exponential-and-logarithmic-functions|170d4dbe2e1aa985":"Logarithmic graphs and transformations","year11_advanced_exponential-and-logarithmic-functions|d2f0fcf020832596":"Solving exponential and logarithmic equations","year11_advanced_exponential-and-logarithmic-functions|876db70efb93f09f":"Change of base proof","year11_advanced_exponential-and-logarithmic-functions|c92255bf87d5265f":"Inverse exponential and logarithmic graphs","year11_advanced_graph-transformations|5c752d272d72bff5":"Translations of key points, domain and range","year11_advanced_graph-transformations|6a8984901d7330bd":"Transforming discontinuities and asymptotes","year11_advanced_graph-transformations|b8ffc1aa2bfd7342":"Combining translations, reflections and dilations","year11_advanced_probability-and-data|b90df37b4ffaf4b7":"Sets, subsets and complements","year11_advanced_probability-and-data|499d2c56b1a7db3c":"Union, intersection and Venn diagrams","year11_advanced_probability-and-data|2b27165777600d2c":"Union, intersection and Venn diagrams","year11_advanced_probability-and-data|5061a3e6f72d2f51":"Sample spaces and equally likely outcomes","year11_advanced_probability-and-data|3d450556ed9d6e2d":"Addition rule and complementary events","year11_advanced_probability-and-data|5d8035ddfc0d5da9":"Independent events and tree diagrams","year11_advanced_probability-and-data|93e9cb4687d63821":"Addition rule and complementary events","year11_advanced_probability-and-data|e1c0cca8d6f98880":"Conditional probability and two-way tables","year11_advanced_probability-and-data|64b97c20581ff36a":"Conditional probability and tree diagrams","year11_advanced_probability-and-data|4010d9bda702c1ac":"Testing independence","year11_advanced_probability-and-data|676360647341a872":"Testing independence","year11_advanced_probability-and-data|a19d3e3bb9a81fc5":"Discrete and continuous numerical data","year11_advanced_probability-and-data|abfcd95f304892c2":"Frequency and cumulative frequency tables","year11_advanced_probability-and-data|ab200eee1504cac6":"Histograms, frequency polygons, median and mode","year11_advanced_probability-and-data|e1e485f21a04d6e6":"Relative frequency and experimental probability","year11_advanced_trigonometry-and-measure-of-angles|bbf834842a9bc0ab":"Cosine rule and area of a triangle","year11_advanced_working-with-functions|1c3e1f702fef3438":"Revision of algebraic skills","year11_advanced_working-with-functions|6b1e05b49b98bbc9":"Working with surds"};
export function questionMetadata(topic,row){
 const q=row?.question_data||{},key=topic+'|'+questionFingerprint(q),found=diagnosticMetadata[key],exact=exactDiagnosticSubskills[key];
 if(exact)return {skill:exact,lesson:String(q.lesson||found?.[1]||''),sublesson:exact};
 const skill=String(q.skill||row.skill||'').trim(),lesson=String(q.lesson||'').trim();
 const generic=!skill||/^(?:advanced\s*·|extension 1\s*·|year\s*1[12]\s)|^unclassified$/i.test(skill);
 if(!generic)return {skill,lesson:lesson||found?.[1]||'',sublesson:found?.[2]||''};
 if(found?.[0]&&!/^(?:advanced\s*·|extension 1\s*·|year\s*1[12]\s)|^unclassified$/i.test(found[0]))return {skill:found[0],lesson:found[1]||lesson,sublesson:found[2]||''};
 if(lesson)return {skill:lesson,lesson,sublesson:''};
 return {skill:'Questions without a specific skill label',lesson:'',sublesson:'',unmapped:true};
}
export function diagnosticBreakdown(topic,rows,totalExpected){
 const grouped=new Map(),seen=new Set();let correct=0,incorrect=0,notLearned=0,skipped=0;
 for(const r of Array.isArray(rows)?rows:[]){
  if(!r?.question_data||!Array.isArray(r.question_data.options))continue;
  const id=r.question_id??r.question_number;
  if(id==null||seen.has(String(id)))continue;seen.add(String(id));
  const meta=questionMetadata(topic,r),key=norm(meta.skill)+'|'+norm(meta.lesson)+'|'+norm(meta.sublesson);
  const item=grouped.get(key)||{...meta,total:0,correct:0,incorrect:0,notLearned:0,skipped:0};item.total++;
  const option=r.question_data.options.find(o=>String(o.id)===String(r.selected_answer));
  if(r.selected_answer==null){item.skipped++;skipped++;}
  else if(r.is_correct===true){item.correct++;correct++;}
  else if(option&&isNotLearned(option.text)){item.notLearned++;notLearned++;}
  else{item.incorrect++;incorrect++;}
  grouped.set(key,item);
 }
 const total=correct+incorrect+notLearned+skipped,expected=Number(totalExpected);
 const groups=[...grouped.values()].map(v=>({...v,percent:Math.round(100*v.correct/v.total)}));
 return {total,correct,incorrect,notLearned,skipped,complete:Number.isInteger(expected)&&expected>0&&expected===total,
  priorities:groups.filter(v=>v.correct<v.total&&!v.unmapped).sort((a,b)=>a.percent-b.percent||b.total-a.total||a.skill.localeCompare(b.skill)),
  strengths:groups.filter(v=>v.correct===v.total&&!v.unmapped).sort((a,b)=>b.total-a.total||a.skill.localeCompare(b.skill)),
  unmapped:groups.filter(v=>v.unmapped)};
}
const aliases={
 'year11_advanced_working-with-functions':{'relations and functions':'relations functions and the vertical line test','even and odd functions':'even odd and neither functions'},
 'year7_linear_relationships':{'coordinates':'the cartesian plane','patterns and tables':'tables of values','graphs':'drawing straight line graphs','rules':'rules and substitution'},
 'year7_integers':{'integer ordering':'number lines and ordering','number lines':'number lines and ordering'}
};
export function resolveDiagnosticTopic(assessment,rows){
 if(assessment?.topic_id&&diagnosticResources[assessment.topic_id])return assessment.topic_id;
 const title=norm(String(assessment?.title||'').replace(/\s*[—–-]\s*(?:topic\s+)?diagnostic\s*$/i,''));
 const candidates=Object.keys(diagnosticResources).filter(k=>norm(diagnosticResources[k].title)===title);
 if(candidates.length!==1||!Array.isArray(rows)||!rows.length)return '';
 const key=candidates[0];
 // Only recover an absent topic id from an exact unique title AND exact bank fingerprints.
 return rows.every(r=>diagnosticMetadata[key+'|'+questionFingerprint(r.question_data)])?key:'';
}
export function diagnosticLinks(topic,group){
 const r=diagnosticResources[topic];if(!r)return {};
 const match=norm(group.sublesson)||aliases[topic]?.[norm(group.skill)]||norm(group.skill),lesson=norm(group.lesson);
 const candidates=r.lessons.filter(l=>norm(l[1])===match||norm(l[0])===match);
 const direct=candidates.length===1?candidates[0][3]:null;
 const groupNotes=lesson?r.groups[lesson]||null:null;
 const single=r.lessons.filter(l=>norm(l[1])===lesson||norm(l[0])===lesson);
 const notes=direct||groupNotes||(lesson&&single.length===1?single[0][3]:null);
 // A skill-filtered public practice URL is used only for an exact known public skill.
 const practiceSkill=r.skills.find(s=>norm(s)===norm(group.skill));
 return {notes:notes||r.notes,notesExact:!!notes,practice:r.practice,practiceDirect:r.practice!==r.hub,practiceSkill:practiceSkill||'',hub:r.hub};
}
function route(path,student,skill){
 const u=new URL('../'+path,location.href);
 if(u.origin!==location.origin)return null;
 if(student)u.searchParams.set('classroom',student);
 if(skill)u.searchParams.set('skill',skill);
 return u.href;
}
function card(group,topic,student,priority){
 const c=el('article',undefined,'vm-diagnostic-card'),head=el('div',undefined,'vm-diagnostic-card-top');
 head.append(el('h4',group.skill),el('strong',group.correct+'/'+group.total));c.append(head);
 if(group.lesson&&norm(group.lesson)!==norm(group.skill))c.append(el('p',group.lesson,'muted'));
 const bar=el('progress');bar.max=100;bar.value=group.percent;bar.setAttribute('aria-label',group.percent+'% correct in '+group.skill);c.append(bar);
 const counts=[group.correct+' correct'];if(group.incorrect)counts.push(group.incorrect+' to revisit');if(group.notLearned)counts.push(group.notLearned+' not learned yet');if(group.skipped)counts.push(group.skipped+' unanswered');
 c.append(el('p',counts.join(' · '),'vm-diagnostic-counts'));
 if(priority){
  const links=diagnosticLinks(topic,group),actions=el('div',undefined,'vm-diagnostic-actions');
  if(links.notes){const a=el('a',links.notesExact?'Revise this skill':'Review topic notes','vm-revise-link');a.href=route(links.notes,student);actions.append(a);}
  if(links.practice){const a=el('a',links.practiceSkill?'Practise this skill':links.practiceDirect?'Practise this topic':'Open topic resources','vm-practice-link');a.href=route(links.practice,student,links.practiceSkill);actions.append(a);}
  if(actions.children.length)c.append(actions);
 }else if(group.total===1)c.append(el('small','Promising result from one question. Keep practising to build confidence.','muted'));
 return c;
}
export function renderDiagnosticResults(root,{topic,rows,total,student}){
 const d=diagnosticBreakdown(topic,rows,total);root.replaceChildren();
 const heading=el('h3','Your personalised revision');root.append(heading);
 if(!d.complete)root.append(el('p','Some answer details are unavailable. These suggestions use only the marked questions we could retrieve.','vm-diagnostic-notice'));
 const summary=el('div',undefined,'vm-diagnostic-stats');
 for(const [label,num,cls] of [['Correct',d.correct,'correct'],['Incorrect',d.incorrect,'incorrect'],['Not learned yet',d.notLearned,'not-learned'],['Unanswered',d.skipped,'skipped']]){
  const tile=el('div',undefined,'vm-stat '+cls);tile.append(el('strong',String(num)),el('span',label));summary.append(tile);
 }
 root.append(summary);
 const addSection=(title,groups,cls,empty,priority)=>{
  const box=el('section',undefined,'vm-diagnostic-group '+cls);box.append(el('h3',title));
  if(!groups.length)box.append(el('p',empty));
  else for(const g of groups)box.append(card(g,topic,student,priority));root.append(box);
 };
 addSection('Focus on these next',d.priorities,'vm-priorities',d.unmapped.length?'Review the unclassified questions below before deciding what to practise.':'No specific gaps identified in the available answers.',true);
 addSection('Going well',d.strengths,'vm-strengths','Keep working through your revision. Correct answers will help identify your strengths.',false);
 if(d.unmapped.length){const extra=el('details',undefined,'vm-diagnostic-unmapped');extra.append(el('summary','Other questions to review'));
  extra.append(el('p','Some older questions do not have a verified individual skill label. Review the marked answers below instead of relying on an estimated skill.'));
  for(const g of d.unmapped)extra.append(card(g,topic,student,g.correct<g.total));root.append(extra);
 }
 root.append(el('p','This breakdown reflects the questions in this attempt, not mastery of an entire topic.','muted vm-diagnostic-footnote'));
 return d;
}
