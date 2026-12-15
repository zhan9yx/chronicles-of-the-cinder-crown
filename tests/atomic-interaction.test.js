import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4,Vector3 } from 'three';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { furnitureEntry } from '../src/core/asset_runtime/NextGenExemplarBuilders.js';
import { ArticulatedFurnitureController } from '../src/world/interior/ArticulatedFurnitureController.js';
import { fitItem, readAtomicSpec, portVerbs } from '../src/world/interaction/AtomicSpec.js';
import { AtomicTransfer } from '../src/world/interaction/AtomicTransfer.js';
import { rackExample, itemSpec, hostSpec } from '../src/world/interaction/AtomicTemplates.js';
import { auditCatalog, probeEntry } from '../scripts/engineering/lib/atomic-audit.mjs';

const {rack,prop}=rackExample();
const item=readAtomicSpec(prop).item;
const token={id:'gear',instanceId:'unique',quantity:1,durability:42,metadata:{dye:'indigo'}};
const herbs={id:'sage',quantity:3};
const command={actorId:'player',commandId:'first',sequence:1,expectedRevision:0,hostId:'hall/1',
  portId:'left',verb:'place',itemId:'gear',instanceId:'unique',quantity:1};
function setup(authorize=()=>true) {
  const inventory=new InventoryService();
  inventory.ensureActor('player',[token,herbs]);
  inventory.ensureActor('npc',[],{maxSlots:0});
  const lookupItem=id=>id==='gear'?item:id==='sage'?itemSpec(['herb']).item:null;
  const transfers=new AtomicTransfer({inventory,lookupItem,authorize});
  return {inventory,transfers};
}

test('strict v1, legacy opt-out, unique actor references, movable nodes and capacities',()=>{
  assert.equal(readAtomicSpec({}),null);
  assert.ok(Object.isFrozen(readAtomicSpec(rack).ports[0].at));
  for (const edit of [
    (p,s)=>s.ports.push(p), p=>p.socket='missing',p=>p.node='missing',p=>p.kind='free_loot',
    p=>p.clearanceM[2]=0,p=>p.at[0]=Infinity,p=>p.rotation=[0,0,0,0],
    p=>p.accepts=[],p=>p.stock=[token],(p,s)=>s.item=item,
  ]) {
    const copy=structuredClone(rack);
    edit(copy.atomicSpec.ports[0],copy.atomicSpec);
    assert.throws(()=>readAtomicSpec(copy));
  }
  const cabinet=furnitureEntry();
  cabinet.furnishingMeta.storageProfile.slots++;
  assert.throws(()=>readAtomicSpec(cabinet),/capacity/);
  assert.equal(readAtomicSpec(furnitureEntry(true)).ports[0].slots,8);
  const bad=structuredClone(prop);
  bad.atomicSpec.item.mounts.push(bad.atomicSpec.item.mounts[0]);
  assert.throws(()=>readAtomicSpec(bad));
  assert.throws(()=>readAtomicSpec({atomicSpec:hostSpec()}));
  assert.equal(Object.keys(portVerbs).length,20);
});

test('inverse mount composes under moving parents, with independent tag, pose and fit rejection',()=>{
  const [port]=readAtomicSpec(rack).ports;
  const turn=[0,Math.SQRT1_2,0,Math.SQRT1_2];
  const rotated={...item,mounts:[{...item.mounts[0],rotation:turn}]};
  const {localMatrix}=fitItem(port,rotated);
  const grip=new Vector3(0,.64,0).applyMatrix4(new Matrix4().fromArray(localMatrix));
  assert.ok(grip.distanceTo(new Vector3(...port.at))<1e-8);
  const v=new Vector3(1,0,0).transformDirection(new Matrix4().fromArray(localMatrix));
  assert.ok(v.distanceTo(new Vector3(0,0,1))<1e-8);
  assert.equal(fitItem({...port,clearanceM:[.1,2,.2]},item).reason,'clearance');
  assert.equal(fitItem(port,{...item,mounts:[]}).reason,'mount');
  assert.equal(fitItem(port,{...item,tags:['herb']}).reason,'tag');
});

