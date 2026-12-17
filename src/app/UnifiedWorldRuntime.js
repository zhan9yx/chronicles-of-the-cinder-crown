import { ComplexWorld, validateComplexSnapshots } from './ComplexWorld.js';
import { chooseIntent } from '../input/prompts/IntentPriority.js';
import { RaidRuntime } from '../party/raid/RaidRuntime.js';
import { ResidentInteractions } from './ResidentInteractions.js';
import { WildernessStream } from './WildernessStream.js';
import { PlayerPerspective } from './PlayerPerspective.js';
import { OnlineCombatView } from './OnlineCombatView.js';
import { LiveEncounter } from './LiveEncounter.js';
import { weatherAt } from './SeedQuestTelemetry.js';
import { ITEM_CATALOG } from '../rules/ProgressionLootAndMerchants.js';

const keyOf=g=>JSON.stringify([g.activeWorldId ?? null,g.seed,g.party[0].id]);

// The hero may not exist yet. Check the seed carried by the existing session
// key before restoring sibling services, then check the full key in restore().
export function validateWorldSeed(seed,snapshot) {
  if (snapshot==null) return;
  const key=Object.getOwnPropertyDescriptor(snapshot,'key')?.value;
  const parts=typeof key==='string' ? JSON.parse(key) : null;
  if (!Array.isArray(parts) || parts.length!==3 || parts[1]!==seed) throw Error('World seed mismatch');
}

const modes={TURN_BASED:'战术回合',REALTIME:'即时战斗',ACTIVE_PAUSE:'战术暂停'};
const choices={ACCEPT_TOLL_TRUCE:'交钱通行',BRIBE:'尝试收买',DEMAND_SURRENDER:'要求投降',
  INTIMIDATE:'威吓',LEAVE:'退开'};

export class UnifiedWorldRuntime {
  constructor(game) {
    this.game=game;
    this.key=keyOf(game);
    this.mode='TURN_BASED';
    this.epoch=this.tickId=this.simMs=this.elapsed=0;
    this.raid=new RaidRuntime(this.key,game.party[0].id);
    this.syncParty();
    this.complexes=new ComplexWorld(game);
    this.wild=new WildernessStream(game,game.worldPorts);
    this.residents=new ResidentInteractions(game,this.raid,game.worldPorts);
    this.director=game.worldDirector;
    this.director?.setResidents?.(this.residents);
    this.director?.setActivePaths?.(game.activePaths);
    // Only an explicitly configured prototype library needs asynchronous I/O.
    // Keep the save rows dormant until a later frame can restore them together.
    const sites=game.worldPorts?.complexes;
    // buildModules applies to the whole batch, never opt unrelated plans in.
    const pilot=sites?.length && sites.every(c=>['courtyard_hotel','palace_precinct'].includes(c?.spec?.id));
    if (pilot || sites?.some(c=>c?.loadPrototypes===true || c?.prototypeLibrary || c?.library?.load)) {
      this.pendingSites=[];
      this.preparation=this.complexes.prepare(pilot ? {buildModules:true} : {}).then(report=>report,
        error=>({ok:false,reason:error.message})).then(report=>{
        if (this.disposed) this.complexes.dispose();
        else this.siteReview=report;
      });
    }
    this.keydown=e=>this.shortcut(e);
    globalThis.window?.addEventListener('keydown',this.keydown,true);
  }

  get online() { return Boolean(this.game.multiplayerRuntime?.session?.roomId); }
  get realtime() { return !this.online && this.mode!=='TURN_BASED'; }

  syncParty() {
    const party=this.game.party;
    for (const id of this.raid.slots.keys()) if (!party.some(u=>u.id===id)) this.raid.roster.leave(id);
    this.raid.refresh();
    for (const u of party) if (!this.raid.slots.has(u.id))
      this.raid.join({actorId:u.id,peerId:u===party[0]?'local':null,role:u.role ?? 'DPS'});
  }

  begin() {
    if (this.online) return;
    this.game.seedSession?.presentation?.invalidate('combat');
    this.syncParty();
    this.battle?.dispose();
    this.battle=new LiveEncounter(this,++this.epoch,this.mode);
  }

