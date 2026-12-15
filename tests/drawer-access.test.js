import test from 'node:test';
import assert from 'node:assert/strict';
import { Group } from 'three';
import { furnitureEntry } from '../src/core/asset_runtime/NextGenExemplarBuilders.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { ArticulatedFurnitureController } from '../src/world/interior/ArticulatedFurnitureController.js';
import { readAtomicSpec } from '../src/world/interaction/AtomicSpec.js';
import { drawerPort, hostSpec, itemSpec } from '../src/world/interaction/AtomicTemplates.js';
import { AtomicTransfer } from '../src/world/interaction/AtomicTransfer.js';
import { DrawerAccess } from '../src/world/interaction/DrawerAccess.js';
import { migrateLegacyStock } from '../src/world/interaction/LegacyStockMigration.js';

const herb = readAtomicSpec({atomicSpec:itemSpec(['herb'])}).item;
const cloth = readAtomicSpec({atomicSpec:itemSpec(['cloth'])}).item;
const lookupItem = id => id==='scarf' ? cloth : id==='missing' ? null : herb;
const sage = {itemId:'sage',quantity:3};
const unique = {itemId:'scarf',quantity:1,instanceId:'scarf_17',durability:32,
  metadata:{dye:'indigo',origin:{plot:5}}};
const json = value => JSON.parse(JSON.stringify(value));

function cabinet(n) {
  const parts = Array.from({length:n},(_,i)=>({
    node:'slide_'+String(i).padStart(2,'0'),type:'slide',axis:[0,0,1],distance:.3,
  }));
  const socket = furnitureEntry().furnishingMeta.interactionSockets[0];
  return {
    id:'cabinet',
    atomicSpec:hostSpec(...parts.map(({node},i)=>drawerPort('bin_'+node.slice(-2),
      node,node,[0,0,0],1,i===0 ? ['herb','cloth'] : ['herb']))),
    furnishingMeta:{
      storageProfile:{kind:'cabinet',slots:n,lockable:true},articulations:parts,
      interactionSockets:parts.map(({node})=>({...socket,id:node,part:node})),
    },
    buildVisual() {
      const object3D = new Group();
      for (const {node} of parts) object3D.add(Object.assign(new Group(),{name:node}));
      return {object3D};
    },
  };
}

function setup(t,{entry=furnitureEntry(),hostId='hall/cabinet',saved,clearSweep=()=>true,
  inventory=new InventoryService(),containerFor,onSound}={}) {
  const articulated = new ArticulatedFurnitureController({onSound});
  const host = {id:hostId,entry,root:entry.buildVisual().object3D};
  const {ports} = readAtomicSpec(entry);
  const access = new DrawerAccess({articulated,clearSweep,
    containerFor:containerFor ?? (id=>articulated.containers.get(id))});
  const actor = {id:'player'};
  const transfer = new AtomicTransfer({inventory,lookupItem,
    authorize:(cmd,port)=>access.allows(cmd,context(port.id))});
  if (saved) {
    inventory.restore(saved.inventory);
    transfer.restore(saved.transfer);
    articulated.restore(saved.furniture);
  } else {
    inventory.ensureActor(actor.id,[sage]);
    const profile = entry.furnishingMeta.storageProfile;
    articulated.containers.set(hostId,{containerId:hostId,capacitySlots:profile.slots,profile,
      items:[],processedCommands:new Map(),lidState:'closed',locked:false});
  }
  articulated.bind(hostId,host.root,entry.furnishingMeta,hostId);
  const unbind = transfer.bind(hostId,entry);
  t.after(()=>{
    unbind();
    articulated.unbind(hostId);
    host.root.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
  });
  const inspect = transfer.inspect.bind(transfer);
  const context = portId => ({tick:1,simMs:10,actor,host,port:ports.find(p=>p.id===portId),
    session:null,inventory,inspect});
  let sequence = saved?.sequence ?? 0;
  const cmd = (verb,portId='upper',extra={}) => ({actorId:actor.id,hostId,portId,verb,
    commandId:'action_'+(++sequence),sequence,expectedRevision:inventory.getRevision(),...extra});
  const handle = (verb,portId='upper',extra) => access.handle(cmd(verb,portId,extra),context(portId));
  const move = (verb,portId='upper',item=sage) => transfer.execute(cmd(verb,portId,item));
  const snapshot = () => json({sequence,inventory:inventory.serialize(),transfer:transfer.serialize(),
    furniture:articulated.serialize()});
  const container = articulated.containers.get(hostId);
  const migration = (items,overrides={}) => ({inventory,hostId,ports,inspect,lookupItem,
    legacy:{...snapshot().furniture.containers[0],items},resolveItem:row=>row.itemId,...overrides});
  return {host,hostId,ports,access,cmd,context,handle,move,articulated,inventory,container,
    inspect,read:portId=>inspect(hostId,portId),snapshot,migration};
}

