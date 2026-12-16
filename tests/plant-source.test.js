import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Vector3 } from 'three';
import { plantColliders } from '../src/world/botany/PlantCollision.js';
import { createPlantSource } from '../src/world/botany/PlantSource.js';
import { SpatialWorld, quatRotateVec3, SurfaceFlags } from '../src/physics/SpatialWorld.js';
import { InteractionSocketRegistry } from '../src/physics/InteractionSocket.js';
import { createRegionRngStreams } from '../src/world/generation/WorldRngStreams.js';
import { InteractionAuthority } from '../src/world/interaction/InteractionAuthority.js';
import { PortLease } from '../src/world/interaction/PortLease.js';
import { ResourceActions } from '../src/world/interaction/ResourceActions.js';
import { hostSpec } from '../src/world/interaction/AtomicTemplates.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { TransactionCoordinator, EconomyLedger } from '../src/domain/economy/index.js';
import { worldRegistry } from '../src/content/world_registry/index.js';

// The E and F handoff in metres. No generated mesh, camera or wind samples.
const habit = {id:'west/17',form:'tree',heightM:4,radiusM:1.5,firstBranchM:2.3,
  rootOffsets:[[0,0,0]],branchCount:1,leafDensity:0.8,flex:0.1};
const trunk = {id:'trunk',parentId:null,from:[0,0,0],to:[0,2.3,0],radiusM:0.2};
const limb = {id:'limb',parentId:'trunk',from:trunk.to,to:[1.5,2.3,0],radiusM:0.1};
const crown = {at:[1,2.6,0],radii:[1.2,1,0.8],segmentId:'limb'};
const skeleton = {segments:[limb,trunk],clusters:[crown]};
const fit = {ok:true,at:[-7,3,11],contacts:[[0,0,0]],waterlineY:null};
const pose = {at:fit.at,yaw:Math.PI/2,policy:'solid'};
const body = {radius:0.25,height:1.8};
const near = (a,b) => assert.ok(Math.abs(a-b)<1e-7,a+' != '+b);

function place(t,plan) {
  const world = new SpatialWorld();
  t.after(()=>world.dispose());
  for (const c of plan.colliders) world.registerCollider(c);
  return world;
}

test('a reed bed and floating leaves can be crossed with no blockers or sensors',t=>{
  for (const form of ['reed','floating']) {
    const plan = plantColliders({...habit,form},skeleton,{...pose,policy:'passable'});
    assert.deepEqual(plan.colliders,[]);
    assert.deepEqual(plan.shapes,[]);
    assert.equal(plan.speedScale,1);
    const world = place(t,plan);
    assert.equal(world.sweepCapsule({x:-9,y:3,z:11},body,{x:4,y:0,z:0}),null);
  }
});

test('a swept body hits the trunk but walks under a high branch even inside its crown',t=>{
  const plan = plantColliders(habit,skeleton,pose);
  assert.equal(plan.shapes.length,2);
  assert.deepEqual(plan.transform,{at:fit.at,yaw:pose.yaw});
  assert.deepEqual(plan.shapes[0].center,[0.75,2.3,0]);
  assert.deepEqual(plan.shapes[0].halfExtents,[0.1,0.75,0.1]);
  assert.equal(plan.colliders[0].surfaceFlags,SurfaceFlags.NONE);
  const world = place(t,plan);
  const sweep = z=>world.sweepCapsule({x:-9,y:3,z},body,{x:4,y:0,z:0});
  const hit = sweep(11);
  assert.equal(hit.ownerId,habit.id);
  assert.equal(hit.colliderId,plan.colliders[1].id);
  near(hit.toi,(2-0.2-body.radius)/4);
  assert.equal(sweep(10),null);
  assert.equal(world.checkCapsuleOverlap({x:-7,y:3,z:11},body).overlapping,true);
  assert.equal(world.checkCapsuleOverlap({x:-7,y:3,z:10},body).overlapping,false);
  assert.equal(world.sweepCapsule({x:-9,y:3.7,z:10},body,{x:4,y:0,z:0}).colliderId,plan.colliders[0].id);
  for (const c of plan.colliders) world.unregisterCollider(c.id);
  assert.equal(sweep(11),null);
});

