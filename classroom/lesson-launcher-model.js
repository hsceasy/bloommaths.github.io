// Resource launcher uses the same scoped course catalogue and question banks.
// No assignment, assessment, or student progress writes.
import {catalog} from './curriculum-catalog.js?v=20261228-advanced-final1';
import {advancedYear,gradeValue,topicsForClass} from './course-scope.js?v=20261228-advanced-final1';
import {findTicket} from './exit-ticket-core.js?v=20261228-exit1';
import {getFollowupQuestions} from './followup-core.js?v=20261229-revision1';
const normal=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export const topicKey=t=>t.assessmentTopic||t.file.replace(/_hub\.html$|\.html$/,'');
const valid=q=>q&&typeof q.key==='string'&&typeof q.prompt==='string'&&typeof q.solution==='string'&&Array.isArray(q.options)&&q.options.some(o=>String(o.id)===String(q.answer));
export function launcherTopics(classroom){
 const grade=gradeValue(classroom),year=advancedYear(classroom);
 if(!year&&(!['7','8'].includes(grade)||!['NSW','Victoria','Ontario','British Columbia'].includes(classroom?.curriculum)))return [];
 return topicsForClass(catalog,classroom.curriculum,grade).filter(t=>t.lessons?.length);
}
export function launcherSelection(classroom,topicFile,lessonId,source='previous'){
 const topics=launcherTopics(classroom),topic=topics.find(t=>t.file===topicFile);
 if(!topic)throw Error('Choose a topic for this class.');
 const index=topic.lessons.findIndex(l=>l.id===lessonId);
 if(index<0)throw Error('Choose a lesson in the selected topic.');
 const lesson=topic.lessons[index],prior=index>0?topic.lessons[index-1]:null;
 const usePrevious=source==='previous'&&!!prior;
 return {topic,lesson,prior,starterLesson:usePrevious?prior:lesson,source:usePrevious?'previous':'current',year:advancedYear(classroom)};
}
export function launcherLinks(selection){
 const {topic,lesson,year}=selection,key=topicKey(topic);
 const notes='../'+(lesson.href||lesson.id);
 let practice='../'+topic.file;
 if(year===11){
  practice='../'+key+'_practice.html?'+new URLSearchParams({skill:lesson.group==='Introduction to functions and relations'?'Functions and relations':lesson.group});
 }else if(year===12){
  practice='../'+topic.file+'?'+new URLSearchParams({practice:lesson.sublesson})+'#p2';
 }else if(topic.file.endsWith('_hub.html')){
  // Existing non-Victorian junior course hubs link to their separate practice pages.
  // The validated path list is supplied by the build, so do not guess a missing route.
  if(juniorPracticePaths.has(topic.file))practice='../'+topic.file.replace(/_hub\.html$/,'_practice.html');
 }
 return {notes,practice,topic:'../'+topic.file,prerequisite:year?'../prerequisite-checker.html?'+new URLSearchParams({topic:key}):null};
}
// Filled from actual file paths in the retained website snapshots.
const juniorPracticePaths=new Set(["bc_grade7_algebra_hub.html","bc_grade7_circles_hub.html","bc_grade7_coordinates_hub.html","bc_grade7_data_hub.html","bc_grade7_equations_hub.html","bc_grade7_fdp_hub.html","bc_grade7_finance_hub.html","bc_grade7_integers_hub.html","bc_grade7_measurement_hub.html","bc_grade7_number_hub.html","bc_grade7_patterns_hub.html","bc_grade7_probability_hub.html","bc_grade7_ratios_hub.html","bc_grade8_algebra_hub.html","bc_grade8_data_hub.html","bc_grade8_equations_hub.html","bc_grade8_finance_hub.html","bc_grade8_fractions_hub.html","bc_grade8_measurement_hub.html","bc_grade8_number_hub.html","bc_grade8_patterns_hub.html","bc_grade8_percentages_hub.html","bc_grade8_probability_hub.html","bc_grade8_pythagoras_hub.html","bc_grade8_ratios_hub.html","bc_grade8_solids_hub.html","ontario_grade7_algebra_hub.html","ontario_grade7_circles_hub.html","ontario_grade7_coding_hub.html","ontario_grade7_coordinates_hub.html","ontario_grade7_data_hub.html","ontario_grade7_equations_hub.html","ontario_grade7_fdp_hub.html","ontario_grade7_finance_hub.html","ontario_grade7_integers_hub.html","ontario_grade7_measurement_hub.html","ontario_grade7_number_hub.html","ontario_grade7_patterns_hub.html","ontario_grade7_probability_hub.html","ontario_grade7_ratios_hub.html","ontario_grade8_algebra_hub.html","ontario_grade8_angles_hub.html","ontario_grade8_coding_hub.html","ontario_grade8_data_hub.html","ontario_grade8_equations_hub.html","ontario_grade8_fdp_hub.html","ontario_grade8_finance_hub.html","ontario_grade8_measurement_hub.html","ontario_grade8_number_hub.html","ontario_grade8_patterns_hub.html","ontario_grade8_powers_hub.html","ontario_grade8_probability_hub.html","ontario_grade8_pythagoras_hub.html","ontario_grade8_ratios_hub.html","ontario_grade8_scientific_hub.html","ontario_grade8_transformations_hub.html","year7_algebraic_techniques_hub.html","year7_angle_relationships_hub.html","year7_data_analysis_hub.html","year7_data_classification_and_visualisation_hub.html","year7_equations_hub.html","year7_fdp_hub.html","year7_integers_hub.html","year7_linear_relationships_hub.html","year7_measurement_hub.html","year7_probability_hub.html","year7_properties_of_geometrical_figures_hub.html","year7_ratios_rates_hub.html","year8_algebra_hub.html","year8_circles_hub.html","year8_data_hub.html","year8_equations_hub.html","year8_fdp_hub.html","year8_financial_hub.html","year8_indices_hub.html","year8_linear_hub.html","year8_measurement_hub.html","year8_number_hub.html","year8_probability_hub.html","year8_pythagoras_hub.html","year8_quadrilaterals_hub.html","year8_rates_ratios_hub.html"]);
function family(q){
 return q.questionFamily||normal(q.prompt.replace(/[-−]?\d+(?:\.\d+)?/g,'#').replace(/\b(?:point|labelled point) [a-z]\b/gi,'point @'))+'|'+(q.visual?'diagram':'text');
}
function chooseQuestions(rows){
 const picked=[],families=new Set(),keys=new Set(),prompts=new Set(),visuals=new Set();
 // Prefer breadth and distinct question forms. Prefer Foundation fluency over
 // harder questions; never silently duplicate a question to reach three.
 const order=rows.slice().sort((a,b)=>Number(b.difficulty==='Foundation')-Number(a.difficulty==='Foundation')||String(a.skill).localeCompare(String(b.skill))||a.key.localeCompare(b.key));
 const usedSkills=new Set();
 for(const broad of [true,false]){
  for(const q of order){
   if(picked.length===3)return picked;
   const f=family(q),p=normal(q.prompt),v=q.visual?.path;
   if(keys.has(q.key)||families.has(f)||prompts.has(p)||v&&visuals.has(v)||broad&&usedSkills.has(q.skill))continue;
   picked.push(q);keys.add(q.key);families.add(f);prompts.add(p);if(v)visuals.add(v);usedSkills.add(q.skill);
  }
 }
 return picked;
}
export async function starterFor(selection,juniorBankOverride){
 const {topic,starterLesson,source,year}=selection;
 if(year){
  const ticket=findTicket(starterLesson.id);
  if(!ticket||ticket.year!==year||ticket.topic!==topicKey(topic))throw Error('The selected mini-lesson has no confirmed starter mapping.');
  const questions=await getFollowupQuestions(ticket,'foundation');
  const excluded=new Set(ticket.stages.flatMap(s=>s.keys));
  if(questions.length!==3||questions.some(q=>!valid(q)||excluded.has(q.key)))throw Error('Starter is unavailable without reusing exit-ticket questions.');
  return {questions,scope:starterLesson.title,label:source==='previous'?'Retrieval from the previous mini-lesson':'Foundation warm-up for the selected mini-lesson',exact:true};
 }
 const bank=juniorBankOverride||(await import('./assessment-bank-junior.js?v=20261221-9')).juniorBank;
 const available=bank.filter(q=>q.topic===topicKey(topic)&&Number(q.grade)===Number(topic.grade)&&q.section==='bank'&&valid(q));
 const labels=new Set([starterLesson.title,starterLesson.sublesson].filter(Boolean).map(normal));
 const exact=available.filter(q=>labels.has(normal(q.skill)));
 let questions=chooseQuestions(exact);
 if(questions.length===3)return {questions,scope:starterLesson.title,label:source==='previous'?'Retrieval from the previous lesson':'Warm-up for the selected lesson',exact:true};
 // No reliable mini-lesson mapping: show a labelled topic review, not a
 // falsely labelled prerequisite/lesson-specific question set.
 questions=chooseQuestions(available);
 return {questions,scope:topic.topic,label:'Mixed topic warm-up (not specific to this lesson)',exact:false};
}
