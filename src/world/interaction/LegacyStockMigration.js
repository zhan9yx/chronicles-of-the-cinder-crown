import { normalizeIncomingItemSpec } from '../../domain/inventory/InventoryService.js';
import { fitItem } from './AtomicSpec.js';

const active = new WeakSet();
const id = s => typeof s==='string' && !!s && s===s.trim() && s.length<=256;
const count = n => Number.isSafeInteger(n) && n>0;
const fail = reason => ({ok:false,reason});

function belongsTo(row,hostId,containerId) {
  return (row.hostId===undefined || row.hostId===hostId) &&
    (row.containerId===undefined || row.containerId===containerId) &&
    (row.owner===undefined || row.owner===containerId) &&
    (row.ownerId===undefined || row.ownerId===containerId);
}

function source(save,hostId) {
  // Accept a controller snapshot or one of its container records. Never match by suffix.
  if ('containers' in save && (save.version!==1 || !Array.isArray(save.containers))) return null;
  const rows = save.containers ?? [save];
  const matches = rows.filter(c=>c.containerId===hostId ||
    (id(c.buildingId) && c.containerId===c.buildingId+'::'+hostId));
  if (matches.length!==1) return null;
  const [c] = matches;
  if (!belongsTo(c,hostId,c.containerId) || !count(c.capacitySlots) ||
      (c.profile && c.profile.slots!==c.capacitySlots) ||
      !Array.isArray(c.items) || c.items.length>c.capacitySlots) return null;
  return c;
}

function destinations(inventory,hostId,ports,inspect,capacity) {
  const targets = [];
  let slots = 0;
  const seen = new Set();
  for (const p of ports) {
    if (!id(p.id) || seen.has(p.id)) return null;
    seen.add(p.id);
    if (p.kind!=='storage') continue;
    const view = inspect(hostId,p.id);
    const bound = view?.port;
    // AtomicTransfer owns the address. Verify it before writing to a host-only account.
    if (bound?.id!==p.id || bound.kind!=='storage' || bound.node!==p.node ||
        bound.socket!==p.socket || !count(p.slots) || bound.slots!==p.slots ||
        JSON.stringify(bound.accepts)!==JSON.stringify(p.accepts) ||
        view.owner!=='port/'+JSON.stringify([hostId,p.id]) || !inventory.hasActor(view.owner) ||
        inventory.getCapacity(view.owner).maxSlots!==p.slots ||
        JSON.stringify(view.items)!==JSON.stringify(inventory.getInventory(view.owner))) return null;
    slots += p.slots;
    targets.push({port:bound,owner:view.owner});
  }
  if (slots!==capacity) return null;
  return targets.sort((a,b)=>a.port.id<b.port.id ? -1 : 1);
}

function resolveEntry(row,container,hostId,resolveItem) {
  if (!row || !id(row.itemId) || !count(row.quantity) ||
      (row.id!==undefined && row.id!==row.itemId) ||
      !belongsTo(row,hostId,container.containerId)) return null;
  const mapped = resolveItem(structuredClone(row));
  const itemId = typeof mapped==='string' ? mapped : mapped?.id ?? mapped?.itemId;
  if (!id(itemId) || (mapped.quantity!==undefined && mapped.quantity!==row.quantity) ||
      !belongsTo(mapped,hostId,container.containerId)) return null;
  // A resolver may recover missing detail, but cannot replace a recorded instance.
  const item = {id:itemId,quantity:row.quantity};
  for (const key of ['instanceId','durability','metadata','quality']) {
    if (row[key]!==undefined && mapped[key]!==undefined &&
        JSON.stringify(row[key])!==JSON.stringify(mapped[key])) return null;
    item[key] = row[key] ?? mapped[key];
  }
  if ((item.instanceId!==undefined && !id(item.instanceId)) ||
      (item.quality!==undefined && (!id(item.quality) ||
        (item.metadata?.quality!==undefined && item.metadata.quality!==item.quality)))) return null;
  const normalized = normalizeIncomingItemSpec(item);
  return normalized.ok ? normalized.entry : null;
}

