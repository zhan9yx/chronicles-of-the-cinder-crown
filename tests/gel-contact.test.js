import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4 } from 'three';
import { sampleGelCycle } from '../src/core/creature_motion/GelCycle.js';
import { measureGelEnvelope } from '../src/core/creature_motion/GelEnvelope.js';

const up=[0,1,0];
const floor={at:[0,0,0],normal:up};
const world=new Matrix4().elements;
const cycleAt=(phase,clip='run',heightM=1,normal=up)=>
  sampleGelCycle({phase,clip,heightM,normal,contact:true});
const envelope=(vertices,cycle,extra={})=>measureGelEnvelope({vertices,world,cycle,plane:floor,...extra});
const close=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<tol,a+' != '+b);

test('impact, launch and the cycle seam are continuous for each size',()=>{
  for (const height of [.28,.75,1.38]) for (const clip of ['walk','pulse','run','jump']) {
    for (const edge of [0,.13,.26,.7,.81]) {
      const a=cycleAt((edge+1-1e-9)%1,clip,height);
      const b=cycleAt(edge+1e-9,clip,height);
      for (const key of ['scale','offsetM']) for (let i=0;i<3;i++) close(a[key][i],b[key][i],1e-7);
    }
    const compressed=cycleAt(.81,clip,height);
    assert.ok(compressed.scale[1]<cycleAt(.13,clip,height).scale[1]);
    assert.ok(compressed.scale[0]>1);
    assert.equal(compressed.offsetM[1],0);
    const apex=cycleAt(.48,clip,height);
    assert.equal(apex.stage,'airborne');
    assert.ok(apex.offsetM[1]>0 && apex.offsetM[1]<=height*.5);
  }
});

test('two lobes, their cores and the membrane share a fixed base on a banked plane',()=>{
  const normal=[-.6,.8,0], plane={at:[2,3,4],normal};
  const frame=new Matrix4().makeRotationZ(Math.asin(.6)).setPosition(...plane.at).elements;
  for (const heightM of [.3,.6,1.4]) {
    const shell=new Float64Array([-.6,0,0,.6,0,0,-.2,heightM,0,.2,heightM,0,0,.7*heightM,0]);
    const core=new Float64Array([-.2,.2*heightM,0,.2,.62*heightM,0]);
    for (const clip of ['idle','pulse','run']) for (let i=0;i<=120;i++) {
      const cycle=cycleAt(i/120,clip,heightM,normal);
      const shader={time:i/30,phase:.24,baseY:0,heightM};
      const membrane=envelope(shell,cycle,{world:frame,plane,shader});
      const inner=envelope(core,cycle,{world:frame,plane});
      close(membrane.minDistanceM,Math.hypot(...cycle.offsetM));
      close(membrane.volumeRatio,1);
      assert.ok(inner.minDistanceM>membrane.minDistanceM && inner.maxDistanceM<membrane.maxDistanceM);
      if (clip==='idle' || cycle.stage!=='airborne') close(membrane.minDistanceM,0);
    }
  }
});

test('gel vertex height, origin phase and lateral ripple are included after the bind measurement',()=>{
  const vertices=new Float32Array([0,-.25,0,0,.25,0,0,.75,0]);
  const translated=new Matrix4().makeTranslation(2,.25,1).elements;
  const time=.4;
  const shader={time,phase:Math.PI/2-2*1.7-2.3-time*3.4,baseY:-.25,heightM:1};
  const cycle=cycleAt(.81);
  const scale=cycle.scale[1];
  const aligned={world:translated,baseY:-.25};
  const bind=envelope(vertices,cycleAt(0),aligned);
  const body=envelope(vertices,cycle,aligned);
  const membrane=envelope(vertices,cycle,{...aligned,shader});
  close(bind.maxDistanceM,1);
  close(body.maxDistanceM,scale);
  close(membrane.maxDistanceM,1.075*scale);
  close(membrane.minDistanceM,0);
  const side={normal:[1,0,0],at:[2,0,0]};
  const rim=envelope([0,.25,0],cycle,{...aligned,shader,plane:side});
  close(rim.minDistanceM,cycle.scale[0]*.0125*Math.sin(Math.PI/2+2));
});

test('side tilt and translated low vertices report signed penetration instead of flattening the result',()=>{
  const tilted=new Matrix4().makeRotationZ(Math.PI/6).elements;
  const vertices=[-1,0,0,1,0,0];
  const {minDistanceM,maxDistanceM}=envelope(vertices,cycleAt(0),{world:tilted});
  close(minDistanceM,-.5);
  close(maxDistanceM,.5);
  assert.deepEqual(vertices,[-1,0,0,1,0,0]);
});

test('missing ground is unverified, recovery is stateless and malformed transforms fail closed',()=>{
  const input={phase:.48,heightM:.6,clip:'run',normal:up};
  const lost=sampleGelCycle({...input,contact:false});
  assert.deepEqual(lost.scale,[1,1,1]);
  assert.deepEqual(lost.offsetM,[0,0,0]);
  assert.equal(envelope([0,0,0],lost).minDistanceM,null);
  const resumed=sampleGelCycle({...input,contact:true});
  assert.deepEqual(resumed,cycleAt(.48,'run',.6));
  assert.equal(envelope([0,0,0],resumed,{plane:null}).status,'unverified');
  assert.throws(()=>cycleAt(.5,'run',-1),RangeError);
  assert.throws(()=>cycleAt(.5,'run',1,[1,1,0]),RangeError);
  assert.throws(()=>envelope([0,NaN,0],resumed),TypeError);
  assert.throws(()=>envelope([0,0],resumed),TypeError);
  assert.throws(()=>envelope([0,0,0],resumed,{world:new Matrix4().makeScale(1,2,1).elements}),RangeError);
});
