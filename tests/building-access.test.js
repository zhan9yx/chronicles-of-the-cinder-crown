import test from 'node:test';
import assert from 'node:assert/strict';
import {buildHouse} from '../src/core/VoxelV3Architecture.js';
import {walkSurface} from '../src/world/architecture/WalkSurface.js';
import {surveyAccess} from '../src/world/architecture/AccessSurvey.js';

const profile = {radiusM:.21,heightM:1.5,maxStepM:.5};
const point = (id,kind,at) => ({id,kind,at});
const has = (report,code,id) => report.findings.some(f => f.code===code && (id===undefined || f.subjectId===id));
const passed = report => {
  assert.equal(report.status,'passed',JSON.stringify(report.findings));
  assert.deepEqual(report.findings,[]);
  assert.deepEqual(JSON.parse(JSON.stringify(report)),report);
};

// An independently built two-floor shell. Coordinates given to the fixture
// are unrotated integer cells. The handoff contains rotated local metre points.
function house({turns=0,bend=false,landing=true,door=1}={}) {
  const n=17, h=13, origin=[-6.125,-.5,2.25], cellM=.5;
  const cells = new Uint8Array(n*n*h);
  function rotate(x,y,z) {
    for (let i=0; i<turns; i++) [x,z]=[n-1-z,x];
    return [x,y,z];
  }
  const index = (x,y,z) => (y*n+z)*n+x;
  function box(x0,y0,z0,x1=x0,y1=y0,z1=z0,value=1) {
    for (let y=y0; y<=y1; y++) for (let z=z0; z<=z1; z++) for (let x=x0; x<=x1; x++)
      cells[index(...rotate(x,y,z))] = value;
  }
  box(0,0,0,16,0,16);
  box(2,1,3,14,12,14);
  box(3,1,4,13,11,13,0);
  box(8-(door-1)/2,1,3,8+(door-1)/2,3,3,0);
  if (bend) {
    box(7,1,7,9,1,7);
    box(7,1,8,9,2,8);
    box(7,1,9,9,3,11);
    box(10,1,9,10,4,11);
    box(11,1,9,11,5,11);
    if (landing) box(12,5,4,13,5,13);
  } else {
    for (let i=1; i<=5; i++) box(7,1,6+i,9,i,6+i);
    if (landing) box(3,5,12,13,5,13);
  }
  const grid = {dimX:n,dimY:h,dimZ:n,cellM,origin,
    solid(x,y,z) {
      assert.ok(x>=0 && x<n && y>=0 && y<h && z>=0 && z<n);
      return cells[index(x,y,z)]!==0;
    }};
  const at = (x,y,z) => rotate(x,y,z).map((v,i) => origin[i]+(v+(i===1?0:.5))*cellM);
  const street = point('street','outside',at(8,1,1));
  const hall = point('hall','room',at(5,1,5));
  const loft = point('loft','attic',bend ? at(12,6,10) : at(8,6,12));
  const points = [at(8,1,6),...(bend ? [at(8,4,10)] : []),loft.at];
  const spec = {entrances:[street],targets:[hall,loft],
    connectors:[{id:'flight',from:'hall',to:'loft',kind:'stair',points}]};
  const surface = extra => walkSurface(grid,{...profile,...extra});
  return {grid,spec,at,box,surface,rotate};
}

function checkRoute(s,route,start,end) {
  assert.deepEqual(route.outbound[0],start);
  assert.deepEqual(route.outbound.at(-1),end);
  assert.deepEqual(route.returnPath,[...route.outbound].reverse());
  for (const path of [route.outbound,route.returnPath]) {
    const nodes = path.map(p => s.locate(s.toCell(p)));
    for (const [i,id] of nodes.entries()) {
      assert.ok(id>=0);
      assert.deepEqual(s.at(id),path[i]);
      if (i) assert.ok([0,1,2,3].some(d => s.neighbor(nodes[i-1],d)===id));
    }
  }
}

