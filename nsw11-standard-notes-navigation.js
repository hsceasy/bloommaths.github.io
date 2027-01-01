(() => {
 const params=new URLSearchParams(location.search), member=params.get('classroom');
 if(member) for(const a of document.querySelectorAll('a[data-vm-std11-route]')){
  const url=new URL(a.getAttribute('href'),document.baseURI);
  if(url.origin!==location.origin)continue;
  url.searchParams.set('classroom',member);a.href=url.href;
 }
 if(!/^year11_standard_[a-z_]+_hub\.html$/.test(location.pathname.split('/').pop()))return;
 const openPanel=id=>{const panel=document.getElementById(id),button=document.querySelector('button[data-panel="'+id+'"]');if(panel&&button&&(panel.hidden||getComputedStyle(panel).display==='none'))button.click()};
 const view=params.get('view');
 const route={'notes':'course-notes','diagnostic':'diagnostic','skills':document.querySelector('button[data-panel="skills"]')?'skills':'practice','exam':'exam'}[view];
 if(route)openPanel(route);
 function openHash(){
  const target=document.getElementById(location.hash.slice(1));
  if(!target?.classList.contains('classroom-lesson-anchor'))return;
  openPanel('course-notes');
  for(let p=target.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
  requestAnimationFrame(()=>target.scrollIntoView({block:'center'}));
 }
 openHash();window.addEventListener('hashchange',openHash);
})();
