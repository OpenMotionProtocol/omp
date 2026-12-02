import {test} from 'node:test';import assert from 'node:assert/strict';import {valid,metrics} from '../simulator/protocol.js';
test('envelope validation',()=>{const m={omp:'0.1',type:'hello',source:'test',session:null,seq:0,t_ms:0,payload:{}};assert.ok(valid(m));assert.ok(!valid({...m,seq:-1}));assert.ok(!valid({...m,payload:[]}));});
test('cycling semantics',()=>{assert.equal(metrics(82,'reverse',2).angular_velocity_dps,-492);assert.equal(metrics(0,'forward',2).direction,'stationary');assert.equal(metrics(0,'forward',2).active,false);});
