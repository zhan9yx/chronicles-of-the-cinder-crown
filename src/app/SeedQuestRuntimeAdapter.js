import { connectQuestJournal } from './SeedQuestJournalAdapter.js';
import { seedQuests } from '../content/quest_packs/index.js';
import { QuestWorldBinder } from '../domain/quests/seed/QuestWorldBinder.js';
import { WorldSeedQuestDirector } from '../domain/quests/seed/WorldSeedQuestDirector.js';
import { findSceneAnchor, portLandmark, spawnQuestEntity, startQuestCombat } from './SeedQuestScene.js';
import { gameHour, readQuestContext, weatherAt } from './SeedQuestTelemetry.js';

const nearby=(a,b,r)=>b && Math.hypot(a.x-b.x,a.z-b.z)<r;

/** One director per session. Lazy startup leaves the opening and character selection untouched. */
export function createSeedRuntime(game,passportId,options={}) {
  const world=game.worldDirector,budget=game.worldRarityBudgetManager,rewards=game.rewardGrantService;
  const passport=game._getActivePassportRecord?.();
  const owner=passport?.passportId===passportId?passport:rewards.getPassport(passportId)||{passportId};
  rewards.registerPassport(owner);
  const events={};
  let closing=null;
  function heading(page,title) {
    const series=page.seriesId?([page.seriesTitleZh,page.chapterIndex+'/'+page.totalChapters].join(' ')):'';
    return [series,title,page.urgencyLabelZh].filter(Boolean).join('　');
  }
  function notify(page) {
    const {text,sceneReady,speakerNameZh,reactionZh,rewardNameZh,flavorZh}=page;
    const title=heading(page,page.title);
    if(page.status==='lead'||page.status==='offered') {
      if(!binder.active) game.hud.showRegionBanner(page.status==='lead'?'新线索':'新委托',title+'　查看日志 [J]');
      return;
    }
    if(page.status==='expired') {
      if(page.wasActive && currentSession) {
        currentSession=null;
        if(game.hud.getHudMode?.()==='dialogue') game._exitDialogue();
      }
      game.hud.showRegionBanner(page.title+'　已过期',[reactionZh,text].filter(Boolean).join('　'),6500);
      return;
    }
    if(sceneReady) {
      const hint=binder.active?.q.id===binder.trackedQuestId ? binder.getTrackedQuestHud()?.compassHintZh : '';
      game.hud.showRegionBanner(title,[text,hint,page.combat?'接近迎战':'靠近交谈 [F]'].filter(Boolean).join('　'));
      return;
    }
    const epilogue=()=>game.hud.showRegionBanner(title,text,6500);
    if(!reactionZh) {epilogue();return;}
    // The HUD may also leave dialogue via Escape, bypassing the choice callback.
    function finish(exit) {
      if(closed || closing!==finish) return;
      closing=null;
      if(exit) game._exitDialogue();
      epilogue();
    }
    closing=finish;
    game.hud.openCinematicDialogue({
      speakerName:speakerNameZh,speakerTitle:title,text:reactionZh,aside:rewardNameZh+'　'+flavorZh,
      choices:[{label:'收好东西，记下这次见闻。',onSelect:()=>finish(true)}],
    });
  }
  const binder=new QuestWorldBinder({
    passportId,budget,rewards,quests:game.questService,npcs:game.npcDialogueDirector,
    standing:game.factionStandingService,sample:(x,z)=>world.getWalkableY(x,z),
    anchor:(name,ctx,id)=>findSceneAnchor(world,budget.worldSeed,name,ctx,id),
    spawn:entity=>spawnQuestEntity(game,entity),
    startCombat:request=>startQuestCombat(game,request),
    notify,
  });
  const director=new WorldSeedQuestDirector({worldSeed:budget.worldSeed,binder,
    blueprints:seedQuests,rarityConfig:game.seedQuestRarityConfig,...options});
  const journal=connectQuestJournal(game,director);
  const context=hero=>readQuestContext(game,hero,passportId,events);
  let regionId,currentSession,closed=false;
  function record(hook) {
    if(hook==='catch') {
      if(weatherAt(game)!=='storm') return;
      hook='fished_during_storm';
    }
    events[hook]=gameHour(game);
  }
  function interact(hero,explicit=true) {
    if(closed||closing||game.combat?.inCombat||game._fishingOverlayOpen||!hero?.position) return false;
    const ctx=context(hero);
    if(binder.inEncounter()) return false;
    const person=binder.entities[0]?.position;
    if(!nearby(hero.position,person,3.1) || Math.abs(hero.position.y-person.y)>2.2) {
      if (!explicit || binder.active?.q.tier === 'rare_chain' ||
          ctx.recentBehaviors.includes('read_auction_marks') ||
          !nearby(hero.position, portLandmark(ctx.hub, 'auction_hall'), 8)) return false;
      record('read_auction_marks');
      game.hud.showRegionBanner('门楣背面','石灰剥落了一角，底下刻着一道反手印。');
      director.tick(context(hero));
      journal.refresh();
      return true;
    }
    const view=binder.open(ctx);
    if(!view) return false;
    const session=currentSession=binder.dialogue;
    const show=()=>game.hud.openCinematicDialogue({
      aside:view.clueFlavorZh,
      speakerName:view.speakerNameZh,speakerTitle:heading(view,view.speakerTitleZh),text:view.spokenLineZh,
      choices:[...view.choices.map(c=>({label:c.labelZh,onSelect:()=>{
        if(closed||session!==binder.dialogue) return;
        currentSession=null;
        game._exitDialogue();
        const result=binder.choose(c.choiceId,context(hero));
        journal.refresh();
        if(!result.ok) game.hud.showRegionBanner('先等一等','眼下办不成，稍后再来。');
        else if(result.waiting) game.hud.showRegionBanner('暂别',result.objectiveZh||'等约好的时候，到说好的地方碰面。');
        else if(!result.ending && !result.expired && !result.combat) interact(hero,false);
      }})),...(view.journalZh?[{label:'翻看旅途笔记',onSelect:()=>notes(binder.journal.length)}]:[]),
      {label:'我过会儿再来。',onSelect:()=>{currentSession=null;session.cancel();game._exitDialogue();}}],
    });
    function notes(index) {
      if(closed || session!==binder.dialogue) return;
      const page=binder.journal[index]??view;
      const choices=[{label:'回到交谈',onSelect:show}];
      if(index>0) choices.push({label:'上一页',onSelect:()=>notes(index-1)});
      if(index<binder.journal.length) choices.push({label:'下一页',onSelect:()=>notes(index+1)});
      game.hud.openCinematicDialogue({speakerName:page.title||binder.active.q.title,
        speakerTitle:heading(page,page.objectiveZh||page.rewardNameZh),text:page.journalZh,aside:page.clueFlavorZh||page.flavorZh,choices});
    }
    show();
    return true;
  }
  return {
    binder,record,interact,...journal.api,
    get hasQuestBattle(){return !!binder.encounter;},
    get combatPending(){return !!binder.encounter?.pending;},
    captureCombatResult:()=>binder.encounter?.poll(),
    snapshot:()=>binder.snapshot(),
    advanceClock() {
      if(closed) return;
      const result=director.advanceClock({hour:gameHour(game),weather:weatherAt(game)});
      journal.refresh();
      return result;
    },
    matches:id=>id===passportId && budget===game.worldRarityBudgetManager && world===game.worldDirector &&
      binder.quests===game.questService && rewards===game.rewardGrantService,
    update(hero) {
      if(closed) return;
      if(currentSession && game.hud.getHudMode && game.hud.getHudMode()!=='dialogue') {
        currentSession.cancel();
        currentSession=null;
      }
      const ctx=context(hero);
      regionId=ctx.regionId;
      const result=closing ? director.advanceClock(ctx) : director.tick(ctx);
      journal.refresh();
      if(!closing) return result;
      if(game.hud.getHudMode && game.hud.getHudMode()!=='dialogue') closing(false);
    },
    marketFactor:id=>id===game._resolveCurrentSettlementMarketId?.()?1+(binder.aftermath.prices[regionId]||0):1,
    price:base=>Math.max(1,Math.round(base*(1+(binder.aftermath.prices[regionId]||0)))),
    serialize() {
      const {progression,possessions,claimBox,provenanceRefs}=owner;
      return {worldId:budget.worldId,events:{...events},director:director.serialize(),
        rewards:rewards.serialize(),slices:structuredClone({progression,possessions,claimBox,provenanceRefs})};
    },
    restore(save,hero,restoreOptions) {
      if(save.worldId!==budget.worldId || save.director.digest!==director.digest ||
        save.director.binder.passportId!==passportId) throw Error('Incompatible seed quest owner or world');
      closing=null;
      Object.assign(events,save.events);
      Object.assign(owner,structuredClone(save.slices));
      rewards.restore(save.rewards);
      const ctx=context(hero);
      regionId=ctx.regionId;
      director.restore(save.director,ctx,restoreOptions);
      journal.refresh();
    },
    dispose(){closed=true;journal.dispose();binder.clear();},
  };
}

