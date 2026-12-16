import test from 'node:test';
import assert from 'node:assert/strict';
import { Scene } from 'three';
import { registerQuestPacks } from '../src/content/quest_packs/index.js';
import artisan from '../src/content/quest_packs/seed_artisan_guilds_pack10.js';
import court from '../src/content/quest_packs/seed_dawncrest_court_pack03.js';
import well from '../src/content/quest_packs/seed_deepwell_surface_pack08.js';
import port from '../src/content/quest_packs/seed_freeport_harbor_pack02.js';
import frost from '../src/content/quest_packs/seed_frostgate_watch_pack06.js';
import grove from '../src/content/quest_packs/seed_whitebirch_grove_pack04.js';
import examples from '../src/content/quest_packs/seed_v3_exemplars_pack12.js';
import { createPassportId,createWorldId } from '../src/core/IdentityIds.js';
import { QuestService } from '../src/domain/quests/QuestService.js';
import { RareEncounterEngine } from '../src/domain/encounters/RareEncounterEngine.js';
import { WorldRarityBudgetManager } from '../src/domain/encounters/WorldRarityBudgetManager.js';
import { RewardGrantService,ensurePassportRewardSlices } from '../src/domain/rewards/index.js';
import { seedRewardCatalog } from '../src/domain/quests/seed/SeedRewards.js';
import { actor,ledger,scene,story as buildQuest } from '../src/domain/quests/seed/StoryBuilder.js';
import { InteractiveNpcDialogueDirector } from '../src/systems/InteractiveNpcDialogueDirector.js';
import { PackWorldHydrator } from '../src/world/PackWorldHydrator.js';
import { tickSeedQuests } from '../src/app/SeedQuestRuntimeAdapter.js';
import { captureServices,restoreServices } from '../src/app/SessionServices.js';
import { renderSeedJournal } from '../src/ui/hud/SeedQuestJournalView.js';

// Test-only editorial manifest. No blueprint, ending, reward, trigger, series
// predicate or rarity budget is rewritten. An alternate outcome can end early.
const route = [
  ['north_cut','camp','back stay',20,'snow'],
  ['fg_empty_saddle_returns','wild_return','rush ask_plan ridge',20,'snow'],
  ['fg_pick_bootprints_in_snow','bell_rope','ridge_look bell_line',21,'snow'],
  ['fg_third_beacon_blue','stone_cache','walk_ridge ask_meaning cache_food',22,'snow'],
  ['dc_gargoyle_faces_in','stone_vigil','check_wind plan_cover warn_watch',23,'clear'],
  ['dc_missing_pendulum_bite','beetle_tuner','crate settle_early hire_bug',34,'clear'],
  ['wb_bridge_wont_uncurl','end_graft','dig_mud direct_plan graft_shoot',35,'clear'],
  ['fp_corked_tide_chart','keep_reef','ear lower sink_back',36,'clear'],
  ['dw_wind_blows_upward','seal_grate','fetch_edgar back_to_winch lock_and_log',41,'clear'],
  ['grey_reef_manifest','tail','open how free',42,'fog'],
  ['reef_white_wake','save','aid last save',66,'clear'],
  ['ag_potion_turned_square','tavern_jelly','tap_cup weigh_plan to_tavern',67,'clear'],
];
const books = registerQuestPacks([frost,court,grove,port,well,examples,artisan]);
const blueprints = books.filter(q => route.some(([key]) => key === q.id) || q.id === 'reef_warrant');
const byId = id => blueprints.find(q => q.id === id);
const term = (questId,endingId) => [{questId,endingId}];
const exits = [];
const nodes = route.flatMap(([id,ending],i) => {
  if (i === 10) return [];
  const q = byId(id);
  if (q.seriesSpec) exits.push(term('reef_warrant','hide'),term('reef_warrant','obey'),
    term('reef_warrant','declined'),term('reef_white_wake','seal'));
  else if (i < route.length-1) {
    for (const s of q.stages) if (s.kind === 'ending' && s.id !== ending) exits.push(term(id,s.id));
  }
  return [{id:'node_'+id,...(q.seriesSpec ? {seriesId:q.seriesSpec.seriesId} : {questId:id}),
    ...(i ? {requiresAny:[term(...route[i-1])]} : {}),...(i === 4 ? {delayHours:1} : {})}];
});
const story = {id:'winter_road',version:1,titleZh:'从北隘到港口',
  arcs:['山口的消息','南下的路','抵港以后'].map((titleZh,i) =>
    ({id:'part_'+i,titleZh,nodes:nodes.slice(4*i,4*i+4)})),
  finishes:[{id:'closed',requiresAny:exits},{id:'late',requiresAny:[term('north_cut','expired')]},
    {id:'home',requiresAny:byId(route.at(-1)[0]).stages.filter(s=>s.kind==='ending')
      .map(s=>term(route.at(-1)[0],s.id))}]};
