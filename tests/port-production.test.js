import test from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../src/core/EventBus.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { EconomyLedger, ProductionService, TransactionCoordinator } from '../src/domain/economy/index.js';
import { worldRegistry } from '../src/content/world_registry/index.js';
import { STATION_RECIPES_BY_CRAFT_DOMAIN } from '../src/systems/InteriorFurnishingAndFurnitureInteraction.js';
import { AtomicTransfer } from '../src/world/interaction/AtomicTransfer.js';
import { readAtomicSpec } from '../src/world/interaction/AtomicSpec.js';
import { hostSpec, itemSpec, rackExample } from '../src/world/interaction/AtomicTemplates.js';
import { StationRecipes } from '../src/world/interaction/StationRecipes.js';
import { ResourceActions } from '../src/world/interaction/ResourceActions.js';

const hostId = 'workshop/17';
const craft = {recipeId:'bake'};
const batch = {
  domain:'cooking',inputs:[{itemId:'flour',quantity:2},{itemId:'coal',quantity:1}],
  outputs:[{itemId:'loaf',quantity:2,quality:'fresh'}],elapsedGameSeconds:12,
};
const vessel = {id:'jar',quantity:1,instanceId:'jar-1',durability:42,metadata:{dye:'blue'}};
const spring = {via:'gather',from:['oasis'],itemId:'clean_water',containerId:'jar',
  eventId:'spring/1',remaining:1};
const molt = {via:'drop',from:['sand_crab'],where:'salt_pool',event:'molt',
  conditions:['low_tide','dry_spell'],eventId:'shore/9',remaining:1};
const stack = (id,quantity=1) => ({id,quantity});
const tags = {flour:'grain',coal:'fuel',lamp_oil:'fuel',loaf:'food',cake:'food',
  herb_silverleaf:'herb',vial_spring_water:'herb',potion_herbal_salve:'salve'};
const lookupItem = id => Object.hasOwn(tags,id) ? readAtomicSpec({atomicSpec:itemSpec([tags[id]])}).item : null;
const port = (id,kind,extra) => ({id,kind,socket:'front',at:[0,0,0],...extra});
const entry = {...rackExample().rack,atomicSpec:hostSpec(
  port('bench','station',{domain:'cooking'}),port('still','station',{domain:'alchemy'}),
  port('oven','station',{domain:'baking_cooking'}),
  port('bin','input',{slots:3,accepts:['grain','herb']}),
  port('fire','fuel',{slots:2,accepts:['fuel']}),
  port('tray','output',{slots:1,accepts:['food','salve']}),
  port('well','water'),port('shore','resource'),port('grove','resource'),
  port('lamp','light'),port('pump','control'),port('gate','door'))};

