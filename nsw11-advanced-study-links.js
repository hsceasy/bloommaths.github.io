(()=>{const c=new URLSearchParams(location.search).get('classroom');if(!c)return;for(const a of document.querySelectorAll('a[data-vm-study-link]')){const u=new URL(a.getAttribute('href'),document.baseURI);if(u.origin===location.origin){u.searchParams.set('classroom',c);a.href=u.href;}}})();

if(/(?:\/maths-advanced\/year-11\/|\/year11_advanced_)/.test(location.pathname)){
 import(new URL('classroom/exit-ticket-links.js?v=20261228-exit1',document.baseURI).href).catch(()=>{});
}
