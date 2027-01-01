// Load the existing teacher-bank diagnostic, without randomly sampling practice variants.
export function topicDiagnostic(rows,topic){return rows.filter(q=>q.topic===topic&&q.section==='diagnostic');}
const normal=s=>String(s||'').toLowerCase().replace(/[’‘]/g,"'").replace(/[.!?]/g,'').trim();
export function isNotLearned(text){return /^(?:i (?:don'?t|do not) know(?: the answer)?(?: yet)?|i (?:haven'?t|have not) (?:learnt|learned|studied|covered) (?:this|it)(?: yet)?|not (?:sure|learned|learnt)(?: yet)?|not yet)$/.test(normal(text));}
export function snapshotQuestion(q,diagnostic=false){
 const options=q.options.map(o=>({...o}));
 if(diagnostic&&!options.some(o=>isNotLearned(o.text))){
  let next=options.length+1;while(options.some(o=>String(o.id)===String(next)))next++;const id=String(next);
  options.push({id,text:"I haven't learned this yet"});
 }
 return {type:'multiple_choice',prompt:q.prompt,options,...(q.skill?{skill:q.skill}:{}),...(q.visual?{visual:q.visual}:{}),...(q.lesson?{lesson:q.lesson}:{}),...(q.difficulty?{difficulty:q.difficulty}:{}),...(diagnostic?{diagnostic:true}:{})};
}
