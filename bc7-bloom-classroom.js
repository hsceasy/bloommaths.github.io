// Connect only verified active British Columbia Grade 7 memberships. New evidence is scoped
// to the stable student ID; never import previous guest browser history.
import {captureItems} from './bc7-bloom-evidence-map.js?v=bloom20261219';
const authKey='sb-srzfbojjtrbmflhsgczt-auth-token';
const localPrefix='vm.bloom.bc7.guest-evidence';
function memoryStore(){let m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),get length(){return m.size},key:i=>[...m.keys()][i]??null};}
function scoped(store,prefix){const keys=()=>Array.from({length:store.length},(_,i)=>store.key(i)).filter(k=>k?.startsWith(prefix)).map(k=>k.slice(prefix.length));return {getItem:k=>store.getItem(prefix+k),setItem:(k,v)=>store.setItem(prefix+k,v),removeItem:k=>store.removeItem(prefix+k),get length(){return keys().length},key:i=>keys()[i]??null};}
function guest(topic){
 return {member:null,storage:window.localStorage,session:window.sessionStorage,completed:[],
  publish(rows){try{const data=JSON.parse(localStorage.getItem(localPrefix)||'{}')||{},date=new Date().toISOString();for(const item of captureItems(topic,rows))data[topic+'|'+item.id]={...item,topic,date};const kept=Object.entries(data).sort((a,b)=>String(b[1].date).localeCompare(String(a[1].date))).slice(0,4000);localStorage.setItem(localPrefix,JSON.stringify(Object.fromEntries(kept)));}catch{}return Promise.resolve();},complete(){return Promise.resolve(true);},record(){return Promise.resolve();}};
}
export async function connectBC(data,params){
 const topic=data.topic;
 let cached=false;try{cached=!!localStorage.getItem(authKey);}catch{}
 if(!cached&&!params.has('classroom'))return guest(topic);
 const main=document.querySelector('main');const banner=document.createElement('p');banner.setAttribute('role','status');banner.style.cssText='padding:12px 16px;margin:12px 0;background:#e9eee3;border-radius:8px;color:#344738';main?.before(banner);
 const say=t=>banner.textContent=t;
 say('Connecting classroom learning…');
 const unavailable=()=>{const a=document.createElement('a');a.href='classroom/student.html';a.textContent=' · Return to your classroom';banner.append(a);return {blocked:true,member:null,storage:memoryStore(),session:memoryStore(),completed:[],publish:()=>Promise.resolve(),complete:()=>Promise.resolve(false),record:()=>Promise.resolve()}};
 try{
  const {classroomConfig}=await import('./classroom-supabase.js');
  const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  const db=createClient(classroomConfig().url,classroomConfig().key),unwrap=r=>{if(r.error)throw r.error;return r.data};
  const user=unwrap(await db.auth.getUser()).user;
  if(!user?.is_anonymous){
   if(params.has('classroom')){say('Sign in to your student account to save learning online.');return unavailable();}
   banner.remove();return guest(topic);
  }
  const members=unwrap(await db.from('students').select('id,username,class_id'));
  if(!members.length){say('Sign in to your classroom again to save learning.');return unavailable();}
  const classes=unwrap(await db.from('classes').select('id,curriculum,grade,is_active').in('id',members.map(m=>m.class_id)));
  const eligible=new Set(classes.filter(c=>c.is_active&&/^(BC|British Columbia)$/i.test(c.curriculum)&&/^(?:(?:year|grade)\s*)?7$/i.test(String(c.grade).trim())).map(c=>c.id));
  const choices=members.filter(m=>eligible.has(m.class_id)),requested=params.get('classroom');
  const member=requested?choices.find(m=>m.id===requested):choices.length===1?choices[0]:null;
  if(!member){say('Open the British Columbia Grade 7 course from your student dashboard to save learning online.');return unavailable();}
  const prefix='vm.classroom.bc7.'+user.id+'.'+member.id+'.';
  const storage=scoped(localStorage,prefix),session=scoped(sessionStorage,prefix);
  const topicId=data.hub,lessonIds=data.lessonIds;
  let completed=null;try{const rows=unwrap(await db.from('progress').select('lesson_id,completed').eq('student_id',member.id).eq('topic_id',topicId));completed=rows.filter(r=>r.completed).map(r=>lessonIds.indexOf(r.lesson_id)+1).filter(n=>n>0);}catch{}
  say('Classroom learning connected · '+member.username+'. New answers personalise Daily Bloom.');
  const back=document.createElement('a');back.textContent=' · My classroom';back.href='classroom/student.html?membership='+encodeURIComponent(member.id);banner.append(back);
  let queue=Promise.resolve();
  function publish(rows){
   const items=captureItems(topic,rows);if(!items.length)return Promise.resolve();
   // Never send prompts, choices or submitted answer text.
   queue=queue.catch(()=>{}).then(async()=>{
    for(let i=0;i<items.length;i+=100){const result=unwrap(await db.rpc('student_record_bloom_evidence',{p_student_id:member.id,p_topic:topic,p_items:items.slice(i,i+100)}));if(!result?.success)throw Error('Evidence not saved');}
   }).catch(()=>say('Learning evidence could not be saved online. Your course still works.'));
   return queue;
  }
  async function complete(n){
   if(!Number.isInteger(Number(n))||!lessonIds[Number(n)-1])return false;
   try{unwrap(await db.rpc('save_progress',{p_student_id:member.id,p_lesson_id:lessonIds[Number(n)-1],p_topic_id:topicId,p_completed:true,p_score:null}));return true;}
   catch{say('Lesson could not be saved online. Tick it again to retry.');return false;}
  }
  async function record(type,score,total){
   if(!['diagnostic','exam'].includes(type)||!Number.isFinite(score)||!Number.isFinite(total)||total<=0||score<0||score>total)return;
   try{unwrap(await db.rpc('record_assessment',{p_student_id:member.id,p_assessment_id:topicId+'#'+(type==='exam'?'custom_test':'diagnostic'),p_assessment_type:type==='exam'?'custom_test':'diagnostic',p_score:Math.round(10000*score/total)/100}));}
   catch{say('Online assessment score could not be saved. Local results are retained.');}
  }
  function leave(){document.querySelector('main')?.setAttribute('hidden','');location.href='classroom/join.html';}
  db.auth.onAuthStateChange?.((event,s)=>{if(event==='SIGNED_OUT'||(s?.user?.id&&s.user.id!==user.id))leave();});
  window.addEventListener('pageshow',e=>{if(e.persisted){document.querySelector('main')?.setAttribute('hidden','');location.reload();}});
  return {member,storage,session,completed,publish,complete,record};
 }catch{say('Classroom connection unavailable. New answers cannot sync until you reconnect.');return unavailable();}
}