test('a low branch obstructs an adult and a rotated stump root covers its own footprint',t=>{
  const low = [0,1.5,0];
  const down = {id:'root',parentId:'trunk',from:[0,0.5,0],to:[0,0,1.4],radiusM:0.15};
  const tree = {segments:[{...trunk,to:low},{...limb,from:low,to:[1.5,1.5,0]}],clusters:[]};
  const world = place(t,plantColliders({...habit,firstBranchM:1.5},tree,pose));
  assert.ok(world.sweepCapsule({x:-9,y:3,z:10},body,{x:4,y:0,z:0}));
  const stump = plantColliders({...habit,form:'stump',rootOffsets:[down.to]},
    {segments:[{...trunk,to:down.from},down],clusters:[]},pose);
  const roots = place(t,stump);
  assert.equal(roots.checkCapsuleOverlap({x:-6,y:3,z:11},body).overlapping,true);
  assert.equal(roots.checkCapsuleOverlap({x:-7,y:3,z:12},body).overlapping,false);
});

test('leaf detail and caller mutations cannot move the solid skeleton or change its ids',()=>{
  const input = structuredClone({habit,skeleton,pose});
  const plan = plantColliders(input.habit,input.skeleton,input.pose);
  const sparse = plantColliders({...habit,leafDensity:0.1},{segments:skeleton.segments,clusters:[]},pose);
  input.pose.at[0] = 999;
  input.skeleton.segments[0].to[0] = 0;
  assert.deepEqual(plan,sparse);
  const other = plantColliders({...habit,id:'east/17'},skeleton,pose);
  const ids = [...plan.colliders,...other.colliders].map(c=>c.id);
  assert.equal(new Set(ids).size,ids.length);
});

test('rotated bramble edges trigger a slowdown without blocking the capsule or filling gaps',t=>{
  const shrub = {...habit,form:'shrub',heightM:1,firstBranchM:0};
  const hedge = {segments:[{...trunk,to:[0,0.9,0],radiusM:0.05}],
    clusters:[{at:[0.8,0.5,0],radii:[0.4,0.5,0.2],segmentId:'trunk'}]};
  const plan = plantColliders(shrub,hedge,{...pose,policy:{mode:'slow',speedScale:0.65}});
  assert.equal(plan.speedScale,0.65);
  assert.ok(plan.colliders.every(c=>c.isTrigger && c.surfaceFlags===SurfaceFlags.DIFFICULT_TERRAIN));
  const world = place(t,plan);
  const probe = z=>world.raycast({x:-9,y:3.5,z},{x:1,y:0,z:0},4,{includeTriggers:true,layerMask:2});
  assert.equal(probe(9.799),null);
  near(probe(9.801).distance,1.8);
  assert.equal(probe(10.8),null);
  assert.equal(world.sweepCapsule({x:-9,y:3,z:10},body,{x:4,y:0,z:0}),null);
  assert.equal(world.raycast({x:-9,y:3.5,z:10},{x:1,y:0,z:0},4),null);
});

test('both endpoints survive one world transform across vertical, horizontal and random axes',()=>{
  const stream = createRegionRngStreams({worldSeed:'orchard',regionId:'west'}).ecology;
  const rng = stream.fork(habit.id);
  const axes = [[0,1,0],[0,-1,0],[1,0,0],[0,0,-1],
    ...Array.from({length:60},()=>Array.from({length:3},()=>rng.range(-2,2)))];
  for (const to of axes) {
    const yaw = rng.range(-Math.PI,Math.PI);
    const branch = {...trunk,to};
    const plan = plantColliders({...habit,form:'log'},{segments:[branch],clusters:[]},{...pose,yaw});
    const {center,orientation,halfExtents} = plan.colliders[0].bounds;
    near(Math.hypot(...Object.values(orientation)),1);
    for (const sign of [-1,1]) {
      const offset = quatRotateVec3(orientation,0,sign*halfExtents.y,0);
      const [x,y,z] = sign===1 ? to : branch.from;
      near(center.x+offset.x,fit.at[0]+Math.cos(yaw)*x+Math.sin(yaw)*z);
      near(center.y+offset.y,fit.at[1]+y);
      near(center.z+offset.z,fit.at[2]-Math.sin(yaw)*x+Math.cos(yaw)*z);
    }
  }
  assert.equal(stream.drawCount,0);
});

