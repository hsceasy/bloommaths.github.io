// Ontario Grades 8–12. No anonymous sign-up or upload of existing local history.
const file=location.pathname.split('/').pop();
const hub=document.querySelector('main');
const checks=[...document.querySelectorAll('.classroom-lesson-anchor + input[type=checkbox]')];
const lessonId=c=>file+'#'+c.previousElementSibling.id;
const requested=new URLSearchParams(location.search).get('classroom');
function openLesson(){const target=document.getElementById(location.hash.slice(1));if(!target?.classList.contains('classroom-lesson-anchor'))return;for(let p=target.parentElement;p;p=p.parentElement){if(p.tagName==='DETAILS')p.open=true;if(p.id){const b=document.querySelector('button[aria-controls="'+CSS.escape(p.id)+'"]');if(b&&(b.getAttribute('aria-expanded')==='false'||(/^year12_advanced_/.test(file)&&p.hidden&&b.getAttribute('aria-pressed')==='false')))b.click();}}requestAnimationFrame(()=>target.scrollIntoView({block:'center'}));}
window.addEventListener('load',openLesson,{once:true});window.addEventListener('hashchange',openLesson);
const key='sb-srzfbojjtrbmflhsgczt-auth-token';
let cached;try{cached=localStorage.getItem(key)}catch{}
if(cached||requested) void connect();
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
 const members=unwrap(await db.from('students').select('id,username'));
 const member=requested?members.find(m=>m.id===requested):members.length===1?members[0]:null;
 if(!member){say('Choose a classroom from your student dashboard to save online.');return;}
 const rows=unwrap(await db.from('progress').select('lesson_id,completed').eq('student_id',member.id).in('lesson_id',checks.map(lessonId)));
 const done=new Set(rows.filter(r=>r.completed).map(r=>r.lesson_id));
 say('Classroom progress connected · '+member.username+'. Tick a lesson to save it online.');
 for(const c of checks){const id=lessonId(c);c.checked=done.has(id);if(c.checked)c.disabled=true; c.addEventListener('change',async()=>{if(!c.checked||done.has(id))return;c.disabled=true;say('Saving lesson…');try{unwrap(await db.rpc('save_progress',{p_student_id:member.id,p_lesson_id:id,p_topic_id:file,p_completed:true,p_score:null}));done.add(id);say('Lesson saved. A flower has been earned!');}catch{c.checked=false;c.disabled=false;say('Online save failed. Tick the lesson again to retry.');}});}
 }catch{say('Classroom connection unavailable. Local learning still works.');}
}

// Existing Year 12 Advanced notes only. A separate module adds links without touching progress checkboxes.
if(/^year12_advanced_.*_hub\.html$/.test(file))import('./exit-ticket-links.js?v=20261228-exit1').catch(()=>{});


// Only Year 12 Advanced links from the student heatmap open a requested
// skills section. Normal topic starts, notes navigation and progress are unchanged.
if(/^year12_advanced_.*_hub\.html$/.test(file)){
 const skill=new URLSearchParams(location.search).get('practice');
 if(skill){
  const aliases={
   'Supporting extension: rates of change':'Rates of change',
   'Supporting extension: displacement and velocity':'Displacement and velocity',
   'Supporting extension: acceleration':'Acceleration',
   'Supporting extension: applications of integration':'Applications of integration to motion',
   'Sketching transformed sinusoidal graphs':'Sketching sinusoidal graphs',
   'Solving equations in periodic models':'Solving periodic equations',
   'Selecting and evaluating function models':'Selecting and evaluating models'
  };
  const openSkill=()=>{
   const panel=document.getElementById('p2'),tab=document.querySelector('button[data-panel="p2"]');
   const title=Object.hasOwn(aliases,skill)?aliases[skill]:skill;
   const target=[...(panel?.querySelectorAll(':scope > details')||[])].find(d=>d.querySelector('summary')?.textContent.trim().replace(/^\d+\s*·\s*/,'')===title);
   if(!target||!tab)return;
   tab.click();target.open=true;
   requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
  };
  if(document.readyState==='complete')openSkill();else window.addEventListener('load',openSkill,{once:true});
 }
}
