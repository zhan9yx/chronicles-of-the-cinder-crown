import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4, Vector3 } from 'three';
import { readMotionFit } from '../src/core/creature_motion/MotionFit.js';
import { checkRide } from '../src/world/riding/RidePolicy.js';
import { resolveRiderFrame } from '../src/world/riding/RiderFrame.js';

const axes = {up:[0,1,0],forward:[0,0,1]};
const seat = readMotionFit({version:1,preset:'gel',contacts:[{id:'base',chain:['body'],at:[0,0,0],...axes}],
  anchors:[{id:'seat',bone:'body',at:[0,.3,.1],...axes}]},{body:{}}).anchors[0];
const request = {actorId:'ada',mountId:'horse_1',policy:{allowed:true,maxKg:90,requiresBond:true},
  bond:{ownerId:'ada',trusted:true},seat,loadKg:90,occupied:false,exitClear:true};

test('the same animal shape can represent a licensed mount or an ordinary wild bear', () => {
  assert.equal(checkRide(request).ok,true);
  const bear = {...request,mountId:'bear'};
  assert.equal(checkRide({...bear,policy:{...request.policy,allowed:false}}).ok,false);
  assert.equal(checkRide({...bear,policy:undefined}).ok,false);
  assert.equal(checkRide(bear).ok,true);
  assert.equal(checkRide({...bear,bond:null,policy:{...request.policy,requiresBond:false}}).ok,true);
});

test('missing or ambiguous host evidence never authorizes a ride', () => {
  for (const change of [{occupied:true},{occupied:undefined},{exitClear:false},{exitClear:undefined},
    {seat:{...seat,id:'pat_head'}},{seat:{...seat,id:'passenger'}},{seat:{...seat,bone:'root'}},
    {seat:{...seat,up:seat.forward}},{actorId:''},{actorId:'bob'},{bond:{ownerId:'ada',trusted:1}},
    {loadKg:Infinity},{loadKg:-1},{loadKg:90.01},{loadKg:'60'},{policy:{allowed:true,maxKg:90}}])
    assert.equal(checkRide({...request,...change}).ok,false,JSON.stringify(change));
});

test('rider pelvis follows a turning and scaled spine in metres without inheriting scale', () => {
  const pelvisLocal = [0,.7,0];
  for (const angle of [0,Math.PI/3,-Math.PI/2]) {
    const bone = new Matrix4().makeRotationY(angle).scale(new Vector3(2,3,.8)).setPosition(3,4,5);
    const input = {seat,boneWorld:{body:bone.toArray()},pelvisLocal};
    const result = resolveRiderFrame(input);
    const matrix = new Matrix4().fromArray(result.world);
    assert.ok(Math.abs(matrix.determinant()-1) < 1e-9);
    assert.ok(new Vector3(...seat.at).applyMatrix4(bone).distanceTo(
      new Vector3(...pelvisLocal).applyMatrix4(matrix)) < 1e-9);
    assert.deepEqual(resolveRiderFrame(input),result);
    assert.deepEqual(resolveRiderFrame({...input,boneWorld:bone.toArray(),
      pelvisLocal:new Matrix4().makeTranslation(...pelvisLocal).toArray()}),result);
  }
});

test('lost bones and malformed frames fail without an identity fallback', () => {
  const identity = new Matrix4().toArray();
  const input = {seat,boneWorld:identity,pelvisLocal:[0,0,0]};
  for (const change of [{boneWorld:{}},{boneWorld:null},{boneWorld:[...identity,0]},
    {boneWorld:new Matrix4().makeScale(1,0,1).toArray()},{pelvisLocal:[Infinity,0,0]},
    {boneWorld:new Matrix4().makeScale(-1,1,1).toArray()},{pelvisLocal:null},{seat:{...seat,id:'cargo'}}])
    assert.equal(resolveRiderFrame({...input,...change}).ok,false);
});