test('collision rejects missing geometry, invalid transforms, degenerate or cyclic skeletons',()=>{
  for (const policy of ['guess',null,{mode:'slow',speedScale:1},{mode:'slow',speedScale:NaN},
    {mode:'solid',speedScale:0.3},{mode:'slow',apply:()=>true}])
    assert.throws(()=>plantColliders(habit,skeleton,{...pose,policy}),TypeError);
  for (const edit of [{at:[1,2]},{at:[1,Infinity,0]},{at:[1e30,0,0]},{yaw:NaN}])
    assert.throws(()=>plantColliders(habit,skeleton,{...pose,...edit}),TypeError);
  for (const segments of [[],[limb],[trunk,trunk],[{...trunk,parentId:'limb'},limb],
    [{...trunk,to:trunk.from}],[{...trunk,radiusM:-1}],[{...trunk,to:[1,,0]}]])
    assert.throws(()=>plantColliders(habit,{segments,clusters:[]},pose),TypeError);
  for (const c of [{...crown,radii:[1,0,1]},{...crown,segmentId:'missing'}])
    assert.throws(()=>plantColliders(habit,{...skeleton,clusters:[c]},pose),TypeError);
});

const site = {worldId:'world/winter',generatorVersion:3,regionId:'west',placementId:'17',
  hostId:'west/17',portId:'fruit',from:['hills'],itemId:'firethorn_berry',
  durability:4,portions:1,regrowMs:100};
const east = {...site,regionId:'east',hostId:'east/17',from:['river'],itemId:'hemp',regrowMs:50};
const allow = ()=>true;
const source = (sites=[site],authorize=allow)=>createPlantSource({sites,authorize});
const context = (simMs=0,actorId='a',s=site)=>({simMs,actor:{id:actorId},
  host:{id:s.hostId},port:{id:s.portId,kind:'resource'},session:null});
const read = (plants,ctx=context())=>plants.readSource(ctx.host.id,ctx.port.id,'gather',ctx);
const hit = {hostId:site.hostId,portId:site.portId,actorId:'a',amount:1,generation:0,expectedDurability:4};
function change(row,ctx=context()) {
  return {hostId:ctx.host.id,portId:ctx.port.id,actorId:ctx.actor.id,verb:'gather',
    eventId:row.eventId,expectedRemaining:row.remaining,remaining:row.remaining-1,
    readyAtMs:ctx.simMs+row.cooldownMs};
}

// Exercise the real path from socket acquisition through inventory savepoints
// and WorldSources. Both actors share the same host, inventory and clock.
function setup(t,{sites=[site],authorize=allow,save}={}) {
  const inventory = new InventoryService({itemCatalog:{firethorn_berry:{weightKg:1}}});
  const ledger = new EconomyLedger();
  const transactions = new TransactionCoordinator({inventoryService:inventory,economyLedger:ledger});
  const plants = source(sites,authorize);
  const resources = new ResourceActions({registry:worldRegistry,transactions,
    readSource:plants.readSource,commitSource:plants.commitSource});
  const sockets = new InteractionSocketRegistry();
  const lease = new PortLease({sockets,reachable:actor=>actor.position.length()<2});
  const actors = new Map(['a','b'].map(id=>[id,{id,position:new Vector3(0,0,1)}]));
  const clock = {simMs:0};
  const authority = new InteractionAuthority({inventory,lease,handlers:{resource:resources},
    lookupItem:id=>worldRegistry.all().find(card=>card.id===id),
    authorize(cmd,ctx) {
      Object.assign(ctx,{actor:actors.get(cmd.actorId),simMs:clock.simMs});
      return !!ctx.actor;
    }});
  t.after(()=>{
    for (const service of [authority,lease,sockets,resources,plants,transactions,ledger,inventory])
      service.dispose();
  });
  if (save) {
    inventory.restore(save.inventory);
    resources.restore(save.resources);
    authority.restore(save.authority);
    assert.deepEqual(plants.restore(save.plants),{ok:true});
    clock.simMs = save.plants.simMs;
  } else for (const id of actors.keys()) inventory.ensureActor(id,[]);
  for (const {hostId,portId} of sites) {
    const socket = {id:'front',actionId:'idle_breathing_look',actorAnchor:'feet',
      approachLocal:{position:{x:0,y:0,z:1},yaw:Math.PI},
      contactLocal:{position:{x:0,y:0,z:0.7},yaw:Math.PI},
      exitLocal:{position:{x:0,y:0,z:1.1},yaw:Math.PI}};
    sockets.registerSocket({...socket,id:hostId+'::front',entityId:hostId});
    const port = {id:portId,kind:'resource',socket:socket.id,at:[0,0.7,0]};
    const entry = {atomicSpec:hostSpec(port),interactionSockets:[socket]};
    authority.bind({id:hostId,entry,root:new Group()});
  }
  function command(actorId='a',s=site) {
    const sequence = authority.nextSequence(actorId);
    return {hostId:s.hostId,portId:s.portId,actorId,verb:'gather',sequence,
      commandId:'pick/'+actorId+'/'+sequence,expectedRevision:inventory.getRevision()};
  }
  const gather = (actor,s)=>authority.execute(command(actor,s));
  const snapshot = ()=>({inventory:inventory.serialize(),resources:resources.serialize(),
    authority:authority.serialize(),plants:plants.serialize()});
  return {plants,authority,inventory,sockets,actors,lease,clock,command,gather,snapshot};
}

