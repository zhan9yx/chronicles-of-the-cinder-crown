import { compileEffectPlan } from '../combat/effects/EffectPlan.js';
import { advanceEffects } from '../combat/effects/EffectTiming.js';
import { worldSight } from './WorldSight.js';
import { HybridEncounter } from '../combat/hybrid/HybridEncounter.js';
import { createEncounterCatalog } from '../combat/hybrid/EncounterSkills.js';
import { selectMove } from '../ai/ecology/MoveRepertoire.js';
import { SPECIES } from '../ai/ecology/SpeciesEcology.js';

const warnings={stack:'向标记靠拢，分担冲击。',spread:'散开，保持距离。',tether:'注意连线。',ring:'离开环形危险区。'};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

// The scene owns VFX callbacks. The pipeline owns contact, cancellation and clock.
// The domain engine remains the sole owner of HP, action points, saves and rolls.
export class LiveEncounter extends HybridEncounter {
  constructor(world,epoch,mode) {
    const {game:g,raid}=world;
    const effects=new Map();
    const catalog=createEncounterCatalog(g.worldPorts?.skills);
    super({combat:g.combatService,epoch,mode,catalog,
      control:id=>raid.slots.get(id),
      contact:intent=>{
        if (!catalog.get(intent.skillId).requiresLOS) return true;
        const from=g.combatService.getCombatant(intent.actorId)?.position;
        const to=g.combatService.getCombatant(intent.targetIds[0])?.position ?? intent.targetPoint;
        return !from || !to || distance(from,to)<0.01 ||
          worldSight(g,from,to);
      },
      onRound:n=>g.restResolver?.advanceCombatRound(n),
      impact:(request,resolve)=>{
        const fx=effects.get(request.commandId);
        effects.delete(request.commandId);
        const receipt=raid.resolve(g.combatService,()=>fx ? fx(resolve) : resolve());
        if (receipt.ok && !fx) world.syncImpact(receipt);
        return receipt;
      },
    });
    this.effects=effects;
    this.effectPlan=compileEffectPlan(g.worldPorts?.conditionRules??[],id=>catalog.get(id));
    this.presentations=new Map();
    this.world=world;
    this.nextDecision=0;
    this.turnWait=0;
    this.timelines=[];
    raid.begin(g.combat.combatants.values());
  }

  play(actor,def,target,point,resolveImpact,present) {
    const commandId=this.nextId();
    const r=this.submit({commandId,actorId:actor.id,skillId:def.id,
      targetIds:target?[target.id]:[],targetPoint:point});
    if (r.ok) {
      this.effects.set(commandId,resolveImpact);
      if (this.mode==='ACTIVE_PAUSE') this.presentations.set(commandId,present);
      else present?.();
    }
    return r;
  }

  advanceNpc(actor,target,proposal) {
    if (!actor?.alive || !target || !actor.pos || !target.pos) return;
    const id=actor.actorId,u=this.combat.getCombatant(id);
    if ([...this.pipeline.queue.values()].some(e=>e.intent.actorId===id)) return;
    const d=distance(actor.pos,target.pos);
    const key=u.monsterAppearance?.speciesId;
    const spec=(this.world.game.worldPorts?.species ?? this.world.wild.species ?? SPECIES)[key];
    const candidate=spec && selectMove({actor:{...actor,weaponClasses:spec.weaponClasses},
      target,ready:(who,skill)=>this.ready(who,skill)});
    const other=proposal?.action && this.actor(proposal.action.targetIds[0]);
    const skill=proposal?.action?.skillId ?? candidate?.skillId ??
      (!spec && d>2 && this.ready(id,'basic_ranged')?'basic_ranged':'basic_melee');
    const actionId=this.catalog.get(skill)?.actionId;
    const reach=actionId==='basic_melee'?1.65:16;
    if (proposal?.destination || (!other && d>reach) || (other && distance(actor.pos,other.pos)>reach)) {
      if (this.combat.getBudgetSnapshot(id).moveRemainingMeters<0.2) return;
      const goal=other?.pos ?? target.pos, length=Math.max(1,distance(actor.pos,goal));
      const destination=proposal?.destination ?? {
        x:goal.x+(actor.pos.x-goal.x)/length, y:goal.y, z:goal.z+(actor.pos.z-goal.z)/length,
      };
      const g=this.world.game;
      if (g.worldDirector?.isWalkable?.(destination.x,destination.z)===false) return;
      if (u.campId && !this.world.wild.allowed(actor.pos,destination)) return;
      const moved=this.move(id,destination);
      if (moved.ok) {
        g.worldEntities.find(e=>e.id===id)?.mesh.position.copy(moved.position);
        if (u.campId) this.world.wild.camps.updatePose(id,moved.position);
        if (!proposal?.destination && distance(moved.position,goal)<=reach)
          return this.submit({actorId:id,skillId:skill,targetIds:[other?.actorId ?? target.actorId]});
      }
      return;
    }
    if (!this.ready(id,skill)) return;
    return this.submit({actorId:id,skillId:skill,targetIds:[other?.actorId ?? target.actorId]});
  }

