import test from 'node:test';
import assert from 'node:assert/strict';
import { BoxGeometry, Group, Matrix4, Mesh, MeshBasicMaterial, Quaternion, Vector3 } from 'three';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { furnitureEntry } from '../src/core/asset_runtime/NextGenExemplarBuilders.js';
import { ArticulatedFurnitureController } from '../src/world/interior/ArticulatedFurnitureController.js';
import { readAtomicSpec } from '../src/world/interaction/AtomicSpec.js';
import { displayPort, drawerPort, itemSpec, rackExample } from '../src/world/interaction/AtomicTemplates.js';
import { AtomicTransfer } from '../src/world/interaction/AtomicTransfer.js';
import { projectMounts } from '../src/world/interaction/MountProjection.js';
import { AtomicMounts } from '../src/world/interaction/AtomicMounts.js';

const {rack,prop} = rackExample();
const gear = readAtomicSpec(prop).item;
const jar = readAtomicSpec({atomicSpec:itemSpec(['ceramic'],
  {kind:'surface',at:[0,0,0],sizeM:[.1,.2,.1]},
  {kind:'cargo',at:[0,.1,0],rotation:[0,0,Math.SQRT1_2,Math.SQRT1_2],sizeM:[.2,.1,.1]})}).item;
const catalog = new Map([['coat',gear],['scarf',gear],['jar',jar]]);
const lookup = id => catalog.get(id) ?? null;
const coat = instanceId => ({id:'coat',instanceId,quantity:1,durability:42,metadata:{dye:'blue'}});
const host = (id,entry=rack,root=new Group()) => ({id,entry,root});
const named = name => Object.assign(new Group(),{name});

function stock(hosts,items) {
  const inventory = new InventoryService();
  inventory.ensureActor('shopkeeper',items);
  const transfer = new AtomicTransfer({inventory,lookupItem:lookup,authorize:()=>true});
  for (const h of hosts) transfer.bind(h.id,h.entry);
  const inspect = transfer.inspect.bind(transfer);
  const project = h => projectMounts(h,inspect,lookup);
  let sequence = 0;
  function move(h,portId,verb,itemId,instanceId) {
    const cmd = {actorId:'shopkeeper',hostId:h.id,portId,verb,itemId,quantity:1,
      sequence:++sequence,commandId:'move_'+sequence,expectedRevision:inventory.getRevision()};
    if (instanceId) cmd.instanceId = instanceId;
    const result = transfer.execute(cmd);
    assert.equal(result.ok,true,result.reason);
  }
  return {inventory,transfer,inspect,project,move};
}

function near(actual,expected) {
  assert.ok(actual.distanceTo(expected) < 1e-8,actual.toArray()+' vs '+expected.toArray());
}

test('projection inspects only display, surface and cargo, with no private data in a JSON round trip',()=>{
  const entry = structuredClone(rack);
  entry.furnishingMeta.articulations = [{node:'drawer'}];
  const input = {id:'mill',kind:'input',at:[0,0,0],socket:'front',slots:1,accepts:['ceramic']};
  entry.atomicSpec.ports.push(
    displayPort('table','front',[0,.8,0],[.3,.3,.3],['ceramic'],'surface'),
    {...displayPort('tray','front',[.1,0,0],[.4,.2,.2],['ceramic'],'cargo'),node:'drawer'},
    drawerPort('private','front','drawer',[0,0,0],1,['ceramic']),
    input,{...input,id:'fuel',kind:'fuel'},{...input,id:'output',kind:'output'},
    {id:'reading',kind:'text',at:[0,0,0],socket:'front'});
  const h = host('store/1',entry);
  const {move,inspect,inventory} = stock([h],[coat('blue'),{id:'jar',quantity:3}]);
  move(h,'left','place','coat','blue');
  move(h,'table','place','jar');
  move(h,'tray','place','jar');
  move(h,'private','deposit','jar');
  const before = inventory.serialize();
  const reads = [];
  const rows = projectMounts(h,(id,port)=>{
    reads.push([id,port]);
    return inspect(id,port);
  },lookup);
  assert.deepEqual(reads,['left','right','table','tray'].map(id=>[h.id,id]));
  const expected = (portId,itemId,node=null)=>({hostId:h.id,portId,node,itemId,
    localMatrix:inspect(h.id,portId).localMatrix});
  assert.deepEqual(rows,[{...expected('left','coat'),instanceId:'blue'},
    expected('table','jar'),expected('tray','jar','drawer')]);
  assert.deepEqual(JSON.parse(JSON.stringify(rows)),rows);
  assert.deepEqual(inventory.serialize(),before);
  for (const entry of [{},prop]) assert.deepEqual(projectMounts(host('legacy',entry),inspect,lookup),[]);
});

