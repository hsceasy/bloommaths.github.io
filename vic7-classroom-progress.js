const params=new URLSearchParams(location.search), level='7', topic=document.body.dataset.hub;
const checks=()=>[...document.querySelectorAll('input[data-classroom-vic-lesson]')];
const id=c=>`victoria-preview.html?level=${level}&topic=${topic}#${encodeURIComponent(c.dataset.classroomVicLesson).replace(/'/g,'%27')}`;
function openLesson(){let target;try{target=decodeURIComponent(location.hash.slice(1))}catch{return}const c=checks().find(c=>c.dataset.classroomVicLesson===target);if(!c)return;for(let p=c.parentElement;p;p=p.parentElement){if(p.tagName==='DETAILS')p.open=true;}const notes=[...document.querySelectorAll('#vm-tabs button')].find(b=>/course notes/i.test(b.textContent));if(notes)notes.click();for(let p=c.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;c.scrollIntoView({block:'center'});}
window.addEventListener('load',openLesson,{once:true});openLesson();
// The topic page now verifies the classroom, scopes history, and saves lessons.
