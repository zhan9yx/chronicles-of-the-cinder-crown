import { distanceLevel, wantsInterior } from '../../core/asset_runtime/AssetCadence.js';

const name=id=>typeof id==='string' && id.trim().length>0;
const compare=(a,b)=>a<b?-1:a>b?1:0;

// Distances are to the nearest face, not sector centres. The host explicitly
// pins the next landing and retreat while a transfer is in progress.
export function planResidency({cells,distances,visible=[],occupied=[],pinned=[],previous=[],caps}) {
  if (![cells,visible,occupied,pinned,previous].every(Array.isArray) || !distances ||
      !(distances instanceof Map || [Object.prototype,null].includes(Object.getPrototypeOf(distances))))
    throw TypeError('Invalid residency input');
  const remaining=[caps?.near,caps?.mid,caps?.far];
  if (!remaining.every(n=>Number.isSafeInteger(n) && n>=0)) throw RangeError('Invalid residency caps');
  const lots=new Map(),prior=new Map(),requests=[],blocked=[];
  for (const cell of cells) {
    if (!name(cell?.id) || !name(cell.module) || lots.has(cell.id)) throw TypeError('Invalid residency cell');
    lots.set(cell.id,cell);
  }
  for (const row of previous) {
    if (!name(row?.id) || prior.has(row.id)) throw TypeError('Invalid previous request');
    prior.set(row.id,row);
  }
  const candidates=[],seen=new Set();
  for (const [priority,ids] of [occupied,pinned,visible].entries()) for (const id of ids) {
    if (!name(id)) throw TypeError('Invalid residency address');
    if (seen.has(id)) continue;
    seen.add(id);
    const critical=priority<2,cell=lots.get(id);
    if (!cell) {
      if (critical) blocked.push(id);
      continue;
    }
    const d=distances instanceof Map?distances.get(id):distances[id];
    if (!(critical && d===undefined) && !(Number.isFinite(d) && d>=0))
      throw TypeError('Invalid cell distance');
    const prev=prior.get(id);
    const loaded=prev?.module===cell.module && prev.interior===true;
    candidates.push({id,module:cell.module,d:d ?? 0,critical,priority,loaded});
  }
  candidates.sort((a,b)=>a.priority-b.priority || a.d-b.d || Number(b.loaded)-Number(a.loaded) ||
    compare(a.id,b.id));
  for (const {id,module,d,critical,loaded} of candidates) {
    let lod=critical?0:distanceLevel(d);
    // A nonessential silhouette can be demoted or culled. A collision-bearing
    // interior must remain near, or the caller must delay the transfer.
    if (!critical) while (lod<3 && !remaining[lod]) lod++;
    if (lod>2 || !remaining[lod]) {
      if (critical) blocked.push(id);
      continue;
    }
    remaining[lod]--;
    requests.push({id,module,lod,interior:critical || lod===0 && wantsInterior(d,loaded)});
  }
  return {requests,blocked:blocked.sort()};
}