test('a unique item changes owners once, survives unload/save, contention and full-target rollback',()=>{
  const {inventory,transfers:t}=setup();
  const off=t.bind(command.hostId,rack);
  assert.throws(()=>t.bind(command.hostId,rack));
  assert.equal(t.execute({...command,instanceId:undefined}).reason,'invalid_command');
  const {instanceId,...generic}=command;
  assert.equal(t.execute(generic).reason,'instance_required');
  assert.equal(t.execute(command).revision,1);
  assert.equal(t.execute(command).replay,true);
  assert.equal(t.execute({...command,portId:'right'}).reason,'sequence_conflict');
  assert.equal(inventory.hasItem('player','gear'),false);
  const read=()=>t.inspect(command.hostId,'left');
  assert.deepEqual(read().items,[token]);
  assert.ok(read().localMatrix);
  const take={...command,verb:'take',commandId:'next',sequence:2};
  assert.equal(t.execute(take).reason,'stale');
  assert.equal(t.execute({...take,expectedRevision:1,actorId:'npc'}).ok,false);
  assert.equal(inventory.getRevision(),1);
  off();
  assert.equal(read(),null);
  t.bind(command.hostId,rack);
  off();
  assert.equal(read().items.length,1);
  const save=JSON.parse(JSON.stringify({inv:inventory.serialize(),ports:t.serialize()}));
  const next=setup();
  assert.throws(()=>next.transfers.restore(save.ports));
  next.inventory.restore(save.inv);
  next.transfers.restore(save.ports);
  next.transfers.bind(command.hostId,rack);
  assert.equal(next.transfers.execute(command).replay,true);
  assert.equal(next.transfers.execute({...take,expectedRevision:1}).revision,2);
  assert.deepEqual(next.inventory.getEntryByInstanceId('player',instanceId),token);
  assert.equal(next.transfers.execute(command).reason,'sequence_conflict');
  assert.deepEqual(next.transfers.inspect(command.hostId,'left').items,[]);
});

test('drawer stock follows authority, open state and individual port with a real articulated model',()=>{
  const cabinet=furnitureEntry(), controller=new ArticulatedFurnitureController();
  const root=cabinet.buildVisual().object3D;
  controller.bind('cab',root,cabinet.furnishingMeta,'chest');
  const {transfers:t,inventory}=setup((c,p)=>c.actorId==='player' &&
    controller.bindings.get(c.hostId)?.parts.get(p.node)?.open);
  t.bind('cab',cabinet);
  const cmd={actorId:'player',sequence:1,commandId:'put',expectedRevision:0,hostId:'cab',
    portId:'upper',verb:'deposit',itemId:'sage',quantity:2};
  assert.equal(t.execute(cmd).reason,'denied');
  controller.setOpen('cab',true,'upper');
  controller.update(.5);
  assert.ok(root.getObjectByName('upper').position.z>.34);
  assert.equal(t.execute(cmd).ok,true);
  assert.equal(t.inspect('cab','upper').items[0].quantity,2);
  assert.deepEqual(t.inspect('cab','lower').items,[]);
  assert.equal(inventory.getItemCount('player','sage'),1);
  controller.setOpen('cab',true,'lower');
  assert.equal(t.execute({...cmd,verb:'withdraw',expectedRevision:1,sequence:2,commandId:'take'}).reason,'denied');
  assert.equal(t.execute({...cmd,verb:'open'}).reason,'invalid_command');
  controller.unbind('cab');
  root.traverse(n=>{n.geometry?.dispose();n.material?.dispose();});
});

test('catalog reports evidence only, checks mount compatibility and excludes non-world entries',()=>{
  const old={id:'c9_exh_carved_twinblade_rack',category:'furnishing',furnishingMeta:{functionalSlotType:'display_shelf'}};
  assert.deepEqual(probeEntry('fixtures',old).signals,['display']);
  assert.deepEqual(probeEntry('fixtures',{id:'c2_mon_chest_mimic',category:'creature'}).signals,[]);
  assert.deepEqual(probeEntry('fixtures',{id:'thatched_beehive_rack',category:'prop'}).signals,['display']);
  const a=probeEntry('fixtures',{...old,...rack});
  assert.deepEqual(a.signals,[]);
  const dual={...old,...rack,furnishingMeta:{...rack.furnishingMeta,supportsClutter:true}};
  assert.deepEqual(probeEntry('fixtures',dual).signals,['surface']);
  assert.deepEqual(probeEntry('fixtures',{...old,...prop}).signals,['display']);
  const b=probeEntry('fixtures',{id:'separate_gear',category:'weapon_tool',...prop});
  assert.throws(()=>auditCatalog([a]),/compatible/);
  assert.equal(auditCatalog([a,b]).summary.hosts,1);
  assert.throws(()=>probeEntry('pack_c1_weather_curtains_volumetric',{...old,...rack}),/Nonphysical/);
});
