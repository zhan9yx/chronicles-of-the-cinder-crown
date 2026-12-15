import { worldSight } from './WorldSight.js';
import { LivingNpcEngine } from '../ai/npc/LivingNpcEngine.js';
import { WitnessAndDisposition } from '../ai/npc/WitnessAndDisposition.js';
import { createCharacter } from '../rules/DnD5eCombatAndSpells.js';

const nearby = (e,p)=>Math.hypot(e.mesh.position.x-p.x,e.mesh.position.z-p.z);
const resident = e=>!e.removed && e.mesh && (/^(npc|.*_npc|rival_adventurer)$/.test(e.kind) || e.residentId);
const reject = reasonZh=>({ok:false,reasonZh});

export class ResidentInteractions {
  constructor(game,raid,ports={}) {
    this.game=game;
    this.raid=raid;
    this.sequence=0;
    this.revision=0;
    this.defs=new Map();
    this.reports=new Map();
    this.visible=new Map();
    const registry={
      listActorIds:()=>[...this.visible.keys()],
      getActor:id=>{
        const def=this.defs.get(id);
        const live=game.livingPopulationRegistry?.getActor(def?.residentId ?? id);
        return def ? {...live,...def} : live;
      },
    };
    this.brain=new LivingNpcEngine({registry,affinity:game.affinityService,
      dialogue:ports.dialogue,llm:ports.llm,planner:ports.planner,
      readInventory:id=>({inventoryId:id,revision:game.inventoryService?.getRevision() ?? 0,
        itemIds:(game.inventoryService?.getInventory(id) ?? []).map(x=>x.itemId ?? x.id).filter(Boolean)}),
    });
    this.witness=new WitnessAndDisposition({lineOfSight:(a,b)=>worldSight(game,a,b,ports.visible)});
    this.bounties=new Map();
  }

  fileReports() {
    const guards=[...this.visible.values()].filter(e=>e.isGuard);
    for (const [id,ids] of this.reports) {
      const guard=guards.find(g=>ids.some(key=>{
        const w=this.visible.get(key);
        return w && (w===g || (nearby(g,w.mesh.position)<=3 && worldSight(this.game,g.mesh.position,w.mesh.position)));
      }));
      if (!guard) continue;
      const report=this.witness.report(id,guard.id);
      if (report.ok || report.code==='ALREADY_FILED') this.reports.delete(id);
      if (!report.ok) continue;
      const {factionId,bountyDelta}=report.value;
      this.bounties.set(factionId,(this.bounties.get(factionId) ?? 0)+bountyDelta);
      this.game.hud?.showRegionBanner('巡卫已立案','这次袭击已计入当地通缉记录。');
    }
  }

  index() {
    const g=this.game;
    this.visible.clear();
    for (const e of g.worldEntities) {
      if (!resident(e) || nearby(e,g.party[0].position)>65) continue;
      if (!this.defs.has(e.id)) {
        const def={actorId:e.id,residentId:e.residentId ?? e.id,inventoryId:e.inventoryId ?? e.id};
        for (const k of ['authored','stats','factionId','recruitable','essentialPolicy','trade'])
          if (e[k]!=null) def[k]=structuredClone(e[k]);
        if (e.questId || e.kind==='seed_quest_npc') {
          def.tier=2;
          def.essentialPolicy ??= 'KNOCKOUT_ONLY';
          def.recruitable ??= false;
        }
        this.defs.set(e.id,def);
      }
      this.visible.set(e.id,e);
    }
  }

  step(frame) {
    const {date,weather,gameSeconds}=frame;
    const slot=[date.day,date.hour,date.minute,weather].join('/');
    if (slot!==this.scheduleSlot) {
      this.game.livingPopulationRegistry?.advanceWorldClock?.({gameSeconds,dayNumber:date.day,
        hourOfDay:date.hour+date.minute/60,seasonId:date.season,defaultWeatherId:weather});
      this.scheduleSlot=slot;
    }
    this.index();
    this.revision=frame.revision;
    if (this.reports.size) this.fileReports();
    for (const d of this.brain.step(frame)) {
      const e=this.visible.get(d.actorId);
      if (!e) continue;
      e.routine=d;
      if (d.destination && nearby(e,d.destination)>.3 && !this.game.activePaths?.has(e.id)) {
        const path=this.game.navGrid?.findPath(e.mesh.position,d.destination,{maxNodes:180});
        if (path?.length>1) this.game._startEntityPathFollow?.(e.id,path);
      }
    }
  }

