import { sourcesFor } from '../../domain/world/WorldSources.js';
import { runPortAction, settleInventory, stockPort, validId } from './StationRecipes.js';

const fail = reason => ({ok:false,reason});
const positive = n => Number.isSafeInteger(n) && n>0;
const time = n => Number.isFinite(n) && n>=0;
const facilities = ['light','control','door'];

function resolveYield(registry,source,water) {
  const {via,from,where,event,conditions=[],itemId} = source;
  if (!['gather','drop'].includes(via) || !Array.isArray(from) || from.length!==1 ||
      !validId(from[0]) || !Array.isArray(conditions) || !conditions.every(validId) ||
      (via==='drop' && (!validId(where) || (event!==undefined && !validId(event)))) ||
      (via==='gather' && (event!==undefined || where!==undefined)) ||
      (water && (via!=='gather' || !validId(itemId)))) return [];
  // A host may narrow a harvest (e.g. one crop in a habitat), never add to it.
  return sourcesFor({via,from,where,event,conditions},registry)
    .filter(row=>itemId===undefined || row.id===itemId)
    .map(row=>({id:row.id,quantity:1}));
}

function fillContainer(inventory,actorId,containerId,instanceId,items) {
  if (!validId(containerId) || items.length!==1 || items[0].id===containerId)
    return fail('invalid_container');
  if (!instanceId && inventory.getInventory(actorId).some(i=>i.id===containerId && i.instanceId))
    return fail('instance_required');
  const removed = inventory.removeItems(actorId,[{id:containerId,instanceId,quantity:1}],
    {suppressBusPublish:true});
  if (!removed.ok) return fail('missing_container');
  // Filling changes the contents, preserving the vessel's identity and condition.
  items[0] = {...removed.removedEntries[0],id:items[0].id};
  return {ok:true};
}

// readSource(hostId, portId, verb, ctx) supplies the WorldSources fields and
// {eventId, remaining, mature?, readyAtMs?, cooldownMs?, itemId?, containerId?}.
// Water requires both item ids. A facility supplies {fuel:{portId,itemId,quantity}}.
// Each available unit gets a stable world eventId, including draws after a refill.
// commitSource(change) synchronously compares eventId and expectedRemaining,
// advancing the source only on true. A rejected comparison leaves it untouched.
export class ResourceActions {
  #claimed = new Set();
  #busy = false;
  #disposed = false;

  constructor({registry,readSource,commitSource,transactions,itemsForCard}) {
    if (typeof registry?.all!=='function' || typeof readSource!=='function' ||
        typeof commitSource!=='function' || !transactions?.inventory)
      throw TypeError('Expected world registry, source callbacks and transactions');
    this.registry = registry;
    this.itemsForCard = itemsForCard;
    this.readSource = readSource;
    this.commitSource = commitSource;
    this.transactions = transactions;
  }

  // A hearth reduces the exact debit before the inventory savepoint closes.
  // Failure rolls back both stock and the command receipt. No second debit.
  consume = (cmd,ctx,confirm) => facilities.includes(ctx?.port?.kind)
    ? this.handle(cmd,ctx,confirm) : fail('unsupported');

