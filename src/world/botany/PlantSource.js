import { computeDeterministicHash128 } from '../../core/IdentityIds.js';
import { validId } from '../interaction/StationRecipes.js';

const fail = reason => ({ok:false,reason});
const count = n => Number.isSafeInteger(n) && n>=0;
const positive = n => count(n) && n>0;
const time = n => Number.isFinite(n) && n>=0 && n<=Number.MAX_SAFE_INTEGER;
const digest = parts => computeDeterministicHash128(JSON.stringify(parts));
const actorOf = ctx => ctx?.actor?.actorId ?? ctx?.actor?.id;
const actorIdValid = id => validId(id) && !id.startsWith('port/');
const address = (host,port) => JSON.stringify([host,port]);
const siteFields = ['worldId','generatorVersion','regionId','placementId','hostId','portId',
  'via','from','conditions','itemId','durability','portions','matureAtMs','cooldownMs','regrowMs','requiresCut'];
const stateFields = ['key','placementId','generation','durability','remaining','readyAtMs'];
const damageFields = ['hostId','portId','actorId','generation','expectedDurability','amount'];
const changeFields = ['hostId','portId','actorId','verb','eventId','expectedRemaining','remaining','readyAtMs'];

function record(value,fields) {
  return value && Object.getPrototypeOf(value)===Object.prototype && Reflect.ownKeys(value).every(k=>{
    const d = Object.getOwnPropertyDescriptor(value,k);
    return fields.includes(k) && d.enumerable && 'value' in d;
  });
}

function dense(value) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value)!==Array.prototype ||
      Reflect.ownKeys(value).length!==value.length+1) return false;
  for (let i=0; i<value.length; i++) {
    const d = Object.getOwnPropertyDescriptor(value,i);
    if (!d?.enumerable || !('value' in d)) return false;
  }
  return true;
}

function initial(site,generation=0,readyAtMs=site.matureAtMs) {
  return {generation,durability:site.durability,remaining:site.portions,readyAtMs};
}

function compile(raw) {
  if (!record(raw,siteFields)) throw TypeError('Invalid plant fields');
  const {worldId,generatorVersion,regionId,placementId,hostId=placementId,portId,
    via='gather',from,itemId,conditions=[],durability,portions,matureAtMs=0,
    cooldownMs=0,regrowMs,requiresCut=false} = raw;
  if (![worldId,regionId,placementId,hostId,portId,itemId].every(validId) ||
      !positive(generatorVersion) || !positive(durability) || !positive(portions) ||
      ![matureAtMs,cooldownMs,regrowMs].every(time) || regrowMs===0 ||
      typeof requiresCut!=='boolean' || via!=='gather' || !dense(from) || from.length!==1 || !validId(from[0]) ||
      !dense(conditions) || !conditions.every(validId) || new Set(conditions).size!==conditions.length)
    throw TypeError('Invalid plant site');

  // A port is a routing address. Rebinding the same placement must neither
  // rename the yield nor invalidate a save with unchanged growth rules.
  const identity = digest([worldId,generatorVersion,regionId,placementId]);
  const key = digest([identity,from,itemId,conditions,durability,portions,
    matureAtMs,cooldownMs,regrowMs,requiresCut]);
  const site = {identity,key,placementId,hostId,portId,from:[...from],itemId,conditions:[...conditions],
    durability,portions,matureAtMs,cooldownMs,regrowMs,requiresCut,reads:new Map()};
  site.state = initial(site);
  return site;
}

// readyAtMs is an absolute maturity/cooldown deadline while stocked, and the
// next growth deadline while empty. No elapsed frames or visual instances.
function stateAt(site,now) {
  const s = site.state;
  return !s.remaining && now>=s.readyAtMs ? initial(site,s.generation+1,s.readyAtMs) : s;
}

function validState(site,row,now) {
  if (row.placementId!==site.placementId) return false;
  const {generation:g,durability:d,remaining:r,readyAtMs:t} = row;
  if (!count(g) || !count(d) || !count(r) || d>site.durability || r>site.portions ||
      !time(t) || t<site.matureAtMs || (site.requiresCut ? r<site.portions && d>0 : r>0 && d===0))
    return false;
  // A loaded live source cannot be rewound independently of the other
  // receipts. Loading an earlier game uses a fresh host and its paired save.
  const prev = site.state;
  if (g<prev.generation || (g===prev.generation &&
      (d>prev.durability || r>prev.remaining || t<prev.readyAtMs))) return false;
  const earliest = g===0 ? site.matureAtMs : site.matureAtMs+site.regrowMs;
  if (g>0 && now<earliest) return false;
  if (r<site.portions) {
    const delay = r===0 ? site.regrowMs : site.cooldownMs;
    if (now<earliest || t<earliest+delay || t>now+delay) return false;
    return r>0 || (count(g+1) && t>now);
  }
  if (g===0) return t===site.matureAtMs && (now>=t || d===site.durability);
  return t>=earliest && t<=now;
}

