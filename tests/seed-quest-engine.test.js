import test from 'node:test';
import assert from 'node:assert/strict';
import { seedQuests,seedQuestPacks,registerQuestPacks } from '../src/content/quest_packs/index.js';
import { readFileSync } from 'node:fs';
import { actor, ledger, scene as questScene, story } from '../src/domain/quests/seed/StoryBuilder.js';
import { checkTag, validateVoice } from '../src/domain/quests/seed/QuestVoice.js';
import { validateBlueprint, validateRewardCopy } from '../src/domain/quests/seed/SeedQuestSchema.js';
import { seedRewardCatalog } from '../src/domain/quests/seed/SeedRewards.js';
import { composeLocalQuest, localSignals, incidentCount } from '../src/domain/quests/seed/ProceduralQuestComposer.js';
import { WorldSeedQuestDirector } from '../src/domain/quests/seed/WorldSeedQuestDirector.js';
import { QuestWorldBinder } from '../src/domain/quests/seed/QuestWorldBinder.js';
import { evaluateTrigger } from '../src/domain/quests/seed/UniqueScenarioEvaluator.js';
import { createPassportId,createWorldId } from '../src/core/IdentityIds.js';
import { QuestService } from '../src/domain/quests/QuestService.js';
import { WorldRarityBudgetManager } from '../src/domain/encounters/WorldRarityBudgetManager.js';
import { RewardGrantService,ensurePassportRewardSlices } from '../src/domain/rewards/index.js';
import { InteractiveNpcDialogueDirector } from '../src/systems/InteractiveNpcDialogueDirector.js';

const ctx={regionId:'hub_grand_freeport',biome:'ocean_coast',weather:'storm',timeOfDay:'night',
  recentBehaviors:['fished_during_storm'],playerProfile:{hiddenLuck:.96},hour:22,waterY:3.8,
  position:{x:0,z:0,y:4},worldState:{lowTide:1}};
const boosted={allocationMultiplier:100,triggerMultiplier:100};
const pool=(worldSeed,config={})=>new WorldSeedQuestDirector({worldSeed,blueprints:seedQuests,rarityConfig:config}).pool;
test('strict schema, invalid transitions, empty choices, bad IDs and orphan endings',()=>{
  assert.equal(registerQuestPacks(seedQuestPacks).length,10);
  for(const mutate of [
    q=>q.dialogues[0].choices=[],
    q=>q.dialogues[0].choices[0].to=q.start,
    q=>q.dialogues[0].choices[0].to='absent',
    q=>q.dialogues[0].choices[0].text=' ',
    q=>q.dialogues[0].text='命运的齿轮',
    q=>q.triggerSpec.regions=['nowhere'],
    q=>q.triggerSpec.biomes=['nowhere'],
    q=>q.stages.push({...q.stages.at(-1),id:'orphan'}),
    q=>q.rewards[0]='missing',
    q=>q.worldSeedAllocation.cap=-1,
    q=>q.triggerSpec.luckWeightCurve.typo=1,
    q=>q.stages[0].kind='ending',
  ]) {
    const q=structuredClone(seedQuests[0]);mutate(q);assert.throws(()=>validateBlueprint(q));
  }
  assert.throws(()=>validateBlueprint(seedQuests[0],new Map()),/Unknown pack/);
});
test('living incidents react to regional pressure with stable, distinct dispatches',()=>{
  const context={...ctx,worldState:{tremor:1,migration:2,tradeShortage:3,monsterPopulation:12}};
  const seen=new Set();
  let previous;
  for(let sequence=0;sequence<64;sequence++) {
    const args={worldSeed:'quay',context,sequence,previous};
    const q=validateBlueprint(composeLocalQuest(args));
    assert.deepEqual(q,composeLocalQuest(args));assert.notEqual(q.title,previous);
    previous=q.title;seen.add(q.id);
  }
  assert.equal(seen.size,64);
  for(const signal of localSignals) {
    const single={...ctx,worldState:{[signal]:10}};
    const titles=new Set();
    for(let sequence=0;sequence<incidentCount(signal);sequence++) {
      const q=composeLocalQuest({worldSeed:'flood',sequence,context:single});
      assert.ok(!titles.has(q.title));
      titles.add(q.title);
    }
    assert.ok(titles.size>=2);
  }
  assert.equal(composeLocalQuest({worldSeed:'x',sequence:0,context:ctx}),null);
});
test('seed-specific scarcity, caps and scaling with private luck',()=>{
  let total=0,high=0,low=0;
  for(let i=0;i<300;i++) {
    const seed='seed'+i;
    const keys=[...pool(seed).keys()];
    assert.deepEqual([...pool(seed).keys()],keys);
    total+=Number(keys.includes('salt_notches'));
    const q=seedQuests[0];
    const roll=(i+.5)/300;
    high+=Number(evaluateTrigger(q,ctx)>roll);
    low+=Number(evaluateTrigger(q,{...ctx,playerProfile:{hiddenLuck:.65}})>roll);
  }
  assert.ok(total>5 && total<90);
  assert.ok(high>low*1.7);
  assert.equal(evaluateTrigger(seedQuests[0],{...ctx,recentBehaviors:[]}),0);
  assert.equal(evaluateTrigger(seedQuests[0],{...ctx,playerProfile:{hiddenLuck:.4}}),0);
  assert.equal([...pool('one',{...boosted,tierCaps:{unique_scenario:1}}).values()].filter(q=>q.tier==='unique_scenario').length,1);
});

