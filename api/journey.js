import {clockState} from '../src/clock.js';
import {issueEntry,validEntry} from '../src/receipts.js';
export default function handler(req,res){
 res.setHeader('Cache-Control','no-store, max-age=0'); 
 const now=Date.now();
 if(req.method==='GET')return res.status(200).json(clockState(now));
 if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'});
 const secret=process.env.ARC365_RECEIPT_SECRET;
 if(!secret||secret.length<32)return res.status(503).json({error:'Date validation service is not configured.'});
 try{
 const body=typeof req.body==='string'?JSON.parse(req.body):req.body;
 if(body?.action==='save')return res.status(200).json({entry:issueEntry(body,now,secret),clock:clockState(now)});
 if(body?.action==='verify'&&Array.isArray(body.entries)&&body.entries.length<=25)return res.status(200).json({entries:body.entries.filter(e=>validEntry(e,now,secret))});
 return res.status(400).json({error:'Invalid request'});
 }catch(e){return res.status(400).json({error:e.message})}
}
