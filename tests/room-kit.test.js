import test from 'node:test';
import assert from 'node:assert/strict';
import { compileRoomKit } from '../src/world/architecture/RoomKit.js';
import { resolveLayout } from '../src/world/architecture/LayoutVariant.js';
import { createRegionRngStreams } from '../src/world/generation/WorldRngStreams.js';
import { extractShell } from '../src/world/interior/InteriorShellSpec.js';
import { fits, floodRoom } from '../src/world/interior/InteriorCirculation.js';

const stream = (worldSeed = 'coast', regionId = 'port', generatorVersion = 3) =>
  createRegionRngStreams({worldSeed,regionId,generatorVersion}).settlement;
const part = (layout,id) => layout.slots.find(s => s.id === id);
const saved = layout => Object.fromEntries(layout.slots.map(s => [s.id,s.variantId]));
const variant = (spec,id) => spec.variants.find(v => v.id === id);
const slot = (id,kind,at,sizeM,options,yaw = 0) => ({id,kind,at,sizeM,options,yaw});
const rect = (x,z,hx,hz) => ({x,z,hx,hz});
const step = 3.25;
const room = (roomId,floorId,kind) => ({
  roomId,floorId,floorY:floorId*step,ceiling:3,kind,...rect(0,0,5,4),
});
const straight = {id:'straight',kind:'stair',widthM:1,points:[[0,0,2],[0,step,-2]]};

// Four declared levels, including the two beyond the old gallery, and a
// separate street-level wing. Nothing relies on the names of those rooms.
function house() {
  return {
    slots:[
      slot('shell','plan',[0,0,0],[18,13,10],['high']),
      slot('lower','stair',[-2,0,0],[6,step,6],['turn','straight']),
      slot('middle','stair',[2,step,0],[2,step,6],['straight'],Math.PI),
      slot('upper','stair',[-2,2*step,0],[2,step,6],['straight']),
      slot('light','window',[5,1,1],[2,2,.5],['small','large'],Math.PI/2),
      slot('boards','floor',[0,0,0],[10,.1,8],['oak','tile']),
      slot('paper','wall',[0,0,-4],[10,3,.1],['blue','green']),
    ],
    variants:[
      {id:'high',kind:'plan',rooms:[
        {...room('main',0,'shop'),doors:[rect(0,3.3,.8,.6),rect(4.4,0,.55,.6)],
          fixed:[rect(-4,0,.4,.8)],obstacles:[rect(3,2,.5,.6)]},
        {...room('annex',0,'tailor'),...rect(7,0,2,3),doors:[rect(5.6,0,.5,.6)]},
        room('gallery',1,'library'),room('work',2,'alchemy'),room('top',3,'alchemy'),
      ],connectors:[
        {id:'side',from:'main',to:'annex',kind:'door',points:[[4.4,0,0],[5.6,0,0]]},
        {id:'lower',from:'main',to:'gallery',kind:'stair'},
        {id:'middle',from:'gallery',to:'work',kind:'stair'},
        {id:'upper',from:'work',to:'top',kind:'stair'},
      ],targets:[
        {id:'shop',at:[0,0,0],kind:'floor'}, {id:'store',at:[7,0,0],kind:'wing'},
        {id:'library',at:[0,step,0],kind:'floor'}, {id:'bench',at:[0,2*step,0],kind:'floor'},
        {id:'observatory',at:[0,9.75,0],kind:'tower'},
      ],parts:['light','paper','boards'].map(id => ({id,roomId:'main'}))},
      structuredClone(straight),
      {id:'turn',kind:'stair',widthM:1,points:[[0,0,2],[0,1.75,-1],[2,step,-1]]},
      {id:'small',kind:'window',frame:'ash',sizeM:[1,1,.4]},
      {id:'large',kind:'window',frame:'elm',sizeM:[2,1.5,.5]},
      {id:'oak',kind:'floor',material:'timber'}, {id:'tile',kind:'floor',material:'clay'},
      {id:'blue',kind:'wall',material:'indigo'}, {id:'green',kind:'wall',material:'sage'},
    ],
  };
}

function addCottage(spec) {
  spec.slots[0].options.push('low');
  spec.variants.push({id:'low',kind:'plan',rooms:[{...room(1,0,'cottage'),doors:[rect(0,-3,.8,.7)]}],
    connectors:[],targets:[{id:'home',kind:'floor',at:[0,0,0]}],parts:[{id:'boards',roomId:1}]});
}

