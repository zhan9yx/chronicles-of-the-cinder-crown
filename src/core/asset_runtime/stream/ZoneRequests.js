import { ASSET_LOAD_PRIORITIES } from '../../../assets/LazyAssetQueue.js';
import { resolveCanonicalAssetRef } from '../../../content/packs/AssetIdAliases.js';

const fail=reason=>({ok:false,reason});
const id=s=>typeof s==='string' && s.length>0 && s.trim()===s;
const ordinal=n=>Number.isSafeInteger(n) && n>=0;
const transient=new Set([
  'camera','cameraPos','cameraPosition','cameraDistance','cameraDistanceM',
  'time','timeMs','timeSec','now','nowMs','seconds','elapsedSec','elapsedMs',
  'simMs','dtSec','frameId','hourOfDay',
]);

// Snapshot the builder's full JSON input, preserving array order and exact
// numbers. Only a builder that knows two inputs are equivalent may normalize
// them to one value upstream. In particular, never reduce the seed modulo N.
function canonical(value,parents=new Set()) {
  if (value===null || typeof value==='string' || typeof value==='boolean' || Number.isFinite(value))
    return value;
  if (typeof value!=='object' || parents.has(value)) throw TypeError('Invalid build input');
  parents.add(value);
  let result;
  if (Array.isArray(value)) {
    result=Array.from(value,v=>canonical(v,parents));
  } else {
    const proto=Object.getPrototypeOf(value);
    if (proto!==Object.prototype && proto!==null) throw TypeError('Expected plain parameters');
    const keys=Object.keys(value).filter(k=>!transient.has(k)).sort();
    result=Object.fromEntries(keys.map(k=>[k,canonical(value[k],parents)]));
  }
  parents.delete(value);
  return result;
}

function plan(rows) {
  const requests=new Map();
  for (const row of rows) {
    const {placementId,priority='normal',...build}=row;
    if (![placementId,build.packId,build.assetId].every(id) || requests.has(placementId) ||
        !(ordinal(build.lod) || id(build.lod)) || !ASSET_LOAD_PRIORITIES.includes(priority))
      throw TypeError('Invalid placement');
    const ref=resolveCanonicalAssetRef(build.packId,build.assetId);
    requests.set(placementId,{placementId,priority,key:JSON.stringify(canonical({...build,...ref}))});
  }
  return [...requests.values()].sort((a,b)=>a.placementId<b.placementId?-1:1);
}

/**
 * One session's replacement for the zone upgrade/unload path. Each row carries
 * placementId, optional priority, packId, assetId, lod and normalized build data.
 * JSON.parse(key) is the exact request for the injected pack loader. Mount only
 * successful results, using the returned placementId -> instance map.
 */
export class ZoneRequests {
  #leases;
  #zones=new Map();
  #sequence=0;
  #disposed=false;

  constructor({leases}) {
    if (typeof leases?.acquire!=='function' || typeof leases.releaseOwner!=='function')
      throw TypeError('Missing prototype leases');
    this.#leases=leases;
  }

  #close(slots) {
    const errors=[];
    for (const slot of slots) {
      if (slot.closed) continue;
      slot.closed=true;
      try {
        if (slot.lease) slot.lease.release();
        else this.#leases.releaseOwner(slot.ownerId);
      } catch (error) { errors.push(error); }
      slot.lease=null;
    }
    if (errors.length) throw new AggregateError(errors,'Failed to release placements');
  }

  async #open(slot) {
    if (slot.closed) return;
    const lease=await this.#leases.acquire(slot.key,slot.ownerId,slot.priority);
    if (slot.closed) lease.release();
    else slot.lease=lease;
  }

  async #activate(zoneId,zone,fresh) {
    try {
      await Promise.all(fresh.map(slot=>this.#open(slot)));
    } catch (error) {
      if (this.#zones.get(zoneId)!==zone) return fail('stale_revision');
      zone.failed=true;
      this.#close(fresh);
      return fail(error?.code ?? 'load_failed');
    }
    if (this.#zones.get(zoneId)!==zone) return fail('stale_revision');
    for (const slot of fresh) slot.active=true;
    return {ok:true};
  }

  async sync(zoneId,revision,rows) {
    if (this.#leases.disposed) this.dispose();
    if (this.#disposed) return fail('disposed');
    if (!id(zoneId) || !ordinal(revision) || !Array.isArray(rows)) return fail('invalid_request');
    const previous=this.#zones.get(zoneId);
    if (previous && revision<previous.revision) return fail('stale_revision');
    let requests;
    try { requests=plan(rows); }
    catch { return fail('invalid_placement'); }
    if (previous?.revision===revision) {
      if (previous.slots.size!==requests.length ||
          requests.some(r=>previous.slots.get(r.placementId)?.key!==r.key)) return fail('revision_conflict');
    }
    const zone=previous?.revision===revision && !previous.failed ? previous :
      this.#replace(zoneId,revision,requests,previous);
    if (!zone.ready) return fail('busy');
    const status=await zone.ready;
    if (this.#leases.disposed) this.dispose();
    if (this.#zones.get(zoneId)!==zone) return fail('stale_revision');
    if (!status.ok) return status;
    // Give each consumer its own map. Only the slots own the lease handles.
    const instances=new Map();
    for (const [id,slot] of zone.slots) instances.set(id,slot.lease.instance);
    return {ok:true,instances};
  }

  #replace(zoneId,revision,requests,previous) {
    const zone={revision,slots:new Map()}, fresh=[];
    for (const request of requests) {
      const {placementId,key}=request;
      const old=previous?.slots.get(placementId);
      if (old?.active && old.key===key) {
        zone.slots.set(placementId,old);
      } else {
        // A new owner even on immediate re-entry with the same revision.
        const ownerId=JSON.stringify(['zone',zoneId,placementId,++this.#sequence]);
        const slot={...request,ownerId};
        zone.slots.set(placementId,slot);
        fresh.push(slot);
      }
    }
    this.#zones.set(zoneId,zone);
    // Join shared work before withdrawing old waiters, including placement swaps.
    zone.ready=this.#activate(zoneId,zone,fresh);
    if (previous) {
      this.#close([...previous.slots.values()].filter(slot=>zone.slots.get(slot.placementId)!==slot));
    }
    return zone;
  }

  unload(zoneId) {
    const zone=this.#zones.get(zoneId);
    if (!zone) return false;
    this.#zones.delete(zoneId);
    this.#close(zone.slots.values());
    return true;
  }

  dispose() {
    if (this.#disposed) return;
    this.#disposed=true;
    const slots=[...this.#zones.values()].flatMap(zone=>[...zone.slots.values()]);
    this.#zones.clear();
    this.#close(slots);
  }
}
