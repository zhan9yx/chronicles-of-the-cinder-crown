import { RaidRoster } from './RaidRoster.js';
import { ThreatTable } from './ThreatTable.js';
import { BossMechanics } from './BossMechanics.js';
import { decideCompanion } from './RaidCompanionBrain.js';

const byId = (a,b) => a.actorId < b.actorId ? -1 : a.actorId > b.actorId ? 1 : 0;
const distance = (a,b) => Math.hypot(a.pos.x-b.pos.x,a.pos.z-b.pos.z);

export class RaidRuntime {
  constructor(raidId,commanderId) {
    this.roster = new RaidRoster({raidId,commanderId});
    this.orders = new Map();
    this.threat = new Map();
    this.bosses = new Map();
    this.refresh();
  }

  refresh() {
    this.slots = new Map(this.roster.list().map(s=>[s.actorId,s]));
  }

  join({actorId,peerId = null,role = 'DPS',commandId,squadIndex}) {
    const squad = squadIndex ?? [0,1,2,3].find(i=>[...this.slots.values()].filter(s=>s.squadIndex===i).length<6);
    const result = this.roster.join({
      commandId:commandId ?? 'seat/'+actorId+'/'+this.roster.revision, actorId,role,peerId,
      companionId:peerId ? null : actorId,controller:peerId?'human':'npc_ai',
      squadIndex:squad ?? 3, expectedRevision:this.roster.revision,
    });
    if (result.ok) this.refresh();
    return result;
  }

  order(actorId,request) {
    const revision = this.roster.revision;
    const result = this.roster.order(actorId,request);
    if (result.ok && this.roster.revision !== revision)
      for (const i of result.value.targetSquads) this.orders.set(i,result.value);
    return result;
  }

  begin(units) {
    this.threat.clear();
    this.bosses.clear();
    for (const u of units) {
      if (u.faction === 'party') continue;
      this.threat.set(u.id,new ThreatTable({enemyId:u.id}));
      if (u.raidPhases?.length) this.bosses.set(u.id,new BossMechanics({phases:u.raidPhases}));
    }
  }

  // Measure actual losses once for each target, including collateral and overkill.
  resolve(combat, resolve) {
    const hp = new Map([...this.threat.keys()].map(id=>[id,combat.getCombatant(id)?.hp ?? 0]));
    const allies = [...this.slots.keys()].map(id=>combat.getCombatant(id)).filter(Boolean);
    const before = allies.map(u=>Math.max(0,u.hp));
    const receipt = resolve();
    const restored = allies.reduce((sum,u,i)=>sum+Math.max(0,Math.min(u.maxHp,u.hp)-before[i]),0);
    for (const [id,before] of hp) hp.set(id,Math.max(0,before-Math.max(0,combat.getCombatant(id)?.hp ?? before)));
    this.record(receipt,hp,restored);
    return receipt;
  }

  record(receipt,losses,effectiveHealing) {
    if (!receipt.ok) return;
    const eventId = receipt.events.find(e=>e.type==='combat/action_resolved')?.eventId;
    if (!eventId) return;
    const sourceId = receipt.actorId, role = this.slots.get(sourceId)?.role;
    if (!this.slots.has(sourceId)) return;
    for (const [enemyId,table] of this.threat) {
      const effectiveDamage = losses.get(enemyId) ?? 0;
      if (effectiveDamage || effectiveHealing) table.consume({eventId,payload:{
        enemyId,sourceId,role,effectiveDamage,effectiveHealing,
      }});
    }
  }

  step(frame,battle) {
    const party = [...this.slots.keys()].map(id=>battle.actor(id)).filter(Boolean).sort(byId);
    const enemies = [...this.threat.keys()].map(id=>battle.actor(id)).filter(Boolean).sort(byId);
    const telegraphs = frame.telegraphs.filter(t=>this.threat.has(t.sourceId)), callouts = [];
    for (const enemy of enemies) {
      enemy.targetActorId = this.threat.get(enemy.actorId).choose(frame,
        party.map(a=>({...a,distanceM:distance(a,enemy)})));
      const phase = this.bosses.get(enemy.actorId)?.step(frame,enemy,party);
      if (phase) {
        telegraphs.push(...phase.telegraphs);
        callouts.push(...phase.callouts);
      }
    }
    const proposals = [];
    for (const actor of party) {
      if (actor.controller!=='npc_ai' || !actor.alive) continue;
      const id = actor.actorId;
      actor.skillIds = [...battle.catalog.keys()];
      const decision = decideCompanion({
        frame, actor, allies:party, enemies, order:this.orders.get(actor.squadIndex),telegraphs,callouts,
        threat:this.threat.get(enemies[0]?.actorId),ready:(key,skill)=>battle.ready(key,skill),
      });
      if (decision.kind!=='idle') proposals.push(decision);
    }
    return {enemies,telegraphs,callouts,proposals};
  }

  serialize() {
    const snapshots = map=>[...map].map(([id,obj])=>[id,obj.serialize()]);
    return {roster:this.roster.serialize(),orders:[...this.orders],threat:snapshots(this.threat),bosses:snapshots(this.bosses)};
  }

  restore(save,units) {
    this.roster.restore(save.roster);
    this.refresh();
    this.orders = new Map(structuredClone(save.orders));
    this.begin(units);
    for (const [id,s] of save.threat) this.threat.get(id)?.restore(s);
    for (const [id,s] of save.bosses) this.bosses.get(id)?.restore(s);
  }
}