function matches(ctx,cmd) {
  const {session,host,port} = ctx;
  return actorOf(ctx)===cmd.actorId && host?.id===cmd.hostId &&
    port?.id===cmd.portId && port.kind==='resource' &&
    (session==null || (session.phase==='Active' && session.actorId===cmd.actorId &&
      session.hostId===cmd.hostId && session.portId===cmd.portId));
}

// Borrow the live reservation for the duration of the synchronous read.
// PortLease remains the sole lock owner, including on rollback or disconnect.
function occupied(site,ctx) {
  for (const read of site.reads.values()) {
    if (read.session?.phase==='Active' && read.session!==ctx.session) return true;
  }
  return false;
}

/**
 * Host-side, one site per interactive placement. Bind hostId (defaults to
 * placementId) and portId to a resource port. Each site supplies worldId,
 * generatorVersion, regionId, placementId, from:[habitatId], itemId (world
 * card), durability, portions and regrowMs. Optional conditions narrow the
 * route. matureAtMs is absolute and cooldownMs separates successive portions.
 * Both default to zero. requiresCut unlocks harvest at zero durability.
 * Otherwise destroying the plant loses its remaining crop.
 *
 * authorize(cmd,ctx) must synchronously approve the actor, reach and any
 * damage amount. The host supplies ctx.actor, host, port, simMs and optional
 * active PortLease session. Damage takes {hostId,portId,actorId,generation,
 * expectedDurability,amount}. Only ResourceActions should call commitSource.
 * Save alongside its receipts and inventory. Live leases never enter a save.
 */
