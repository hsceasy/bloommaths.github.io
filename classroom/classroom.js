import {sharedClassrooms} from './co-teacher-workspace.js?v=20270101-cofull1';
import {classroomConfig} from '../classroom-supabase.js';
import {catalog} from './curriculum-catalog.js?v=20261228-advanced-final1';
import {gradeChoices,gradeLabel} from './course-scope.js?v=20270101-class-courses1';
import {createClient} from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
const db=createClient(classroomConfig().url,classroomConfig().key);
const redirectURL=new URL('signin.html',location.href).origin+new URL('signin.html',location.href).pathname;
const $=id=>document.getElementById(id), status=$('status');
const message=t=>{status.textContent=t;status.hidden=false;};
let token='', widget, busy=false, retryAt=0, retryTimer;
const sendButton=$('email-form').querySelector('button');
function syncSend(){clearTimeout(retryTimer);const seconds=Math.max(0,Math.ceil((retryAt-Date.now())/1000));sendButton.disabled=busy||!token||seconds>0;sendButton.textContent=seconds?'Resend in '+seconds+'s':'Send sign-in link';if(seconds)retryTimer=setTimeout(syncSend,1000);}
window.viorosaCaptcha=()=>{widget=window.turnstile.render('#captcha',{sitekey:'0x4AAAAAAGk8J2zkvdUpdrbd',callback:t=>{token=t;syncSend();},'expired-callback':()=>{token='';syncSend();},'error-callback':()=>{token='';syncSend();message('Verification unavailable. Reload to try again.');}});};
const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?onload=viorosaCaptcha&render=explicit';script.async=true;document.head.append(script);
$('email-form').onsubmit=async e=>{e.preventDefault();if(!token||busy||Date.now()<retryAt)return;busy=true;syncSend();try{const {error}=await db.auth.signInWithOtp({email:$('email').value.trim(),options:{emailRedirectTo:redirectURL,captchaToken:token}});if(!error||error.status===429)retryAt=Date.now()+60000;message(error?(error.status===429?'Email sending is temporarily limited. Wait at least a minute before retrying. If the limit persists, try again later.':error.code==='captcha_failed'?'Verification failed. Reload and try again.':'Could not send sign-in link. '+(error.code||'Please try again later.')):'Check your email for the newest sign-in link. Open it in this browser.');}catch{message('Connection unavailable. Try again later.');}finally{busy=false;token='';syncSend();window.turnstile?.reset(widget);}};
async function load(){const {data:{user},error}=await db.auth.getUser();if(error||!user)return;if(user.is_anonymous){message('A student session is active. Use a separate browser profile to sign in as a teacher.');return;}$('teacher-auth').hidden=true;$('teacher-area').hidden=false;const r=await db.from('teachers').select('id,display_name,is_approved').eq('id',user.id).maybeSingle();if(r.error){$('approval').textContent='Could not load account.';return;}if(!r.data){$('profile-form').hidden=false;$('approval').textContent='Create your teacher profile.';}else{$('profile-form').hidden=true;$('approval').textContent=r.data.is_approved?'Teacher profile ready':'Classroom access is not yet enabled. Contact Viorosa support if this persists.';$('classes-area').hidden=!r.data.is_approved;$('collaboration-pilot-card').hidden=true;if(r.data.is_approved){await classes();try{const p=await db.rpc('viorosa_collab_pilot_status',{p_class_id:null});$('collaboration-pilot-card').hidden=!(p.error==null&&p.data?.enabled===true);}catch{}}}}
$('profile-form').onsubmit=async e=>{e.preventDefault();const {data:{user}}=await db.auth.getUser();if(!user||user.is_anonymous)return;const {error}=await db.from('teachers').insert({id:user.id,display_name:$('display').value.trim()});if(error){$('approval').textContent='Could not create profile.';return;}await load();};
async function classes(){const auth=await db.auth.getUser();if(!auth.data.user)return;const r=await db.from('classes').select('id,class_name,class_code,country,curriculum,grade,is_active').eq('teacher_id',auth.data.user.id);const out=$('classes');out.replaceChildren();if(r.error){out.textContent='Could not load classrooms.';return;}const shared=await sharedClassrooms(db);const rows=[...r.data,...shared.rows.filter(c=>!r.data.some(x=>x.id===c.id))].sort((a,b)=>a.class_name.localeCompare(b.class_name));for(const row of rows){const box=document.createElement('section');box.className=row.owner_name?'panel purple':'panel sage';const h=document.createElement('h3');h.textContent=row.class_name;const p=document.createElement('p');p.textContent=`${row.curriculum} · ${gradeLabel(row.curriculum,row.grade)} · ${row.is_active?(row.owner_name?'Shared classroom with '+row.owner_name:'Class code: '+row.class_code):'Archived'+(row.owner_name?' · Shared with '+row.owner_name:'')}`;const link=document.createElement('a');link.className='btn';link.href='dashboard.html?class='+encodeURIComponent(row.id);link.textContent='Open classroom';box.append(h,p,link);out.append(box);}if(!rows.length)out.textContent='No classrooms yet.';}
function gradeOptions(){
 const region=$('curriculum').value,canada=['Ontario','British Columbia'].includes(region);
 const label=region==='NSW'?'Year or course':canada?'Grade':'Year';
 $('class-grade-label').textContent=label;
 const placeholder=new Option('Choose '+label.toLowerCase(),'');placeholder.disabled=true;
 $('grade').replaceChildren(placeholder,...gradeChoices(catalog,region,{includeMixed:false}).map(([g,text])=>new Option(text,g)));
 $('grade').value='';
}
function curriculumOptions(){const regions=$('country').value==='Canada'?['Ontario','British Columbia']:['NSW','Victoria'];$('curriculum').replaceChildren(...regions.map(r=>new Option(r,r)));gradeOptions();}
$('country').onchange=curriculumOptions;$('curriculum').onchange=gradeOptions;curriculumOptions();
$('class-form').onsubmit=async e=>{e.preventDefault();if(!gradeChoices(catalog,$('curriculum').value,{includeMixed:false}).some(([g])=>g===$('grade').value)){$('approval').textContent='Choose a year or course for your new classroom.';$('grade').focus();return;}const b=e.target.querySelector('button');b.disabled=true;try{const {error}=await db.rpc('create_class',{p_class_name:$('class-name').value,p_country:$('country').value,p_curriculum:$('curriculum').value,p_grade:$('grade').value});$('approval').textContent=error?'Could not create classroom. Check the class details and try again.':'Classroom created.';if(!error){e.target.reset();curriculumOptions();await classes();}}finally{b.disabled=false;}};
$('signout').onclick=async()=>{await db.auth.signOut();location.reload();};
const callbackParams=new URLSearchParams(location.hash.slice(1));
const queryParams=new URLSearchParams(location.search);
const callbackError=callbackParams.get('error_code')||queryParams.get('error_code')||callbackParams.get('error')||queryParams.get('error');
$('email-form').hidden=true;
message('Checking your sign-in…');
try {
 const {data,error}=await db.auth.getSession();
 if(error||callbackError) message('This sign-in link could not be completed. Request a fresh link and open the newest email.');
 else if(data.session){status.hidden=true;await load();}
 else message('Enter your email to sign in.');
} catch {message('Unable to check your session. Reload this page to try again.');}
finally {$('email-form').hidden=false;}
