import { HybridEncounter } from '../combat/hybrid/HybridEncounter.js';
import { createEncounterCatalog } from '../combat/hybrid/EncounterSkills.js';
import { createConditionProjection, selectCombatTarget } from '../combat/effects/EncounterConditions.js';
import { RaidRuntime } from '../party/raid/RaidRuntime.js';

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
    const units = [...players,...this.companions,...enemies];
    if (new Set(units.map(u=>u.id)).size !== units.length) return false;
    this.combat.startEncounter(units);
    this.raid.begin(units);
    this.projection.restore(null);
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
    return events;
  }

  snapshot() {
    return {seats:this.raid.roster.list(),timelines:this.timelines.splice(0)};
  }

  dispose() {
    this.projection.dispose();
    this.battle.dispose();
  }
}