test('missing, incompatible or unreadable projections cannot leak stock or change ownership',()=>{
  const h = host('store');
  const {move,inspect,inventory,transfer,project} = stock([h],[coat('one'),{id:'scarf',quantity:1}]);
  move(h,'left','place','coat','one');
  move(h,'right','place','scarf');
  const before = inventory.serialize(), receipts = transfer.serialize();
  const [,right] = project(h);
  const fail = ()=>{ throw Error('Unavailable'); };
  for (const read of [fail,()=>null,()=>jar,()=>itemSpec(['long_gear']).item,
    ()=>({...gear,mounts:[{...gear.mounts[0],sizeM:[4,4,4]}]})]) {
    assert.deepEqual(projectMounts(h,inspect,id=>id === 'coat' ? read() : lookup(id)),[right]);
  }
  const left = inspect(h.id,'left');
  for (const read of [fail,()=>null,()=>({items:[]}),()=>({...left,port:{id:'left',kind:'storage'}}),
    ()=>({items:[coat('one'),coat('two')]}),()=>({items:[{id:'coat',quantity:2}]})]) {
    assert.deepEqual(projectMounts(h,(id,key)=>key === 'left' ? read() : inspect(id,key),lookup),[right]);
  }
  assert.deepEqual(inventory.serialize(),before);
  assert.deepEqual(transfer.serialize(),receipts);
});

test('two racks share a prototype without moving its stand, stealing nodes or disposing shared buffers',()=>{
  const a = host('shop/a'), b = host('shop/b');
  const {move,project,inventory} = stock([a,b],[coat('first'),coat('second')]);
  move(a,'left','place','coat','first');
  move(b,'left','place','coat','second');
  const prototype = named('coat'), part = named('cloth');
  const mesh = new Mesh(new BoxGeometry(.2,1.28,.1),new MeshBasicMaterial());
  mesh.name = 'fabric';
  const tagged = named('plinth');
  tagged.userData.isDisplayStand = true;
  part.add(mesh,named('__display_stand'),tagged);
  prototype.add(part);
  const builds = [], releases = [];
  let buffersReleased = 0;
  for (const resource of [mesh.geometry,mesh.material]) {
    resource.addEventListener('dispose',()=>buffersReleased++);
  }
  const mounts = new AtomicMounts({buildItem:({instanceId})=>{
    builds.push(instanceId);
    return {group:prototype,dispose:()=>releases.push(instanceId)};
  }});
  b.root.position.set(2,4,6);
  b.root.rotation.set(.3,1.1,-.2);
  for (const h of [a,b]) mounts.sync(h,project(h),0);
  const [first] = a.root.children, [second] = b.root.children;
  assert.notEqual(first,second);
  for (const view of [first,second]) {
    assert.notEqual(view,prototype);
    assert.equal(view.getObjectByName('__display_stand'),undefined);
    assert.equal(view.getObjectByName('plinth'),undefined);
    assert.equal(view.getObjectByName('fabric').geometry,mesh.geometry);
    assert.equal(view.getObjectByName('fabric').material,mesh.material);
  }
  assert.equal(prototype.parent,null);
  assert.equal(part.children.length,3);
  const point = second.localToWorld(new Vector3(0,.64,0));
  near(point,b.root.localToWorld(new Vector3(-.24,.9,0)));
  move(a,'left','take','coat','first');
  for (let i=0;i<120;i++) for (const h of [a,b]) mounts.sync(h,project(h),0);
  assert.deepEqual(builds,['first','second']);
  assert.deepEqual(releases,['first']);
  assert.equal(a.root.children.length,0);
  assert.equal(first.parent,null);
  assert.equal(b.root.children[0],second);
  near(second.localToWorld(new Vector3(0,.64,0)),point);
  assert.deepEqual(inventory.getEntryByInstanceId('shopkeeper','first'),coat('first'));
  mounts.unmount(a.id);
  mounts.dispose();
  mounts.dispose();
  assert.deepEqual(releases,['first','second']);
  assert.equal(b.root.children.length,0);
  assert.equal(buffersReleased,0);
  mesh.geometry.dispose();
  mesh.material.dispose();
});

