import test from 'node:test';
import assert from 'node:assert/strict';
import { Euler, Vector3 } from 'three';
import { readMotionFit } from '../src/core/creature_motion/MotionFit.js';
import { sampleBipedSwing } from '../src/core/creature_motion/BipedSwing.js';
import { samplePosture } from '../src/core/creature_motion/PostureCycle.js';

// Same 58/32/6 hip, knee, ankle lattice and bone names as the crypt warden.
const joints={};
function joint(name,parentId,x,y,z) {
  joints[name]={name,parentId,pivotLocal:{x:x/64,y:y/64,z:z/64}};
}
joint('pelvis','root',0,58,0);
joint('torso','pelvis',0,8,0);
const frame={up:[0,1,0],forward:[0,0,1]};
const contacts=['L','R'].map(id=>{
  const chain=['leg_'+id+'_upper','leg_'+id+'_lower','foot_'+id];
  joint(chain[0],'pelvis',id==='L'?-8:8,0,0);
  joint(chain[1],chain[0],0,-26,0);
  joint(chain[2],chain[1],0,-26,-1);
  return {id,chain,at:[0,-6/64,1/64],...frame};
});
const fit=readMotionFit({version:1,preset:'humanoid',contacts,anchors:[
  {id:'seat',bone:'pelvis',at:[0,-.09,-.04],...frame},
  {id:'back',bone:'torso',at:[0,.2,-.12],...frame},
]},joints);
const swing=(phase,occupiedHands,speedMps=2)=>sampleBipedSwing({fit,phase,speedMps,occupiedHands});
const surface={at:[.05,.45,-.28],normal:[0,1,0],forward:[0,0,1]};
const standing={mainDelta:[0,.002,0],rotation:{head:[.13,0,0]}};
const posture=(key,stage,u,other={})=>samplePosture({fit,key,stage,u,surface,pose:standing,joints,...other});
const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-10,x+' != '+y);

test('both upper arms counter the same-side thighs, including reversal',()=>{
  for (const speed of [-1.4,1.5,4]) for (let i=0;i<60;i++) {
    const {pose:{rotation:r},feet}=swing(i/60,[],speed);
    for (const {id} of feet) {
      const upper=id+'_upper';
      close(r['arm_'+upper][0],-.9*r['leg_'+upper][0]);
      assert.ok(r['leg_'+id+'_lower'][0]>=0);
    }
  }
  assert.ok(swing(.3,[],0).feet.every(f=>f.stance && f.weight===1));
  assert.ok(swing(.45,[],4).feet.every(f=>!f.stance));
});

test('a reserved grip stays steady without suppressing its peer or changing steps',()=>{
  for (const id of ['L','R']) {
    const peer=id==='L'?'R':'L';
    const fixed=swing(0,[id]).pose.rotation;
    for (const phase of [.1,.35,.58,.91]) {
      const full=swing(phase), held=swing(phase,{[id]:true});
      assert.deepEqual(held.feet,full.feet);
      for (const part of ['_upper','_lower']) {
        const reserved='arm_'+id+part, free='arm_'+peer+part;
        assert.deepEqual(held.pose.rotation[reserved],fixed[reserved]);
        assert.deepEqual(held.pose.rotation[free],full.pose.rotation[free]);
      }
    }
  }
  assert.throws(()=>swing(.1,['tail']),TypeError);
});

test('enter, hold, interrupted exit and return preserve the standing baseline',()=>{
  for (const key of ['sit','lie_down','crouch']) {
    const options=key==='crouch'?{surface:{...surface,at:[0,0,0]}}:{};
    const sample=(stage,u)=>posture(key,stage,u,options);
    assert.deepEqual(sample('enter',0).pose,standing);
    assert.deepEqual(sample('exit',1).pose,standing);
    assert.deepEqual(sample('enter',1),sample('hold',.3));
    assert.deepEqual(sample('exit',0),sample('hold',1));
    assert.deepEqual(sample('enter',.375),sample('exit',.625));
    assert.ok(sample('hold',1).pose.mainDelta[1]<0);
    assert.deepEqual(sample('hold',1).pose.rotation.head,standing.rotation.head);
    if (key==='crouch') for (const support of sample('hold',1).supports) {
      close(support.at[1],0);
      assert.equal(support.weight,1);
    }
  }
});

test('actual seat and back markers meet the supplied surface, including changed height and tilt',()=>{
  for (const [i,key] of ['sit','lie_down'].entries()) {
    for (const y of [.35,.62]) {
      const at=[.1,y,-.2];
      const {pose,supports}=posture(key,'hold',0,{surface:{at,normal:[.6,.8,0],forward:[0,0,1]}});
      const p=new Vector3(...fit.anchors[i].at);
      if (key==='lie_down') p.applyEuler(new Euler(...pose.rotation.torso)).y+=8/64;
      p.applyEuler(new Euler(...pose.rotation.pelvis)).y+=58/64;
      p.add(new Vector3(...pose.mainDelta));
      close(p.distanceTo(new Vector3(...at)),0);
      assert.ok(supports.every(s=>!s.stance && s.weight===0));
    }
  }
});

test('missing service target or semantic marker cannot authorize a pose',()=>{
  assert.deepEqual(posture('lie_down','enter',.5,{surface:null}),{ok:false,reason:'missing_surface'});
  assert.deepEqual(posture('sit','hold',1,{fit:{...fit,anchors:[]}}),{ok:false,reason:'missing_anchor'});
  assert.equal(posture('sit','hold',1,{joints:null}).status,'unverified');
  assert.throws(()=>posture('sit','enter',2),RangeError);
  assert.throws(()=>posture('sit','hold',0,{surface:{...surface,normal:[0,0,1]}}),RangeError);
});
