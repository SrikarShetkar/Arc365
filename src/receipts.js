import {createHmac,timingSafeEqual} from 'node:crypto';
import {clockState,START,END} from './clock.js';
import {MODULES} from './constants.js';
const ids=new Set(MODULES.map(m=>m.id));
function canonical(e){return JSON.stringify([e.module_id,e.entry_date,e.status,e.minutes,e.note,e.review,new Date(e.updated_at).toISOString()])}
function digest(e,secret){return createHmac('sha256',secret).update(canonical(e)).digest('hex')}
export function issueEntry(body,now,secret){
 const state=clockState(now);
 if(state.phase!=='active')throw new Error('The 2027 journey is not active.');
 if(body.expected_day!==state.day||('entry_date' in body))throw new Error('The date changed or an editable date was supplied. Refresh and try again.');
 const module=MODULES.find(m=>m.id===body.module_id);
 if(!module)throw new Error('Unknown module.');
 const e={module_id:module.id,entry_date:state.day,status:'done',minutes:module.minutes,note:String(body.note||'').trim().slice(0,12000),review:typeof body.review==='string'?body.review.slice(0,12000):null,updated_at:new Date(now).toISOString()};
 return {...e,proof:digest(e,secret)};
}
export function validEntry(e,now,secret){
 if(!e||!ids.has(e.module_id)||e.status!=='done'||typeof e.entry_date!=='string'||e.entry_date<START||e.entry_date>END||e.entry_date>clockState(now).day||typeof e.proof!=='string'||! /^[0-9a-f]{64}$/.test(e.proof))return false;
 try{return timingSafeEqual(Buffer.from(e.proof,'hex'),Buffer.from(digest(e,secret),'hex'))}catch{return false}
}
