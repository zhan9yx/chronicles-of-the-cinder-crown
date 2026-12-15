import test from 'node:test';
import assert from 'node:assert/strict';
import { Group,Scene } from 'three';
import { WorldClock } from '../src/time/WorldClock.js';
import { createSeedRuntime,tickSeedQuests } from '../src/app/SeedQuestRuntimeAdapter.js';
import { PackWorldHydrator } from '../src/world/PackWorldHydrator.js';
import { RareEncounterEngine } from '../src/domain/encounters/RareEncounterEngine.js';
import { createFactionStandingService } from '../src/factions/FactionStandingService.js';
import pack from '../src/content/quest_packs/seed_v3_exemplars_pack12.js';
import { registerQuestPacks } from '../src/content/quest_packs/index.js';
import { validateBlueprint } from '../src/domain/quests/seed/SeedQuestSchema.js';
import { checkTag,items,skills } from '../src/domain/quests/seed/QuestVoice.js';
import { resolveChoice } from '../src/domain/quests/seed/UniqueScenarioEvaluator.js';
import { createPassportId,createWorldId } from '../src/core/IdentityIds.js';
import { QuestService } from '../src/domain/quests/QuestService.js';
import { WorldRarityBudgetManager } from '../src/domain/encounters/WorldRarityBudgetManager.js';
import { RewardGrantService,ensurePassportRewardSlices } from '../src/domain/rewards/index.js';
import { seedRewardCatalog } from '../src/domain/quests/seed/SeedRewards.js';
import { InteractiveNpcDialogueDirector } from '../src/systems/InteractiveNpcDialogueDirector.js';
import { WorldSeedQuestDirector } from '../src/domain/quests/seed/WorldSeedQuestDirector.js';
import { QuestWorldBinder } from '../src/domain/quests/seed/QuestWorldBinder.js';
import { adventurerChecks } from '../src/app/SeedQuestTelemetry.js';
import { startQuestCombat } from '../src/app/SeedQuestScene.js';
import { BG3CombatEngine,ENEMY_TEMPLATES } from '../src/rules/DnD5eCombatAndSpells.js';

const [hunt,court,first,warrant,tail,timed]=registerQuestPacks([pack]);
const arc=[first,warrant,tail];
const ctx={hour:22,regionId:'hub_grand_freeport',timeOfDay:'night',weather:'storm',
  playerProfile:{hiddenLuck:.9},worldState:{},position:{x:0,y:5,z:0}};
const field={...ctx,regionId:'wilderness',privateWorld:true,worldState:{monsterPopulation:2}};
const frost={...ctx,regionId:'capital_ironthorn_frostgate',weather:'snow'};
const boost={allocationMultiplier:100,triggerMultiplier:100};

function fixture(blueprints,startCombat) {
  const worldSeed='salt',worldId=createWorldId({deterministicSeed:worldSeed});
  const passportId=createPassportId({deterministicSeed:'reader'});
  const passport=ensurePassportRewardSlices({passportId,version:1,identity:{name:'兰斯'}},passportId);
  const rewards=new RewardGrantService({defaultWorldId:worldId,defaultWorldSeed:worldSeed,rewardCatalog:seedRewardCatalog});
  rewards.registerPassport(passport);
  const quests=new QuestService(),budget=new WorldRarityBudgetManager({worldId,worldSeed});
  const entities=new Set(),standing=[],notes=[];
  const binder=new QuestWorldBinder({quests,rewards,budget,passportId,npcs:new InteractiveNpcDialogueDirector(),
    sample:()=>5,anchor:()=>({x:1,z:0}),standing:{applyStandingDelta:d=>standing.push(d)},notify:n=>notes.push(n),
    spawn:e=>{entities.add(e);return ()=>entities.delete(e);},startCombat});
  const director=new WorldSeedQuestDirector({worldSeed,binder,blueprints,rarityConfig:boost});
  function choose(id,context=ctx) {
    const view=binder.open(context);
    assert.ok(view?.choices.some(c=>c.choiceId===id),id);
    const result=binder.choose(id,context);
    assert.ok(result.ok,JSON.stringify(result));
    return result;
  }
  function reload(context,combat=startCombat) {
    const next=fixture(blueprints,combat);
    const snapshot=JSON.parse(JSON.stringify({director:director.serialize(),quests:quests.serialize()}));
    next.quests.restore(snapshot.quests);
    next.director.restore(snapshot.director,context);
    return next;
  }
  return {quests,rewards,passportId,binder,director,entities,notes,standing,choose,reload};
}

