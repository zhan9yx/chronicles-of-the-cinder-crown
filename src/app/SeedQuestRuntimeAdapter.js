import { seedQuests } from '../content/quest_packs/index.js';
import { QuestWorldBinder } from '../domain/quests/seed/QuestWorldBinder.js';
import { WorldSeedQuestDirector } from '../domain/quests/seed/WorldSeedQuestDirector.js';
import { findSceneAnchor, portLandmark, spawnQuestEntity } from './SeedQuestScene.js';
import { gameHour, readQuestContext, weatherAt } from './SeedQuestTelemetry.js';

const nearby=(a,b,r)=>b && Math.hypot(a.x-b.x,a.z-b.z)<r;

/** One director per session. Lazy startup leaves the opening and character selection untouched. */
export function createSeedRuntime(game,passportId,options={}) {
  const world=game.worldDirector,budget=game.worldRarityBudgetManager,rewards=game.rewardGrantService;
  const passport=game._getActivePassportRecord?.();
  const owner=passport?.passportId===passportId?passport:rewards.getPassport(passportId)||{passportId};
  rewards.registerPassport(owner);
  const events={};
  const binder=new QuestWorldBinder({
    passportId,budget,rewards,quests:game.questService,npcs:game.npcDialogueDirector,
    standing:game.factionStandingService,sample:(x,z)=>world.getWalkableY(x,z),
    anchor:(name,ctx,id)=>findSceneAnchor(world,budget.worldSeed,name,ctx,id),
    spawn:entity=>spawnQuestEntity(game,entity),
    notify:({title,text,position})=>game.hud.showRegionBanner(title,position?
      text+'　'+Math.round(position.x)+'，'+Math.round(position.z)+'　靠近交谈 [F]':text),
  });
  const director=new WorldSeedQuestDirector({worldSeed:budget.worldSeed,binder,
    blueprints:seedQuests,rarityConfig:game.seedQuestRarityConfig,...options});
  const context=hero=>readQuestContext(game,hero,passportId,events);
  let regionId,closed=false;
  function record(hook) {
    if(hook==='catch') {
      if(weatherAt(game)!=='storm') return;
      hook='fished_during_storm';
    }
    events[hook]=gameHour(game);
  }
  function interact(hero,explicit=true) {
    if(closed||game.combat?.inCombat||game._fishingOverlayOpen||!hero?.position) return false;
    const ctx=context(hero);
    const person=binder.entities[0]?.position;
    if(!nearby(hero.position,person,3.1) || Math.abs(hero.position.y-person.y)>2.2) {
      if (!explicit || binder.active?.q.tier === 'rare_chain' ||
          ctx.recentBehaviors.includes('read_auction_marks') ||
          !nearby(hero.position, portLandmark(ctx.hub, 'auction_hall'), 8)) return false;
      record('read_auction_marks');
      game.hud.showRegionBanner('门楣背面','石灰剥落了一角，底下刻着一道反手印。');
      director.tick(context(hero));
      return true;
    }
    const view=binder.open(ctx);
    if(!view) return false;
    const session=binder.dialogue;
    game.hud.openCinematicDialogue({
      speakerName:view.speakerNameZh,speakerTitle:view.speakerTitleZh,text:view.spokenLineZh,
      choices:[...view.choices.map(c=>({label:c.labelZh,onSelect:()=>{
        if(closed||session!==binder.dialogue) return;
        game._exitDialogue();
        const result=binder.choose(c.choiceId,context(hero));
        if(!result.ok) game.hud.showRegionBanner('先等一等','眼下办不成，稍后再来。');
        else if(result.waiting) game.hud.showRegionBanner('暂别','等约好的时候，到说好的地方碰面。');
        else if(!result.ending) interact(hero,false);
      }})),{label:'我过会儿再来。',onSelect:()=>{session.cancel();game._exitDialogue();}}],
    });
    return true;
  }
  return {
    binder,record,interact,
    matches:id=>id===passportId && budget===game.worldRarityBudgetManager && world===game.worldDirector &&
      binder.quests===game.questService && rewards===game.rewardGrantService,
    update(hero) {
      const ctx=context(hero);
      regionId=ctx.regionId;
      return director.tick(ctx);
    },
    marketFactor:id=>id===game._resolveCurrentSettlementMarketId?.()?1+(binder.aftermath.prices[regionId]||0):1,
    price:base=>Math.max(1,Math.round(base*(1+(binder.aftermath.prices[regionId]||0)))),
    serialize() {
      const {progression,possessions,claimBox,provenanceRefs}=owner;
      return {worldId:budget.worldId,events:{...events},director:director.serialize(),
        rewards:rewards.serialize(),slices:structuredClone({progression,possessions,claimBox,provenanceRefs})};
    },
    restore(save,hero) {
      if(save.worldId!==budget.worldId || save.director.digest!==director.digest ||
        save.director.binder.passportId!==passportId) throw Error('Incompatible seed quest owner or world');
      Object.assign(events,save.events);
      Object.assign(owner,structuredClone(save.slices));
      rewards.restore(save.rewards);
      director.restore(save.director,context(hero));
    },
    dispose(){closed=true;binder.clear();},
  };
}

export function queueSeedRestore(game,save) {
  game.seedQuestRuntime?.dispose();
  game.seedQuestRuntime=null;
  game.pendingSeedQuests=save||null;
  game.seedQuestElapsed=1;
}

export function tickSeedQuests(game,dt,hero,underground) {
  if(!hero?.position||game.inTitleFlythrough||game.combat?.inCombat||underground) return;
  game.seedQuestElapsed=(game.seedQuestElapsed??1)+dt;
  if(game.seedQuestElapsed<.8) return;
  game.seedQuestElapsed=0;
  if(!game.questService||!game.npcDialogueDirector||!game.worldDirector?.packWorldHydrator||
    !game.worldRarityBudgetManager||!game.rareEncounterEngine||!game.rewardGrantService) return;
  const id=game._resolveActiveOwnerPassportId();
  if(!game.seedQuestRuntime?.matches(id)) {
    game.seedQuestRuntime?.dispose();
    game.seedQuestRuntime=createSeedRuntime(game,id);
    const save=game.pendingSeedQuests;
    game.pendingSeedQuests=null;
    if(save) game.seedQuestRuntime.restore(save,hero);
  }
  game.seedQuestRuntime.update(hero);
}
