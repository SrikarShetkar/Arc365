export async function requestJourney(body){
 const response=await fetch('/api/journey',body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store'}:{cache:'no-store'});
 const data=await response.json();
 if(!response.ok)throw new Error(data.error||'Journey service unavailable.');
 return data;
}
export async function verifyEntries(entries){
 const result=[];
 for(let i=0;i<entries.length;i+=25){
  const batch=entries.slice(i,i+25);
  const data=await requestJourney({action:'verify',entries:batch});
  result.push(...data.entries);
 }
 return result;
}
