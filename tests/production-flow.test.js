import test from 'node:test';
import assert from 'node:assert/strict';
import fleet from '../docs/engineering/astra_turn10_fleet.json' with {type:'json'};
import { checkDelta,checkFleet,pulse } from '../scripts/engineering/check-astra-fleet.mjs';
import { reconcileDebt } from '../scripts/engineering/check-production-debt.mjs';
import { makeSchedule } from '../scripts/engineering/lib/v3-plan.mjs';
import { polishPlan } from '../scripts/engineering/lib/v3-polish.mjs';
import { seatLimit } from '../scripts/engineering/lib/production-load.mjs';

const scan={mode:'LOD0 + LOD1',selection:{},severity:['P0','P1','P2'],skipped:[],rows:[]};
function row(id,tier,extra={}) {
  return {id,packId:'pack_test',tier,writePaths:['src/content/packs/example.js'],replacement:null,
    defects:[{severity:'P1_MUST_FIX',code:'example'}],...extra};
}

test('all planned Astra seats have zero common files, including case aliases, tests and traversal',()=>{
  assert.equal(checkFleet().size,30);
  for (const {id,files,test} of fleet) checkDelta(id,[...files,test]);
  const altered=structuredClone(fleet);
  altered[0].files[1]=altered[1].files[0].replace('Atomic','atomic');
  assert.throws(()=>checkFleet(altered),/Shared/);
  assert.throws(()=>checkDelta('WP-A',[fleet[1].test]));
  assert.throws(()=>checkDelta('WP-B',['src/world/interaction/../other.js']));
  altered[0].files[1]='src/contracts/example.js';
  assert.throws(()=>checkFleet(altered),/Invalid/);
});

test('controller distinguishes stale, missing, review and blocked, never treats a future time as progress',()=>{
  const heartbeat={state:'working',progressAtMs:800,evidence:'test result'};
  const check=patch=>pulse({...heartbeat,...patch},1000,200);
  assert.equal(check({}),'stale');
  assert.equal(check({progressAtMs:900}),'working');
  assert.equal(check({progressAtMs:1001}),'invalid');
  assert.equal(check({state:'blocked'}),'blocked');
  assert.equal(check({state:'review'}),'review');
  assert.equal(pulse(null,1000,200),'missing');
});

test('both planners split by complexity and reserve each physical or shared file once per wave',()=>{
  const rows=['small_building','medium_building','vehicle','creature','equipment','furniture','flora','small_prop']
    .flatMap(t=>Array.from({length:6},(_,i)=>row(t+'_'+i,t,{complexWork:i===0})));
  const data={...scan,rows},byId=new Map(rows.map(r=>[r.id,r]));
  const plans=[makeSchedule(data).waves.map(w=>w.assignments),polishPlan(data,[]).waves];
  for (const waves of plans) {
    const seen=new Set();
    for (const jobs of waves) {
      assert.equal(jobs.length,1);
      for (const e of jobs[0].entries) {
        assert.ok(jobs[0].entries.length<=seatLimit(byId.get(e.id)));
        assert.ok(!seen.has(e.id));
        seen.add(e.id);
      }
    }
    assert.equal(seen.size,rows.length);
  }
  assert.equal(seatLimit(row('bad','small_prop',{defects:[{severity:'P0_BLOCKER'}]})),1);
  assert.equal(seatLimit(row('plant','flora')),2);
  assert.equal(seatLimit(row('cup','small_prop')),4);
});

test('inventory reconciliation rejects filters, mismatches and missing rows, tracks downgrades and deletions',()=>{
  const data={...scan,rows:[row('a','equipment'),row('b','furniture',{defects:[]})]};
  const probe={summary:{assets:2},rows:data.rows.map(r=>({id:r.id,packId:r.packId,signals:['display'],route:null}))};
  const r=reconcileDebt(data,probe,{P0:['a','gone'],P1:[],review:[]});
  assert.equal(r.summary.unique,2);
  assert.equal(r.summary.overlap,1);
  assert.deepEqual(r.change.P0,{left:['a'],missing:['gone'],entered:[]});
  assert.deepEqual(r.change.P1.entered,['a']);
  assert.throws(()=>reconcileDebt({...data,selection:{entry:'a'}},probe));
  assert.throws(()=>reconcileDebt({...data,mode:'LOD0 only'},probe));
  assert.throws(()=>reconcileDebt(data,{...probe,rows:probe.rows.slice(1)}));
  probe.rows[0].packId='different';
  assert.throws(()=>reconcileDebt(data,probe));
});