const enter = '雪橇的辙印一直通到门下，雪还没把它们填平。';
const resolve = '守军抬起门闩，冷风从脚边钻了进来。';
const sceneReadings = ['enter','resolve'].map((when,i)=>({questId:'north_cut',stageId:'count',when,textZh:[enter,resolve][i]}));
const json = value => JSON.parse(JSON.stringify(value));

function session(t,options={},worldSeed='road118') {
  const worldId=createWorldId({deterministicSeed:worldSeed});
  const passportId=createPassportId({deterministicSeed:'traveller'});
  const passport=ensurePassportRewardSlices({passportId,identity:{name:'艾达'},version:1},passportId);
  const hero={position:{x:0,y:6,z:0},abilities:{STR:8},skills:{might:0}};
  const hud={banners:[],showRegionBanner(title,text){this.banners.push(text);},
    bindQuestJournal(api){this.source=api;return ()=>{this.source=null;};},
    openCinematicDialogue(view){this.view=view;},getHudMode(){return this.view?'dialogue':'exploration';}};
  const clock={hour:20,weather:'snow',region:'capital_ironthorn_frostgate'};
  const hydrator=new PackWorldHydrator();
  const game={
    seedQuestContent:{blueprints,storylines:[story],sceneReadings,...options},
    seedQuestRarityConfig:{triggerMultiplier:100},hud,_exitDialogue:()=>{hud.view=null;},
    renderer3d:{scene:new Scene()},inventory:[{id:'rations',qty:2}],
    _resolveActiveOwnerPassportId:()=>passportId,_getActivePassportRecord:()=>passport,
    worldClock:{getCalendarDate:()=>({day:Math.floor(clock.hour/24)})},
    _resolveAuthoritativeHourOfDay:()=>clock.hour%24,_getActiveV18WeatherId:()=>clock.weather,
    getActiveRealmPolicy:()=>({realmScope:clock.region==='wilderness'?'private_outer_world':'shared_hub_public'}),
    worldDirector:{packWorldHydrator:hydrator,isWalkable:()=>true,getWalkableY:()=>6,
      macroGraph:{get fixedCoreHubs(){return [{hubId:clock.region,worldOrigin:{x:0,y:6,z:0}}];},
        classifyTopologyLayerAt:()=>clock.region==='wilderness'?'L2_procedural':'L0_fixed_core',
        sampleMacro:()=>({macroZone:'rolling_hills',height:6})}},
    npcDialogueDirector:new InteractiveNpcDialogueDirector(),worldPorts:{visible:()=>true},
  };
  function services() {
    game.questService=new QuestService();
    game.worldRarityBudgetManager=new WorldRarityBudgetManager({worldId,worldSeed});
    game.rareEncounterEngine=new RareEncounterEngine({budgetManager:game.worldRarityBudgetManager});
    game.rareEncounterEngine.registerPassportFortune(passportId,{baseLuck:.7});
    game.rewardGrantService=new RewardGrantService({defaultWorldId:worldId,defaultWorldSeed:worldSeed,
      rewardCatalog:seedRewardCatalog});
  }
  services();
  const tick=()=>tickSeedQuests(game,1,hero,false);
  const journal=()=>hud.source.listJournalByCategory();
  const html=()=>renderSeedJournal(journal(),String);
  const save=()=>json(captureServices(game));
  function load(snapshot=save()) {
    services();
    restoreServices(game,json(snapshot));
    assert.deepEqual(save().seedQuests,snapshot.seedQuests);
    tick();
  }
  function visit(id,hour,weather) {
    Object.assign(clock,{hour,weather,region:byId(id).triggerSpec.regions[0]});
    tick();
  }
  function choose(key) {
    const live=game.seedQuestRuntime, binder=live.binder;
    const stage=binder.active.q.dialogues.find(d=>d.id===binder.active.stage);
    if (!hud.view) {
      hero.position={...binder.entities[0].position};
      assert.ok(live.interact(hero),stage.id);
    }
    const index=stage.choices.findIndex(c=>c.id===key);
    assert.ok(index>=0,key+' @ '+stage.id);
    hud.view.choices[index].onSelect();
  }
  function play(i,choices=route[i][2],ending=route[i][1]) {
    const [id,,,hour,weather]=route[i];
    visit(id,hour,weather);
    if (journal().leads.some(row=>row.questId===id)) assert.ok(hud.source.actions.promoteLeadToActive(id).ok);
    const binder=game.seedQuestRuntime.binder;
    assert.equal(binder.active?.q.id,id);
    for (const key of choices.split(' ')) choose(key);
    assert.equal(binder.aftermath.outcomes[id]?.endingId,ending,id);
    if (hud.view) hud.view.choices[0].onSelect();
    assert.equal(binder.active,null);
  }
  t.after(async()=>{game.seedQuestRuntime?.dispose();await hydrator.dispose();});
  return {game,hud,clock,hero,passport,save,load,tick,journal,html,visit,choose,play};
}