for (let turns=0; turns<4; turns++) for (const bend of [false,true]) {
  test((bend?'Turning':'Straight')+' stairs and doorway, rotation '+turns*90, () => {
    const {spec,at,surface} = house({turns,bend});
    const s = surface(), before = structuredClone(spec);
    const result = surveyAccess(s,spec);
    passed(result);
    assert.deepEqual(spec,before);
    assert.equal(result.routes.length,2);
    for (const [i,r] of result.routes.entries()) {
      assert.equal(r.targetId,spec.targets[i].id);
      assert.equal(r.entranceId,'street');
      assert.deepEqual(r.threshold,at(8,1,3));
      checkRoute(s,r,spec.entrances[0].at,spec.targets[i].at);
    }
    const heights = new Set(result.routes[1].outbound.map(p => p[1]));
    assert.deepEqual([...heights],[0,.5,1,1.5,2,2.5]);
    assert.deepEqual(surveyAccess(s,spec),result);
  });
}

test('The two endpoints fit but the head hits the beam during step-up and descent', () => {
  const {spec,surface,box,at} = house();
  box(7,7,9,9,7,9);
  const s = surface();
  const lower = s.locate([8,4,9]), higher = s.locate([8,5,10]);
  assert.ok(lower>=0 && higher>=0);
  assert.equal(s.neighbor(lower,2),-1);
  assert.equal(s.neighbor(higher,3),-1);
  const result = surveyAccess(s,spec);
  assert.equal(result.status,'failed');
  const hit = result.routes[1].firstBlock;
  assert.equal(hit.code,'headroom');
  assert.deepEqual(hit.measured.cell,[8,7,9]);
  assert.deepEqual(hit.measured.from,at(8,4,9));
  assert.equal(hit.measured.clearanceM,1);
  passed(surveyAccess(surface({heightM:1}),spec));
});

test('Closed leaf and furniture are sampled once, block travel and cannot be climbed', () => {
  const {spec,surface,grid} = house();
  let calls=0, closed=true;
  const blocked = (x,y,z) => {
    calls++;
    assert.equal(grid.solid(x,y,z),false);
    return closed && x===8 && z===3 && y===1;
  };
  const s = surface({blocked});
  const count = calls;
  closed = false;
  const report = surveyAccess(s,spec);
  assert.equal(report.status,'failed');
  assert.equal(report.routes[0].firstBlock.code,'blocked');
  assert.deepEqual(report.routes[0].firstBlock.measured.cell,[8,1,3]);
  assert.equal(s.locate([8,2,3]),-1);
  assert.equal(calls,count);
  passed(surveyAccess(surface({blocked}),spec));
  const moved = surface({blocked:(x,y,z) => x===5 && z===5 && y===2});
  assert.ok(has(surveyAccess(moved,spec),'blocked','hall'));
});

test('Radius, door tangency, corners and the step limit are measured in metres', () => {
  const {spec,surface} = house();
  passed(surveyAccess(surface({radiusM:.25}),spec));
  assert.equal(surveyAccess(surface({radiusM:.251}),spec).status,'failed');
  const tooHigh = surveyAccess(surface({maxStepM:.499}),spec);
  assert.equal(tooHigh.status,'failed');
  assert.equal(tooHigh.routes[1].firstBlock.code,'step');
  assert.equal(tooHigh.routes[1].firstBlock.measured.riseM,.5);
  assert.equal(tooHigh.routes[1].firstBlock.measured.cell[2],7);
  const wide = house({door:3});
  const post = (x,y,z) => x===4 && z===4 && y===2;
  assert.ok(wide.surface({radiusM:.35,blocked:post}).locate([5,1,5])>=0);
  assert.equal(wide.surface({radiusM:.36,blocked:post}).locate([5,1,5]),-1);
  passed(surveyAccess(wide.surface({radiusM:.31}),wide.spec));
});

test('A diagonal contact and sparse connector points do not bridge a sealed corner', () => {
  const {spec,surface,box,at} = house();
  box(3,1,6,5,5,6);
  box(6,1,4,6,5,5);
  spec.targets[0].at = at(5,1,5);
  spec.connectors[0].points[0] = spec.targets[0].at;
  const report = surveyAccess(surface(),spec);
  assert.equal(report.status,'failed');
  assert.equal(report.routes[0].firstBlock.code,'solid');
  assert.ok(has(report,'connector_blocked','flight'));
  assert.ok(report.routes[1].returnPath.length>0);
});

