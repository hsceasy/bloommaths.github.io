import {mathElement,visualElement} from './assessment-format.js?v=20261228-advanced-final1';
const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
export function completedAttempts(rows,assessmentId){
 return (Array.isArray(rows)?rows:[]).filter(t=>t.assessment_id===assessmentId&&t.completed_at).sort((a,b)=>Number(b.attempt_number)-Number(a.attempt_number)||Date.parse(b.completed_at)-Date.parse(a.completed_at));
}
export function renderAttemptHistory(db,rows,{heading=true}={}){
 const root=el('div');root.className='student-attempt-history';
 if(heading)root.append(el('h3','Previous attempts'));
 for(const t of rows){
  const row=el('details');row.className='history-attempt';
  const summary=el('summary',`Attempt ${t.attempt_number} · ${t.score}% · ${new Date(t.completed_at).toLocaleDateString('en-GB')} — Review answers`);
  row.append(summary);const body=el('div');row.append(body);
  row.addEventListener('toggle',async()=>{
   if(!row.open||row.dataset.loaded||row.dataset.loading)return;
   row.dataset.loading='1';body.textContent='Loading answers…';
   try{
    const {data,error}=await db.rpc('student_attempt_review',{p_attempt_id:t.attempt_id});
    if(error||!Array.isArray(data)||!data.length)throw Error('Review unavailable');
    body.replaceChildren();
    for(const q of data){
     const card=el('article');card.className='history-question entry';
     card.append(mathElement('h3',`Question ${q.question_number}: ${q.question_data.prompt}`));
     if(q.question_data.visual)card.append(visualElement(q.question_data.visual));
     const status=el('strong',q.selected_answer==null?'Not answered':q.is_correct?'Correct':'Incorrect');
     status.className=q.is_correct?'review-correct':'review-incorrect';
     status.style.color=q.is_correct?'#285537':'#a03447';
     const answer=id=>q.question_data.options.find(o=>String(o.id)===String(id))?.text||'Not answered';
     card.append(status,mathElement('p','Your answer: '+answer(q.selected_answer)),mathElement('p','Correct answer: '+answer(q.correct_answer)),mathElement('p',q.worked_solution||'No worked solution available.'));body.append(card);
    }
    row.dataset.loaded='1';
   }catch(e){body.textContent='Review unavailable. Close and reopen to retry.';}
   finally{delete row.dataset.loading;}
  });
  root.append(row);
 }
 return root;
}