// In-memory access receipt. Exercise the existing shell and furniture flood
// for each level. The host still needs the actual solid grid for stair headroom.
function survey(layout) {
  const shell = extractShell({shellSpec:{rooms:layout.rooms,mode:'hybrid'}});
  const findings = [];
  for (const r of shell.rooms) {
    const {walkable,canReach} = floodRoom(r,[],.2);
    if (!walkable) findings.push({code:'blocked',subjectId:r.roomId});
    for (const {id,at} of layout.targets) {
      const [x,y,z] = at;
      if (r.floorY === y && fits(r,{x,z,hx:0,hz:0},0) && !canReach({x,z})) {
        findings.push({code:'destination',subjectId:id,at});
      }
    }
    for (const edge of layout.connectors) {
      const end = edge.from === r.roomId ? edge.points[0] : edge.to === r.roomId ? edge.points.at(-1) : null;
      if (end && !canReach({x:end[0],z:end[2]})) {
        findings.push({code:'approach',subjectId:edge.id,at:end});
      }
    }
  }
  return {status:findings.length ? 'failed' : 'passed',findings};
}

function build(kit, overrides = {}, extra = {}) {
  return resolveLayout(kit,{placementId:'town/plot-04',rng:stream(),overrides,verify:survey,...extra});
}

test('shell and access handoff covers all four floors, the tower and a separate wing', () => {
  const result = build(compileRoomKit(house()),{lower:'straight'});
  assert.equal(result.ok,true);
  assert.deepEqual(result.rooms.map(r => r.floorId),[0,0,1,2,3]);
  assert.deepEqual(result.targets.find(t => t.kind === 'tower'),{id:'observatory',at:[0,9.75,0],kind:'tower'});
  assert.deepEqual(result.targets.find(t => t.kind === 'wing'),{id:'store',at:[7,0,0],kind:'wing'});
  assert.deepEqual(result.connectors.find(e => e.id === 'middle'),{
    id:'middle',from:'gallery',to:'work',kind:'stair',points:[[2,step,-2],[2,2*step,2]],
  });
  for (const e of result.connectors) {
    assert.deepEqual(Object.keys(e).sort(),['from','id','kind','points','to']);
    assert.ok(e.points.length >= 2 && e.points.every(p => p.length === 3 && p.every(Number.isFinite)));
    for (const id of [e.from,e.to]) assert.ok(result.rooms.some(r => r.roomId === id));
  }
  for (const t of result.targets) assert.deepEqual(Object.keys(t).sort(),['at','id','kind']);
  assert.deepEqual(result.obstacles,[
    {roomId:'main',floorId:0,floorY:0,...rect(-4,0,.4,.8)},
    {roomId:'main',floorId:0,floorY:0,...rect(3,2,.5,.6)},
  ]);
  assert.deepEqual(JSON.parse(JSON.stringify(result)),result);
});

test('a turn moves the cut, guard rails, platforms and upstairs approach together', () => {
  const kit = compileRoomKit(house());
  const a = build(kit,{lower:'straight'}), b = build(kit,{lower:'turn'});
  assert.ok(a.ok && b.ok);
  const first = part(a,'lower'), other = part(b,'lower');
  assert.deepEqual(first.opening,[{...rect(-2,0,.5,1.5),floorY:step}]);
  assert.deepEqual(other.opening,[
    {...rect(-2,.5,.5,1),floorY:step}, {...rect(-1,-1,.5,.5),floorY:step},
    {...rect(-2,-1,.5,.5),floorY:step},
  ]);
  assert.deepEqual(other.landings,[[-2,0,2],[-2,1.75,-1],[0,step,-1]]);
  assert.deepEqual(other.landings,b.connectors.find(e => e.id === 'lower').points);
  assert.deepEqual(other.rails.slice(2),[
    [[-1.5,1.75,-.5],[-.5,step,-.5]], [[-1.5,1.75,-1.5],[-.5,step,-1.5]],
    [[-2.5,1.75,-1.5],[-2.5,1.75,-.5]], [[-1.5,1.75,-1.5],[-2.5,1.75,-1.5]],
  ]);
  assert.deepEqual(a.rooms[2].stairs[0].approach,{x:-2,z:-2});
  assert.deepEqual(b.rooms[2].stairs[0].approach,{x:0,z:-1});
  assert.equal(b.rooms[2].stairs[0].landing,'east');
  assert.equal(b.rooms[0].stairs[0].landing,'south');
  assert.deepEqual(part(a,'middle'),part(b,'middle'));
  assert.notEqual(a.variantKey,b.variantKey);
});

