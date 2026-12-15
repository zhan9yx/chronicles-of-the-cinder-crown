import { worldRegistry } from '../../content/world_registry/index.js';

// Reverse index for encounter drops, harvests, vendors, recipes and narrative evidence.
// Multiple routes are alternatives. Every ingredient within a recipe is required.
export function sourcesFor({via,from,where,event='harvest',conditions=[]},registry=worldRegistry) {
  if (!Array.isArray(from) || !from.length || !Array.isArray(conditions)) return [];
  const available=new Set(from), flags=new Set(conditions);
  return registry.all().filter(row=>row.sources?.some(source=>
    source.via===via && source.from.every(key=>available.has(key)) &&
    (via!=='drop' || (where===source.where && event===(source.event??'harvest'))) &&
    (source.conditions??[]).every(flag=>flags.has(flag))));
}

// Called by an authoritative encounter after resolving the event, never by dialogue text.
// A single receipt commits the entire yield. Prices, crafting and quest rewards retain their owners.
export function collectWorldYield(inventory,actorId,event) {
  const {eventId,via,from}=event;
  if (!inventory.hasActor(actorId) || !['drop','gather'].includes(via) ||
      typeof eventId!=='string' || !eventId.trim() || !Array.isArray(from) || from.length!==1)
    throw Error('Invalid world yield');
  const items=sourcesFor(event).map(row=>({id:row.id,quantity:1}));
  if (!items.length) return {ok:false,reason:'no_matching_source'};
  return inventory.addItems(actorId,items,{commandId:'world_yield_'+JSON.stringify([actorId,eventId])});
}
