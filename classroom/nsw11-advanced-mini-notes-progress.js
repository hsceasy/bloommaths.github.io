// Standalone NSW Year 11 lessons retain original classroom topic and lesson IDs.
const file=document.querySelector('meta[name="viorosa-original-topic"]')?.content;
if(!/^year11_advanced_[a-z-]+_hub\.html$/.test(file||''))throw new Error('Invalid original topic');
const hub=document.querySelector('main');
const checks=[...document.querySelectorAll('.classroom-lesson-anchor + input[type=checkbox]')];
const lessonId=c=>file+'#'+c.previousElementSibling.id;
const requested=new URLSearchParams(location.search).get('classroom');
function openLesson(){const target=document.getElementById(location.hash.slice(1));if(!target?.classList.contains('classroom-lesson-anchor'))return;for(let p=target.parentElement;p;p=p.parentElement){if(p.tagName==='DETAILS')p.open=true;if(p.id){const b=document.querySelector('button[aria-controls="'+CSS.escape(p.id)+'"]');if(b&&(b.getAttribute('aria-expanded')==='false'||(/^year11_advanced_/.test(file)&&p.hidden&&b.getAttribute('aria-pressed')==='false')))b.click();}}requestAnimationFrame(()=>target.scrollIntoView({block:'center'}));}
window.addEventListener('load',openLesson,{once:true});window.addEventListener('hashchange',openLesson);
const key='sb-srzfbojjtrbmflhsgczt-auth-token';
let cached;try{cached=localStorage.getItem(key)}catch{}
if(cached||requested){checks.forEach(c=>c.disabled=true);void connect().finally(()=>checks.forEach(c=>{if(!c.dataset.classroomConnected)c.disabled=false}));}
async function connect(){
 const banner=document.createElement('div');banner.setAttribute('role','status');banner.style.cssText='padding:12px 16px;margin:12px 0;background:#e9eee3;border-radius:8px;color:#344738;font:inherit';(hub||document.body).prepend(banner);
 const msg=document.createElement('span');banner.append(msg);const back=document.createElement('a');back.href='classroom/student.html';back.textContent=' · My classroom';banner.append(back);
 const say=t=>msg.textContent=t;
 say('Connecting classroom progress…');
 try{
 const {classroomConfig}=await import('../classroom-supabase.js');const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
 const db=createClient(classroomConfig().url,classroomConfig().key);
 const unwrap=r=>{if(r.error)throw r.error;return r.data};
 const session=unwrap(await db.auth.getSession()).session;if(!session){say('Not signed in. Progress stays on this device.');return;}
 const user=unwrap(await db.auth.getUser()).user;if(!user?.is_anonymous){banner.remove();return;}
 const members=unwrap(await db.from('students').select('id,username').eq('auth_user_id',user.id));
 const member=requested?members.find(m=>m.id===requested):members.length===1?members[0]:null;
 if(!member){say('Choose a classroom from your student dashboard to save online.');return;}
 const rows=unwrap(await db.from('progress').select('lesson_id,completed').eq('student_id',member.id).in('lesson_id',checks.map(lessonId)));
 const done=new Set(rows.filter(r=>r.completed).map(r=>r.lesson_id));
 say('Classroom progress connected · '+member.username+'. Tick a lesson to save it online.');
 for(const c of checks){const id=lessonId(c);c.checked=done.has(id);c.dataset.classroomConnected='1';c.disabled=c.checked;c.dispatchEvent(new Event('vm-classroom-progress')); c.addEventListener('change',async()=>{if(!c.checked||done.has(id))return;c.disabled=true;say('Saving lesson…');try{unwrap(await db.rpc('save_progress',{p_student_id:member.id,p_lesson_id:id,p_topic_id:file,p_completed:true,p_score:null}));done.add(id);say('Section saved to your classroom.');}catch{c.checked=false;c.disabled=false;c.dispatchEvent(new Event('vm-classroom-progress'));say('Online save failed. Tick the lesson again to retry.');}});}
 }catch{say('Classroom connection unavailable. Local learning still works.');}
}


// Integrate the already-prepared three-level exit tickets after the Teacher Hub release.
import('./exit-ticket-catalog.js?v=20261228-exit1').then(({exitTickets})=>{
 for(const c of checks){
  const entry=exitTickets.find(l=>l.id===lessonId(c));if(!entry)continue;
  const label=c.closest('label');if(!label)return;
  const a=document.createElement('a'),url=new URL('../advanced-exit-tickets.html',import.meta.url);
  url.searchParams.set('lesson',entry.id);if(requested)url.searchParams.set('classroom',requested);
  a.href=url.href;a.textContent='Independent exit tickets · 3 levels';a.className='vm-notes-button';a.style.margin='8px 0 14px';label.after(a);
 }
}).catch(()=>{});
