import { fitItem, portVerbs } from './AtomicSpec.js';

const fields = ['actorId','hostId','portId','verb','commandId','sequence','expectedRevision','args'];
const active = new WeakSet();
const only = (o,keys) => o && Object.getPrototypeOf(o)===Object.prototype &&
  Object.keys(o).every(k=>keys.includes(k));
const fail = reason => ({ok:false,reason});
const quiet = {suppressBusPublish:true};
export const validId = s => typeof s==='string' && !!s && s===s.trim() && s.length<=256;

// Both handlers use the coordinator's single writer. Authority owns ordering and leases.
// Hold the guard through host callbacks, but take a savepoint only for a mutation.
export function runPortAction(transactions,cmd,ctx,kinds,action) {
  const inv = transactions.inventory;
  if (transactions.disposed || inv.disposed || ctx?.inventory!==inv) return fail('invalid_inventory');
  if (active.has(inv)) return fail('busy');
  active.add(inv);
  try {
    if (!only(cmd,fields) || ![cmd.actorId,cmd.hostId,cmd.portId,cmd.commandId].every(validId) ||
        cmd.actorId.startsWith('port/') || !Number.isSafeInteger(cmd.sequence) || cmd.sequence<1 ||
        !Number.isSafeInteger(cmd.expectedRevision) || cmd.expectedRevision<0) return fail('invalid_command');
    const {actorId,hostId,portId,verb,args={}} = cmd;
    const {actor,host,port,session} = ctx;
    if ((actor?.actorId??actor?.id)!==actorId || !inv.hasActor(actorId) ||
        (session?.actorId!==undefined && session.actorId!==actorId) ||
        host?.id!==hostId || port?.id!==portId) return fail('denied');
    if (!kinds.includes(port.kind) || !portVerbs[port.kind].includes(verb)) return fail('unsupported');
    const keys = verb==='craft' ? ['recipeId','quantity'] : port.kind==='water' ? ['instanceId'] : [];
    if (!only(args,keys) || !Object.entries(args).every(([key,v])=>key==='quantity'?v===1:validId(v))) return fail('invalid_args');
    const bound = ctx.inspect(hostId,portId)?.port;
    if (bound?.id!==portId || bound.kind!==port.kind || bound.domain!==port.domain)
      return fail('unbound');
    if (inv.getRevision()!==cmd.expectedRevision) return fail('stale');
    return action(inv,bound,args);
  } catch {
    return fail('settlement_failed');
  } finally {
    active.delete(inv);
  }
}

export function stockPort(ctx,portId,kind) {
  if (!validId(portId)) return null;
  const {host,inventory} = ctx;
  const row = ctx.inspect(host.id,portId);
  if (row?.port?.id!==portId || row.port.kind!==kind ||
      row.owner!=='port/'+JSON.stringify([host.id,portId]) || !inventory.hasActor(row.owner) ||
      inventory.getCapacity(row.owner).maxSlots!==row.port.slots) return null;
  return row;
}

export function settleInventory(inventory,expectedRevision,apply) {
  if (inventory.getRevision()!==expectedRevision) return fail('stale');
  const before = inventory.createSavepoint();
  let result;
  try {
    result = apply();
    return result;
  } finally {
    if (result?.ok!==true) inventory.rollbackToSavepoint(before);
  }
}

// The host supplies recipes.lookupItem and recipes.get(recipeId, hostId, portId).
// A binding maps item ids to port ids in input and fuel, plus one outputPortId.
// ProductionService owns all quantities (including fuel), costs and allowed recipes.
function planBatch(ctx,recipes,route,recipe) {
  const {input={},fuel={},outputPortId} = route;
  const output = stockPort(ctx,outputPortId,'output');
  if (!output || !recipe.inputs.length || !recipe.outputs.length) return fail('invalid_recipe');
  if (Object.keys(input).length+Object.keys(fuel).length!==new Set(recipe.inputs.map(i=>i.itemId)).size)
    return fail('invalid_binding');
  const debits = new Map();
  for (const item of recipe.inputs) {
    const key = item.itemId;
    if (Object.hasOwn(input,key)===Object.hasOwn(fuel,key)) return fail('invalid_binding');
    const isFuel = Object.hasOwn(fuel,key);
    const slot = stockPort(ctx,isFuel?fuel[key]:input[key],isFuel?'fuel':'input');
    if (!slot || !fitItem(slot.port,recipes.lookupItem(key)).ok) return fail('invalid_input');
    if (slot.items.some(i=>i.id===key && i.instanceId)) return fail('instance_required');
    if (!debits.has(slot.owner)) debits.set(slot.owner,[]);
    debits.get(slot.owner).push(item);
  }
  for (const item of recipe.outputs) {
    if (!fitItem(output.port,recipes.lookupItem(item.itemId)).ok) return fail('invalid_output');
  }
  return {ok:true,output,debits};
}

