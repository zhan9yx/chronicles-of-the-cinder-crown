import { complexCell } from '../architecture/ComplexPlan.js';

const identifier=v=>typeof v==='string' && v.trim().length>0;
const record=v=>v && [null,Object.prototype].includes(Object.getPrototypeOf(v));
const fail=reason=>({ok:false,reason});
const fields=(row,keys)=>record(row) && Object.keys(row).every(key=>keys.includes(key));

// Service owners persist their own balances, quests and grants. A change
// references them by ID only. No object payloads or executable strategies.
function readRefs(refs) {
  if (Array.isArray(refs)) {
    const ids=Array.from(refs);
    if (!ids.every(identifier) || new Set(ids).size!==ids.length) return null;
    return Object.freeze(ids);
  }
  if (!record(refs)) return null;
  const keys=Object.keys(refs).sort();
  if (!keys.every(k=>identifier(k) && identifier(refs[k]) &&
      !['__proto__','constructor','prototype'].includes(k))) return null;
  return Object.freeze(Object.fromEntries(keys.map(k=>[k,refs[k]])));
}

// The outer revision binds the layout. Each room's own monotone revision
// belongs to its service and is independent of changes to the layout.
export function restoreSiteChanges({plan,siteId,seed,snapshot}) {
  if (!identifier(siteId) || !(identifier(seed) || Number.isSafeInteger(seed))) throw TypeError('Invalid site identity');
  if (!fields(snapshot,['siteId','planId','revision','changes'])) return fail('invalid_snapshot');
  if (snapshot.siteId!==siteId || snapshot.planId!==plan.id) return fail('wrong_site');
  if (snapshot.revision!==plan.revision) return fail('stale_plan');
  return readChanges(snapshot,plan,seed);
}

// Missing modules are allowed during restore. Check the wire format and
// service references now, defer lot bounds and pin membership until remount.
export function readDormantSite(snapshot) {
  if (!fields(snapshot,['siteId','planId','revision','changes']) ||
      !identifier(snapshot.siteId) || !identifier(snapshot.planId) ||
      !Number.isSafeInteger(snapshot.revision) || snapshot.revision<1) return fail('invalid_snapshot');
  return readChanges(snapshot);
}

function readChanges(snapshot,plan,seed) {
  const {siteId,planId}=snapshot;
  if (!Array.isArray(snapshot.changes) || (plan && snapshot.changes.length>plan.count)) return fail('invalid_changes');
  const rows=new Map(),rooms=new Set();
  for (const row of snapshot.changes) {
    if (!fields(row,['group','index','pin','roomId','revision','serviceRefs']) ||
        !Number.isSafeInteger(row.revision) || row.revision<0) return fail('invalid_change');
    const {group,index,pin,roomId,revision}=row;
    if (roomId!==undefined && (!identifier(roomId) || rooms.has(roomId))) return fail('invalid_room');
    if (roomId!==undefined) rooms.add(roomId);
    if (pin===undefined && roomId===undefined && row.serviceRefs===undefined) return fail('empty_change');
    const serviceRefs=readRefs(row.serviceRefs===undefined?{}:row.serviceRefs);
    if (!serviceRefs) return fail('invalid_references');
    if (pin===undefined && roomId===undefined && !Object.keys(serviceRefs).length) return fail('empty_change');
    if (!identifier(group) || (pin!==undefined && !identifier(pin)) ||
        !Array.isArray(index) || index.length!==3 ||
        !Array.from(index).every(n=>Number.isSafeInteger(n) && n>=0)) return fail('invalid_address_or_pin');
    let cell;
    try {
      cell=plan?complexCell(plan,group,index,{siteId,seed,pin}):
        {id:JSON.stringify([siteId,planId,group,...index]),index:Object.freeze([...index])};
    } catch (e) {
      if (!(e instanceof TypeError)) throw e;
      return fail('invalid_address_or_pin');
    }
    if (rows.has(cell.id)) return fail('duplicate_address');
    rows.set(cell.id,Object.freeze({group,index:cell.index,...(pin===undefined?{}:{pin}),
      ...(roomId===undefined?{}:{roomId}),revision,serviceRefs}));
  }
  const ids=[...rows.keys()].sort();
  const changes=Object.freeze(ids.map(id=>rows.get(id)));
  const pins=Object.freeze(Object.fromEntries(ids.filter(id=>rows.get(id).pin!==undefined)
    .map(id=>[id,rows.get(id).pin])));
  return {ok:true,changes,pins};
}
