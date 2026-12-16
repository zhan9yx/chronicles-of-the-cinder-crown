import { HybridEncounter } from '../combat/hybrid/HybridEncounter.js';
import { createEncounterCatalog } from '../combat/hybrid/EncounterSkills.js';
import {
  combatRows,
  createConditionProjection,
  selectCombatTarget,
} from '../combat/effects/EncounterConditions.js';
import { RaidRuntime } from '../party/raid/RaidRuntime.js';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const READ_SCOPE_KEYS = new Set(['encounterId', 'raidEpoch', 'worldId']);
const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const fail = (reason) => Object.freeze({ ok: false, reason });
const isNonEmptyTrimmed = (v) => typeof v === 'string' && v.length > 0 && v.trim() === v;
const isReservedActorId = (v) => v.startsWith('port/') || v.startsWith('system/');

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function readOwnDataField(obj, key) {
  if (!hasOwn(obj, key)) return { present: false, valid: true, value: undefined };
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
    return { present: true, valid: false, value: undefined };
  }
  return { present: true, valid: true, value: desc.value };
}

function parseReadScope(scope) {
  if (scope === undefined) return { ok: true, value: {} };
  if (!isPlainRecord(scope)) return fail('invalid_scope');
  const keys = Reflect.ownKeys(scope);
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string') return fail('invalid_field_key');
    if (DANGEROUS_KEYS.has(k)) return fail('dangerous_property');
    if (!READ_SCOPE_KEYS.has(k)) return fail('unknown_field');
    const field = readOwnDataField(scope, k);
    if (!field.valid) return fail('invalid_scope');
    out[k] = field.value;
  }
  return { ok: true, value: out };
}

// Only host-provided roster entries can occupy a companion seat. A peer remains
// a network identity, never a placeholder for an AI or a second character.
export class HostRaidEncounter {
  constructor(combat, encounterId, commanderId, players, companions, epoch, options = {}) {
    const opts = options && typeof options === 'object' ? options : {};
    this.raid = new RaidRuntime(encounterId,commanderId);
    for (const {actorId,peerId} of players) this.raid.join({actorId,peerId});
    this.companions = [];
    for (const u of companions) {
      if (u.hp <= 0 || u.faction !== 'party' || !u.position) continue;
      if (this.raid.join({actorId:u.id,role:u.role ?? 'DPS'}).ok)
        this.companions.push(structuredClone(u));
    }
    const catalog = createEncounterCatalog(opts.skills);
    this.battle = new HybridEncounter({combat,epoch,catalog,commandScope:'room:'+encounterId+':'+combat.getRevision(),
      control:id=>this.raid.slots.get(id),
      impact:(_,resolve)=>this.raid.resolve(combat,resolve),
    });
    this.projection = createConditionProjection({
      catalog,
      rules: opts.rules,
      conditionRules: opts.conditionRules,
      getCombatant: id => combat.getCombatant(id),
      onConditions: typeof opts.onConditions === 'function' ? opts.onConditions : null,
      onFact: typeof opts.onFact === 'function' ? opts.onFact : null,
      worldId: opts.worldId,
      authority: opts.authority ?? 'host',
      clock: opts.clock,
      getFrame: opts.getFrame,
      resolveContactTarget: opts.resolveContactTarget,
    });
    this.combat = combat;
    this.timelines = [];
    this._options = opts;
    this._encounterId = isNonEmptyTrimmed(encounterId) ? encounterId : null;
    this._epoch = Number.isSafeInteger(epoch) && epoch >= 0 ? epoch : null;
    this._worldId = this._readConfiguredWorldId();
    this._participants = new Map();
    this._combatantsRef = null;
    this._started = false;
    this._disposed = false;
  }

  _readConfiguredWorldId() {
    let raw;
    try {
      raw = typeof this._options.worldId === 'function' ? this._options.worldId() : this._options.worldId;
    } catch {
      return null;
    }
    if (raw === undefined) return 'local';
    return isNonEmptyTrimmed(raw) ? raw : null;
  }

  get conditionState() { return this.projection.state; }
  get lastConditionError() { return this.projection.lastConditionError; }
  get lastFactError() { return this.projection.lastFactError; }

  _policyFrame() {
    const simMs = this.battle.clock.simMs;
    const provided = typeof this._options.getFrame === 'function' ? this._options.getFrame() : null;
    if (provided && typeof provided === 'object') return provided;
    const rawSec = typeof this._options.clock?.getTotalGameSeconds === 'function'
      ? this._options.clock.getTotalGameSeconds()
      : Math.floor(simMs / 1000);
    return {
      worldId: typeof this._options.worldId === 'string' && this._options.worldId.trim()
        ? this._options.worldId : 'local',
      gameSec: Number.isFinite(rawSec) && rawSec >= 0 ? rawSec : 0,
      simMs,
      round: this.combat.engine.round,
      tick: Number.isSafeInteger(this.combat.engine.turnIndex) && this.combat.engine.turnIndex >= 0
        ? this.combat.engine.turnIndex : 0,
    };
  }

