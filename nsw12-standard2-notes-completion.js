(() => {
 const meta=name=>document.querySelector('meta[name="'+name+'"]')?.content;
 const key=meta('viorosa-notes-key'),id=meta('viorosa-notes-id'),legacyId=meta('viorosa-notes-legacy-id')||id;
 const box=document.querySelector('.vm-independent-notes .classroom-lesson-anchor + input[type=checkbox]');
 if(!key||!id||!box)return;
 const flower=box.closest('details')?.querySelector('.vm-phase2-flower');
 const error=document.querySelector('.vm-std12-completion-error');
 function read(){
  try{
   const data=JSON.parse(localStorage.getItem(key));
   const obj=data&&typeof data==='object'&&!Array.isArray(data)?data:{};
   return {...obj,rose:Array.isArray(obj.rose)?obj.rose:[],violet:Array.isArray(obj.violet)?obj.violet:[]};
  }catch{return {rose:[],violet:[]}}
 }
 function render(){if(flower)flower.hidden=!box.checked}
 function sync(){if(!box.dataset.classroomConnected){box.checked=(read().rose.includes(id)||read().rose.includes(legacyId));render()}}
 sync();
 box.addEventListener('change',()=>{
  if(!box.dataset.classroomConnected){
   const state=read();state.rose=state.rose.filter(x=>x!==id&&x!==legacyId);if(box.checked)state.rose.push(id);
   try{localStorage.setItem(key,JSON.stringify(state));if(error)error.hidden=true}
   catch{if(error){error.hidden=false;error.textContent='Progress could not be saved on this device. Please check your browser storage settings.'}}
  }
  render();
 });
 box.addEventListener('vm-classroom-progress',render);
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null)sync()});
 window.addEventListener('pageshow',sync);
})();
