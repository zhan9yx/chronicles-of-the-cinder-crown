import test from 'node:test';
import assert from 'node:assert/strict';
import { compileDrapeZones } from '../src/avatar/DrapeZones.js';
import { selectDrapeMode } from '../src/avatar/DrapeCadence.js';

const hints = {softClothZones:[{zoneId:'cape',anchorBoneId:'clavicle_bridge'},
  {zoneId:'hem',anchorBoneId:'spine_upper'}]};
const boneMap = {clavicle_bridge:'cape.root',spine_upper:'cape.root'};
const panels = hints.softClothZones.map(({zoneId}) => Object.freeze({zoneId,socketId:'cape.root',
  channel:'cloth_wearable',pinnedEdge:'top',buffer:{cols:6,rows:8,width:.3,length:.5}}));

test('two named soft regions are matched in declared order and hardware remains independent', () => {
  const {zones,gaps} = compileDrapeZones({hints,boneMap,panels:[...panels].reverse()});
  assert.deepEqual(gaps,[]);
  assert.equal(zones[0].panel,panels[0]);
  assert.equal(zones[1].socketId,'cape.root');
  assert.deepEqual(compileDrapeZones({hints:{},panels:[]}),{zones:[],gaps:[]});
});

test('hints cannot synthesize missing panels, sockets or top pins', () => {
  for (const change of [{panels:[]},{boneMap:{}},{panels:[{...panels[0],pinnedEdge:null},panels[1]]},
    {panels:[panels[0],{...panels[1],channel:'solid'}]},{panels:[panels[0],{...panels[1],socketId:'belt.L'}]}])
    assert.ok(compileDrapeZones({hints,boneMap,panels,...change}).gaps.length);
  assert.throws(() => compileDrapeZones({hints,boneMap,panels:[...panels,panels[0]]}),TypeError);
});

test('outward thresholds and inward hysteresis avoid solver churn across pause and occlusion', () => {
  let previous;
  for (const [distanceM,mode,extra] of [[11.99,'near'],[12,'wind'],[11.99,'wind'],[11,'near'],
    [94.99,'wind'],[95,'frozen'],[94.9,'frozen'],[90,'wind'],[0,'near'],[0,'frozen',{paused:true}],
    [0,'frozen',{visible:false}],[0,'near']]) {
    const next = selectDrapeMode({distanceM,previous,...extra});
    assert.deepEqual(next,{mode,reset:mode !== previous?.mode});
    previous = next;
  }
  assert.throws(() => selectDrapeMode({distanceM:NaN}),RangeError);
});