function reject(f,reason,cmd=f.command()) {
  const before = f.snapshot();
  assert.deepEqual(f.authority.execute(cmd),{ok:false,reason});
  assert.deepEqual(f.snapshot(),before);
  assert.equal(f.sockets.getActiveCount(),0);
}

test('a real resource port awards the last berry once, releases its lease and replays only the receipt',t=>{
  const f = setup(t);
  const first = f.command(), rival = f.command('b');
  const eventId = read(f.plants).eventId;
  const result = f.authority.execute(first);
  assert.deepEqual(result.events,[{eventId,type:'world.yield_collected',actorId:'a',
    payload:{hostId:site.hostId,portId:'fruit',verb:'gather',via:'gather',from:['hills'],
      conditions:[],items:[{itemId:'firethorn_berry',quantity:1}]}}]);
  assert.deepEqual(f.inventory.getInventory('a'),[{id:'firethorn_berry',quantity:1}]);
  assert.equal(f.sockets.getActiveCount(),0);
  reject(f,'stale',rival);
  reject(f,'depleted',f.command('b'));
  const replay = f.authority.execute(first);
  assert.equal(replay.replay,true);
  assert.equal(replay.events,undefined);
  assert.equal(f.inventory.getItemCount('a',site.itemId),1);
  assert.deepEqual(f.inventory.getInventory('b'),[]);
});

test('maturity, portion cooldown and regrowth have distinct deadlines and event identities',t=>{
  const f = setup(t,{sites:[{...site,matureAtMs:2.5,portions:2,cooldownMs:10}]});
  f.clock.simMs = 2.49;
  reject(f,'not_ready');
  assert.equal(f.plants.damage(hit,context(2.49)).reason,'not_ready');
  f.clock.simMs = 2.5;
  const a = f.gather().events[0];
  f.clock.simMs = 12.49;
  reject(f,'not_ready');
  f.clock.simMs = 12.5;
  const b = f.gather('b').events[0];
  f.clock.simMs = 112.49;
  reject(f,'depleted');
  f.clock.simMs = 112.5;
  const c = f.gather().events[0];
  assert.equal(new Set([a.eventId,b.eventId,c.eventId]).size,3);
  assert.equal(f.plants.serialize().sites[0].generation,1);
  assert.equal(f.plants.serialize().sites[0].remaining,1);
});

test('full bag leaves no receipt, lost portion or occupied socket for the next gatherer',t=>{
  const f = setup(t);
  f.inventory.configureActor('a',{maxWeightKg:0.5});
  reject(f,'INVENTORY_FULL');
  assert.equal(f.gather('b').ok,true);
  assert.equal(f.inventory.getItemCount('b',site.itemId),1);
  assert.equal(f.sockets.getActiveCount(),0);
});

test('no matching world card, client yield override and unreachable plants cannot pay',t=>{
  const f = setup(t,{sites:[{...site,itemId:'timber'}]});
  reject(f,'no_matching_source');
  reject(f,'invalid_command',{...f.command(),args:{itemId:'firethorn_berry'}});
  f.actors.get('a').position.set(0,0,4);
  reject(f,'unavailable');
});

test('revoked authority and a thrown commit check roll back the actual inventory mutation',t=>{
  for (const deny of [()=>false,()=>{throw Error('region unloaded');}]) {
    let calls = 0, staged = 0;
    const f = setup(t,{authorize(cmd,ctx) {
      if (++calls!==2) return true;
      staged = ctx.inventory.getItemCount(cmd.actorId,site.itemId);
      return deny();
    }});
    reject(f,'source_conflict');
    assert.equal(staged,1);
    assert.equal(f.gather().ok,true);
    assert.equal(f.inventory.getItemCount('a',site.itemId),1);
  }
});