// ProductionService accepts a single account. Debit the worker's actual tool
// and the stock ports separately, then produce directly into the output port.
function commitBatch(production,inventory,cmd,station,recipe,route,plan) {
  const {hostId,portId,actorId,commandId} = cmd;
  const {recipeId,toolDurabilityCost} = recipe;
  for (const [owner,items] of plan.debits) {
    const debit = inventory.removeItems(owner,items,quiet);
    if (!debit.ok) return fail('MISSING_MATERIALS');
  }
  let toolDurabilityDelta = 0;
  if (toolDurabilityCost>0) {
    if (!validId(route.toolId)) return fail('TOOL_BROKEN');
    const tools = inventory.getInventory(actorId).filter(i=>i.id===route.toolId);
    if (tools.length>1) return fail('instance_required');
    const tool = inventory.adjustItemDurability(actorId,{id:route.toolId},-toolDurabilityCost,quiet);
    if (!tool.ok) return fail(tool.code);
    toolDurabilityDelta = tool.actualDelta;
  }
  // The production service has no savepoint API for its station and receipts.
  const before = production.serialize();
  let committed = false;
  try {
    const result = production.commit({
      commandId:'port/craft/'+JSON.stringify([actorId,commandId]),
      stationId:hostId,expectedStationRevision:station.revision,recipeId,
      actorId:plan.output.owner,consumed:[],toolDurabilityCost:0,
    },quiet);
    if (result.idempotentReplay) return fail('already_committed');
    if (!result.ok) return fail(result.code);
    const {produced,stationRevision,elapsedGameSeconds} = result;
    if (stationRevision!==station.revision+1 || produced.length!==recipe.outputs.length ||
        produced.some(({itemId,quantity,quality},i)=>{
          const expected = recipe.outputs[i];
          return itemId!==expected.itemId || quantity!==expected.quantity || quality!==expected.quality;
        })) return fail('invalid_production');
    const events = result.events.map(({eventId,type})=>({eventId,type,actorId,payload:{
      hostId,portId,recipeId,consumed:recipe.inputs,produced,toolDurabilityDelta,
      stationRevision,elapsedGameSeconds,
    }}));
    committed = true;
    return {ok:true,value:{stationRevision,elapsedGameSeconds},events};
  } finally {
    if (!committed && production.getStationRevision(hostId)!==station.revision) production.restore(before);
  }
}

export class StationRecipes {
  constructor({recipes,production,transactions}) {
    if (typeof recipes?.get!=='function' || typeof recipes.lookupItem!=='function' ||
        !transactions?.inventory || production?._inventory!==transactions.inventory)
      throw TypeError('Expected recipe bindings and shared production inventory');
    this.recipes = recipes;
    this.production = production;
    this.transactions = transactions;
  }

  handle(cmd,ctx) {
    return runPortAction(this.transactions,cmd,ctx,['station'],(inventory,port,args)=>{
      const {hostId,portId,verb,expectedRevision} = cmd;
      if (verb==='leave') return {ok:true};
      const station = this.production.getStation(hostId);
      // A legacy furnishing type can be bound explicitly to an economy domain.
      if (this.production.disposed || !station || (station.metadata.stationType??station.domain)!==port.domain)
        return fail('invalid_station');
      if (verb==='begin') return {ok:true,value:{domain:port.domain}};
      const {recipeId} = args;
      if (!validId(recipeId)) return fail('invalid_args');
      const route = this.recipes.get(recipeId,hostId,portId);
      const recipe = this.production.getRecipe(recipeId);
      if (!recipe || recipe.domain!==station.domain || !route ||
          (station.allowedRecipes && !station.allowedRecipes.includes(recipeId)))
        return fail('invalid_recipe');
      const plan = planBatch(ctx,this.recipes,route,recipe);
      if (!plan.ok) return plan;
      return settleInventory(inventory,expectedRevision,()=>
        commitBatch(this.production,inventory,cmd,station,recipe,route,plan));
    });
  }
}
