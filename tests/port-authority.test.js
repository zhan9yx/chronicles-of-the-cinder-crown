import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Vector3 } from 'three';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { InteractionSocketRegistry, checkInteractionPathClearance } from '../src/physics/InteractionSocket.js';
import { readAtomicSpec, portVerbs } from '../src/world/interaction/AtomicSpec.js';
import { rackExample, drawerPort, itemSpec } from '../src/world/interaction/AtomicTemplates.js';
import { InteractionAuthority } from '../src/world/interaction/InteractionAuthority.js';
import { PortLease } from '../src/world/interaction/PortLease.js';

const token={id:'scroll',instanceId:'scroll_1',quantity:1,durability:42,metadata:{dye:'blue'}};
const scroll={itemId:token.id,quantity:1,instanceId:token.instanceId};
const sage={itemId:'sage',quantity:2};
const catalog=new Map([
  [token.id,readAtomicSpec(rackExample().prop).item],
  ['sage',readAtomicSpec({atomicSpec:itemSpec(['herb'])}).item],
]);
const ok=()=>({ok:true});
const port=(kind,id=kind,socket='front')=>({kind,id,socket,at:[0,0,0]});

function makeHost(id='hall/1') {
  const {rack:entry}=rackExample();
  const meta=entry.furnishingMeta;
  const [front]=meta.interactionSockets;
  meta.interactionSockets.push({...front,id:'bench',actionId:'sit',
    contactLocal:{position:{x:0,y:.46,z:0}},actorAnchor:'pelvis'});
  meta.articulations=[{node:'upper'},{node:'lower'}];
  meta.storageProfile={kind:'herbs',slots:2};
  entry.atomicSpec.ports.push(
    ...meta.articulations.map(({node})=>drawerPort(node,'front',node,[0,0,0],1,['herb'])),
    port('seat','chair','bench'),port('seat','other','bench'),port('text'),port('clue'),
    {...port('station'),domain:'cooking'},port('control'),port('counter'),port('water'),
    {...port('output'),accepts:['herb'],slots:1});
  return {id,entry,root:new Group(),buildingId:'hall'};
}

function register(sockets,host,local=false) {
  for (const s of host.entry.furnishingMeta.interactionSockets) {
    sockets.registerSocket({...s,id:local?s.id:host.id+'::'+s.id,entityId:host.id,
      actionId:s.actionId==='store'?'carry_heavy_crate':s.actionId});
  }
}

// The host, never the request, selects the sender, simulation frame and geometry.
function setup({handlers={},allow=()=>true,spatialWorld,lookupItem,bind=true,eventBus}={}) {
  const inventory=new InventoryService({eventBus});
  inventory.ensureActor('hero',[token,{id:'sage',quantity:3}]);
  inventory.ensureActor('npc',[]);
  const host=makeHost();
  const sockets=new InteractionSocketRegistry({spatialWorld});
  register(sockets,host);
  const hero={id:'hero',position:new Vector3(0,0,1.1)};
  const npc={actorId:'npc',position:new Vector3(0,0,1.1)};
  const server={actor:hero,tick:17,simMs:312.5,obstacles:[]};
  const lease=new PortLease({sockets,reachable(actor,host,port) {
    const socket=host.entry.furnishingMeta.interactionSockets.find(s=>s.id===port.socket);
    const contact=host.root.localToWorld(new Vector3().copy(socket.contactLocal.position));
    return actor.position.distanceTo(contact)<=2.6 &&
      checkInteractionPathClearance(actor.position,contact,{obstacles:server.obstacles}).clear;
  }});
  const authority=new InteractionAuthority({
    inventory,lease,lookupItem:lookupItem??(id=>catalog.get(id)??null),
    handlers:{seat:ok,text:ok,...handlers},
    authorize(cmd,ctx) {
      Object.assign(ctx,{actor:server.actor,tick:server.tick,simMs:server.simMs});
      return allow(cmd,ctx);
    },
  });
  const off=bind?authority.bind(host):null;
  const cmd=(sequence,portId,verb,args,extra)=>({
    actorId:server.actor?.actorId??server.actor?.id??'hero',hostId:host.id,portId,verb,
    commandId:'c'+sequence,sequence,expectedRevision:inventory.getRevision(),
    ...(args===undefined?{}:{args}),...extra,
  });
  const run=(...args)=>authority.execute(cmd(...args));
  return {inventory,host,sockets,hero,npc,server,lease,authority,off,cmd,run};
}