  // Keep authored boss scripts on their existing turn handler. Camp actors use their
  // own repertoire, and relinquish initiative only after recovery or interruption.
  tacticalCamp(ms,output) {
    const {game:g,raid}=this.world,engine=this.combat.engine;
    const active=engine.getActiveCombatant();
    if (!active?.campId || this.busy) return;
    const id=active.id;
    if (!output.timelines.some(t=>t.actorId===id)) {
      this.turnWait+=ms;
      if (this.turnWait<350) return;
      this.turnWait=0;
      const actor=this.actor(id);
      const allies=[...raid.slots.keys()].map(key=>this.actor(key)).filter(a=>a?.alive);
      const targetId=raid.threat.get(id)?.choose({simMs:this.clock.simMs,dtMs:0},allies);
      const target=allies.find(u=>u.actorId===targetId) ??
        allies.sort((a,b)=>distance(a.pos,actor.pos)-distance(b.pos,actor.pos))[0];
      if (this.advanceNpc(actor,target)?.ok) return;
    }
    const round=engine.round;
    this.combat.advanceTurnOnce({expectedActorId:id,expectedTurnId:this.combat.getCurrentTurnId()});
    if (engine.round>round) this.onRound?.(engine.round-round);
    g._checkCombatVictoryOrDefeat?.();
    g._syncHud?.();
    g._advanceIfAiTurn?.();
  }

  tick(ms) {
    if (this.mode!=='ACTIVE_PAUSE' && this.presentations.size) {
      for (const [id,show] of this.presentations) if (this.pipeline.queue.has(id)) show?.();
      this.presentations.clear();
    }
    const output=this.step(ms);
    this.timelines=output.timelines;
    this.projectEffects(output);
    for (const id of output.cancelledIds) this.effects.delete(id);
    const {game:g,raid}=this.world;
    if (output.receipts.length || output.roundsCrossed) {
      for (const e of this.world.wild.entities.values()) {
        if (!this.combat.getCombatant(e.id)) continue;
        const actor=this.actor(e.id);
        const camps=this.world.wild.camps;
        camps.updatePose(e.id,actor.pos);
        for (const partId of actor.brokenParts) camps.consume({
          eventId:['break',this.epoch,e.id,partId].join('/'),type:'combat.partBroken',payload:{targetId:e.id,partId},
        });
        if (!actor.alive) this.world.defeated(e);
        else if (actor.hpRatio<1 && e.lastHp!==e.unit.hp) {
          e.lastHp=e.unit.hp;
          camps.consume({eventId:['wound',this.epoch,e.id,output.simMs].join('/'),type:'combat.damage',
            payload:{targetId:e.id,hpRatio:actor.hpRatio}});
        }
      }
      for (const r of output.receipts) if (!r.ok) g.hud?.showRegionBanner('动作中断',r.reason);
      g._checkCombatVictoryOrDefeat?.();
      g._syncHud?.();
    }
    if (!g.combat.inCombat) return;
    if (this.turnBased) return this.tacticalCamp(ms,output);
    if (!output.dtMs || output.simMs<this.nextDecision) return;
    const dtMs=output.simMs-Math.max(0,this.nextDecision-100);
    this.nextDecision=output.simMs+100;
    const frame={...output,dtMs,revision:this.epoch,tick:this.world.tickId};
    const tactics=raid.step(frame,this);
    for (const c of tactics.callouts) {
      const area=tactics.telegraphs.find(t=>t.id===c.telegraphId);
      g.hud?.showRegionBanner('团队提示',g.worldPorts?.callout?.(c.calloutKey) ??
        warnings[area?.shape] ?? '避开首领攻击范围。');
    }
    const party=[...raid.slots.keys()].map(id=>this.actor(id)).filter(a=>a?.alive);
    const enemies=tactics.enemies.filter(e=>e.alive);
    for (const e of enemies) {
      const target=party.find(a=>a.actorId===e.targetActorId) ??
        [...party].sort((a,b)=>distance(e.pos,a.pos)-distance(e.pos,b.pos))[0];
      this.advanceNpc(e,target);
    }
    for (const d of tactics.proposals) {
      if (d.actorId!==g.selectedPartyId) this.advanceNpc(this.actor(d.actorId),enemies[0],d);
    }
  }