test('twelve shipped quests in one world through discovery, F, J, service snapshots and two cold restores',async t=>{
  const f=session(t),{game}=f;
  f.tick();
  const first=game.seedQuestRuntime.binder.entities[0];
  await first.ready;
  assert.ok(game.renderer3d.scene.children.some(g=>g.children.some(o=>o.userData.vertexCount>0)));
  assert.equal(game.seedQuestRuntime.inspectObject('reef_white_wake'),null);
  assert.match(f.html(),/从北隘到港口/);
  assert.doesNotMatch(f.html(),/南下的路|抵港以后|查扣白隼号|往事.*第二张拘票/);
  for (let i=0;i<route.length;i++) {
    f.play(i);
    assert.equal(f.save().seedQuests.rewards.receipts.length,i+1);
    if (i===3 || i===9) {
      const before=f.save();
      f.load(before);
      assert.deepEqual(f.save().seedQuests.rewards.receipts,before.seedQuests.rewards.receipts);
      assert.deepEqual(f.journal().storylines[0].arcs.map(a=>a.titleZh),
        i===3?['山口的消息']:['山口的消息','南下的路','抵港以后']);
    }
    if(i===9) {
      f.visit('reef_white_wake',65.99,'clear');
      assert.equal(f.journal().leads.length,0);
      assert.equal(game.seedQuestRuntime.inspectObject('reef_white_wake'),null);
    }
  }
  const final=f.save(), {director,rewards}=final.seedQuests;
  assert.equal(game.questService.listQuests('COMPLETED').length,12);
  assert.equal(Object.keys(director.binder.aftermath.outcomes).length,12);
  assert.equal(new Set(rewards.receipts.map(r=>r.claimKey)).size,12);
  assert.ok(f.passport.possessions.titleIds.includes('rew_ttl_t3_hundred_feast_chef'));
  assert.equal(f.journal().storylines[0].arcs.flatMap(arc=>arc.rows).length,12);
  assert.match(f.html(),/已完结/);
  assert.doesNotMatch(JSON.stringify(f.journal().storylines),/reef_warrant|第二张拘票|endingId|hour|trigger|finishId|coords/);
  f.load(final);
  f.load(final);
  assert.equal(game.questService.turnInAndClaimReward({questId:'ag_potion_turned_square_0',actorId:f.passport.passportId}).ok,false);
  assert.deepEqual(f.save().seedQuests.rewards.receipts,rewards.receipts);
  assert.equal(f.passport.possessions.titleIds.filter(id=>id==='rew_ttl_t3_hundred_feast_chef').length,1);
});

