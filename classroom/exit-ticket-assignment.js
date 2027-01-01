import {ticketTitle} from './exit-ticket-core.js?v=20261228-exit1';
import {snapshotQuestion} from './assessment-diagnostic.js?v=20261228-unit1';
// Uses the existing teacher-only assessment RPCs and RLS. The metadata is stored
// with each question snapshot for future class mastery analysis; no new table.
const check=r=>{if(r.error)throw r.error;return r.data;};
export async function publishTicket(db,classroom,lesson,stage,dueDate,notify=()=>{}){
 if(!classroom.is_active)throw Error('Reactivate the class before assigning exit tickets.');
 if(stage.questions.length!==3)throw Error('An exit ticket must have exactly three questions.');
 const title=ticketTitle(lesson,stage.id);
 if(title.length>150)throw Error('Ticket title too long.');
 const find=async()=>check(await db.from('assigned_assessments').select('id,title,topic_id,is_published').eq('class_id',classroom.id).eq('topic_id',lesson.topic).eq('title',title));
 let existing=await find();
 if(existing.length>1)throw Error('Multiple assessments have this name. Review saved assessments before retrying.');
 let task=existing[0];
 if(!task){
  notify('Creating '+stage.title+'…');
  const id=check(await db.rpc('create_assessment',{p_class_id:classroom.id,p_title:title,p_assessment_type:'skills_practice',p_topic_id:lesson.topic,p_due_date:dueDate,p_time_limit_minutes:null}));
  task={id,is_published:false};
 }
 const qs=check(await db.from('assessment_questions').select('question_key,question_number,question_data').eq('assessment_id',task.id).order('question_number'));
 const matches=qs.every((q,i)=>q.question_key===stage.questions[i]?.key&&q.question_number===i+1&&q.question_data?.exitTicket?.lessonId===lesson.id&&q.question_data?.exitTicket?.stage===stage.id);
 if(!matches||qs.length>3)throw Error('An existing assessment has different questions. Review it before publishing.');
 if(task.is_published){if(qs.length!==3)throw Error('An existing published exit ticket is incomplete. Review the saved assessment.');return {id:task.id,status:'already published'};}
 for(let i=qs.length;i<3;i++){
  const q=stage.questions[i];notify('Saving '+stage.title+' — question '+(i+1)+' of 3…');
  check(await db.rpc('add_assessment_question',{p_assessment_id:task.id,p_question_key:q.key,p_question_number:i+1,p_skill:q.skill,p_question_data:{...snapshotQuestion(q,false),exitTicket:{version:1,lessonId:lesson.id,stage:stage.id}},p_correct_answer:q.answer,p_worked_solution:q.solution}));
 }
 // Confirm all three saved before exposing the task to students.
 const saved=check(await db.from('assessment_questions').select('question_number,question_key,question_data').eq('assessment_id',task.id).order('question_number'));
 if(saved.length!==3||saved.some((q,i)=>q.question_number!==i+1||q.question_key!==stage.questions[i].key||q.question_data?.exitTicket?.lessonId!==lesson.id||q.question_data?.exitTicket?.stage!==stage.id))throw Error('Could not verify all three saved questions. Retry to resume the draft.');
 check(await db.rpc('publish_assessment',{p_assessment_id:task.id}));
 return {id:task.id,status:'published'};
}