  projectEffects(output) {
    if (!this.conditionState && !output.receipts.length) return;
    const proposals=[];
    for (const receipt of output.receipts) {
      if (!receipt.ok) continue;
      const command=receipt.events?.find(e=>e.type==='combat/action_resolved')?.causedByCommandId;
      const timeline=output.timelines.find(t=>t.commandId===command);
      if (!timeline) continue;
      const targets=receipt.targetIds.map(targetId=>({targetId,
        immunities:this.combat.getCombatant(targetId)?.immunities??[]}));
      const rows=this.effectPlan.resolve({ok:true,receipt,timeline},targets);
      if (Array.isArray(rows)) proposals.push(...rows);
    }
    if (!this.conditionState && !proposals.length) return;
    const result=advanceEffects(this.conditionState,{mode:this.mode,simMs:this.clock.simMs,
      round:this.combat.engine.round,paused:this.mode==='ACTIVE_PAUSE',
      convertDuration:({value,to})=>to==='round'?Math.ceil(value/6000):value*6000},proposals);
    if (!result.state) throw Error('Invalid condition projection '+result.reason);
    this.conditionState=result.state;
    if (result.changes.length) {
      // A failed presentation cannot roll back a hit or interrupt the pipeline clock.
      try { this.world.game.worldPorts?.onConditions?.(result.changes); }
      catch (error) { this.lastConditionError=error.message; }
    }
  }

  serialize() {
    return {...super.serialize(),conditions:this.conditionState??null,nextDecision:this.nextDecision,turnWait:this.turnWait,
      playerActions:[...this.effects.keys()]};
  }

  restore(save) {
    super.restore(save);
    if (save.conditions) {
      const state=advanceEffects(save.conditions,{...save.conditions,paused:true},[]).state;
      if (!state) throw Error('Invalid saved conditions');
      this.conditionState=state;
    }
    this.nextDecision=save.nextDecision ?? this.clock.simMs;
    this.turnWait=save.turnWait ?? 0;
    const g=this.world.game;
    for (const commandId of save.playerActions ?? []) {
      const entry=this.pipeline.queue.get(commandId);
      if (!entry || entry.timeline.settled) continue;
      const {actorId,skillId,targetIds,targetPoint}=entry.intent;
      const actor=this.combat.getCombatant(actorId);
      const def=g._lookupCombatAction?.(skillId);
      if (actor && def) this.effects.set(commandId,resolve=>g._performCombatOrExploreAction(
        actor,def,this.combat.getCombatant(targetIds[0]),targetPoint,resolve));
    }
  }

  dispose() {
    this.effects.clear();
    this.presentations.clear();
    super.dispose();
  }
}