test('only the selected drawer becomes accessible after actual travel, and closing revokes it immediately',t=>{
  const f = setup(t);
  const upper = f.host.root.getObjectByName('upper');
  const lower = f.host.root.getObjectByName('lower');
  assert.equal(f.move('deposit').reason,'denied');
  assert.deepEqual(f.handle('open'),{ok:true,value:{hostId:f.hostId,portId:'upper',open:true}});
  f.articulated.update(.05);
  assert.ok(upper.position.z>0 && upper.position.z<.3);
  assert.equal(f.move('deposit').reason,'denied');
  f.articulated.update(.5);
  assert.ok(upper.position.z>.35);
  assert.equal(lower.position.z,0);
  assert.equal(f.move('deposit','lower').reason,'denied');
  assert.equal(f.access.allows(f.cmd('deposit','upper',{args:sage}),f.context('upper')),true);
  assert.ok(f.move('deposit').ok);
  assert.equal(f.inventory.getItemCount('player','sage'),0);
  assert.deepEqual(f.read('upper').items,[{id:'sage',quantity:3}]);
  assert.deepEqual(f.read('lower').items,[]);
  assert.equal(f.handle('open','lower').reason,'interference');
  assert.equal(f.handle('close','lower').reason,'interference');
  assert.ok(f.handle('close').ok);
  assert.equal(f.move('withdraw').reason,'denied');
  assert.equal(f.inventory.getRevision(),1);
  assert.deepEqual(f.container.items,[]);
});

test('JSON restore halfway through closing resumes the original target and preserves mutual exclusion',t=>{
  const f = setup(t);
  f.handle('open');
  f.articulated.update(1);
  assert.ok(f.move('deposit').ok);
  f.handle('close');
  f.articulated.update(Math.log(2)/12);
  const g = setup(t,{saved:f.snapshot()});
  const upper = g.host.root.getObjectByName('upper');
  assert.ok(Math.abs(upper.position.z-.18)<1e-6);
  assert.equal(g.handle('open','lower').reason,'interference');
  assert.equal(g.move('withdraw').reason,'denied');
  g.articulated.update(1);
  assert.equal(upper.position.z,0);
  assert.ok(g.handle('open','lower').ok);
  g.articulated.update(1);
  assert.equal(g.move('withdraw').reason,'denied');
  g.handle('close','lower');
  g.articulated.update(1);
  g.handle('open');
  g.articulated.update(1);
  assert.ok(g.move('withdraw').ok);
  assert.equal(g.inventory.getItemCount('player','sage'),3);
  assert.deepEqual(g.container.items,[]);
});

test('live locks, blocked travel in both directions and blocked reach leave stock and poses intact',t=>{
  let clear = false;
  const f = setup(t,{clearSweep:()=>clear,entry:furnitureEntry(true)});
  assert.ok(f.articulated.setLocked(f.hostId,true));
  assert.equal(f.handle('open','lid').reason,'locked');
  assert.equal(f.move('deposit','lid').reason,'denied');
  assert.ok(f.articulated.setLocked(f.hostId,false));
  assert.equal(f.handle('open','lid').reason,'obstructed');
  assert.equal(f.articulated.moving.size,0);
  clear = true;
  assert.ok(f.handle('open','lid').ok);
  f.articulated.update(1);
  assert.equal(f.articulated.setLocked(f.hostId,true),false);
  clear = false;
  const before = f.snapshot();
  assert.equal(f.handle('close','lid').reason,'obstructed');
  assert.equal(f.move('deposit','lid').reason,'denied');
  assert.deepEqual(f.snapshot(),{...before,sequence:before.sequence+2});
  clear = true;
  assert.ok(f.handle('close','lid').ok);
});