test('voice v3 is strict at pack and blueprint level, legacy saves remain readable',()=>{
  const copy=structuredClone(court);
  assert.equal(copy.topology,'standalone');
  delete copy.topology;
  copy.dialogues[0].text='退后一点。我没说你能进来。';
  assert.ok(validateBlueprint(copy));
  for(const title of ['雾钟慢半拍','滴水兽朝里看','两枚家徽一辆车','空泊位系着缆','烧瓶里的药水变方了',
    '退潮前别拔塞','深邃神秘的海岸','深海','迷失在遥远的边陲之地的骑士']) {
    assert.throws(()=>validateBlueprint({...copy,title}));
  }
  copy.voiceVersion=2;
  copy.title='藤桥今天闹脾气';
  copy.dialogues[0].text='旅'.repeat(97);
  copy.stages.filter(s=>s.dialogue).forEach(s=>s.clueFlavorZh='铜牌上刻着两道旧痕。');
  assert.ok(validateBlueprint(copy));
  assert.throws(()=>validateBlueprint({...copy,schemaVersion:3}));
  assert.throws(()=>registerQuestPacks([{...pack,quests:[copy]}]));
  for(const text of ['只有我。','灯'.repeat(96),'小家伙躲在门口，羞得直往石头缝里钻。','少侠，先到客栈里找掌柜商量一番。',
    '只要隐藏幸运够高，就一定能遇上。']) {
    const invalid=structuredClone(court);
    invalid.dialogues[0].text=text;
    assert.throws(()=>validateBlueprint(invalid));
  }
});

test('all nine skills and eight gear tags resolve from actor proficiency, stacks and real trade goods',()=>{
  const hero={abilities:{STR:16,DEX:18,WIS:14,INT:16,CHA:14},level:1,skillProficiencies:['威吓'],skills:{deception:5}};
  const inventory=Object.keys(items).map(key=>({id:'itm_'+key,qty:1,tags:[key]}));
  const inputs=adventurerChecks(hero,inventory);
  assert.deepEqual(inputs.skills,{perception:2,persuasion:2,nature:2,stealth:4,intimidation:4,deception:5,insight:2,arcana:3,might:3});
  for(const [type,table] of [['skill',skills],['item',items]]) for(const [key,label] of Object.entries(table)) {
    const check={type,key,value:1},choice={check,to:'in',failTo:'out'};
    assert.equal(checkTag(check),'['+(type==='item'?'物品：':'')+label+']');
    assert.equal(resolveChoice(choice,inputs),'in');
    assert.equal(resolveChoice(choice,{}),'out');
    if(type==='item') assert.equal(inputs.items[key],1);
  }
  const trade=adventurerChecks(hero,[{id:'tool_pine_resin_torch'},{id:'good_daily_salt_hardtack',qty:3},
    {id:'tool_marsh_antidote_draught'},{id:'itm_rope',qty:0},
    {itemId:'grappling_hemp_rope_coil',quantity:2},{id:'tool_fine_lockpick_needles'}]);
  assert.deepEqual({...trade.items},{torch:1,rations:3,antidote:1,rope:2,lockpick:1});
});