  switchMode(mode) {
    const g=this.game;
    if (this.online || !Object.hasOwn(modes,mode) || (mode==='ACTIVE_PAUSE' && !g.combat.inCombat) ||
        (this.battle?.busy && (mode==='TURN_BASED' || this.mode==='TURN_BASED')) ||
        (mode==='ACTIVE_PAUSE' && !this.realtime)) return false;
    this.mode=mode;
    this.battle?.clock.setMode(mode,true);
    if (g.combat.inCombat) {
      if (this.realtime) g.renderer3d?.exitTacticalCombatCamera?.();
      else {
        g.renderer3d?.enterTacticalCombatCamera?.({center:g.party[0].position});
        g._advanceIfAiTurn?.();
      }
      g._syncHud?.();
    }
    g.hud?.showRegionBanner(modes[mode],this.realtime?'Shift+P 暂停或继续，Shift+Y 返回回合':'Shift+Y 切换即时战斗');
    return true;
  }

  shortcut(e) {
    const g=this.game;
    if (!e.shiftKey || e.ctrlKey || e.altKey || e.metaKey || g.inTitleFlythrough ||
        !['KeyV','KeyY','KeyP','KeyU'].includes(e.code) || e.target?.isContentEditable ||
        ['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName) ||
        g.hud?.v11Panels?.isBardicInstrumentPlaybarOpen?.() || this.paused()) return;
    // Respect an explicit user chord. The default Shift+V has no key-map owner.
    const owner=g.inputRouter?.keyBindings?.resolveKeyboardEvent(e,{state:g.inputRouter.getActivePcState()});
    if (owner && owner.actionId!=='mount_toggle') return;
    const intent={intentId:e.code,actionId:e.code,targetId:null,layer:'shortcut',priority:0,
      distanceM:0,enabled:true,labelKey:e.code};
    const chosen=chooseIntent({actionId:e.code,isComposing:e.isComposing,keyCode:e.keyCode,repeat:e.repeat},[intent],
      {modalOpen:g.inputRouter?.stack?.isModalActive?.(),fishingOverlayOpen:g._fishingOverlayOpen});
    if (!chosen.winner) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.repeat) return;
    if (e.code==='KeyV') {
      if (g.mountController?.isMounted || (g.combat.inCombat && !this.realtime)) return;
      const ent=g.worldEntities.find(x=>x.id===g.party[0].id);
      if (!ent || !g.renderer3d?.camera) return;
      this.view ??= new PlayerPerspective(g,ent,g.worldPorts?.wearable ?? g.lookupWearable);
      this.view.rig.toggle();
    } else if (this.online) g.hud.showRegionBanner('联机由房主结算','当前房间使用战术回合。');
    else if (e.code==='KeyY') {
      if (!this.switchMode(this.realtime?'TURN_BASED':'REALTIME'))
        g.hud.showRegionBanner('动作尚未结束','先继续战斗，动作结束后再切换。');
    } else if (e.code==='KeyP' && this.realtime)
      this.switchMode(this.mode==='ACTIVE_PAUSE'?'REALTIME':'ACTIVE_PAUSE');
    else if (e.code==='KeyU' && !g.combat.inCombat) {
      if (this.wild.offer) this.parley(this.wild.offer);
      else this.residents.open();
    }
  }