test('an alternate ending closes the route, a real branch offer can be permanently declined',t=>{
  const f=session(t);
  f.play(0,'goods','cold');
  assert.equal(f.journal().storylines[0].state,'finished');
  f.load();
  assert.equal(f.game.seedQuestRuntime.binder.active,null);
  assert.equal(f.save().seedQuests.rewards.receipts.length,1);

  const g=session(t);
  for(let i=0;i<9;i++) g.play(i);
  g.play(9,'open raid','raid');
  g.visit('reef_warrant',66,'clear');
  assert.equal(g.journal().offered[0].questId,'reef_warrant');
  g.game.multiplayerRuntime={session:{roomId:'in_room'}};
  assert.equal(g.hud.source.actions.declineQuest('reef_warrant'),false);
  assert.equal(g.journal().offered.length,1);
  g.game.multiplayerRuntime=null;
  assert.ok(g.hud.source.actions.declineQuest('reef_warrant'));
  const before=g.save();
  assert.deepEqual(before.seedQuests.director.binder.declines,
    [['reef_warrant',{instance:'reef_warrant_0',hour:66}]]);
  g.load();
  g.visit('ag_potion_turned_square',67,'clear');
  assert.equal(g.game.seedQuestRuntime.binder.active,null);
  assert.equal(g.journal().storylines[0].state,'finished');
  assert.doesNotMatch(g.html(),/麦田里的沉船|烧瓶里的药水/);
  assert.equal(g.save().seedQuests.rewards.receipts.length,10);
});

test('dawn while away closes the first quest exactly once and never resolves an unplayed scene',t=>{
  const f=session(t);
  f.tick();
  const active=f.save();
  f.clock.hour=34;
  f.load(active);
  const after=f.save();
  assert.equal(after.seedQuests.director.binder.aftermath.outcomes.north_cut.hour,29);
  assert.equal(after.seedQuests.director.binder.aftermath.outcomes.north_cut.endingId,'expired');
  assert.equal(f.journal().storylines[0].state,'finished');
  assert.equal(f.game.questService.listQuests('EXPIRED').length,1);
  f.load(after);
  assert.deepEqual(f.save().seedQuests.director.binder.aftermath,after.seedQuests.director.binder.aftermath);
  assert.ok(!f.hud.banners.some(text=>text.includes(resolve)));
  assert.equal(f.save().seedQuests.rewards.receipts.length,0);
});

test('visibility, F re-read, committed choices and stale callbacks use the current stage instance only',t=>{
  const f=session(t),{game,hud}=f;
  let visible=false;
  game.worldPorts.visible=()=>visible;
  f.tick();
  assert.ok(!hud.banners.some(text=>text.includes(enter)));
  visible=true;
  f.tick();f.tick();
  assert.equal(hud.banners.filter(text=>text.includes(enter)).length,1);
  const live=game.seedQuestRuntime;
  f.hero.position={...live.binder.entities[0].position};
  assert.ok(live.interact(f.hero));
  assert.match(hud.view.aside,new RegExp(enter));
  const stale=hud.view.choices[0];
  hud.view.choices.at(-1).onSelect();
  assert.ok(!hud.banners.some(text=>text.includes(resolve)));
  assert.ok(live.interact(f.hero));
  stale.onSelect();
  assert.equal(live.binder.active.stage,'count');
  f.choose('back');
  assert.equal(live.binder.active.stage,'shelter');
  assert.equal(hud.banners.filter(text=>text.includes(resolve)).length,1);
  assert.ok(live.binder.journal.at(-1).journalZh.includes(resolve));
  assert.ok(!hud.view.aside?.includes(enter));
  assert.equal(f.save().seedQuests.rewards.receipts.length,0);
});

test('legacy service bags never enroll a new storyline or independently roll its descendants',t=>{
  const f=session(t);
  restoreServices(f.game,{});
  f.tick();
  assert.equal(f.game.seedQuestRuntime.binder.active,null);
  assert.equal(f.journal().storylines,undefined);
  const old=f.save();
  delete old.seedQuests.director.storylines;
  f.load(old);
  f.visit(route[4][0],23,'clear');
  assert.equal(f.game.seedQuestRuntime.binder.active,null);
  assert.equal(f.journal().storylines,undefined);
  assert.deepEqual(f.save().seedQuests.director.history,{});
});

