import test from 'node:test';
import assert from 'node:assert/strict';
import { Euler, Matrix4, Vector3 } from 'three';
import { jointLimits } from '../src/core/creature_motion/JointConstraints.js';
import { readMotionFit } from '../src/core/creature_motion/MotionFit.js';
import { solveForage } from '../src/core/creature_motion/ForagePose.js';
import { sampleHeavyStrike } from '../src/core/creature_motion/HeavyStrike.js';

const normal=[0,1,0], forward=[0,0,1], pose={mainDelta:[0,0,0],rotation:{}};
const dna={windup:.7,strike:.23,recovery:.61};
const actorWorld=new Matrix4().makeRotationY(-.45).setPosition(3,2,-4).elements;
function animal(preset='ungulate') {
  const joints={};
  function joint(name,parentId,pivotLocal) {
    const main=name==='pelvis';
    joints[name]={name,parentId,pivotLocal,limits:jointLimits(name,main),main};
  }
  joint('root',null,[0,0,0]);
  joint('pelvis','root',[0,.8,-.4]);
  joint('torso','pelvis',[0,0,.4]);
  joint('neck_0','torso',[0,.05,.35]);
  joint('head','neck_0',[0,.05,.45]);
  const contacts=['FL','FR','BL','BR'].map(id=>{
    const front=id[0]==='F';
    const chain=['a_'+id,'b_'+id,'pad_'+id];
    joint(chain[0],front?'torso':'pelvis',[id[1]==='L'?-.22:.22,0,front?.35:0]);
    joint(chain[1],chain[0],[0,-.33,0]);
    joint(chain[2],chain[1],[0,-.39,0]);
    return {id,chain,at:[0,-.08,.025],up:normal,forward};
  });
  const anchors=[{id:'muzzle',bone:'head',at:[0,-.07,.36],up:normal,forward}];
  const fit=readMotionFit({version:1,preset,contacts,anchors},joints);
  return {joints,fit,actorWorld,pose,normal};
}

function world({joints,actorWorld},sample,bone,point) {
  const p=new Vector3(...point);
  for (let k=bone;k;k=joints[k].parentId) {
    p.applyEuler(new Euler(...(sample.rotation[k]??[0,0,0])));
    if (joints[k].main) p.add(new Vector3(...sample.mainDelta));
    p.add(new Vector3(...joints[k].pivotLocal));
  }
  return p.applyMatrix4(new Matrix4().fromArray(actorWorld));
}
function mouth(input,sample) {
  const {bone,at}=input.fit.anchors[0];
  return world(input,sample,bone,at);
}

test('reach is measured at the muzzle after joint projection, in world metres',()=>{
  const input=animal();
  const target=mouth(input,{...pose,rotation:{head:[.26,0,0]}}).toArray();
  const copy=structuredClone(input);
  const result=solveForage({...input,target});
  const distance=mouth(input,result.pose).distanceTo(new Vector3(...target));
  assert.ok(result.reachable && distance<1e-5);
  assert.ok(Math.abs(distance-result.residualM)<1e-9);
  assert.ok(result.pose.rotation.head[0]>.2);
  assert.deepEqual(solveForage({...input,target}),result);
  assert.deepEqual(input,copy);
});

test('lower targets recruit the chest and legs without shifting the planted feet',()=>{
  const input=animal();
  const target=mouth(input,{mainDelta:[0,-.035,0],rotation:{
    pelvis:[.2,0,0],torso:[.17,0,0],neck_0:[.29,0,0],head:[.35,0,0],
  }}).toArray();
  const result=solveForage({...input,target});
  assert.ok(result.reachable,JSON.stringify(result));
  assert.ok(result.pose.rotation.torso[0]>.1);
  assert.ok(Math.abs(result.pose.rotation.b_FL[0])>.1);
  for (const c of input.fit.contacts) {
    const point=p=>world(input,p,c.chain.at(-1),c.at);
    assert.ok(point(result.pose).distanceTo(point(pose))<.001);
  }
  // Merely touching the food would put a foreleg beyond its knee stop.
  const low=mouth(input,{mainDelta:[0,-.09,0],rotation:{
    pelvis:[.24,0,0],torso:[.2,0,0],neck_0:[.36,0,0],head:[.4,0,0],
  }}).toArray();
  const limited=solveForage({...input,target:low});
  for (const c of input.fit.contacts) {
    const point=p=>world(input,p,c.chain.at(-1),c.at);
    assert.ok(point(limited.pose).distanceTo(point(pose))<.001);
  }
  assert.equal(limited.reachable,limited.residualM<=.001);
  const missing=solveForage({...input,target,supports:[{id:'FL',status:'unverified'}]});
  assert.equal(missing.reachable,false);
  assert.equal(missing.status,'unverified');
});

