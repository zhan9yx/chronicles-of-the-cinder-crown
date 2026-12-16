import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { Group } from 'three';
import first from '../docs/engineering/astra_turn10_fleet.json' with {type:'json'};
import second from '../docs/engineering/astra_turn10b_fleet.json' with {type:'json'};
import third from '../docs/engineering/astra_turn13_fleet.json' with {type:'json'};
import seats from '../docs/engineering/astra_turn15_fleet.json' with {type:'json'};
import queue from '../docs/review_annotations/batch_20261216_02_review.json' with {type:'json'};
import dispatches from '../src/dev/showcase/dispatchedAnnotations.json' with {type:'json'};
import plans from '../docs/voxel_v3/complex_studies.json' with {type:'json'};
import { checkFleet, checkDelta } from '../scripts/engineering/check-astra-fleet.mjs';
import { reviewIntake } from '../scripts/engineering/lib/review-intake.mjs';
import { readComplexPlan, complexCell } from '../src/world/architecture/ComplexPlan.js';
import { renderStudies } from '../scripts/engineering/render-complex-studies.mjs';
import { inspectPlans } from '../scripts/engineering/check-complex-plans.mjs';
import { readMotionFit } from '../src/core/creature_motion/MotionFit.js';
import { sampleContact } from '../scripts/engineering/inspect-pose-contact.mjs';
import { rig } from '../src/core/VoxelV3RigKernel.js';

const read=p=>readFileSync(p,'utf8');
const root='docs/review_annotations/batch_20261216_02';
const batch=read(root+'.json'),index=read(root+'_indexed.md');
const intake=patch=>reviewIntake({queue,dispatches,index,batch,...patch});

test('both intake formats keep the real text, pose, grade, refs and a non-rework GOOD',()=>{
  const report=intake();
  assert.deepEqual(report.submitted.map(r=>r.annotation),JSON.parse(batch).annotations);
  assert.equal(report.conflicts.length+report.fresh.length+report.revised.length+report.missing.length,0);
  const [good]=queue.items.filter(r=>r.route==='reference');
  assert.equal(good.severity,'GOOD');
  assert.equal(report.submitted.find(r=>r.annotationId===good.annotationId).annotation.note,'');
  for (const item of queue.items) {
    assert.ok(item.sourceRefs.length && item.requiredChecks.length);
    assert.ok(item.seats.every(id=>seats.some(s=>s.id===id)));
  }
  for (const [from,to] of [['0.68','0.69'],['立方体','物体'],['.js:1508','.js:1509'],['[GOOD]','[P1]']])
    assert.ok(intake({index:index.replace(from,to)}).conflicts.length);
  const changed=structuredClone(queue);
  changed.items.pop();
  assert.equal(intake({queue:changed}).missing.length,1);
});

test('multi-batch CLI separates receipt integrity from independent release',()=>{
  for (const strict of [false,true]) {
    const cli=spawnSync(process.execPath,['scripts/engineering/check-world-review.mjs','--all','--json',
      ...(strict?['--strict']:[])],{encoding:'utf8'});
    assert.equal(cli.status,strict?1:0,cli.stderr);
    const rows=JSON.parse(cli.stdout);
    assert.deepEqual(rows.slice(0,2).map(r=>[r.intake.submitted,r.summary.unverified]),[[16,25],[16,16]]);
  }
});

test('16 new worktrees cannot alias old, protected or other delivery paths',()=>{
  const validate=v=>checkFleet(first,second,third,v);
  assert.equal(validate(seats).size,168);
  const orders=read('docs/ASTRA_TURN15_WORKPACKAGES.md');
  for(const s of seats) {
    checkDelta(s.id,[...s.files,s.test],seats,true);
    assert.throws(()=>checkDelta(s.id,s.files,seats,true));
    const table=orders.split('\n').find(row=>row.startsWith('| '+s.id+' |'));
    assert.ok([...s.files,s.test].every(path=>table.includes(path)));
    const detail=orders.split('### '+s.id+' ')[1].split('\n### ')[0];
    assert.ok(s.exports.every(name=>detail.includes(name+'(')));
  }
  for(const file of [first[9].files[0],seats[1].files[0].toLowerCase(),'src/contracts/Fake.js',
    'src/world/complex/../Fake.js','src/content/packs/Other.js','src/dev/showcase/Other.js']) {
    const copy=structuredClone(seats);
    copy[0].files[1]=file;
    assert.throws(()=>validate(copy));
  }
  assert.throws(()=>validate(seats.slice(1)));
});

