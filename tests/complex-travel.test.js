import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyPortal, endpointKey } from '../src/world/complex/PortalProof.js';
import { traceComplex } from '../src/world/complex/RouteGraph.js';

const pair={a:'hall',b:'room',axis:0,atM:5,spanM:[[1,4],[0,4]]};
const left={cellId:'hall',port:'east',at:[5,1,2],normal:[1,0,0],widthM:1,clearHeightM:2.1,
  walkCells:[[4.65,1,2],[4.9,1,2]],open:true};
const right={cellId:'room',port:'west',at:[5,1.2,2],normal:[-1,0,0],widthM:1,clearHeightM:2,
  walkCells:[[5.35,1.2,2],[5.1,1.2,2]],open:true};
const a=endpointKey(left.cellId,left.port),b=endpointKey(right.cellId,right.port);
const street=endpointKey('entry','street'),ramp=endpointKey('entry','ramp'),lift=endpointKey('shaft','lift');
const edge=(from,to)=>({from,to});
const prove=patch=>verifyPortal({pair,left,right,...patch});

test('shared measured opening accounts for the raised sole, shoulder width and accessible profile',()=>{
  assert.deepEqual(prove({}),{status:'passed',findings:[],edge:edge(a,b)});
  assert.deepEqual(prove({left:right,right:left}).edge,edge(b,a));
  assert.equal(prove({profile:{maxStepM:0}}).status,'failed');
  assert.equal(prove({profile:{radiusM:.51}}).status,'failed');
  assert.equal(prove({left:{...left,clearHeightM:1.9}}).status,'failed');
  assert.equal(prove({right:{...right,at:[5,1.2,2.3]}}).status,'failed');
  assert.throws(()=>prove({profile:{radiusM:NaN}}),TypeError);
});

test('bad normals, non-overlap, closed leaves, missing and distant stances never create edges',()=>{
  for (const delta of [{normal:[1,0,0]},{at:[5.01,1.2,2]},{open:false},
    {cellId:'other'},{walkCells:[[4.9,1.2,2]]},{walkCells:[[5.1,1.2,2.4]]}]) {
    const proof=prove({right:{...right,...delta}});
    assert.equal(proof.status,'failed');
    assert.equal(proof.edge,null);
  }
  for (const walkCells of [null,[],[[6,1.2,2]],[[8,1.2,2],[5.1,1.2,2]]]) {
    const proof=prove({right:{...right,walkCells}});
    assert.equal(proof.status,'unverified');
    assert.equal(proof.edge,null);
  }
  assert.equal(prove({left:null}).status,'unverified');
});

test('a storey boundary needs an actual step in the stair opening',()=>{
  const seam={a:'hall',b:'room',axis:1,atM:4,spanM:[[0,4],[0,4]]};
  const low={...left,at:[2,3.8,2],walkCells:[[2,3.8,2]],normal:[0,1,0]};
  const high={...right,at:[2.2,4,2],walkCells:[[2.2,4,2]],normal:[0,-1,0]};
  assert.equal(prove({pair:seam,left:low,right:high}).status,'passed');
  assert.equal(prove({pair:seam,left:low,right:{...high,walkCells:[[2,4,2]]}}).status,'failed');
});

test('directed loop, a second return and a one-way trap after unloading the ramp',()=>{
  const edges=[edge(street,a),prove({}).edge,edge(b,lift),edge(lift,a),edge(lift,ramp),edge(ramp,street)];
  const run=(closed=[],links=edges)=>traceComplex({streets:[street],targets:[b],edges:links,closed});
  const roundTrip=run();
  assert.equal(roundTrip.status,'passed');
  assert.deepEqual(roundTrip.paths,[{target:b,outbound:[street,a,b],returning:[b,lift,ramp,street]}]);
  assert.deepEqual(run([],edges.slice().reverse()),roundTrip);
  assert.equal(run([ramp]).findings[0].code,'no_return');
  assert.equal(run([edge(lift,ramp)]).paths[0].returning,null);
  assert.equal(run([a]).findings[0].code,'unreachable');
  assert.equal(run([],edges.filter(e=>e.from!==a)).status,'failed');
  assert.equal(run().status,'passed');
  assert.throws(()=>run([],[pair]),TypeError);
  assert.equal(traceComplex({streets:[street],targets:[],edges}).status,'unverified');
  assert.equal(traceComplex({streets:[street,ramp],targets:[b],edges}).paths[0].returning.at(-1),ramp);
});

test('zero-length journeys and rejected edges cannot become positive evidence',()=>{
  const pass=[edge(street,a),edge(a,street)];
  assert.equal(traceComplex({streets:[street],targets:[street],edges:[]}).status,'failed');
  for (const patch of [{status:'failed'},{findings:[{code:'blocked'}]}]) {
    const report=traceComplex({streets:[street],targets:[a],edges:[...pass,{...edge(a,b),...patch}]});
    assert.equal(report.status,'failed');
    assert.equal(report.findings[0].code,'invalid_edge_evidence');
  }
});
