import {test} from 'node:test';
import assert from 'node:assert/strict';
import {clockState,LAUNCH,FINISH,practiceMode,canSavePractice} from '../src/clock.js';
test('all prelaunch sessions are preview only, no official receipt permission',()=>{
 const clock=clockState(LAUNCH-1);
 assert.equal(practiceMode(clock,true),'preview');
 assert.equal(practiceMode(clock,false),'preview');
 assert.equal(canSavePractice('preview',clock,true),false);
 assert.equal(canSavePractice('official',clock,true),false);
});
test('preview cannot become a real session at midnight; new official session required',()=>{
 const clock=clockState(LAUNCH);
 assert.equal(practiceMode(clock,true),'official');
 assert.equal(canSavePractice('preview',clock,true),false);
 assert.equal(canSavePractice('official',clock,true),true);
 assert.equal(canSavePractice('official',clock,false),false);
 assert.equal(practiceMode(clockState(FINISH),true),'locked');
 assert.equal(practiceMode(null,true),'locked');
});