test('lodging and precinct measure occupied lots separately from the overall envelope',()=>{
  assert.equal(renderStudies(),read('docs/voxel_v3/complex_studies.svg'));
  const rows=inspectPlans(plans);
  assert.deepEqual(rows.map(p=>[p.sizeM,p.baseAreaM2,p.cells]),[
    [[192,76,160],10240,2884],[[192,32,160],8576,628]]);
  assert.ok(rows.every(r=>r.routes==='unverified' && r.geometry==='unverified' && r.frameCost==='unverified'));
  assert.ok(rows[0].sizeM[0]>=10*15.625 && rows[0].sizeM[2]>=10*13.2032);
  const palace=readComplexPlan(plans[1]);
  const wall=complexCell(palace,'west',[0,2,17],{siteId:'harbour',seed:1});
  assert.deepEqual(wall.sizeM,[4,4,8]);
  assert.deepEqual(wall.position,[4,8,148]);
  assert.equal(wall.yaw,3*Math.PI/2);
  const hotel=readComplexPlan(plans[0]);
  for(const side of ['nw','ne','se','sw']) {
    const landing=complexCell(hotel,side+'_landing',[0,17,0],{siteId:'port',seed:1});
    const turn=complexCell(hotel,side+'_junction',[0,17,0],{siteId:'port',seed:1});
    assert.equal(landing.module,'landing');
    assert.equal(Math.abs(landing.position[0]-turn.position[0]),8);
    assert.deepEqual(landing.position.slice(1),turn.position.slice(1));
  }
});

test('complex cells replay independently of iteration order with per-site, pinned room variants',()=>{
  const p=readComplexPlan(plans[0]),raw=structuredClone(plans[0]);
  raw.groups.reverse().forEach(g=>g.choices.reverse());
  const reversed=readComplexPlan(raw);
  const site={siteId:'site_a',seed:8};
  const at=(plan,i,options=site)=>complexCell(plan,'north_floor',[i,0,0],options);
  const types=new Set();
  for(let i=0;i<22;i++) {
    const cell=at(p,i);
    assert.deepEqual(cell,at(reversed,i));
    types.add(cell.module);
    assert.equal(at(p,i,{...site,pin:'suite'}).id,cell.id);
    assert.notEqual(at(p,i,{...site,siteId:'site_b'}).id,cell.id);
  }
  assert.ok(types.size>1);
  assert.throws(()=>at(p,22));
  assert.throws(()=>at(p,0,{...site,pin:'gate'}));
  assert.throws(()=>complexCell(p,'north_floor',[1.2,0,0],site));
});

test('complex plans reject incompatible lots, projected overlaps, scaled copies and invalid street keys',()=>{
  for(const mutate of [
    p=>p.groups[0].scale=10,p=>p.groups[1].atM=p.groups[0].atM,p=>p.groups[0].repeat[1]=0,
    p=>p.groups[0].repeat[1]=1e12,p=>p.groups[0].turn=4,p=>p.modules[0].sizeM[2]=NaN,
    p=>p.modules.push(p.modules[0]),p=>p.streets[0].index[0]=20,p=>p.groups[0].choices.push('shop'),
    p=>p.modules.find(m=>m.id==='suite').sizeM[1]=3,p=>p.streets.push(p.streets[0]),
  ]) {
    const copy=structuredClone(plans[0]);
    mutate(copy);
    assert.throws(()=>readComplexPlan(copy));
  }
  assert.throws(()=>inspectPlans([plans[1],plans[1]]));
});

const frame={at:[0,-.03,0],up:[0,1,0],forward:[0,0,1]};
const fit=()=>structuredClone({version:1,preset:'gel',contacts:[{id:'base',chain:['body'],...frame}]});
function gel(fitted=true) {
  const r=rig('contact_gel',.01,'slime_elemental',fitted?{motionFit:fit()}:{});
  r.bone('root',null,[0,0,0]);
  r.bone('body','root',[0,3,0],[6,6,6],[3,3,3],g=>g.box(0,0,0,5,5,5,0x8090aa));
  return r.complete();
}
test('fit travels with real rig and cloned driver, immutable after release',()=>{
  const h=gel();
  const driver=h.bindMotion(new Group(),{},'clone');
  assert.deepEqual(h.motionFit.contacts[0],fit().contacts[0]);
  assert.ok(Object.isFrozen(h.motionFit.contacts[0].at));
  h.dispose();
  assert.equal(driver.handle.motionFit,h.motionFit);
  assert.ok(driver.update(.2));
});
test('broken contact chains, stale anchors and nonrigid bases fail before admission',()=>{
  for (const change of [s=>s.contacts[0].forward=[0,1,0],s=>s.contacts[0].chain=['missing'],
    s=>s.contacts[0].at=[0,NaN,0],s=>s.contacts.push(s.contacts[0]),s=>s.preset='other',
    s=>s.anchors=[{id:'seat',bone:'root',...frame}],s=>s.contacts=[]]) {
    const f=fit();
    change(f);
    assert.throws(()=>readMotionFit(f,{body:{}}));
  }
  const f={version:1,preset:'humanoid',contacts:['L','R'].map(id=>({id,chain:['upper','shoe'+id],...frame}))};
  assert.throws(()=>readMotionFit(f,{upper:{},shoeL:{parentId:'upper'},shoeR:{parentId:'root'}}),/chain/);
});
test('posed vertex probe catches signed ground crossings even when bind bounds stay fixed',()=>{
  const h=gel(false);
  try {
    const sampled=sampleContact(h,'pulse');
    assert.equal(sampled.frames,120);
    assert.ok(sampled.minY<-.03 && sampled.maxBottomY>.02);
    assert.equal(h.bounds.min.y,0);
    assert.deepEqual(sampleContact(h,'pulse'),sampled);
    assert.throws(()=>sampleContact(h,'idle',{hz:0}));
  } finally {h.dispose();}
});