  act(npcId,verb) {
    const g=this.game,e=this.visible.get(npcId),hero=g.party[0];
    if (!e || !resident(e) || nearby(e,hero.position)>4 || g.combat.inCombat || g.multiplayerRuntime?.session?.roomId)
      return reject('现在无法与对方交涉。');
    const commandId='resident/'+(++this.sequence);
    const r=this.brain.interact({commandId,actorId:hero.id,npcId,verb,expectedRevision:this.revision});
    if (!r.ok) return r;
    if (verb==='talk') {
      if (e.authored) g.hud.showRegionBanner(e.name,r.value.dialogue.lineZh);
      else g._interactWithEntityNow(e);
    } else if (verb==='trade') {
      // Market UI owns price, stock and settlement. Never create stock from a quote.
      g.openRegionalTrade(e.marketId);
    } else {
      const joining=verb==='recruit';
      if (g.party.some(u=>u.id===npcId)) return reject('已经在同行名单里了。');
      const unit=e.unit ?? (e.unitTemplate && structuredClone(e.unitTemplate)) ?? createCharacter({id:npcId,name:e.name,classId:e.classId ?? 'fighter',
        faction:joining?'party':'hostile',position:{...e.mesh.position},level:e.level ?? 1});
      unit.id=npcId;
      unit.position={...e.mesh.position};
      if (joining) {
        const {actorId,role}=r.value.join;
        const seat=this.raid.join({actorId,role,commandId});
        if (!seat.ok) return seat;
        unit.role=role;
        unit.raidCompanion=true;
        g.party.push(unit);
        this.brain.consume({type:'npc.recruited',eventId:commandId,causedByCommandId:commandId,payload:{npcId}});
      }
      unit.faction=joining?'party':'hostile';
      unit.team=joining?'party':'enemy';
      e.kind=joining?'party':'enemy';
      e.unit=unit;
      g._primeUnitV10CombatStats?.(unit);
      if (!joining) {
        g._beginCombatEncounterWithNearby(unit.position,12);
        if (!g.combat.combatants.has(npcId)) return reject('对方已脱离遭遇范围。');
        const event={eventId:commandId,type:'npc.assaulted',actorId:hero.id,payload:{
          npcId,origin:{...unit.position},sourceId:hero.id,factionId:this.brain.get(npcId).factionId,
        }};
        const report=this.witness.observe(event,[...this.visible.values()].map(w=>({
          actorId:w.id,pos:w.mesh.position,factionId:this.brain.get(w.id).factionId,isGuard:w.isGuard,
        })));
        if (report.reportId) {
          this.reports.set(report.reportId,report.witnessIds);
          this.fileReports();
        }
        this.brain.consume(event);
      }
      g.activePaths?.delete(npcId);
      this.visible.delete(npcId);
      g._rebuildInteractableCache?.();
      g._syncHud?.();
    }
    return r;
  }

  open() {
    this.index();
    const g=this.game,pos=g.party[0].position;
    const e=[...this.visible.values()].filter(e=>nearby(e,pos)<=4).sort((a,b)=>nearby(a,pos)-nearby(b,pos))[0];
    if (!e) return g.hud.showRegionBanner('附近无人应答','走到居民身边再交谈。');
    const choices=Object.entries({talk:'交谈',trade:'查看当地交易',recruit:'邀请同行',fight:'发起战斗'}).map(([verb,label])=>({
      label,onSelect:()=>{
        g._exitDialogue();
        const result=this.act(e.id,verb);
        if (!result.ok) g.hud.showRegionBanner(e.name,result.reasonZh);
      },
    }));
    choices.push({label:'离开',onSelect:()=>g._exitDialogue()});
    g.hud.openCinematicDialogue({speakerName:e.name,speakerTitle:e.title ?? '当地居民',text:'你找我？',choices});
  }

  serialize() {
    const brain=this.brain.serialize();
    const defs=brain.data.residents.map(([id])=>[id,this.defs.get(id)]).filter(([,d])=>d);
    return {brain,defs,witness:this.witness.serialize(),sequence:this.sequence,reports:[...this.reports],bounties:[...this.bounties]};
  }

  restore(save) {
    this.defs=new Map(save.defs);
    this.brain.restore(save.brain);
    this.witness.restore(save.witness);
    this.reports=new Map(save.reports);
    this.bounties=new Map(save.bounties);
    this.sequence=save.sequence;
    this.revision=save.brain.data.frame?.revision ?? 0;
    for (const [id,state] of save.brain.data.residents) {
      const e=this.game.worldEntities.find(e=>e.id===id && resident(e));
      if (!e) continue;
      if (state.joinedBy || state.status==='dead') {
        e.removed=true;
        e.mesh.visible=false;
      } else if (state.status==='down') {
        e.animState='dead';
      } else if (state.npc.stance==='HOSTILE') {
        e.kind='enemy';
        e.unit ??= createCharacter({id,name:e.name,classId:e.classId ?? 'fighter',
          faction:'hostile',position:{...e.mesh.position}});
      }
    }
  }
}