test('bind validates the declaration, owns one stable host and preserves inventory across unload',()=>{
  const {authority:a,host,off,run}=setup();
  assert.throws(()=>a.bind(host));
  assert.throws(()=>a.bind({id:'old',entry:{}}));
  assert.throws(()=>a.bind({id:'prop',entry:rackExample().prop}));
  const bad=makeHost('bad');
  bad.entry.atomicSpec.ports[0].socket='missing';
  assert.throws(()=>a.bind(bad));
  assert.equal(run(1,'left','place',scroll).ok,true);
  const second=makeHost('hall/2');
  a.bind(second);
  assert.deepEqual(a.inspect(second.id,'left').items,[]);
  off();
  assert.equal(a.inspect(host.id,'left'),null);
  assert.deepEqual(a.offers('hero',host.id),[]);
  assert.equal(run(2,'left','take',scroll).ok,false);
  a.bind(host);
  off();
  assert.deepEqual(a.inspect(host.id,'left').items,[token]);
  assert.equal(a.inspect(host.id,'missing'),null);
});

test('offers authorize each supported verb and never reveal private stock or reserve a socket',()=>{
  let privateAccess=false;
  const {authority:a,host,sockets,inventory,run}=setup({
    allow:(cmd,ctx)=>ctx.port.kind!=='storage' || (privateAccess && cmd.verb!=='withdraw'),
    handlers:{storage:{handle:ok,allows:()=>true}},
  });
  privateAccess=true;
  assert.equal(run(1,'upper','deposit',sage).ok,true);
  assert.deepEqual(a.inspect(host.id,'upper').items,[{id:'sage',quantity:2}]);
  const before=inventory.serialize();
  const rows=a.offers('hero',host.id);
  assert.deepEqual(rows.find(r=>r.portId==='upper'),
    {hostId:host.id,portId:'upper',kind:'storage',verbs:['open','close','deposit']});
  assert.deepEqual(rows.find(r=>r.kind==='output').verbs,['withdraw']);
  assert.deepEqual(rows.find(r=>r.kind==='seat').verbs,['sit']);
  assert.equal(rows.some(r=>r.kind==='clue'),false);
  assert.doesNotMatch(JSON.stringify(rows),/owner|items|sage|metadata|port\//);
  privateAccess=false;
  assert.equal(a.offers('hero',host.id).some(r=>r.kind==='storage'),false);
  assert.deepEqual(a.offers('npc',host.id),[]);
  assert.deepEqual(a.offers('port/abc',host.id),[]);
  assert.deepEqual(inventory.serialize(),before);
  assert.equal(sockets.getActiveCount(),0);
});

test('host identity, boolean authorization and simulation time are mandatory even on retries',()=>{
  let decision=true;
  const {authority:a,server,hero,npc,cmd,sockets}=setup({allow:()=>decision});
  const read=cmd(1,'text','read');
  for (const actor of [null,npc,{id:'stranger'}]) {
    server.actor=actor;
    assert.equal(a.execute(read).reason,'denied');
  }
  server.actor=hero;
  for (decision of [false,undefined,1,{},Promise.resolve(true)]) assert.equal(a.execute(read).reason,'denied');
  decision=true;
  server.simMs=Infinity;
  assert.equal(a.execute(read).reason,'denied');
  server.simMs=600;
  assert.equal(a.execute(read).ok,true);
  server.actor=npc;
  assert.equal(a.execute(read).reason,'denied');
  assert.equal(sockets.getActiveCount(),0);
});

test('strict envelope and verb-specific arguments reject forged authority or extra input before alignment',()=>{
  let attempts=0;
  const {authority:a,cmd,inventory,sockets,run}=setup({
    allow:()=>{ attempts++; return true; },handlers:{station:ok,control:ok,water:ok,counter:ok},
  });
  const put=cmd(1,'left','place',scroll);
  for (const patch of [
    {actorId:'port/hero'},{hostId:''},{portId:' '},{commandId:' extra'},{sequence:0},{sequence:2.2},
    {sequence:Number.MAX_SAFE_INTEGER+1},{expectedRevision:-1},{expectedRevision:'0'},
    {owner:'npc'},{itemId:'scroll'},{quantity:1},{actor:{}},{session:{}},{simMs:1},{tick:1},
    {args:null},{args:[]},{args:undefined},{args:{}},{args:{itemId:'sage'}},
    {args:{...scroll,quantity:2}},{args:{...scroll,instanceId:undefined}},{args:{...sage,quantity:0}},
    {args:{...sage,quantity:1.5}},{args:{...sage,quantity:Infinity}},{args:{...sage,itemId:'  '}},
    {args:Object.create(scroll)},{args:{...scroll,[Symbol('extra')]:1}},
  ]) assert.equal(a.execute({...put,...patch}).reason,'invalid_command');
  for (const key of ['owner','fromActorId','toActorId','cost','produced','permission','worldEvent',
    'maxRangeM','ignoreRange','events','locked','role','output','targetId','actorId']) {
    assert.equal(a.execute({...put,args:{...scroll,[key]:1}}).reason,'invalid_command');
    assert.equal(run(1,'station','craft',{recipeId:'bread',[key]:1}).reason,'invalid_command');
  }
  for (const [portId,verb,args] of [['text','read',{quantity:1}],['control','activate',{state:true}],
    ['counter','trade',{price:0}],['water','fill',{itemId:'prize'}],['chair','sit',{hours:3}]])
    assert.equal(run(1,portId,verb,args).reason,'invalid_command');
  assert.equal(a.execute(null).reason,'invalid_command');
  assert.equal(attempts,0);
  assert.equal(inventory.getRevision(),0);
  assert.equal(sockets.getSocket('hall/1::front').revision,0);
});

test('unknown operation, handler, host, port, or invalid kind and verb pairing is never routed',()=>{
  const {run,sockets}=setup();
  for (const args of [['left','open'],['output','deposit',sage],['text','sit'],['text','constructor'],
    ['clue','inspect'],['constructor','read'],['other','gather'],['text','read',undefined,{hostId:'unknown'}]])
    assert.equal(run(1,...args).reason,'unsupported');
  assert.equal(run(1,'chair','leave').reason,'not_occupied');
  assert.equal(sockets.getActiveCount(),0);
});

test('one actor sequence covers stock and actions, only the identical last success replays without events',()=>{
  let reads=0;
  const event={eventId:'e1',type:'page.read',actorId:'hero',payload:{page:1}};
  const {authority:a,host,inventory,cmd,run,server,npc}=setup({handlers:{text:(_,ctx)=>{
    reads++;
    return {ok:true,value:{root:ctx.host.root,private:ctx.inspect(host.id,'left'),callback:ok},events:[event]};
  }}});
  const put=cmd(1,'left','place',scroll);
  const stale=cmd(2,'text','read');
  assert.deepEqual(a.execute(put),{ok:true,commandId:'c1',sequence:1,revision:1,replay:false});
  assert.equal(a.execute({...put,args:{quantity:1,instanceId:'scroll_1',itemId:'scroll'}}).replay,true);
  assert.equal(a.execute({...put,args:{...scroll,instanceId:'other'}}).reason,'sequence_conflict');
  assert.equal(a.execute({...put,portId:'right'}).reason,'sequence_conflict');
  assert.equal(a.execute(stale).reason,'stale');
  assert.equal(run(2,'text','read',undefined,{commandId:'c1'}).reason,'command_conflict');
  assert.equal(reads,0);
  const read=cmd(2,'text','read');
  const first=a.execute(read);
  assert.deepEqual(first,{ok:true,commandId:'c2',sequence:2,revision:1,replay:false,events:[event]});
  first.events[0].payload.page=2;
  assert.equal(event.payload.page,1);
  assert.deepEqual(a.execute(read),{ok:true,commandId:'c2',sequence:2,revision:1,replay:true});
  assert.equal(reads,1);
  assert.equal(a.execute(put).reason,'sequence_conflict');
  assert.equal(run(2,'left','take',scroll).reason,'sequence_conflict');
  assert.equal(run(3,'left','take',scroll).revision,2);
  assert.equal(a.execute(read).reason,'sequence_conflict');
  assert.deepEqual(inventory.getEntryByInstanceId('hero',token.instanceId),token);
  server.actor=npc;
  assert.equal(run(1,'text','read').ok,true);
  assert.equal(reads,2);
});

test('physical reach is checked before movement, on previews and on reuse, walls and floors block access',()=>{
  const {authority:a,host,sockets,hero,server,run,inventory}=setup();
  hero.position.x=30;
  assert.deepEqual(a.offers('hero',host.id),[]);
  assert.equal(run(1,'left','place',scroll).ok,false);
  assert.equal(hero.position.x,30);
  hero.position.x=0;
  server.obstacles=[{id:'wall',min:{x:-2,y:0,z:.85},max:{x:2,y:2,z:.9}}];
  assert.equal(run(1,'chair','sit').ok,false);
  assert.equal(sockets.getSocket('hall/1::bench').revision,0);
  assert.equal(inventory.getRevision(),0);
  server.obstacles=[];
  hero.floorId=2;
  assert.equal(run(1,'chair','sit').reason,'CLEARANCE_BLOCKED');
  assert.equal(sockets.getActiveCount(),0);
  hero.floorId=0;
  assert.equal(run(1,'chair','sit').ok,true);
  hero.position.z=50;
  assert.equal(run(2,'chair','sit').ok,false);
  a.release('hero','disconnect');
  assert.equal(sockets.getActiveCount(),0);
});

test('shared moving ports reuse one registry lock, even when the old controller got there first',()=>{
  const {host,sockets,lease,hero,npc}=setup();
  const [upper,lower]=readAtomicSpec(host.entry).ports.slice(2,4);
  const socketId=host.id+'::front';
  const {driver,reservation}=sockets.beginInteraction({
    actorId:hero.id,socketId,actionId:'carry_heavy_crate',
  },{actor:hero,entityObject3D:host.root});
  assert.equal(lease.acquire(hero,host,upper).ok,false);
  assert.equal(lease.acquire(npc,host,lower).ok,false);
  assert.equal(driver.advanceToActive().ok,true);
  const revision=reservation.revision;
  const old=lease.acquire(hero,host,upper);
  assert.equal(old.reused,true);
  assert.equal(old.session.reservationId,reservation.reservationId);
  assert.equal(lease.acquire(hero,host,upper).session,old.session);
  assert.equal(lease.acquire(npc,host,lower).ok,false);
  assert.equal(lease.acquire(hero,host,lower).session.portId,'lower');
  assert.equal(lease.current(hero.id).reservationId,reservation.reservationId);
  assert.equal(sockets.getActiveReservationForActor(hero.id),reservation);
  assert.equal(sockets.getActiveCount(),1);
  assert.equal(reservation.revision,revision);
  lease.releaseHost(host.id);
  assert.equal(driver.cancelReason,'ENTITY_DISPOSED');
  assert.deepEqual(driver.phaseHistory.slice(-4),['Cancel','Release','SafeExit','Idle']);
  assert.equal(lease.current(hero.id),null);
  assert.equal(lease.acquire(npc,host,lower).ok,true);
  lease.dispose();
  assert.equal(sockets.getActiveCount(),0);
  assert.equal(sockets.getSocket(socketId).disposed,false);
});

test('unregistered, ambiguous and foreign sockets fail closed, stale releases cannot cancel a replacement',()=>{
  const {lease,sockets,hero}=setup();
  const other=makeHost('hall/2');
  const [left]=readAtomicSpec(other.entry).ports;
  assert.equal(lease.acquire(hero,other,left).ok,false);
  register(sockets,other,true);
  assert.equal(lease.acquire(hero,makeHost('hall/3'),left).ok,false);
  assert.equal(lease.acquire(hero,other,left).ok,true);
  sockets.cancelAllSync('COMBAT_INTERRUPTED');
  assert.equal(lease.current(hero.id),null);
  const {driver}=sockets.beginInteraction({actorId:hero.id,socketId:'front',actionId:'carry_heavy_crate'},
    {actor:hero,entityObject3D:other.root});
  driver.advanceToActive();
  assert.equal(lease.release(hero.id,'disconnect'),false);
  assert.equal(driver.phase,'Active');
  driver.releaseToSafeExit();
  register(sockets,other);
  assert.equal(lease.acquire(hero,other,left).ok,false);
});

test('two actors contest a seat, wrong leave and blocked exit keep it, safe exit uses a clear alternative',()=>{
  let blocked=false;
  const spatialWorld={queryCollidersInAabb:()=>blocked?[{ownerId:'wall',
    bounds:{min:{x:-.2,y:0,z:.7},max:{x:.2,y:2,z:1.5}}}]:[]};
  const {run,hero,npc,server,lease,sockets,authority:a,host}=setup({spatialWorld,
    handlers:{seat:(cmd)=>cmd.verb==='leave' && !blocked?{ok:false,reason:'exit_blocked'}:ok()}});
  assert.equal(run(1,'chair','sit').ok,true);
  const held=lease.current(hero.id);
  assert.ok(Object.isFrozen(held));
  assert.equal(held.phase,'Active');
  assert.equal(held.release,undefined);
  assert.equal(held.cancel,undefined);
  assert.equal(run(2,'other','leave').reason,'not_occupied');
  assert.equal(run(2,'chair','leave').reason,'exit_blocked');
  assert.equal(lease.current(hero.id),held);
  server.actor=npc;
  assert.equal(run(1,'other','sit').ok,false);
  assert.equal(a.offers('npc',host.id).some(row=>row.kind==='seat'),false);
  assert.equal(sockets.getActiveCount(),1);
  server.actor=hero;
  blocked=true;
  const leave=run(2,'chair','leave');
  assert.equal(leave.ok,true);
  assert.equal(lease.current(hero.id),null);
  assert.equal(hero.position.x,-.75);
  assert.equal(sockets.getActiveCount(),0);
  blocked=false;
  server.actor=npc;
  assert.equal(run(1,'other','sit').ok,true);
  a.release('npc','disconnect');
  assert.equal(sockets.getActiveCount(),0);
});

test('combat, disconnect and unload release the correct domain and socket, leaving all goods in place',()=>{
  const releases=[];
  const seat={handle:ok,release:(actor,reason)=>releases.push([actor,reason])};
  const {run,host,server,npc,authority:a,lease,sockets,inventory,off}=setup({handlers:{seat}});
  assert.equal(run(1,'left','place',scroll).ok,true);
  const stored=inventory.serialize();
  assert.equal(run(2,'chair','sit').ok,true);
  a.release('hero','combat');
  a.release('hero','combat');
  assert.equal(lease.current('hero'),null);
  assert.equal(run(3,'chair','sit').ok,true);
  a.release('hero','disconnect');
  assert.equal(sockets.getActiveCount(),0);
  server.actor=npc;
  assert.equal(run(1,'chair','sit').ok,true);
  off();
  off();
  assert.deepEqual(releases,[['hero','combat'],['hero','disconnect'],['npc','ENTITY_DISPOSED']]);
  assert.equal(sockets.getActiveCount(),0);
  assert.deepEqual(inventory.serialize(),stored);
  a.bind(host);
  assert.deepEqual(a.inspect(host.id,'left').items,[token]);
  assert.equal(run(2,'chair','sit').ok,true);
  a.dispose();
  a.dispose();
  assert.equal(sockets.getActiveCount(),0);
  assert.equal(inventory.disposed,false);
  assert.equal(a.inspect(host.id,'left'),null);
  assert.equal(run(3,'chair','sit').ok,false);
  assert.throws(()=>a.bind(host));
});

test('failed alignment, thrown or asynchronous handlers and bad return values leave no fresh lease',()=>{
  let result;
  const {run,hero,sockets,lease,authority:a}=setup({handlers:{seat:()=>result()}});
  hero.transitionTo=()=>({ok:false});
  assert.equal(run(1,'chair','sit').ok,false);
  assert.equal(sockets.getActiveCount(),0);
  delete hero.transitionTo;
  for (result of [()=>{ throw Error('private detail'); },()=>({ok:false,reason:'occupied'}),
    ()=>Promise.resolve({ok:true}),()=>({ok:'yes'}),()=>null]) {
    const rejected=run(1,'chair','sit');
    assert.equal(rejected.ok,false);
    assert.notEqual(rejected.reason,'private detail');
    assert.equal(sockets.getActiveCount(),0);
    assert.equal(lease.current('hero'),null);
    assert.deepEqual(a.serialize().receipts,[]);
  }
  result=ok;
  assert.equal(run(1,'chair','sit').ok,true);
  a.dispose();
});

test('drawer checks get the real context and control both stock directions without a second write',()=>{
  let open=false;
  const gates=[];
  const storage={
    handle(cmd) { open=cmd.verb==='open'; return ok(); },
    allows(cmd,ctx) { gates.push([cmd,ctx]); return open && ctx.port.node==='upper'; },
  };
  const {run,authority:a,inventory,host,hero,sockets}=setup({handlers:{storage}});
  assert.equal(run(1,'upper','deposit',sage).reason,'denied');
  assert.equal(sockets.getActiveCount(),0);
  assert.equal(run(1,'upper','open').ok,true);
  assert.equal(run(2,'upper','deposit',sage).revision,1);
  assert.equal(run(3,'lower','withdraw',sage).reason,'denied');
  assert.equal(run(3,'upper','close').ok,true);
  assert.equal(run(4,'upper','withdraw',sage).reason,'denied');
  assert.equal(inventory.getItemCount(hero.id,'sage'),1);
  assert.equal(run(4,'upper','open').ok,true);
  assert.equal(run(5,'upper','withdraw',sage).revision,2);
  assert.equal(inventory.getItemCount(hero.id,'sage'),3);
  assert.equal(gates.length,5);
  const [cmd,ctx]=gates[1];
  assert.deepEqual(cmd.args,sage);
  assert.ok(Object.isFrozen(cmd.args) && Object.isFrozen(cmd) && Object.isFrozen(ctx.port));
  assert.deepEqual(Object.keys(ctx).sort(),['actor','host','inspect','inventory','port','session','simMs','tick']);
  assert.equal(ctx.actor,hero);
  assert.equal(ctx.host,host);
  assert.equal(ctx.port.node,'upper');
  assert.equal(ctx.tick,17);
  assert.equal(ctx.simMs,312.5);
  assert.equal(ctx.inventory,inventory);
  assert.equal(ctx.session.actorId,'hero');
  assert.deepEqual(ctx.inspect(host.id,'upper'),a.inspect(host.id,'upper'));
  assert.deepEqual(a.inspect(host.id,'upper').items,[]);
  assert.equal(sockets.getActiveCount(),0);
});

test('a full bag, missing item, bad tag, ambiguous identity or competing take never duplicates or loses stock',()=>{
  const {server,npc,hero,run,cmd,authority:a,host,inventory,sockets}=setup();
  assert.equal(run(1,'left','place',{itemId:'scroll',quantity:1}).reason,'instance_required');
  assert.equal(run(1,'left','place',{itemId:'unknown',quantity:1}).ok,false);
  assert.equal(run(1,'left','place',{itemId:'sage',quantity:1}).reason,'tag');
  assert.equal(run(1,'left','place',scroll).ok,true);
  assert.equal(run(2,'left','place',scroll).reason,'occupied_or_quantity');
  const late=cmd(2,'left','take',scroll);
  server.actor=npc;
  inventory.configureActor('npc',{maxSlots:0});
  assert.equal(run(1,'left','take',scroll).reason,'INVENTORY_FULL');
  assert.deepEqual(a.inspect(host.id,'left').items,[token]);
  assert.equal(inventory.getRevision(),1);
  assert.equal(sockets.getActiveCount(),0);
  inventory.configureActor('npc',{maxSlots:1});
  assert.equal(run(1,'left','take',scroll).revision,2);
  server.actor=hero;
  assert.equal(a.execute(late).reason,'stale');
  assert.equal(run(2,'left','take',scroll).reason,'INSUFFICIENT_ITEMS');
  assert.deepEqual(a.inspect(host.id,'left').items,[]);
  assert.deepEqual(inventory.getInventory('npc'),[token]);
  assert.equal(inventory.hasItem('hero','scroll'),false);
  assert.equal(inventory.getRevision(),2);
  assert.equal(sockets.getActiveCount(),0);
});

test('nested calls from policy, domain, catalog and inventory publication cannot enter another command',()=>{
  const nested=[];
  const reenter=()=>nested.push(run(99,'chair','sit'));
  const {run,inventory,sockets,authority:a}=setup({
    allow:()=>{ reenter(); return true; },
    lookupItem:id=>{ reenter(); return catalog.get(id); },
    handlers:{text:()=>{ reenter(); return ok(); }},
    eventBus:{publish:reenter},
  });
  assert.equal(run(1,'left','place',scroll).ok,true);
  assert.equal(run(2,'text','read').ok,true);
  assert.equal(nested.length,5);
  assert.ok(nested.every(r=>r.ok===false));
  assert.equal(inventory.getRevision(),1);
  assert.equal(sockets.getActiveCount(),0);
  assert.equal(a.serialize().receipts[0].cmd.sequence,2);
});

test('synchronous domain handlers see the host frame, replays omit events, projections exclude models',()=>{
  const calls=[];
  const station={handle(cmd,ctx) {
    calls.push([cmd,ctx]);
    return {ok:true,events:[{type:'invalid',payload:ctx.host.root}],value:ctx.inventory};
  }};
  const {run,cmd,server,host,authority:a,lease}=setup({handlers:{station}});
  assert.equal(run(1,'station','begin').ok,true);
  const session=lease.current('hero');
  server.tick++;
  const craft=cmd(2,'station','craft',{quantity:1,recipeId:'bread'});
  const result=a.execute(craft);
  assert.equal(result.ok,true);
  assert.equal(result.value,undefined);
  assert.equal(result.events,undefined);
  assert.equal(a.execute(craft).replay,true);
  assert.equal(a.execute({...craft,args:{recipeId:'bread',quantity:2}}).reason,'sequence_conflict');
  assert.equal(calls.length,2);
  assert.equal(calls[1][1].tick,18);
  assert.equal(calls[1][1].host,host);
  assert.equal(calls[1][1].session,session);
  assert.equal(calls[1][0].args.recipeId,'bread');
  assert.equal(run(3,'station','leave').ok,true);
  assert.equal(lease.current('hero'),null);
});

test('using a shared supply socket preserves the station role and the original leave target',()=>{
  const {run,authority:a,lease,host,sockets}=setup({handlers:{station:ok,counter:ok}});
  assert.equal(run(1,'station','begin').ok,true);
  const reservation=lease.current('hero').reservationId;
  assert.equal(run(2,'left','place',scroll).ok,true);
  assert.equal(lease.current('hero').reservationId,reservation);
  assert.equal(run(3,'right','take',scroll).ok,false);
  assert.equal(run(3,'counter','trade',{offerId:'buy'}).ok,false);
  assert.equal(run(3,'counter','leave').ok,false);
  const rows=a.offers('hero',host.id);
  assert.deepEqual(rows.find(r=>r.kind==='station').verbs,portVerbs.station);
  assert.equal(rows.some(r=>r.kind==='counter'),false);
  assert.equal(run(3,'station','leave').ok,true);
  assert.equal(sockets.getActiveCount(),0);
  assert.deepEqual(a.inspect(host.id,'left').items,[token]);
});

test('external cancellation invalidates an old role without releasing a later reservation',()=>{
  const releases=[];
  const seat={handle:ok,release:(...args)=>releases.push(args)};
  const {run,sockets,authority:a,lease}=setup({handlers:{seat}});
  assert.equal(run(1,'chair','sit').ok,true);
  sockets.cancelAllSync('COMBAT_INTERRUPTED');
  assert.equal(lease.current('hero'),null);
  assert.equal(run(2,'chair','leave').ok,false);
  assert.equal(run(2,'other','sit').ok,true);
  assert.equal(releases.length,1);
  assert.equal(sockets.getActiveCount(),1);
  assert.equal(a.release('hero','disconnect'),true);
  assert.equal(a.release('hero','disconnect'),false);
  assert.equal(releases.length,2);
});

test('reload after inventory preserves mixed receipts per actor, never poses, callbacks, events or private items',()=>{
  const old=setup();
  const put=old.cmd(1,'left','place',scroll);
  assert.equal(old.authority.execute(put).ok,true);
  const sit=old.cmd(2,'chair','sit');
  assert.equal(old.authority.execute(sit).ok,true);
  old.server.actor=old.npc;
  const take=old.cmd(1,'left','take',scroll);
  assert.equal(old.authority.execute(take).ok,true);
  const snapshot=JSON.parse(JSON.stringify({inv:old.inventory.serialize(),state:old.authority.serialize()}));
  assert.doesNotMatch(JSON.stringify(snapshot.state),/metadata|root|session|socketId|events|owner|items/);
  assert.equal(snapshot.state.receipts.length,2);
  old.authority.dispose();
  const {inventory,authority:a,server,npc,host,run,sockets}=setup({bind:false});
  assert.throws(()=>a.restore(snapshot.state));
  inventory.restore(snapshot.inv);
  a.restore(snapshot.state);
  a.bind(host);
  assert.throws(()=>a.restore(snapshot.state));
  assert.equal(a.execute(sit).replay,true);
  assert.equal(a.execute(put).reason,'sequence_conflict');
  assert.equal(run(3,'chair','leave').reason,'not_occupied');
  assert.equal(sockets.getActiveCount(),0);
  server.actor=npc;
  assert.equal(a.execute(take).replay,true);
  assert.deepEqual(inventory.getInventory('npc'),[token]);
  assert.equal(run(2,'right','place',scroll).revision,3);
  assert.deepEqual(a.inspect(host.id,'right').items,[token]);
});

test('invalid or duplicate saved receipts are rejected atomically without changing current progress',()=>{
  const {authority:a,off,run}=setup();
  assert.equal(run(1,'left','place',scroll).ok,true);
  off();
  const original=a.serialize();
  for (const corrupt of [
    s=>s.version++,s=>s.revision++,s=>s.receipts.push(s.receipts[0]),
    s=>s.receipts[0].revision--,s=>s.receipts[0].cmd.sequence=0,
    s=>s.receipts[0].cmd.actorId='port/fake',s=>s.receipts[0].cmd.args.owner='hero',
    s=>s.receipts[0].cmd.verb='withdraw',s=>s.receipts[0].kind='unknown',
    s=>s.transfer.receipts.length=0,s=>s.transfer.receipts[0][1].sequence++,
    s=>s.transfer.receipts[0][1].result.commandId='wrong',s=>s.transfer.revision++,
  ]) {
    const copy=structuredClone(original);
    corrupt(copy);
    assert.throws(()=>a.restore(copy));
    assert.deepEqual(a.serialize(),original);
  }
});

test('a reused transfer id separated by a read has the same outcome before and after restore',()=>{
  const {authority:a,cmd,run,off,host,inventory}=setup();
  assert.equal(run(1,'left','place',scroll).ok,true);
  assert.equal(run(2,'text','read').ok,true);
  const retry=cmd(3,'left','take',scroll,{commandId:'c1'});
  const save=a.serialize();
  const before=a.execute(retry);
  assert.equal(before.reason,'command_conflict');
  off();
  a.restore(save);
  a.bind(host);
  assert.deepEqual(a.execute(retry),before);
  assert.equal(inventory.getRevision(),1);
});

test('private snapshots or invalid notifications never escape or make a committed action repeat',()=>{
  let calls=0;
  const {run,cmd,authority:a}=setup({handlers:{text:(_,ctx)=>{
    calls++;
    const payload=[ctx.inspect(ctx.host.id,'upper'),ctx.inventory.serialize(),{build:ok}][calls-1];
    return {ok:true,events:[{type:'debug',payload}]};
  }}});
  for (const n of [1,2,3]) {
    const read=cmd(n,'text','read');
    assert.deepEqual(a.execute(read),{ok:true,commandId:'c'+n,sequence:n,revision:0,replay:false});
    assert.equal(run(n,'text','read').replay,true);
  }
  assert.equal(calls,3);
});

test('one failed domain teardown cannot strand other occupants during host unload',()=>{
  const seat={handle:ok,release(){ throw Error('detached'); }};
  const {run,server,npc,sockets,off}=setup({handlers:{seat,station:ok}});
  assert.equal(run(1,'chair','sit').ok,true);
  server.actor=npc;
  assert.equal(run(1,'station','begin').ok,true);
  assert.equal(sockets.getActiveCount(),2);
  off();
  assert.equal(sockets.getActiveCount(),0);
});
