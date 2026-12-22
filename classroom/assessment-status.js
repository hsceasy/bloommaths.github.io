// Shared display model for teacher and student views. No access or grading changes.
export function timestamp(value){if(!value)return null;const t=Date.parse(value);return Number.isFinite(t)?t:null;}
export function dueLabel(value){const t=timestamp(value);if(t===null)return 'No due date';const d=new Date(t);return 'Due '+d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'})+' · '+d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});}
export function assessmentStatus(due,attempts,now=Date.now()){
 const dt=timestamp(due);
 const completed=attempts.filter(a=>timestamp(a.completed_at)!==null).sort((a,b)=>timestamp(a.completed_at)-timestamp(b.completed_at)||Number(a.attempt_number)-Number(b.attempt_number));
 const first=completed[0],inProgress=attempts.some(a=>!a.completed_at);
 if(first){
  const late=dt!==null&&timestamp(first.completed_at)>dt;
  return {kind:late?'late':'done',label:late?'Late':dt===null?'Completed':'On time',completedAt:first.completed_at,count:completed.length,inProgress};
 }
 const overdue=dt!==null&&now>dt;
 return {kind:overdue?'overdue':inProgress?'progress':'pending',label:inProgress?(overdue?'In progress · overdue':'In progress'):(overdue?'Overdue':'Not started'),count:0,inProgress};
}
