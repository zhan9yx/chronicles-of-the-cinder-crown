import test from 'node:test';
import assert from 'node:assert/strict';
import { Euler, Matrix4, Vector3 } from 'three';
import { jointLimits } from '../src/core/creature_motion/JointConstraints.js';
import { readMotionFit } from '../src/core/creature_motion/MotionFit.js';
import { resolveSupportTargets } from '../src/core/creature_motion/SupportTargets.js';
import { solveGroundPose, poseWorldByBone } from '../src/core/creature_motion/ContactSolve.js';

const ids=['FL','FR','BL','BR'], up=[0,1,0], forward=[0,0,1];
const phase=ids.map(id=>({id,stance:true,weight:1}));
const flat=([x,,z])=>({at:[x,0,z],normal:up});
const rest={mainDelta:[0,0,0],rotation:{}};
const close=(a,b,tolerance=1e-6)=>assert.ok(Math.abs(a-b)<tolerance,a+' differs from '+b);

function animal(scale=1,embedded=false) {
  const joints={};
  function joint(name,parentId,xyz) {
    const [x,y,z]=xyz.map(v=>v*scale);
    const main=name==='pelvis';
    joints[name]={name,parentId,pivotLocal:{x,y,z},main,limits:jointLimits(name,main)};
  }
  joint('root',null,[0,0,0]);
  joint('pelvis','root',[0,1,-.3]);
  joint('torso','pelvis',[0,0,.3]);
  const contacts=ids.map(id=>{
    const front=id[0]==='F', side=id[1]==='L'?-1:1;
    const chain=['upper_'+id,'lower_'+id];
    joint(chain[0],front?'torso':'pelvis',[side*.22,0,front?.3:0]);
    joint(chain[1],chain[0],[0,-.45,0]);
    if (!embedded) {
      chain.push('paw_'+id);
      joint(chain[2],chain[1],[0,-.45,0]);
    }
    const at=embedded?[0,-.55*scale,.04*scale]:[0,-.1*scale,0];
    return {id,chain,at,up,forward};
  });
  return {joints,fit:readMotionFit({version:1,preset:'plantigrade',contacts},joints)};
}

// Independent of solver kinematics. Rebuild final matrices from bind pivots
// exactly as the renderer does, including the main joint's local displacement.
function readBack({joints,pose,actorWorld}) {
  const out={};
  for (const [id,{pivotLocal:p,parentId,main}] of Object.entries(joints)) {
    const local=new Matrix4().makeRotationFromEuler(new Euler(...(pose.rotation[id]??[0,0,0])));
    const v=new Vector3(p.x,p.y,p.z);
    if (main) v.add(new Vector3(...pose.mainDelta));
    out[id]=local.setPosition(v).premultiply(out[parentId]??new Matrix4().fromArray(actorWorld));
  }
  return out;
}

function targets(input,previous,sampleGround=flat,feet=phase) {
  const worldByBone=poseWorldByBone(input);
  return resolveSupportTargets({fit:input.fit,worldByBone,phase:feet,sampleGround,previous});
}

test('two sizes retain all four world contacts through breathing, root turn and clone replay',()=>{
  for (const scale of [.34,1.15]) {
    const actorWorld=new Matrix4().makeRotationY(.69).setPosition(4,0,-2).elements;
    const input={...animal(scale),pose:rest,actorWorld};
    const initial=targets(input);
    let previous=initial.next;
    for (let i=0;i<=60;i++) {
      const t=Math.sin(i*Math.PI/30);
      const pose={mainDelta:[.004*scale*t,.012*scale*t,0],rotation:{torso:[.035*t,.014*t,.007*t]}};
      const sample={...input,pose};
      const {supports,next}=targets(sample,previous);
      previous=next;
      assert.deepEqual(supports,initial.supports);
      const out=solveGroundPose({...sample,supports});
      const matrices=readBack({...input,pose:out.pose});
      assert.deepEqual(out.pose.rotation.torso,pose.rotation.torso);
      for (const [j,c] of input.fit.contacts.entries()) {
        const m=matrices[c.chain.at(-1)];
        const expected=new Vector3(...supports[j].at);
        const actual=new Vector3(...c.at).applyMatrix4(m);
        close(actual.distanceTo(expected),0);
        close(new Vector3(...up).transformDirection(m).y,1);
        close(out.residuals[j].distanceM,actual.distanceTo(expected));
      }
      if (i===18) {
        const clone=Object.values(input.joints).reverse();
        assert.deepEqual(solveGroundPose({...sample,joints:clone,supports}),out);
      }
    }
  }
});