test('rejects stale, cross-host, forged and unsupported commands without dispatching inventory verbs',t=>{
  const f = setup(t);
  const before = f.snapshot();
  for (const extra of [{hostId:'other'},{portId:'lower'},{expectedRevision:9},{args:{node:'lower'}},
    {owner:'elsewhere'},{args:{locked:false}},{args:[]},{args:{quantity:1}}])
    assert.equal(f.handle('open','upper',extra).ok,false);
  assert.equal(f.handle('deposit','upper',{args:sage}).ok,false);
  assert.equal(f.handle('unlock').ok,false);
  const ctx = f.context('upper');
  assert.equal(f.access.handle(f.cmd('open'),{...ctx,port:{...ctx.port,node:'lower'}}).ok,false);
  assert.deepEqual(f.snapshot().furniture,before.furniture);
  assert.deepEqual(f.snapshot().inventory,before.inventory);
  f.articulated.unbind(f.hostId);
  assert.equal(f.handle('open').reason,'unbound');
  const other = setup(t,{containerFor:()=>({containerId:'elsewhere',locked:false})});
  assert.equal(other.handle('open').reason,'wrong_container');
});

test('sweep and sound callbacks cannot reenter, async or failed clearance cannot move a part',t=>{
  let mode = 'async';
  const nested = [];
  const f = setup(t,{clearSweep:()=>{
    if (mode==='async') return Promise.resolve(true);
    if (mode==='throw') throw Error('unavailable');
    nested.push(f.handle('open','lower'));
    return true;
  },onSound:()=>nested.push(f.handle('close'))});
  assert.equal(f.handle('open').ok,false);
  mode = 'throw';
  assert.equal(f.handle('open').ok,false);
  assert.equal(f.articulated.moving.size,0);
  mode = 'ready';
  assert.ok(f.handle('open').ok);
  assert.deepEqual(nested,[{ok:false,reason:'busy'},{ok:false,reason:'busy'}]);
});

test('a lock acquired during clearance and a failing sound hook cannot leave partial movement',t=>{
  const locked = setup(t,{clearSweep:()=>locked.articulated.setLocked(locked.hostId,true)});
  assert.equal(locked.handle('open').reason,'stale');
  assert.equal(locked.articulated.moving.size,0);
  const f = setup(t,{entry:doubleDoor(true),containerFor:containerId=>({
    containerId,doorToStorage:{bin_00:'shared',bin_01:'shared'},
  }),onSound:(_id,node)=>{if (node==='slide_01') throw Error('sound failed');}});
  const before = f.snapshot().furniture;
  assert.equal(f.handle('open','shared').reason,'rejected');
  f.articulated.update(1);
  assert.equal(f.articulated.moving.size,0);
  assert.deepEqual(f.snapshot().furniture,before);
});

function doubleDoor(group=false) {
  const entry = cabinet(2);
  const [left,right] = entry.atomicSpec.ports;
  const door = p => ({id:p.id,kind:'door',at:p.at,socket:p.socket,node:p.node});
  const storage = {...left,slots:2};
  if (group) {
    delete storage.node;
    storage.id = 'shared';
    storage.socket = 'front';
    const sockets = entry.furnishingMeta.interactionSockets;
    sockets.push({...sockets[0],part:undefined,id:'front'});
  }
  entry.atomicSpec = hostSpec(storage,...(group ? [door(left)] : []),door(right));
  entry.furnishingMeta.articulations = entry.furnishingMeta.articulations.map(({node},i)=>({
    node,type:'hinge',axis:[0,1,0],angle:i ? 1.5 : -1.5,
  }));
  return entry;
}

test('an explicitly mapped second door exposes one shared inventory and has no stock account',t=>{
  const doorToStorage = {};
  const f = setup(t,{entry:doubleDoor(),containerFor:containerId=>({containerId,doorToStorage})});
  assert.equal(f.handle('open','bin_01').reason,'unmapped');
  doorToStorage.bin_01 = 'absent';
  assert.equal(f.handle('open','bin_01').reason,'unmapped');
  doorToStorage.bin_01 = 'bin_00';
  assert.ok(f.handle('open','bin_01').ok);
  assert.equal(f.move('deposit','bin_00').ok,false);
  f.articulated.update(1);
  assert.equal(f.host.root.getObjectByName('slide_00').rotation.y,0);
  assert.ok(f.move('deposit','bin_00').ok);
  assert.equal(f.inventory.hasActor(f.read('bin_01').owner),false);
  assert.equal(f.move('withdraw','bin_01').ok,false);
  assert.ok(f.handle('close','bin_01').ok);
  f.articulated.update(1);
  assert.ok(f.handle('open','bin_00').ok);
  f.articulated.update(1);
  assert.ok(f.move('withdraw','bin_00').ok);
  assert.equal(f.inventory.getItemCount('player','sage'),3);
});