test('the plan rotates and translates child frames, obstacles, cuts and room destinations exactly once', () => {
  const spec = house();
  spec.slots[0].yaw = Math.PI/2;
  spec.slots[0].at = [12,1,-4];
  const result = build(compileRoomKit(spec),{lower:'straight',light:'large'});
  assert.equal(result.ok,true);
  assert.deepEqual(part(result,'lower').landings,[[14,1,-2],[10,1+step,-2]]);
  assert.deepEqual(part(result,'lower').opening,[{...rect(12,-2,1.5,.5),floorY:1+step}]);
  assert.deepEqual(result.rooms[0].stairs[0].approach,{x:14,z:-2});
  assert.equal(result.rooms[0].stairs[0].landing,'east');
  assert.deepEqual(result.rooms[0].fixed,[rect(12,0,.8,.4)]);
  assert.deepEqual(result.rooms[0].windows,[rect(13,-9,1,.25)]);
  assert.deepEqual(result.targets.find(t => t.kind === 'wing').at,[12,1,-11]);
  assert.deepEqual(result.connectors.find(e => e.id === 'side').points,[[12,1,-8.4],[12,1,-9.6]]);
  assert.equal(result.rooms[1].hx,3);
  assert.equal(result.rooms[1].hz,2);
});

test('floor and wall finishes only change material selections and the build key', () => {
  const kit = compileRoomKit(house());
  const a = build(kit,{boards:'oak',paper:'blue'}), b = build(kit,{boards:'tile',paper:'green'});
  assert.ok(a.ok && b.ok);
  assert.equal(part(a,'boards').material,'timber');
  assert.equal(part(b,'paper').material,'sage');
  assert.notEqual(a.variantKey,b.variantKey);
  for (const field of ['rooms','connectors','targets','obstacles']) assert.deepEqual(a[field],b[field]);
  for (const id of ['shell','lower','middle','upper','light']) assert.deepEqual(part(a,id),part(b,id));
});

test('diagonal stair projections keep the approach centres free in the baseline shell flood', () => {
  const spec = house();
  const lower = spec.slots.find(s => s.id === 'lower');
  lower.yaw = Math.PI/4;
  const result = build(compileRoomKit(spec),{lower:'straight'});
  assert.equal(result.ok,true);
  const flight = part(result,'lower');
  assert.equal(flight.opening[0].polygon.length,4);
  assert.ok(Math.abs(flight.landings[0][0]+2-Math.SQRT2) < 1e-12);
  assert.ok(Math.abs(flight.landings[0][2]-Math.SQRT2) < 1e-12);
  assert.equal(result.rooms[0].stairs.length,4);
});

test('a window swaps both the aperture and the matched frame without retaining the old clearance', () => {
  const kit = compileRoomKit(house());
  const a = build(kit,{light:'small'}), b = build(kit,{light:'large'});
  assert.equal(part(a,'light').frame,'ash');
  assert.equal(part(b,'light').frame,'elm');
  assert.deepEqual(part(b,'light').opening,{at:[5,1,1],yaw:Math.PI/2,sizeM:[2,1.5,.5]});
  assert.deepEqual(a.rooms[0].windows,[rect(5,1,.2,.5)]);
  assert.deepEqual(b.rooms[0].windows,[rect(5,1,.25,1)]);
  assert.deepEqual(a.connectors,b.connectors);
  assert.notEqual(a.variantKey,b.variantKey);
});

test('plan replacement rebuilds door zones, active slots, rooms, targets and collision', () => {
  const spec = house();
  addCottage(spec);
  const kit = compileRoomKit(spec);
  const low = build(kit,{shell:'low'});
  assert.equal(low.ok,true);
  assert.deepEqual(low.slots.map(s => s.id),['shell','boards']);
  assert.deepEqual(low.rooms.map(r => r.roomId),[1]);
  assert.deepEqual(low.rooms[0].doors,[rect(0,-3,.8,.7)]);
  assert.deepEqual(low.targets,[{id:'home',kind:'floor',at:[0,0,0]}]);
  assert.deepEqual(low.connectors,[]);
  assert.deepEqual(low.obstacles,[]);
  assert.equal(part(build(kit,{shell:'high',lower:'turn'}),'shell').variantId,'high');
  assert.deepEqual(build(kit,{shell:'low',lower:'turn'}),{ok:false,reason:'incompatible-layout'});
});

