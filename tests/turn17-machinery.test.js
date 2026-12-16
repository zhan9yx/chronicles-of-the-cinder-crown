import test from 'node:test';
import assert from 'node:assert/strict';
import { Group } from 'three';
import { KineticAndWaterDriver } from '../src/core/asset_runtime/KineticAndWaterDriver.js';
import { checkActuatorSweep } from '../src/world/machinery/ActuatorSweep.js';
import { createActuatorProjection } from '../src/world/machinery/ActuatorProjection.js';

function setup(opts) {
  const root=new Group(), child=new Group();
  child.name='part';
  root.add(child);
  const driver=new KineticAndWaterDriver({update(){}});
  const part={node:'part',mode:'actuator',axis:[0,1,0],amplitude:3,speed:24,...opts};
  const binding=driver.bind(root,{kineticParts:[part]});
  const view=createActuatorProjection({bindings:[{hostId:'tower',portId:'pull',node:'part',binding}],canSee:()=>true});
  const apply=(active,revision)=>view.apply({hostId:'tower',portId:'pull',active,revision});
  return {driver,child,apply,motion:binding.nodes.get('part').motion};
}

test('Vertical grille and host sweep use the same linear stroke in both directions',()=>{
  const {driver,child,apply,motion}=setup({travel:'slide'});
  const bounds={min:[0,0,0],max:[1,.2,1]};
  for (const from of [true,false]) {
    const r=checkActuatorSweep(motion,{bounds,from,to:!from,blocked:b=>b.min[1]<1 && b.max[1]>1});
    assert.equal(r.reason,'blocked');
    assert.deepEqual(r.samples[0].max,[1,3.2,1]);
    assert.equal(checkActuatorSweep(motion,{bounds,from,to:!from,blocked:()=>false}).ok,true);
  }
  driver.update(0,0);
  assert.equal(child.position.y,0);
  assert.ok(apply(true,1).ok);
  driver.update(.25,0);
  assert.ok(child.position.y>2.98);
  assert.equal(child.quaternion.w,1);
  assert.ok(apply(false,2).ok);
  driver.update(.5,0);
  assert.ok(child.position.y<.01);
  driver.dispose();
  assert.equal(child.position.y,0);
});

test('Diagonal slides refine empty corners and reject mid-travel hits',()=>{
  const {motion,driver}=setup({axis:[1,1,0],travel:'slide'});
  const probe=(x,y)=>checkActuatorSweep(motion,{bounds:{min:[0,0,0],max:[.1,.1,.1]},from:0,to:1,
    blocked:({min,max})=>min[0]<x && max[0]>x && min[1]<y && max[1]>y});
  assert.equal(probe(.1,2).ok,true);
  assert.equal(probe(1.25,1.25).reason,'blocked');
  driver.dispose();
});

test('Bell swing is bounded and requires a projected control, reset damps to rest',()=>{
  const {driver,apply,child}=setup({cycleSeconds:2,amplitude:.5});
  driver.update(1,0);
  assert.equal(child.quaternion.y,0);
  apply(true,1);
  driver.update(2,0);
  assert.equal(child.quaternion.y,0);
  driver.update(3,0);
  assert.ok(child.quaternion.y>.24 && child.quaternion.y<=Math.sin(.25));
  apply(false,2);
  driver.update(5,0);
  assert.ok(child.quaternion.y<.001);
  driver.dispose();
  assert.throws(()=>setup({cycleSeconds:0}),/period/);
  assert.throws(()=>setup({travel:'unknown'}),/travel/);
});

test('gallery can accelerate and reset the clock without advancing light or world time',async()=>{
  const {attachMechanismPreview}=await import('../src/dev/showcase/MechanismPreview.js');
  const root=new Group(), hand=new Group();
  hand.name='minute';
  root.add(hand);
  const light=[];
  const driver=new KineticAndWaterDriver({update:(t,h)=>light.push(h)});
  const binding=driver.bind(root,{kineticParts:[{node:'minute',axis:[0,0,1],mode:'clock',periodHours:1}]});
  const gallery={binding,updateSurfaces:(s,h,clock)=>driver.update(s,h,undefined,clock)};
  attachMechanismPreview(gallery);
  const stage=gallery.stage;
  stage.reset();
  assert.equal(stage.active,false);
  stage.commands[0][1]();
  stage.advance(15);
  gallery.updateSurfaces(15,12);
  assert.ok(Math.abs(hand.quaternion.z+Math.SQRT1_2)<1e-6);
  stage.commands[1][1]();
  gallery.updateSurfaces(15,12);
  assert.ok(Math.abs(hand.quaternion.z)<1e-6);
  assert.deepEqual(light,[12,12]);
  driver.dispose();
});
