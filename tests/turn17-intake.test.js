import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { reviewIntake } from '../scripts/engineering/lib/review-intake.mjs';
import { checkWorldReview } from '../scripts/engineering/check-world-review.mjs';
import { auditCatalog, probeEntry } from '../scripts/engineering/lib/atomic-audit.mjs';
import { inventory } from '../scripts/engineering/lib/intake-report.mjs';
import { deliveryPlan,shipment } from '../scripts/engineering/lib/delivery-plan.mjs';
import { doorChecks,disconnectedLevels } from '../scripts/engineering/lib/intake-geometry.mjs';

const read=path=>readFileSync(path,'utf8');
const root='docs/review_annotations/batch_20261216_03';
const batch=read(root+'.json'), index=read(root+'_indexed.md'), queue=JSON.parse(read(root+'_review.json'));
const dispatches=JSON.parse(read('src/dev/showcase/dispatchedAnnotations.json'));

test('all 35 Batch 3 quotes including tag-only, first deer and camera are protected',()=>{
  const input={batch,index,queue,dispatches};
  const r=reviewIntake(input);
  assert.deepEqual(r.submitted.map(a=>a.annotation),JSON.parse(batch).annotations);
  assert.equal(r.submitted[0].annotationId,'ann_mxpwbqkb_xjhpn');
  assert.deepEqual(['P0','P1','GOOD'].map(k=>queue.items.filter(j=>j.severity===k).length),[7,24,4]);
  for (const j of queue.items) {
    assert.ok(j.sourceRefs.length && j.diagnosis && j.requiredChecks.length);
    assert.equal(j.preReview,'local_hydrogen');
    for (const loc of j.sourceRefs) {
      const [path,line]=loc.split(':');
      assert.ok(path.startsWith('src/content/packs/') && Number(line)>0);
    }
  }
  for (const [a,b] of [['舌头穿模','消失'],['589x799','800x600'],['la02 ->','la03 ->']])
    assert.ok(reviewIntake({...input,index:index.replace(a,b)}).conflicts.length);
  const stale=structuredClone(queue);
  stale.items[0].camera.yaw+=.1;
  assert.ok(reviewIntake({...input,queue:stale}).conflicts.length);
  assert.equal(checkWorldReview({queue,strict:true}).summary.unverified,35);
  delete stale.items[0].preReview;
  assert.throws(()=>checkWorldReview({queue:stale}),/pre-review/);
});

const plan={session:'S4',waves:[{id:'A',entries:[{id:'entry_a',owner:'seat1',packId:'pack_a'}]},
  {id:'B',entries:[{id:'entry_b',owner:'seat1',packId:'pack_b'}]}]};
const manifest={session:'S4',waves:[{id:'A',ids:['entry_a']}]};
const row={id:'entry_a',packId:'pack_a',kind:0,builds:[0,1].map(lod=>({lod,digest:'sample'})),
  fingerprint:'current',findings:[]};

test('only exact per-wave ID sets in the planned prefix can ship',()=>{
  assert.equal(shipment(plan,manifest).length,1);
  for (const ids of [[],['entry_b'],['entry_a','entry_a'],['other','entry_a']])
    assert.throws(()=>shipment(plan,{...manifest,waves:[{id:'A',ids}]}),/drift/);
  assert.throws(()=>shipment(plan,{session:'S4',waves:[{id:'B',ids:['entry_b']}]}),/drift/);
  const duplicate=structuredClone(plan);
  duplicate.waves[1].entries[0].id='entry_a';
  assert.throws(()=>shipment(duplicate,manifest),/duplicate/);
});

test('a complex subject consumes a seat and preparation is never signoff',()=>{
  const prep=deliveryPlan(plan,manifest,{assets:[row]});
  assert.ok(prep.queue.items[0].seats.includes('WP-13K'));
  assert.equal(checkWorldReview({queue:prep.queue,strict:true}).exitCode,1);
  const next=deliveryPlan(plan,manifest,{assets:[{...row,fingerprint:'new',failed:true}]});
  assert.notEqual(next.queue.items[0].assetDigest,prep.queue.items[0].assetDigest);
  assert.equal(next.blockers.length,1);
  assert.throws(()=>deliveryPlan(plan,manifest,{assets:[{...row,system:'weather_fx'}]}),/nonphysical/);
  const p=structuredClone(plan),m=structuredClone(manifest);
  p.waves[0].entries.push(...p.waves.pop().entries);
  m.waves[0].ids.push('entry_b');
  assert.throws(()=>deliveryPlan(p,m,{assets:[row,{...row,id:'entry_b',packId:'pack_b'}]}),/overloaded/);
});

test('the portal section tests voxel blockage and the actual width of yawed panes',()=>{
  const doors=[{id:'rear',at:[1,0,1],width:1,axis:'z',depth:.25}];
  const grid={origin:[0,0,0],dimX:32,dimY:40,dimZ:32,cellM:.1,solid:(x,y,z)=>z===10 && y>5};
  assert.equal(doorChecks(grid,doors,[])[0].clearM,0);
  const sheet={position:[1,.95,1],size:[1,1],rotation:[0,Math.PI/2,0]};
  assert.equal(doorChecks(null,doors,[sheet])[0].overlapM,.25);
  assert.deepEqual(doorChecks(null,doors,[{...sheet,position:[1,3,1]}]),[]);
  const s={size:2,origin:[0,0,0],cellM:1,level:i=>i*3,neighbor:()=>-1};
  assert.equal(disconnectedLevels(s,[0,3])[0].maxConnected,1);
  assert.deepEqual(disconnectedLevels({...s,neighbor:i=>1-i},[0,3]),[]);
});