function fixture(index=0) {
  const worldSeed='ferry',worldId=createWorldId({deterministicSeed:worldSeed});
  const passportId=createPassportId({deterministicSeed:'owner'});
  const passport=ensurePassportRewardSlices({passportId,version:1,identity:{name:'艾伦'}},passportId);
  const rewards=new RewardGrantService({defaultWorldId:worldId,defaultWorldSeed:worldSeed,rewardCatalog:seedRewardCatalog});
  rewards.registerPassport(passport);
  const budget=new WorldRarityBudgetManager({worldId,worldSeed});
  const quests=new QuestService();
  const entities=new Set();
  const binder=new QuestWorldBinder({quests,rewards,budget,passportId,npcs:new InteractiveNpcDialogueDirector(),
    sample:(x,z)=>3.7+.15*x+.12*z,anchor:()=>({x:1,z:1}),spawn:e=>{entities.add(e);return ()=>entities.delete(e);}});
  const director=new WorldSeedQuestDirector({worldSeed,blueprints:[seedQuests[index]],binder,rarityConfig:boosted});
  return {binder,director,quests,budget,rewards,passport,entities};
}
function choose(f,choice,c=ctx) {
  const view=f.binder.open(c);
  assert.ok(view?.choices.some(v=>v.choiceId===choice),choice);
  assert.doesNotMatch(JSON.stringify(view),/hiddenLuck|luckWeightCurve|worldSeed/);
  const r=f.binder.choose(choice,c);
  assert.ok(r.ok,JSON.stringify(r));return r;
}
test('storm chain, dynamic cast, low tide, real grant, cleanup and save/load',()=>{
  const f=fixture();
  assert.ok(f.director.tick(ctx).ok);
  assert.equal(f.entities.size,2);
  assert.ok([...f.entities].every(e=>e.blocks.length && e.position.y>=4.08));
  choose(f,'count');choose(f,'ask');choose(f,'follow');
  assert.equal(f.quests.getQuestState('salt_notches_0').currentStageId,'print');
  const save=JSON.parse(JSON.stringify({seed:f.director.serialize(),quests:f.quests.serialize()}));
  const g=fixture();
  g.quests.restore(save.quests);g.director.restore(save.seed,ctx);
  assert.equal(g.entities.size,2);
  assert.ok(choose(g,'ebb',{...ctx,worldState:{lowTide:0}}).waiting);
  assert.equal(g.entities.size,0);
  g.director.tick(ctx);
  const result=choose(g,'watch');
  assert.equal(result.ending,'pact');
  assert.equal(result.grant.deliveryTarget,'title_unlock');
  assert.ok(g.passport.possessions.titleIds.includes('rew_ttl_t1_half_watch'));
  assert.ok(g.budget.hasClaimedWorldUnique('scenario_salt_notches'));
  assert.equal(g.quests.getQuestState('salt_notches_0').status,'COMPLETED');
  assert.equal(g.quests.getWorldFlags().salt_notches_pact,true);
  assert.deepEqual(g.binder.aftermath.hooks,['half_watch']);
  assert.equal(g.entities.size,0);
  assert.equal(g.director.tick({...ctx,hour:46}),null);
  assert.equal(g.binder.choose('watch',ctx).ok,false);
  assert.equal(g.passport.possessions.titleIds.length,1);
  const after=JSON.parse(JSON.stringify(g.director.serialize()));
  const reload=fixture();reload.quests.restore(g.quests.serialize());reload.director.restore(after,ctx);
  assert.ok(reload.budget.hasClaimedWorldUnique('scenario_salt_notches'));
  assert.equal(reload.director.tick({...ctx,hour:70}),null);
  assert.deepEqual(reload.binder.aftermath,g.binder.aftermath);
});
test('wilderness mercy, auction crossing, skill failure and price consequences',()=>{
  const f=fixture(1);
  const wild={...ctx,regionId:'wilderness',privateWorld:true,recentBehaviors:['tended_stag'],worldState:{monsterPopulation:4}};
  f.director.tick(wild);
  assert.equal(choose(f,'ring',wild).stage,'sneeze');
  for(const key of ['dig','town']) choose(f,key,wild);
  assert.ok(f.passport.possessions.titleIds.includes('rew_ttl_t1_spring_watcher'));
  const g=fixture(2);
  g.director.tick({...ctx,recentBehaviors:['read_auction_marks']});
  choose(g,'turn');
  assert.ok(choose(g,'depart').waiting);
  assert.equal(g.binder.open(ctx),null);
  g.director.tick(wild);
  for(const key of ['trace','patch','return']) choose(g,key,wild);
  assert.ok(g.passport.possessions.titleIds.includes('rew_ttl_t1_stone_witness'));
  const h=fixture(3),storm={...ctx,worldState:{routeDisruption:1}};
  h.director.tick(storm);
  choose(h,'ask',storm);choose(h,'watch',storm);
  assert.equal(h.binder.aftermath.prices[ctx.regionId],.08);
  assert.equal(h.binder.aftermath.standings.kingdom_greyharbor_south,-2);
});