  parley(offer) {
    const g=this.game,hero=g.party[0],actorId=hero.id;
    const naming=this.namingChoice(offer,hero);
    g.hud.openCinematicDialogue({speakerName:this.wild.entities.get(offer.actorId)?.name,
      speakerTitle:'交涉',text:[offer.lineZh,offer.tellZh].filter(Boolean).join(' '),
      choices:offer.optionIds.map(id=>({label:choices[id],onSelect:()=>{
        if (this.disposed || this.online || g.combat.inCombat || g.party[0]!==hero || this.wild.offer!==offer) return;
        this.wild.offer=null;
        g._exitDialogue();
        const answer=this.wild.camps.answer(offer.actorId,id,{simMs:this.simMs,
          day:g.worldClock.getCalendarDate().day,goldGp:g.economyLedger.getBalanceGp(actorId),
          intimidation:hero.abilities?.CHA ?? 0},amountGp=>g.economyLedger.debit({
            actorId,amountGp,commandId:'parley/'+offer.actorId+'/'+offer.expiresAtMs,kind:'tax_tariff',
          }).ok);
        const balance=g.economyLedger.getBalanceGp(actorId);
        g.gold=hero.goldGp=balance;
        if (g.tradeSystem) g.tradeSystem.gold=balance;
        if (g.authoritativeCharacterRecord) g.authoritativeCharacterRecord.goldGp=balance;
        g.hud.showRegionBanner('交涉',answer?.lineZh ?? '未能达成交易。');
      }})).concat(naming ? [naming] : [])});
  }

  namingChoice(offer,hero) {
    const g=this.game,growth=g.growthRuntime;
    if (!growth?.flags.evolution || growth.parked || this.online) return null;
    const {actorId}=offer,campId=this.wild.entities.get(actorId)?.unit?.campId;
    const member=campId && this.wild.readMember({campId,actorId});
    const rules=growth.campHooks.evolutionRules;
    const node=member && rules?.matchNode(member);
    const edge=node && rules.edgesFrom(node.id).find(e=>e.trigger==='naming');
    if (!edge) return null;
    const request={worldId:growth.worldId,campId,actorId,expectedRevision:member.revision,
      edgeId:edge.id,titleId:'title_ashscale',commandId:['name',actorId,member.revision,offer.expiresAtMs].join('/')};
    const current=()=>!this.disposed && !this.online && !g.combat.inCombat && g.party[0]===hero &&
      hero.hp>0 && g.activeWorldId===request.worldId && g.growthRuntime===growth &&
      this.wild.offer===offer && this.simMs<offer.expiresAtMs;
    const explain=result=>g.hud.showRegionBanner('冠名未完成',{
      expansion_pack_unapproved:'目标族群尚未获准进入这个世界。',
      missing_naming_authorizer:'尚未获得冠名授权。',
      out_of_range:'请靠近交涉对象。',
    }[result.reason] ?? '当前资格、材料或交涉条件不满足要求。');
    return {label:'查看冠名资格',onSelect:()=>{
      if (!current()) return;
      const preview=growth.preview(request);
      if (!preview.ok) return explain(preview);
      const costs=preview.cost.items.map(item=>{
        const material=g.worldPorts?.dining?.lookupItem?.(item.itemId) ?? ITEM_CATALOG[item.itemId];
        return (material?.nameZh ?? material?.name ?? item.itemId)+' × '+item.count;
      });
      let open=true;
      g.hud.openCinematicDialogue({speakerName:this.wild.entities.get(actorId)?.name,speakerTitle:'冠名',
        text:'授予名号「烬鳞」，消耗一次许可'+(costs.length?'和'+costs.join('、'):'')+'。此变化将永久保留。',
        choices:[{label:'确认冠名',onSelect:()=>{
          if (!open || !current()) return;
          open=false;
          const result=growth.commit(request);
          if (!result.ok) { this.parley(offer); return explain(result); }
          this.wild.offer=null;
          g._exitDialogue();
          g.hud.showRegionBanner('冠名完成','烬鳞将留在原来的营地。');
        }},{label:'返回交涉',onSelect:()=>{
          if (open && current()) { open=false; this.parley(offer); }
        }}]});
    }};
  }

  paused() {
    return this.game.worldClock.getActivePauseReasons().some(k=>k!=='combat_freeze');
  }

  syncImpact(receipt) {
    const g=this.game;
    for (const e of g.worldEntities) {
      if (!e.unit || !g.combat.combatants.has(e.id)) continue;
      if (e.id===receipt.actorId) {
        e.animState='attack';
        e.animTimer=0.45;
      }
      if (e.unit.hp<=0 && e.kind==='enemy' && e.animState!=='dead') {
        e.animState='dead';
        g._onEnemyDefeated?.(e);
      }
    }
  }