function setup(save) {
  const eventBus = new EventBus({strictValidation:true});
  const inventory = new InventoryService({eventBus,itemCatalog:{clean_water:{weightKg:2}}});
  const production = new ProductionService({inventoryService:inventory,eventBus});
  const transactions = new TransactionCoordinator({inventoryService:inventory,productionService:production,
    economyLedger:new EconomyLedger(),eventBus});
  const transfer = new AtomicTransfer({inventory,lookupItem,authorize:()=>true});
  const binding = {input:{flour:'bin'},fuel:{coal:'fire'},outputPortId:'tray'};
  const recipes = {lookupItem,get:id=>id==='bake'?binding:null};
  const station = new StationRecipes({recipes,production,transactions});
  const sources = new Map([['shore',{...molt}],['well',{...spring}],
    ['grove',{via:'gather',from:['grove'],eventId:'grove/8',remaining:1}]]);
  const changes = [];
  const callbacks = {
    registry:worldRegistry,transactions,
    readSource:(id,key)=>id===hostId?sources.get(key):null,
    commitSource(change) {
      const src = sources.get(change.portId);
      if (src.eventId!==change.eventId || src.remaining!==change.expectedRemaining) return false;
      Object.assign(src,{remaining:change.remaining,readyAtMs:change.readyAtMs});
      changes.push(change);
      return true;
    },
  };
  const resources = new ResourceActions(callbacks);
  production.registerRecipe('bake',batch);
  if (save) {
    inventory.restore(save.inventory);
    production.restore(save.production);
    resources.restore(save.resources);
    transfer.restore(save.transfer);
  } else {
    inventory.ensureActor('worker',[]);
    inventory.ensureActor('other',[]);
    production.registerStation(hostId,{domain:'cooking',allowedRecipes:['bake'],remainingCharges:3});
  }
  const unbind = transfer.bind(hostId,entry);
  const inspect = transfer.inspect.bind(transfer);
  const owner = key=>inspect(hostId,key).owner;
  const items = key=>inspect(hostId,key).items;
  function load() {
    inventory.ensureActor(owner('bin'),[stack('flour',4)]);
    inventory.ensureActor(owner('fire'),[stack('coal',2)]);
  }
  const host = {id:hostId,entry,root:{draw(){}}};
  let sequence = 0;
  function command(portId,verb,args,actorId='worker') {
    return {actorId,hostId,portId,verb,sequence:++sequence,commandId:'op/'+sequence,
      expectedRevision:inventory.getRevision(),...(args===undefined?{}:{args})};
  }
  function context(cmd) {
    return {host,port:inspect(hostId,cmd.portId)?.port,actor:{id:cmd.actorId},
      inspect,inventory,session:null,tick:4,simMs:1000};
  }
  function run(cmd,ctx=context(cmd)) {
    return (ctx.port?.kind==='station'?station:resources).handle(cmd,ctx);
  }
  const snapshot = ()=>({inventory:inventory.serialize(),production:production.serialize(),
    resources:resources.serialize(),transfer:transfer.serialize()});
  return {station,resources,production,inventory,transactions,recipes,binding,transfer,callbacks,
    eventBus,command,context,run,load,owner,items,sources,changes,unbind,snapshot};
}

// Every rejection must preserve even the revision, charges, receipts and next instance id.
function reject(f,cmd,reason,ctx) {
  const before = f.snapshot();
  const sequence = f.eventBus.getLastSequence();
  const result = f.run(cmd,ctx);
  assert.deepEqual(result,{ok:false,reason});
  assert.deepEqual(f.snapshot(),before);
  assert.equal(f.eventBus.getLastSequence(),sequence);
}

test('begin and leave on an empty station have no economic effects, craft never borrows from the worker',()=>{
  const f = setup();
  f.inventory.ensureActor('worker',[stack('flour',2),stack('coal')]);
  const before = f.snapshot();
  assert.deepEqual(f.run(f.command('bench','begin')),{ok:true,value:{domain:'cooking'}});
  reject(f,f.command('bench','craft',craft),'MISSING_MATERIALS');
  assert.deepEqual(f.run(f.command('bench','leave')),{ok:true});
  assert.deepEqual(f.snapshot(),before);
});