import * as THREE from 'three';
import { PackWorldHydrator } from '../src/world/PackWorldHydrator.js';
import { createSeedRuntime } from '../src/app/SeedQuestRuntimeAdapter.js';
import { RareEncounterEngine } from '../src/domain/encounters/RareEncounterEngine.js';
import { createFactionStandingService } from '../src/factions/FactionStandingService.js';

test('live scene adapter mounts real packs, handles the F dialogue and persists the result',async()=>{
  const f=fixture(2),scene=new THREE.Scene(),hydrator=new PackWorldHydrator();
  const hero={position:{x:-26,z:-16,y:6},abilities:{WIS:16,DEX:18}};
  const hub={hubId:ctx.regionId,worldOrigin:{x:0,y:6,z:0}};
  let wild=false,view;
  const banners=[];
  const game={
    renderer3d:{scene},worldDirector:{packWorldHydrator:hydrator,isWalkable:()=>true,getWalkableY:(x,z)=>6+x*.01,
      macroGraph:{fixedCoreHubs:[hub],classifyTopologyLayerAt:()=>wild?'L2_procedural':'L0_fixed_core',
        sampleMacro:()=>({macroZone:'rolling_hills'})}},
    getActiveRealmPolicy:()=>({realmScope:wild?'private_outer_world':'shared_hub_public'}),
    _resolveActiveOwnerPassportId:()=>f.passport.passportId,_getActivePassportRecord:()=>f.passport,
    _getActiveV18WeatherId:()=>'clear',dayCount:1,_resolveAuthoritativeHourOfDay:()=>12,
    questService:f.quests,rewardGrantService:f.rewards,worldRarityBudgetManager:f.budget,
    rareEncounterEngine:new RareEncounterEngine({budgetManager:f.budget}),
    npcDialogueDirector:f.binder.npcs,factionStandingService:createFactionStandingService(),
    _exitDialogue:()=>{view=null;},hud:{getHudMode:()=>view?'dialogue':'exploration',
      showRegionBanner(title,text){banners.push({title,text});},openCinematicDialogue(v){view=v;}},
  };
  const standingBefore=game.factionStandingService.getInternalStandingScore('commonwealth_copperanvil');
  const start=()=>createSeedRuntime(game,f.passport.passportId,{rarityConfig:boosted,blueprints:[seedQuests[2]]});
  let live=start();
  try {
    for(const q of seedQuests) for(const s of [...q.cast,...q.scenes.flatMap(v=>v.props)]) {
      await hydrator.preloadPacks([s.packId]);
      const asset=hydrator.cloneLoadedAsset(s.packId,s.assetId);
      assert.ok(asset?.userData.vertexCount>0,s.assetId);
      const box=new THREE.Box3().setFromObject(asset);
      assert.ok(Number.isFinite(box.min.y)&&box.max.y>box.min.y);
    }
    const quiet=createSeedRuntime(game,f.passport.passportId,{blueprints:[]});
    assert.ok(quiet.interact(hero));
    assert.equal(quiet.interact(hero),false);
    quiet.dispose();
    assert.ok(live.interact(hero));
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(scene.children.length,2);
    assert.ok(scene.children.every(g=>g.children.some(o=>o.userData.vertexCount>0)));
    hero.position=live.binder.entities[0].position;
    assert.ok(live.interact(hero));
    assert.equal(view.speakerName,'加里克');
    const bid=seedQuests[2].stages[0];
    assert.equal(view.aside,bid.clueFlavorZh);
    view.choices.find(c=>c.label==='翻看旅途笔记').onSelect();
    assert.equal(view.text,bid.journalZh);
    assert.equal(view.speakerTitle,bid.objectiveZh);
    view.choices[0].onSelect();
    assert.equal(view.speakerName,'加里克');
    view.choices[0].onSelect();view.choices[0].onSelect();
    assert.equal(scene.children.length,0);
    const save=JSON.parse(JSON.stringify(live.serialize()));
    live.dispose();wild=true;hero.position={x:240,z:0,y:8.4};
    live=start();live.restore(save,hero);live.update(hero);
    hero.position=live.binder.entities[0].position;
    live.interact(hero);
    assert.equal(view.speakerName,'托尔加');
    assert.match(view.choices[1].label,/^\[物品：铁凿\]/);
    view.choices.find(c=>c.label==='翻看旅途笔记').onSelect();
    view.choices.find(c=>c.label==='上一页').onSelect();
    assert.equal(view.text,live.binder.journal.at(-1).journalZh);
    view.choices.find(c=>c.label==='下一页').onSelect();
    view.choices[0].onSelect();
    view.choices[0].onSelect();
    const before=banners.length;
    view.choices[2].onSelect();
    const home=seedQuests[2].stages.find(s=>s.id==='home');
    assert.equal(view.text,home.reactionZh);
    assert.equal(view.speakerName,'托尔加');
    assert.ok(view.aside.includes(seedRewardCatalog.get(home.reward).flavorZh));
    assert.equal(banners.length,before);
    const delayed=view.choices[0].onSelect;
    game._exitDialogue();
    live.update(hero);
    delayed();
    assert.equal(banners.length,before+1);
    assert.equal(banners.at(-1).text,home.text);
    assert.equal(live.binder.active,null);
    assert.equal(scene.children.length,0);
    assert.equal(game.factionStandingService.getInternalStandingScore('commonwealth_copperanvil'),standingBefore+3);
    assert.ok(f.passport.possessions.titleIds.includes('rew_ttl_t1_stone_witness'));
    wild=false;live.update(hero);
    assert.equal(live.price(100),98);
    const final=JSON.parse(JSON.stringify(live.serialize()));
    live.dispose();live=start();live.restore(final,hero);
    assert.equal(live.serialize().rewards.receipts.length,1);
    assert.equal(live.binder.journal.at(-1).journalZh,home.text);
    assert.equal(live.binder.journal.at(-1).flavorZh,seedRewardCatalog.get(home.reward).flavorZh);
  } finally {live.dispose();await hydrator.dispose();game.factionStandingService.dispose();}
});