test('a rotated cargo mount inherits the real upper drawer slide exactly once, while fixed stock stays put',()=>{
  const entry = furnitureEntry();
  entry.furnishingMeta.interactionSockets.push(rack.furnishingMeta.interactionSockets[0]);
  const tray = {...displayPort('tray','upper',[.14,.01,.03],[.3,.2,.2],['ceramic'],'cargo'),
    node:'upper',rotation:[0,Math.SQRT1_2,0,Math.SQRT1_2]};
  entry.atomicSpec.ports.push(tray,displayPort('top','front',[0,.9,0],[.3,.3,.3],['ceramic'],'surface'));
  const h = host('drawer',entry,entry.buildVisual().object3D);
  const room = new Group();
  room.position.set(3,1,-2);
  room.rotation.set(.2,-.6,.4);
  room.add(h.root);
  h.root.rotation.y = .7;
  const controller = new ArticulatedFurnitureController();
  controller.bind(h.id,h.root,entry.furnishingMeta,'cabinet');
  const {move,project} = stock([h],[{id:'jar',quantity:2}]);
  move(h,'tray','place','jar');
  move(h,'top','place','jar');
  let builds = 0;
  const mounts = new AtomicMounts({buildItem:row=>{
    builds++;
    return {group:named(row.portId),dispose(){}};
  }});
  mounts.sync(h,project(h),0);
  const drawer = h.root.getObjectByName('upper');
  const payload = drawer.getObjectByName('tray'), top = h.root.getObjectByName('top');
  assert.equal(payload.parent,drawer);
  assert.equal(top.parent,h.root);
  const start = payload.getWorldPosition(new Vector3());
  const fixed = top.getWorldPosition(new Vector3());
  const grip = jar.mounts[1];
  function checkPose() {
    const anchor = payload.localToWorld(new Vector3(...grip.at));
    near(anchor,drawer.localToWorld(new Vector3(...tray.at)));
    const axis = new Vector3(1,0,0);
    const actual = axis.clone().applyQuaternion(new Quaternion(...grip.rotation));
    const expected = axis.clone().applyQuaternion(new Quaternion(...tray.rotation));
    near(actual.transformDirection(payload.matrixWorld),expected.transformDirection(drawer.matrixWorld));
    near(top.getWorldPosition(new Vector3()),fixed);
  }
  checkPose();
  controller.setOpen(h.id,true,'upper');
  for (const dt of [.05,.1,1]) {
    controller.update(dt);
    mounts.sync(h,project(h).reverse(),0);
    checkPose();
    const delta = payload.getWorldPosition(new Vector3()).sub(start);
    near(delta,new Vector3(0,0,1).transformDirection(h.root.matrixWorld).multiplyScalar(drawer.position.z));
  }
  assert.equal(drawer.position.z,.36);
  controller.setOpen(h.id,false,'upper');
  controller.update(1);
  near(payload.getWorldPosition(new Vector3()),start);
  assert.equal(builds,2);
  mounts.dispose();
  assert.equal(drawer.children.length,0);
  controller.unbind(h.id);
  h.root.traverse(n=>{ n.geometry?.dispose(); n.material?.dispose(); });
});

test('instance changes, replacement and LOD round trips rebuild only the affected live slots',()=>{
  const h = host('window');
  const {move,project} = stock([h],[coat('first'),coat('second'),{id:'scarf',quantity:1}]);
  const built = [], released = [];
  const mounts = new AtomicMounts({buildItem:({itemId,instanceId},lod)=>{
    const name = (instanceId ?? itemId)+'/'+lod;
    built.push(name);
    return {group:named(name),dispose:()=>released.push(name)};
  }});
  const sync = lod => mounts.sync(h,project(h),lod);
  sync(0);
  assert.deepEqual(built,[]);
  move(h,'left','place','coat','first');
  sync(0);
  move(h,'left','take','coat','first');
  move(h,'left','place','coat','second');
  sync(0);
  assert.deepEqual(released,['first/0']);
  assert.equal(h.root.children[0].name,'second/0');
  move(h,'left','take','coat','second');
  move(h,'left','place','scarf');
  for (const lod of [0,1,0,1]) {
    sync(lod);
    sync(lod);
    assert.deepEqual(h.root.children.map(c=>c.name),['scarf/'+lod]);
  }
  move(h,'left','take','scarf');
  for (const lod of [1,0,1]) sync(lod);
  assert.equal(h.root.children.length,0);
  assert.deepEqual(built,['first/0','second/0','scarf/0','scarf/1','scarf/0','scarf/1']);
  assert.deepEqual(released,built);
  mounts.dispose();
});

