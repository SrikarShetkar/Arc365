import {test} from 'node:test';
import assert from 'node:assert/strict';
import {clockState,LAUNCH,FINISH,countdown,istDay} from '../src/clock.js';
import {issueEntry,validEntry} from '../src/receipts.js';
import {MODULES} from '../src/constants.js';
import {aggregate,journeyDay} from '../src/lib.js';
const key='a-test-only-secret-32-characters-minimum';
const body={action:'save',expected_day:'2027-01-01',module_id:'rawmic',note:'Practice'};
test('IST happens at the exact UTC launch and year end boundaries',()=>{
 assert.equal(clockState(LAUNCH-1).phase,'upcoming');assert.equal(clockState(LAUNCH).phase,'active');
 assert.equal(clockState(FINISH-1).phase,'active');assert.equal(clockState(FINISH).phase,'ended');
 assert.equal(istDay(LAUNCH),'2027-01-01');assert.equal(istDay(FINISH-1),'2027-12-31');
 assert.deepEqual(countdown(LAUNCH-1000),['00','00','00','01']);
 assert.equal(journeyDay(istDay(FINISH-1)),365);
});
test('reject before and after official year',()=>{assert.throws(()=>issueEntry(body,LAUNCH-1,key));assert.throws(()=>issueEntry(body,FINISH,key))});
test('no explicit, backdated or future dates; stale pages rejected',()=>{
 for(const invalid of [{...body,entry_date:'2027-01-01'},{...body,expected_day:'2026-12-31'},{...body,expected_day:'2027-01-02'}])assert.throws(()=>issueEntry(invalid,LAUNCH,key));
 assert.throws(()=>issueEntry(body,LAUNCH+86400000,key));
});
test('date and content are signed; modified and unsigned backups rejected',()=>{
 const entry=issueEntry(body,LAUNCH,key);assert.equal(entry.entry_date,'2027-01-01');assert.ok(validEntry(entry,LAUNCH,key));
 assert.ok(validEntry({...entry,updated_at:'2026-12-31T18:30:00+00:00'},LAUNCH,key));
 for(const fake of [{...entry,entry_date:'2027-01-02'},{...entry,note:'edited'},{...entry,proof:undefined},{...entry,module_id:'leadlab'},{...entry,minutes:99}])assert.equal(validEntry(fake,LAUNCH+86400000,key),false);
 assert.equal(validEntry(entry,LAUNCH-1,key),false);
 assert.ok(validEntry(entry,FINISH,key));
});
test('all ten modules contribute to activity, streak and minutes',()=>{
 const entries=MODULES.map(m=>issueEntry({...body,module_id:m.id},LAUNCH,key));
 assert.equal(entries.length,10);assert.equal(aggregate(entries,'2027-01-01').sessions,10);
 assert.equal(aggregate([entries[9]],'2027-01-01').streak,1);
 assert.equal(aggregate([...entries,{...entries[0],entry_date:'2026-12-31'},{...entries[0],entry_date:'2027-01-02'}],'2027-01-01').sessions,10);
});
