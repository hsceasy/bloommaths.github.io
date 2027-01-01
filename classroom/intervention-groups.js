import {assessmentInterventionEvidence,heatmapInterventionEvidence,planInterventions,evidenceText} from './intervention-model.js?v=20261229-intervention1';
import {mathElement,visualElement} from './assessment-format.js?v=20261228-advanced-final1';
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
const add=(node,...children)=>{node.append(...children);return node;};
const button=(label,fn,cls='ig-button')=>{const b=el('button',label,cls);b.type='button';b.addEventListener('click',fn);return b;};
const link=(label,href)=>{const a=el('a',label,'ig-link');a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a;};
const select=(choices,value,fn)=>{const s=el('select');for(const [k,label] of choices){const o=el('option',label);o.value=String(k);s.append(o);}s.value=String(value);s.addEventListener('change',()=>fn(s.value));return s;};
function heading(g){return g.focus.title+(g.totalGroups>1?' · Group '+g.index+' of '+g.totalGroups:'');}
function studentLine(member,focusId){const t=member.row.evidence.get(focusId);return member.row.student.username+(member.manual?' (teacher-adjusted)':'')+(t&&t.total?' — '+evidenceText(t):'');}
function printPlan(evidence,plan){
 const sheet=el('div',undefined,'intervention-print-sheet');
 sheet.append(el('h1','Class intervention groups'),el('p',evidence.classroomName+' · '+evidence.source),el('p',evidence.sourceDescription),el('p','Private teacher planning sheet · '+new Date().toLocaleDateString('en-AU')),el('p','Suggested groups reflect the selected evidence, not fixed ability levels. Missing evidence is not treated as an incorrect answer.'));
 sheet.append(el('p','Review threshold: below '+plan.options.threshold+'% · Minimum '+plan.options.minAnswers+' checked answers · Maximum '+plan.options.maxSize+' in each teaching group.'));
 for(const g of plan.groups){const card=el('section');card.append(el('h2',heading(g)+' ('+g.members.length+')'),el('p',g.focus.description));
  const ul=el('ul');for(const m of g.members)ul.append(el('li',studentLine(m,g.focus.id)));card.append(ul);
  for(const l of g.focus.links||[])card.append(el('p',l.label+': '+l.href.replace(/^\.\.\//,'')));
  sheet.append(card);
 }
 document.body.append(sheet);document.body.classList.add('intervention-print');
 try{globalThis.print();}finally{document.body.classList.remove('intervention-print');sheet.remove();}
}
function previewQuestions(f){
 if(!f.questions?.length)return null;
 const details=el('details',undefined,'ig-question-preview');details.append(el('summary','Review source questions ('+f.questions.length+')'));
 for(const q of f.questions.slice(0,6)){
  const row=el('div',undefined,'ig-source-question');row.append(mathElement('p','Question '+q.number+'. '+(q.prompt||'Question text unavailable')));
  if(q.visual)row.append(visualElement(q.visual));
  const solution=el('details');solution.append(el('summary','Worked solution'),mathElement('p',q.solution||'Worked solution unavailable. Review the original assessment.'));row.append(solution);details.append(row);
 }
 if(f.questions.length>6)details.append(el('p','First six source questions shown; review the full assessment analysis for the remainder.','ig-muted'));
 return details;
}
export function renderInterventionGroups(root,evidence){
 root.replaceChildren();root.classList.add('intervention-panel');
 const title=el('h3','Class intervention groups'),intro=el('p','Suggested small groups for today’s targeted revision. Students are placed once, by their strongest observed learning gap; you can move them to a different focus. These are flexible teacher-planning groups, not permanent ability levels.','ig-muted');
 const source=el('p',evidence.source+' · '+evidence.sourceDescription,'ig-source');
 root.append(title,intro,source);
 if(!evidence.rows.length){root.append(el('p','No students are available in this classroom.','ig-notice'));return;}
 if(!evidence.focus.length)root.append(el('p','No recognised assessed skills in this view. Check the assessment or change the heatmap filters.','ig-notice'));
 const warning=evidence.warnings||{},warnings=[];
 if(warning.excludedQuestions)warnings.push(warning.excludedQuestions+' question record(s) excluded because a valid named skill could not be confirmed.');
 if(warning.invalidResponses)warnings.push(warning.invalidResponses+' response record(s) unavailable or inconsistent; excluded from accuracy.');
 if(warning.ambiguousAttempts)warnings.push(warning.ambiguousAttempts+' student attempt(s) require checking.');
 if(warning.duplicateMembers)warnings.push(warning.duplicateMembers+' duplicate student record(s) excluded.');
 if(warnings.length)root.append(el('p',warnings.join(' '),'ig-notice'));
 let options={threshold:70,minAnswers:2,maxSize:5},moves=Object.create(null),plan;
 const settings=el('div',undefined,'ig-settings'),output=el('div',undefined,'ig-output'),status=el('p','','ig-status');
 status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const control=(label,s)=>add(el('label',undefined,'ig-control'),el('span',label),s);
 function change(key,value){options[key]=Number(value);moves=Object.create(null);status.textContent='Groups regenerated using the new settings; manual moves cleared.';draw();}
 settings.append(control('Revisit skills below',select([50,60,70,80,90,100].map(n=>[n,n+'% correct']),70,v=>change('threshold',v))),
  control('Minimum checked answers / skill',select([[1,'1 (limited evidence)'],[2,'2 (recommended)'],[3,'3']],2,v=>change('minAnswers',v))),
  control('Maximum students / teaching group',select([3,4,5,6,8].map(n=>[n,n+' students']),5,v=>change('maxSize',v))));
 if(evidence.kind==='assessment')root.append(el('p','Accuracy uses valid answered questions only, including an explicitly selected “not learned yet” answer. At least half of the skill questions must have usable answers. Skipped, inconsistent and unfinished results are not counted as incorrect.','ig-notice'));
 else root.append(el('p','Groups use the selected heatmap view and confirmed 3-question ticket grades. A lower observed weak stage takes priority over a higher weak stage on the same mini-lesson. A ticket grade does not reveal which specific misconception occurred.','ig-notice'));
 root.append(settings,el('p','Changing settings, refreshing results or switching assessment/heatmap views resets the suggestions. Manual moves are not saved to the classroom; print a private copy if needed. For a single checked question, choose the limited-evidence setting only when appropriate.','ig-muted'));
 const action=el('div',undefined,'ig-actions');
 action.append(button('Reset to suggested groups',()=>{moves=Object.create(null);status.textContent='Manual moves cleared.';draw();},'ig-secondary'),button('Print private group plan',()=>printPlan(evidence,plan),'ig-secondary'));
 root.append(action,status,output);
 function draw(openGroups=new Set()){
  plan=planInterventions(evidence,{...options,moves});output.replaceChildren();
  const metrics=el('div',undefined,'ig-metrics');
  for(const [value,label] of [[plan.count,'Students in view'],[plan.focusCount,'Targeted teaching groups'],[plan.manualCount,'Teacher-adjusted placements']]){
   metrics.append(add(el('div'),el('strong',String(value)),el('small',label)));
  }output.append(metrics);
  if(!plan.focusCount)output.append(el('p','No targeted groups meet these settings. Review evidence and the check-in lists below, or adjust the minimum checked answers.','ig-notice'));
  const foci=[...evidence.focus.map(f=>[f.id,f.title]),['check','Check understanding'],['continue','Consolidate / extend'],['none','No completed evidence in this view']];
  for(const g of plan.groups){
   const card=el('article',undefined,'ig-group ig-'+g.focus.kind);
   const header=add(el('div',undefined,'ig-group-header'),el('h4',heading(g)),el('span',g.members.length+' student'+(g.members.length===1?'':'s'),'ig-count'));card.append(header);
   card.append(el('p',g.members.map(m=>m.row.student.username).join(', '),'ig-names'),el('p',g.focus.description,'ig-muted'));
   if(g.focus.kind==='focus'){
    card.append(el('p','Suggested approach: model the method → guided practice → fresh independent check.','ig-method'));
    const resources=el('div',undefined,'ig-actions');for(const l of g.focus.links||[])resources.append(link(l.label,l.href));if(resources.children.length)card.append(resources);
    const preview=previewQuestions(g.focus);if(preview)card.append(preview);
   }
   const details=el('details',undefined,'ig-members');details.open=openGroups.has(g.id);details.append(el('summary','Review individual evidence / move students'));
   for(const m of g.members){
    const row=el('div',undefined,'ig-person'),student=m.row.student;
    row.append(el('strong',student.username));
    if(m.manual)row.append(el('span','Teacher-adjusted placement','ig-manual'));
    if(g.focus.kind==='focus'){
     const record=m.row.evidence.get(g.focus.id);
     row.append(el('p',evidenceText(record),'ig-evidence'));
     if(!record?.total||!record.answered)row.append(el('p','No completed evidence for this chosen focus. Manual placement only.','ig-muted'));
    }else if(m.row.status==='none')row.append(el('p','No completed result for this view.','ig-muted'));
    else if(m.row.status==='unavailable')row.append(el('p','Selected result could not be confirmed.','ig-muted'));
    else row.append(el('p',m.valid.length+' skill'+(m.valid.length===1?'':'s')+' with enough checked evidence; '+m.limited.length+' with limited or missing evidence.','ig-muted'));
    const alternatives=m.candidates.filter(t=>t.focus.id!==g.focus.id);
    if(alternatives.length)row.append(el('p','Also revisit: '+alternatives.map(t=>t.focus.title+' ('+t.correct+'/'+t.answered+')').join('; '),'ig-muted'));
    const audit=el('details',undefined,'ig-evidence-detail');audit.append(el('summary','View checked skills'));
    if(!m.records.length)audit.append(el('p','No checked responses or ticket results.'));
    else for(const t of m.records)audit.append(el('p',t.focus.title+' — '+evidenceText(t)));
    row.append(audit);
    const move=select(foci,m.assigned,v=>{
      if(v===m.suggested)delete moves[student.id];else moves[student.id]=v;
      status.textContent='Moved '+student.username+' to '+(foci.find(([id])=>id===v)?.[1]||'a different focus')+'.';
      draw(new Set([g.id,v+'#1']));
    });move.setAttribute('aria-label','Change focus group for '+student.username);
    row.append(control('Move to focus',move));details.append(row);
   }
   card.append(details);
   const copyStatus=el('p','','ig-copy-status');copyStatus.setAttribute('role','status');
   card.append(button('Copy student names',async()=>{
    const names=g.members.map(m=>m.row.student.username).join('\n');
    try{if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');await navigator.clipboard.writeText(names);copyStatus.textContent='Names copied.';}
    catch{copyStatus.replaceChildren(el('span','Clipboard unavailable. Select and copy these names:'));const field=el('textarea');field.value=names;field.readOnly=true;field.rows=Math.min(8,g.members.length);copyStatus.append(field);field.focus();field.select();}
   },'ig-secondary'),copyStatus);
   output.append(card);
  }
 }
 draw();return root;
}
export function assessmentGroupPanel(context){
 const panel=el('div');try{return renderInterventionGroups(panel,assessmentInterventionEvidence(context));}
 catch{panel.append(el('p','Intervention groups could not be created from the available results. Refresh or select another assessment.','ig-notice'));return panel;}
}
export function heatmapGroupPanel(model,context){
 const panel=el('details',undefined,'ig-heat-wrapper');panel.append(el('summary','Plan class intervention groups from this heatmap'));
 const root=el('div');panel.append(root);
 // Build only on opening: avoids rendering many student details for a heatmap alone.
 let loaded=false;panel.addEventListener('toggle',()=>{if(!panel.open||loaded)return;loaded=true;try{renderInterventionGroups(root,heatmapInterventionEvidence(model,context));}catch{root.append(el('p','Could not create groups from this heatmap view. Refresh and try again.','ig-notice'));}});
 return panel;
}