test('missing receipts and changed plans fail before passport mutation and leave the original pending save', t=>{
  const f=session(t);
  f.play(0);
  const save=f.save();
  for (const damage of [
    s=>delete s.director.binder.aftermath.outcomes.north_cut,
    s=>{s.director.storylines.lines[0].digest='changed';},
    s=>{s.rewards.receipts=[];},
    s=>{s.director.binder.aftermath.outcomes.north_cut.endingId='cold';},
  ]) {
    const broken=json(save);
    damage(broken.seedQuests);
    broken.seedQuests.slices.possessions.titleIds=['invalid'];
    restoreServices(f.game,broken);
    assert.throws(f.tick,/storyline/);
    assert.equal(f.game.seedQuestRuntime,null);
    assert.deepEqual(f.game.pendingSeedQuests,broken.seedQuests);
    assert.ok(!f.passport.possessions.titleIds.includes('invalid'));
  }
  f.load(save);
  assert.equal(f.game.seedQuestRuntime.binder.active.q.id,'fg_empty_saddle_returns');
});

test('world fallback would duplicate a unique signet, so skip the whole graph before the first offer',t=>{
  const f=session(t,{},'road');
  f.tick();
  const {binder}=f.game.seedQuestRuntime;
  const {included,skipped}=binder.storylines.allocation;
  assert.deepEqual(included,[]);
  assert.equal(skipped[0].reason,'unique_reward_conflict');
  assert.equal(skipped[0].rewardId,'rew_rel_t3_ember_surface_signet');
  assert.equal(skipped[0].scope,'world');
  assert.equal(skipped[0].first.questId,'fg_empty_saddle_returns');
  assert.equal(skipped[0].second.questId,'fg_third_beacon_blue');
  assert.equal(binder.active,null);
  f.visit('fg_pick_bootprints_in_snow',21,'snow');
  assert.equal(binder.active,null);
  assert.equal(f.journal().storylines,undefined);
  assert.equal(f.save().seedQuests.rewards.receipts.length,0);
});

function shortQuest(id,options={},endings=['done']) {
  return buildQuest({id,title:'渡口的信',tier:'emergent_local',...options,
    cast:[actor('pilot','艾琳','领航员','细心','nearby','ask')],scenes:[scene('pier','nearby',ledger)],
    beats:[['ask','dialogue','pier','pilot','你准备走哪条路？',endings.map(key=>[key,'从河边过去。',key])]],
    endings:endings.map(key=>[key,'她在信封上盖了章。','rew_rel_t1_ferryman_oilskin_boots','kingdom_greyharbor_south',1])});
}
const step = (questId,parents=[],delayHours=0) => ({id:questId,questId,delayHours,
  ...(parents.length ? {requiresAny:[parents.map(id=>term(id,'done')[0])]} : {})});
function example(blueprints,nodes,finishes) {
  return {blueprints,sceneReadings:[],storylines:[{id:'ferry',titleZh:'给渡口送信',version:1,
    arcs:[{id:'letter',titleZh:'岸上的约定',nodes}],finishes}]};
}

test('a deferred invitation reopens the same instance, two offers join only after the latest receipt',t=>{
  const invite={mode:'board_notice',reofferHours:2};
  const books=['start','left','right','join'].map(id=>shortQuest(id,{discoverySpec:invite}));
  const f=session(t,example(books,[step('start'),step('left',['start']),step('right',['start']),
    step('join',['left','right'],2)],[{id:'end',requiresAny:[term('join','done')]}]));
  f.tick();
  const first=f.journal().offered[0];
  assert.ok(f.hud.source.actions.declineQuest(first.questId));
  f.clock.hour=21.999;
  f.load();
  assert.deepEqual(f.journal().offered,[]);
  f.clock.hour=22;
  f.tick();
  assert.equal(f.journal().offered[0].instance,first.instance);
  function complete(id) {
    assert.ok(f.hud.source.actions.acceptQuest(id).ok);
    f.choose('done');
  }
  complete('start');
  f.tick();
  assert.deepEqual(new Set(f.journal().offered.map(row=>row.questId)),new Set(['left','right']));
  complete('right');
  f.clock.hour=24;
  complete('left');
  f.clock.hour=25.99;
  f.load();
  assert.equal(f.journal().offered.length,0);
  assert.equal(f.game.seedQuestRuntime.offerQuest('join'),null);
  f.clock.hour=26;
  f.tick();
  complete('join');
  assert.equal(f.journal().storylines[0].state,'finished');
  assert.equal(f.save().seedQuests.rewards.receipts.length,4);
  assert.equal(f.save().seedQuests.director.history.start.count,1);
});

