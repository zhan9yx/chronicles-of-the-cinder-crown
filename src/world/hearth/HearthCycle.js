// Host reducer. Only projection crosses the room boundary. FacilityActions
// owns the switch and ResourceActions owns the debit, including replay.
const fail = reason => ({ok:false,reason});
const id = s => typeof s==='string' && s.length>0 && s===s.trim();
const commandKey = s => id(s) && s.length<=256;
const port = s => typeof s==='string' && /^[a-z][a-z0-9_]{0,95}$/.test(s);
const count = n => Number.isSafeInteger(n) && n>0;
const time = n => Number.isFinite(n) && n>=0 && n<=Number.MAX_SAFE_INTEGER;
const point = p => Array.isArray(p) && p.length===3 && Array.from(p).every(Number.isFinite);

function record(row,keys) {
  return row!=null && Object.getPrototypeOf(row)===Object.prototype &&
    Reflect.ownKeys(row).every(k=>{
      const d = Object.getOwnPropertyDescriptor(row,k);
      return keys.includes(k) && d.enumerable && 'value' in d;
    });
}

// FacilityActions includes the actor sequence. The inventory receipt is
// keyed by actor and command only. Rebuild the latter, never split on '/'.
function readKey(eventId,prefix,size) {
  if (typeof eventId!=='string' || !eventId.startsWith(prefix)) return null;
  let tuple;
  try { tuple = JSON.parse(eventId.slice(prefix.length)); }
  catch { return null; }
  if (!Array.isArray(tuple) || tuple.length!==size || !commandKey(tuple[0]) ||
      tuple[0].startsWith('port/') || !commandKey(tuple.at(-1)) ||
      eventId!==prefix+JSON.stringify(tuple)) return null;
  return tuple;
}

function commandOf(eventId) {
  const tuple = readKey(eventId,'facility/',3);
  if (!tuple || !count(tuple[1])) return null;
  const [actorId,,commandId] = tuple;
  return {actorId,fuelId:'port/fuel/'+JSON.stringify([actorId,commandId])};
}

const eventKeys = ['eventId','type','actorId','payload'];
function unitsConsumed(fuel,command,hostId,portId) {
  if (!record(fuel,eventKeys) || fuel.type!=='facility.fuel_consumed' ||
      fuel.actorId!==command.actorId || fuel.eventId!==command.fuelId ||
      !record(fuel.payload,['hostId','portId','items']) || fuel.payload.hostId!==hostId ||
      fuel.payload.portId!==portId || !Array.isArray(fuel.payload.items)) return 0;
  // ResourceActions debits a single item. InventoryService aggregates its
  // stacks by quality, so a repeated grade cannot represent another unit.
  const {items} = fuel.payload;
  const grades = new Set();
  let units = 0;
  for (let i=0;i<items.length;i++) {
    const item = Object.getOwnPropertyDescriptor(items,i)?.value;
    if (!record(item,['itemId','quantity','quality']) || !commandKey(item.itemId) ||
        !count(item.quantity) || ('quality' in item && !id(item.quality)) ||
        item.itemId!==items[0].itemId || grades.has(item.quality)) return 0;
    grades.add(item.quality);
    units += item.quantity;
  }
  return count(units)?units:0;
}

function readChange(event) {
  if (!record(event,['revision','change','fuel']) || !count(event.revision) ||
      !record(event.change,eventKeys)) return fail('invalid_event');
  const {revision,change,fuel} = event;
  const {eventId,actorId,type,payload} = change;
  const command = commandOf(eventId);
  if (type!=='facility.changed' || !command || actorId!==command.actorId ||
      !record(payload,['hostId','portId','kind','verb','active'])) return fail('invalid_change');
  const {hostId,portId,kind,verb,active} = payload;
  if (!commandKey(hostId) || !port(portId) || kind!=='light' || typeof active!=='boolean' ||
      verb!==(active?'light':'extinguish')) return fail('invalid_switch');
  const units = active ? unitsConsumed(fuel,command,hostId,portId) : 0;
  if (active ? !units : fuel!==null) return fail('invalid_fuel');
  return {ok:true,hostId,portId,revision,active,units,eventId,fuelId:command.fuelId};
}

function empty(id,settledAtMs) {
  return {id,hostId:null,portId:null,revision:0,active:false,settledAtMs,
    remainingMs:0,untilMs:null,unitMs:0,units:0,lastChangeId:null,lastFuelId:null};
}