// Let the real inventory decide stack limits, weight and unique-instance rules.
function place(inventory,plans,instances,initialRevision,key) {
  let revision = initialRevision;
  function fill(entry,targets,split) {
    let remaining = entry.quantity;
    for (const {owner} of targets) {
      let quantity = remaining;
      while (quantity>0) {
        const result = inventory.addItems(owner,[{...entry,quantity}],{
          commandId:revision===initialRevision ? key : undefined,
          expectedRevision:revision,suppressBusPublish:true,
        });
        if (!result.ok) {
          if (result.code!=='INVENTORY_FULL') return fail(result.code);
          if (!split) break;
          quantity = Math.floor(quantity/2);
          continue;
        }
        if (result.idempotentReplay || result.committedRevision!==revision+1) return fail('stale');
        for (const item of result.addedEntries) {
          if (!item.instanceId || entry.instanceId) continue;
          if (instances.has(item.instanceId)) return fail('duplicate_instance');
          instances.add(item.instanceId);
        }
        revision++;
        remaining -= quantity;
        quantity = Math.min(quantity,remaining);
      }
      if (!remaining) return {ok:true};
    }
    return fail('capacity');
  }
  for (const {entry,targets} of plans) {
    // Keep a stack intact if any port can hold it. Split unbounded legacy stacks
    // only after every whole-stack attempt has failed without changing inventory.
    let result = fill(entry,targets,false);
    if (result.reason==='capacity' && entry.quantity>1) result = fill(entry,targets,true);
    if (!result.ok) return result;
  }
  return {ok:true};
}

/**
 * Host-only, synchronous import. resolveItem(legacyRow) returns a canonical item
 * ID or inventory entry, or null when identity is uncertain. Persist value.legacy,
 * value.receipt and the inventory together. Pass the saved receipt on later loads.
 */
export function migrateLegacyStock({inventory,legacy,hostId,ports,inspect,lookupItem,resolveItem,receipt}) {
  if (receipt!=null) return fail('already_migrated');
  if (!inventory || typeof inventory!=='object' || inventory.disposed || !id(hostId) || !Array.isArray(ports))
    return fail('invalid_migration');
  if (active.has(inventory)) return fail('busy');
  active.add(inventory);
  let rollback;
  try {
    const next = structuredClone(legacy);
    const container = source(next,hostId);
    if (!container) return fail('invalid_source');
    const {containerId,capacitySlots} = container;
    const key = 'legacy-stock/'+JSON.stringify([hostId,containerId]);
    const before = inventory.createSavepoint();
    if (before.receiptKeys.has(key)) return fail('already_migrated');
    const drawers = destinations(inventory,hostId,ports,inspect,capacitySlots);
    if (!drawers) return fail('invalid_destination');
    // InventoryService detects duplicates within one account. Reserve known IDs
    // across all owners and cabinets, then check generated IDs at insertion time.
    const instances = new Set();
    for (const {slots} of before.containers.values()) {
      for (const slot of slots) if (slot.instanceId) instances.add(slot.instanceId);
    }
    for (const other of next.containers??[]) {
      if (other===container) continue;
      for (const row of other.items) if (row.instanceId) instances.add(row.instanceId);
    }
    const plans = [];
    for (const row of container.items) {
      const entry = resolveEntry(row,container,hostId,resolveItem);
      if (!entry) return fail('unresolved_item');
      if (entry.instanceId) {
        if (instances.has(entry.instanceId)) return fail('duplicate_instance');
        instances.add(entry.instanceId);
      }
      const item = lookupItem(entry.id);
      if (!item) return fail('unknown_item');
      const targets = drawers.filter(({port})=>fitItem(port,item).ok);
      if (!targets.length) return fail('tag');
      plans.push({entry,targets});
    }
    // Reserve scarce compatible slots first. Equal choices retain legacy order.
    plans.sort((a,b)=>a.targets.length-b.targets.length);
    if (inventory.getRevision()!==before.revision) return fail('stale');
    rollback = before;
    const placed = place(inventory,plans,instances,before.revision,key);
    if (!placed.ok) return placed;
    container.items = [];
    const proof = {version:1,hostId,containerId,revision:inventory.getRevision()};
    rollback = null;
    return {ok:true,value:{legacy:next,receipt:proof}};
  } catch {
    return fail('invalid_migration');
  } finally {
    if (rollback) inventory.rollbackToSavepoint(rollback);
    active.delete(inventory);
  }
}
