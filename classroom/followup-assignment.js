import {advancedYear} from './course-scope.js?v=20261228-advanced-final1';
import {PATHS,makeFollowupId,followupTitle,targetStage,parseFollowupId} from './followup-core.js?v=20261229-revision1';
const check=r=>{if(r.error)throw r.error;return r.data;};
async function pages(query){const rows=[];for(let i=0;;i+=500){const p=check(await query().range(i,i+499));rows.push(...p);if(p.length<500)return rows;}}
async function savedFor(db,classId,activity,title,desired,due){
 const rows=await pages(()=>db.from('assignments').select('id,title,lesson_id,audience,due_date').eq('class_id',classId).eq('lesson_id',activity).order('id'));
 const saved=new Set();
 for(const a of rows){
  if(a.audience!=='selected_students'||a.title!==title||(a.due_date?new Date(a.due_date).getTime():null)!==(due?new Date(due).getTime():null))throw Error('Conflicting revision task. Check Assignments.');
  const rec=await pages(()=>db.from('assignment_recipients').select('student_id').eq('assignment_id',a.id).order('student_id'));
  for(const r of rec){if(!desired.has(r.student_id)||saved.has(r.student_id))throw Error('Conflicting revision recipients. Check Assignments.');saved.add(r.student_id);}
 }
 return saved;
}
export async function publishFollowups(db,classroom,lesson,source,round,plan,due,onProgress=()=>{}){
 const cls=check(await db.from('classes').select('id,grade,curriculum,country,is_active').eq('id',classroom.id).maybeSingle());
 if(!cls?.is_active||advancedYear(cls)!==lesson.year)throw Error('Class is unavailable or archived.');
 const roster=await pages(()=>db.from('students').select('id').eq('class_id',cls.id).order('id'));
 const valid=new Set(roster.map(r=>r.id)),all=new Set();const groups=[];
 for(const p of PATHS){const ids=plan[p.id]||[];if(!ids.length)continue;for(const id of ids){if(!valid.has(id)||all.has(id))throw Error('Student selection changed. Check the current roster.');all.add(id);}
  groups.push({ids,activity:makeFollowupId(lesson,source,p.id,round),title:followupTitle(lesson,targetStage(source,p.id))});
 }
 if(!all.size)throw Error('Select at least one student.');
 let count=0;
 for(const g of groups){const desired=new Set(g.ids);let saved=await savedFor(db,cls.id,g.activity,g.title,desired,due);count+=saved.size;onProgress(count,all.size);
  const missing=g.ids.filter(id=>!saved.has(id));
  for(let i=0;i<missing.length;i+=50){const batch=missing.slice(i,i+50);check(await db.rpc('create_targeted_assignment',{p_class_id:cls.id,p_title:g.title,p_lesson_id:g.activity,p_student_ids:batch,p_due_date:due}));
   const next=await savedFor(db,cls.id,g.activity,g.title,desired,due);if(!batch.every(id=>next.has(id)))throw Error('Could not confirm saved recipients. Retry this plan.');count+=next.size-saved.size;saved=next;onProgress(count,all.size);
  }
 }
 return count;
}
export async function loadFollowup(db,memberId,assignmentId){
 const auth=check(await db.auth.getUser());if(!auth?.user?.is_anonymous)throw Error('Sign in with your student account first.');
 const member=check(await db.from('students').select('id,class_id,username').eq('id',memberId).maybeSingle());if(!member)throw Error('Classroom membership unavailable.');
 const classroom=check(await db.from('classes').select('id,grade,curriculum,country,class_name,is_active').eq('id',member.class_id).maybeSingle());
 const assignment=check(await db.from('assignments').select('id,title,lesson_id,due_date,audience').eq('id',assignmentId).eq('class_id',member.class_id).maybeSingle());
 const task=parseFollowupId(assignment?.lesson_id);if(!task||assignment.audience!=='selected_students'||!classroom||advancedYear(classroom)!==task.lesson.year||assignment.title!==followupTitle(task.lesson,task.stage))throw Error('Revision task unavailable.');
 const recipient=check(await db.from('assignment_recipients').select('student_id').eq('assignment_id',assignment.id).eq('student_id',member.id).maybeSingle());if(!recipient)throw Error('This revision was not assigned to your classroom membership.');
 const progress=check(await db.from('progress').select('completed').eq('student_id',member.id).eq('lesson_id',assignment.lesson_id).maybeSingle());
 return {member,classroom,assignment,task,completed:!!progress?.completed};
}
export async function completeFollowup(db,memberId,assignmentId){
 const r=await loadFollowup(db,memberId,assignmentId);if(r.completed)return r;if(!r.classroom.is_active)throw Error('This class is archived.');
 check(await db.rpc('save_progress',{p_student_id:r.member.id,p_lesson_id:r.assignment.lesson_id,p_topic_id:'vm-followup-v1',p_completed:true,p_score:null}));
 const verified=await loadFollowup(db,memberId,assignmentId);if(!verified.completed)throw Error('Completion could not be confirmed. Please retry.');return verified;
}
