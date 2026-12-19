// Read-only classroom dashboard: the saved five-question challenge is the
// source of truth, just as it is for the teacher's weekly participation view.
const $=id=>document.getElementById(id);
const dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const firstOfMonth=d=>new Date(d.getFullYear(),d.getMonth(),1,12);
const monthFromKey=k=>new Date(Number(k.slice(0,4)),Number(k.slice(5,7))-1,1,12);
export function completedDates(payload){
 const dates=new Set();
 for(const [date,record] of Object.entries(payload?.days||{})){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date))continue;
  const [y,m,d]=date.split('-').map(Number), parsed=new Date(y,m-1,d,12);
  if(dateKey(parsed)!==date)continue;
  if(record?.finished===true&&Array.isArray(record.answers)&&record.answers.length===5)dates.add(date);
 }
 return dates;
}
export function monthCells(month,dates,today){
 const year=month.getFullYear(),m=month.getMonth();
 const leading=(new Date(year,m,1,12).getDay()+6)%7;
 const days=new Date(year,m+1,0,12).getDate();
 return {leading,days:Array.from({length:days},(_,i)=>{
  const d=i+1,key=dateKey(new Date(year,m,d,12));
  return {day:d,key,earned:dates.has(key),future:key>today,today:key===today};
 })};
}
let request=0,currentMembership=null;
export async function showStudentBloom(db,member){
 const root=$('student-bloom');if(!root)return;
 const seq=++request,c=member?.classroom;
 const grade=Number(String(c?.grade||'').trim().replace(/^(?:year|grade)\s*/i,''));
 const region=/^(BC|British Columbia)$/i.test(String(c?.curriculum).trim())?'bc':/^(ON|Ontario)$/i.test(String(c?.curriculum).trim())?'on':/^(VIC|Victoria)$/i.test(String(c?.curriculum).trim())?'vic':/^(NSW|New South Wales)$/i.test(String(c?.curriculum).trim())?'nsw':null;
 const eligible=!!(c?.is_active&&region&&[7,8].includes(grade));
 root.hidden=!eligible;$('bloom-garden-shortcut').hidden=!eligible;
 const status=$('student-bloom-status'),total=$('student-bloom-total'),calendar=$('student-bloom-calendar'),cells=$('student-bloom-days'),retry=$('student-bloom-retry'),link=$('daily-bloom-link');
 // Immediately remove previous class data so it never flashes on a class switch.
 cells.replaceChildren();calendar.hidden=true;retry.hidden=true;total.textContent='';status.textContent='';link.href='../daily-bloom.html';
 currentMembership=eligible?member.id:null;
 if(!eligible)return;
 link.href='../daily-bloom.html?classroom='+encodeURIComponent(member.id);
 link.textContent='Open Daily Bloom';
 status.textContent='Loading your flowers…';
 retry.onclick=()=>showStudentBloom(db,member);
 try{
  const {data,error}=await db.from('daily_bloom_state').select('payload').eq('student_id',member.id).eq('storage_key','vm.daily.'+region+grade+'.v1').maybeSingle();
  if(seq!==request||currentMembership!==member.id)return;
  if(error)throw error;
  if(typeof window.vmBloomArt!=='function'||!Array.isArray(window.vmBloomFlowers))throw Error('Flower illustrations unavailable');
  const dates=completedDates(data?.payload),now=new Date(),today=dateKey(now),currentMonth=firstOfMonth(now);
  const earliest=[...dates].sort()[0];
  const firstMonth=earliest&&monthFromKey(earliest)<currentMonth?monthFromKey(earliest):currentMonth;
  let month=currentMonth;
  total.textContent=dates.size+' flower'+(dates.size===1?'':'s')+' planted';
  link.textContent=dates.has(today)?'Review today’s Bloom':'Start today’s Bloom';
  status.textContent=dates.size?'': 'Your first flower is waiting to grow.';
  calendar.hidden=false;
  const prev=$('student-bloom-prev'),next=$('student-bloom-next');
  function render(){
   if(seq!==request)return;
   $('student-bloom-month').textContent=month.toLocaleDateString('en-AU',{month:'long',year:'numeric'});
   prev.disabled=month<=firstMonth;next.disabled=month>=currentMonth;
   const model=monthCells(month,dates,today),fragment=document.createDocumentFragment();
   for(let i=0;i<model.leading;i++){const blank=document.createElement('span');blank.setAttribute('aria-hidden','true');fragment.append(blank);}
   for(const d of model.days){
    const tile=document.createElement('div');tile.className='student-flower-day'+(d.earned?' earned':'')+(d.today?' today':'')+(d.future?' future':'');
    const name=d.earned?window.vmBloomFlowers[d.day-1][0]:d.future?'Upcoming day':'No flower yet';
    tile.setAttribute('aria-label',d.key+': '+name);tile.title=name;
    if(d.today)tile.setAttribute('aria-current','date');
    const art=document.createElement('div');art.className='student-flower-art';
    // Markup comes only from Viorosa’s local, approved flower illustration
    // library; no database text is interpolated into markup.
    art.innerHTML=window.vmBloomArt(d.day,d.earned,false);
    const number=document.createElement('span');number.textContent=String(d.day);
    tile.append(art,number);fragment.append(tile);
   }
   cells.replaceChildren(fragment);
  }
  prev.onclick=()=>{if(month>firstMonth){month=new Date(month.getFullYear(),month.getMonth()-1,1,12);render();}};
  next.onclick=()=>{if(month<currentMonth){month=new Date(month.getFullYear(),month.getMonth()+1,1,12);render();}};
  render();
 }catch{
  if(seq!==request)return;
  calendar.hidden=true;status.textContent='Your garden could not be loaded. Try again to retrieve your saved flowers.';retry.hidden=false;
 }
}
