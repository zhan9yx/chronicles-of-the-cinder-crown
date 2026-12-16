import test from 'node:test';
import assert from 'node:assert/strict';
import { Group } from 'three';
import { rig } from '../src/core/VoxelV3RigKernel.js';
import { inspectBatch, sampleContact } from '../scripts/engineering/inspect-pose-contact.mjs';

test('stance survives heavy load transfer, muzzle reach and crouch exit on original rigs and clones',async()=>{
  const bear='c2_fauna_mountain_brown_bear', boar='c2_fauna_bramble_wild_boar';
  const skeleton='cfam_skeleton_crypt_warden';
  const rows=await inspectBatch({targetIds:[bear,boar,skeleton]});
  for (const [id,clips] of [[bear,['run','attack_claw_l','attack_claw_r']],[boar,['graze']],[skeleton,['crouch']]]) {
    const pair=rows.filter(r=>r.targetId===id);
    assert.deepEqual(pair.map(r=>r.lodLevel),[0,1]);
    for (const row of pair) {
      for (const source of [[...row.samples,...row.additionalSamples],row.cloneSamples]) {
        for (const clip of clips) {
          const {stance}=source.find(s=>s.clip===clip);
          assert.equal(stance.status,'passed',id+' '+clip);
          assert.ok(stance.feet.some(f=>f.loaded>0));
          for (const f of stance.feet) assert.ok(Math.max(f.maxGapM,f.maxDriftM,f.maxPenetrationM)<=.001);
        }
      }
      if (id===skeleton) {
        assert.equal(row.motionReview.status,'unverified');
        const pending=row.motionReview.coverage.filter(c=>c.status!=='passed');
        assert.deepEqual(new Set(pending.map(c=>c.clip)),new Set(['sit','lie_down']));
        assert.ok(pending.every(c=>c.status==='unverified'));
      } else assert.equal(row.motionReview.status,'passed');
    }
  }
});

test('both emitted gel LODs and actual clones keep the membrane grounded through impact',async()=>{
  const rows=await inspectBatch({targetIds:['cfam_slime_mire_gel'],seconds:1.2});
  assert.deepEqual(rows.map(r=>r.lodLevel),[0,1]);
  for (const row of rows) {
    assert.equal(row.motionFit,'gel');
    assert.equal(row.cloneSamples.length,3);
    for (const sample of [...row.samples,...row.cloneSamples]) {
      assert.equal(sample.frames,36);
      assert.equal(sample.stance.status,'passed');
      const shell=sample.gelChannels.translucent_gel;
      const core=sample.gelChannels.emissive_rune;
      assert.ok(Math.abs(shell.minDistanceM)<.001);
      assert.ok(core.minDistanceM>shell.minDistanceM && core.maxDistanceM<shell.maxDistanceM);
      if (sample.clip!=='idle') assert.ok(sample.maxBottomY>.02 && sample.stance.airborneFrames>0);
    }
    assert.equal(row.motionReview.status,'passed');
    const paths=row.motionReview.coverage.filter(c=>c.lod===row.lodLevel).map(c=>c.driver);
    assert.deepEqual(paths.sort(),['clone','clone','clone','dna','dna','dna']);
  }
});

test('a raw rig, DNA and clone measure the scaled vertices, absent metadata stays unverified',()=>{
  for (const profile of [undefined,{}]) for (const fitted of [false,true]) {
    const motionFit=fitted?{version:1,preset:'gel',contacts:[
      {id:'base',chain:['body'],at:[0,-.04,0],up:[0,1,0],forward:[0,0,1]},
    ]}:undefined;
    const r=rig('test_gel_measurement',.01,'slime_elemental',{motionFit,motionProfile:profile});
    r.bone('root',null,[0,0,0]);
    r.bone('body','root',[0,4,0],[8,8,8],[4,4,4],g=>g.box(0,0,0,7,7,7,0x628499,'translucent_gel'));
    const h=r.complete();
    try {
      const clone=h.bindMotion(new Group(),profile,'test_gel_measurement');
      for (const source of [h,clone]) {
        const sample=sampleContact(source,'special',{seconds:1.2});
        assert.equal(sample.stance.driver,source===clone?'clone':profile?'dna':'legacy');
        assert.equal(sample.stance.clip,'pulse');
        assert.equal(sample.stance.status,fitted?'passed':'unverified');
        if (fitted) {
          assert.ok(Math.abs(sample.minY)<1e-6);
          assert.ok(sample.maxBottomY>.01);
        } else assert.equal(sample.stance.findings[0].code,'missing_motion_fit');
      }
    } finally { h.dispose(); }
  }
});

test('the real specimen reproduces the one-cell cut independently of the empty metadata path',async()=>{
  const rows=await inspectBatch({targetIds:['c6_mhe_part_mossback_bear']});
  assert.equal(rows.length,2);
  assert.deepEqual(rows[0].form.sections.map(s=>s.cells),[253,1,67,127,161]);
  assert.equal(rows[0].form.status,'failed');
  assert.equal(rows[1].form.sections.length,3);
});