test('a grass plane below reach reports actual residuals and respects locked joints',()=>{
  const input=animal();
  const target=[3,-4,-4];
  input.joints.head.limits=jointLimits('head',false,{rx:[-.04,.04],bend:.05});
  const result=solveForage({...input,target});
  assert.equal(result.reachable,false);
  const distance=mouth(input,result.pose).distanceTo(new Vector3(...target));
  assert.ok(distance>4 && Math.abs(distance-result.residualM)<1e-9);
  assert.ok(result.pose.mainDelta[1]>=-.18);
  assert.ok(Math.abs(result.pose.rotation.head[0])<=.04);
  assert.ok(Math.hypot(...result.pose.rotation.head.slice(0,2))<=.050001);
});

test('missing, detached and foot-bound muzzle markers never produce a reach claim',()=>{
  const input=animal();
  const target=mouth(input,pose).toArray();
  for (const anchor of [null,{id:'seat',bone:'head'},{id:'muzzle',bone:'gone'},
    {id:'muzzle',bone:'pad_FL'},{id:'muzzle',bone:'pelvis'}]) {
    const fit={...input.fit,anchors:anchor?[{...input.fit.anchors[0],...anchor}]:[]};
    const out=solveForage({...input,fit,target});
    assert.equal(out.status,'unverified');
    assert.equal(out.reachable,false);
    assert.equal(out.residualM,null);
  }
  assert.throws(()=>solveForage({...input,target,normal:[0,0,0]}),RangeError);
});

test('heavy strike runs on DNA boundaries, shifts weight before rise and returns to rest',()=>{
  const input={...animal('heavy'),side:'L',dna};
  const at=elapsed=>sampleHeavyStrike({...input,elapsed});
  const {windup:w,strike:s,recovery:r}=dna;
  assert.deepEqual(at(0).pose,pose);
  const shift=at(.15*w);
  assert.ok(shift.pose.mainDelta[2]<0);
  assert.ok(Math.abs(shift.pose.rotation.pelvis[0])<.05);
  const loaded=at(.25*w).feet;
  assert.ok(loaded[0].weight>0 && loaded[0].weight<1);
  assert.equal(at(w-.001).stage,'windup');
  assert.equal(at(w).stage,'strike');
  assert.equal(at(w+s).stage,'recovery');
  assert.equal(at(w+s+r).stage,'done');
  assert.deepEqual(at(w+s+r).pose,pose);
  assert.ok(at(w+s+r).feet.every(f=>f.stance && f.weight===1));
  const high=at(w), low=at(w+s);
  assert.ok(high.feet.slice(0,2).every(f=>!f.stance && f.weight===0));
  assert.ok(high.feet.slice(2).every(f=>f.stance && f.weight===1));
  const wrist=p=>world(input,p.pose,'pad_FL',[0,0,0]).y;
  assert.ok(wrist(high)>wrist(low)+.4);
  assert.deepEqual(at(w),high);
  for (const edge of [w,w+s,w+s+r]) {
    assert.ok(Math.abs(wrist(at(edge-1e-6))-wrist(at(edge+1e-6)))<1e-6);
  }
});

test('mirrored leads share one clock and use real chain ids, invalid timings are rejected',()=>{
  const input={...animal('heavy'),dna};
  const before=structuredClone(input);
  for (let i=0;i<45;i++) {
    const elapsed=i/30;
    const left=sampleHeavyStrike({...input,side:'L',elapsed});
    const right=sampleHeavyStrike({...input,side:'R',elapsed});
    assert.deepEqual(left.feet,right.feet);
    assert.equal(left.stage,right.stage);
    assert.equal(left.pose.mainDelta[0]+right.pose.mainDelta[0],0);
    for (const [id,[x,y,z]] of Object.entries(left.pose.rotation)) {
      const opposite=id.replace(/[LR]$/,s=>s==='L'?'R':'L');
      const [a,b,c]=right.pose.rotation[opposite];
      assert.equal(x,a);
      assert.equal(Math.abs(y+b),0);
      assert.equal(Math.abs(z+c),0);
    }
  }
  assert.deepEqual(input,before);
  assert.throws(()=>sampleHeavyStrike({...input,side:'L',elapsed:-.1}),RangeError);
  assert.throws(()=>sampleHeavyStrike({...input,dna:{...dna,windup:0},side:'R',elapsed:0}),RangeError);
  assert.throws(()=>sampleHeavyStrike({...input,side:'front',elapsed:0}),TypeError);
});

test('the airborne front pads clear the standing plane throughout the return arc',()=>{
  const input={...animal('heavy'),dna,side:'L'};
  const lows=[];
  for (let i=0;i<93;i++) {
    const elapsed=i/60;
    const sample=sampleHeavyStrike({...input,elapsed});
    for (const c of input.fit.contacts.slice(0,2)) {
      if (sample.feet.find(f=>f.id===c.id).stance) continue;
      const height=p=>world(input,p,c.chain.at(-1),c.at).y;
      const dy=height(sample.pose)-height(pose);
      if (dy<-.001) lows.push({elapsed,id:c.id,dy});
    }
  }
  assert.equal(lows.length,0,JSON.stringify(lows.sort((a,b)=>a.dy-b.dy).slice(0,3)));
});
