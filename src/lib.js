import {MODULES, START} from './constants.js';
import {END} from './clock.js';
export function dayKey(value=new Date()){const d=value instanceof Date?value:new Date(value);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
export function daysBetween(a,b){const utc=s=>Date.UTC(...s.split('-').map((n,i)=>i===1?Number(n)-1:Number(n)));return Math.round((utc(b)-utc(a))/86400000)}
export function journeyDay(now=dayKey()){return Math.max(0,Math.min(365,daysBetween(START,now)+1))}
export function isJourneyActive(now=dayKey()){return now>=START&&now<=END}
export function promptFor(id,date=dayKey()){const m=MODULES.find(x=>x.id===id);return m?.prompts[Math.abs(daysBetween(START,date))%m.prompts.length]||''}
export function completedDays(entries){return new Set(entries.filter(x=>x.status==='done'&&MODULES.some(m=>m.id===x.module_id)&&x.entry_date>=START&&x.entry_date<=END).map(x=>x.entry_date))}
export function streak(entries,now=dayKey()){const days=completedDays(entries);let cursor=now;if(!days.has(cursor)){const d=new Date(now+'T12:00:00');d.setDate(d.getDate()-1);cursor=dayKey(d)}let run=0;while(days.has(cursor)){run++;const d=new Date(cursor+'T12:00:00');d.setDate(d.getDate()-1);cursor=dayKey(d)}return run}
export function bestStreak(entries){const dates=[...completedDays(entries)].sort();let best=0,run=0,prev=null;for(const d of dates){run=prev&&daysBetween(prev,d)===1?run+1:1;best=Math.max(best,run);prev=d}return best}
export function sanitizeText(text,max=4000){return String(text||'').trim().slice(0,max)}
export function localState(){try{return JSON.parse(localStorage.getItem('arc365-v2')||'{}')}catch{return {}}}
export function uniqueEntries(entries){const m=new Map();for(const entry of entries)m.set(`${entry.entry_date}:${entry.module_id}`,entry);return [...m.values()]}
export function aggregate(entries,now=dayKey()){const done=entries.filter(e=>e.status==='done'&&e.entry_date>=START&&e.entry_date<=END&&e.entry_date<=now&&MODULES.some(m=>m.id===e.module_id));const days=completedDays(done);return {sessions:done.length,activeDays:days.size,streak:streak(done,now>END?END:now),best:bestStreak(done),minutes:done.reduce((n,e)=>n+(Number(e.minutes)||0),0),today:done.filter(e=>e.entry_date===now).length}}
