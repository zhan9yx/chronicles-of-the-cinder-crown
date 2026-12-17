import { createConditionProjection, selectCombatTarget } from '../combat/effects/EncounterConditions.js';
import { worldSight } from './WorldSight.js';
import { HybridEncounter } from '../combat/hybrid/HybridEncounter.js';
import { createEncounterCatalog } from '../combat/hybrid/EncounterSkills.js';
import {
  chooseCombatAction,
  resolveSkillReach,
  revalidateCombatAction,
} from '../ai/CombatChoices.js';
import { SPECIES } from '../ai/ecology/SpeciesEcology.js';
import { MOVE_MATRIX, listLegalMoves } from '../ai/ecology/MoveRepertoire.js';

const warnings={stack:'向标记靠拢，分担冲击。',spread:'散开，保持距离。',tether:'注意连线。',ring:'离开环形危险区。'};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const RANGE_EPS=0.05;
const MOVE_BY_SKILL=new Map(Object.values(MOVE_MATRIX).flat().map(m=>[m.skillId,m]));

function readOwnEnumerableSyncFn(obj,key) {
  if (!obj || typeof obj!=='object') return null;
  const desc=Object.getOwnPropertyDescriptor(obj,key);
  if (!desc || !desc.enumerable || !Object.prototype.hasOwnProperty.call(desc,'value')) return null;
  const fn=desc.value;
  if (typeof fn!=='function') return null;
  const tag=Object.prototype.toString.call(fn);
  if (tag==='[object AsyncFunction]' || tag==='[object GeneratorFunction]' || tag==='[object AsyncGeneratorFunction]') {
    return null;
  }
  return fn;
}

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
        const skill=catalog.get(intent.skillId);
        const reach=resolveSkillReach(catalog,intent.skillId);
        if (!reach) return false;
        const fromUnit=g.combatService.getCombatant(intent.actorId);
        const toUnit=intent.targetIds[0] ? g.combatService.getCombatant(intent.targetIds[0]) : null;
        if (fromUnit && toUnit && fromUnit.id!==toUnit.id && fromUnit.faction!==toUnit.faction) {
          if (toUnit.hidden===true || toUnit.isStealth===true || toUnit.occluded===true || toUnit.visible===false) {
            return false;
          }
        }
        const from=fromUnit?.position;
        const to=toUnit?.position ?? intent.targetPoint;
        if (skill?.domain==='ecology') {
          const move=MOVE_BY_SKILL.get(intent.skillId);
          if (move && fromUnit) {
            const fromActor=this.actor(intent.actorId);
            if (!fromActor) return false;
            const species=this._speciesFor(fromUnit);
            const legal=listLegalMoves({
              actor:{
                ...fromActor,
                ...(Array.isArray(species?.weaponClasses) ? {weaponClasses:species.weaponClasses} : {}),
              },
              target:null,
              moves:[move],
              ready:()=>true,
              ignoreRange:true,
            });
            if (legal.length===0) return false;
          }
          if (from && to && reach.rangeM>0) {
            const d=distance(from,to);
            if (d>reach.rangeM+RANGE_EPS) return false;
            if (reach.minM>0 && d<reach.minM-RANGE_EPS) return false;
          }
        }
        if (!reach.requiresLOS) return true;
        if (!from || !to || distance(from,to)<0.01) return true;
        if (typeof g.worldPorts?.spatial?.check==='function') {
          try {
            const rev=typeof g.worldPorts.spatial.getRevision==='function'
              ? g.worldPorts.spatial.getRevision() : g.worldPorts.spatial.revision;
            const probe=g.worldPorts.spatial.check({
              from,to,domainId:fromUnit?.domainId ?? 0,floorId:fromUnit?.floorId ?? 0,revision:rev,
            });
            if (probe===false || probe===null || probe===undefined) return false;
            if (typeof probe==='object' && (probe.ok===false || probe.visible===false)) return false;
            return true;
          } catch { return false; }
        }
        return worldSight(g,from,to);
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
    this.projection=createConditionProjection({
      catalog,
      conditionRules:g.worldPorts?.conditionRules,
      getCombatant:id=>g.combatService.getCombatant(id),
      onConditions:changes=>g.worldPorts?.onConditions?.(changes),
      onFact:typeof g.worldPorts?.onFact==='function' ? fact=>g.worldPorts.onFact(fact) : null,
      resolveContactTarget:g.worldPorts?.resolveContactTarget,
      worldId:()=>g.activeWorldId ?? g.worldId ?? 'local',
      authority:()=>world.online ? (g.multiplayerRuntime?.session?.role==='host' ? 'host' : 'guest') : 'solo',
      clock:g.worldClock,
    });
    this.effectPlan=this.projection.effectPlan;
    this.presentations=new Map();
    this.world=world;
    this.nextDecision=0;
    this.turnWait=0;
    this.timelines=[];
    this._delegatedTurnIds=new Set();
    this._activeDelegatedTurn=null;
    this._handledTurnId=null;
    this.lastDecision=null;
    raid.begin(g.combat.combatants.values());
  }

  get conditionState() { return this.projection.state; }
  get lastConditionError() { return this.projection.lastConditionError; }
  get lastFactError() { return this.projection.lastFactError; }
  get tacticsEnabled() { return this.world.game.worldPorts?.seed?.tactics===true; }

  _canSee(fromId,toId,meta={}) {
    if (fromId===toId) return true;
    const g=this.world.game;
    const fromUnit=this.combat.getCombatant(fromId);
    const toUnit=this.combat.getCombatant(toId);
    if (!fromUnit?.position || !toUnit?.position) return false;
    if (toUnit.visible===false || toUnit.occluded===true) return false;
    if (meta?.isEnemy && (toUnit.hidden===true || toUnit.isStealth===true)) return false;
    if (fromUnit.domainId!=null && toUnit.domainId!=null && fromUnit.domainId!==toUnit.domainId) return false;
    if (meta?.requiresLOS===false) return true;
    if (toUnit.inLos===false || toUnit.lineOfSight===false) return false;
    if (fromUnit.floorId!=null && toUnit.floorId!=null && fromUnit.floorId!==toUnit.floorId) return false;
    if (typeof g.worldPorts?.spatial?.check==='function') {
      try {
        const rev=typeof g.worldPorts.spatial.getRevision==='function'
          ? g.worldPorts.spatial.getRevision() : g.worldPorts.spatial.revision;
        const probe=g.worldPorts.spatial.check({
          from:fromUnit.position,to:toUnit.position,
          domainId:fromUnit.domainId ?? 0,floorId:fromUnit.floorId ?? 0,revision:rev,
        });
        if (probe===false || probe===null || probe===undefined) return false;
        if (typeof probe==='object' && (probe.ok===false || probe.visible===false)) return false;
        return true;
      } catch { return false; }
    }
    if (distance(fromUnit.position,toUnit.position)<0.01) return true;
    return Boolean(worldSight(g,fromUnit.position,toUnit.position));
  }

  _isWalkable(pos) {
    if (!pos || !Number.isFinite(pos.x) || !Number.isFinite(pos.z)) return false;
    return this.world.game.worldDirector?.isWalkable?.(pos.x,pos.z)!==false;
  }

  _isAllowedMove(from,to,actorId) {
    const u=this.combat.getCombatant(actorId);
    if (u?.campId && typeof this.world.wild?.allowed==='function') {
      return Boolean(this.world.wild.allowed(from,to));
    }
    return true;
  }

  _effectiveFor(actorId) {
    const g=this.world.game;
    if (typeof g.worldPorts?.getEffective==='function') return g.worldPorts.getEffective(actorId) ?? null;
    if (typeof g.worldBinding?.inspectActor==='function') return g.worldBinding.inspectActor(actorId) ?? null;
    return null;
  }

  _speciesFor(unit) {
    const key=unit?.monsterAppearance?.speciesId ?? unit?.monsterSpeciesId;
    if (!key) return null;
    return (this.world.game.worldPorts?.species ?? this.world.wild?.species ?? SPECIES)?.[key] ?? null;
  }

  _isScriptedBoss(unit) {
    return Boolean(unit && (
      unit.scriptedBoss===true ||
      (typeof unit.bossScriptId==='string' && unit.bossScriptId.length>0) ||
      Boolean(unit.bossScript) ||
      (unit.isBoss===true && !unit.campId) ||
      (Array.isArray(unit.raidPhases) && unit.raidPhases.length>0 && !unit.campId)
    ));
  }

  _syncMovedPose(id,unit,position) {
    const g=this.world.game;
    g.worldEntities?.find(e=>e.id===id)?.mesh?.position?.copy?.(position);
    if (unit?.campId) this.world.wild?.camps?.updatePose?.(id,position);
  }

  _policyFrame(simMs=this.clock.simMs) {
    const g=this.world.game;
    const rawSec=typeof g.worldClock?.getTotalGameSeconds==='function'
      ? g.worldClock.getTotalGameSeconds() : Math.floor(simMs/1000);
    return {
      worldId:g.activeWorldId ?? g.worldId ?? 'local',
      gameSec:Number.isFinite(rawSec) && rawSec>=0 ? rawSec : 0,
      simMs,
      round:this.combat.engine.round,
      tick:Number.isSafeInteger(this.world.tickId) && this.world.tickId>=0 ? this.world.tickId : 0,
    };
  }

  _resolveChooseIntent(opts=null) {
    if (opts && typeof opts==='object' && Object.prototype.hasOwnProperty.call(opts,'chooseIntent')) {
      const desc=Object.getOwnPropertyDescriptor(opts,'chooseIntent');
      if (desc && desc.enumerable && Object.prototype.hasOwnProperty.call(desc,'value')) {
        if (desc.value===null) return null;
        const fn=readOwnEnumerableSyncFn(opts,'chooseIntent');
        if (fn) return fn;
      }
    }
    return readOwnEnumerableSyncFn(this.world.game.worldPorts,'chooseIntent');
  }

  _selectionFor(actorId,opts=null) {
    if (typeof actorId!=='string' || !actorId) return null;
    if (opts && typeof opts==='object' && Object.prototype.hasOwnProperty.call(opts,'selection')) {
      const desc=Object.getOwnPropertyDescriptor(opts,'selection');
      if (desc && desc.enumerable && Object.prototype.hasOwnProperty.call(desc,'value')) {
        return desc.value ?? null;
      }
      return null;
    }
    const ports=this.world.game.worldPorts;
    if (typeof ports?.getRoleSelection==='function') {
      try { return ports.getRoleSelection(actorId) ?? null; } catch { return null; }
    }
    const table=ports?.roleSelections;
    if (table instanceof Map) return table.get(actorId) ?? null;
    if (Array.isArray(table)) {
      for (let i=0; i<table.length; i+=1) {
        const row=table[i];
        if (!row || typeof row!=='object') continue;
        const desc=Object.getOwnPropertyDescriptor(row,'actorId');
        if (desc && desc.enumerable && Object.prototype.hasOwnProperty.call(desc,'value') && desc.value===actorId) {
          return row;
        }
      }
      return null;
    }
    if (table && typeof table==='object' && actorId!=='__proto__' && actorId!=='constructor' && actorId!=='prototype') {
      const desc=Object.getOwnPropertyDescriptor(table,actorId);
      if (desc && desc.enumerable && Object.prototype.hasOwnProperty.call(desc,'value')) {
        return desc.value ?? null;
      }
    }
    if (typeof this.world.wild?.getRoleSelection==='function') {
      try { return this.world.wild.getRoleSelection(actorId) ?? null; } catch { return null; }
    }
    if (typeof this.world.wild?.camps?.getRoleSelection==='function') {
      try { return this.world.wild.camps.getRoleSelection(actorId) ?? null; } catch { return null; }
    }
    return null;
  }

  _hasCommandSeat(actorId,opts=null) {
    if (typeof actorId!=='string' || !actorId) return false;
    if (typeof opts?.commandSeat==='boolean') return opts.commandSeat;
    if (opts?.commandSeatId!==undefined) return opts.commandSeatId===actorId;
    const ports=this.world.game.worldPorts;
    if (typeof ports?.hasCommandSeat==='function') {
      try { return ports.hasCommandSeat(actorId)===true; } catch { return false; }
    }
    if (ports?.commandSeatId!==undefined) return ports.commandSeatId===actorId;
    if (ports?.commandSeatIds instanceof Set) return ports.commandSeatIds.has(actorId);
    if (Array.isArray(ports?.commandSeatIds)) return ports.commandSeatIds.includes(actorId);
    return false;
  }

  _pickTarget(actorUnit,candidateUnits,preferredTargetId,frame,chooseIntentPort=undefined) {
    if (!actorUnit || !candidateUnits.length) return null;
    const ports=this.world.game.worldPorts;
    const observer=chooseIntentPort===undefined ? this._resolveChooseIntent() : chooseIntentPort;
    const picked=selectCombatTarget({
      actor:actorUnit,
      targets:candidateUnits,
      conditionState:this.conditionState,
      frame,
      known:ports?.getKnown?.(actorUnit.id) ?? [],
      preferredTargetId,
      smartCasterFocus:Boolean(this.combat.engine.difficultyConfig?.aiFocusSquishyCasters),
      roll:ports?.decisionRoll,
      canSee:(a,b,m)=>this._canSee(a,b,m),
      ...(observer ? {chooseIntent:observer} : {}),
    });
    if (!picked || picked.ok===false || !picked.targetId) return null;
    return this.actor(picked.targetId);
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

  advanceNpc(actor,target=null,proposal=null,options={}) {
    const opts=options && typeof options==='object' ? options : {};
    if (!actor?.alive || !actor.pos) {
      return {ok:false,status:'rejected',kind:'idle',actorId:actor?.actorId ?? null,reason:'invalid_actor'};
    }
    const id=actor.actorId,u=this.combat.getCombatant(id);
    if (!u) return {ok:false,status:'rejected',kind:'idle',actorId:id,reason:'missing_actor'};
    if ([...this.pipeline.queue.values()].some(e=>e.intent.actorId===id)) {
      return {ok:false,status:'rejected',kind:'idle',actorId:id,reason:'busy'};
    }
    if (opts.paused===true || this.mode==='ACTIVE_PAUSE') {
      return {ok:false,status:'rejected',kind:'idle',actorId:id,reason:'paused'};
    }
    const {game:g,raid}=this.world;
    const ports=g.worldPorts;
    const slot=raid.slots.get(id) ?? null;
    const actorSnap=slot ? {...actor,controller:slot.controller,peerId:slot.peerId,role:slot.role,squadIndex:slot.squadIndex} : actor;
    const policyFrame=this._policyFrame(this.clock.simMs);
    const combatants=[...this.combat.engine.combatants.values()];
    const allies=[];
    const enemies=[];
    for (const c of combatants) {
      if (!c) continue;
      const snap=this.actor(c.id);
      if (c.faction===u.faction) allies.push({actor:snap,unit:c});
      else enemies.push({actor:snap,unit:c});
    }
    const species=opts.species ?? this._speciesFor(u);
    const order=opts.order ?? (slot ? (raid.orders.get(slot.squadIndex) ?? null) : null);
    const budget=this.combat.getBudgetSnapshot(id);
    const canSee=typeof opts.canSee==='function' ? opts.canSee : (a,b,m)=>this._canSee(a,b,m);
    const isWalkable=typeof opts.isWalkable==='function' ? opts.isWalkable : p=>this._isWalkable(p);
    const isAllowedMove=typeof opts.isAllowedMove==='function' ? opts.isAllowedMove : (a,b,who)=>this._isAllowedMove(a,b,who);
    const turnBased=opts.turnBased ?? this.turnBased;
    const activeId=this.combat.engine.getActiveCombatant?.()?.id ?? null;
    const isActiveTurn=opts.isActiveTurn ?? (!turnBased || activeId===id);
    const turnId=opts.turnId ?? (turnBased ? (this.combat.getCurrentTurnId?.() ?? null) : null);
    const tactics=opts.tactics ?? this.tacticsEnabled;
    const known=Array.isArray(opts.known) ? opts.known : (ports?.getKnown?.(id) ?? []);
    const effective=opts.effective!==undefined ? opts.effective : this._effectiveFor(id);
    const selection=this._selectionFor(id,opts);
    const commandSeat=this._hasCommandSeat(id,opts);
    const chooseIntentPort=this._resolveChooseIntent(opts);

    const decision=chooseCombatAction({
      actor:actorSnap,
      unit:u,
      catalog:this.catalog,
      allies,
      enemies,
      proposal,
      order,
      telegraphs:opts.telegraphs ?? [],
      callouts:opts.callouts ?? [],
      preferredTargetId:opts.preferredTargetId ?? target?.actorId ?? null,
      preferredTarget:target,
      conditionState:this.conditionState,
      effective,
      known,
      frame:{...policyFrame,revision:this.epoch,dtMs:opts.dtMs ?? 100},
      budget,
      ready:(who,skillId)=>this.ready(who,skillId),
      effectiveCost:(who,skill)=>this.effectiveCost(who,skill),
      canSee,
      isWalkable,
      isAllowedMove,
      species,
      role:opts.role ?? slot?.role ?? u.role,
      selection,
      commandSeat,
      safePoints:opts.safePoints ?? null,
      escape:opts.escape ?? null,
      home:opts.home ?? null,
      regroup:opts.regroup ?? null,
      parleyContext:opts.parleyContext ?? null,
      interruptWindow:opts.interruptWindow ?? null,
      tactics,
      turnBased,
      turnId,
      allowOffTurnReactions:Boolean(opts.allowOffTurnReactions),
      isActiveTurn,
      mode:this.mode,
      paused:opts.paused===true,
      smartCasterFocus:Boolean(this.combat.engine.difficultyConfig?.aiFocusSquishyCasters),
      roll:opts.roll ?? ports?.decisionRoll,
      coordinate:Boolean(opts.coordinate),
      maxCandidates:opts.maxCandidates,
      maxLookahead:opts.maxLookahead,
      tacticalLoad:opts.tacticalLoad,
      ...(chooseIntentPort ? {chooseIntent:chooseIntentPort} : {}),
    });
    this.lastDecision=decision;

    if (decision.status==='rejected' || decision.status==='no_target' ||
        decision.status==='idle' || decision.status==='talk') {
      return decision;
    }

    if (decision.status==='move' && decision.destination) {
      if ((budget?.moveRemainingMeters ?? 0)<0.2) {
        return {...decision,ok:false,status:'rejected',kind:'idle',reason:'no_movement'};
      }
      if (!isWalkable(decision.destination,id) || !isAllowedMove(actorSnap.pos,decision.destination,id)) {
        return {...decision,ok:false,status:'rejected',kind:'idle',reason:'move_blocked'};
      }
      const moved=this.move(id,decision.destination);
      if (moved.ok) this._syncMovedPose(id,u,moved.position);
      return {
        ...decision,
        ok:Boolean(moved.ok),
        status:moved.ok ? 'move' : 'rejected',
        kind:moved.ok ? 'move' : 'idle',
        reason:moved.ok ? decision.reason : (moved.code ?? 'move_failed'),
        moved,
      };
    }

    if (decision.status==='action' && decision.action) {
      const preCheck=revalidateCombatAction({
        actor:this.actor(id),
        unit:u,
        action:decision.action,
        catalog:this.catalog,
        order,
        conditionState:this.conditionState,
        frame:policyFrame,
        getActor:tid=>this.actor(tid),
        getUnit:tid=>this.combat.getCombatant(tid),
        ready:(who,skillId)=>this.ready(who,skillId),
        budget:this.combat.getBudgetSnapshot(id),
        effectiveCost:(who,skill)=>this.effectiveCost(who,skill),
        canSee,
        expectedController:actorSnap.controller,
        expectedControlRevision:actorSnap.controlRevision,
        requireInRange:!decision.destination,
        requireActiveTurn:turnBased,
        activeActorId:activeId,
        species,
        selection,
      });
      if (!preCheck.ok) {
        return {ok:false,status:'rejected',kind:'idle',actorId:id,reason:preCheck.reason,decision};
      }
      let moved=null;
      if (decision.destination) {
        if ((this.combat.getBudgetSnapshot(id)?.moveRemainingMeters ?? 0)<0.2 ||
            !isWalkable(decision.destination,id) ||
            !isAllowedMove(actorSnap.pos,decision.destination,id)) {
          return {ok:false,status:'rejected',kind:'idle',actorId:id,reason:'move_blocked',decision};
        }
        moved=this.move(id,decision.destination);
        if (!moved.ok) {
          return {ok:false,status:'rejected',kind:'idle',actorId:id,reason:moved.code ?? 'move_failed',moved,decision};
        }
        this._syncMovedPose(id,u,moved.position);
        const postCheck=revalidateCombatAction({
          actor:this.actor(id),
          unit:this.combat.getCombatant(id),
          action:decision.action,
          catalog:this.catalog,
          order,
          conditionState:this.conditionState,
          frame:policyFrame,
          getActor:tid=>this.actor(tid),
          getUnit:tid=>this.combat.getCombatant(tid),
          ready:(who,skillId)=>this.ready(who,skillId),
          budget:this.combat.getBudgetSnapshot(id),
          effectiveCost:(who,skill)=>this.effectiveCost(who,skill),
          canSee,
          expectedController:actorSnap.controller,
          expectedControlRevision:actorSnap.controlRevision,
          requireInRange:true,
          requireActiveTurn:turnBased,
          activeActorId:activeId,
          species,
          selection,
        });
        if (!postCheck.ok) {
          if (postCheck.reason==='out_of_range' || postCheck.reason==='too_close') {
            return {
              ok:true,status:'move',kind:'move',actorId:id,destination:moved.position,
              action:null,reason:'moved_toward_target',moved,decision,
            };
          }
          return {ok:false,status:'rejected',kind:'idle',actorId:id,reason:postCheck.reason,moved,decision};
        }
      }
      const req={
        commandId:this.nextId(),
        actorId:id,
        skillId:decision.action.skillId,
        targetIds:[...(decision.action.targetIds ?? [])],
        targetPoint:decision.action.targetPoint ?? null,
        priority:decision.action.priority ?? 0,
        ...(decision.action.partId ? {partId:decision.action.partId} : {}),
      };
      if (opts.immediate===true && this.turnBased) {
        const resolved=this.resolveTurn(req);
        if (resolved.receipt?.ok) {
          this.timelines=[resolved.timeline];
          this.projectEffects({
            receipts:[resolved.receipt],
            timelines:[resolved.timeline],
            paused:false,
          });
          g._checkCombatVictoryOrDefeat?.();
          g._syncHud?.();
        }
        return resolved.ok
          ? {...resolved,ok:true,status:'action',kind:'combat',actorId:id,action:req,moved,decision}
          : {ok:false,status:'rejected',kind:'idle',actorId:id,reason:resolved.code ?? 'resolve_rejected',receipt:resolved,moved,decision};
      }
      const submitted=this.submit(req);
      return submitted.ok
        ? {...submitted,ok:true,status:'action',kind:'combat',actorId:id,action:req,moved,decision}
        : {ok:false,status:'rejected',kind:'idle',actorId:id,reason:submitted.code ?? 'submit_rejected',receipt:submitted,moved,decision};
    }

    return {ok:false,status:'rejected',kind:'idle',actorId:id,reason:'unhandled_decision',decision};
  }

  // Explicit opt-in for single-player turn-based companion delegation (consumed by WP-20U).
  setTurnDelegation(actorId,enabled=true) {
    if (typeof actorId!=='string' || !actorId.trim()) return {ok:false,reason:'invalid_actor_id'};
    const unit=this.combat.getCombatant(actorId);
    const slot=this.world.raid.slots.get(actorId);
    if (enabled && slot?.controller==='human') return {ok:false,reason:'human_controlled'};
    if (enabled && this._isScriptedBoss(unit)) return {ok:false,reason:'scripted_boss'};
    if (enabled) this._delegatedTurnIds.add(actorId);
    else this._delegatedTurnIds.delete(actorId);
    return {ok:true,actorId,delegated:this._delegatedTurnIds.has(actorId)};
  }

  canDelegateTurn(actorOrId,options={}) {
    const opts=options && typeof options==='object' ? options : {};
    if (!opts.ignoreMode && !this.turnBased) return false;
    if (!this.combat.engine.inCombat || opts.manual===true) return false;
    const id=typeof actorOrId==='string' ? actorOrId : (actorOrId?.id ?? actorOrId?.actorId ?? null);
    if (!id) return false;
    const unit=this.combat.getCombatant(id);
    if (!unit || (Number(unit.hp) || 0)<=0 || unit.manualControl===true) return false;
    if (this._isScriptedBoss(unit)) return false;
    if (unit.faction==='party') {
      const slot=this.world.raid.slots.get(id);
      if (slot?.controller==='human') return false;
      const g=this.world.game;
      const explicit=opts.delegated===true ||
        this._delegatedTurnIds.has(id) ||
        g.worldPorts?.isTurnDelegated?.(id)===true ||
        (this.tacticsEnabled && Array.isArray(g.worldPorts?.seed?.delegatedTurnIds) &&
          g.worldPorts.seed.delegatedTurnIds.includes(id));
      if (!explicit) return false;
      if (id===g.selectedPartyId && !this._delegatedTurnIds.has(id) && opts.delegated!==true) return false;
      return true;
    }
    return Boolean(unit.campId || opts.delegated===true);
  }

  _finishTurnOnce(actorId,turnId,reason='delegated_turn_complete',options={}) {
    const {game:g}=this.world,engine=this.combat.engine;
    if (this._activeDelegatedTurn?.turnId===turnId) this._activeDelegatedTurn=null;
    if (!engine.inCombat) return {ok:false,advanced:false};
    const round=engine.round;
    const adv=this.combat.advanceTurnOnce({expectedActorId:actorId,expectedTurnId:turnId,reason});
    if (adv?.advanced===true) {
      if (engine.round>round) this.onRound?.(engine.round-round);
      if (options.notify!==false) {
        g._checkCombatVictoryOrDefeat?.();
        g._syncHud?.();
        g._advanceIfAiTurn?.();
      }
    }
    return adv ?? {ok:false,advanced:false};
  }

  // Explicit single-player turn-based delegation entry for WP-20U.
  // Preserves human-controlled seats and authored boss scripts, and advances a turn at most once.
  runDelegatedTurn(actorOrId=null,options={}) {
    const isSpec=actorOrId && typeof actorOrId==='object' && !actorOrId.id && !actorOrId.position && 'actorId' in actorOrId;
    const opts=isSpec ? {...actorOrId,...(options && typeof options==='object' ? options : {})}
      : (options && typeof options==='object' ? options : {});
    if (!this.turnBased) return {ok:false,status:'rejected',reason:'not_turn_based',advanced:false};
    const {raid}=this.world,engine=this.combat.engine;
    if (!engine.inCombat) return {ok:false,status:'rejected',reason:'not_in_combat',advanced:false};
    const active=engine.getActiveCombatant();
    if (!active) return {ok:false,status:'rejected',reason:'no_active_combatant',advanced:false};
    const requestedId=isSpec ? actorOrId.actorId
      : (typeof actorOrId==='string' ? actorOrId : (actorOrId?.id ?? actorOrId?.actorId ?? active.id));
    if (requestedId!==active.id) return {ok:false,status:'rejected',reason:'not_active_turn',advanced:false};
    if (!this.canDelegateTurn(active,opts)) {
      const reason=this._isScriptedBoss(active) ? 'scripted_boss'
        : (raid.slots.get(active.id)?.controller==='human' ? 'human_controlled' : 'not_delegated');
      return {ok:false,status:'rejected',reason,actorId:active.id,advanced:false};
    }
    const turnId=this.combat.getCurrentTurnId?.() ?? `${engine.round}:${engine.turnIndex}:${active.id}`;
    if (opts.turnId!==undefined && opts.turnId!==null && opts.turnId!==turnId) {
      return {ok:false,status:'rejected',reason:'stale_turn',actorId:active.id,turnId,advanced:false};
    }
    if (this.busy || this._handledTurnId===turnId || this._activeDelegatedTurn?.turnId===turnId) {
      return {ok:false,status:'duplicate',reason:'turn_already_handled',actorId:active.id,turnId,advanced:false};
    }
    this._handledTurnId=turnId;
    const id=active.id;
    const tactics=opts.tactics ?? this.tacticsEnabled;
    let proposal=opts.proposal ?? null;
    let preferredTarget=null;
    let telegraphs=opts.telegraphs ?? [];
    let callouts=opts.callouts ?? [];
    const policyFrame=this._policyFrame(this.clock.simMs);
    const chooseIntentPort=this._resolveChooseIntent(opts);
    if (active.faction==='party' && !proposal && raid.slots.has(id)) {
      const stepFrame={
        simMs:this.clock.simMs,dtMs:100,telegraphs,revision:this.epoch,tick:this.world.tickId ?? 0,
        turnBased:true,activeActorId:id,turnId,includeIdle:true,tactics,
      };
      const stepped=raid.step(stepFrame,this,{
        turnBased:true,activeActorId:id,turnId,includeIdle:true,tactics,
        canSee:(a,b,m)=>this._canSee(a,b,m),isWalkable:p=>this._isWalkable(p),
      });
      proposal=stepped.proposals.find(d=>d.actorId===id) ?? null;
      telegraphs=stepped.telegraphs;
      callouts=stepped.callouts;
      const enemyUnits=stepped.enemies.map(e=>this.combat.getCombatant(e.actorId)).filter(u=>u && u.hp>0);
      preferredTarget=this._pickTarget(active,enemyUnits,stepped.enemies[0]?.actorId ?? null,policyFrame,chooseIntentPort);
    } else if (active.faction!=='party') {
      const allyUnits=[...raid.slots.keys()].map(key=>this.combat.getCombatant(key)).filter(u=>u && u.hp>0);
      const allies=allyUnits.map(u=>this.actor(u.id)).filter(a=>a?.alive);
      const preferred=raid.threat.get(id)?.choose({simMs:this.clock.simMs,dtMs:0},allies);
      preferredTarget=this._pickTarget(active,allyUnits,preferred,policyFrame,chooseIntentPort);
    }
    const result=this.advanceNpc(this.actor(id),preferredTarget,proposal,{
      ...opts,
      telegraphs,
      callouts,
      turnBased:true,
      turnId,
      isActiveTurn:true,
      tactics,
      coordinate:!proposal && active.faction==='party',
    });
    if (result?.ok && result.status==='action' && this.busy && opts.immediate!==true) {
      this._activeDelegatedTurn={actorId:id,turnId,commandId:result.action?.commandId ?? null};
      return {...result,actorId:id,turnId,pending:true,advanced:false};
    }
    const adv=opts.autoEndTurn!==false
      ? this._finishTurnOnce(id,turnId,`delegated_${result?.status ?? 'done'}`,{notify:opts.notify})
      : {ok:false,advanced:false};
    return {...(result ?? {ok:false,status:'rejected'}),actorId:id,turnId,pending:false,advanced:adv.advanced===true};
  }

  // Keep authored boss scripts on their existing turn handler. Camp actors use their
  // own repertoire, and relinquish initiative only after recovery or interruption.
  tacticalCamp(ms,output) {
    const engine=this.combat.engine;
    const active=engine.getActiveCombatant();
    if (this._activeDelegatedTurn && !this.busy) {
      const pending=this._activeDelegatedTurn;
      const curTurn=this.combat.getCurrentTurnId?.() ?? null;
      if (active?.id===pending.actorId && (curTurn===pending.turnId || pending.turnId===null)) {
        this._finishTurnOnce(pending.actorId,pending.turnId,'delegated_action_settled');
      } else {
        this._activeDelegatedTurn=null;
      }
      return;
    }
    if (!active || !active.campId || this._isScriptedBoss(active) || this.busy) return;
    const {raid}=this.world;
    const id=active.id;
    const turnId=this.combat.getCurrentTurnId?.() ?? `${engine.round}:${engine.turnIndex}:${id}`;
    if (!output.timelines.some(t=>t.actorId===id)) {
      if (this._handledTurnId===turnId) {
        this._finishTurnOnce(id,turnId,'camp_turn_complete');
        return;
      }
      this.turnWait+=ms;
      if (this.turnWait<350) return;
      this.turnWait=0;
      this._handledTurnId=turnId;
      const actor=this.actor(id);
      const allyUnits=[...raid.slots.keys()].map(key=>this.combat.getCombatant(key)).filter(u=>u && u.hp>0);
      const allies=allyUnits.map(u=>this.actor(u.id)).filter(a=>a?.alive);
      const preferred=raid.threat.get(id)?.choose({simMs:this.clock.simMs,dtMs:0},allies);
      const target=this._pickTarget(active,allyUnits,preferred,this._policyFrame());
      const res=this.advanceNpc(actor,target,null,{turnBased:true,turnId,isActiveTurn:true});
      if (res?.ok && res.status==='action' && this.busy) {
        this._activeDelegatedTurn={actorId:id,turnId,commandId:res.action?.commandId ?? null};
        return;
      }
    }
    this._finishTurnOnce(id,turnId,'camp_turn_complete');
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
    const tacticsFlag=this.tacticsEnabled;
    const frame={...output,dtMs,revision:this.epoch,tick:this.world.tickId,tactics:tacticsFlag,includeIdle:tacticsFlag};
    const tactics=raid.step(frame,this,{
      tactics:tacticsFlag,includeIdle:tacticsFlag,
      canSee:(a,b,m)=>this._canSee(a,b,m),isWalkable:p=>this._isWalkable(p),
    });
    for (const c of tactics.callouts) {
      const area=tactics.telegraphs.find(t=>t.id===c.telegraphId);
      g.hud?.showRegionBanner('团队提示',g.worldPorts?.callout?.(c.calloutKey) ??
        warnings[area?.shape] ?? '避开首领攻击范围。');
    }
    const partyUnits=[...raid.slots.keys()].map(id=>this.combat.getCombatant(id)).filter(u=>u && u.hp>0);
    const enemies=tactics.enemies.filter(e=>e.alive);
    const enemyUnits=enemies.map(e=>this.combat.getCombatant(e.actorId)).filter(u=>u && u.hp>0);
    const policyFrame=this._policyFrame(output.simMs);
    const sharedOpts={telegraphs:tactics.telegraphs,callouts:tactics.callouts,tactics:tacticsFlag,dtMs};
    for (const e of enemies) {
      const unit=this.combat.getCombatant(e.actorId);
      const target=this._pickTarget(unit,partyUnits,e.targetActorId,policyFrame);
      this.advanceNpc(e,target,null,sharedOpts);
    }
    for (const d of tactics.proposals) {
      if (d.actorId!==g.selectedPartyId && raid.slots.get(d.actorId)?.controller!=='human') {
        const unit=this.combat.getCombatant(d.actorId);
        const fallback=this._pickTarget(unit,enemyUnits,enemies[0]?.actorId ?? null,policyFrame);
        this.advanceNpc(this.actor(d.actorId),fallback,d,sharedOpts);
      }
    }
  }

  projectEffects(output) {
    if (!this.conditionState && !output.receipts.length) return;
    const entries=[];
    for (const receipt of output.receipts) {
      if (!receipt?.ok) continue;
      const command=receipt.events?.find(e=>e.type==='combat/action_resolved')?.causedByCommandId;
      const timeline=output.timelines.find(t=>t.commandId===command);
      if (timeline) entries.push({receipt,timeline});
    }
    this.projection.project({
      entries,
      mode:this.mode,
      simMs:this.clock.simMs,
      round:this.combat.engine.round,
      paused:output.paused===true || this.mode==='ACTIVE_PAUSE',
    });
  }

  serialize() {
    return {...super.serialize(),conditions:this.conditionState??null,nextDecision:this.nextDecision,turnWait:this.turnWait,
      playerActions:[...this.effects.keys()]};
  }

  restore(save) {
    super.restore(save);
    if (save.conditions) this.projection.restore(save.conditions);
    else if (save.conditions===null) this.projection.restore(null);
    this.nextDecision=save.nextDecision ?? this.clock.simMs;
    this.turnWait=save.turnWait ?? 0;
    this._activeDelegatedTurn=null;
    this._handledTurnId=null;
    this.lastDecision=null;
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
    this._delegatedTurnIds.clear();
    this._activeDelegatedTurn=null;
    this._handledTurnId=null;
    this.lastDecision=null;
    this.projection.dispose();
    super.dispose();
  }
}