test('timber requires confirmed damage, persists partial cuts and pays only through gather',t=>{
  const sites = [{...site,itemId:'timber',from:['grove'],requiresCut:true}];
  const f = setup(t,{sites});
  reject(f,'not_ready');
  assert.equal(f.plants.damage(hit,context()).durability,3);
  assert.equal(f.plants.damage(hit,context()).reason,'stale');
  const next = setup(t,{sites,save:JSON.parse(JSON.stringify(f.snapshot()))});
  reject(next,'not_ready');
  assert.equal(next.plants.damage({...hit,expectedDurability:3,amount:9},context()).durability,0);
  assert.deepEqual(next.inventory.getInventory('a'),[]);
  assert.equal(next.gather().ok,true);
  assert.deepEqual(next.inventory.getInventory('a'),[{id:'timber',quantity:1}]);
  assert.equal(next.plants.advance(100).ok,true);
  next.clock.simMs = 100;
  assert.equal(next.plants.damage(hit,context(100)).reason,'stale');
  reject(next,'not_ready');
});

test('reordered regions catch up independently after a paired save without replaying old harvests',t=>{
  const f = setup(t,{sites:[site,east]});
  const old = f.command(), oldChange = change(read(f.plants));
  const first = f.authority.execute(old).events[0];
  f.clock.simMs = 10;
  const other = f.gather('b',east).events[0];
  assert.notEqual(first.eventId,other.eventId);
  assert.deepEqual(f.inventory.getInventory('b'),[{id:'hemp',quantity:1}]);
  const next = setup(t,{sites:[east,site],save:JSON.parse(JSON.stringify(f.snapshot()))});
  assert.deepEqual(next.plants.serialize(),f.plants.serialize());
  next.plants.advance(60);
  assert.equal(read(next.plants,context(60,'b',east)).generation,1);
  assert.equal(read(next.plants,context(60)).remaining,0);
  next.plants.advance(1e9);
  next.clock.simMs = 1e9;
  assert.equal(next.authority.execute(old).replay,true);
  const fresh = read(next.plants,context(1e9));
  assert.equal(fresh.generation,1);
  assert.equal(fresh.remaining,1);
  assert.equal(next.plants.commitSource({...oldChange,readyAtMs:1e9+site.regrowMs}),false);
  assert.notEqual(next.gather().events[0].eventId,first.eventId);
  assert.equal(next.inventory.getItemCount('a',site.itemId),2);
  reject(next,'depleted');
});

test('only the active site lease can settle, losing the lease or changing actors cancels a read',()=>{
  const plants = source([site,east]);
  const ctx = context();
  ctx.session = {phase:'Active',actorId:'a',hostId:site.hostId,portId:site.portId};
  const pending = change(read(plants,ctx),ctx);
  assert.equal(read(plants,context(0,'b')),null);
  assert.equal(plants.damage({...hit,actorId:'b'},context(0,'b')).reason,'denied');
  assert.equal(read(plants,context(0,'b',east)).mature,true);
  ctx.session.phase = 'Release';
  assert.equal(plants.commitSource(pending),false);
  assert.equal(read(plants,ctx),null);
  ctx.session = null;
  read(plants,ctx);
  ctx.actor.id = 'b';
  assert.equal(plants.commitSource(pending),false);
  assert.equal(plants.serialize().sites.every(s=>s.remaining===1),true);
  assert.equal(plants.commitSource(change(read(plants,ctx),ctx)),true);
});

test('two readers see the same unit, exactly one compare-and-commit can win',()=>{
  const plants = source([{...site,portions:2}]);
  const rival = context(0,'b');
  const a = change(read(plants)), b = change(read(plants,rival),rival);
  assert.equal(a.eventId,b.eventId);
  const before = plants.serialize();
  for (const edit of [{actorId:'x'},{verb:'fill'},{hostId:'x'},{portId:'x'},{eventId:'x'},
    {remaining:0},{expectedRemaining:3},{readyAtMs:1},{readyAtMs:Infinity},{extra:true}]) {
    assert.equal(plants.commitSource({...a,...edit}),false);
    assert.deepEqual(plants.serialize(),before);
    read(plants);
  }
  assert.equal(plants.commitSource(b),true);
  assert.equal(plants.commitSource(a),false);
  assert.equal(plants.commitSource(b),false);
  const last = change(read(plants));
  assert.notEqual(a.eventId,last.eventId);
  assert.equal(plants.commitSource(a),false);
  assert.equal(plants.commitSource(last),true);
  assert.equal(read(plants).remaining,0);
});