test('real deposits feed a single batch, only withdrawal moves the output into a bag',()=>{
  const f = setup();
  f.inventory.ensureActor('worker',[stack('flour',2),stack('coal')]);
  for (const [key,itemId,quantity] of [['bin','flour',2],['fire','coal',1]]) {
    assert.equal(f.transfer.execute({...f.command(key,'deposit'),itemId,quantity}).ok,true);
  }
  f.inventory.configureActor('worker',{maxSlots:0});
  const seq = f.eventBus.getLastSequence();
  const cmd = f.command('bench','craft',craft);
  const result = f.run(cmd);
  assert.deepEqual(result.value,{stationRevision:1,elapsedGameSeconds:12});
  assert.equal(result.events.length,1);
  assert.equal(result.events[0].actorId,'worker');
  assert.equal(result.events[0].type,'economy.production_committed');
  assert.deepEqual(result.events[0].payload.consumed,batch.inputs);
  assert.deepEqual(result.events[0].payload.produced,batch.outputs);
  assert.doesNotMatch(JSON.stringify(result),/port\/\[|metadata|owner/);
  assert.deepEqual(f.items('bin'),[]);
  assert.deepEqual(f.items('fire'),[]);
  assert.deepEqual(f.items('tray'),[{id:'loaf',quantity:2,metadata:{quality:'fresh'}}]);
  assert.equal(f.eventBus.getLastSequence(),seq);
  assert.equal(f.production.getStation(hostId).remainingCharges,2);
  reject(f,cmd,'stale');
  const move = {...f.command('tray','withdraw'),itemId:'loaf',quantity:2};
  assert.equal(f.transfer.execute(move).reason,'INVENTORY_FULL');
  assert.equal(f.items('tray')[0].quantity,2);
  f.inventory.configureActor('worker',{maxSlots:1});
  assert.equal(f.transfer.execute(move).ok,true);
  assert.deepEqual(f.items('tray'),[]);
  assert.equal(f.inventory.getItemCount('worker',{id:'loaf',quality:'fresh'}),2);
  assert.equal(f.transfer.execute({...f.command('tray','deposit'),itemId:'loaf',quantity:1}).ok,false);
});

test('legacy alchemy inputs and output are read unchanged and routed through the registered domain',()=>{
  const f = setup();
  const recipe = STATION_RECIPES_BY_CRAFT_DOMAIN.alchemy[0];
  const before = structuredClone(recipe);
  const {recipeId,inputs,output,stationType:domain} = recipe;
  f.production.registerStation(hostId,{domain,allowedRecipes:[recipeId]});
  f.production.registerRecipe(recipeId,{domain,inputs,outputs:[output]});
  f.recipes.get = (id,host,key)=>id===recipeId && host===hostId && key==='still'
    ? {input:Object.fromEntries(inputs.map(i=>[i.itemId,'bin'])),outputPortId:'tray'} : null;
  f.inventory.ensureActor(f.owner('bin'),inputs);
  assert.equal(f.run(f.command('still','craft',{recipeId})).ok,true);
  assert.deepEqual(f.items('tray'),[stack(output.itemId,output.quantity)]);
  assert.deepEqual(recipe,before);
});

test('legacy station types require explicit host mapping and still obey the production domain',()=>{
  const f = setup();
  f.load();
  const cmd = f.command('oven','craft',craft);
  reject(f,cmd,'invalid_station');
  const config = {metadata:{stationType:'baking_cooking'},allowedRecipes:['bake']};
  f.production.registerStation(hostId,{...config,domain:'farming'});
  reject(f,cmd,'invalid_recipe');
  f.production.registerStation(hostId,{...config,domain:'cooking'});
  assert.equal(f.run(cmd).ok,true);
});

test('unknown, disallowed, mismatched, unbound and empty recipes never grant products',()=>{
  const f = setup();
  f.load();
  const cmd = f.command('bench','craft',craft);
  reject(f,f.command('still','craft',craft),'invalid_station');
  reject(f,f.command('bench','craft',{recipeId:'unknown'}),'invalid_recipe');
  f.production.registerStation(hostId,{domain:'cooking',allowedRecipes:[]});
  reject(f,cmd,'invalid_recipe');
  f.production.registerStation(hostId,{domain:'cooking'});
  for (const override of [{domain:'alchemy'},{inputs:[]},{outputs:[]}]) {
    f.production.registerRecipe('bake',{...batch,...override});
    reject(f,cmd,'invalid_recipe');
  }
  f.production.registerRecipe('bake',batch);
  f.recipes.get = ()=>null;
  reject(f,cmd,'invalid_recipe');
});

test('port kind, item tags, host ownership and unique ingredients cannot be bypassed',()=>{
  const f = setup();
  f.load();
  const cmd = f.command('bench','craft',craft);
  const base = structuredClone(f.binding);
  for (const [edit,reason] of [
    [{fuel:{coal:'bin'}},'invalid_input'],[{input:{}},'invalid_binding'],
    [{input:{flour:'bin',coal:'bin'}},'invalid_binding'],[{outputPortId:'fire'},'invalid_recipe'],
  ]) {
    f.recipes.get = ()=>({...base,...edit});
    reject(f,cmd,reason);
  }
  f.recipes.get = ()=>base;
  f.recipes.lookupItem = id=>id==='loaf'?lookupItem('coal'):lookupItem(id);
  reject(f,cmd,'invalid_output');
  f.recipes.lookupItem = lookupItem;
  const ctx = f.context(cmd);
  const inspect = (id,key)=>key==='bin'?{...ctx.inspect(id,key),owner:'worker'}:ctx.inspect(id,key);
  reject(f,cmd,'invalid_input',{...ctx,inspect});
  f.inventory.ensureActor(f.owner('bin'),[{...vessel,id:'flour'},stack('flour')]);
  reject(f,cmd,'instance_required');
});

test('missing fuel, insufficient input, exhausted charges and station requirements roll back',()=>{
  const f = setup();
  const cmd = f.command('bench','craft',craft);
  f.inventory.ensureActor(f.owner('bin'),[stack('flour',2)]);
  reject(f,cmd,'MISSING_MATERIALS');
  f.load();
  f.production.registerStation(hostId,{domain:'cooking',remainingCharges:0});
  reject(f,cmd,'DEPLETED_NODE');
  f.production.registerStation(hostId,{domain:'cooking',metadata:{heat:1}});
  f.production.registerRecipe('bake',{...batch,requiredStationParams:{heat:2}});
  reject(f,cmd,'INVALID_STATION');
  f.production.registerStation(hostId,{domain:'cooking',metadata:{heat:2},remainingCharges:1});
  assert.equal(f.run(cmd).ok,true);
  reject(f,f.command('bench','craft',craft),'DEPLETED_NODE');
});

test('overflow in the last output restores ingredients, fuel, tool durability and station receipts',()=>{
  const f = setup();
  f.load();
  const cmd = f.command('bench','craft',craft);
  f.binding.toolId = 'spoon';
  f.production.registerRecipe('bake',{...batch,toolDurabilityCost:2,
    outputs:[...batch.outputs,{itemId:'cake',quantity:1}]});
  reject(f,cmd,'INSUFFICIENT_ITEMS');
  f.inventory.ensureActor('worker',[{id:'spoon',quantity:1,instanceId:'tool',durability:5}]);
  reject(f,cmd,'INVENTORY_FULL');
  f.production.registerRecipe('bake',{...batch,toolDurabilityCost:2});
  f.inventory.ensureActor(f.owner('tray'),[stack('cake')]);
  reject(f,cmd,'INVENTORY_FULL');
  f.inventory.ensureActor(f.owner('tray'),[]);
  assert.equal(f.run(cmd).events[0].payload.toolDurabilityDelta,-2);
  assert.equal(f.inventory.getEntryByInstanceId('worker','tool').durability,3);
});

test('a production exception after commit leaves no ghost receipt, item or charge',()=>{
  const f = setup();
  f.load();
  const cmd = f.command('bench','craft',craft);
  const commit = f.production.commit.bind(f.production);
  f.production.commit = (...args)=>{
    commit(...args);
    throw Error('interrupted');
  };
  reject(f,cmd,'settlement_failed');
  f.production.commit = commit;
  assert.equal(f.run(cmd).ok,true);
  assert.equal(f.production.getStationRevision(hostId),1);
});

test('an empty or unexpected production result never triggers a fallback grant',()=>{
  const f = setup();
  f.load();
  const commit = f.production.commit.bind(f.production);
  for (const produced of [[],[{itemId:'cake',quantity:1}]]) {
    f.production.commit = (request,options)=>commit({...request,produced},options);
    reject(f,f.command('bench','craft',craft),'invalid_production');
  }
});

test('station receipts survive save/load and reject duplicate work even with a refreshed revision',()=>{
  const f = setup();
  f.load();
  const cmd = f.command('bench','craft',craft);
  assert.equal(f.run(cmd).ok,true);
  const next = setup(JSON.parse(JSON.stringify(f.snapshot())));
  reject(next,{...cmd,expectedRevision:next.inventory.getRevision()},'already_committed');
  assert.equal(next.items('tray')[0].quantity,2);
  const other = next.command('bench','craft',craft,'other');
  assert.equal(next.run(other).ok,true);
  assert.equal(next.items('tray')[0].quantity,4);
  assert.equal(next.production.getStationRevision(hostId),2);
});

test('only the bound actor, host, port, inventory and current revision can settle',()=>{
  const f = setup();
  f.load();
  const cmd = f.command('bench','craft',craft);
  const ctx = f.context(cmd);
  reject(f,cmd,'invalid_inventory',{...ctx,inventory:new InventoryService()});
  assert.throws(()=>new StationRecipes({recipes:f.recipes,production:f.production,transactions:setup().transactions}));
  for (const change of [{actorId:'other'},{hostId:'elsewhere'},{portId:'still'}])
    reject(f,{...cmd,...change},'denied',ctx);
  for (const change of [{sequence:0},{actorId:f.owner('bin')},{commandId:' '},{expectedRevision:-1}])
    reject(f,{...cmd,...change},'invalid_command',ctx);
  reject(f,cmd,'denied',{...ctx,session:{actorId:'other'}});
  reject(f,{...cmd,verb:'withdraw'},'unsupported');
  reject(f,{...cmd,expectedRevision:1},'stale');
  f.unbind();
  reject(f,cmd,'unbound',ctx);
});

test('clients cannot pick input accounts, fuel, outputs, yields, world facts or authority',()=>{
  const f = setup();
  f.load();
  for (const cmd of [f.command('bench','craft',craft),f.command('well','draw'),
    f.command('shore','gather'),f.command('lamp','light')]) {
    for (const key of ['owner','cost','fuel','produced','quantity','itemId','containerId','eventId',
      'where','from','conditions','authorized','maxRangeM','stationParams','toolDurabilityCost']) {
      reject(f,{...cmd,[key]:'forged'},'invalid_command');
      reject(f,{...cmd,args:{...cmd.args,[key]:'forged'}},'invalid_args');
    }
  }
  for (const args of [undefined,[],null,{recipeId:''},{recipeId:42},{recipeId:' bake'}])
    reject(f,f.command('bench','craft',args),'invalid_args');
  reject(f,f.command('bench','begin',craft),'invalid_args');
  reject(f,f.command('shore','gather',{instanceId:'jar-1'}),'invalid_args');
  assert.deepEqual(f.changes,[]);
});

test('the actual registry requires a molt, correct habitat, low tide and a dry spell',()=>{
  const f = setup();
  const cmd = f.command('shore','gather');
  for (const invalid of [{where:'grove'},{event:'harvest'},{conditions:['low_tide']},
    {conditions:['dry_spell']},{from:['sand_crab','wolf']},{via:'reward'},{itemId:'coal'}]) {
    f.sources.set('shore',{...molt,...invalid});
    reject(f,cmd,'no_matching_source');
  }
  assert.equal(f.changes.length,0);
  f.sources.set('shore',{...molt,privateData:{draw(){}}});
  const result = f.run(cmd);
  assert.deepEqual(result.events,[{eventId:molt.eventId,type:'world.yield_collected',actorId:'worker',
    payload:{hostId,portId:'shore',verb:'gather',via:'drop',from:molt.from,where:molt.where,
      conditions:molt.conditions,event:'molt',items:[{itemId:'salt_shell',quantity:1}]}}]);
  assert.deepEqual(f.inventory.getInventory('worker'),[stack('salt_shell')]);
  assert.equal(f.changes.length,1);
  assert.equal(f.eventBus.getLastSequence(),0);
});

test('unknown sources, malformed event identity, invalid time and undeclared water vessels fail closed',()=>{
  const f = setup();
  const cmd = f.command('well','draw');
  for (const [override,reason] of [
    [{eventId:''},'invalid_event'],[{remaining:1.5},'depleted'],[{readyAtMs:NaN},'not_ready'],
    [{cooldownMs:-1},'not_ready'],[{containerId:undefined},'invalid_container'],
    [{containerId:'clean_water'},'invalid_container'],[{itemId:undefined},'no_matching_source'],
  ]) {
    f.sources.set('well',{...spring,...override});
    reject(f,cmd,reason);
  }
  f.sources.delete('well');
  reject(f,cmd,'missing_source');
  f.resources.readSource = async ()=>spring;
  reject(f,cmd,'missing_source');
  assert.deepEqual(f.changes,[]);
});

test('one world event cannot pay a second actor, even on a different port or handler',()=>{
  const f = setup();
  const first = f.command('shore','gather');
  const rival = f.command('shore','gather',undefined,'other');
  assert.equal(f.run(first).ok,true);
  reject(f,rival,'stale');
  f.sources.set('grove',{...molt});
  const retry = f.command('grove','gather',undefined,'other');
  reject(f,retry,'already_claimed');
  const second = new ResourceActions(f.callbacks);
  assert.deepEqual(second.handle(retry,f.context(retry)),{ok:false,reason:'already_claimed'});
  assert.equal(f.inventory.getItemCount('worker','salt_shell'),1);
  assert.deepEqual(f.inventory.getInventory('other'),[]);
  assert.equal(f.changes.length,1);
});

test('a new inventory and fresh source reader still reject old world events after restore',()=>{
  const f = setup();
  assert.equal(f.run(f.command('shore','gather')).ok,true);
  const save = JSON.parse(JSON.stringify(f.snapshot()));
  const next = setup(save);
  const cmd = next.command('shore','gather',undefined,'other');
  for (const invalid of [{version:0},{sessionId:'unrelated'},{revision:0},
    {claimed:null},{claimed:['']},{claimed:[molt.eventId,molt.eventId]}]) {
    assert.throws(()=>next.resources.restore({...save.resources,...invalid}));
    reject(next,cmd,'already_claimed');
  }
  save.resources.claimed.length = 0;
  reject(next,cmd,'already_claimed');
  assert.equal(next.changes.length,0);
  next.resources.dispose();
  assert.deepEqual(next.run(cmd),{ok:false,reason:'disposed'});
  assert.throws(()=>next.resources.restore(save.resources));
  assert.equal(next.inventory.disposed,false);
});

test('crop maturity, cooldown, depletion and replenishment use simulation time and fresh events',()=>{
  const f = setup();
  const source = f.sources.get('grove');
  Object.assign(source,{itemId:'herb',mature:false,cooldownMs:200});
  const cmd = f.command('grove','gather');
  reject(f,cmd,'not_ready');
  Object.assign(source,{mature:true,remaining:0});
  reject(f,cmd,'depleted');
  source.remaining = 1;
  assert.equal(f.run(cmd).ok,true);
  assert.equal(source.remaining,0);
  assert.equal(source.readyAtMs,1200);
  const fresh = f.command('grove','gather');
  source.eventId = 'grove/9';
  reject(f,fresh,'depleted');
  source.remaining = 1;
  reject(f,fresh,'not_ready');
  assert.equal(f.run(fresh,{...f.context(fresh),simMs:1200}).ok,true);
  assert.deepEqual(f.inventory.getInventory('worker'),[stack('herb',2)]);
  assert.deepEqual(f.changes.map(c=>c.eventId),['grove/8','grove/9']);
});

test('a multiple-item harvest fits entirely or leaves the source available to a rival',()=>{
  const f = setup();
  f.inventory.configureActor('worker',{maxSlots:1});
  reject(f,f.command('grove','gather'),'INVENTORY_FULL');
  assert.equal(f.sources.get('grove').remaining,1);
  assert.equal(f.changes.length,0);
  assert.equal(f.run(f.command('grove','gather',undefined,'other')).ok,true);
  assert.deepEqual(f.inventory.getInventory('other'),[stack('herb'),stack('timber')]);
  assert.equal(f.changes.length,1);
});

test('both water verbs require a compatible container, conserve identity and debit one draw',()=>{
  for (const verb of ['draw','fill']) {
    const f = setup();
    const cmd = f.command('well',verb);
    reject(f,cmd,'missing_container');
    f.inventory.ensureActor('worker',[vessel],{maxSlots:1});
    reject(f,cmd,'instance_required');
    reject(f,{...cmd,args:{instanceId:'other-jar'}},'missing_container');
    const fill = {...cmd,args:{instanceId:vessel.instanceId}};
    const source = f.sources.get('well');
    source.remaining = 0;
    reject(f,fill,'depleted');
    Object.assign(source,{remaining:1,itemId:'lamp_oil'});
    reject(f,fill,'no_matching_source');
    source.itemId = 'clean_water';
    assert.equal(f.run(fill).ok,true);
    assert.deepEqual(f.inventory.getInventory('worker'),[{...vessel,id:'clean_water'}]);
    assert.equal(source.remaining,0);
    assert.deepEqual(f.changes,[{hostId,portId:'well',actorId:'worker',verb,eventId:'spring/1',
      expectedRemaining:1,remaining:0,readyAtMs:1000}]);
  }
});

test('overweight water, concurrent source changes, exceptions and async commits leave no debit or receipt',()=>{
  const f = setup();
  f.inventory.ensureActor('worker',[stack('jar')],{maxWeightKg:1});
  const cmd = f.command('well','fill');
  reject(f,cmd,'INVENTORY_FULL');
  f.inventory.configureActor('worker',{maxWeightKg:2});
  for (const [commitSource,reason] of [
    [()=>false,'source_conflict'],[()=>Promise.resolve(true),'source_conflict'],
    [()=>{throw Error('interrupted');},'settlement_failed'],
  ]) {
    f.resources.commitSource = commitSource;
    reject(f,cmd,reason);
  }
  assert.equal(f.sources.get('well').remaining,1);
  assert.equal(f.changes.length,0);
  f.resources.commitSource = f.callbacks.commitSource;
  assert.equal(f.run(cmd).ok,true);
  assert.deepEqual(f.inventory.getInventory('worker'),[stack('clean_water')]);
});

test('reentrant actions and mid-commit snapshots are refused before any second mutation',()=>{
  const f = setup();
  f.load();
  const nested = [];
  f.resources.commitSource = change=>{
    nested.push(f.run(f.command('shore','gather',undefined,'other')));
    nested.push(f.run(f.command('bench','craft',craft)));
    assert.throws(()=>f.resources.serialize());
    assert.throws(()=>f.resources.dispose());
    return f.callbacks.commitSource(change);
  };
  assert.equal(f.run(f.command('shore','gather')).ok,true);
  assert.deepEqual(nested,[{ok:false,reason:'busy'},{ok:false,reason:'busy'}]);
  f.recipes.get = ()=>{
    nested.push(f.run(f.command('bench','craft',craft)));
    return f.binding;
  };
  assert.equal(f.run(f.command('bench','craft',craft)).ok,true);
  assert.deepEqual(nested[2],{ok:false,reason:'busy'});
  assert.equal(f.production.getStationRevision(hostId),1);
  assert.equal(f.changes.length,1);
});

test('facilities consume only host-selected fuel, once per command, with no stock or pose leak',()=>{
  const f = setup();
  const consume = f.resources.consume;
  const cmd = f.command('lamp','light');
  f.inventory.ensureActor('worker',[stack('lamp_oil',5)]);
  const fuel = {portId:'fire',itemId:'lamp_oil',quantity:1};
  f.sources.set('lamp',{fuel});
  reject(f,cmd,'INSUFFICIENT_ITEMS');
  f.inventory.ensureActor(f.owner('fire'),[stack('lamp_oil',3)]);
  f.sources.set('lamp',{fuel:{...fuel,portId:'bin'}});
  reject(f,cmd,'invalid_fuel');
  f.sources.set('lamp',{fuel});
  const result = consume(cmd,f.context(cmd));
  assert.equal(result.events[0].type,'facility.fuel_consumed');
  assert.doesNotMatch(JSON.stringify(result),/port\/\[|owner/);
  reject(f,{...cmd,expectedRevision:f.inventory.getRevision()},'already_committed');
  assert.deepEqual(f.items('fire'),[stack('lamp_oil',2)]);
  for (const [key,verb,reset] of [['pump','activate','reset'],['gate','open','close']]) {
    f.sources.set(key,{fuel});
    assert.equal(f.run(f.command(key,verb)).ok,true);
    reject(f,f.command(key,reset),'unsupported');
  }
  reject(f,f.command('lamp','extinguish'),'unsupported');
  assert.deepEqual(f.items('fire'),[]);
  assert.deepEqual(f.inventory.getInventory('worker'),[stack('lamp_oil',5)]);
  assert.equal(f.changes.length,0);
  assert.equal(f.eventBus.getLastSequence(),0);
});
