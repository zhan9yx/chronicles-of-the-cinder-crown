import { compileQuestSignals, eventFromWorldFact } from '../domain/quests/signals/QuestSignals.js';
import { SignalWindow } from '../domain/quests/signals/SignalWindow.js';
import { hooks } from '../domain/quests/seed/SeedQuestSchema.js';
import { worldFact } from '../domain/world/WorldContext.js';
import { connectQuestJournal } from './SeedQuestJournalAdapter.js';
import { seedQuests } from '../content/quest_packs/index.js';
import { QuestWorldBinder } from '../domain/quests/seed/QuestWorldBinder.js';
import { WorldSeedQuestDirector } from '../domain/quests/seed/WorldSeedQuestDirector.js';
import { findSceneAnchor, portLandmark, spawnQuestEntity, startQuestCombat } from './SeedQuestScene.js';
import { gameHour, readQuestContext, weatherAt } from './SeedQuestTelemetry.js';
import { createSceneReader, sceneReadings, storylines } from './StorylineReading.js';

const defaultSignalRules=[
  {id:'storm',eventType:'catch',hook:'fished_during_storm',where:{weather:'storm'},withinHours:24},
  {id:'auction',eventType:'interact',hook:'read_auction_marks',withinHours:24,
    where:{locationId:'auction_hall',interaction:'inspect',explicit:true,withinMeters:8}},
  {id:'care',eventType:'tended_stag',hook:'tended_stag',where:{},withinHours:24},
];
const defaultSignals=compileQuestSignals(defaultSignalRules,hooks);
const isPlainRecord=value=>value!==null && typeof value==='object' && !Array.isArray(value) &&
  [Object.prototype,null].includes(Object.getPrototypeOf(value));
function subjectWorldId(raw) {
  if (typeof raw!=='string') return null;
  try {
    const parts=JSON.parse(raw);
    return Array.isArray(parts) && parts.length===3 && typeof parts[0]==='string' ? parts[0] : null;
  } catch { return null; }
}
function copyOwnHost(host) {
  if (host===undefined) return {};
  if (!isPlainRecord(host)) return null;
  const out={};
  for (const key of Reflect.ownKeys(host)) {
    if (typeof key!=='string' || key==='__proto__' || key==='constructor' || key==='prototype') return null;
    const desc=Object.getOwnPropertyDescriptor(host,key);
    if (!desc || !desc.enumerable || !Object.hasOwn(desc,'value')) continue;
    out[key]=desc.value;
  }
  return out;
}
function buildSignalMatcher(options,content) {
  const rawRules=options.signalRules??content?.signalRules;
  const rawHooks=options.signalHooks??content?.signalHooks;
  const extraRules=Array.isArray(rawRules)?rawRules:null;
  const extraHooks=Array.isArray(rawHooks)||rawHooks instanceof Set?[...rawHooks]:null;
  const allowedHookSet=new Set(extraHooks?[...hooks,...extraHooks]:hooks);
  const rules=extraRules?[...defaultSignalRules,...extraRules]:defaultSignalRules;
  const matcher=extraRules||extraHooks?compileQuestSignals(rules,allowedHookSet):defaultSignals;
  const allowedWindows=new Map();
  for (const h of hooks) allowedWindows.set(h,new Set([24]));
  for (const rule of rules) {
    if (!allowedWindows.has(rule.hook)) allowedWindows.set(rule.hook,new Set());
    allowedWindows.get(rule.hook).add(rule.withinHours);
  }
  return {matcher,allowedHookSet,allowedWindows};
}
const nearby=(a,b,r)=>b && Math.hypot(a.x-b.x,a.z-b.z)<r;