  handle(cmd,ctx,confirm) {
    if (this.#disposed) return fail('disposed');
    if (this.#busy) return fail('busy');
    this.#busy = true;
    try {
      return runPortAction(this.transactions,cmd,ctx,['water','resource',...facilities],(inv,port,args)=>{
        const {hostId,portId,verb} = cmd;
        if (facilities.includes(port.kind) && !['light','activate','open'].includes(verb))
          return fail('unsupported');
        const source = this.readSource(hostId,portId,verb,ctx);
        if (!source || typeof source.then==='function') return fail('missing_source');
        if (facilities.includes(port.kind)) return this.#fuel(cmd,ctx,source.fuel,confirm);
        return this.#collect(cmd,ctx.simMs,inv,source,port.kind==='water',args.instanceId);
      });
    } finally {
      this.#busy = false;
    }
  }

  #collect(cmd,simMs,inventory,source,water,instanceId) {
    const {hostId,portId,verb,actorId,expectedRevision} = cmd;
    const {eventId,remaining,readyAtMs=0,cooldownMs=0,mature=true} = source;
    if (!validId(eventId)) return fail('invalid_event');
    if (this.#claimed.has(eventId)) return fail('already_claimed');
    if (!positive(remaining)) return fail('depleted');
    if (!time(simMs) || !time(readyAtMs) || !time(cooldownMs) ||
        !time(simMs+cooldownMs) || simMs<readyAtMs || mature!==true) return fail('not_ready');
    const items = resolveYield(this.registry,source,water);
    if (this.itemsForCard) for (const item of items) {
      const ids=this.itemsForCard(item.id);
      if (ids.length!==1) return fail('unbound_source');
      item.id=ids[0];
    }
    if (!items.length) return fail('no_matching_source');
    const change = {hostId,portId,actorId,verb,eventId,expectedRemaining:remaining,
      remaining:remaining-1,readyAtMs:simMs+cooldownMs};
    return settleInventory(inventory,expectedRevision,()=>{
      if (water) {
        const filled = fillContainer(inventory,actorId,source.containerId,instanceId,items);
        if (!filled.ok) return filled;
      }
      const receipt = inventory.addItems(actorId,items,{
        commandId:'port/yield/'+eventId,suppressBusPublish:true,
      });
      if (!receipt.ok) return fail(receipt.code);
      if (receipt.idempotentReplay) return fail('already_claimed');
      const payload = {hostId,portId,verb,via:source.via,from:[...source.from],
        conditions:[...(source.conditions??[])],items:receipt.itemsAdded};
      if (source.via==='drop') Object.assign(payload,{where:source.where,event:source.event??'harvest'});
      const event = {eventId,type:'world.yield_collected',actorId,payload};
      if (this.commitSource(change)!==true) return fail('source_conflict');
      this.#claimed.add(eventId);
      return {ok:true,events:[event]};
    });
  }

  #fuel(cmd,ctx,fuel,confirm) {
    if (!validId(fuel?.portId) || !validId(fuel.itemId) || !positive(fuel.quantity))
      return fail('invalid_fuel');
    const slot = stockPort(ctx,fuel.portId,'fuel');
    if (!slot || slot.items.some(i=>i.id===fuel.itemId && i.instanceId)) return fail('invalid_fuel');
    const {actorId,commandId,hostId,portId,expectedRevision} = cmd;
    return settleInventory(ctx.inventory,expectedRevision,()=>{
      const key = 'port/fuel/'+JSON.stringify([actorId,commandId]);
      const receipt = ctx.inventory.removeItems(slot.owner,[{id:fuel.itemId,quantity:fuel.quantity}],
        {commandId:key,suppressBusPublish:true});
      if (!receipt.ok) return fail(receipt.code);
      if (receipt.idempotentReplay) return fail('already_committed');
      const event = {eventId:key,type:'facility.fuel_consumed',actorId,
        payload:{hostId,portId,items:receipt.itemsRemoved}};
      if (confirm && confirm(event)!==true) return fail('fuel_rejected');
      return {ok:true,events:[event]};
    });
  }

  serialize() {
    if (this.#busy || this.#disposed) throw Error('Unavailable source snapshot');
    const inv = this.transactions.inventory;
    return {version:1,sessionId:inv.sessionId,revision:inv.getRevision(),claimed:[...this.#claimed]};
  }

  restore(save) {
    const inv = this.transactions.inventory;
    if (this.#busy || this.#disposed || save?.version!==1 || save.sessionId!==inv.sessionId ||
        save.revision!==inv.getRevision() || !Array.isArray(save.claimed) ||
        !Array.from(save.claimed).every(validId) || new Set(save.claimed).size!==save.claimed.length)
      throw Error('Invalid source snapshot');
    this.#claimed = new Set(save.claimed);
  }

  dispose() {
    if (this.#busy) throw Error('Source settlement in progress');
    this.#disposed = true;
    this.#claimed.clear();
    this.readSource = this.commitSource = null;
  }
}
