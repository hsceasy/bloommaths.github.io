import {exitTickets} from './exit-ticket-catalog.js?v=20261228-exit1';
function links(){
 const here=location.pathname,member=new URLSearchParams(location.search).get('classroom');
 const relevant=exitTickets.filter(l=>[l.href,l.id].some(path=>new URL(path,document.baseURI).pathname===here));
 for(const l of relevant){
  const anchor=document.getElementById(l.id.split('#')[1]),label=anchor?.closest('label');
  if(!label||label.dataset.exitTicketLink)continue;
  label.dataset.exitTicketLink='1';
  const a=document.createElement('a'),url=new URL('../advanced-exit-tickets.html',import.meta.url);
  url.searchParams.set('lesson',l.id);if(member)url.searchParams.set('classroom',member);
  a.href=url.href;a.textContent='Independent exit tickets · 3 levels';a.className='vm-exit-ticket-link';
  a.style.cssText='display:inline-block;margin:8px 0 14px;padding:8px 14px;border-radius:8px;background:#e9e1f1;border:1px solid #c8b8d8;color:#574569;font-weight:650;text-decoration:none;font-size:.9rem';
  label.after(a);
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',links,{once:true});else links();
