
(()=>{const mode=document.body.dataset.vmRoute||'hub', tabs={'notes':'1','practice':'4','mistakes':'2','exam':'3','lesson':'1'}, params=new URLSearchParams(location.search), c=params.get('classroom');function carry(href){const u=new URL(href,document.baseURI);if(c)u.searchParams.set('classroom',c);return u.href}
for(const a of document.querySelectorAll('nav.nav a,.vm-linked-back,.vm-lesson-link'))a.href=carry(a.getAttribute('href'));
const target=location.hash&&document.getElementById(location.hash.slice(1));let tab=tabs[mode];if(!tab&&target?.classList.contains('classroom-lesson-anchor'))tab='1';if(tab){document.querySelectorAll('.hub-tab').forEach(p=>p.hidden=p.id!=='tab-'+tab);document.querySelector('nav.nav a[data-tab="'+tab+'"]')?.setAttribute('aria-current','page')}
if(target?.classList.contains('classroom-lesson-anchor'))for(let p=target.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
if(mode==='lesson'){const lessons=[...document.querySelectorAll('#tab-1 .lesson-fold')];lessons.forEach((x,i)=>{x.hidden=i!==0;if(i===0)x.open=true});document.querySelector('#p0>.vm-lesson-link')?.remove();document.querySelector('#p0>h2').textContent='Algebraic techniques';}
if(mode==='notes'&&params.has('lesson')){const n=Number(params.get('lesson'));const l=document.querySelectorAll('#tab-1 .lesson-fold')[n];if(l){l.open=true;setTimeout(()=>l.scrollIntoView({block:'start'}),100)}}
if(mode==='practice'&&params.has('skill')){const skill=params.get('skill');const fold=[...document.querySelectorAll('.vm-skill-fold')].find(x=>x.querySelector('summary').textContent===skill);if(fold)fold.open=true}
window.MathJax?.typesetPromise?.().catch(()=>{});
})();