  finishEncounter(outcome) {
    if (this.disposed || this.online) return;
    const winner=outcome?.winner;
    this.residents.resolveCombatOutcome({outcome:winner==='party'?'victory':winner==='hostile'?'defeat':'retreat'});
    if (winner!=='hostile') return;
    const units=[...this.game.combat.combatants.values()];
    const camps=new Set(units.map(u=>u.campId).filter(Boolean));
    const growth=this.game.growthRuntime;
    if (growth?.flags.evolution) {
      for (const campId of camps) {
        const participants=units.filter(u=>u.campId===campId && u.faction==='hostile');
        if (!participants.length) continue;
        const result=growth.onCampDefended({worldId:this.game.activeWorldId,epoch:this.epoch,campId,winner,
          day:this.game.worldClock.getCalendarDate().day,participantIds:participants.map(u=>u.id),
          survivorIds:participants.filter(u=>u.hp>0).map(u=>u.id)});
        if (!result.ok) this.growthGap=result.reason;
      }
      return;
    }
    for (const campId of camps) this.wild.camps.consume({eventId:'defended/'+this.epoch+'/'+campId,
      type:'camp.defended',payload:{campId}});
  }

  defeated(e) {
    if (this.disposed || this.online) return;
    const eventId='defeat/'+this.epoch+'/'+e.id;
    if (e.unit.campId) {
      this.wild.camps.consume({eventId,type:'combat.death',payload:{targetId:e.id}});
      const growth=this.game.growthRuntime;
      if (growth?.flags.evolution || growth?.flags.roles) {
        const result=growth.recordMemberDeath({worldId:this.game.activeWorldId,campId:e.unit.campId,
          actorId:e.id,day:this.game.worldClock.getCalendarDate().day});
        if (!result.ok) this.growthGap=result.reason;
      }
    }
    if (this.residents.defs.has(e.id))
      this.residents.resolveDefeat(e.id,{eventId});
  }