test('all remaining endings use the native reward path and preserve the selected aftermath',()=>{
  for(const [index,choices,ending] of [
    [0,['wash','ebb','pocket'],'secret'],[0,['wash','ebb','daybook'],'roll'],
    [1,['wait','dig','wood'],'herd'],[1,['wait','read','return','sell'],'seal'],
    [2,['turn','hurry','stage'],'farewell'],[2,['glove','look','depart','rub','crew'],'names'],[2,['turn','depart','trace','master'],'coin'],
    [3,['seam','dock','bargain'],'fair'],[3,['ask','watch'],'caught'],[3,['ask','ford'],'smuggle'],
  ]) {
    const f=fixture(index);
    const c={...ctx,worldState:{routeDisruption:1,lowTide:1,monsterPopulation:4},
      skills:{stealth:3},items:{chisel:1},recentBehaviors:['tended_stag','fished_during_storm','read_auction_marks']};
    if(index===1) Object.assign(c,{regionId:'wilderness',privateWorld:true});
    assert.ok(f.director.tick(c).ok);
    let result;
    for(const key of choices){
      if(key==='depart') Object.assign(c,{regionId:'wilderness',privateWorld:true});
      result=choose(f,key,c);
    }
    assert.equal(result.ending,ending);
    assert.equal(f.rewards.serialize().receipts.length,1);
  }
});