test('a slope changes ankle orientation, preserves tangent lock and reports embedded sole angle',()=>{
  const n=new Vector3(-.16,1,-.07).normalize();
  const ground=([x,,z])=>({at:[x,.16*x+.07*z,z],normal:n.toArray()});
  for (const embedded of [false,true]) {
    const input={...animal(1,embedded),pose:rest,actorWorld:new Matrix4().elements};
    const first=targets(input,null,ground);
    const moved={...input,pose:{mainDelta:[.025,-.024,.015],rotation:{}}};
    const {supports}=targets(moved,first.next,ground);
    const {pose,residuals}=solveGroundPose({...moved,supports});
    const matrices=readBack({...input,pose});
    for (const [j,c] of input.fit.contacts.entries()) {
      const end=matrices[c.chain.at(-1)];
      const point=new Vector3(...c.at).applyMatrix4(end);
      close(point.distanceTo(new Vector3(...first.supports[j].at)),0);
      const angle=new Vector3(...up).transformDirection(end).angleTo(n);
      close(residuals[j].angleRad,angle);
      if (!embedded) close(angle,0);
    }
    if (embedded) assert.ok(residuals.some(row=>row.angleRad>.03));
  }
});

test('handoff blends the solve, swing releases locks and teleports plant afresh',()=>{
  const input={...animal(),pose:rest};
  const first=targets(input);
  const shifted={...input,actorWorld:new Matrix4().makeTranslation(.16,0,0).elements};
  const errors=[.1,.5,1].map(weight=>{
    const feet=phase.map(f=>({...f,weight}));
    const {supports}=targets(shifted,first.next,flat,feet);
    assert.deepEqual(supports[0].at,first.supports[0].at);
    return solveGroundPose({...shifted,supports}).residuals[0].distanceM;
  });
  assert.ok(errors[0]>errors[1] && errors[1]>errors[2]);
  close(errors[2],0);
  const swing=phase.map(({id})=>({id,stance:false,weight:0}));
  const {next,supports}=targets(shifted,first.next,flat,swing);
  assert.deepEqual(next,{});
  assert.deepEqual(solveGroundPose({...shifted,supports}),{pose:rest,residuals:[]});
  assert.deepEqual(targets(shifted,next),targets(shifted));
  const far={...input,actorWorld:new Matrix4().makeTranslation(-63,0,32).elements};
  assert.deepEqual(targets(far,first.next),targets(far));
});

test('unavailable terrain stays unverified while a short gap retains the lock',()=>{
  const input={...animal(),pose:rest};
  const first=targets(input);
  const gap=targets(input,first.next,()=>null);
  assert.ok(gap.supports.every(s=>s.status==='unverified' && s.at===null));
  const result=solveGroundPose({...input,supports:gap.supports});
  assert.ok(result.residuals.every(r=>r.status==='unverified'));
  assert.deepEqual(result.pose,rest);
  const shifted={...input,actorWorld:new Matrix4().makeTranslation(.09,0,0).elements};
  assert.deepEqual(targets(shifted,gap.next).supports,first.supports);
  assert.throws(()=>targets(input,null,()=>({at:up,normal:[0,0,0]})),RangeError);
  assert.throws(()=>targets(input,null,flat,[phase[0],phase[0]]),TypeError);
  assert.throws(()=>targets({...input,actorWorld:new Matrix4().makeScale(1,2,1).elements}),RangeError);
});

test('limits and combined bend apply before final distances, unreachable targets never translate the actor',()=>{
  const input={...animal(),pose:{mainDelta:[0,0,0],rotation:{torso:[.7,.7,.5]}}};
  const locked=jointLimits('upper_FL',false,{rx:[0,0],ry:[0,0],rz:[0,0]});
  for (const name of input.fit.contacts[0].chain) input.joints[name].limits=locked;
  const {supports}=targets(input);
  supports[0].at=[9,0,12];
  const copy=structuredClone({...input,supports});
  const out=solveGroundPose({...input,supports});
  assert.deepEqual({...input,supports},copy);
  assert.deepEqual(out.pose.rotation.upper_FL,[0,0,0]);
  const [x,y,z]=out.pose.rotation.torso;
  close(Math.hypot(x,y),.24);
  close(z,.18);
  assert.ok(out.residuals[0].distanceM>10);
  close(out.pose.mainDelta[0],0);
  close(out.pose.mainDelta[2],0);
  assert.ok(Math.abs(out.pose.mainDelta[1])<.2);
  assert.deepEqual(solveGroundPose({...input,supports}),out);
});
