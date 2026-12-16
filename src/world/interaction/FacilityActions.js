import { resolveCanonicalActionId } from '../../physics/InteractionSocket.js';
import { approved, checkPortCommand } from './OccupantActions.js';
import { advanceHearth, settleHearthClock } from '../hearth/HearthCycle.js';

const kinds = ['counter','text','clue','door','control','light'];
const poses = {
  counter:['tend_shop_abacus','shop_wipe_table_counter'],
  text:['read_journal_book'], clue:['read_journal_book'],
  light:['warm_hands_by_fire','hold_lantern_patrol'],
};
const fail = reason => ({ok:false,reason});
const id = s => typeof s === 'string' && !!s && s.trim() === s && s.length <= 256;
const key = (...parts) => JSON.stringify(parts);

function restoreKeys(rows,valid) {
  if (!Array.isArray(rows)) throw Error('Invalid facility snapshot');
  const next = new Set();
  for (const row of rows) {
    if (!Array.isArray(row) || !Array.from(row).every(id) || !valid(row))
      throw Error('Invalid facility record');
    const k = key(...row);
    if (next.has(k)) throw Error('Repeated facility record');
    next.add(k);
  }
  return next;
}

/**
 * Host callbacks are synchronous and fail closed. trade(cmd,ctx) opens a counter and can
 * return a release(reason) hook. read(cmd,ctx) returns {ok:true,value:{text,factId?}}.
 * discover(event,ctx) confirms a first observation. Only the story system interprets it.
 * transition(cmd,ctx) is a read-only permission and sweep check. consume(cmd,ctx) commits
 * fuel atomically in the resource service. The host projects changed events after success.
 */
export class FacilityActions {
  #counters = new Map();
  #enabled = new Set();
  #controls = new Map();
  #hearths = new Map();
  #discovered = new Set();
  #busy = false;
  #disposed = false;

  constructor({trade,read,discover,transition,consume}) {
    this.trade = trade;
    this.read = read;
    this.discover = discover;
    this.transition = transition;
    this.consume = consume;
  }

