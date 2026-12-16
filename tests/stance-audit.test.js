import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4 } from 'three';
import { auditStances } from '../scripts/engineering/lib/stance-audit.mjs';
import { reviewMotion } from '../scripts/engineering/lib/motion-evidence.mjs';

const ids=['FL','FR','BL','BR'];
const fit={preset:'ungulate',contacts:ids.map(id=>({id,at:[0,-.1,0],up:[0,1,0],chain:['upper_'+id,'hoof_'+id]}))};
const place=(x,y,z)=>new Matrix4().makeTranslation(x,y,z).elements;
const audit=(frames,model=fit)=>auditStances({fit:model,cellM:.02,frames});
function strides() {
  return Array.from({length:12},(_,k)=>{
    const worldByBone={};
    const supports=ids.map((id,i)=>{
      const stance=k%3!==2 && (Math.floor(k/3)%2===0)===(i===0 || i===3);
      const at=[i,0,Math.floor(k/6)];
      worldByBone['hoof_'+id]=place(i,stance?.1:.35,at[2]);
      return {id,stance,weight:stance?1:0,at,normal:[0,1,0]};
    });
    return {time:k/30,clip:'run',lod:0,worldByBone,supports};
  });
}

test('out-of-phase diagonals, flight, relanding and unloaded feet are measured independently',()=>{
  const checks=audit(strides());
  assert.equal(checks.status,'passed');
  assert.equal(checks.airborneFrames,4);
  assert.deepEqual(checks.footfalls.map(s=>s.ids),[['BL','FR'],['BR','FL'],['BL','FR']]);
  for (const foot of checks.feet) {
    assert.equal(foot.loaded,4);
    assert.equal(foot.landings,2);
    assert.equal(foot.maxGapM,0);
    assert.equal(foot.maxDriftM,0);
    assert.ok(Math.abs(foot.durationS-2/30)<1e-10);
  }
});

test('forged green residuals cannot cover penetration, drift with the target, or a reversed sole',()=>{
  const f=strides();
  f[0].worldByBone.hoof_FL[13]=.08;
  f[1].supports[0].at[2]=.09;
  f[1].worldByBone.hoof_FL[14]=.09;
  f[0].residuals=[{id:'FL',distanceM:0}];
  f[3].worldByBone.hoof_BL=new Matrix4().makeRotationX(Math.PI).setPosition(2,-.1,0).elements;
  const report=audit(f);
  assert.equal(report.status,'failed');
  const codes=report.findings.map(r=>r.code);
  for(const code of ['sole_penetration','stance_drift','inverted_pad']) assert.ok(codes.includes(code));
  assert.ok(Math.abs(report.feet[0].maxPenetrationM-.02)<1e-10);
  assert.ok(Math.abs(report.feet[0].maxDriftM-.09)<1e-10);
});

test('missing samples and absent semantic targets never provide passing evidence',()=>{
  assert.equal(audit(strides(),null).status,'unverified');
  const f=strides();
  f[0].supports.pop();
  assert.equal(audit(f).status,'unverified');
  for (const frame of f) frame.clip='graze';
  assert.ok(audit(f).findings.some(r=>r.code==='missing_action_target'));
  assert.throws(()=>audit([f[1],f[1]]),RangeError);
  assert.throws(()=>audit([f[1],{...f[2],lod:1}]),RangeError);
});

test('changing labels cannot animate a repeated static footprint or replace a missing phase',()=>{
  const f=strides();
  for(const frame of f) for(const name of Object.keys(frame.worldByBone)) frame.worldByBone[name]=place(0,.1,0);
  assert.ok(audit(f).findings.some(r=>r.code==='static_gait'));
  const missing=strides();
  for (const frame of missing) frame.supports[0].stance=false;
  assert.equal(audit(missing).status,'unverified');
});

test('driver matrix deduplicates the resolved fifth action but preserves a failed duplicate and missing LOD',()=>{
  const required=['graze','special'], drivers=['legacy','DNA','clone'];
  const reports=drivers.flatMap(driver=>[0,1].map(lod=>({
    driver,lod,clip:lod?'special':'graze',special:'graze',
    frameCount:120,durationS:119/30,status:'passed',findings:[],
  })));
  const review=rows=>reviewMotion({drivers,reports:rows,required});
  assert.equal(review(reports).status,'passed');
  assert.equal(review(reports).coverage.length,6);
  assert.equal(review(reports.slice(1)).status,'unverified');
  assert.equal(review([...reports,{...reports[0],status:'failed'}]).status,'failed');
  assert.equal(review(reports.map(r=>({...r,frameCount:1}))).status,'unverified');
  assert.throws(()=>review([...reports,{...reports[0],special:'pulse'}]),TypeError);
});