test('abandoned reads expire before an asynchronous commit, even with the correct event',async()=>{
  const plants = source();
  const lost = change(read(plants));
  await Promise.resolve();
  assert.equal(plants.commitSource(lost),false);
  const fresh = change(read(plants));
  assert.deepEqual(fresh,lost);
  assert.equal(plants.commitSource(fresh),true);
});

test('breaking a crop invalidates pending harvests, restores durability once and never pays',t=>{
  const f = setup(t,{sites:[{...site,portions:3}]});
  const pending = change(read(f.plants));
  assert.equal(f.plants.damage(hit,context()).durability,3);
  assert.equal(f.plants.commitSource(pending),false);
  const old = f.plants.serialize();
  assert.equal(f.plants.damage({...hit,expectedDurability:3,amount:3},context()).remaining,0);
  assert.equal(f.plants.restore(old).ok,false);
  reject(f,'depleted');
  assert.equal(f.plants.advance(99).ok,true);
  assert.equal(read(f.plants,context(99)).durability,0);
  assert.equal(f.plants.advance(100).ok,true);
  const after = f.plants.serialize();
  assert.equal(f.plants.advance(100).ok,true);
  assert.deepEqual(f.plants.serialize(),after);
  const next = read(f.plants,context(100));
  assert.deepEqual([next.generation,next.durability,next.remaining],[1,4,3]);
  assert.equal(f.plants.damage(hit,context(100)).reason,'stale');
  assert.deepEqual(f.inventory.getInventory('a'),[]);
});

test('invalid damage, stale clocks, unauthorized actors and overflow fail without partial changes',()=>{
  const plants = source();
  plants.advance(5);
  const before = plants.serialize();
  for (const edit of [{amount:0},{amount:-1},{amount:0.5},{amount:NaN},{amount:2**53},
    {generation:-1},{actorId:'port/a'},{actorId:'b'},{hostId:'other'},{expectedDurability:2},
    {itemId:'timber'},{simMs:42},{authorize:allow}])
    assert.equal(plants.damage({...hit,...edit},context(5)).ok,false);
  for (const now of [4,NaN,Infinity,-1,'5']) {
    assert.equal(plants.advance(now).ok,false);
    assert.equal(read(plants,context(now)),null);
    assert.equal(plants.damage(hit,context(now)).ok,false);
  }
  const late = context(Number.MAX_SAFE_INTEGER);
  assert.equal(plants.damage({...hit,amount:4},late).reason,'overflow');
  assert.equal(plants.commitSource(change(read(plants,late),late)),false);
  assert.deepEqual(plants.serialize(),before);
});

test('authority fails closed for asynchronous, throwing and non-boolean answers and recovers',()=>{
  const answers = [false,1,{ok:true},Promise.resolve(true),Promise.reject(Error('cancelled'))];
  let decision;
  const plants = source([site],()=>{
    if (decision===undefined) throw Error('authority unavailable');
    return decision;
  });
  for (decision of [...answers,undefined]) {
    assert.equal(read(plants),null);
    assert.equal(plants.damage(hit,context()).reason,'denied');
  }
  decision = true;
  assert.equal(plants.damage(hit,context()).durability,3);
});

test('reentrant writes, snapshots and disposal cannot interrupt settlement',()=>{
  let nested;
  const plants = source([site],()=>{
    nested = [read(plants),plants.commitSource({}),plants.advance(10),plants.damage(hit,context()),
      plants.serialize(),plants.restore({}),plants.dispose()];
    return true;
  });
  assert.equal(plants.commitSource(change(read(plants))),true);
  assert.deepEqual(nested,[null,false,...Array(5).fill({ok:false,reason:'busy'})]);
  plants.advance(100);
  const pending = change(read(plants,context(100)),context(100));
  const save = plants.serialize();
  assert.deepEqual(plants.dispose(),{ok:true});
  assert.deepEqual(plants.dispose(),{ok:true});
  assert.equal(read(plants,context(100)),null);
  assert.equal(plants.commitSource(pending),false);
  for (const result of [plants.advance(100),plants.damage(hit,context(100)),plants.serialize(),plants.restore(save)])
    assert.deepEqual(result,{ok:false,reason:'disposed'});
});