  step(dt,underground,projectionOnly=false) {
    if (this.disposed) return;
    const g=this.game,clock=g.worldClock;
    g.seedSession?.sync();
    const session=this.online ? g.multiplayerRuntime.session : null;
    const roomId=session?.roomId, roomEpoch=session?.worldEffectsStatus?.epoch;
    if ((this.room?.session ?? null)!==session || this.roomId!==roomId ||
        this.roomEpoch!==roomEpoch || this.roomRole!==session?.role) {
      if (g.growthRuntime) g.worldBinding?.ensure();
      const reused=this.room && this.room.session===session && this.roomId===roomId;
      this.room?.dispose();
      this.battle?.dispose();
      this.battle=null;
      if (session) this.wild.hide();
      this.roomId=roomId;
      this.roomEpoch=roomEpoch;
      this.roomRole=session?.role;
      // A rejoined guest can keep the same transport and room ID. Discard
      // stale local plant projections before accepting the new public scene.
      if (reused && session.role==='client' && g.atomicWorld?.client===session) {
        g.atomicWorld.plants.resetRoom();
        g.atomicWorld.receiveScene(session.portScene ?? {slots:[],active:null});
      }
      this.room=session ? new OnlineCombatView(g,session) : null;
    }
    const pause=this.paused();
    if (!pause && this.pendingSites && this.siteReview?.ok) {
      try {
        this.complexes.restore(this.pendingSites);
        this.pendingSites=null;
      } catch (error) {
        this.siteReview=this.complexes.lastRejection ?? {ok:false,reason:error.message};
      }
    }
    if (!pause && !this.pendingSites && this.complexes) {
      if (!this.complexes.initialized) this.complexes.restore();
      this.complexes.step(g.party[0].position,underground);
    }
    // Room gameplay ticks own combat and the calendar. Port leases, fuel and
    // regrowth still need a monotonic simulation clock, on the host alone.
    if (session?.role==='host' && !pause && !this.room.active && dt>0) {
      this.elapsed+=dt*1000;
      const ms=Math.floor(this.elapsed);
      this.elapsed-=ms;
      this.simMs+=ms;
      this.tickId++;
    }
    if (underground && !this.online && !g.combat.inCombat && this.wild.entities.size) this.wild.hide();
    if (!pause && !this.online && (!projectionOnly || (underground && g.combat.inCombat))) {
      if (g.combat.inCombat) {
        if (!this.battle) this.begin();
        this.battle.tick(dt*1000);
      } else {
        if (this.battle) {
          this.battle.dispose();
          this.battle=null;
          if (this.mode==='ACTIVE_PAUSE') this.mode='REALTIME';
        }
        this.elapsed+=dt*1000;
        if (this.elapsed>=50) {
          const dtMs=Math.floor(this.elapsed);
          this.elapsed-=dtMs;
          this.simMs+=dtMs;
          const gameSeconds=clock.getTotalGameSeconds(),fromSec=this.previousSeconds ?? gameSeconds;
          this.previousSeconds=gameSeconds;
          const tick=++this.tickId;
          const revision=g.worldPorts?.spatial?.revision ?? g.worldPorts?.spatial?.getRevision?.();
          const frame={tick,dtMs,simMs:this.simMs,gameSeconds,gameSec:gameSeconds,worldId:g.activeWorldId??'local',
            ...(Number.isSafeInteger(revision)?{spatialRevision:revision}:{}),
            revision:tick,date:clock.getCalendarDate(),
            weather:g._getActiveV18WeatherId?weatherAt(g):'clear',
            interval:gameSeconds-fromSec>1?{fromSec,toSec:gameSeconds,elapsedSec:gameSeconds-fromSec,
              reason:'world_clock',sequence:tick}:null};
          if (tick%10===1) { this.syncParty(); this.residents.step(frame); }
          this.wild.step(frame,g.party.map(u=>({actorId:u.id,pos:u.position,alive:u.hp>0,stealth:Boolean(u.isStealth)})),underground);
        }
      }
      this.wild.animate(this.mode==='ACTIVE_PAUSE'?0:dt,g.elapsed ?? this.simMs/1000,this.battle?.timelines);
    }
    // SessionFrame.finish owns this ticket. Underground and combat still have
    // authoritative receipts even when wilderness movement is suspended.
    g.worldBinding?.step(this, !pause && dt>0 && (!projectionOnly || underground || this.online));
    if (this.view && this.view.avatar.root.parent!==this.view.entity.mesh) {
      this.view.dispose();
      this.view=null;
      this.outfitRevision=null;
    }
    const lookup=g.worldPorts?.wearable ?? g.lookupWearable;
    const revision=g.equipmentService?.getRevision() ?? 0;
    const expressions=g.worldPorts?.avatarExpressions===true;
    if (!this.view && (lookup || expressions) && g.renderer3d?.camera && this.outfitRevision!==revision) {
      const ent=g.worldEntities.find(e=>e.id===g.party[0].id);
      if (ent) {
        this.outfitRevision=revision;
        const equipped=g.equipmentService?.getEquippedSlots(g.party[0].id) ?? {};
        if (expressions || Object.values(equipped).some(id=>id && lookup(id)))
          this.view=new PlayerPerspective(g,ent,lookup);
      }
    }
    this.view?.update(this.mode==='ACTIVE_PAUSE'?0:dt,g.elapsed ?? 0,this.battle?.timelines,pause || g.mountController?.isMounted ||
      g._isV19SeafaringActive?.() || Boolean(g.party[0].wildShapeFormId));
  }

  serialize() {
    const g=this.game;
    const live=!this.online && this.battle && g.combat.inCombat;
    return structuredClone({version:1,key:this.key,mode:this.mode,epoch:this.epoch,tickId:this.tickId,simMs:this.simMs,
      previousSeconds:this.previousSeconds,raid:this.raid.serialize(),wild:this.wild.serialize(),
      complexes:this.pendingSites ?? this.complexes.serialize(),residents:this.residents.serialize(),recruits:g.party.filter(u=>u.raidCompanion),
      battle:live?this.battle.serialize():null,
      rules:live && !g.seedQuestRuntime?.combatPending ? g.combatService.serializeCombatState():null});
  }

