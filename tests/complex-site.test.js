import test from 'node:test';
import assert from 'node:assert/strict';
import { readComplexPlan } from '../src/world/architecture/ComplexPlan.js';
import { surveyComplexSite } from '../src/world/complex/SiteFit.js';
import { restoreSiteChanges } from '../src/world/complex/SiteChanges.js';

const plan=readComplexPlan({
  id:'embankment',version:1,revision:3,
  modules:['suite','loft'].map(id=>({id,interfaceId:'guest',sizeM:[8,4,8]})),
  groups:[{id:'rooms',turn:0,atM:[0,0,0],repeat:[24,12,20],choices:['loft','suite']}],
  streets:[{group:'rooms',index:[0,0,19],port:'street'}]
});
const transform={at:[30,2,-10],turn:1};
const dry={heightM:2,waterY:null,material:'sandstone'};
const survey=patch=>surveyComplexSite({plan,transform,sample:()=>dry,...patch});
const first={group:'rooms',index:[3,7,6],revision:8,roomId:'702',pin:'suite',serviceRefs:{lease:'l9'}};
const second={...first,index:[3,8,6],roomId:'802',serviceRefs:['clerk93']};
const snapshot={siteId:'dock',planId:plan.id,revision:3,changes:[second,first]};
const restore=patch=>restoreSiteChanges({plan,siteId:'dock',seed:7,snapshot:{...snapshot,...patch}});

test('the dry perimeter cannot conceal an interior pool on a rotated 192 by 160 m foundation',()=>{
  const report=survey({sample:(x,z)=>x===110 && z===-106 ? {...dry,waterY:2.4}:dry});
  assert.equal(report.status,'failed');
  assert.deepEqual(report.findings.map(f=>[f.code,f.at]),[['flooded',[110,2,-106]]]);
  assert.equal(report.regions[0].samples,193*161);
  assert.equal(survey({}).status,'passed');
  for (const heightM of [1,3]) assert.equal(survey({sample:()=>({...dry,heightM})}).status,'failed');
});

test('street samples, exclusions and unknowns respect the transformed footprint',()=>{
  const missing=survey({sample:x=>x>190?null:dry});
  assert.equal(missing.status,'unverified');
  assert.equal(missing.findings[0].subjectId,JSON.stringify(['rooms',[0,0,19],'street']));
  assert.equal(survey({sample:undefined}).status,'unverified');
  assert.equal(survey({sample:()=>({heightM:2})}).status,'unverified');
  const area={minM:[190,2,-11],maxM:[191,4,-10]};
  const road=survey({protectedAreas:[area]});
  assert.equal(road.status,'failed');
  assert.equal(road.findings.length,1);
  assert.equal(road.findings[0].code,'protected_area');
  assert.equal(survey({protectedAreas:[{minM:[190,4,-11],maxM:[191,8,-10]}]}).status,'passed');
  assert.throws(()=>survey({transform:{at:[0,0,0],turn:4}}),TypeError);
  assert.throws(()=>survey({protectedAreas:[{minM:[0],maxM:[1]}]}),TypeError);
});

test('restore returns detached sparse references and pins in stable address order',()=>{
  const result=restore({});
  assert.ok(result.ok);
  assert.deepEqual(result.changes,[first,second]);
  assert.notEqual(result.changes[0].serviceRefs,first.serviceRefs);
  assert.equal(result.pins[JSON.stringify(['dock','embankment','rooms',3,7,6])],'suite');
  assert.ok(Object.isFrozen(result.changes[0].index));
  assert.ok(Object.isFrozen(result.changes[1].serviceRefs));
  assert.deepEqual(snapshot.changes,[second,first]);
});

test('the entire restore is rejected for a wrong address, stale plan, bad variant or duplicate room',()=>{
  const before=structuredClone(snapshot);
  const invalid=[{siteId:'sea'},{revision:1},{planId:'house'},
    ...[{index:second.index},{roomId:second.roomId},{pin:'hut'},{group:'other'},
      {index:[24,3,0]},{revision:-1},{serviceRefs:{lease:{price:100}}},
      {serviceRefs:[()=>{throw Error('must never execute');}]},{balance:1}]
      .map(delta=>({changes:[second,{...first,...delta}]}))];
  for (const patch of invalid) {
    const result=restore(patch);
    assert.equal(result.ok,false);
    assert.equal(result.changes,undefined);
    assert.equal(result.pins,undefined);
  }
  assert.deepEqual(snapshot,before);
  for (const field of ['group','index','revision']) {
    const item=structuredClone(first);
    delete item[field];
    assert.equal(restore({changes:[item]}).ok,false);
  }
  assert.equal(restore({changes:[{group:'rooms',index:[0,0,0],revision:1,serviceRefs:{}}]}).ok,false);
});