  start(players,enemies) {
    if (this._disposed) return false;
    const units = [...players,...this.companions,...enemies];
    if (new Set(units.map(u=>u.id)).size !== units.length) return false;
    this.combat.startEncounter(units);
    this.raid.begin(units);
    this.projection.restore(null);
    this._participants.clear();
    for (const u of units) {
      if (!u || !isNonEmptyTrimmed(u.id)) continue;
      const live = this.combat.getCombatant?.(u.id);
      if (live) this._participants.set(u.id, live);
    }
    this._combatantsRef = this.combat.engine?.combatants ?? null;
    this._started = true;
    return true;
  }

  action(request) {
    const result = this.battle.resolveTurn(request);
    if (result.receipt?.ok) {
      this.timelines.push(result.timeline);
      this.projection.project({
        entries: [{ receipt: result.receipt, timeline: result.timeline }],
        mode: this.battle.mode,
        simMs: this.battle.clock.simMs,
        round: this.combat.engine.round,
        paused: this.battle.mode === 'ACTIVE_PAUSE',
      });
    }
    return result.receipt ?? result;
  }

  // Bound the loop even if a party disconnects or everyone is incapacitated.
  advanceBots() {
    const events = [];
    const {engine} = this.combat;
    for (let i=0; engine.inCombat && i<engine.turnOrder.length; i++) {
      const u = engine.getActiveCombatant();
      if (!u || this.raid.slots.get(u.id)?.controller==='human') break;
      const frame = {simMs:this.battle.clock.simMs,dtMs:100,telegraphs:[],revision:this.battle.epoch};
      const {enemies,proposals} = this.raid.step(frame,this.battle);
      const proposal = proposals.find(d=>d.actorId===u.id);
      const preferred = enemies.find(e=>e.actorId===u.id)?.targetActorId;
      const foes = [...engine.combatants.values()].filter(v=>v.hp>0 && v.faction!==u.faction);
      const known = typeof this._options.getKnown === 'function'
        ? this._options.getKnown(u.id)
        : (Array.isArray(this._options.known) ? this._options.known : []);
      const picked = selectCombatTarget({
        actor: u,
        targets: foes,
        conditionState: this.conditionState,
        frame: this._policyFrame(),
        known,
        preferredTargetId: preferred,
        smartCasterFocus: Boolean(engine.difficultyConfig?.aiFocusSquishyCasters),
        roll: this._options.roll,
      });
      const target = picked && picked.ok !== false ? picked.target : null;
      if (!target) { engine.checkEncounterEnd(); break; }
      const action = proposal?.action ?? {actorId:u.id,skillId:'basic_melee',targetIds:[target.id]};
      const aim = this.combat.getCombatant(action.targetIds[0]);
      if (proposal?.destination) this.battle.move(u.id,proposal.destination);
      else if (aim && aim.faction!==u.faction && ['basic_melee','attack','burst'].includes(action.skillId)) {
        const a=u.position,b=aim.position,d=Math.hypot(a.x-b.x,a.z-b.z);
        if (d>1.7) this.battle.move(u.id,{x:b.x+(a.x-b.x)/d,y:b.y,z:b.z+(a.z-b.z)/d});
      }
      const result = this.action({...action,commandId:this.battle.nextId()});
      if (result.ok) events.push(...result.events);
      if (engine.inCombat) this.combat.endTurn();
      this.projection.project({
        entries: [],
        mode: this.battle.mode,
        simMs: this.battle.clock.simMs,
        round: engine.round,
        paused: this.battle.mode === 'ACTIVE_PAUSE',
      });
    }
    if (this.projection.state && this.projection.state.round < engine.round) {
      this.projection.project({
        entries: [],
        mode: this.battle.mode,
        simMs: this.battle.clock.simMs,
        round: engine.round,
        paused: this.battle.mode === 'ACTIVE_PAUSE',
      });
    }
    return events;
  }

