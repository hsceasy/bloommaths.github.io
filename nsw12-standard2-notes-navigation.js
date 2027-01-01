(() => {
 const params=new URLSearchParams(location.search),member=params.get('classroom');
 if(member) for(const a of document.querySelectorAll('a[data-vm-std12-route]')){
  const url=new URL(a.getAttribute('href'),document.baseURI);
  if(url.origin!==location.origin)continue;
  url.searchParams.set('classroom',member);a.href=url.href;
 }
 if(!/^year12_standard2_[a-z_]+_hub\.html$/.test(location.pathname.split('/').pop()))return;
 const find=value=>document.querySelector('button[data-panel="'+value+'"],button[data-vm-primary="'+value+'"]');
 const openView=view=>{
  const key={notes:find('notes')?'notes':'course-notes',diagnostic:'diagnostic',skills:'practice',exam:'exam'}[view];
  if(!key)return;
  const b=find(key);if(b&&b.getAttribute('aria-pressed')!=='true')b.click();
 };
 if(params.get('view'))openView(params.get('view'));
 function openHash(){
  const target=document.getElementById(location.hash.slice(1));
  if(!target?.classList.contains('classroom-lesson-anchor'))return;
  openView('notes');
  for(let p=target.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
  requestAnimationFrame(()=>target.scrollIntoView({block:'center'}));
 }
 openHash();window.addEventListener('hashchange',openHash);
})();
