import { canonicalStringify } from '../network/WireProtocol.js';
import { validateSaveSchemaVersion } from '../save/LegacySaveAdapter.js';
import { SessionSnapshots } from '../save/slices/SessionSnapshots.js';
import {
  assertSafeWorldSlices,
  attachWorldConsequences as attachWorldConsequencesSlice,
  attachWorldSystems as attachWorldSystemsSlice,
  createWorldConsequencesSlice,
  createWorldSystemsSlice,
} from '../save/slices/WorldSystemSlice.js';
import {
  assertSafeSeedState,
  attachSeedSession as attachSeedSessionSlice,
  createSeedStateSlice,
} from '../save/slices/SeedStateSlice.js';
import {
  assertSafeGrowthState,
  attachGrowthRuntime as attachGrowthRuntimeSlice,
  createGrowthSlice,
} from '../save/slices/GrowthSlice.js';
import {
  assertSafeWarfrontState,
  createWarfrontSlice,
} from '../save/slices/WarfrontSlice.js';
import { queueWorldRestore } from './UnifiedWorldRuntime.js';
import { queueSeedRestore } from './SeedQuestRuntimeAdapter.js';
import { AtomicWorld } from './AtomicWorld.js';
import { validateComplexSnapshots } from './ComplexWorld.js';

// Both outer save formats are already verified and migrated by the save loader.
// Handle the tier bag only. JSON writers omit optional fields on old live records.
const plain=value=>value==null?value:JSON.parse(JSON.stringify(value,(_,v)=>{
  if (typeof v==='number' && !Number.isFinite(v)) throw Error('Non-finite session data');
  return v;
}));
const services={economyLedger:'economyLedger',inventoryService:'inventoryService',
  equipmentService:'equipmentService',productionService:'productionService',
  questService:'questService',factionStanding:'factionStandingService'};
const queues={seedQuests:'seedQuestRuntime',unifiedWorld:'unifiedWorld'};
function slice(name,read,prepare) {
  return {key:'extensions.tier0Services.'+name,aliases:['tier0Services.'+name],version:1,
    read:ctx=>plain(read(ctx)),prepare};
}
const plan=Object.entries(services).map(([name,key])=>slice(name,({game,quest})=>
  key==='questService' && quest!==undefined?quest:game[key]?.serialize?.(),
  (value,{game})=>{
    const service=game[key];
    if (value==null || !service?.restore) return {apply(){},rollback(){}};
    const before=service.serialize();
    return {apply:()=>service.restore(value),rollback:()=>service.restore(before)};
  }));
for (const [key,service] of Object.entries(queues)) {
  plan.push(slice(key,({game})=>game[service]?.serialize()??
    (key==='seedQuests'?game.pendingSeedQuests:game.pendingUnifiedWorld)??null,(value,ctx)=>{
    if (value && (key==='unifiedWorld'?value.version!==1:!value.director?.binder))
      throw Error('Invalid '+key);
    if (key==='unifiedWorld') validateComplexSnapshots(ctx.game,value?.complexes);
    return {apply(){ctx[key]=value;},rollback(){delete ctx[key];}};
  }));
}
// Terrain must be reconstructed before restoring actors, inventory and building hosts.
plan.push(slice('wonders',({game})=>game.worldDirector?.serializeWonders?.()??game.priorServices?.wonders??null,
  (value,{game})=>{
    if (value && game.seed && value.worldSeed!==game.seed) throw Error('Different wonder seed');
    if (value!=null && game.worldDirector?.serializeWonders &&
        canonicalStringify(value)!==canonicalStringify(game.worldDirector.serializeWonders()))
      throw Error('Different live terrain');
    return {apply(){},rollback(){}};
  }));
plan.push(createWorldSystemsSlice(),createWorldConsequencesSlice(),createSeedStateSlice(),createGrowthSlice(),createWarfrontSlice());
plan.push(slice('atomicWorld',({game})=>game.atomicWorld?.serialize()??game.pendingAtomic??null,(value,ctx)=>{
  const {game}=ctx;
  if (value && (!ctx.inventory || ctx.inventory.revision!==value.authority?.revision ||
      ctx.inventory.sessionId!==value.resources?.sessionId)) throw Error('Unpaired port stock');
  return {
    apply(){
      if (value && game.interiorFurnitureController) {
        ctx.atomic=new AtomicWorld(game,game.interiorFurnitureController,game.worldPorts?.atomic,value);
      }
      ctx.pending=value;
    },
    rollback(){ctx.atomic?.dispose();},
  };
}));

function isSafeRemovableGrowthPrior(value) {
  if (value===null || value===undefined) return true;
  if (typeof value!=='object' || Array.isArray(value)) return false;
  const proto=Object.getPrototypeOf(value);
  if (proto!==Object.prototype && proto!==null) return false;
  const vDesc=Object.getOwnPropertyDescriptor(value,'version');
  if (vDesc && vDesc.enumerable && Object.prototype.hasOwnProperty.call(vDesc,'value') &&
      typeof vDesc.value==='number' && vDesc.value>1) {
    return false;
  }
  try {
    assertSafeGrowthState({growth:value});
    return true;
  } catch {
    return false;
  }
}

function isSafeRemovableWarfrontPrior(value) {
  if (value===null || value===undefined) return true;
  if (typeof value!=='object' || Array.isArray(value)) return false;
  const proto=Object.getPrototypeOf(value);
  if (proto!==Object.prototype && proto!==null) return false;
  try {
    assertSafeWarfrontState({warfront:value});
  } catch {
    return false;
  }
  return validateSaveSchemaVersion(value,{maxVersion:1}).ok===true;
}