  handle(cmd,ctx) {
    if (this.#busy || this.#disposed) return fail('unavailable');
    this.#busy = true;
    try {
      const check = checkPortCommand(cmd,ctx,kinds);
      if (!check.ok) return check;
      const {actorId,hostId,portId,verb} = cmd;
      const {kind} = ctx.port;
      const current = this.#counters.get(actorId);
      if (current && (kind !== 'counter' || current.hostId !== hostId ||
          current.portId !== portId || current.token !== check.token)) return fail('counter_busy');
      if (verb === 'leave') return current ? this.#close(actorId,'NORMAL_EXIT') : fail('not_active');
      const value = {kind};
      if (poses[kind]) {
        const action = resolveCanonicalActionId(check.actionId ?? poses[kind][0]);
        if (!action.ok || !poses[kind].includes(action.canonicalActionId)) return fail('wrong_action');
        value.actionId = action.canonicalActionId;
        value.interactionKind = action.spec.kind;
      }
      if (kind === 'counter') {
        if (!current) {
          const trade = this.trade?.(cmd,ctx);
          if (!approved(trade)) return fail('trade_denied');
          this.#counters.set(actorId,{hostId,portId,token:check.token,trade});
        }
        return {ok:true,value};
      }
      if (kind === 'text' || kind === 'clue') return this.#inspect(cmd,ctx,value);
      return this.#switch(cmd,ctx,value);
    } catch {
      return fail('facility_failed');
    } finally { this.#busy = false; }
  }

  #inspect(cmd,ctx,value) {
    const read = this.read?.(cmd,ctx);
    const text = read?.value?.text;
    if (!approved(read) || typeof text !== 'string' || !text.trim()) return fail('unreadable');
    value.text = text;
    if (value.kind === 'text') return {ok:true,value};
    const {actorId,hostId,portId} = cmd;
    const factId = read.value.factId;
    if (!id(factId) || read.value.confirmed === false) return fail('unconfirmed_fact');
    const fact = key(actorId,factId);
    value.factId = factId;
    if (this.#discovered.has(fact)) return {ok:true,value,events:[]};
    const event = Object.freeze({
      eventId:'clue/'+fact, type:'object_inspect', actorId,
      payload:Object.freeze({hostId,portId,factId}),
    });
    if (!approved(this.discover?.(event,ctx))) return fail('discovery_denied');
    this.#discovered.add(fact);
    return {ok:true,value,events:[event]};
  }

  #switch(cmd,ctx,value) {
    const {actorId,hostId,portId,verb,sequence,commandId} = cmd;
    const {kind} = value;
    const address = key(hostId,portId,kind);
    const active = ['open','activate','light'].includes(verb);
    value.active = active;
    if (this.#enabled.has(address) === active) return {ok:true,value,events:[]};
    const check = this.transition?.(cmd,ctx);
    if (!approved(check)) return fail('transition_blocked');
    const event = {
      eventId:'facility/'+key(actorId,sequence,commandId), type:'facility.changed', actorId,
      payload:{hostId,portId,kind,verb,active},
    };
    const target = key(hostId,portId);
    const prior = this.#hearths.get(target);
    const control = kind==='control' && (check.actuator===true || this.#controls.has(target));
    const revision = (control ? this.control(hostId,portId).revision : prior?.revision??0)+1;
    if (!Number.isSafeInteger(revision)) return fail('invalid_revision');
    let cycle;
    if (kind==='light' && (check.hearth || prior)) {
      if (!check.hearth) return fail('missing_hearth');
      const reduce = fuel => {
        cycle = advanceHearth(prior,{revision,change:event,fuel},{...check.hearth,simMs:ctx.simMs});
        return cycle.ok;
      };
      if (active) {
        if (!approved(this.consume?.(cmd,ctx,reduce)) || !cycle?.ok)
          return fail(cycle?.reason??'no_fuel');
      } else if (!reduce(null)) return fail(cycle.reason);
    } else if ((verb === 'light' || check.requiresFuel === true) && !approved(this.consume?.(cmd,ctx)))
      return fail('no_fuel');
    // Nothing fallible or asynchronous between the resource commit and the state change.
    if (cycle) this.#hearths.set(target,cycle.state);
    if (control) this.#controls.set(target,revision);
    if (active) this.#enabled.add(address);
    else this.#enabled.delete(address);
    return {ok:true,value,events:[event]};
  }

  control(hostId,portId) {
    const active = this.#enabled.has(key(hostId,portId,'control'));
    const revision = this.#controls.get(key(hostId,portId)) ?? Number(active);
    return {hostId,portId,revision,active};
  }

  active(hostId,portId) {
    return ['control','light','door'].some(kind=>this.#enabled.has(key(hostId,portId,kind)));
  }

  // A legacy lamp switch alone does not prove a paid, timed fire. Only the
  // specific light now declared as a hearth may be reset during conversion.
  bindHearth(hostId,portId) {
    if (!this.#hearths.has(key(hostId,portId))) this.#enabled.delete(key(hostId,portId,'light'));
  }

  hearthState(hostId,portId) {
    if (!id(hostId) || !id(portId)) return null;
    const state = this.#hearths.get(key(hostId,portId));
    return state ? Object.freeze({...state}) : null;
  }

  // Host-only environmental extinguish (e.g. rain or water contact). Never
  // debits inventory, preserves monotone revision and HearthCycle save validity.
  extinguishByContact({hostId,portId,commandId,simMs,hearth,cause}={}) {
    if (this.#busy || this.#disposed) return fail('unavailable');
    if (!id(hostId) || !id(portId) || !id(commandId) || !Number.isFinite(simMs) || simMs<0)
      return fail('invalid_command');
    this.#busy = true;
    try {
      const address = key(hostId,portId,'light');
      if (!this.#enabled.has(address)) return {ok:true,changed:false,events:[]};
      const target = key(hostId,portId);
      const prior = this.#hearths.get(target);
      const revision = (prior?.revision??0)+1;
      if (!Number.isSafeInteger(revision)) return fail('invalid_revision');
      const systemActor = 'system/environment';
      const eventId = 'facility/'+key(systemActor,revision,commandId);
      const change = {
        eventId, type:'facility.changed', actorId:systemActor,
        payload:{hostId,portId,kind:'light',verb:'extinguish',active:false},
      };
      if (prior) {
        if (!hearth) return fail('missing_hearth');
        const cycle = advanceHearth(prior,{revision,change,fuel:null},{
          ...hearth, simMs:Math.max(simMs,prior.settledAtMs),
        });
        if (!cycle.ok) return fail(cycle.reason);
        this.#hearths.set(target,cycle.state);
      }
      this.#enabled.delete(address);
      const event = {
        eventId, type:'facility.changed', actorId:null,
        payload:{hostId,portId,kind:'light',verb:'extinguish',active:false},
      };
      return {
        ok:true, changed:true, revision,
        cause:typeof cause==='string' && cause.trim() ? cause : 'environment',
        events:[event],
      };
    } finally { this.#busy = false; }
  }

  hearth(hostId,portId,{flue,burnMs}) {
    const previous = this.#hearths.get(key(hostId,portId));
    const result = advanceHearth(previous,null,{simMs:previous?.settledAtMs??0,flue,burnMs});
    if (!result.ok) throw Error('Invalid hearth projection '+result.reason);
    return result.projection;
  }

  // Unloading a visual does not stop the world clock. The switch and its
  // revision advance together, without a fabricated player command.
  settle(simMs) {
    const events = [];
    if (this.#busy || this.#disposed || !Number.isFinite(simMs)) return events;
    for (const [target,previous] of this.#hearths) {
      if (simMs<=previous.settledAtMs ||
          (!previous.active && previous.settledAtMs>=previous.untilMs+previous.unitMs)) continue;
      const next = settleHearthClock(previous,simMs);
      if (!next.ok) throw Error('Invalid hearth clock '+next.reason);
      this.#hearths.set(target,next.state);
      if (next.change) {
        this.#enabled.delete(key(previous.hostId,previous.portId,'light'));
        events.push(next.change);
      }
    }
    return events;
  }

  #close(actorId,reason) {
    const current = this.#counters.get(actorId);
    this.#counters.delete(actorId);
    try {
      current?.trade.release?.(reason);
      return {ok:true};
    } catch { return fail('close_failed'); }
  }

  release(actorId,reason) {
    if (this.#busy) return fail('unavailable');
    this.#busy = true;
    try { return this.#close(actorId,reason); }
    finally { this.#busy = false; }
  }

  // Only mechanical state and observed facts survive a reload. A rebuilds actor leases.
  serialize() {
    if (this.#busy) throw Error('Facility actions busy');
    const save = {version:1,enabled:Array.from(this.#enabled,JSON.parse),
      discovered:Array.from(this.#discovered,JSON.parse)};
    if (this.#controls.size) save.controls = Array.from(this.#controls.keys(),k=>this.control(...JSON.parse(k)));
    if (this.#hearths.size) save.hearths = structuredClone([...this.#hearths.values()]);
    return save;
  }

  restore(save) {
    if (this.#busy || this.#disposed || this.#counters.size || save?.version !== 1)
      throw Error('Cannot restore facility state');
    const enabled = restoreKeys(save.enabled,row =>
      row.length === 3 && /^[a-z][a-z0-9_]{0,95}$/.test(row[1]) && ['door','control','light'].includes(row[2]));
    const discovered = restoreKeys(save.discovered,row => row.length === 2 && !row[0].startsWith('port/'));
    const controls = new Map(), hearths = new Map();
    const check = (row,kind) => {
      const {hostId,portId,revision,active} = row;
      const target = key(hostId,portId);
      if (!id(hostId) || !id(portId) || !/^[a-z][a-z0-9_]{0,95}$/.test(portId) ||
          !Number.isSafeInteger(revision) || revision<=0 || revision>=Number.MAX_SAFE_INTEGER ||
          active!==enabled.has(key(hostId,portId,kind)) || controls.has(target) || hearths.has(target))
        throw Error('Invalid facility revision');
      return target;
    };
    if (('controls' in save && !Array.isArray(save.controls)) ||
        ('hearths' in save && !Array.isArray(save.hearths))) throw Error('Invalid facility state');
    for (const row of save.controls??[]) controls.set(check(row,'control'),row.revision);
    for (const row of save.hearths??[]) {
      const target = check(row,'light');
      const result = advanceHearth(row,null,{simMs:row.settledAtMs,burnMs:row.unitMs});
      if (row.id!==target || !result.ok || result.intent) throw Error('Invalid saved hearth');
      hearths.set(target,result.state);
    }
    this.#enabled = enabled;
    this.#controls = controls;
    this.#hearths = hearths;
    this.#discovered = discovered;
  }

  dispose() {
    if (this.#busy) throw Error('Facility actions busy');
    this.#disposed = true;
    for (const id of this.#counters.keys()) this.release(id,'SESSION_TEARDOWN');
    this.#enabled.clear();
    this.#controls.clear();
    this.#hearths.clear();
    this.#discovered.clear();
  }
}
