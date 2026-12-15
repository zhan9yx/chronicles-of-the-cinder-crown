// A passport identifies a whole lot. InventoryService reserves instanceId for
// indivisible units. Adapt only at character hydration, never on trade commands.
import { needsIndividualSlot, normalizeIncomingItemSpec } from './InventoryService.js';

const lotKey='portableStackId';

export function toSessionInventory(entries,catalog={}) {
  if (!Array.isArray(entries)) return [];
  const seen=new Set();
  return entries.map(raw=>{
    if (raw?.metadata?.[lotKey]!==undefined) throw Error('Reserved portable metadata');
    if (!raw || raw.instanceId==null) return raw;
    const instanceId=raw.instanceId;
    if (typeof instanceId!=='string' || !instanceId.trim() || seen.has(instanceId.trim()))
      throw Error('Invalid or duplicate portable identity');
    seen.add(instanceId.trim());
    if (raw.quantity===1) return raw;
    const {instanceId:lot,...stack}=raw;
    const norm=normalizeIncomingItemSpec(stack);
    if (!norm.ok) throw Error(norm.reason);
    const {id,metadata}=norm.entry;
    if (needsIndividualSlot(norm.entry,catalog[id]) || raw.dyeChannels ||
        raw.affixIds?.length || raw.mechanicAffixIds?.length)
      throw Error('Invalid portable stack '+id);
    return {...stack,metadata:{...metadata,[lotKey]:lot}};
  });
}

// Only an identity in this character's source record may be reattached.
// One portable lot can span several local slots after capacity-based splits.
export function toCharacterInventory(slots,previous=[]) {
  const lots=new Map((previous??[]).filter(r=>r?.instanceId).map(r=>[r.instanceId,r]));
  const restored=new Map();
  const result=[];
  for (const slot of slots) {
    const row=structuredClone(slot);
    const key=row.metadata?.[lotKey];
    if (key===undefined) {
      result.push(row);
      continue;
    }
    delete row.metadata[lotKey];
    if (!Object.keys(row.metadata).length) delete row.metadata;
    const original=lots.get(key);
    if (row.instanceId!==undefined || !original || original.id!==row.id) {
      result.push(row);
      continue;
    }
    const prior=restored.get(key);
    if (prior) {
      if (JSON.stringify(prior.metadata)!==JSON.stringify(row.metadata)) {
        result.push(row);
        continue;
      }
      prior.quantity+=row.quantity;
      continue;
    }
    const item={...structuredClone(original),...row,instanceId:key};
    restored.set(key,item);
    result.push(item);
  }
  return result;
}
