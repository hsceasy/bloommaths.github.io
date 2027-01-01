// Course-specific class routing; existing classes retain their stored grade values.
const orders={11:['working-with-functions','trigonometry-and-measure-of-angles','trigonometric-identities-and-equations','graph-transformations','introduction-to-differentiation','exponential-and-logarithmic-functions','probability-and-data'],
12:['further-graph-transformations-and-modelling','sequences-and-series','differential-calculus','integral-calculus','applications-of-calculus','random-variables','financial-mathematics']};
export const ADVANCED_11_GRADE='11 Advanced', ADVANCED_12_GRADE='12 Advanced';
// NSW senior course identity. Existing plain year values remain mixed-course classes.
const seniorCourses={
 11:[['Standard','standard'],['Advanced','advanced'],['Extension 1','extension1']],
 12:[['Standard 2','standard2'],['Advanced','advanced'],['Extension 1','extension1']]
};
export function seniorCourse(classroom){
 if(!/^nsw$/i.test(String(classroom?.curriculum||'').trim()))return null;
 const m=String(classroom?.grade||'').trim().match(/^(?:year\s*)?(11|12)\s+(?:mathematics\s+)?(standard(?:\s*2)?|advanced|extension\s*1)$/i);
 if(!m)return null;
 const year=Number(m[1]),name=m[2].toLowerCase().replace(/\s+/g,'');
 const course=seniorCourses[year].find(([label])=>label.toLowerCase().replace(/\s+/g,'')===name);
 return course?{year,label:course[0],value:year+' '+course[0],prefix:'year'+year+'_'+course[1]+'_'}:null;
}
export function advancedYear(classroom){
 const s=seniorCourse(classroom);return s?.label==='Advanced'?s.year:null;
}
export function isAdvanced11(classroom){return advancedYear(classroom)===11;}
export function isAdvanced12(classroom){return advancedYear(classroom)===12;}
export function isAdvancedClass(classroom){return advancedYear(classroom)!==null;}
export function advancedTopicOrder(key){const m=String(key).match(/^year(11|12)_advanced_(.+)$/);return m?(orders[m[1]].indexOf(m[2])):999;}
export function gradeValue(classroom){
 const course=seniorCourse(classroom);if(course)return course.value;
 return /10\s*a/i.test(String(classroom?.grade))?'10A':String(classroom?.grade||'').match(/\d+/)?.[0]||'';
}
export function gradeLabel(region,grade){
 const course=seniorCourse({curriculum:region,grade});if(course)return 'Year '+course.year+' Mathematics '+course.label;
 const prefix=['Ontario','British Columbia'].includes(region)?'Grade ':'Year ';
 const g=String(grade).replace(/^(?:year|grade)\s*/i,'');
 return prefix+g+(region==='NSW'&&['11','12'].includes(g)?' (all courses)':'');
}
export function gradeChoices(catalog,region,{includeMixed=true}={}){
 const grades=[...new Set(catalog.filter(t=>t.region===region).map(t=>String(t.grade)))].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
 const choices=[];
 for(const g of grades){
  if(region==='NSW'&&seniorCourses[g]){
   for(const [label,slug] of seniorCourses[g]){
    if(catalog.some(t=>t.region===region&&String(t.grade)===g&&String(t.file).startsWith('year'+g+'_'+slug+'_')))choices.push(g+' '+label);
   }
   if(includeMixed)choices.push(g);
  }else choices.push(g);
 }
 return choices.map(g=>[g,gradeLabel(region,g)]);
}
export function topicsForClass(catalog,region,grade){
 const course=seniorCourse({curriculum:region,grade});
 if(course){
  const topics=catalog.filter(t=>t.region===region&&Number(t.grade)===course.year&&String(t.file).startsWith(course.prefix));
  return course.label==='Advanced'?topics.sort((a,b)=>advancedTopicOrder(a.assessmentTopic)-advancedTopicOrder(b.assessmentTopic)):topics;
 }
 return catalog.filter(t=>t.region===region&&String(t.grade)===String(grade));
}

// Presentation-only labels; assessment topic keys and lesson identifiers stay unchanged.
export function teacherTopicLabel(key,title){
 const raw=String(title||key||'');
 const m=String(key||'').match(/^year(11|12)_(advanced|extension1|standard2?)_(.+?)(?:_hub)?(?:\.html)?$/i);
 if(!m)return raw;
 const [,year,course,slug]=m;
 if(course==='standard'||course==='standard2')return raw;
 const prefix=course==='advanced'?'Advanced':'Extension 1';
 const fallback=slug.replace(/[-_]+/g,' ').replace(/^./,s=>s.toUpperCase());
 const generic=/^(?:(?:Advanced|Extension 1)\s*·\s*)?Year\s*(?:11|12)\s*(?:Math(?:s|ematics)\s*)?(?:Advanced|Extension 1)$/i;
 const topic=generic.test(raw)||raw===String(key)||/^year(?:11|12)_/.test(raw)?fallback:raw;
 return prefix+' · Year '+year+' '+topic;
}