test('identity is scoped and order independent, including long ids and separators',()=>{
  const base = {...site,placementId:'x'.repeat(256)};
  const ids = new Set();
  for (const edit of [{},{worldId:'world'},{generatorVersion:4},{regionId:'west/17'},
    {placementId:'17/west'},{worldId:'world/winter/3',regionId:'west'}]) {
    const plant = {...base,...edit};
    const a = read(source([plant,east]));
    const b = read(source([east,plant]));
    assert.equal(a.eventId,b.eventId);
    assert.ok(a.eventId.length<=256);
    ids.add(a.eventId);
  }
  assert.equal(ids.size,6);
});

test('a replacement host and socket resume the same placement without refilling it',()=>{
  const plants = source();
  const original = read(plants);
  assert.equal(plants.commitSource(change(original)),true);
  const rerouted = {...site,hostId:'other',portId:'new_port'};
  const next = source([rerouted]);
  const ctx = context(0,'a',rerouted);
  assert.equal(read(next,ctx).eventId,original.eventId);
  assert.equal(next.restore(plants.serialize()).ok,true);
  assert.equal(read(next),null);
  assert.equal(read(next,ctx).remaining,0);
  assert.equal(read(next,context(100,'b',rerouted)).generation,1);
});

test('malformed sites, duplicate placements and ambiguous ports are rejected at binding',()=>{
  assert.throws(()=>createPlantSource({sites:[site]}),TypeError);
  assert.throws(()=>source([site,{...site,hostId:'other'}]),/Duplicate/);
  assert.throws(()=>source([site,{...east,hostId:site.hostId}]),/Duplicate/);
  let invoked = false;
  const accessor = Object.defineProperty(['hills'],0,{get(){invoked=true;return 'hills';}});
  for (const edit of [{worldId:''},{generatorVersion:0},{regionId:' west'},{placementId:1},
    {itemId:undefined},{from:[]},{from:['river','marsh']},{from:accessor},{conditions:new Array(1)},
    {conditions:['rain','rain']},{regrowMs:0},{matureAtMs:NaN},{cooldownMs:-1},{durability:Infinity},
    {portions:1.1},{requiresCut:1},{via:'reward'},{onGather:allow}])
    assert.throws(()=>source([{...site,...edit}]),TypeError);
  assert.equal(invoked,false);
});

test('configuration, read projections and restored saves are detached from live state',()=>{
  const raw = {...site,from:['hills'],conditions:['dry']};
  const plants = source([raw]);
  raw.from[0] = 'oasis';
  raw.conditions.length = 0;
  const view = read(plants);
  view.from.length = 0;
  view.conditions[0] = 'wet';
  view.remaining = 42;
  const pending = change(read(plants));
  const save = plants.serialize();
  assert.equal(plants.restore(save).ok,true);
  assert.equal(plants.commitSource(pending),false);
  save.sites[0].remaining = 0;
  const next = read(plants);
  assert.deepEqual([next.from,next.conditions,next.remaining],[['hills'],['dry'],1]);
  assert.deepEqual(Object.keys(plants.serialize().sites[0]).sort(),
    ['durability','generation','key','placementId','readyAtMs','remaining']);
});

test('invalid late rows, duplicate entries, foreign bindings and impossible states reject the whole save',()=>{
  const plants = source([site,east]);
  const before = plants.serialize();
  const staged = structuredClone(before);
  staged.sites[0].durability = 1;
  const [first,second] = staged.sites;
  for (const invalid of [null,{...staged,version:0},{...staged,simMs:NaN},{...staged,sites:[first]},
    {...staged,sites:[first,first]},source([site,{...east,worldId:'other'}]).serialize(),
    source([site,{...east,itemId:'clay'}]).serialize(),
    ...[{remaining:0},{remaining:2},{durability:0},{durability:5},{readyAtMs:NaN},{generation:0.5},
      {generation:1},{key:'wrong'},{placementId:'wrong'},{actorId:'b'},{remaining:0,readyAtMs:999}]
      .map(edit=>({...staged,sites:[first,{...second,...edit}]}))]) {
    assert.deepEqual(plants.restore(invalid),{ok:false,reason:'invalid_snapshot'});
    assert.deepEqual(plants.serialize(),before);
  }
  assert.equal(plants.restore(staged).ok,true);
  assert.deepEqual(plants.serialize(),staged);
});
