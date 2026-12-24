import {MODULES,START} from './constants.js';
import {daysBetween,promptFor} from './lib.js';
import {END} from './clock.js';

export const BUDGETS=[10,20,40];
export const EXERCISES={
 rawmic:{fields:['Opening / key message','Example or supporting story','What to improve next time'],rubric:'Clarity, structure and confidence',tips:['Explain a single idea in three parts.','Use an example and a clear conclusion.','Deliver a concise professional pitch.','Speak extemporaneously and evaluate your delivery.']},
 coderecall:{fields:['Recall the concept without notes','Example, code or trade-off','Mistake / concept to revisit'],rubric:'Independent recall and accuracy',tips:['Recall fundamentals before checking notes.','Compare alternatives and explain trade-offs.','Solve a practical engineering scenario.','Teach the concept and challenge your assumptions.']},
 mindforge:{fields:['Your initial reasoning','Counterargument or missing evidence','Revised conclusion'],rubric:'Evidence, logic and consideration of alternatives',tips:['Separate facts from assumptions.','Argue both sides fairly.','Test a competing explanation.','State uncertainty and a falsifiable conclusion.']},
 lifeframes:{fields:['A moment worth remembering','How you felt / what it meant','A detail you want to keep'],rubric:'Specificity and meaningful reflection',tips:['Notice one small detail.','Reflect on why it matters.','Connect the moment to a broader lesson.','Capture what future you would want to remember.']},
 leadlab:{fields:['Situation and stakeholders','Your response / conversation plan','Follow-up and success criteria'],rubric:'Empathy, clarity and accountability',tips:['Identify the problem and listen.','Outline a constructive conversation.','Balance team and delivery constraints.','Create a follow-up plan and measurable outcome.']},
 ink365:{fields:['Draft your piece','Revision: what changed?','One word, grammar or style lesson'],rubric:'Clarity, structure and purposeful revision',tips:['Write a concise first draft.','Revise for clarity and flow.','Adapt tone for a professional audience.','Edit a polished piece for publication.']},
 ideagym:{fields:['Problem and audience','Three distinct ideas','Best candidate: test and constraints'],rubric:'Originality, diversity and feasibility',tips:['Generate three genuinely different ideas.','Compare feasibility and value.','Design a small experiment.','Propose evidence that would invalidate your idea.']},
 decisionvault:{fields:['Decision and alternatives','Evidence, assumptions and expected outcome','Follow-up: what actually happened or when to review'],rubric:'Trade-off reasoning and outcome reflection',tips:['List alternatives before choosing.','Identify assumptions and risks.','Make an explicit prediction.','Revisit a past decision and update your reasoning.']},
 moneymind:{fields:['Expense or savings amount (optional INR)','Category / reason','Reflection or next savings action'],rubric:'Awareness and intentional financial choices',tips:['Record one spending insight.','Compare a need and a want.','Reflect on a recurring expense.','Review progress toward a realistic savings goal.']},
 comfortbreak:{fields:['Small, safe challenge','What you actually did','How it felt / next step'],rubric:'Appropriate challenge, follow-through and reflection',tips:['Pick a comfortable stretch.','Initiate a short conversation or ask a question.','Practise constructive feedback.','Take a meaningful, safe social step.']}
};
export function difficulty(date){
 const month=Number(date.slice(5,7));return Math.min(3,Math.max(0,Math.floor((month-1)/3)||0));
}
export const LEVELS=['Foundation','Intermediate','Advanced','Mastery'];
export function exerciseFor(id,date){const spec=EXERCISES[id];if(!spec)return null;const level=difficulty(date);return {...spec,level:LEVELS[level],instruction:spec.tips[level],prompt:promptFor(id,date)}}
const HEADER='ARC365 EXERCISE v1\n';
export function encodeExercise(id,fields,rating,note){
 const spec=EXERCISES[id];if(!spec)throw Error('Unknown exercise');
 const clean=spec.fields.map((_,i)=>String(fields[i]||'').trim().slice(0,850));
 const score=Number(rating);const payload={fields:clean,rating:Number.isInteger(score)&&score>=1&&score<=5?score:null,note:String(note||'').trim().slice(0,2200)};let encoded=HEADER+JSON.stringify(payload);while(encoded.length>12000){if(payload.note.length)payload.note=payload.note.slice(0,Math.floor(payload.note.length*.8));else payload.fields=payload.fields.map(f=>f.slice(0,Math.floor(f.length*.8)));encoded=HEADER+JSON.stringify(payload)}return encoded;
}
export function decodeExercise(note){
 const raw=String(note||'');if(!raw.startsWith(HEADER))return {fields:['','',''],rating:null,note:raw,structured:false};
 try{const p=JSON.parse(raw.slice(HEADER.length));if(!Array.isArray(p.fields)||p.fields.length!==3||p.fields.some(f=>typeof f!=='string')||typeof p.note!=='string')throw Error();return {fields:p.fields,rating:Number.isInteger(p.rating)&&p.rating>=1&&p.rating<=5?p.rating:null,note:p.note,structured:true}}catch{return {fields:['','',''],rating:null,note:raw,structured:false}}
}
export function readableNote(id,note){const p=decodeExercise(note);if(!p.structured)return p.note;return [...p.fields.map((f,i)=>f?(EXERCISES[id]?.fields[i]||'Response')+': '+f:''),p.note,p.rating?'Self-assessment: '+p.rating+'/5':''].filter(Boolean).join('\n');}
export function officialEntries(entries,today=END){return entries.filter(e=>e.status==='done'&&e.entry_date>=START&&e.entry_date<=END&&e.entry_date<=today&&MODULES.some(m=>m.id===e.module_id))}
export function moduleProgress(entries,id,today=END){
 const list=officialEntries(entries,today).filter(e=>e.module_id===id).sort((a,b)=>a.entry_date.localeCompare(b.entry_date));
 const rated=list.map(e=>({date:e.entry_date,rating:decodeExercise(e.note).rating})).filter(e=>e.rating!==null);
 const current=rated.length?Math.round(rated.slice(-3).reduce((n,e)=>n+e.rating,0)/Math.min(3,rated.length)*20):null;
 const baseline=rated.length?rated[0].rating*20:null;
 const latest=list.at(-1);
 const gap=rated.at(-1)?.rating>=4?7:rated.at(-1)?.rating===3?3:1;
 return {count:list.length,baseline,current,rated:rated.length,last:latest?.entry_date||null,recallDue:!latest||daysBetween(latest.entry_date,today)>=gap};
}
export function growthIndex(entries,today){const scores=MODULES.map(m=>moduleProgress(entries,m.id,today)).filter(p=>p.current!==null);return {score:scores.length?Math.round(scores.reduce((n,p)=>n+p.current,0)/scores.length):null,coverage:scores.length};}
export function dailyPlan(entries,today,budget,priorityIds=[]){
 if(!BUDGETS.includes(budget))budget=20;
 const accepted=officialEntries(entries,today);
 const done=new Set(accepted.filter(e=>e.entry_date===today).map(e=>e.module_id));
 let available=Math.max(0,budget-MODULES.filter(m=>done.has(m.id)).reduce((n,m)=>n+m.minutes,0));
 const candidates=MODULES.filter(m=>!done.has(m.id)).map((m,i)=>{
 const p=moduleProgress(accepted,m.id,today);const age=p.last?daysBetween(p.last,today):365;
 const interval=m.frequency==='daily'?1:m.frequency==='weekly'?7:14;
 const due=m.id==='coderecall'?p.recallDue:age>=interval;
 return {module:m,rank:(due?20:0)+(priorityIds.includes(m.id)?15:0)+(m.frequency==='daily'?6:0)+Math.min(age,30)/10+(p.current!==null&&p.current<60?3:0)-i/100,reason:priorityIds.includes(m.id)?'Your priority':m.id==='coderecall'&&p.recallDue?'Recall due':due?'Ready to practise':'Variety'};
 }).sort((a,b)=>b.rank-a.rank);
 const plan=[];for(const item of candidates){if(item.module.minutes<=available){plan.push(item);available-=item.module.minutes}}
 return {items:plan,minutes:plan.reduce((n,x)=>n+x.module.minutes,0),remaining:available};
}
export function periodReport(entries,today,period='month'){
 const end=today>END?END:today<START?START:today;let start=START;
 if(period==='week'){const d=new Date(end+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-6);start=d.toISOString().slice(0,10)}
 if(period==='month')start=end.slice(0,7)+'-01';
 if(period==='quarter')start=end.slice(0,4)+'-'+String(Math.floor((Number(end.slice(5,7))-1)/3)*3+1).padStart(2,'0')+'-01';
 if(start<START)start=START;
 const list=officialEntries(entries,today).filter(e=>e.entry_date>=start&&e.entry_date<=end);
 const modules=MODULES.map(m=>({name:m.name,...moduleProgress(list,m.id,end)}));
 return {start,end,sessions:list.length,days:new Set(list.map(e=>e.entry_date)).size,minutes:list.reduce((n,e)=>n+Number(e.minutes||0),0),modules};
}