test('series registration rejects broken roots, cycles, impossible gates, ambiguous siblings and unbound expiry hooks',()=>{
  for(const mutate of [
    ([a])=>a.seriesSpec.prereqQuestIds=[warrant.id],
    ([,b])=>b.seriesSpec.prereqQuestIds=['missing'],
    ([,b])=>b.seriesSpec.prereqEndings[0].endingId='missing',
    ([,b])=>b.seriesSpec.afterHook='reef_tail',
    ([,b])=>b.seriesSpec.chapterIndex=3,
    ([,b])=>b.seriesSpec.minDelayHours=-2,
    ([,b])=>b.seriesSpec.seriesTitleZh='别的故事',
    ([,b])=>delete b.seriesSpec,
    ([,b,c])=>c.seriesSpec=b.seriesSpec,
    ([,b])=>b.seriesSpec.afterHook='unknown',
    ([,b])=>b.seriesSpec.prereqEndings[0].endingId='expired',
    ([,,c])=>c.seriesSpec.totalChapters=4,
    ([a])=>a.timeLimitSpec={...timed.timeLimitSpec,expiredAftermath:{journalZh:'暴雨已过，船队错过了今晚的风。',spawnFollowupHook:'unknown'}},
  ]) {
    const qs=structuredClone(arc);mutate(qs);
    assert.throws(()=>registerQuestPacks([{...pack,quests:qs}]));
  }
  assert.equal(registerQuestPacks([{...pack,quests:[tail,warrant]},{...pack,id:'prologue',quests:[first]}]).length,3);
});

test('one world allocation per series, chapter delay starts at completion, paths survive reloading and crossing regions',()=>{
  const pools=new Set();
  for(let i=0;i<30;i++) {
    const {pool}=new WorldSeedQuestDirector({worldSeed:i,blueprints:arc});
    pools.add(pool.size);
    assert.ok([0,3].includes(pool.size));
  }
  assert.deepEqual(pools,new Set([0,3]));
  for(const [choice,expected,last] of [['badge',warrant,'order'],['free',tail,'save']]) {
    const f=fixture(arc);
    assert.equal(f.director.tick(field),null);
    f.director.tick(ctx);
    const view=f.binder.open(ctx);
    assert.deepEqual([view.seriesId,view.seriesTitleZh,view.chapterIndex,view.totalChapters],['grey_reef','灰礁走私线',1,2]);
    assert.doesNotMatch(JSON.stringify(view),/prereq|hiddenLuck|reef_tail|reef_warrant|worldSeed/);
    f.choose('open');f.choose('how');f.choose(choice,{...ctx,hour:27});
    assert.equal(f.binder.journal.at(-1).chapterIndex,1);
    const g=f.reload(field);
    assert.equal(g.director.tick({...field,hour:50.99}),null);
    assert.equal(g.director.tick({...ctx,hour:51}),null);
    const at={...field,hour:51};
    g.director.tick(at);
    assert.equal(g.binder.active.q.id,expected.id);
    const h=g.reload(at);
    assert.equal(h.binder.snapshot().chapterIndex,2);
    assert.equal(h.quests.listQuests('ACTIVE')[0].seriesTitleZh,'灰礁走私线');
    if(expected===warrant) h.choose('charge',at);
    else {h.choose('aid',at);h.choose('last',at);}
    h.choose(last,at);
    assert.equal(h.binder.active,null);
    assert.equal(h.director.tick({...at,hour:150}),null);
    assert.equal(h.quests.listQuests('COMPLETED').length,2);
  }
});

test('expiry guard rejects invalid durations, deadlines, public text, deltas and unknown factions',()=>{
  for(const mutate of [
    t=>t.durationHours=0,t=>t.durationHours=Infinity,t=>t.deadlineWindow='unknown',
    t=>delete t.expiredAftermath,t=>delete t.expiredAftermath.journalZh,
    t=>t.expiredAftermath.journalZh='隐藏幸运满足了，就会出现下一条记录。',
    t=>t.expiredAftermath.priceDelta=42,t=>t.expiredAftermath.factionId='bogus',
    t=>t.expiredAftermath.spawnFollowupHook='NOT VALID',t=>t.urgencyLabelZh='',
  ]) {
    const q=structuredClone(timed);mutate(q.timeLimitSpec);
    assert.throws(()=>validateBlueprint(q));
  }
});