/** One director per session. Lazy startup leaves the opening and character selection untouched. */
export function createSeedRuntime(game,passportId,options={}) {
  const world=game.worldDirector,budget=game.worldRarityBudgetManager,rewards=game.rewardGrantService;
  const content=game.seedQuestContent;
  const catalog=options.blueprints??content?.blueprints??seedQuests;
  const readings=options.sceneReadings??content?.sceneReadings??sceneReadings;
  const readScene=createSceneReader(game,catalog,readings);
  const online=()=>!!game.multiplayerRuntime?.session?.roomId;
  const passport=game._getActivePassportRecord?.();
  const owner=passport?.passportId===passportId?passport:rewards.getPassport(passportId)||{passportId};
  rewards.registerPassport(owner);
  const {matcher,allowedHookSet,allowedWindows}=buildSignalMatcher(options,content);
  const window=new SignalWindow({maxEntries:256});
  // Preserve the timestamp projection for legacy readers, never use it as a second trigger.
  const events=()=>Object.fromEntries(window.serialize().entries.map(row=>[row.hook,row.gameHour]));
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
    readScene,notify,
  });
  const director=new WorldSeedQuestDirector({worldSeed:budget.worldSeed,binder,
    blueprints:catalog,rarityConfig:game.seedQuestRarityConfig,...options,
    legacy:game.legacySeedWorld,storylines:options.storylines??content?.storylines??storylines});
  const journal=connectQuestJournal(game,director);
  const context=hero=>({...readQuestContext(game,hero,passportId,{}),
    recentBehaviors:window.recent(passportId,gameHour(game))});
  let regionId,currentSession,closed=false;
  function recordWorldFact(fact,host) {
    if (closed) return Object.freeze({ok:false,reason:'disposed'});
    if (online()) return Object.freeze({ok:false,reason:'online_paused'});
    const clean=worldFact(fact);
    if (clean.ok===false) return clean;
    if (clean.actorId===null) return Object.freeze({ok:false,reason:'missing_actor'});
    if (clean.actorId!==passportId) return Object.freeze({ok:false,reason:'actor_mismatch'});
    const factWorld=subjectWorldId(clean.sourceKey)??subjectWorldId(clean.targetKey);
    if (factWorld && budget?.worldId && factWorld!==budget.worldId) {
      return Object.freeze({ok:false,reason:'cross_world_identity'});
    }
    const cleanHost=copyOwnHost(host);
    if (!cleanHost) return Object.freeze({ok:false,reason:'invalid_context'});
    if (Object.hasOwn(cleanHost,'actorId') && cleanHost.actorId!==undefined && cleanHost.actorId!==passportId) {
      return Object.freeze({ok:false,reason:'actor_mismatch'});
    }
    if (!Object.hasOwn(cleanHost,'weather') && typeof game._getActiveV18WeatherId==='function') {
      cleanHost.weather=weatherAt(game);
    }
    if (!Object.hasOwn(cleanHost,'regionId') && regionId!==undefined) {
      cleanHost.regionId=regionId;
    }
    cleanHost.actorId=passportId;
    const event=eventFromWorldFact(clean);
    if (!event || event.ok===false) return Object.freeze(event??{ok:false,reason:'missing_actor'});
    const rows=matcher.match(event,cleanHost);
    if (!Array.isArray(rows)) return Object.freeze(rows);
    const recordedHooks=[];
    for (const row of rows) {
      const res=window.record(row);
      if (!res.ok) return Object.freeze(res);
      if (res.recorded) recordedHooks.push(row.hook);
    }
    return Object.freeze({
      ok:true,
      matched:rows.length>0,
      recorded:recordedHooks.length>0,
      duplicate:rows.length>0 && recordedHooks.length===0,
      hooks:Object.freeze(recordedHooks),
      matchedHooks:Object.freeze(rows.map(r=>r.hook)),
      signals:Object.freeze(rows.map(r=>Object.freeze({...r}))),
    });
  }
  function recordFact(type,host,eventId) {
    if (closed || online()) return false;
    if (type!==null && typeof type==='object') return recordWorldFact(type,host).recorded===true;
    const cleanHost=copyOwnHost(host);
    if (!cleanHost) return false;
    if (Object.hasOwn(cleanHost,'actorId') && cleanHost.actorId!==undefined && cleanHost.actorId!==passportId) {
      return false;
    }
    const hour=gameHour(game);
    const rows=matcher.match({type,eventId:eventId??type+'/'+hour,actorId:passportId,gameHour:hour,payload:{}},
      {...cleanHost,actorId:passportId});
    return Array.isArray(rows) && rows.some(row=>window.record(row).recorded);
  }
  function record(type,eventId) {
    return type!=='interact' && recordFact(type,{weather:weatherAt(game)},eventId);
  }
  function interact(hero,explicit=true) {
    if(closed||online()||closing||game.combat?.inCombat||game._fishingOverlayOpen||!hero?.position) return false;
    const ctx=context(hero);
    if(binder.inEncounter()) return false;
    const person=binder.entities[0]?.position;
    if(!nearby(hero.position,person,3.1) || Math.abs(hero.position.y-person.y)>2.2) {
      if (!explicit || binder.active?.q.tier === 'rare_chain' ||
          ctx.recentBehaviors.includes('read_auction_marks') ||
          !nearby(hero.position, portLandmark(ctx.hub, 'auction_hall'), 8)) return false;
      const landmark=portLandmark(ctx.hub,'auction_hall');
      if (!recordFact('interact',{locationId:'auction_hall',interaction:'inspect',explicit:true,
        distanceM:Math.hypot(hero.position.x-landmark.x,hero.position.z-landmark.z)})) return false;
      game.hud.showRegionBanner('门楣背面','石灰剥落了一角，底下刻着一道反手印。');
      director.tick(context(hero));
      journal.refresh();
      return true;
    }
    const view=binder.open(ctx);
    if(!view) return false;
    const session=currentSession=binder.dialogue;
    const show=()=>game.hud.openCinematicDialogue({
      aside:[readScene?.(binder.active,context(hero),'enter')?.textZh,view.clueFlavorZh].filter(Boolean).join('　') || undefined,
      speakerName:view.speakerNameZh,speakerTitle:heading(view,view.speakerTitleZh),text:view.spokenLineZh,
      choices:[...view.choices.map(c=>({label:c.labelZh,onSelect:()=>{
        if(closed||online()||session!==binder.dialogue) return;
        currentSession=null;
        game._exitDialogue();
        const result=binder.choose(c.choiceId,context(hero));
        journal.refresh();
        if(!result.ok) game.hud.showRegionBanner('先等一等','眼下办不成，稍后再来。');
        else if(result.waiting && !result.combat) game.hud.showRegionBanner('暂别',
          [result.resolution,result.objectiveZh||'等约好的时候，到说好的地方碰面。'].filter(Boolean).join('　'));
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
    binder,passportId,get worldId(){return budget.worldId;},record,recordFact,recordWorldFact,
    recentSignals:(hour=gameHour(game))=>window.recent(passportId,hour),interact,...journal.api,
    canInteract(hero) {
      if (closed || online() || closing || binder.inEncounter() || !hero?.position) return false;
      const person=binder.entities[0]?.position;
      if (nearby(hero.position,person,3.1) && Math.abs(hero.position.y-person.y)<=2.2) return true;
      const ctx=context(hero);
      return binder.active?.q.tier!=='rare_chain' && !ctx.recentBehaviors.includes('read_auction_marks') &&
        Boolean(nearby(hero.position,portLandmark(ctx.hub,'auction_hall'),8));
    },
    get hasQuestBattle(){return !!binder.encounter;},
    get combatPending(){return !!binder.encounter?.pending;},
    captureCombatResult:()=>binder.encounter?.poll(),
    snapshot:()=>binder.snapshot(),
    advanceClock() {
      if(closed || online()) return;
      const result=director.advanceClock({hour:gameHour(game),weather:weatherAt(game)});
      journal.refresh();
      return result;
    },
    matches:id=>id===passportId && budget===game.worldRarityBudgetManager && world===game.worldDirector &&
      binder.quests===game.questService && rewards===game.rewardGrantService,
    update(hero) {
      if(closed || online()) return;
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
      return {worldId:budget.worldId,events:events(),signals:window.serialize(),director:director.serialize(),
        rewards:rewards.serialize(),slices:structuredClone({progression,possessions,claimBox,provenanceRefs})};
    },
    restore(save,hero,restoreOptions) {
      if(save.worldId!==budget.worldId || save.director.digest!==director.digest ||
        save.director.binder.passportId!==passportId) throw Error('Incompatible seed quest owner or world');
      closing=null;
      const data=save.signals??{version:1,entries:Object.entries(save.events??{}).filter(([key])=>hooks.includes(key))
        .map(([hook,gameHour])=>({hook,gameHour,actorId:passportId,eventId:'legacy/'+hook,withinHours:24}))};
      if (!Array.isArray(data.entries) || data.entries.some(r=>r?.actorId!==passportId ||
          !allowedHookSet.has(r.hook) || !allowedWindows.get(r.hook)?.has(r.withinHours)) || !window.restore(data).ok)
        throw Error('Invalid quest signal history');
      const ctx=context(hero);
      const resume=director.prepareRestore(save.director,ctx,restoreOptions,save.rewards);
      Object.assign(owner,structuredClone(save.slices));
      rewards.restore(save.rewards);
      regionId=ctx.regionId;
      resume();
      journal.refresh();
    },
    dispose(){closed=true;window.dispose();journal.dispose();binder.clear();},
  };
}

export function queueSeedRestore(game,save,{restoring=false}={}) {
  game.seedQuestRuntime?.dispose();
  game.seedQuestRuntime=null;
  game.pendingSeedQuests=save||null;
  game.legacySeedWorld=restoring && !save?.director?.storylines;
  game.seedQuestElapsed=1;
}

export function tickSeedQuests(game,dt,hero,underground) {
  if(!hero?.position||game.inTitleFlythrough||game.multiplayerRuntime?.session?.roomId) return;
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
    game.seedQuestRuntime=null;
    const runtime=createSeedRuntime(game,id);
    const save=game.pendingSeedQuests;
    try { if (save) runtime.restore(save,hero,{deferScene:clockOnly}); }
    catch (error) { runtime.dispose(); throw error; }
    game.seedQuestRuntime=runtime;
    game.pendingSeedQuests=null;
  }
  if(!clockOnly) game.seedQuestRuntime.update(hero);
}
