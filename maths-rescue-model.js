// A readiness check is a suggestion, not a diagnostic score or evidence of mastery.
export function suggestions(topics, answers) {
  return topics.filter(topic => answers[topic.id] !== topic.check.answer);
}
export function grade(question, selected) {
  return {correct:selected === question.answer, known:selected !== "__unsure", answer:question.answer, explanation:question.explanation};
}
export function parseRoute(topics, hash) {
  const route=String(hash||"").replace(/^#/,"");
  if(route==="start")return {page:"start"};
  const [id,lesson,...other]=route.split("/");
  const topic=topics.find(t=>t.id===id);
  if(!topic||other.length)return {page:"home"};
  if(!lesson)return {page:"topic",topic};
  const selected=topic.lessons.find(l=>l.id===lesson);
  return selected?{page:"lesson",topic,lesson:selected}:{page:"topic",topic};
}