test('skipping dawn while a dialogue is open expires once with no claims, even on restore',()=>{
  const f=fixture([timed]);
  f.director.tick(frost);
  const id=f.binder.active.instance;
  const ui=f.binder.open(frost);
  assert.equal(ui.deadlineHour,29);
  assert.equal(ui.urgencyLabelZh,timed.timeLimitSpec.urgencyLabelZh);
  assert.equal(f.quests.getQuestState(id).deadlineHour,29);
  assert.equal(f.entities.size,2);
  const after={...frost,hour:43,timeOfDay:'dusk'};
  const jumped=f.reload(after);
  assert.equal(jumped.quests.getQuestState(id).expiredAtHour,29);
  assert.equal(jumped.entities.size,0);
  const result=f.director.tick(after);
  assert.equal(result.status,'expired');
  assert.equal(f.entities.size,0);
  assert.equal(f.binder.dialogue,null);
  assert.equal(f.quests.listQuests('ACTIVE').length,0);
  assert.equal(f.binder.choose('back',after).ok,false);
  assert.equal(f.quests.turnInAndClaimReward({questId:id,actorId:f.passportId}).ok,false);
  assert.equal(f.rewards.serialize().receipts.length,0);
  assert.equal(f.quests.getWorldFlags().north_cut_sealed,true);
  assert.equal(f.binder.aftermath.prices[frost.regionId],.12);
  assert.equal(f.binder.aftermath.standings.marches_ironthorn,-4);
  assert.equal(f.binder.journal.at(-1).journalZh,timed.timeLimitSpec.expiredAftermath.journalZh);
  assert.equal(f.standing.length,1);
  const g=f.reload(after);
  assert.equal(g.director.tick({...after,hour:99}),null);
  assert.equal(g.quests.getQuestState(id).status,'EXPIRED');
  assert.equal(g.standing.length,0);
  assert.deepEqual(g.binder.aftermath,f.binder.aftermath);
});

test('duration and storm windows expire suspended errands without removing the foreground NPC',()=>{
  const local=structuredClone(timed);
  local.triggerSpec.weather=['storm'];
  local.timeLimitSpec.deadlineWindow='storm_clears';
  local.timeLimitSpec.durationHours=2;
  const storm={...frost,weather:'storm'};
  for(const delta of [{hour:24},{hour:23,weather:'clear'}]) {
    const f=fixture([local,court]);
    assert.equal(f.director.tick(frost),null);
    f.director.tick(storm);
    const town={...ctx,regionId:'capital_morningstar_dawncrest',timeOfDay:'day',hour:22.25};
    f.director.tick(town);
    assert.equal(f.binder.pausedLocal.q.id,local.id);
    const npc=f.binder.npcId;
    f.director.advanceClock({...town,...delta});
    assert.equal(f.binder.pausedLocal,null);
    assert.equal(f.binder.npcId,npc);
    assert.ok(f.binder.open(town));
    assert.equal(f.quests.listQuests('EXPIRED').length,1);
  }
});

test('only a missed deadline unlocks a delayed alternative chapter',()=>{
  const [a,b]=structuredClone(arc);
  a.timeLimitSpec={durationHours:2,urgencyLabelZh:'限期：两小时内',
    expiredAftermath:{journalZh:'扣船令已经作废，白隼号连夜出港。',spawnFollowupHook:'fled'}};
  b.seriesSpec.afterHook='fled';
  b.seriesSpec.prereqEndings=[{questId:a.id,endingId:'expired'}];
  const books=registerQuestPacks([{...pack,quests:[a,b]}]);
  const f=fixture(books);
  f.director.tick(ctx);
  f.binder.open(ctx);
  assert.equal(f.binder.choose('open',{...ctx,hour:24}).expired,true);
  assert.deepEqual(f.binder.aftermath.hooks,['fled']);
  const g=f.reload(field);
  assert.equal(g.director.tick({...field,hour:47.9}),null);
  g.director.tick({...field,hour:48});
  assert.equal(g.binder.active.q.id,b.id);
  const h=fixture(books);
  h.director.tick(ctx);h.choose('open');h.choose('raid');
  assert.equal(h.director.tick({...field,hour:49}),null);
  assert.equal(h.quests.listQuests('EXPIRED').length,0);
});