test('a group opening checks both leaves before moving either, and never includes an unrelated part',t=>{
  const doorToStorage = {bin_00:'shared',bin_01:'shared'};
  const checked = [];
  let blocked = true;
  const f = setup(t,{entry:doubleDoor(true),containerFor:containerId=>({containerId,doorToStorage}),
    clearSweep:(_cmd,_ctx,node)=>{checked.push(node);return !(blocked && node==='slide_01');}});
  assert.equal(f.handle('open','shared').reason,'obstructed');
  assert.deepEqual(checked,['slide_00','slide_01']);
  assert.equal(f.articulated.moving.size,0);
  blocked = false;
  delete doorToStorage.bin_01;
  assert.equal(f.handle('open','shared').reason,'unmapped');
  doorToStorage.bin_01 = 'shared';
  assert.ok(f.handle('open','shared').ok);
  f.articulated.update(1);
  assert.ok(f.move('deposit','shared').ok);
  assert.ok(f.handle('close','shared').ok);
  assert.equal(f.move('withdraw','shared').reason,'denied');
});

test('20 one-slot drawers keep 20 slots and receive stock in stable ID order even with reversed ports',t=>{
  const f = setup(t,{entry:cabinet(20)});
  const items = f.ports.map((p,i)=>({itemId:'herb_'+i,quantity:i+1}));
  const args = f.migration(items,{ports:[...f.ports].reverse()});
  const old = structuredClone(args.legacy);
  const result = migrateLegacyStock(args);
  assert.ok(result.ok,result.reason);
  assert.deepEqual(result.value.legacy,{...old,items:[]});
  assert.deepEqual(args.legacy,old);
  let slots = 0;
  for (const [i,p] of f.ports.entries()) {
    const {owner,items:stock} = f.read(p.id);
    slots += f.inventory.getCapacity(owner).maxSlots;
    assert.deepEqual(stock,[{id:items[i].itemId,quantity:i+1}]);
  }
  assert.equal(slots,20);
  assert.ok(f.handle('open','bin_19').ok);
  f.articulated.update(1);
  assert.equal(f.handle('open','bin_00').reason,'interference');
  assert.ok(f.move('withdraw','bin_19',items[19]).ok);
  assert.equal(f.inventory.getItemCount('player','herb_19'),20);
  assert.deepEqual(f.read('bin_19').items,[]);
  assert.deepEqual(f.read('bin_00').items,[{id:'herb_0',quantity:1}]);
  const before = f.snapshot();
  assert.equal(migrateLegacyStock(args).reason,'already_migrated');
  assert.deepEqual(f.snapshot(),before);
});

test('migrate one locked cabinet in a controller save, retaining other stock, poses and unique attributes',t=>{
  const f = setup(t,{entry:cabinet(2)});
  f.articulated.setLocked(f.hostId,true);
  const legacy = f.snapshot().furniture;
  legacy.containers[0].items = [sage,unique];
  legacy.containers.push({...legacy.containers[0],containerId:'annex',items:[sage]});
  const original = structuredClone(legacy);
  const result = migrateLegacyStock(f.migration([],{legacy,resolveItem:row=>({...row,id:row.itemId})}));
  assert.ok(result.ok,result.reason);
  assert.deepEqual(legacy,original);
  const {legacy:next,receipt} = result.value;
  original.containers[0].items = [];
  assert.deepEqual(next,original);
  assert.equal(receipt.hostId,f.hostId);
  assert.equal(receipt.revision,f.inventory.getRevision());
  const saved = json({...f.snapshot(),furniture:next,receipt});
  const g = setup(t,{saved,entry:cabinet(2)});
  const {itemId,...attrs} = unique;
  assert.deepEqual(g.read('bin_00').items,[{id:itemId,...attrs}]);
  assert.deepEqual(g.read('bin_01').items,[{id:'sage',quantity:3}]);
  assert.equal(g.handle('open','bin_00').reason,'locked');
  g.articulated.setLocked(g.hostId,false);
  g.handle('open','bin_00');
  g.articulated.update(1);
  assert.ok(g.move('withdraw','bin_00',{itemId,instanceId:unique.instanceId,quantity:1}).ok);
  assert.deepEqual(g.inventory.getEntryByInstanceId('player',unique.instanceId),{id:itemId,...attrs});
  const before = g.snapshot();
  assert.equal(migrateLegacyStock(g.migration([],{legacy,receipt:saved.receipt})).reason,'already_migrated');
  assert.deepEqual(g.snapshot(),before);
});

