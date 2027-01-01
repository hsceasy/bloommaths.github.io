export const sameCourse=(a,b)=>!!a&&!!b&&['country','curriculum','grade'].every(k=>String(a[k])===String(b[k]));
export const directClasses=(state,course,group=null)=>state.classes.filter(c=>c.active&&sameCourse(c,course)&&(!group||group.classes.some(x=>x.id===c.id&&x.can_teach)));
export const linkableClasses=(state,group)=>state.classes.filter(c=>c.owner&&c.active&&sameCourse(c,group.group)&&!group.classes.some(x=>x.id===c.id));
export const templateTargets=(state,template,group=null)=>directClasses(state,template,group).filter(c=>!(template.published_class_ids||[]).includes(c.id));
export function cellPercent(row){const correct=Number(row?.correct),answers=Number(row?.answers),students=Number(row?.students);return Number.isFinite(correct)&&Number.isFinite(answers)&&Number.isFinite(students)&&students>=5&&answers>0&&correct>=0&&correct<=answers?Math.round(100*correct/answers):null;}
export const band=p=>p==null?'':p<60?'low':p<80?'mid':'high';
export function dueISO(value){if(!value)return null;const date=new Date(value+'T23:59:59');if(!Number.isFinite(+date))throw Error('Choose a valid due date.');return date.toISOString();}
export const humanTopic=s=>String(s||'').replace(/(?:_hub)?\.html$/,'').replaceAll('_',' ').replaceAll('-',' ').replace(/^year\d+ (advanced )?/i,'').replace(/\b\w/g,c=>c.toUpperCase());