test('A missing landing never snaps down to a valid floor in the same column', () => {
  const {spec,surface} = house({landing:false});
  const s = surface(), report = surveyAccess(s,spec);
  assert.ok(s.locate([8,1,12])>=0);
  assert.equal(s.locate([8,6,12]),-1);
  assert.equal(report.status,'failed');
  assert.deepEqual(report.routes[1].firstBlock.measured.cell,[8,5,12]);
  assert.ok(has(report,'missing_support','loft'));
  assert.ok(has(report,'connector_blocked','flight'));
});

test('The last tread alone cannot certify an attic even with a reachable marker', () => {
  const {spec,surface,at} = house({landing:false});
  spec.targets[1].at = at(8,6,11);
  spec.connectors[0].points[1] = spec.targets[1].at;
  const report = surveyAccess(surface(),{...spec,stories:2});
  assert.equal(report.status,'failed');
  assert.ok(has(report,'missing_landing','loft'));
  assert.ok(has(report,'story_count'));
});

test('A solid wing is not a room and a named spire needs an explicit decorative exemption', () => {
  const {spec,surface,at,box} = house();
  box(11,1,5,13,11,8);
  spec.targets.push(point('east','wing',at(12,1,7)),point('spire','tower',at(12,7,7)));
  const s = surface(), report = surveyAccess(s,spec);
  assert.ok(has(report,'solid','east'));
  assert.ok(has(report,'solid','spire'));
  spec.targets.splice(2,1);
  spec.targets.at(-1).kind = 'decorative';
  const revised = surveyAccess(s,spec);
  passed(revised);
  assert.deepEqual(revised.exempt,['spire']);
});

test('An unlisted wing is discovered across a real doorway and behind a closed wall', () => {
  const {spec,surface,box,at} = house();
  box(10,1,4,10,4,13);
  const uncovered = surveyAccess(surface(),spec);
  assert.ok(has(uncovered,'unlisted_room'));
  box(10,1,6,10,3,6,0);
  assert.ok(has(surveyAccess(surface(),spec),'unlisted_room'));
  spec.targets.push(point('wing','wing',at(12,1,6)));
  passed(surveyAccess(surface(),spec));
});

test('Separate exterior doors do not prove a claimed internal wing connection', () => {
  const {spec,surface,box,at} = house();
  box(10,1,4,10,4,13);
  box(12,1,3,12,3,3,0);
  spec.entrances.push(point('annex','street',at(12,1,1)));
  const wing = point('east','wing',at(12,1,6));
  spec.targets.push(wing);
  const s = surface();
  const separate = surveyAccess(s,spec);
  passed(separate);
  assert.equal(separate.routes[2].entranceId,'annex');
  spec.connectors.push({id:'partition',kind:'door',from:'hall',to:'east',
    points:[spec.targets[0].at,wing.at]});
  const divided = surveyAccess(s,spec);
  assert.ok(has(divided,'connector_disconnected','partition'));
  box(10,1,6,10,3,6,0);
  passed(surveyAccess(surface(),spec));
});

test('A decorative marker only exempts its own isolated chamber', () => {
  const {spec,surface,box,at} = house();
  box(10,1,4,10,4,13);
  const s = surface();
  spec.targets.push(point('cap','decorative',at(12,1,6)));
  passed(surveyAccess(s,spec));
  spec.targets.at(-1).at = at(4,1,4);
  assert.ok(has(surveyAccess(s,spec),'unlisted_room'));
});

test('Missing floor targets are detected independently of the room list and connectors', () => {
  const {spec,surface} = house();
  const s = surface();
  const groundOnly = {...spec,targets:spec.targets.slice(0,1),connectors:[]};
  const result = surveyAccess(s,groundOnly);
  assert.ok(has(result,'unlisted_room'));
  assert.equal(result.status,'failed');
  const four = surveyAccess(s,{...spec,stories:4,floors:[0,2.5,5,7.5]});
  assert.ok(has(four,'story_count'));
  assert.ok(has(four,'missing_floor',2));
  assert.ok(has(four,'missing_floor',3));
  const shifted = surveyAccess(s,{...spec,stories:2,floors:[0,3]});
  assert.ok(has(shifted,'undeclared_floor','loft'));
  assert.ok(has(shifted,'missing_floor',1));
});