test('empty and explicitly remapped old stock have no implicit grants, and the resolver receives a copy',t=>{
  const f = setup(t);
  const empty = migrateLegacyStock(f.migration([]));
  assert.ok(empty.ok);
  assert.equal(f.inventory.getRevision(),0);
  assert.equal(migrateLegacyStock(f.migration([sage],{receipt:empty.value.receipt})).ok,false);
  const g = setup(t);
  const args = g.migration([{itemId:'old_id',quantity:1,titleZh:'旧存货'}],{
    resolveItem:row=>{row.quantity++;return 'sage';},
  });
  assert.ok(migrateLegacyStock(args).ok);
  assert.equal(args.legacy.items[0].quantity,1);
  assert.deepEqual(g.read('lower').items,[{id:'sage',quantity:1}]);
});

function rejects(args,reason) {
  const before = args.inventory.createSavepoint();
  const copy = structuredClone(args.legacy);
  const result = migrateLegacyStock(args);
  assert.deepEqual(result,{ok:false,reason});
  assert.deepEqual(args.inventory.createSavepoint(),before);
  assert.deepEqual(args.legacy,copy);
}

test('unknown, unresolved, conflicting and incompatible stock cannot partially migrate',t=>{
  const f = setup(t);
  rejects(f.migration([sage,{...sage,itemId:'missing'}]),'unknown_item');
  rejects(f.migration([sage,unique]),'tag');
  rejects(f.migration([sage],{resolveItem:()=>null}),'unresolved_item');
  rejects(f.migration([sage],{resolveItem:async row=>row}),'unresolved_item');
  rejects(f.migration([sage],{resolveItem:()=>({...sage,quantity:100})}),'unresolved_item');
  rejects(f.migration([unique],{resolveItem:()=>({...unique,instanceId:'copy'})}),'unresolved_item');
  rejects(f.migration([sage],{lookupItem:()=>{throw Error('catalog offline');}}),'invalid_migration');
  for (const patch of [{quantity:0},{quantity:1.1},{quantity:NaN},{quantity:2**53},
    {owner:'someone'},{containerId:'other'},{hostId:'other'},{id:'mint'},
    {instanceId:'stack_of_uniques'},{durability:-1}])
    rejects(f.migration([{...sage,...patch}]),'unresolved_item');
});

test('source and destination cabinet, declared capacity and owner must agree before any write',t=>{
  const f = setup(t);
  const args = f.migration([sage]);
  for (const patch of [{containerId:'other'},{hostId:'other'},{containerId:undefined},
    {containerId:'other::'+f.hostId},{capacitySlots:1},{capacitySlots:3},{items:[sage,sage,sage]}])
    rejects({...args,legacy:{...args.legacy,...patch}},'invalid_source');
  rejects({...args,legacy:{version:1,containers:[args.legacy,args.legacy],poses:[]}},'invalid_source');
  const [first,second] = f.ports;
  for (const ports of [[first],[first,first],[first,{...second,slots:20}],
    [first,{...second,accepts:['cloth']}],[first,{...second,kind:'fuel'}]])
    rejects({...args,ports},'invalid_destination');
  const other = setup(t,{inventory:f.inventory,hostId:'annex'});
  for (const inspect of [()=>null,(_host,p)=>other.read(p),()=>f.read('upper'),
    (_host,p)=>({...f.read(p),owner:'player'}),(_host,p)=>({...f.read(p),items:[sage]})])
    rejects({...args,inspect},'invalid_destination');
  f.inventory.configureActor(f.read('upper').owner,{maxSlots:20});
  rejects(args,'invalid_destination');
});