import { SwordCoastTradeAndCaravanSystem } from '../src/systems/SwordCoastTradeAndCaravanSystem.js';

test('a rare discovery can interrupt a local incident and restore it after reload',()=>{
  const f=fixture();
  const director=new WorldSeedQuestDirector({worldSeed:'ferry',blueprints:[seedQuests[0],seedQuests[3]],
    binder:f.binder,rarityConfig:boosted});
  const local={...ctx,recentBehaviors:[],worldState:{routeDisruption:1}};
  director.tick(local);
  choose(f,'seam',local);
  director.tick(ctx);
  assert.equal(f.binder.active.q.id,'salt_notches');
  const g=fixture();
  g.quests.restore(f.quests.serialize());
  g.director.restore(JSON.parse(JSON.stringify(director.serialize())),ctx);
  for(const key of ['wash','ebb','daybook']) choose(g,key);
  g.director.tick(local);
  assert.equal(g.binder.active.stage,'sand');
  choose(g,'dock',local);choose(g,'bargain',local);
  assert.equal(g.rewards.serialize().receipts.length,2);
  assert.equal(g.binder.active,null);
});

test('regional market quote and batch total use the same local price factor',()=>{
  let factor=1;
  const trade=new SwordCoastTradeAndCaravanSystem({localPriceFactor:()=>factor});
  const quote=()=>trade.quoteItemPrice('market_mill_gorge_forge','comm_refined_cold_iron_ingot',{quantity:3});
  const before=quote();
  factor=.9;
  assert.equal(quote().unitPrice,Math.round(before.unitPrice*.9));
  assert.equal(quote().totalPrice,quote().unitPrice*3);
});

test('an authored follow-up waits for the saved consequence, and unknown hooks fail admission',()=>{
  const pack=structuredClone(seedQuestPacks[0]);
  const continuation=pack.quests.find(q=>q.id==='wet_flour');
  continuation.triggerSpec.afterHook='no_such_hook';
  assert.throws(()=>registerQuestPacks([pack]),/Unknown follow-up hook/);
  continuation.triggerSpec.afterHook='half_watch';
  const loop=structuredClone(pack);
  loop.quests.find(q=>q.id==='salt_notches').triggerSpec.afterHook='half_watch';
  assert.throws(()=>registerQuestPacks([loop]),/circular dependency/);
  registerQuestPacks([pack]);
  const f=fixture();
  const director=new WorldSeedQuestDirector({worldSeed:'ferry',blueprints:[continuation],
    binder:f.binder,rarityConfig:boosted});
  const storm={...ctx,worldState:{routeDisruption:1}};
  director.tick(storm);
  assert.notEqual(f.binder.active?.q.id,continuation.id);
  choose(f,'walk',storm);
  choose(f,'ask',storm);
  choose(f,'first',storm);
  const save=director.serialize();
  save.binder.aftermath.hooks.push('half_watch');
  director.restore(save,storm);
  director.tick({...storm,hour:24});
  assert.equal(f.binder.active.q.id,continuation.id);
});

