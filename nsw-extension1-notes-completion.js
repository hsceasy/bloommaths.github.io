(() => {
 const key=document.querySelector('meta[name="viorosa-notes-key"]')?.content;
 const box=document.querySelector('#p0 .ext-complete[data-i]');
 if(!key||!box)return;
 const i=Number(box.dataset.i),flower=box.closest('details')?.querySelector('.vm-lesson-flower');
 const error=document.querySelector('.vm-ext1-completion-error');
 const read=()=>{try{const a=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(a)?a:[]}catch{return []}};
 const render=()=>{if(flower)flower.hidden=!box.checked};
 const sync=()=>{if(!box.dataset.classroomConnected){box.checked=read().includes(i);render()}};
 sync();
 box.addEventListener('change',()=>{
  if(!box.dataset.classroomConnected){
   const a=read().filter(x=>x!==i);if(box.checked)a.push(i);
   try{localStorage.setItem(key,JSON.stringify(a));if(error)error.hidden=true}
   catch{if(error){error.hidden=false;error.textContent='Progress could not be saved on this device.'}}
  }
  render();
 });
 box.addEventListener('vm-classroom-progress',render);
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null)sync()});
 window.addEventListener('pageshow',sync);
})();