test('a finish unavailable on the chosen plan is rejected without switching plans', () => {
  const spec = house();
  addCottage(spec);
  variant(spec,'low').parts[0].options = ['oak'];
  const kit = compileRoomKit(spec);
  const rng = {fork:() => ({nextFloat:() => .9})};
  const before = build(kit,{}, {rng});
  assert.equal(part(before,'shell').variantId,'low');
  assert.deepEqual(build(kit,{boards:'tile'},{rng}),{ok:false,reason:'incompatible-layout'});
  assert.deepEqual(build(kit,{boards:'oak'},{rng}),before);
  assert.equal(part(build(kit,{shell:'high',boards:'tile'},{rng}),'boards').material,'clay');
});

test('world streams replay across placement order, catalog order and unrelated draws', () => {
  const spec = house();
  addCottage(spec);
  const kit = compileRoomKit(spec);
  const rng = stream();
  const place = (k,placementId) => build(k,{}, {placementId,rng,verify:() => true});
  const ids = Array.from({length:32},(_,i) => 'street/' + i);
  const first = ids.map(id => place(kit,id));
  assert.equal(rng.drawCount,0);
  assert.deepEqual(new Set(first.map(r => part(r,'shell').variantId)),new Set(['low','high']));
  assert.deepEqual(new Set(first.flatMap(r => part(r,'lower')?.variantId ?? [])),new Set(['turn','straight']));
  assert.equal(new Set(first.map(r => r.variantKey)).size,ids.length);
  rng.nextFloat();
  spec.variants.reverse();
  spec.slots.reverse().forEach(s => s.options.reverse());
  const reordered = compileRoomKit(spec);
  assert.deepEqual([...ids].reverse().map(id => place(reordered,id)).reverse(),first);
  assert.equal(rng.drawCount,1);
});

test('keys distinguish scoped seeds and real geometry even for identical saved variant ids', () => {
  const spec = house(), kit = compileRoomKit(spec);
  const first = build(kit);
  const pins = saved(first);
  const results = [stream('fjord'),stream('coast','harbor'),stream('coast','port',4)]
    .map(rng => build(kit,pins,{rng}));
  for (const result of results) assert.deepEqual(saved(result),pins);
  assert.equal(new Set([first,...results].map(r => r.variantKey)).size,4);
  variant(spec,'high').rooms[0].fixed[0].hx += .1;
  const next = build(compileRoomKit(spec),pins);
  assert.ok(next.ok);
  assert.notEqual(first.variantKey,next.variantKey);
  assert.deepEqual(build(kit,pins),first);
});

test('the root, stairs, windows and finishes are selected in dependency order from named forks', () => {
  const spec = house();
  addCottage(spec);
  const calls = [];
  const rng = {fork(label) {
    const [scope,placement,kind,id] = JSON.parse(label);
    calls.push([scope,placement,kind,id]);
    return {nextFloat:() => 0};
  }};
  const result = build(compileRoomKit(spec),{}, {rng});
  assert.equal(result.ok,true);
  assert.deepEqual(calls.map(c => c.slice(2)),[
    ['plan','shell'],['stair','lower'],['window','light'],['floor','boards'],['wall','paper'],
  ]);
  assert.ok(calls.every(([scope,id]) => scope === 'room-kit' && id === 'town/plot-04'));
});

test('a pinned historic plan survives a catalog extension and never enters the new housing draw', () => {
  const spec = house();
  const original = build(compileRoomKit(spec),{lower:'turn'});
  const pins = JSON.parse(JSON.stringify(saved(original)));
  const prior = variant(spec,'high');
  prior.use = 'legacy';
  prior.connectors.find(e => e.id === 'lower').options = [pins.lower];
  for (const p of prior.parts) p.options = [pins[p.id]];
  addCottage(spec);
  const kit = compileRoomKit(spec);
  assert.deepEqual(build(kit,{shell:'high'}),original);
  assert.deepEqual(build(kit,pins),original);
  assert.equal(build(kit,{...pins,lower:'straight'}).ok,false);
  assert.equal(build(kit,{shell:'retired'}).ok,false);
  for (const id of ['street/1','street/2','street/3']) {
    assert.equal(part(build(kit,{}, {placementId:id}),'shell').variantId,'low');
  }
});