function battlefield() {
  const combat=new BG3CombatEngine({seed:38});
  const hero=ENEMY_TEMPLATES.false_seal_pikeman(1,{x:0,y:5,z:0});
  Object.assign(hero,{id:'hero',faction:'party',isPlayer:true});
  const game={combat,party:[hero],worldEntities:[],_primeUnitV10CombatStats(){},
    _rebuildInteractableCache(){this.pickable=new Set(this.worldEntities.map(e=>e.unit.id));},
    _spawnUnitEntity(unit) {
      const entity={unit,mesh:new Group()};
      this.worldEntities.push(entity);
      return entity;
    },
    _beginCombatEncounterWithNearby() {combat.startEncounter([hero,...this.worldEntities.map(e=>e.unit)]);},
  };
  return {game,host:req=>startQuestCombat(game,req)};
}

test('a combat beat blocks dialogue, reads only the tactical result and cleans up victory and defeat',()=>{
  for(const win of [true,false]) {
    const {game,host}=battlefield(),f=fixture([hunt],host);
    f.director.tick(field);
    const entered=f.choose('name',field);
    assert.ok(entered.combat);
    assert.equal(game.combat.inCombat,true);
    assert.equal(f.binder.open(field),null);
    assert.equal(f.binder.choose('kill',field).ok,false);
    const wolf=game.worldEntities[0].unit;
    assert.equal(wolf.archetypeKey,'dire_wolf');
    assert.ok(game.pickable.has(wolf.id));
    assert.ok(!wolf.knownActions.includes('basic_ranged'));
    assert.equal(f.director.tick(field).combat,true);
    assert.equal(f.rewards.serialize().receipts.length,0);
    if(win) wolf.hp=0;
    else {
      game.party[0].hp=0;
      assert.equal(f.binder.encounter.poll(),'defeat');
      game.party[0].hp=1; // The main loop recovers the party before the next director tick.
    }
    const result=f.director.tick(field);
    assert.equal(result.ending,win?'kill':'rout');
    assert.equal(game.worldEntities.length,0);
    assert.equal(game.pickable.size,0);
    assert.equal(game.combat.inCombat,false);
    assert.equal(f.rewards.serialize().receipts.length,1);
    assert.equal(f.quests.listQuests('COMPLETED').length,1);
  }
});

test('a combat save restores the target once, tactical deception bypasses the fight',()=>{
  const {game,host}=battlefield(),f=fixture([hunt],host);
  f.director.tick(field);f.choose('hunt',field);
  game.worldEntities[0].unit.hp=7;
  game.combat.endTurn();
  game.combat.getActiveCombatant().moveRemainingMeters=1.75;
  game.party[0].action=0;
  const turn=game.combat.serializeTurnProgression();
  const restart=battlefield();
  restart.game._beginCombatEncounterWithNearby=()=>assert.fail('Must not roll initiative a second time');
  const g=f.reload(field,restart.host);
  assert.equal(restart.game.worldEntities[0].unit.hp,7);
  assert.equal(restart.game.combat.combatants.get('hero'),restart.game.party[0]);
  assert.equal(restart.game.party[0].action,0);
  assert.equal(restart.game.combat.getActiveCombatant().moveRemainingMeters,1.75);
  assert.deepEqual(restart.game.combat.serializeTurnProgression(),turn);
  restart.game.worldEntities[0].unit.hp=0;
  const settled=g.reload(field,()=>assert.fail('Settled battle must not spawn another enemy'));
  assert.equal(settled.quests.listQuests('COMPLETED').length,1);
  assert.equal(settled.rewards.serialize().receipts.length,1);
  const h=fixture([hunt],()=>assert.fail('No combat on a successful bluff'));
  h.director.tick(field);h.choose('read',field);
  assert.equal(h.choose('bluff',{...field,skills:{deception:4}}).ending,'rescue');
});