test('an intermediate ending that can also close a series cannot reveal a parallel false exit',t=>{
  const chapter=(id,chapterIndex,spec,endings)=>shortQuest(id,{seriesSpec:{seriesId:'voyage',
    seriesTitleZh:'沿河的渡口',chapterIndex,totalChapters:3,...spec}},endings);
  const books=[chapter('route',1,{},['north','south']),chapter('cross',2,{prereqQuestIds:['route']}),
    chapter('upriver',3,{prereqQuestIds:['cross'],prereqEndings:term('route','north'),minDelayHours:2}),
    shortQuest('return_trip')];
  const content=example(books,[{id:'voyage',seriesId:'voyage'},step('return_trip',['cross'])],
    [{id:'end',requiresAny:[term('upriver','done'),term('return_trip','done')]}]);
  for (const direction of ['north','south']) {
    const f=session(t,content);
    f.tick();
    f.choose(direction);
    f.tick();
    f.choose('done');
    f.load();
    if (direction==='north') {
      assert.equal(f.game.seedQuestRuntime.binder.active,null);
      f.clock.hour=22;
      f.tick();
    }
    assert.equal(f.game.seedQuestRuntime.binder.active.q.id,direction==='north'?'upriver':'return_trip');
    f.choose('done');
    assert.equal(f.journal().storylines[0].state,'finished');
    assert.equal(f.save().seedQuests.rewards.receipts.length,3);
  }
});

test('a pre-manifest save keeps an existing series sequel without adopting unrelated quests',t=>{
  const f=session(t,{blueprints:blueprints.filter(q=>q.seriesSpec),storylines:[],sceneReadings:[]});
  f.game.seedQuestRarityConfig.allocationMultiplier=100;
  f.play(9);
  const legacy=f.save();
  assert.equal(legacy.seedQuests.director.storylines,undefined);
  f.game.seedQuestContent={blueprints,storylines:[story],sceneReadings};
  f.load(legacy);
  f.play(10);
  assert.equal(f.journal().storylines,undefined);
  f.visit('ag_potion_turned_square',67,'clear');
  assert.equal(f.game.seedQuestRuntime.binder.active,null);
  assert.equal(f.save().seedQuests.rewards.receipts.length,2);
});

test('a missed root or an independently occupied group reserves the entire line without a child lottery',t=>{
  const nodes=[step('invitation'),step('arrival',['invitation'])];
  const ends=[{id:'end',requiresAny:[term('arrival','done')]}];
  const child=shortQuest('arrival',{exclusiveGroup:'last_boat'});
  const absent=session(t,example([shortQuest('invitation',{probability:0}),child],nodes,ends));
  absent.tick();
  const a=absent.game.seedQuestRuntime.binder;
  assert.equal(a.active,null);
  assert.equal(a.storylines.allocation.skipped[0].reason,'not_selected');
  assert.deepEqual(a.storylines.allocation.reserved,['arrival','invitation']);
  assert.equal(absent.journal().storylines,undefined);

  const independent=shortQuest('independent',{exclusiveGroup:'last_boat'});
  const conflict=session(t,example([child,shortQuest('invitation'),independent],nodes,ends));
  conflict.tick();
  const b=conflict.game.seedQuestRuntime.binder;
  assert.equal(b.active.q.id,independent.id);
  assert.equal(b.storylines.allocation.skipped[0].reason,'exclusive_group');
  assert.deepEqual(b.storylines.allocation.included,[]);
  assert.equal(conflict.journal().storylines,undefined);
});

test('a non-dialogue encounter can show an environmental reading without an extra speaker or outcome',t=>{
  const hunt=books.find(q=>q.id==='splitjaw_contract');
  const textZh='树根下的松针翻了面，湿泥上留着半道爪印。';
  const f=session(t,{blueprints:[hunt],storylines:[],sceneReadings:[
    {questId:hunt.id,stageId:'ravine',when:'enter',textZh},
  ]});
  f.game.seedQuestRarityConfig.allocationMultiplier=100;
  f.game.seedQuestWorldSignals={monsterPopulation:2};
  f.clock.region='wilderness';
  f.tick();
  assert.ok(f.hud.source.actions.acceptQuest(hunt.id).ok);
  f.game.worldPorts.visible=()=>false;
  f.choose('hunt');
  const {binder}=f.game.seedQuestRuntime;
  assert.equal(binder.active.stage,'ravine');
  assert.equal(binder.entities[0].spec.kind,'encounter');
  assert.equal(binder.npcId,null);
  assert.ok(!f.hud.banners.some(b=>b.includes(textZh)));
  f.hero.position={...binder.entities[0].position};
  f.game.worldPorts.visible=()=>true;
  f.tick();f.tick();
  assert.equal(f.hud.banners.filter(b=>b.includes(textZh)).length,1);
  assert.ok(!f.hud.banners.some(b=>b.includes('[object Object]')));
  assert.equal(binder.active.stage,'ravine');
  assert.equal(f.save().seedQuests.rewards.receipts.length,0);
});

