/* Local-only practice history. No network requests. */
(function(root){'use strict';
const clone=x=>JSON.parse(JSON.stringify(x));
function create(storage,key='viorosa.naplan.year7.v1',clock=()=>Date.now()){
 function read(){const raw=storage.getItem(key);if(!raw)return {version:1,active:null,history:[]};const s=JSON.parse(raw);if(s.version!==1||!Array.isArray(s.history))throw Error('Unsupported saved progress');return s;}
 function write(s){storage.setItem(key,JSON.stringify(s));}
 function active(s){if(!s.active)throw Error('No active test');return s.active;}
 function start(questions){const s=read();if(s.active)throw Error('Resume or discard the existing test first');if(!Array.isArray(questions)||!questions.length||new Set(questions.map(q=>q.id)).size!==questions.length)throw Error('Invalid questions');s.active={id:String(clock())+'-'+Math.random().toString(36).slice(2),startedAt:clock(),questions:clone(questions),responses:{},index:0,elapsedMs:0};write(s);return clone(s.active);}
 function save(id,response,index,elapsedMs){const s=read(),a=active(s);if(!a.questions.some(q=>q.id===id))throw Error('Unknown question');if(response===undefined)delete a.responses[id];else a.responses[id]=clone(response);position(a,index,elapsedMs);write(s);return clone(a);}
 function position(a,index,elapsedMs){if(index!==undefined){if(!Number.isInteger(index)||index<0||index>=a.questions.length)throw Error('Invalid index');a.index=index;}if(elapsedMs!==undefined){if(!Number.isFinite(elapsedMs)||elapsedMs<a.elapsedMs)throw Error('Invalid elapsed time');a.elapsedMs=elapsedMs;}}
 function checkpoint(index,elapsedMs){const s=read(),a=active(s);position(a,index,elapsedMs);write(s);return clone(a);}
 function finish(mark){if(typeof mark!=='function')throw Error('Supply interface marking function');const s=read(),a=active(s);const strands={},results=a.questions.map(q=>{const response=a.responses[q.id];const answered=response!==undefined&&response!==null&&!(typeof response==='string'&&!response.trim())&&!(Array.isArray(response)&&(!response.length||response.every(x=>x==null||x==='')));const correct=answered?mark(q,clone(response)):false;if(typeof correct!=='boolean')throw Error('Marker must return boolean');const stat=strands[q.strand]??={total:0,correct:0,unanswered:0};stat.total++;stat.correct+=Number(correct);stat.unanswered+=Number(!answered);return {question:q,response:answered?response:null,status:!answered?'unanswered':correct?'correct':'incorrect'};});const record={...a,finishedAt:clock(),score:results.filter(r=>r.status==='correct').length,total:results.length,strands,results};s.history.unshift(record);s.active=null;write(s);return clone(record);}
 function discard(){const s=read();s.active=null;write(s);}
 function remove(id){const s=read();s.history=s.history.filter(x=>x.id!==id);write(s);}
 return {start,save,checkpoint,finish,discard,remove,resume:()=>clone(read().active),history:()=>clone(read().history),review:id=>{const r=read().history.find(x=>x.id===id);return r?clone(r):null;},clear:()=>storage.removeItem(key)};
}
root.ViorosaNaplanProgress={create};
})(typeof window!=='undefined'?window:globalThis);
