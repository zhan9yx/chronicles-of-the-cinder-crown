import { fitItem, readAtomicSpec, visibleKinds } from './AtomicSpec.js';

const validId = id => typeof id === 'string' && id.length > 0 && id.trim() === id;

/** Project a host-only inventory snapshot into public, serializable attachment data. */
export function projectMounts(host,inspect,lookupItem) {
  const {id:hostId,entry} = host;
  const rows = [];
  const ports = readAtomicSpec(entry)?.ports ?? [];
  for (const port of ports) {
    if (!visibleKinds.includes(port.kind)) continue;
    try {
      const snapshot = inspect(hostId,port.id);
      const bound = snapshot?.port;
      if (bound && (bound.id !== port.id || bound.kind !== port.kind || bound.node !== port.node)) continue;
      const items = snapshot?.items;
      if (!Array.isArray(items) || items.length !== 1) continue;
      const {id:itemId,instanceId,quantity} = items[0];
      if (quantity !== 1 || !validId(itemId) || (instanceId !== undefined && !validId(instanceId))) continue;

      // Use the declared port and current catalog pose, never the host's world transform.
      const fit = fitItem(port,lookupItem(itemId));
      if (!fit.ok || !fit.localMatrix.every(Number.isFinite)) continue;
      const row = {hostId,portId:port.id,node:port.node ?? null,itemId,localMatrix:fit.localMatrix};
      if (instanceId !== undefined) row.instanceId = instanceId;
      rows.push(row);
    } catch {
      // A missing snapshot or catalog entry only hides this port.
      continue;
    }
  }
  return rows;
}
