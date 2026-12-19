// Ontario Grades 8–12. No anonymous sign-up or upload of existing local history.
const file=location.pathname.split('/').pop();
const hub=document.querySelector('main');
const checks=[...document.querySelectorAll('input[data-lesson],input[data-complete]')].filter(c=>c.closest('details[id],article[id]')); 
// NSW Year 7 moved to dedicated pages; retain existing classroom assignment IDs.
const year7Topic=/^year7_(algebraic_techniques|angle_relationships|data_analysis|data_classification_and_visualisation|equations|fdp|integers|linear_relationships|measurement|probability|properties_of_geometrical_figures|ratios_rates)_(?:hub|notes|lesson-\d+|direction-and-magnitude|number-lines-and-ordering|adding-integers|subtracting-integers|directed-number-sentences|multiplying-integers|dividing-integers|grouping-symbols-and-powers|mixed-operations|problem-solving-and-digital-checks)\.html$/.exec(file);
const topicFile=hub?.dataset.vmOriginHub|| (year7Topic?'year7_'+year7Topic[1]+'_hub.html':file);
const lessonId=c=>topicFile+'#'+c.closest('details[id],article[id]').id;
const requested=new URLSearchParams(location.search).get('classroom');
function openLesson(){const target=document.getElementById(location.hash.slice(1));if(!target||!target.matches('details,article'))return;const panel=target.closest('section');const button=panel?.id?document.querySelector('button[aria-controls="'+CSS.escape(panel.id)+'"]'):document.querySelector('[data-tab="0"]');if(button&&panel?.hidden)button.click();if(target.matches('details'))target.open=true;else if(target.hidden){const card=document.querySelector('button[aria-controls="'+CSS.escape(target.id)+'"]');if(card)card.click();else target.hidden=false;}target.scrollIntoView({block:'start'});}
if(document.readyState==='complete')openLesson();else window.addEventListener('load',openLesson,{once:true});window.addEventListener('hashchange',openLesson);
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
 const rows=checks.length?unwrap(await db.from('progress').select('lesson_id,completed').eq('student_id',member.id).in('lesson_id',checks.map(lessonId))):[];
 const done=new Set(rows.filter(r=>r.completed).map(r=>r.lesson_id));
 say('Classroom progress connected · '+member.username+'. Tick a lesson to save it online.');
 for(const c of checks){const id=lessonId(c);c.checked=done.has(id);const card=document.querySelector('[data-mini="'+c.dataset.lesson+'"]');if(card)card.dataset.complete=String(c.checked);if(c.checked)c.disabled=true; c.addEventListener('change',async()=>{if(!c.checked||done.has(id))return;c.disabled=true;say('Saving lesson…');try{unwrap(await db.rpc('save_progress',{p_student_id:member.id,p_lesson_id:id,p_topic_id:topicFile,p_completed:true,p_score:null}));done.add(id);say('Lesson saved. A flower has been earned!');}catch{c.checked=false;c.disabled=false;say('Online save failed. Tick the lesson again to retry.');}});}
 }catch{say('Classroom connection unavailable. Local learning still works.');}
}