export function captureServices(game,quest) {
  const prior=game.priorServices;
  let base=prior??{};
  let strippedGrowth=false;
  let strippedWarfront=false;
  if (prior && typeof prior==='object' && !Array.isArray(prior)) {
    const seedDesc=Object.getOwnPropertyDescriptor(prior,'seedState');
    const stripSeed=Boolean(seedDesc && seedDesc.enumerable &&
      Object.prototype.hasOwnProperty.call(seedDesc,'value') && seedDesc.value===null);
    const growthDesc=Object.getOwnPropertyDescriptor(prior,'growth');
    strippedGrowth=Boolean(growthDesc && growthDesc.enumerable &&
      Object.prototype.hasOwnProperty.call(growthDesc,'value') &&
      isSafeRemovableGrowthPrior(growthDesc.value));
    const warfrontDesc=Object.getOwnPropertyDescriptor(prior,'warfront');
    strippedWarfront=Boolean(warfrontDesc && warfrontDesc.enumerable &&
      Object.prototype.hasOwnProperty.call(warfrontDesc,'value') &&
      isSafeRemovableWarfrontPrior(warfrontDesc.value));
    if (stripSeed || strippedGrowth || strippedWarfront) {
      const descs=Object.getOwnPropertyDescriptors(prior);
      if (stripSeed) delete descs.seedState;
      if (strippedGrowth) delete descs.growth;
      if (strippedWarfront) delete descs.warfront;
      base=Object.defineProperties({},descs);
    }
  }
  const result=snapshots(game).capture({game,quest},{tier0Services:base});
  if (!result.legacy) throw Error(result.reason);
  if ((strippedGrowth || strippedWarfront) && game.priorServices===prior) {
    const nextPrior={...base};
    if (strippedGrowth && Object.prototype.hasOwnProperty.call(result.legacy.tier0Services,'growth')) {
      nextPrior.growth=result.legacy.tier0Services.growth;
    }
    if (strippedWarfront && Object.prototype.hasOwnProperty.call(result.legacy.tier0Services,'warfront')) {
      nextPrior.warfront=result.legacy.tier0Services.warfront;
    }
    game.priorServices=nextPrior;
  }
  return result.legacy.tier0Services;
}

function snapshots(game) {
  return game.serviceSnapshots??=new SessionSnapshots({plan,migrate:envelope=>({ok:true,envelope})});
}

export function restoreServices(game,data) {
  assertSafeWorldSlices(data);
  assertSafeSeedState(data);
  assertSafeGrowthState(data);
  assertSafeWarfrontState(data);
  const bag=plain(data);
  const ctx={game,inventory:bag.inventoryService,unifiedWorld:bag.unifiedWorld};
  const result=snapshots(game).restore({tier0Services:{worldSystems:null,worldConsequences:null,seedState:null,growth:null,warfront:null,...bag}},ctx);
  if (!result.ok) throw Error('Session restore rejected '+result.reason);
  ctx.disposeWorldSystems?.dispose?.();
  ctx.disposeWorldConsequences?.dispose?.();
  ctx.disposeSeedSession?.dispose?.();
  ctx.disposeGrowthRuntime?.dispose?.();
  ctx.disposeWarfrontDirector?.dispose?.();
  ctx.onSeedStateCommitted?.();
  ctx.onGrowthStateCommitted?.();
  game.atomicWorld?.dispose();
  game.atomicWorld=ctx.atomic??null;
  game.pendingAtomic=ctx.atomic?null:ctx.pending??null;
  if (Object.prototype.hasOwnProperty.call(bag,'growth') && bag.growth===null) delete bag.growth;
  if (Object.prototype.hasOwnProperty.call(bag,'warfront') && bag.warfront===null) delete bag.warfront;
  game.priorServices=bag;
  queueSeedRestore(game,ctx.seedQuests,{restoring:true});
  queueWorldRestore(game,ctx.unifiedWorld);
}

export function attachWorldSystems(game,systems) {
  return attachWorldSystemsSlice(game,systems);
}

export function attachWorldConsequences(game,consequences) {
  return attachWorldConsequencesSlice(game,consequences);
}

export function attachSeedSession(game,session,options) {
  return attachSeedSessionSlice(game,session,options);
}

export function attachGrowthRuntime(game,runtime,options) {
  return attachGrowthRuntimeSlice(game,runtime,options);
}

export function connectAtomicWorld(game,controller) {
  if (!game.inventoryService || !game.productionService || !game.transactionCoordinator || !controller?.socketRegistry ||
      controller._disposed || game.inventoryService.disposed) return;
  const old=game.atomicWorld;
  if (old && (old.controller!==controller || old.inventory!==game.inventoryService || old.disposed)) {
    if (!old.disposed && old.inventory===game.inventoryService) game.pendingAtomic=old.serialize();
    old.dispose();
    game.atomicWorld=null;
  }
  if (!game.atomicWorld) {
    game.atomicWorld=new AtomicWorld(game,controller,game.worldPorts?.atomic,game.pendingAtomic);
    game.pendingAtomic=null;
  }
  const world=game.atomicWorld;
  world.syncRoom();
  world.exterior.connect(game.worldDirector?.packWorldHydrator?.assetRuntime);
  if (controller.atomicWorld!==world) {
    controller.atomicWorld=world;
    if (world.client) world.receiveScene(world.client.portScene);
    for (const row of controller.listPlacedFurniture()) if (row.atomicHost) controller.bindAtomicFurniture(row);
  }
  return world;
}