test('fixed landmarks keep their route and cannot compete with residential options', () => {
  const spec = house();
  const plan = variant(spec,'high');
  plan.use = 'landmark';
  assert.throws(() => compileRoomKit(spec),/unpinned/);
  plan.connectors[1].options = ['turn'];
  const kit = compileRoomKit(spec);
  const a = build(kit,{}, {rng:stream('ice')});
  const b = build(kit,{}, {rng:stream('salt')});
  assert.ok(a.ok && b.ok);
  assert.deepEqual(a.connectors,b.connectors);
  assert.equal(part(a,'lower').variantId,'turn');
  assert.deepEqual(build(kit,{lower:'straight'}),{ok:false,reason:'incompatible-layout'});
  addCottage(spec);
  assert.throws(() => compileRoomKit(spec),/mixed landmark/);
});

test('compiled data and the verification snapshot are detached, immutable and JSON round-trippable', () => {
  const spec = house(), kit = compileRoomKit(spec);
  const a = build(kit);
  spec.slots[0].at[0] = 9;
  variant(spec,'turn').points[0].reverse();
  variant(spec,'high').targets[0].at[1] = 12;
  assert.deepEqual(JSON.parse(JSON.stringify(kit)),kit);
  assert.throws(() => kit.plans[0].parts.pop(),TypeError);
  let snapshot;
  const b = build(kit,{}, {verify:candidate => {
    snapshot = candidate;
    return survey(candidate);
  }});
  assert.deepEqual(b,a);
  assert.throws(() => { snapshot.connectors[0].points[0][1] = 88; },TypeError);
  assert.throws(() => b.rooms[0].stairs.pop(),TypeError);
  assert.deepEqual(build(kit),a);
});

test('missing or failed evidence, async verification and exceptions never publish a partial layout', () => {
  const kit = compileRoomKit(house());
  const broken = () => { throw Error('grid unavailable'); };
  const attempts = [
    [undefined,'unverified'], [() => null,'unverified'], [() => ({}),'unverified'],
    [() => ({status:'unverified',ok:true}),'unverified'], [async () => true,'unverified'],
    [() => Promise.resolve(true),'unverified'], [broken,'verification-error'], [() => false,'failed'],
    [() => ({ok:false,status:'passed'}),'failed'],
    [() => ({status:'failed',findings:[{code:'seam',subjectId:'upper',at:[-2,9.75,-2]}]}),'failed'],
  ];
  for (const [verify,reason] of attempts) {
    assert.deepEqual(build(kit,{}, {verify}),{ok:false,reason});
  }
  assert.equal(build(kit).ok,true);
});

test('a blocked landing fails actual room circulation and cannot silently reroll the saved stair', () => {
  const spec = house();
  variant(spec,'high').rooms[2].obstacles = [rect(-2,-2,1,1)];
  const kit = compileRoomKit(spec);
  let attempts = 0;
  const blocked = build(kit,{lower:'straight'},{verify:layout => {
    attempts++;
    return survey(layout);
  }});
  assert.deepEqual(blocked,{ok:false,reason:'failed'});
  assert.equal(attempts,1);
  assert.equal(build(kit,{lower:'turn'}).ok,true);
});

test('a connected room graph alone cannot approve an obstructed tower target', () => {
  const spec = house();
  variant(spec,'high').rooms.at(-1).fixed = [rect(0,0,1,1)];
  const kit = compileRoomKit(spec);
  let evidence;
  const result = build(kit,{}, {verify:layout => (evidence = survey(layout))});
  assert.deepEqual(evidence.findings,[{code:'destination',subjectId:'observatory',at:[0,9.75,0]}]);
  assert.deepEqual(result,{ok:false,reason:'failed'});
});