const stateKeys = Object.keys(empty(null,0));
const burnoutId = (s,revision) => 'burnout/'+JSON.stringify([s.hostId,s.portId,revision]);
function validState(s) {
  if (!record(s,stateKeys) || !id(s.id) || !time(s.settledAtMs)) return false;
  if (s.revision===0) {
    const initial = empty(s.id,s.settledAtMs);
    return stateKeys.every(k=>s[k]===initial[k]);
  }
  const cmd = commandOf(s.lastChangeId);
  const automatic = s.active===false && s.lastChangeId===burnoutId(s,s.revision);
  if (!count(s.revision) || !commandKey(s.hostId) || !port(s.portId) || (!cmd && !automatic) ||
      typeof s.active!=='boolean' || !time(s.untilMs) || !time(s.unitMs) || !s.unitMs ||
      !count(s.units) || !time(s.unitMs*s.units) ||
      s.remainingMs!==Math.max(0,s.untilMs-s.settledAtMs)) return false;
  if (s.active) return cmd.fuelId===s.lastFuelId && s.untilMs<=s.settledAtMs+s.unitMs*s.units;
  return s.untilMs<=s.settledAtMs && !!readKey(s.lastFuelId,'port/fuel/',2);
}

function applyChange(s,row,simMs,burnMs,vented) {
  const {hostId,portId,revision,active,eventId,fuelId,units} = row;
  if (s.hostId!==null && (hostId!==s.hostId || portId!==s.portId)) return fail('wrong_hearth');
  if (revision<s.revision) return fail('stale_revision');
  if (revision===s.revision) {
    if (s.lastChangeId!==eventId || s.active!==active || (active && s.units!==units))
      return fail('revision_conflict');
    return {ok:true}; // The clock may advance, the debit cannot.
  }
  if (eventId===s.lastChangeId) return fail('revision_conflict');
  if (active===s.active) return fail('switch_conflict');
  if (active) {
    if (!vented) return fail('unverified_flue');
    if (s.lastFuelId===fuelId) return fail('reused_fuel');
    const untilMs = simMs+burnMs*units;
    if (!time(untilMs) || untilMs<=simMs) return fail('invalid_duration');
    Object.assign(s,{units,unitMs:burnMs,untilMs,lastFuelId:fuelId});
  } else {
    // An acknowledgement after a time jump must not reheat cold ashes.
    s.untilMs = Math.min(simMs,s.untilMs);
  }
  Object.assign(s,{hostId,portId,revision,active,lastChangeId:eventId});
  return {ok:true};
}

/**
 * Start with null and use a monotone change revision per hearth, including
 * switches which do not alter inventory. A null event settles the clock only.
 * flue.id is the stable placement-specific flue ID, also used by the renderer.
 * A pending intent is keyed by host, port and revision until the host confirms
 * extinguish. No other service is called from this function.
 */
export function advanceHearth(previous,event,options) {
  const {simMs,burnMs,flue} = options??{};
  if (!time(simMs) || !time(burnMs) || !burnMs) return fail('invalid_clock');
  if (previous!=null && !validState(previous)) return fail('invalid_state');
  if (previous==null && !id(flue?.id)) return fail('missing_flue');
  const state = previous==null ? empty(flue.id,simMs) : {...previous};
  if (flue!=null && flue.id!==state.id) return fail('wrong_flue');
  if (simMs<state.settledAtMs) return fail('clock_reversed');
  const fireAt = point(flue?.fireAt)?[...flue.fireAt]:null;
  const vented = flue?.status==='passed' && fireAt!==null && point(flue.smokeAt) &&
    flue.smokeAt[1]>fireAt[1];
  if (event!==null) {
    const row = readChange(event);
    if (!row.ok) return row;
    const applied = applyChange(state,row,simMs,burnMs,vented);
    if (!applied.ok) return applied;
  }
  // Absolute deadlines preserve fractional ticks through pauses, saves and
  // arbitrary time jumps. Embers cool linearly over one original fuel unit.
  state.settledAtMs = simMs;
  state.remainingMs = state.untilMs===null?0:Math.max(0,state.untilMs-simMs);
  const heat = state.untilMs===null?0:state.remainingMs>0?1:
    Math.max(0,1-(simMs-state.untilMs)/state.unitMs);
  const phase = state.remainingMs>0?'flame':heat>0?'embers':'cold';
  const projection = {id:state.id,revision:state.revision,phase,heat,fireAt,
    smokeAt:vented?[...flue.smokeAt]:null};
  const result = {ok:true,state,projection};
  if (state.active && !state.remainingMs) {
    result.intent = {hostId:state.hostId,portId:state.portId,revision:state.revision,verb:'extinguish'};
  }
  return result;
}

// Only the host clock can confirm this intent. There is no player, inventory
// command or lease associated with running out of fuel, even in an empty zone.
export function settleHearthClock(previous,simMs) {
  const next = advanceHearth(previous,null,{simMs,burnMs:previous?.unitMs});
  if (!next.ok || !next.intent) return next;
  const {state} = next;
  const revision = state.revision+1;
  if (!count(revision)) return fail('invalid_revision');
  const eventId = burnoutId(state,revision);
  const {hostId,portId} = state;
  const change = {eventId,type:'facility.changed',actorId:null,
    payload:{hostId,portId,kind:'light',verb:'extinguish',active:false}};
  Object.assign(state,{revision,lastChangeId:eventId,active:false});
  return {ok:true,state,change};
}
