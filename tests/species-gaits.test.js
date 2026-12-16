import test from 'node:test';
import assert from 'node:assert/strict';
import { readMotionFit } from '../src/core/creature_motion/MotionFit.js';
import { animationDue } from '../src/core/asset_runtime/AssetCadence.js';
import { sampleGait } from '../src/core/creature_motion/GaitLibrary.js';
import { advanceStride } from '../src/core/creature_motion/StrideClock.js';

function quadruped(preset,embedded=false) {
  const joints={};
  const contacts=['FL','FR','BL','BR'].map(id=>{
    const chain=['leg_'+id+'_upper','leg_'+id+'_lower'];
    if (!embedded) chain.push('hoof_'+id);
    chain.forEach((k,i)=>joints[k]={parentId:i?chain[i-1]:id[0]==='F'?'torso':'pelvis'});
    return {id,chain,at:[0,-.05,0],up:[0,1,0],forward:[0,0,1]};
  });
  return readMotionFit({version:1,preset,contacts},joints);
}
const horse=quadruped('ungulate');
const wolf=quadruped('canid',true);
const sample=(phase,options={})=>sampleGait({fit:horse,phase,clip:'walk',speedMps:2,strideM:1,...options});
function sequence(options) {
  const groups=[];
  let previous=sample(.999,options).feet;
  for (let i=0;i<1000;i++) {
    const {feet}=sample(i/1000,options);
    const strikes=feet.filter((f,k)=>f.stance && !previous[k].stance);
    if (strikes.length) groups.push(strikes.map(x=>x.id).sort().join('+'));
    for (const foot of feet) {
      assert.ok(foot.weight>=0 && foot.weight<=1);
      if (!foot.stance) assert.equal(foot.weight,0);
    }
    previous=feet;
  }
  return groups;
}

test('walk, diagonal trot and both transverse leads change touchdown order',()=>{
  assert.deepEqual(sequence({}),['BL','FL','BR','FR']);
  assert.deepEqual(sequence({clip:'trot'}),['BL+FR','BR+FL']);
  assert.deepEqual(sequence({clip:'run',speedMps:1}),['BL+FR','BR+FL']);
  assert.deepEqual(sequence({clip:'run',lead:'L'}),['BR','BL','FR','FL']);
  assert.deepEqual(sequence({clip:'run',lead:'R'}),['BL','BR','FL','FR']);
  assert.ok(sample(.87,{clip:'run'}).feet.every(f=>!f.stance));
});

test('rotary gallop has both extended and collected suspension and opposite spinal flexion',()=>{
  const options={fit:wolf,clip:'run',lead:'R'};
  assert.deepEqual(sequence(options),['BR','BL','FL','FR']);
  const extended=sample(.38,options), gathered=sample(.88,options);
  for (const frame of [extended,gathered]) {
    assert.ok(frame.feet.every(f=>!f.stance));
    assert.ok(frame.pose.mainDelta[1]>0);
    assert.ok(!Object.hasOwn(frame.pose.rotation,'hoof_BL'));
  }
  // Project both links. An upper leg can point backwards while the folded
  // lower leg already reaches forwards toward its next footprint.
  function toe(frame,id) {
    const r=frame.pose.rotation,upper=r['leg_'+id+'_upper'][0],lower=r['leg_'+id+'_lower'][0];
    return -Math.sin(upper)-Math.sin(upper+lower);
  }
  for (const side of ['L','R']) {
    assert.ok(toe(extended,'F'+side)>0 && toe(extended,'B'+side)<0);
    assert.ok(toe(gathered,'F'+side)<0 && toe(gathered,'B'+side)>0);
  }
  assert.ok(extended.pose.rotation.torso[0]*gathered.pose.rotation.torso[0]<0);
  const load=fit=>Array.from({length:100},(_,i)=>sample(i/100,{fit,clip:'run'}).feet)
    .flat().filter(f=>f.stance).length;
  assert.ok(load(quadruped('heavy'))>load(horse));
});

test('boar reference has independent level hooves, idle and abrupt stop take all four loads',()=>{
  const {pose:{rotation:r}}=sample(.1,{clip:'run'});
  assert.ok(r.leg_FL_upper[0]!==r.leg_BL_upper[0]);
  for (const id of ['FL','FR','BL','BR']) {
    assert.equal(r['leg_'+id+'_upper'][0]+r['leg_'+id+'_lower'][0]+r['hoof_'+id][0],0);
  }
  for (const options of [{speedMps:0},{clip:'idle'}]) {
    const {feet,pose}=sample(.9,options);
    assert.ok(feet.every(f=>f.stance && f.weight===1));
    assert.ok(Object.values(pose.rotation).flat().every(x=>x===0));
  }
});

test('signed distance survives stops, reversal, variable stride and clip changes',()=>{
  const one=(cycle,distanceM,strideM,clip,previousClip)=>
    advanceStride({cycle,distanceM,strideM,clip,previousClip});
  const a=one(0,3,2,'walk');
  assert.deepEqual(a,{cycle:1.5,phase:.5});
  assert.deepEqual(one(a.cycle,20,2,'idle','walk'),a);
  const b=one(a.cycle,1,4,'run','idle');
  assert.deepEqual(b,{cycle:1.75,phase:.75});
  assert.deepEqual(one(b.cycle,-4,2,'backstep','run'),{cycle:-.25,phase:.75});
  assert.throws(()=>one(0,1,0,'walk'),RangeError);
  assert.throws(()=>sample(1.5),RangeError);
  assert.throws(()=>sample(.1,{lead:'front'}),TypeError);
});

test('35m throttling and 95m sleep do not change the resumed distance sample',()=>{
  function animate(hz) {
    let cycle=0,last=-Infinity,frame;
    for(let i=0;i<=hz*4;i++) {
      const time=i/hz;
      const distance=time<1?34:time<2?35:time<4?95:1;
      const next=advanceStride({cycle,distanceM:i?2/hz:0,strideM:1,clip:'run'});
      cycle=next.cycle;
      if (!animationDue(distance,time,last)) continue;
      last=time;
      frame=sample(next.phase,{clip:'run'});
    }
    assert.equal(last,4);
    return frame;
  }
  assert.deepEqual(animate(30),sample(0,{clip:'run'}));
  assert.deepEqual(animate(120),animate(30));
});
