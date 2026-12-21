import {test} from 'node:test';import assert from 'node:assert/strict';
import {daysBetween,journeyDay,promptFor,streak,bestStreak,uniqueEntries,aggregate} from '../src/lib.js';
test('Jan 1 is first day',()=>{assert.equal(journeyDay('2026-12-31'),0);assert.equal(journeyDay('2027-01-01'),1);assert.equal(journeyDay('2027-12-31'),365);assert.equal(journeyDay('2028-01-01'),365)});
test('leap and months',()=>assert.equal(daysBetween('2027-02-28','2027-03-01'),1));
test('stable prompts',()=>assert.equal(promptFor('rawmic','2027-01-01'),promptFor('rawmic','2027-01-01')));
test('streak with a grace day but no fake achievements',()=>{const es=['2027-01-01','2027-01-02'].map(entry_date=>({entry_date,module_id:'rawmic',status:'done',minutes:5}));assert.equal(streak(es,'2027-01-03'),2);assert.equal(streak(es,'2027-01-05'),0);assert.equal(bestStreak(es),2);assert.equal(aggregate(es,'2027-01-02').activeDays,2)});
test('merge by day and module',()=>assert.equal(uniqueEntries([{entry_date:'a',module_id:'m',value:1},{entry_date:'a',module_id:'m',value:2}])[0].value,2));
