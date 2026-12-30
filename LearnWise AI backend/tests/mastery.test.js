import test from 'node:test'; import assert from 'node:assert/strict';
import {updateMastery,BKT} from '../src/mastery.js';
import {detectMisconception,isResolved} from '../src/misconceptions.js';
test('BKT sequence matches expected values',()=>{let p=BKT.prior;const out=[];for(const c of [true,false,true,true]){p=updateMastery(p,c);out.push(p);}assert.deepEqual(out,[0.71,0.349,0.751,0.942]);});
test('one tagged error does not trigger suspected misconception',()=>{assert.equal(detectMisconception([{misconceptionTag:'x',tooFast:false}]),null);});
test('repeated misconception choice can be suspected',()=>{const r=detectMisconception([{misconceptionTag:'x'},{misconceptionTag:'x'}]);assert.equal(r.status,'suspected');});
test('misconception resolved only after three consecutive correct answers',()=>{assert.equal(isResolved([{correct:true},{correct:true},{correct:true}]),true);assert.equal(isResolved([{correct:true},{correct:false},{correct:true}]),false);});