test('effective declarations and reviewed obligations drive the repair list, not source regex',()=>{
  const r={...row,modules:[{hints:['axis']}],lods:[{spec:{glassPanes:[{position:[1,2,3],size:[1,2]}]}}]};
  assert.equal(inventory({catalog:[r]}).blockedIds.length,0);
  r.lods[0].spec.glassPanes[0].rotationY=1.2;
  const out=inventory({catalog:[r]},[{targetId:r.id,packId:r.packId,requiredChecks:['bell_control']}]);
  assert.deepEqual(out.blockedIds,[r.id]);
  assert.deepEqual(out.assets[0].findings.map(f=>f.code),['legacy_rotation_y','missing_bell_control']);
});

test('stationary rail switches do not request cargo, and missing portable items remain strict failures',()=>{
  const row=probeEntry('test',{id:'c1_minecart_switch_turnout',category:'building',name:'道岔'});
  assert.ok(!row.signals.includes('cargo'));
  const host={...row,id:'host',spec:{ports:[{id:'place',at:[0,0,0],kind:'display',accepts:['a'],clearanceM:[1,1,1]}]}};
  assert.throws(()=>auditCatalog([host]),/No compatible asset/);
  assert.equal(auditCatalog([host],{requireFit:false}).unmatched.length,1);
  const valid={...row,id:'a',spec:{item:{tags:['a'],mounts:[{kind:'display',sizeM:[1,1,1],at:[0,0,0]}]}}};
  assert.equal(auditCatalog([host,valid]).unmatched.length,0);
});

test('shared per-seat limits constrain the full queue and every declared port needs evidence',()=>{
  const entries=Array.from({length:5},(_,i)=>({...plan.waves[0].entries[0],id:'cup_'+i}));
  function batch(n,patch={}) {
    const items=entries.slice(0,n);
    return deliveryPlan({session:'S',waves:[{id:'a',entries:items}]},
      {session:'S',waves:[{id:'a',ids:items.map(e=>e.id)}]},
      {assets:items.map(({id})=>({...row,id,kind:1,builds:row.builds.map(l=>({...l,vertices:480})),...patch}))});
  }
  assert.equal(batch(4).queue.items.length,4);
  assert.throws(()=>batch(5),/overloaded/);
  assert.throws(()=>batch(3,{kind:4,category:'flora'}),/overloaded/);
  const ports=[{kind:'control',id:'ring'}];
  assert.throws(()=>batch(2,{ports}),/overloaded/);
  assert.ok(batch(1,{ports}).queue.items[0].requiredChecks.includes('use_ring'));
  entries.forEach((e,i)=>e.owner='seat'+i);
  assert.throws(()=>batch(5),/Too many writers/);
});

test('parked wheels need four distinct solid hubs and actual contacts, independent of motion',async()=>{
  const {parkedContacts}=await import('../scripts/engineering/lib/v3-measure.mjs');
  const positions=[[-2,-3],[2,-3],[-2,3],[2,3]];
  const metadata=positions.map(([x,z])=>({kind:'spoked_wagon_wheel',axis:'x',pivotMeters:[x,2,z]}));
  const g={dimX:10,dimZ:10,voxelSizeMeters:1,get:(x,y,z)=>y===2 || y===0 && (x!==3 || z!==2)};
  assert.deepEqual(parkedContacts(g,metadata).gaps,[2,0,0,0]);
  assert.equal(parkedContacts(g,Array(4).fill(metadata[0])).wheels,1);
});

test('the archived intake partitions the catalog and preserves each blocking observation',()=>{
  const r=JSON.parse(read(root+'_inventory.json'));
  const ids=Object.values(r.catalogByPack).flat().sort();
  const built=r.assets.filter(a=>a.builds.length);
  assert.equal(ids.length,r.summary.entries);
  assert.equal(new Set(ids).size,ids.length);
  assert.deepEqual([...built.map(a=>a.id),...r.skipped,...r.routed.map(a=>a.id)].sort(),ids);
  assert.deepEqual(r.blockedIds,r.assets.filter(a=>a.findings.some(f=>f.severity!=='inspect')).map(a=>a.id));
  assert.equal(r.atomic.unmatchedPorts,r.unmatched.length);
  assert.deepEqual(r.hydrogen.annotated.slice().sort(),queue.items.map(e=>e.targetId).sort());
  const measured=n=>built.find(a=>a.id===queue.items[n-1].targetId);
  assert.ok(measured(8).findings.some(f=>f.code==='glass_in_passage' && f.overlapM>.43));
  assert.ok(measured(24).findings.some(f=>f.code==='portal_obstructed' && f.id==='rear' && f.clearM===0));
  assert.ok(measured(6).findings.some(f=>f.code==='hub_vertex_budget_bloat'));
  assert.ok(r.routed.some(a=>a.id===queue.items[28].targetId && a.system==='weather_fx'));
});