  restore(s) {
    if (s.version!==1 || this.key!==s.key || !Object.hasOwn(modes,s.mode)) throw Error('World session mismatch');
    const g=this.game;
    g.seedSession?.presentation?.invalidate('restore');
    if (this.pendingSites) {
      validateComplexSnapshots(g,s.complexes);
      this.pendingSites=structuredClone(s.complexes ?? []);
    } else this.complexes.restore(s.complexes);
    for (const key of ['mode','epoch','tickId','simMs','previousSeconds']) this[key]=s[key];
    this.wild.restore(s.wild);
    this.residents.restore(s.residents);
    for (const u of s.recruits) if (!g.party.some(a=>a.id===u.id)) {
      const unit=structuredClone(u);
      g.party.push(unit);
      const e=g.worldEntities.find(e=>e.id===unit.id);
      if (e) {
        Object.assign(e,{unit,kind:'party',removed:false});
        e.mesh.visible=true;
        e.mesh.position.copy(unit.position);
      } else g._spawnUnitEntity(unit,{kind:'party',archetype:unit.classId});
    }
    if (s.rules?.inCombat) {
      const ids=new Set(s.rules.combatants.map(u=>u.id));
      for (const a of this.wild.camps.actors()) if (ids.has(a.actorId) && a.alive) {
        this.wild.spawn(a);
        this.wild.entities.get(a.actorId).kind='enemy';
      }
      const actors=new Map(g.worldEntities.filter(e=>e.unit).map(e=>[e.id,e]));
      g.combatService.restoreCombatState(s.rules);
      for (const [id,u] of g.combat.combatants) {
        const e=actors.get(id) ?? g._spawnUnitEntity(u,{kind:'enemy',archetype:u.archetypeKey ?? u.classId});
        Object.assign(e.unit,u);
        g.combat.combatants.set(id,e.unit);
        e.mesh.position.copy(u.position);
      }
    }
    if (s.battle && g.combat.inCombat) {
      this.battle=new LiveEncounter(this,this.epoch,this.mode);
      this.battle.restore(s.battle);
    }
    g._rebuildInteractableCache?.();
    this.wild.dirty=false;
    this.raid.restore(s.raid,g.combat.combatants.values());
    if (s.rules && !this.realtime) {
      g.renderer3d?.enterTacticalCombatCamera?.({center:g.party[0].position});
      g._advanceIfAiTurn?.();
    } else if (s.battle && this.realtime) g.renderer3d?.exitTacticalCombatCamera?.();
  }

  dispose() {
    if (this.disposed) return;
    this.disposed=true;
    if (!this.game.unifiedWorld || this.game.unifiedWorld===this) {
      this.director?.setResidents?.(null);
      this.director?.setActivePaths?.(null);
      this.game.seedSession?.presentation?.endSession();
    }
    globalThis.window?.removeEventListener('keydown',this.keydown,true);
    this.room?.dispose();
    this.view?.dispose();
    this.battle?.dispose();
    this.complexes.dispose();
    this.wild.dispose();
    this.residents.brain.dispose();
  }
}

export function queueWorldRestore(game,snapshot) {
  game.seedSession?.presentation?.invalidate('restore');
  game.worldBinding?.surfaces?.reset();
  game.unifiedWorld?.dispose();
  game.unifiedWorld=null;
  game.pendingUnifiedWorld=snapshot ?? null;
}

export function tickUnifiedWorld(game,dt,underground,projectionOnly=false) {
  if (game.inTitleFlythrough || !game.party?.[0]?.position || !game.combatService ||
      game.combatService.engine!==game.combat || !game.worldClock || game.worldClock.disposed) return;
  if (!game.unifiedWorld) {
    const s=game.pendingUnifiedWorld;
    if (s?.battle && !s.rules && game.pendingSeedQuests) return;
    const runtime=new UnifiedWorldRuntime(game);
    try { if (s) runtime.restore(s); }
    catch (error) { runtime.dispose(); throw error; }
    game.unifiedWorld=runtime;
    game.pendingUnifiedWorld=null;
  }
  game.unifiedWorld.step(dt,underground,projectionOnly);
}