test('room checkpoint keeps separate personal story lines on each side while syncing ordinary quests',async t=>{
  const {roomQuests,applyRoomQuests,personalCommand}=await import('../src/network/routes/RoomQuests.js');
  const server=session(t), guest=session(t);
  server.play(0);
  guest.play(0,'goods','cold');
  const a=server.game.questService,b=guest.game.questService;
  const before=guest.save();
  const publicDef={id:'quay',title:'渡船',stages:[{id:'arrival',objectives:[]}]};
  assert.ok(a.acceptQuest({actorId:'friend',questDef:publicDef}).ok);
  const shared=roomQuests(a);
  assert.equal(JSON.stringify(shared).includes('north_cut'),false);
  assert.equal(shared.quests.quay.title,publicDef.title);
  assert.ok(personalCommand(a,{eventType:'seed/choice'}));
  assert.ok(personalCommand(a,{questId:'north_cut_0'}));
  applyRoomQuests(b,shared);
  applyRoomQuests(b,shared);
  assert.deepEqual(b.getQuestState('quay'),a.getQuestState('quay'));
  assert.deepEqual(guest.save().seedQuests,before.seedQuests);
  assert.deepEqual(guest.save().questService.journal,before.questService.journal);
  assert.deepEqual(guest.save().questService.rewardGrantLedger,before.questService.rewardGrantLedger);
  assert.deepEqual(guest.save().questService.worldFlags,before.questService.worldFlags);
  guest.load();
  assert.equal(guest.journal().storylines[0].state,'finished');
});

test('host bootstrap and incremental quest packets preserve a visiting player’s offline ending',async t=>{
  const {HostAuthoritativeSession}=await import('../src/network/HostAuthoritativeSession.js');
  const local=session(t),visitor=session(t),routes=new Map();
  local.play(0);
  visitor.play(0,'goods','cold');
  const before=visitor.save();
  const packets=[];
  function room(id,f) {
    const transport={impairment:{},state:'HANDSHAKING',
      onMessage(fn){routes.set(id,fn);return ()=>routes.delete(id);},
      onTransportReconnected(){},notifySessionPhase(s){this.state=s;},getMetrics(){return {};},
      send(packet,{targetPeerId}={}) {
        if (id==='home') packets.push(structuredClone(packet));
        for (const [peer,fn] of routes) if (peer!==id && (!targetPeerId || targetPeerId==='*' || targetPeerId===peer))
          queueMicrotask(()=>fn(structuredClone({...packet,fromPeerId:id})));
        return 1;
      }};
    const session=new HostAuthoritativeSession({transport,localPeerId:id,localActorId:id+'_actor',
      questService:f.game.questService,externalServicesOwnedByCaller:true});
    f.game.multiplayerRuntime={session};
    t.after(()=>session.dispose());
    return session;
  }
  const host=room('home',local), guest=room('away',visitor);
  await host.joinRoom('inn',{role:'host'});
  await guest.joinRoom('inn',{role:'client',hostPeerId:'home'});
  const quest={id:'ferry_stop',title:'过河',stages:[{id:'pier',objectives:[]}]};
  assert.ok((await host.submitCommand('quest/register',{quest})).ok);
  assert.ok((await host.submitCommand('quest/accept',{questId:quest.id})).ok);
  await new Promise(resolve=>setImmediate(resolve));
  assert.ok(visitor.game.questService.getQuestState(quest.id));
  assert.equal(JSON.stringify(packets).includes('north_cut'),false);
  assert.deepEqual(visitor.save().questService.journal,before.questService.journal);
  assert.deepEqual(visitor.save().seedQuests,before.seedQuests);
  assert.equal((await host.submitCommand('quest/event',{eventType:'seed/choice'})).ok,false);
});