test('v3 registers, playable edges, public checks and fallback reward flavors cover the full batch',()=>{
  const locals=localSignals.flatMap(signal=>Array.from({length:incidentCount(signal)},(_,sequence)=>
    composeLocalQuest({worldSeed:'voice',sequence,context:{...ctx,worldState:{[signal]:10}}})));
  assert.equal(locals.length,12);
  const tags=new Set(),voices=new Set();
  for(const q of [...seedQuests,...locals]) {
    assert.equal(validateBlueprint(q).voiceVersion,3);
    for(const s of q.stages) {
      if(s.kind==='ending') {
        assert.notEqual(s.reactionZh,s.text);
        assert.ok(seedRewardCatalog.get(s.reward).flavorZh);
        continue;
      }
      if(s.combat) {
        assert.equal(s.kind,'combat');
        assert.equal(s.dialogue,undefined);
        continue;
      }
      const d=q.dialogues.find(d=>d.id===s.dialogue);
      assert.ok([...s.objectiveZh].length<=22);
      assert.ok([...d.text].length>=12 && [...d.text].length<=95);
      assert.ok(!voices.has(d.text));voices.add(d.text);
      assert.equal(new Set([s.objectiveZh,s.journalZh,s.clueFlavorZh,d.text]).size,4);
      assert.ok([2,3].includes(d.choices.length));
      for(const c of d.choices) if(c.check) tags.add(checkTag(c.check));
    }
  }
  assert.deepEqual(tags,new Set(['[察觉]','[游说]','[自然]','[潜行]','[物品：铁凿]',
    '[威吓]','[欺瞒]','[洞察]','[奥术]','[体魄]','[物品：撬锁器]','[物品：绳索]','[物品：公会印章]','[物品：干粮]']));
  for(const reward of seedRewardCatalog.listAll()) validateRewardCopy(reward);
  assert.throws(()=>validateVoice(seedQuests[0],new Map()),/flavorZh/);
  assert.throws(()=>validateRewardCopy({nameZh:'青瓷杯',flavorZh:'触发率提高了五成，快来试试。'}),/Private/);
});

test('v3 admission rejects page turns, cosmetic choices, leaks and missing or duplicated registers',()=>{
  for(const mutate of [
    q=>q.stages[0].objectiveZh='找'.repeat(23),
    q=>q.stages[0].objectiveZh='去',
    q=>q.stages[0].journalZh=q.dialogues[0].text,
    q=>q.stages[0].clueFlavorZh='幸运点数够了就会看到这里。',
    q=>q.dialogues[0].text='一声船笛。',
    q=>q.dialogues[0].choices[0].text='点此继续。',
    q=>q.dialogues[0].choices[0].text='玩家替他检查外衣口袋。',
    q=>q.dialogues[0].choices[0].text=q.dialogues[0].choices[1].text+'！',
    q=>q.dialogues[0].choices[2].check.key='unlisted',
    q=>q.dialogues[0].choices[2].check={type:'luck',key:'fortune',value:.5},
    q=>q.dialogues[0].choices=q.dialogues[0].choices.slice(0,1),
    q=>q.stages.at(-1).reactionZh=q.stages.at(-1).text,
    q=>q.stages.at(-1).reactionZh='今天有９０％的机会找到我的宝贝。',
    q=>q.title='隐藏幸运够高才可见',
  ]) {
    const q=structuredClone(seedQuests[0]);
    mutate(q);
    assert.throws(()=>validateBlueprint(q));
  }
  const q=structuredClone(seedQuests[0]);
  q.dialogues.find(d=>d.id==='oil').choices.forEach(c=>{c.to='roll';});
  assert.throws(()=>validateVoice(q,seedRewardCatalog),/Duplicate choice/);
});