test('Resolved shell room IDs, floor elevations and connector endpoints are cross-checked', () => {
  const {spec,surface,at} = house();
  const room = (roomId,floorId,[x,floorY,z],hz) =>
    ({roomId,floorId,x,z,hx:2.75,hz,floorY,ceiling:2,doors:[],stairs:[],windows:[],fixed:[]});
  const rooms = [room(21,0,at(8,1,8),2.75),room(22,1,at(8,6,12),.75)];
  const layout = {...spec,rooms,stories:2,floors:[{floorId:0,topY:0},{floorId:1,topY:2.5}],
    connectors:[{...spec.connectors[0],from:21,to:22}]};
  const s = surface();
  passed(surveyAccess(s,layout));
  const swapped = surveyAccess(s,{...layout,floors:[{floorId:1,topY:0},{floorId:0,topY:2.5}]});
  assert.ok(has(swapped,'room_floor_mismatch',21));
  assert.ok(has(swapped,'room_floor_mismatch',22));
  const clipped = surveyAccess(s,{...layout,rooms:[{...rooms[0],polygon:[[-3,5],[-2,5],[-2,7]]},rooms[1]]});
  assert.ok(has(clipped,'target_outside_rooms','hall'));
  const missing = surveyAccess(s,{...layout,rooms:rooms.slice(0,1)});
  assert.ok(has(missing,'target_outside_rooms','loft'));
  assert.ok(has(missing,'unknown_room','flight'));
  rooms.push(room(23,0,at(13,1,11),.5));
  assert.ok(has(surveyAccess(s,layout),'room_without_target',23));
  layout.connectors[0].to = 23;
  assert.ok(has(surveyAccess(s,layout),'wrong_room','flight'));
});

test('A claimed street point inside the door or a flat road without a door cannot pass', () => {
  const {spec,surface,at,box} = house();
  const inside = surveyAccess(surface(),{...spec,entrances:[point('fake','outside',at(8,1,4))]});
  assert.ok(has(inside,'indoor_start','fake'));
  assert.ok(has(inside,'no_exterior_start','loft'));
  box(0,1,0,16,12,16,0);
  const plain = surveyAccess(surface(),{...spec,targets:[spec.targets[0]],connectors:[]});
  assert.ok(has(plain,'no_door_crossing'));
});

test('A roofed interior with sightlines through four doors is not a street', () => {
  const {spec,surface,at,box} = house();
  box(3,1,4,13,11,13,0);
  for (const x of [2,14]) box(x,1,8,x,3,8,0);
  box(8,1,14,8,3,14,0);
  const s = surface(), i = s.locate([8,1,8]);
  assert.deepEqual([0,1,2,3].map(d=>s.wallDistance(i,d)),[0,0,0,0]);
  const inside = surveyAccess(s,{entrances:[point('fake','street',at(8,1,8))],
    targets:[spec.targets[0]],connectors:[]});
  assert.ok(has(inside,'indoor_start','fake'));
});

test('A pair of pillars on an open road does not certify entry to a building', () => {
  const {spec,surface,box,at} = house();
  box(0,1,0,16,12,16,0);
  for (const x of [7,9]) box(x,1,3,x,4,3);
  const report = surveyAccess(surface(),{entrances:spec.entrances,
    targets:[point('yard','room',at(8,1,6))],connectors:[]});
  assert.ok(has(report,'no_door_crossing','yard'));
});

test('Empty evidence is unverified, whereas a measured gap is a failure', () => {
  const {spec,surface,grid} = house();
  const s = surface();
  for (const data of [{},{...spec,entrances:[]},{...spec,targets:[]},
    {...spec,targets:[{...spec.targets[0],kind:'decorative'}]}]) {
    assert.equal(surveyAccess(s,data).status,'unverified');
  }
  assert.equal(surveyAccess(null,spec).status,'unverified');
  for (const unknown of [walkSurface({...grid,solid:()=>null},profile),surface({blocked:()=>null})]) {
    const report = surveyAccess(unknown,spec);
    assert.equal(report.status,'unverified');
    assert.ok(has(report,'unknown_cell'));
  }
  const none = walkSurface({...grid,solid:()=>false},profile);
  assert.equal(none.size,0);
  assert.equal(surveyAccess(none,spec).status,'failed');
});