function placement(h,portId='left',itemId='coat') {
  return {hostId:h.id,portId,node:null,itemId,localMatrix:new Matrix4().makeTranslation(1,2,3).toArray()};
}

test('named attachments reject missing, ambiguous and item-owned parents, and pose changes reuse the view',()=>{
  const h = host('cart');
  const fixed = placement(h), moving = {...placement(h,'right'),node:'shelf'};
  let builds = 0, releases = 0;
  const mounts = new AtomicMounts({buildItem:({portId})=>{
    builds++;
    return {group:named(portId).add(named('shelf')),dispose:()=>releases++};
  }});
  const invalid = [...fixed.localMatrix];
  invalid[0] = NaN;
  const sync = ()=>mounts.sync(h,[fixed,moving,placement(host('other'),'foreign'),
    {...placement(h,'bad'),localMatrix:invalid}],0);
  sync();
  sync();
  assert.equal(builds,1);
  const shelf = named('shelf'), duplicate = named('shelf');
  h.root.add(named('frame').add(shelf),duplicate);
  sync();
  assert.equal(builds,1);
  duplicate.removeFromParent();
  sync();
  const [view] = shelf.children;
  assert.equal(view.name,'right');
  moving.localMatrix[12] = 4;
  sync();
  assert.equal(shelf.children[0],view);
  near(view.getWorldPosition(new Vector3()),new Vector3(4,2,3));
  shelf.removeFromParent();
  sync();
  assert.equal(view.parent,null);
  assert.equal(builds,2);
  assert.equal(releases,1);
  mounts.dispose();
  assert.equal(releases,2);
});

test('a shared handle is released once, after the final view, even when its disposal throws',()=>{
  const a = host('a'), b = host('b');
  let sharedReleases = 0, otherReleases = 0;
  const shared = {group:named('shared'),dispose(){
    sharedReleases++;
    throw Error('Failed to release model');
  }};
  const mounts = new AtomicMounts({buildItem:row=>row.portId === 'left' ? shared :
    {group:new Group(),dispose:()=>otherReleases++}});
  mounts.sync(a,[placement(a)],0);
  mounts.sync(b,[placement(b),placement(b,'right')],0);
  mounts.unmount(a.id);
  mounts.unmount(a.id);
  assert.equal(sharedReleases,0);
  assert.equal(b.root.children.length,2);
  mounts.dispose();
  mounts.dispose();
  assert.equal(b.root.children.length,0);
  assert.equal(sharedReleases,1);
  assert.equal(otherReleases,1);
});

test('a pending build uses the latest local pose and cannot replace a newer item or LOD',async()=>{
  const h = host('counter'), pending = [], released = [];
  const mounts = new AtomicMounts({buildItem:(row,lod)=>{
    const {promise,resolve} = Promise.withResolvers();
    const name = row.itemId+'/'+lod;
    pending.push(()=>resolve({group:named(name),dispose:()=>released.push(name)}));
    return promise;
  }});
  const first = mounts.sync(h,[placement(h)],0);
  const second = mounts.sync(h,[placement(h,'left','scarf')],0);
  const changed = placement(h,'left','scarf');
  const third = mounts.sync(h,[changed],1);
  changed.localMatrix[13] = 7;
  const again = mounts.sync(h,[changed],1);
  changed.localMatrix[13] = 9;
  assert.equal(pending.length,3);
  assert.equal(h.root.children.length,0);
  pending[2]();
  await Promise.all([third,again]);
  const [view] = h.root.children;
  near(view.getWorldPosition(new Vector3()),new Vector3(1,7,3));
  pending[1]();
  await second;
  pending[0]();
  await first;
  assert.equal(h.root.children.length,1);
  assert.equal(h.root.children[0],view);
  assert.equal(view.name,'scarf/1');
  assert.deepEqual(released,['scarf/0','coat/0']);
  mounts.dispose();
  assert.deepEqual(released,['scarf/0','coat/0','scarf/1']);
});