  _resolveCombatantForRead(actorId, scope) {
    if (this._disposed) return fail('disposed');
    if (!this._started) return fail('encounter_not_started');
    if (!this.combat?.engine?.inCombat) return fail('encounter_inactive');
    let rawAuthority;
    try {
      rawAuthority = typeof this._options.authority === 'function'
        ? this._options.authority()
        : (this._options.authority ?? 'host');
    } catch {
      return fail('not_host_authority');
    }
    if (rawAuthority !== 'host') return fail('not_host_authority');
    const parsedScope = parseReadScope(scope);
    if (!parsedScope.ok) return parsedScope;
    const s = parsedScope.value;
    if (s.encounterId !== undefined && (!isNonEmptyTrimmed(s.encounterId) || s.encounterId !== this._encounterId)) {
      return fail('stale_encounter');
    }
    if (
      s.raidEpoch !== undefined &&
      (!Number.isSafeInteger(s.raidEpoch) || s.raidEpoch < 0 || s.raidEpoch !== this._epoch)
    ) {
      return fail('stale_encounter');
    }
    const currentWorldId = this._readConfiguredWorldId();
    if (!this._worldId || !currentWorldId || this._worldId !== currentWorldId) {
      return fail('cross_world_identity');
    }
    if (s.worldId !== undefined && (!isNonEmptyTrimmed(s.worldId) || s.worldId !== currentWorldId)) {
      return fail('cross_world_identity');
    }
    if (!isNonEmptyTrimmed(actorId)) return fail('invalid_actor_id');
    if (isReservedActorId(actorId)) return fail('unauthorized_actor');
    if (!this._participants.has(actorId)) return fail('unknown_combatant');
    if (this._combatantsRef && this.combat.engine?.combatants !== this._combatantsRef) {
      return fail('stale_encounter');
    }
    const unit = this.combat.getCombatant?.(actorId) ?? null;
    if (!unit || unit.id !== actorId || unit !== this._participants.get(actorId)) {
      return fail('stale_encounter');
    }
    return { ok: true, unit, worldId: currentWorldId };
  }

  // Strictly read-only single-actor projection; never drains timelines via snapshot().
  readCombatRows(actorId, frame, scope = undefined) {
    const resolved = this._resolveCombatantForRead(actorId, scope);
    if (!resolved.ok) return resolved;
    if (!isPlainRecord(frame)) return fail('invalid_frame');
    const worldField = readOwnDataField(frame, 'worldId');
    if (!worldField.present || !worldField.valid || !isNonEmptyTrimmed(worldField.value)) {
      return fail('invalid_frame');
    }
    if (worldField.value !== resolved.worldId) return fail('cross_world_identity');
    const authField = readOwnDataField(frame, 'authority');
    if (authField.present) {
      if (!authField.valid) return fail('invalid_frame');
      if (authField.value === 'guest' || authField.value === 'solo') return fail('not_host_authority');
      if (authField.value !== 'host') return fail('invalid_frame');
    }
    return combatRows(resolved.unit, this.projection.state, frame);
  }

  // Minimal host-local descriptor without conditions, conditionState, or private NPC stats.
  readCombatant(actorId, scope = undefined) {
    const resolved = this._resolveCombatantForRead(actorId, scope);
    if (!resolved.ok) return null;
    const { unit } = resolved;
    const isParty = unit.faction === 'party';
    const isEnemy = unit.team === 'enemy' || unit.faction === 'enemy' || unit.faction === 'hostile';
    const pos = unit.position && typeof unit.position === 'object' ? unit.position : null;
    const x = typeof pos?.x === 'number' && Number.isFinite(pos.x) ? (pos.x === 0 ? 0 : pos.x) : 0;
    const y = typeof pos?.y === 'number' && Number.isFinite(pos.y) ? (pos.y === 0 ? 0 : pos.y) : 0;
    const z = typeof pos?.z === 'number' && Number.isFinite(pos.z) ? (pos.z === 0 ? 0 : pos.z) : 0;
    const hp = Number.isFinite(Number(unit.hp)) ? Math.max(0, Number(unit.hp)) : 0;
    const maxHp = Number.isFinite(Number(unit.maxHp)) ? Math.max(1, Number(unit.maxHp)) : Math.max(1, hp);
    const out = {
      id: unit.id,
      faction: isParty ? 'party' : isEnemy ? 'hostile' : 'neutral',
      isParty,
      hp: hp === 0 ? 0 : hp,
      maxHp,
      position: Object.freeze({ x, y, z }),
      floorId: Number.isInteger(unit.floorId) ? unit.floorId : 0,
      domainId: Number.isInteger(unit.domainId) ? unit.domainId : 0,
      isStealth:
        unit.isStealth === true ||
        unit.hidden === true ||
        unit.visible === false ||
        unit.occluded === true,
    };
    if (typeof unit.moveSpeedMeters === 'number' && Number.isFinite(unit.moveSpeedMeters)) {
      out.moveSpeedMeters = unit.moveSpeedMeters === 0 ? 0 : unit.moveSpeedMeters;
    }
    return Object.freeze(out);
  }

  snapshot() {
    return {seats:this.raid.roster.list(),timelines:this.timelines.splice(0)};
  }

  dispose() {
    this._disposed = true;
    this._started = false;
    this._participants.clear();
    this._combatantsRef = null;
    this.timelines.length = 0;
    this.projection.dispose();
    this.battle.dispose();
  }
}
