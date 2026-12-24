export const START='2027-01-01';
export const END='2027-12-31';
export const LAUNCH=Date.parse('2027-01-01T00:00:00+05:30');
export const FINISH=Date.parse('2028-01-01T00:00:00+05:30');
export function istDay(ms=Date.now()){return new Date(ms+19800000).toISOString().slice(0,10)}
export function clockState(ms){const day=istDay(ms);return {now:ms,day,phase:ms<LAUNCH?'upcoming':ms>=FINISH?'ended':'active',launch:LAUNCH,finish:FINISH}}
export function countdown(ms){const seconds=Math.max(0,Math.ceil((LAUNCH-ms)/1000));return [Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,'0'))}

// Preview is never authorized to issue a receipt, even if the clock crosses midnight.
export function practiceMode(clock,verified){if(clock?.phase==='upcoming')return 'preview';if(clock?.phase==='active'&&verified)return 'official';return 'locked'}
export function canSavePractice(selectedMode,clock,verified){return selectedMode==='official'&&practiceMode(clock,verified)==='official'}