test('take, root replacement, unmount and disposal invalidate late handles even with the same IDs',async()=>{
  for (const action of ['take','root','unmount','dispose']) {
    const h = host('booth'), oldRoot = h.root;
    const {promise,resolve} = Promise.withResolvers();
    const released = [];
    let builds = 0;
    const mounts = new AtomicMounts({buildItem:()=>++builds === 1 ? promise :
      {group:named('new'),dispose:()=>released.push('new')}});
    const start = mounts.sync(h,[placement(h)],0);
    if (action === 'take') mounts.sync(h,[],0);
    if (action === 'root') h.root = new Group();
    if (action === 'unmount') mounts.unmount(h.id);
    if (action === 'dispose') mounts.dispose();
    mounts.sync(h,[placement(h)],0);
    resolve({group:named('late'),dispose:()=>released.push('late')});
    await start;
    assert.deepEqual(released,['late']);
    assert.equal(oldRoot.getObjectByName('late'),undefined);
    const disposed = action === 'dispose';
    assert.equal(builds,disposed ? 1 : 2);
    assert.deepEqual(h.root.children.map(c=>c.name),disposed ? [] : ['new']);
    mounts.dispose();
    assert.deepEqual(released,disposed ? ['late'] : ['late','new']);
  }
});

test('model failures do not retry every frame, affect healthy neighbors or change real inventory',async()=>{
  const h = host('case');
  const {inventory,transfer,move,project} = stock([h],[coat('unique'),{id:'scarf',quantity:1}]);
  move(h,'left','place','coat','unique');
  move(h,'right','place','scarf');
  const before = inventory.serialize(), receipts = transfer.serialize();
  const fail = ()=>{ throw Error('Model missing'); };
  const broken = Object.assign(new Group(),{clone:fail});
  let failuresReleased = 0;
  const dispose = ()=>failuresReleased++;
  for (const missing of [()=>null,fail,async()=>fail(),()=>({group:null,dispose}),
    ()=>({group:named('__display_stand'),dispose}),async()=>({group:broken,dispose})]) {
    let attempts = 0, releases = 0;
    const mounts = new AtomicMounts({buildItem:row=>{
      attempts++;
      if (row.portId === 'left') return missing();
      return {group:named(row.itemId),dispose:()=>releases++};
    }});
    for (let i=0;i<10;i++) await mounts.sync(h,project(h),0);
    assert.equal(attempts,2);
    assert.deepEqual(h.root.children.map(c=>c.name),['scarf']);
    mounts.dispose();
    assert.equal(releases,1);
    assert.equal(h.root.children.length,0);
    assert.deepEqual(inventory.serialize(),before);
    assert.deepEqual(transfer.serialize(),receipts);
  }
  assert.equal(failuresReleased,3);
  move(h,'left','take','coat','unique');
  assert.deepEqual(inventory.getEntryByInstanceId('shopkeeper','unique'),coat('unique'));
});

test('save and rebind reconstruct only occupied slots from the restored inventory',()=>{
  const h = host('market/7');
  const {move,inventory,transfer,project} = stock([h],[coat('a'),coat('b')]);
  move(h,'left','place','coat','a');
  move(h,'right','place','coat','b');
  const builds = [];
  const mounts = new AtomicMounts({buildItem:({instanceId})=>{
    builds.push(instanceId);
    return {group:named(instanceId),dispose(){}};
  }});
  mounts.sync(h,project(h),0);
  move(h,'left','take','coat','a');
  const save = JSON.parse(JSON.stringify({inventory:inventory.serialize(),transfer:transfer.serialize()}));
  mounts.unmount(h.id);
  assert.equal(h.root.children.length,0);
  const next = stock([],[]);
  next.inventory.restore(save.inventory);
  next.transfer.restore(save.transfer);
  const restored = host(h.id);
  const off = next.transfer.bind(restored.id,restored.entry);
  mounts.sync(restored,next.project(restored),1);
  assert.deepEqual(builds,['a','b','b']);
  assert.deepEqual(restored.root.children.map(c=>c.name),['b']);
  assert.deepEqual(next.inventory.getInventory('shopkeeper'),[coat('a')]);
  assert.deepEqual(next.inspect(h.id,'right').items,[coat('b')]);
  off();
  mounts.sync(restored,next.project(restored),1);
  assert.equal(restored.root.children.length,0);
  mounts.dispose();
});

test('synchronous reentry cannot duplicate a pending view or revive an unloaded host',()=>{
  const h = host('cart'), rows = [placement(h),placement(h,'right')];
  let calls = 0, released = 0;
  const mounts = new AtomicMounts({buildItem:()=>{
    calls++;
    if (calls === 1) {
      mounts.sync(h,rows,0);
      mounts.unmount(h.id);
    }
    return {group:new Group(),dispose:()=>released++};
  }});
  mounts.sync(h,rows,0);
  assert.equal(calls,1);
  assert.equal(released,1);
  assert.equal(h.root.children.length,0);
  mounts.dispose();
});