export function createPlantSource({sites,authorize}) {
  if (!dense(sites) || typeof authorize!=='function') throw TypeError('Expected plant sites and authority');
  const ports = new Map(), plants = new Map(), identities = new Set();
  for (const raw of sites) {
    const site = compile(raw);
    const port = address(site.hostId,site.portId);
    if (ports.has(port) || identities.has(site.identity)) throw TypeError('Duplicate plant placement or port');
    identities.add(site.identity);
    ports.set(port,site);
    plants.set(site.key,site);
  }
  const order = [...plants.keys()].sort();
  const dormant = new Set();
  let clock = 0, nextGrowth = Infinity, busy = false, disposed = false;

  function run(fn,refusal) {
    if (disposed || busy) return refusal===undefined ? fail(disposed?'disposed':'busy') : refusal;
    busy = true;
    try { return fn(); }
    catch { return refusal===undefined ? fail('invalid_input') : refusal; }
    finally { busy = false; }
  }

  function allowed(cmd,ctx) {
    if (!matches(ctx,cmd)) return false;
    try {
      const decision = authorize(Object.freeze(cmd),ctx);
      if (decision instanceof Promise) decision.catch(()=>{});
      return decision===true && matches(ctx,cmd);
    } catch { return false; }
  }

  function install(site,state) {
    site.state = state;
    site.reads.clear();
    if (state.remaining) dormant.delete(site);
    else {
      dormant.add(site);
      nextGrowth = Math.min(nextGrowth,state.readyAtMs);
    }
  }

  // Only scan sleeping sites when a deadline is due. Missing whole regions
  // for days still replenishes a plant once, without banking extra harvests.
  function tick(now) {
    clock = now;
    if (now<nextGrowth) return;
    nextGrowth = Infinity;
    for (const site of dormant) {
      if (site.state.readyAtMs<=now) install(site,stateAt(site,now));
      else nextGrowth = Math.min(nextGrowth,site.state.readyAtMs);
    }
  }

  function advance(simMs) {
    return run(()=>{
      if (!time(simMs) || simMs<clock) return fail('invalid_time');
      tick(simMs);
      return {ok:true};
    });
  }

  // Only a host action can opt into cutting the final fibre as part of a
  // gather. Never cut it before the inventory and the world card agree.
  function readSource(hostId,portId,verb,ctx,finishCut=false) {
    return run(()=>{
      const actorId = actorOf(ctx), now = ctx?.simMs;
      if (verb!=='gather' || ![hostId,portId].every(validId) || !actorIdValid(actorId) ||
          !time(now) || now<clock) return null;
      const site = ports.get(address(hostId,portId));
      if (!site || occupied(site,ctx)) return null;
      site.reads.delete(actorId);
      const {generation,durability,remaining,readyAtMs} = stateAt(site,now);
      const cmd = {hostId,portId,actorId,verb,generation};
      if (!allowed(cmd,ctx) || ctx.simMs!==now) return null;
      const cut = site.requiresCut && durability===1 && finishCut===true;
      const mature = remaining>0 && now>=readyAtMs && (!site.requiresCut || durability===0 || cut);
      const eventId = 'plant/'+site.identity+'/'+generation+'/'+remaining;
      const cooldownMs = remaining===1 ? site.regrowMs : site.cooldownMs;
      if (mature) {
        // Optimistic reads are not locks. A full bag or unmatched world card
        // skips commit entirely. Drop those references at the synchronous boundary.
        const read = {cmd,ctx,session:ctx.session,now,eventId,remaining,cooldownMs,cut};
        site.reads.set(actorId,read);
        queueMicrotask(()=>{
          if (site.reads.get(actorId)===read) site.reads.delete(actorId);
        });
      }
      return {via:'gather',from:[...site.from],conditions:[...site.conditions],itemId:site.itemId,
        eventId,remaining,readyAtMs,cooldownMs,mature,generation,durability};
    },null);
  }

  function commitSource(change) {
    return run(()=>{
      if (!record(change,changeFields)) return false;
      const {hostId,portId,actorId,verb,eventId,expectedRemaining,remaining,readyAtMs} = change;
      if (verb!=='gather' || ![hostId,portId].every(validId)) return false;
      const site = ports.get(address(hostId,portId));
      const read = site?.reads.get(actorId);
      if (!read || eventId!==read.eventId || expectedRemaining!==read.remaining ||
          remaining!==expectedRemaining-1) return false;
      site.reads.delete(actorId);
      const {cmd,ctx,now,cooldownMs} = read;
      if (now<clock || !time(readyAtMs) || readyAtMs!==now+cooldownMs ||
          (cooldownMs>0 && readyAtMs<=now) || (!remaining && !count(cmd.generation+1)) ||
          ctx.session!==read.session || ctx.simMs!==now || !allowed(cmd,ctx) || ctx.simMs!==now) return false;
      const state = stateAt(site,now);
      if (state.generation!==cmd.generation || state.remaining!==expectedRemaining) return false;
      tick(now);
      install(site,{...state,durability:read.cut?0:state.durability,remaining,readyAtMs});
      return true;
    },false);
  }

  // The pair (generation, expectedDurability) changes on every accepted hit.
  function damage(cmd,ctx) {
    return run(()=>{
      if (!record(cmd,damageFields)) return fail('invalid_command');
      const {hostId,portId,actorId,generation,expectedDurability,amount} = cmd;
      if (![hostId,portId].every(validId) || !actorIdValid(actorId) || !count(generation) ||
          !positive(expectedDurability) || !positive(amount)) return fail('invalid_command');
      const now = ctx?.simMs;
      if (!time(now) || now<clock) return fail('invalid_time');
      const site = ports.get(address(hostId,portId));
      if (!site || occupied(site,ctx) || !allowed({...cmd,verb:'damage'},ctx) || ctx.simMs!==now)
        return fail('denied');
      const state = stateAt(site,now);
      if (generation!==state.generation || expectedDurability!==state.durability) return fail('stale');
      if (!state.remaining || now<state.readyAtMs) return fail('not_ready');
      const next = {...state,durability:Math.max(0,state.durability-amount)};
      if (!next.durability && !site.requiresCut) {
        next.remaining = 0;
        next.readyAtMs = now+site.regrowMs;
        if (!time(next.readyAtMs) || next.readyAtMs<=now || !count(generation+1)) return fail('overflow');
      }
      tick(now);
      install(site,next);
      return {ok:true,...next};
    });
  }

  function serialize() {
    return run(()=>({version:1,simMs:clock,sites:order.map(key=>{
      const {placementId,state} = plants.get(key);
      return {key,placementId,...state};
    })}));
  }

  function restore(raw) {
    return run(()=>{
      if (!record(raw,['version','simMs','sites']) || raw.version!==1 || !time(raw.simMs) ||
          raw.simMs<clock || !dense(raw.sites) || raw.sites.length!==plants.size) return fail('invalid_snapshot');
      const next = new Map();
      for (const row of raw.sites) {
        if (!record(row,stateFields)) return fail('invalid_snapshot');
        const site = plants.get(row.key);
        if (!site || next.has(site) || !validState(site,row,raw.simMs)) return fail('invalid_snapshot');
        const {generation,durability,remaining,readyAtMs} = row;
        next.set(site,{generation,durability,remaining,readyAtMs});
      }
      clock = raw.simMs;
      nextGrowth = Infinity;
      for (const [site,state] of next) install(site,state);
      return {ok:true};
    });
  }

  function dispose() {
    if (busy) return fail('busy');
    disposed = true;
    for (const site of plants.values()) site.reads.clear();
    plants.clear();
    ports.clear();
    dormant.clear();
    order.length = 0;
    authorize = null;
    return {ok:true};
  }

  function inspect(hostId,portId) {
    const site = ports.get(address(hostId,portId));
    if (!site || disposed || busy) return null;
    return {...site.state,identity:site.identity};
  }

  return {readSource,commitSource,damage,advance,inspect,serialize,restore,dispose};
}
