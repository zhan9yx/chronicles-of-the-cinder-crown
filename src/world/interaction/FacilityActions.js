import { resolveCanonicalActionId } from '../../physics/InteractionSocket.js';
import { approved, checkPortCommand } from './OccupantActions.js';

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
    if ((verb === 'light' || check.requiresFuel === true) && !approved(this.consume?.(cmd,ctx)))
      return fail('no_fuel');
    // Nothing fallible or asynchronous between the resource commit and the state change.
    if (active) this.#enabled.add(address);
    else this.#enabled.delete(address);
    return {ok:true,value,events:[event]};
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
    return {version:1,enabled:Array.from(this.#enabled,JSON.parse),
      discovered:Array.from(this.#discovered,JSON.parse)};
  }

  restore(save) {
    if (this.#busy || this.#disposed || this.#counters.size || save?.version !== 1)
      throw Error('Cannot restore facility state');
    const enabled = restoreKeys(save.enabled,row =>
      row.length === 3 && /^[a-z][a-z0-9_]{0,95}$/.test(row[1]) && ['door','control','light'].includes(row[2]));
    const discovered = restoreKeys(save.discovered,row => row.length === 2 && !row[0].startsWith('port/'));
    this.#enabled = enabled;
    this.#discovered = discovered;
  }

  dispose() {
    if (this.#busy) throw Error('Facility actions busy');
    this.#disposed = true;
    for (const id of this.#counters.keys()) this.release(id,'SESSION_TEARDOWN');
    this.#enabled.clear();
    this.#discovered.clear();
  }
}