test('combat routes require a real encounter, a supported archetype and distinct reachable outcomes',()=>{
  for(const change of [
    (q,s)=>s.combat.victoryTo='bogus',(q,s)=>s.combat.defeatTo='kill',
    (q,s)=>s.combat.archetype='missing',q=>q.scenes[1].props[0].kind='clue',
    (q,s)=>delete s.combat,
  ]) {
    const q=structuredClone(hunt);change(q,q.stages.find(s=>s.combat));
    assert.throws(()=>validateBlueprint(q));
  }
});

test('a linear third chapter can require both a distant ending and its immediate predecessor',()=>{
  const qs=structuredClone([first,warrant,court]);
  for(const q of qs.slice(0,2)) q.seriesSpec.totalChapters=3;
  qs[2].topology='series';
  qs[2].seriesSpec={...qs[0].seriesSpec,chapterIndex:3,minDelayHours:48,
    prereqQuestIds:[warrant.id],prereqEndings:[{questId:first.id,endingId:'raid'}]};
  const f=fixture(registerQuestPacks([{...pack,quests:qs}]));
  f.director.tick(ctx);f.choose('open');f.choose('raid');
  const day2={...field,hour:46};
  f.director.tick(day2);f.choose('charge',day2);f.choose('order',day2);
  const city={...ctx,regionId:'capital_morningstar_dawncrest',timeOfDay:'day',hour:94};
  const g=f.reload(city);
  assert.equal(g.director.tick({...city,hour:93.99}),null);
  assert.ok(g.director.tick(city).ok);
  assert.equal(g.binder.snapshot().chapterIndex,3);
  qs[2].seriesSpec.prereqEndings[0].endingId='tail';
  assert.throws(()=>registerQuestPacks([{...pack,quests:qs}]),/unreachable/);
});

test('all pack12 endings and failed checks resolve through the binder, with exactly one receipt per path',()=>{
  const seen=new Set(),failures=new Set();
  for(const q of pack.quests) {
    function play(id,steps) {
      const stage=q.stages.find(s=>s.id===id);
      if(stage.combat) {
        play(stage.combat.victoryTo,[...steps,{outcome:'victory'}]);
        play(stage.combat.defeatTo,[...steps,{outcome:'defeat'}]);
      } else if(stage.kind==='ending') {
        const outcome=steps.find(step=>step.outcome)?.outcome;
        const f=fixture([q],()=>({poll:()=>outcome,dispose(){}}));
        const at={...field,regionId:q.triggerSpec.regions[0],hour:22};
        f.binder.activate(q,q.id+'_0',at);
        let result;
        for(const {choice,pass} of steps) {
          if(!choice) result=f.binder.sync(at);
          else {
            const check=choice.check;
            const input=pass?{[check.type==='item'?'items':'skills']:{[check.key]:check.value}}:{};
            result=f.choose(choice.id,{...at,...input});
          }
        }
        assert.equal(result.ending,id);
        assert.equal(f.rewards.serialize().receipts.length,1);
        assert.equal(f.entities.size,0);
        assert.equal(f.binder.active,null);
        assert.ok(f.quests.getWorldFlags()[stage.aftermath.unlockFlag]);
        seen.add(q.id+'/'+id);
      } else for(const choice of q.dialogues.find(d=>d.id===stage.dialogue).choices) {
        play(choice.to,[...steps,{choice,pass:!!choice.check}]);
        if(choice.check) {
          play(choice.failTo,[...steps,{choice,pass:false}]);
          failures.add(choice.textKey);
        }
      }
    }
    play(q.start,[]);
  }
  assert.equal(seen.size,16);
  assert.equal(failures.size,pack.quests.flatMap(q=>q.dialogues.flatMap(d=>d.choices)).filter(c=>c.check).length);
});

