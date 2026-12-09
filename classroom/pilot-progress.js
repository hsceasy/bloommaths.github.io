// Ontario Grade 7 only. No anonymous sign-up or upload of existing local history.
const file=location.pathname.split('/').pop();
const hub=document.querySelector('.growth-layout');
const checks=[...document.querySelectorAll('input[data-lesson]')];
const lessonId=c=>file+'#'+c.closest('details[id]').id;
const requested=new URLSearchParams(location.search).get('classroom');
function openLesson(){const target=document.getElementById(location.hash.slice(1));if(!target||!target.matches('details'))return;document.querySelector('[data-tab="0"]')?.click();target.open=true;target.scrollIntoView({block:'start'});}
openLesson();window.addEventListener('hashchange',openLesson);
const key='sb-srzfbojjtrbmflhsgczt-auth-token';
let cached;try{cached=localStorage.getItem(key)}catch{}
if(cached||requested) void connect();
async function connect(){
 const banner=document.createElement('div');banner.setAttribute('role','status');banner.style.cssText='padding:12px 16px;margin:12px 0;background:#e9eee3;border-radius:8px;color:#344738;font:inherit';hub.before(banner);
 const msg=document.createElement('span');banner.append(msg);const back=document.createElement('a');back.href='classroom/student.html';back.textContent=' · My classroom';banner.append(back);
 const say=t=>msg.textContent=t;
 say('Connecting classroom progress…');
 try{
 const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
 const db=createClient('https://srzfbojjtrbmflhsgczt.supabase.co','sb_publishable_rBrE4fngo6aZVw_s3ln2nw_ndnOejQ3');
 const unwrap=r=>{if(r.error)throw r.error;return r.data};
 const session=unwrap(await db.auth.getSession()).session;if(!session){say('Not signed in. Progress stays on this device.');return;}
 const user=unwrap(await db.auth.getUser()).user;if(!user?.is_anonymous){banner.remove();return;}
 const members=unwrap(await db.from('students').select('id,username').eq('auth_user_id',user.id));
 const member=requested?members.find(m=>m.id===requested):members.length===1?members[0]:null;
 if(!member){say('Choose a classroom from your student dashboard to save online.');return;}
 const rows=unwrap(await db.from('progress').select('lesson_id,completed').eq('student_id',member.id).in('lesson_id',checks.map(lessonId)));
 const done=new Set(rows.filter(r=>r.completed).map(r=>r.lesson_id));
 say('Classroom progress connected · '+member.username+'. Tick a lesson to save it online.');
 for(const c of checks){const id=lessonId(c);c.checked=done.has(id);if(c.checked)c.disabled=true; c.addEventListener('change',async()=>{if(!c.checked||done.has(id))return;c.disabled=true;say('Saving lesson…');try{unwrap(await db.rpc('save_progress',{p_student_id:member.id,p_lesson_id:id,p_topic_id:file,p_completed:true,p_score:null}));done.add(id);say('Lesson saved. A flower has been earned!');}catch{c.checked=false;c.disabled=false;say('Online save failed. Tick the lesson again to retry.');}});}
 window.vmClassroomAssessment=async(type,n,total,i)=>{if(!Number.isFinite(n)||!Number.isFinite(total)||total<=0||n<0||n>total)return;try{unwrap(await db.rpc('record_assessment',{p_student_id:member.id,p_assessment_id:file+'#'+type+(i==null?'':'-'+(i+1)),p_assessment_type:type,p_score:Math.round(10000*n/total)/100}));say('Practice result saved to your classroom.');}catch{say('Result could not be saved online.');}};
 const original=window.caRecordDiagnostic;window.caRecordDiagnostic=(n,total)=>{original?.(n,total);window.vmClassroomAssessment('diagnostic',n,total);};
 }catch{say('Classroom connection unavailable. Local learning still works.');}
}