test('overflow splits old stacks deterministically and skips full or overweight drawers',t=>{
  const f = setup(t,{inventory:new InventoryService({defaultMaxStackSize:4})});
  assert.ok(migrateLegacyStock(f.migration([{...sage,quantity:7}])).ok);
  assert.deepEqual(f.read('lower').items,[{id:'sage',quantity:4}]);
  assert.deepEqual(f.read('upper').items,[{id:'sage',quantity:3}]);
  const g = setup(t);
  g.inventory.configureActor(g.read('lower').owner,{maxWeightKg:0});
  const heavy = {...sage,metadata:{weightKg:1},quality:'fine'};
  assert.ok(migrateLegacyStock(g.migration([heavy])).ok);
  assert.deepEqual(g.read('lower').items,[]);
  assert.deepEqual(g.read('upper').items,[{id:'sage',quantity:3,metadata:{weightKg:1,quality:'fine'}}]);
});

test('a stack that fits a later drawer stays whole so the lighter item still fits the first',t=>{
  const f = setup(t);
  f.inventory.configureActor(f.read('lower').owner,{maxWeightKg:1});
  const stack = {...sage,metadata:{weightKg:1}};
  const small = {itemId:'mint',quantity:1,metadata:{weightKg:.5}};
  assert.ok(migrateLegacyStock(f.migration([stack,small])).ok);
  assert.equal(f.inventory.getItemCount(f.read('lower').owner,'mint'),1);
  assert.equal(f.inventory.getItemCount(f.read('upper').owner,'sage'),3);
});

test('a late capacity failure rolls back revision, generated IDs, receipts and stock without bus events',t=>{
  const events = [];
  const inventory = new InventoryService({eventBus:{publish:event=>events.push(event)}});
  const f = setup(t,{inventory});
  inventory.configureActor(f.read('upper').owner,{maxWeightKg:0});
  const first = {itemId:'mint',quantity:1,durability:50};
  const second = {...sage,metadata:{weightKg:1}};
  const args = f.migration([first,second]);
  rejects(args,'capacity');
  assert.deepEqual(events,[]);
  inventory.configureActor(f.read('upper').owner,{maxWeightKg:4});
  assert.ok(migrateLegacyStock(args).ok);
  assert.equal(f.read('lower').items[0].instanceId,'inst_mint_1');
  assert.deepEqual(events,[]);
});

test('one instance cannot be duplicated across drawers or recovered from another owner',t=>{
  const f = setup(t);
  const item = {...unique,itemId:'mint'};
  rejects(f.migration([item,item]),'duplicate_instance');
  const legacy = f.snapshot().furniture;
  legacy.containers[0].items = [item];
  legacy.containers.push({...legacy.containers[0],containerId:'other'});
  rejects(f.migration([],{legacy}),'duplicate_instance');
  f.inventory.ensureActor('visitor',[item]);
  rejects(f.migration([sage,item]),'duplicate_instance');
  assert.equal(f.inventory.getEntryByInstanceId('visitor',item.instanceId).durability,32);
});

test('a generated ID collision with a different owner cancels every preceding addition',t=>{
  const f = setup(t);
  f.inventory.ensureActor('visitor',[{id:'mint',instanceId:'inst_mint_1',quantity:1}]);
  rejects(f.migration([sage,{itemId:'mint',quantity:1,durability:5}]),'duplicate_instance');
});

test('an exception after an actual write restores the savepoint, then a retry succeeds exactly once',t=>{
  const f = setup(t);
  const add = f.inventory.addItems.bind(f.inventory);
  let writes = 0;
  f.inventory.addItems = (...args)=>{
    const result = add(...args);
    if (result.ok && ++writes===2) throw Error('interrupted');
    return result;
  };
  const args = f.migration([sage,{itemId:'mint',quantity:1}]);
  rejects(args,'invalid_migration');
  assert.equal(writes,2);
  assert.ok(migrateLegacyStock(args).ok);
  rejects(args,'already_migrated');
});

test('recursive migration of the same inventory is denied even during resolution',t=>{
  const f = setup(t);
  const nested = [];
  const args = f.migration([sage],{resolveItem:row=>{
    nested.push(migrateLegacyStock(f.migration([sage])));
    return row;
  }});
  assert.ok(migrateLegacyStock(args).ok);
  assert.deepEqual(nested,[{ok:false,reason:'busy'}]);
  assert.equal(f.inventory.getRevision(),1);
});