test('No out-of-range samples, wraparound, vertical tunnelling or accidental diagonal edges', () => {
  const {surface,spec,at} = house();
  const s = surface();
  for (let i=0; i<s.size; i++) for (let d=0; d<4; d++) {
    const j = s.neighbor(i,d);
    if (j<0) continue;
    const [x,y,z] = s.cell(i), [u,v,w] = s.cell(j);
    assert.equal(Math.abs(x-u)+Math.abs(z-w),1);
    assert.ok(Math.abs(y-v)<=1);
    assert.equal(s.neighbor(j,d^1),i);
  }
  spec.targets.push(point('off','tower',at(-1,5,3)));
  assert.ok(has(surveyAccess(s,spec),'bounds','off'));
  assert.equal(surface({radiusM:20}).size,0);
});

test('Malformed profiles, probes and declarations fail before publishing a result', () => {
  const {grid,spec,surface} = house();
  for (const bad of [{dimZ:1.1},{dimX:0},{origin:[0,NaN,0]},{cellM:0},{solid:()=>({})}])
    assert.throws(()=>walkSurface({...grid,...bad},profile),TypeError);
  for (const bad of [{heightM:Infinity},{radiusM:0},{maxStepM:-1},{maxStepM:1.5},
    {blocked:true},{blocked:()=>Promise.resolve(true)}]) assert.throws(()=>surface(bad),TypeError);
  assert.throws(()=>surface({blocked:()=>{ throw Error('probe interrupted'); }}),/probe interrupted/);
  const s = surface();
  for (const bad of [{targets:[...spec.targets,spec.targets[0]]},{entrances:[point('a','door',[1,,3])]},
    {targets:[point('bad','room',[0,NaN,0])]},{stories:1.5},{floors:[{topY:NaN}]},
    {connectors:[{...spec.connectors[0],points:[]}]},{rooms:[{roomId:1}]}])
    assert.throws(()=>surveyAccess(s,{...spec,...bad}),TypeError);
  passed(surveyAccess(s,spec));
});

test('A real baseline shell crosses the wall behind the porch, with radius-sensitive upper clearance', t => {
  let grid;
  const handle = buildHouse('access_probe',{shellOnly:true,inspectGrid:g=>{ grid=g; }},'thatch');
  t.after(()=>handle.dispose());
  const {mid,d,c,grade} = handle.interiorMeta.plan;
  const {dimX,dimY,dimZ,voxelSizeMeters:cellM} = grid;
  // The mesh uses the tight occupied XZ bounds, not the canvas centre.
  let minX=dimX, minZ=dimZ;
  for (let i=0; i<grid.cells.length; i++) if (grid.cells[i]) {
    minX = Math.min(minX,i%dimX);
    minZ = Math.min(minZ,Math.floor(i/dimX)%dimZ);
  }
  const origin = [handle.bounds.min.x-minX*cellM,-grade*cellM,handle.bounds.min.z-minZ*cellM];
  const probe = {dimX,dimY,dimZ,cellM,origin,solid:grid.isSolid.bind(grid)};
  const scan = radiusM => walkSurface(probe,{radiusM,heightM:1.8,maxStepM:.25});
  const s = scan(.2);
  const spec = {entrances:[point('street','outside',s.world([mid,1,d+20]))],
    targets:[point('ground','room',s.world([mid,4,d-24])),point('upper','room',s.world([mid,52,c+25]))],
    stories:2,floors:handle.interiorMeta.floors,connectors:[]};
  const report = surveyAccess(s,spec);
  passed(report);
  for (const r of report.routes) {
    const [,y,z] = s.toCell(r.threshold);
    assert.equal(y,4);
    assert.ok(z>=d-4 && z<=d+3);
  }
  assert.equal(new Set(report.routes[1].outbound.map(p=>p[1]).filter(y=>y>0)).size,16);
  const bigger = surveyAccess(scan(.25),spec);
  assert.equal(bigger.status,'failed');
  assert.ok(bigger.routes[1].firstBlock);
  assert.ok(bigger.routes[0].returnPath.length>0);
});
