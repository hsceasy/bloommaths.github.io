// Use the original Canadian hub and lesson identifiers for classroom records.
const data=window.vmCa7Topic,params=new URLSearchParams(location.search),checks=[...document.querySelectorAll('input[data-classroom-ca-lesson]')],requested=params.get('classroom');
let cached;try{cached=localStorage.getItem('sb-srzfbojjtrbmflhsgczt-auth-token')}catch{}
if(data&&data.province!=='ontario'&&(cached||requested)){
 let ready=connect();
 window.vmCaClassroomAssessment=async(type,n,total,i)=>{if(!Number.isFinite(n)||!Number.isFinite(total)||total<=0||n<0||n>total)return;const c=await ready;if(!c)return;try{await c.check(await c.db.rpc('record_assessment',{p_student_id:c.member.id,p_assessment_id:data.hub+'#'+type+(i==null?'':'-'+(i+1)),p_assessment_type:type,p_score:Math.round(10000*n/total)/100}));c.say('Practice result saved to your classroom.')}catch{c.say('Online result could not be saved. Local results are retained.')}};
}
async function connect(){
 const banner=document.createElement('p');banner.setAttribute('role','status');banner.style.cssText='padding:12px;background:#e9eee3;border-radius:8px';(document.querySelector('main')||document.querySelector('.wrap')||document.body).prepend(banner);
 const say=t=>banner.textContent=t;say('Connecting classroom progress…');
 try{
 const {classroomConfig}=await import('./classroom-supabase.js');const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');const db=createClient(classroomConfig().url,classroomConfig().key);const check=r=>{if(r.error)throw r.error;return r.data};
 const session=check(await db.auth.getSession()).session;if(!session){say('Not signed in. Progress stays on this device.');return}
 const user=check(await db.auth.getUser()).user;if(!user?.is_anonymous){banner.remove();return}
 const members=check(await db.from('students').select('id,username'));const member=requested?members.find(m=>m.id===requested):members.length===1?members[0]:null;
 if(!member){say('Choose a classroom from your student dashboard to save online.');return}
 if(checks.length){const rows=check(await db.from('progress').select('lesson_id,completed').eq('student_id',member.id).in('lesson_id',checks.map(c=>c.dataset.classroomCaLesson)));const done=new Set(rows.filter(r=>r.completed).map(r=>r.lesson_id));
 for(const c of checks){const id=c.dataset.classroomCaLesson;if(done.has(id)){c.checked=true;c.disabled=true;window.vmCaMarkClassroomLesson?.(+c.dataset.lesson-1,true)}c.addEventListener('change',async()=>{if(!c.checked||done.has(id))return;c.disabled=true;say('Saving lesson…');try{check(await db.rpc('save_progress',{p_student_id:member.id,p_lesson_id:id,p_topic_id:data.hub,p_completed:true,p_score:null}));done.add(id);say('Lesson saved. A flower has been earned!')}catch{c.checked=false;c.disabled=false;window.vmCaMarkClassroomLesson?.(+c.dataset.lesson-1,false);say('Online save failed. Tick the lesson again to retry.')}})}
 }say('Classroom progress connected · '+member.username);return {db,check,member,say}
 }catch{say('Classroom connection unavailable. Local learning still works.')}
}
