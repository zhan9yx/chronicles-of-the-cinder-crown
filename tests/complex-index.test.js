import test from 'node:test';
import assert from 'node:assert/strict';
import { readComplexPlan } from '../src/world/architecture/ComplexPlan.js';
import { indexComplex } from '../src/world/complex/CellIndex.js';
import { pairBoundaries } from '../src/world/complex/BoundaryPairs.js';

const options={siteId:'cliff',seed:42};
const plan=readComplexPlan({
  id:'vault',version:1,revision:2,
  modules:['dorm','study'].map(id=>({id,sizeM:[.101,.25,.3],interfaceId:'bay'})),
  groups:[{id:'east',turn:1,choices:['dorm','study'],atM:[-.9,-.25,-.101],repeat:[1000,1000,1]}],
  streets:[{group:'east',index:[0,0,0],port:'lobby'}]
});

test('a million rotated lots need only a local query, half-open even at negative decimal boundaries',()=>{
  const index=indexComplex(plan,options);
  const box={minM:[-.6,-.25,-.101],maxM:[-.3,0,0]};
  assert.equal(plan.count,1e6);
  assert.deepEqual(index.query(box),[index.get('east',[1,0,0])]);
  assert.deepEqual(index.query({minM:[-.301,-.251,-.1],maxM:[-.299,-.01,0]}),
    [1,2].map(x=>index.get('east',[x,0,0])));
  assert.deepEqual(index.query({minM:[-1,-1,0],maxM:[1,1,1]}),[]);
  assert.throws(()=>index.query(plan),RangeError);
  assert.throws(()=>index.query({minM:[0,0,0],maxM:[1,0,1]}),TypeError);
  assert.throws(()=>index.get('east',[1000,0,0]));
});

test('pins are copied, validated against the exact site and replayed deterministically',()=>{
  const {id}=indexComplex(plan,options).get('east',[9,0,0]);
  const pins={[id]:'study'},index=indexComplex(plan,{...options,pins});
  pins[id]='dorm';
  const box={minM:[0,-1,-1],maxM:[3,1,1]};
  const rows=index.query(box);
  assert.equal(rows.find(c=>c.id===id).module,'study');
  assert.deepEqual(rows.map(r=>r.id),rows.map(r=>r.id).sort());
  assert.deepEqual(index.query(box),rows);
  assert.throws(()=>indexComplex(plan,{...options,pins,siteId:'other'}));
  assert.throws(()=>indexComplex(plan,{...options,pins:{[id]:'arcade'}}));
  assert.throws(()=>indexComplex(plan,{...options,pins:{other:'study'}}));
});

test('unequal spans split a seam and exclude edge and corner contact',()=>{
  const cells=[
    {id:'west',position:[-1,0,1],sizeM:[2,3,2]},
    {id:'one',position:[1,0,.5],sizeM:[2,3,1]},
    {id:'two',position:[1,0,1.5],sizeM:[2,3,1]},
    {id:'top',position:[-1,3,1],sizeM:[2,3,2]},
    {id:'corner',position:[1,3,3],sizeM:[2,3,2]},
  ];
  const pairs=pairBoundaries(cells);
  assert.deepEqual(pairs,[
    {a:'one',b:'two',axis:2,atM:1,spanM:[[0,2],[0,3]]},
    {a:'west',b:'one',axis:0,atM:0,spanM:[[0,3],[0,1]]},
    {a:'west',b:'top',axis:1,atM:3,spanM:[[-2,0],[0,2]]},
    {a:'west',b:'two',axis:0,atM:0,spanM:[[0,3],[1,2]]}
  ]);
  assert.deepEqual(pairBoundaries([...cells].reverse()),pairs);
  assert.throws(()=>pairBoundaries([cells[0],cells[0]]),TypeError);
});

test('stacked, millimetre-pitch runs retain every horizontal and vertical join',()=>{
  const cells=indexComplex(plan,options).query({minM:[-.9,-.25,-.101],maxM:[.3,.25,0]});
  const pairs=pairBoundaries(cells);
  assert.equal(cells.length,8);
  assert.equal(pairs.length,10);
  assert.equal(pairs.filter(p=>p.axis===1).length,4);
  assert.ok(pairs.every(p=>p.spanM[1][0]===-.101 && p.spanM[1][1]===0));
});