test('bad pins and faulty random streams stop before verification without advancing the parent', () => {
  const kit = compileRoomKit(house());
  let invocations = 0;
  const verify = () => { invocations++; return true; };
  for (const overrides of [null,[],{absent:'high'},{boards:'blue'},{shell:'unknown'},{lower:1},
    new Map(),{get boards() { invocations++; return 'tile'; }}]) {
    assert.equal(build(kit,overrides,{verify}).ok,false);
  }
  for (const rng of [null,{}, {fork:() => {throw Error('unavailable');}},
    ...[-.1,1,Infinity,NaN,'0'].map(u => ({fork:() => ({nextFloat:() => u})}))]) {
    assert.deepEqual(build(kit,{}, {rng,verify}),{ok:false,reason:'rng'});
  }
  assert.equal(build(kit,{}, {placementId:' ',verify}).ok,false);
  assert.equal(resolveLayout(null).ok,false);
  assert.equal(invocations,0);
});

function invalid(mutators) {
  for (const change of mutators) {
    const spec = house();
    change(spec,variant(spec,'high'));
    assert.throws(() => compileRoomKit(spec),/Room kit:/,String(change));
  }
}

test('startup rejects invalid options, duplicate ids, wrong slot kinds and incompatible geometry', () => {
  invalid([
    s => s.slots.push(s.slots[1]), s => s.variants.push(s.variants[1]),
    s => s.slots.shift(), s => s.slots.push({...s.slots[0],id:'plan2'}),
    s => { s.slots[0].kind = 'facade'; }, s => { s.slots[1].options = []; },
    s => s.slots[1].options.push('straight'), s => s.slots[1].options.push('ghost'),
    s => s.slots[1].options.push('large'), s => { s.slots[0].sizeM[0] = 8; },
    s => { s.slots[1].yaw = Infinity; }, s => { s.slots[0].at[2] = NaN; },
    s => { s.slots[3].sizeM[1] = -2; }, s => { variant(s,'oak').points = []; },
    s => { variant(s,'large').sizeM[2] = .51; }, s => { s.slots[4].at[1] = 2.5; },
    s => { s.slots[4].at[0] = 0; }, s => { s.slots[4].at[2] = 3.5; },
    s => { s.slots[4].yaw = 0; }, s => { s.slots[5].at[1] = 1; },
    (_,p) => { p.parts[0].options = ['straight']; }, (_,p) => p.parts.push(p.parts[0]),
    (_,p) => { p.parts[0].roomId = 'unknown'; }, (_,p) => { p.parts[0].id = 'upper'; },
  ]);
});

test('never accept a disconnected wing, omitted tower, stale opening or invalid path', () => {
  invalid([
    (_,p) => p.connectors.shift(), (_,p) => p.targets.pop(), (_,p) => p.targets.push(p.targets[0]),
    (_,p) => p.rooms.push(p.rooms[0]), (_,p) => p.connectors.push(p.connectors[0]),
    (_,p) => { p.targets[0].at[0] = 10; }, (_,p) => { p.targets[1].at[1] = 2; },
    (_,p) => { p.connectors[1].to = 'missing'; }, (_,p) => { p.connectors[1].to = 'top'; },
    (_,p) => { p.connectors[1].points = []; }, (_,p) => { p.connectors[0].points[1][0] = 4; },
    (_,p) => { p.rooms[2].stairs = [rect(1,0,.5,.5)]; },
    s => { variant(s,'turn').points[1][1] = 0; }, s => { variant(s,'turn').points[1][0] = 1; },
    s => { variant(s,'turn').points[2] = [0,step,2]; }, s => { variant(s,'straight').widthM = 4; },
    s => { variant(s,'straight').points[1][2] = 1.5; },
  ]);
});

test('reject callbacks, hidden fields, accessors, sparse vectors and non-data prototypes at intake', () => {
  let ran = false;
  invalid([
    s => { s.verify = () => true; }, s => { s.slots[0].at = [0,,0]; },
    s => { s.slots[0].at[Symbol.iterator] = () => { ran = true; }; },
    s => { Object.defineProperty(s.slots[1],'id',{get() { ran = true; }}); },
    s => { Object.defineProperty(s.variants[1],'tag',{value:'hidden'}); },
    (_,p) => { p.rooms[0].kind = () => 'store'; },
    (_,p) => { Object.setPrototypeOf(p.targets[0],{marker:true}); },
    (_,p) => { p.rooms[0].windows = [p]; },
  ]);
  assert.equal(ran,false);
});