test('current beat reaches the HUD, failed stealth opens a playable detour, no second private check',()=>{
  const f=fixture();
  f.director.tick(ctx);
  const view=f.binder.open(ctx),s=seedQuests[0].stages[0];
  const current=f.quests.getQuestDefinition('salt_notches_0').stages[0];
  assert.equal(current.title,s.objectiveZh);
  assert.equal(current.objectives[0].description,s.objectiveZh);
  for(const key of ['objectiveZh','journalZh','clueFlavorZh']) assert.equal(view[key],s[key]);
  assert.match(view.choices[2].labelZh,/^\[察觉\]/);
  assert.doesNotMatch(JSON.stringify(view),/failTo|hiddenLuck|worldSeed|probability|triggerSpec/);
  choose(f,'wash');
  assert.equal(choose(f,'quiet').stage,'witness');
  assert.equal(choose(f,'trust').ending,'roll');
  assert.equal(f.binder.journal.length,4);
  const g=fixture();
  g.director.tick(ctx);
  choose(g,'wash');choose(g,'ebb');
  const r=choose(g,'watch',{...ctx,playerProfile:{hiddenLuck:0}});
  assert.equal(r.ending,'pact');
  assert.equal(r.flavorZh,seedRewardCatalog.get('rew_ttl_t1_half_watch').flavorZh);
  assert.equal(g.binder.journal.at(-1).journalZh,r.text);
});

test('versionless saved v1 tuples without a journal can still be restored and completed',()=>{
  const q=story({id:'old_trip',title:'一趟旧差事',tier:'emergent_local',
    cast:[actor('porter','田杏','脚夫','习惯用左肩挑担。','nearby','talk')],
    scenes:[questScene('road','nearby',ledger)],
    beats:[['talk','dialogue','road','porter','你的东西到了。',[['take','收下。','home']]]],
    endings:[['home','我把行李带回了家。','rew_lif_t0_stone_hearth_sourdough','kingdom_morningstar',1]]});
  assert.equal(validateBlueprint(q).voiceVersion,undefined);
  const f=fixture(),g=fixture();
  assert.ok(f.binder.activate(q,'old_trip_0',ctx).ok);
  const old=f.binder.serialize();
  delete old.journal;
  g.quests.restore(f.quests.serialize());
  g.binder.restore(old,ctx);
  assert.equal(g.binder.open(ctx).spokenLineZh,'你的东西到了。');
  assert.equal(choose(g,'take').ending,'home');
  assert.equal(g.rewards.serialize().receipts.length,1);
});

test('all three v3 authoring examples are executable packs and the first has a costly failure',async()=>{
  const doc=readFileSync(new URL('../docs/SEED_QUEST_AUTHORING_SKILL.md',import.meta.url),'utf8');
  const path=new URL('../src/domain/quests/seed/StoryBuilder.js',import.meta.url);
  const examples=doc.split('```js\n').slice(1);
  assert.equal(examples.length,3);
  const packs=[];
  for(const part of examples) {
    const source=part.split('```')[0].replace('../../domain/quests/seed/StoryBuilder.js',path.href);
    const mod=await import('data:text/javascript;charset=utf-8,'+encodeURIComponent(source));
    packs.push(mod.default);
  }
  const [example,first,last,timed]=registerQuestPacks(packs);
  assert.equal(example.voiceVersion,3);
  assert.equal(first.seriesSpec.seriesId,last.seriesSpec.seriesId);
  assert.ok(timed.timeLimitSpec.expiredAftermath.journalZh);
  const f=fixture();
  assert.ok(f.binder.activate(example,'sample_0',ctx).ok);
  assert.equal(choose(f,'bluff').ending,'barred');
  assert.ok(f.binder.aftermath.standings.kingdom_morningstar<0);
});

test('every composed incident can be played through either resolution with a distinct response',()=>{
  for(const signal of localSignals) for(let sequence=0;sequence<incidentCount(signal);sequence++) {
    const context={...ctx,worldState:{[signal]:10}};
    const q=composeLocalQuest({worldSeed:'play',sequence,context});
    const replies=new Set();
    for(const option of ['first','second']) {
      const f=fixture();
      assert.ok(f.binder.activate(q,q.id,context).ok);
      for(const c of ['walk','ask']) choose(f,c,context);
      const result=choose(f,option,context);
      replies.add(result.reactionZh);
      assert.equal(result.ending,option==='first'?'public':'private');
      assert.ok(result.flavorZh && result.journalZh);
      assert.equal(f.binder.journal.length,4);
      assert.equal(f.entities.size,0);
      assert.equal(f.rewards.serialize().receipts.length,1);
    }
    assert.equal(replies.size,2);
  }
});