export function queueSeedRestore(game,save) {
  game.seedQuestRuntime?.dispose();
  game.seedQuestRuntime=null;
  game.pendingSeedQuests=save||null;
  game.seedQuestElapsed=1;
}

export function tickSeedQuests(game,dt,hero,underground) {
  if(!hero?.position||game.inTitleFlythrough) return;
  game.seedQuestElapsed=(game.seedQuestElapsed??1)+dt;
  if(game.seedQuestElapsed<.8) return;
  game.seedQuestElapsed=0;
  const clockOnly=underground || (game.combat?.inCombat && !game.seedQuestRuntime?.combatPending);
  if(clockOnly && !game.pendingSeedQuests) {
    game.seedQuestRuntime?.advanceClock();
    return;
  }
  if(!game.questService||!game.npcDialogueDirector||!game.worldDirector?.packWorldHydrator||
    !game.worldRarityBudgetManager||!game.rareEncounterEngine||!game.rewardGrantService) return;
  const id=game._resolveActiveOwnerPassportId();
  if(!game.seedQuestRuntime?.matches(id)) {
    game.seedQuestRuntime?.dispose();
    game.seedQuestRuntime=createSeedRuntime(game,id);
    const save=game.pendingSeedQuests;
    game.pendingSeedQuests=null;
    if(save) game.seedQuestRuntime.restore(save,hero,{deferScene:clockOnly});
  }
  if(!clockOnly) game.seedQuestRuntime.update(hero);
}