test('world clock and live HUD expire an open quest during an underground rest and update trade and standing',async()=>{
  const f=fixture([timed]);
  const worldClock=new WorldClock({initialHourOfDay:22}),scene=new Scene(),hydrator=new PackWorldHydrator();
  const hub={hubId:frost.regionId,worldOrigin:{x:0,y:5,z:0}};
  const hero={position:{...ctx.position},abilities:{STR:16}};
  const factions=createFactionStandingService(),faction='marches_ironthorn';
  const before=factions.getInternalStandingScore(faction);
  let view;
  const banners=[];
  const game={worldClock,renderer3d:{scene},worldDirector:{packWorldHydrator:hydrator,
    isWalkable:()=>true,getWalkableY:()=>5,macroGraph:{classifyTopologyLayerAt:()=>'L0_fixed_core',
      fixedCoreHubs:[hub],sampleMacro:()=>({macroZone:'snow_mountain'})}},
    getActiveRealmPolicy:()=>({realmScope:'shared_hub_public'}),
    _getActiveV18WeatherId:()=>'snow',_resolveAuthoritativeHourOfDay:()=>worldClock.getHourOfDayFloat(),
    _resolveActiveOwnerPassportId:()=>f.passportId,questService:f.quests,
    rewardGrantService:f.rewards,worldRarityBudgetManager:f.binder.budget,
    rareEncounterEngine:new RareEncounterEngine({budgetManager:f.binder.budget}),
    npcDialogueDirector:f.binder.npcs,factionStandingService:factions,
    _exitDialogue:()=>{view=null;},hud:{getHudMode:()=>view?'dialogue':'exploration',
      showRegionBanner:(title,text)=>banners.push({title,text}),openCinematicDialogue:v=>{view=v;}}};
  const live=game.seedQuestRuntime=createSeedRuntime(game,f.passportId,{blueprints:[timed]});
  try {
    tickSeedQuests(game,1,hero,false);
    assert.equal(live.snapshot().deadlineHour,29);
    assert.match(banners.at(-1).title,/天亮前/);
    hero.position=live.binder.entities[0].position;
    assert.ok(live.interact(hero));
    assert.match(view.speakerTitle,/天亮前/);
    const stale=view.choices[0];
    assert.match(stale.label,/^\[体魄\]/);
    worldClock.advanceBy(8*3600,'rest');
    tickSeedQuests(game,1,hero,true);
    stale.onSelect();
    assert.equal(view,null);
    assert.equal(live.snapshot(),null);
    assert.equal(scene.children.length,0);
    assert.match(banners.at(-1).title,/已过期/);
    assert.equal(factions.getInternalStandingScore(faction),before-4);
    assert.equal(live.price(100),112);
    assert.equal(live.serialize().rewards.receipts.length,0);
  } finally {
    live.dispose();await hydrator.dispose();factions.dispose();worldClock.dispose();
  }
});

test('native tactical turns can resolve a hunt without a scripted choice or hit-point edit',()=>{
  const {game,host}=battlefield(),f=fixture([hunt],host);
  f.director.tick(field);
  f.choose('hunt',field);
  const enemy=game.worldEntities[0].unit;
  const engine=game.combat;
  let attacks=0;
  for(let i=0;i<80 && !engine.checkEncounterEnd().ended;i++) {
    const active=engine.getActiveCombatant();
    if(active.id===enemy.id) {
      const turn=engine.runHostileTurnActionsOnly(active.id);
      assert.ok(!turn.executedActions.includes('basic_ranged'));
    } else {
      const result=engine.executeAction({actorId:active.id,actionId:'basic_melee',targetId:enemy.id});
      assert.ok(result.ok,result.reason);
      attacks++;
    }
    if(!engine.checkEncounterEnd().ended) engine.endTurn();
  }
  assert.ok(attacks>0);
  const result=engine.checkEncounterEnd();
  assert.ok(result.ended);
  assert.equal(f.director.tick(field).ending,result.winner==='party'?'kill':'rout');
  assert.equal(f.rewards.serialize().receipts.length,1);
});
