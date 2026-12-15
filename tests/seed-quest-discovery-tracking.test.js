import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { BoxGeometry, Mesh, Scene } from 'three';
import { validateQuestScript } from '../scripts/engineering/validate-quest-script.mjs';
import pack from '../src/content/quest_packs/seed_v3_exemplars_pack12.js';
import { registerQuestPacks } from '../src/content/quest_packs/index.js';
import { validateBlueprint } from '../src/domain/quests/seed/SeedQuestSchema.js';
import { collectQuestRequests } from '../src/domain/quests/seed/QuestAssets.js';
import { WorldSeedQuestDirector } from '../src/domain/quests/seed/WorldSeedQuestDirector.js';
import { QuestWorldBinder } from '../src/domain/quests/seed/QuestWorldBinder.js';
import { QuestService } from '../src/domain/quests/QuestService.js';
import { WorldRarityBudgetManager } from '../src/domain/encounters/WorldRarityBudgetManager.js';
import { RareEncounterEngine } from '../src/domain/encounters/RareEncounterEngine.js';
import { RewardGrantService,ensurePassportRewardSlices } from '../src/domain/rewards/index.js';
import { seedRewardCatalog } from '../src/domain/quests/seed/SeedRewards.js';
import { createPassportId,createWorldId } from '../src/core/IdentityIds.js';
import { PackWorldHydrator } from '../src/world/PackWorldHydrator.js';
import { spawnQuestEntity } from '../src/app/SeedQuestScene.js';
import { createSeedRuntime } from '../src/app/SeedQuestRuntimeAdapter.js';
import { DiegeticHudController } from '../src/ui/DiegeticHudController.js';
import { renderQuestTracker,renderSeedJournal } from '../src/ui/hud/SeedQuestJournalView.js';

const [hunt,court,chart,warrant,wake,north] = pack.quests;
const manuscript = readFileSync(new URL('../docs/quest_scripts/examples/splitjaw_contract.story.md',import.meta.url),'utf8');
const ctx = {regionId:'wilderness',privateWorld:true,hour:20,weather:'clear',timeOfDay:'night',
  worldState:{},position:{x:741,y:5,z:-352},playerProfile:{hiddenLuck:1}};
const boost = {allocationMultiplier:100,triggerMultiplier:100};
const json = value => JSON.parse(JSON.stringify(value));

function scenario(id,mode,extra={}) {
  const q = structuredClone(court);
  q.id = id;
  q.triggerSpec.regions = q.worldSeedAllocation.regions = ['wilderness'];
  q.triggerSpec.timeOfDay = [];
  q.discoverySpec = {mode,...extra};
  return q;
}

function harness(blueprints=[],options={}) {
  const worldSeed='journal',worldId=createWorldId({deterministicSeed:worldSeed});
  const passportId=createPassportId({deterministicSeed:'reader'});
  const rewards=new RewardGrantService({defaultWorldId:worldId,defaultWorldSeed:worldSeed,rewardCatalog:seedRewardCatalog});
  rewards.registerPassport(ensurePassportRewardSlices({passportId,version:1,identity:{name:'艾琳'}},passportId));
  const quests=new QuestService(),budget=new WorldRarityBudgetManager({worldId,worldSeed});
  const entities=new Set(),notes=[];
  const binder=new QuestWorldBinder({passportId,rewards,quests,budget,sample:()=>5,anchor:()=>({x:742,z:-351}),
    notify:page=>notes.push(page),spawn:e=>{entities.add(e);return ()=>entities.delete(e);},...options});
  const director=new WorldSeedQuestDirector({worldSeed,blueprints,binder,rarityConfig:boost});
  const save=()=>json({quests:quests.serialize(),seed:director.serialize()});
  function reload(context=ctx,snapshot=save()) {
    const next=harness(blueprints,options);
    next.quests.restore(snapshot.quests);
    next.director.restore(snapshot.seed,context);
    return next;
  }
  return {quests,binder,director,entities,notes,save,reload,rewards,passportId,budget};
}

test('the manuscript preserves every playable string and all three outcomes of the v3.1 contract',()=>{
  const result=validateQuestScript(manuscript);
  assert.deepEqual(result.errors,[]);
  assert.deepEqual([result.beats,result.endings,result.stops,result.commas],[3,3,5,8]);
  const expected=[hunt.title,hunt.discoverySpec.sourceSummaryZh,...hunt.cast.map(c=>c.traits),
    ...hunt.dialogues.flatMap(d=>[d.text,...d.choices.map(c=>c.text)]),
    ...hunt.stages.flatMap(s=>[s.objectiveZh,s.journalZh,s.clueFlavorZh,s.reactionZh,s.text])].filter(Boolean);
  for(const line of expected) assert.ok(manuscript.includes(line),line);
  const buttons=[...manuscript.matchAll(/^- 选择：「(.+)」→ (.+)$/gm)];
  const names={witness:'求救信',ravine:'南沟口',rescue:'救人'};
  hunt.dialogues.flatMap(d=>d.choices).forEach((c,i)=>{
    assert.equal(buttons[i][1],c.text);
    for(const to of [c.to,c.failTo].filter(Boolean)) assert.ok(buttons[i][2].includes(names[to]));
  });
});

test('Stage 1 rejects choppy dialogue, missing cards, private rolls and incomplete model briefs',()=>{
  for(const [before,after] of [
    ['现结，','现结\uFF1B'],['赏金按规矩凭狼皮现结，','走。快。别问。别看。'],
    ['## 角色声纹','## 别的内容'],['- 回避禁区','- 其他'],['管事布伦','隐藏幸运'],
    ['- 替代','- 无'],['2.6 × 1.9','0 × 1.9'],['南沟翻倒的牧车','小家伙闹脾气'],
    ['## 结局','## 其他'],['失败时布伦','布伦'],
  ]) {
    const bad=manuscript.replace(before,after);
    assert.notEqual(bad,manuscript);
    assert.equal(validateQuestScript(bad).ok,false,before);
  }
});

test('strict discovery and bespoke references reject ambiguous, unbounded and conflicting declarations',()=>{
  for(const spec of [{mode:'boss'},{mode:'npc_hail',guidanceMode:'coordinates'},
    {mode:'hidden_unique_trigger',guidanceMode:'exact_anchor'},{mode:'ambush_encounter',canDecline:true},
    {mode:'board_notice',canDecline:'no'},{mode:'board_notice',reofferHours:0},
    {mode:'rumor_overhear',sourceSummaryZh:'触发率高达九成'}])
    assert.throws(()=>validateBlueprint({...court,discoverySpec:spec}));
  for(const patch of [{dimensionsMeters:[2,0,2]},{dimensionsMeters:[1,1,999]},{category:'unknown'},
    {placement:'quay'},{fallbackPackId:'bogus'},{dynamicHints:{unknown:'布面随风动'}}]) {
    const q=structuredClone(hunt);
    Object.assign(q.customAssetRequests[0],patch);
    assert.throws(()=>validateBlueprint(q));
  }
  const refs=new Map([...hunt.cast,...hunt.scenes.flatMap(s=>s.props)].map(p=>[p.assetId,p.packId]));
  assert.ok(validateBlueprint(hunt,refs));
  const request=hunt.customAssetRequests[0];
  refs.set(request.fallbackAssetId,'wrong_pack');
  assert.throws(()=>validateBlueprint(hunt,refs),/pack/);
  const second={...structuredClone(hunt),id:'another_hunt'};
  assert.equal(collectQuestRequests([hunt,second])[0].uses.length,2);
  second.customAssetRequests[0].dimensionsMeters[0]=4;
  assert.throws(()=>registerQuestPacks([{...pack,quests:[hunt,second]}]),/Conflicting/);
  assert.equal(collectQuestRequests([hunt],new Map([[request.assetId,request.targetPackId]]))[0].status,'fulfilled');
});

test('exporter enumerates disk packs and emits exact target, fallback and scene ownership',()=>{
  execFileSync(process.execPath,['scripts/engineering/export-quest-asset-requests.mjs']);
  const file=new URL('../docs/voxel_v3/QUEST_CUSTOM_ASSET_REQUESTS.json',import.meta.url);
  const {requests,summary}=JSON.parse(readFileSync(file,'utf8'));
  assert.equal(summary.pending+summary.fulfilled,requests.length);
  for(const q of [hunt,chart]) {
    const spec=q.customAssetRequests[0],row=requests.find(r=>r.assetId===spec.assetId);
    assert.equal(row.fallbackAssetId,spec.fallbackAssetId);
    assert.equal(row.targetPackId,spec.targetPackId);
    assert.ok(['pending','fulfilled'].includes(row.status));
    assert.ok(row.uses.some(u=>u.questId===q.id&&q.scenes.some(s=>s.id===u.sceneId)));
  }
});

test('real pack fallback and automatic promotion on a later mount, including partial delivery and disposal',async()=>{
  const real=new PackWorldHydrator(),scene=new Scene();
  const game={renderer3d:{scene},worldDirector:{packWorldHydrator:real}};
  const request=chart.customAssetRequests[0],spec=chart.scenes[0].props.find(p=>p.customAssetRef);
  const make=()=>({id:'hold',spec,request,position:ctx.position,blocks:[]});
  const asset=new Mesh(new BoxGeometry(1,1,1));
  try {
    for(const delivery of ['absent','partial','complete','catalog']) {
      game.worldDirector.packWorldHydrator=delivery==='catalog'?real:{
        registry:{has:()=>delivery!=='absent'},preloadPacks:([id])=>id===request.targetPackId?Promise.resolve():real.preloadPacks([id]),
        cloneLoadedAsset:(packId,id)=>packId!==request.targetPackId?real.cloneLoadedAsset(packId,id):
          delivery==='complete'&&id===request.assetId?asset.clone():null,
      };
      const entity=make(),dispose=spawnQuestEntity(game,entity);
      await entity.ready;
      const fallback=delivery==='absent'||delivery==='partial';
      assert.equal(scene.children[0].children.length,1);
      assert.equal(entity.resolution.requestedAssetId,request.assetId);
      assert.equal(entity.resolution.usingFallback,fallback);
      assert.equal(entity.resolution.resolvedAssetId,fallback?request.fallbackAssetId:request.assetId);
      dispose();
      assert.equal(scene.children.length,0);
    }
    const late=make(),cancel=spawnQuestEntity(game,late);
    cancel();await late.ready;
    assert.equal(scene.children.length,0);
    validateBlueprint(chart);
  } finally {asset.geometry.dispose();asset.material.dispose();await real.dispose();}
});

test('bespoke scenery survives the tactical handoff and leaves with the encounter',()=>{
  for(const delivered of [false,true]) {
    const f=harness([hunt],{hasAsset:()=>delivered,startCombat:()=>({poll:()=> 'victory',dispose(){}})});
    const at={...ctx,worldState:{monsterPopulation:2}};
    f.director.tick(at);
    f.binder.open(at);
    assert.ok(f.binder.choose('hunt',at).combat);
    const [info]=f.binder.assetDiagnostics();
    assert.equal(info.usingFallback,!delivered);
    assert.equal(info.resolvedAssetId,delivered?'qst_splitjaw_overturned_cart':'c6_mnt_merchant_four_wheel_wagon');
    assert.equal(f.director.tick(at).ending,'kill');
    assert.equal(f.entities.size,0);
  }
});

test('all eight modes distinguish an invitation, a lead and an immediate event',()=>{
  for(const [mode,category] of Object.entries({board_notice:'offered',npc_hail:'offered',courier_followup:'offered',
    rumor_overhear:'leads',object_inspect:'leads',ambush_encounter:'tracked',environmental_event:'tracked',
    hidden_unique_trigger:'tracked'})) {
    const q=scenario('test_'+mode,mode);
    const f=harness([q]);
    f.director.tick(ctx);
    const groups=f.binder.listJournalByCategory();
    assert.equal(groups[category][0].discoveryMode,mode);
    assert.equal(f.quests.listQuests().length,category==='tracked'?1:0);
    assert.equal(f.entities.size,category==='tracked'?2:0);
    if(category==='tracked') {
      assert.equal(f.binder.declineQuest(q.id),false);
      assert.equal(f.binder.getTrackedQuestHud().questId,q.id);
    } else {
      assert.ok(f.binder.deferQuest(q.id));
      assert.equal(f.binder.getTrackedQuestHud(),null);
      const g=f.reload();
      assert.ok(g.binder.listJournalByCategory()[category][0].deferred);
      if(category==='leads') assert.ok(g.binder.promoteLeadToActive(q.id).ok);
      else assert.ok(g.binder.acceptQuest(q.id).ok);
      assert.equal(g.binder.trackedQuestId,q.id);
      assert.equal(g.binder.acceptQuest(q.id).ok,false);
    }
  }
});

test('passive discovery never replaces a conversation, starts a clock or consumes another slot',()=>{
  const board=scenario('posted','board_notice',{reofferHours:6});
  board.timeLimitSpec=north.timeLimitSpec;
  const rumor=scenario('heard','rumor_overhear'),hail=scenario('called','npc_hail');
  const f=harness([board,rumor,hail]);
  f.binder.activate(court,'court_0',ctx);
  f.binder.open(ctx);
  const npc=f.binder.npcId,session=f.binder.dialogue;
  assert.ok(f.director.recordLead(rumor.id,'巡林人说西坡有动静。',ctx).ok);
  f.director.tick(ctx);
  assert.deepEqual(f.binder.listJournalByCategory().offered.map(r=>r.questId).sort(),['called','posted']);
  assert.equal(f.binder.npcId,npc);
  assert.equal(f.binder.dialogue,session);
  assert.equal(f.binder.trackedQuestId,court.id);
  assert.ok(f.binder.declineQuest(board.id));
  assert.ok(f.binder.deferQuest(hail.id));
  assert.equal(f.binder.acceptQuest(board.id).ok,false);
  const g=f.reload();
  assert.equal(g.binder.listJournalByCategory().archive[0].status,'declined');
  assert.equal(g.binder.listJournalByCategory().leads[0].sourceSummaryZh,'巡林人说西坡有动静。');
  g.director.tick({...ctx,hour:25.99});
  assert.equal(g.binder.pending.has(board.id),false);
  g.director.tick({...ctx,hour:26});
  assert.equal(g.binder.pending.has(board.id),true);
  const reopened=g.binder.listJournalByCategory();
  assert.equal(reopened.archive.length,0);
  assert.equal(reopened.offered.find(r=>r.questId===board.id).lastDeclinedHour,20);
  assert.ok(g.director.offerQuest(rumor.id).ok);
  assert.equal(g.binder.listJournalByCategory().offered.length,3);
  assert.ok(g.binder.acceptQuest(board.id,{...ctx,hour:33}).ok);
  assert.equal(g.quests.listQuests('ACTIVE').length,2);
  assert.equal(g.binder.trackedQuestId,court.id);
  assert.equal(g.binder.listJournalByCategory().active[0].remainingHours,12);
  assert.ok(g.binder.trackQuest(board.id));
  assert.equal(g.binder.getTrackedQuestHud().remainingHours,12);
  assert.equal(g.binder.trackedQuestId,board.id);
  assert.ok(g.binder.cycleTrackedQuest());
  assert.equal(g.binder.trackedQuestId,court.id);
  assert.ok(g.binder.untrackQuest());
  const h=g.reload({...ctx,hour:34});
  assert.equal(h.binder.getTrackedQuestHud(),null);
  assert.equal(h.binder.listJournalByCategory().active.length,2);
  assert.equal(h.binder.listJournalByCategory().offered.length,2);
  assert.ok(h.binder.trackQuest(board.id));
  h.director.advanceClock({...ctx,hour:45});
  assert.equal(h.binder.trackedQuestId,court.id);
  assert.equal(h.binder.listJournalByCategory().archive[0].status,'expired');
  assert.equal(h.binder.listJournalByCategory().archive.length,1);
});

test('completion promotes the earliest deadline, then series, then standalone, with no secret coordinates',()=>{
  const f=harness();
  const at={...ctx,hour:21};
  const later=scenario('later','environmental_event');
  later.timeLimitSpec={...north.timeLimitSpec,deadlineWindow:'dawn',durationHours:6};
  const early=scenario('urgent','environmental_event');
  early.timeLimitSpec={...north.timeLimitSpec,deadlineWindow:'dawn',durationHours:2};
  for(const q of [court,hunt,chart,later,early]) assert.ok(f.binder.activate(q,q.id+'_0',at).ok);
  assert.equal(f.binder.trackedQuestId,court.id);
  f.binder.open(at);
  assert.equal(f.binder.choose('test',at).ending,'recuse');
  assert.equal(f.binder.trackedQuestId,early.id);
  assert.equal(f.binder.listJournalByCategory().archive[0].status,'completed');
  const g=f.reload(at);
  g.director.tick(at);
  assert.equal(g.binder.active.q.id,early.id);
  g.director.advanceClock({...at,hour:23});
  assert.equal(g.binder.trackedQuestId,later.id);
  g.director.advanceClock({...at,hour:27});
  assert.equal(g.binder.trackedQuestId,chart.id);
  g.director.tick({...at,hour:27});
  const hud=g.binder.getTrackedQuestHud();
  assert.equal(hud.seriesBadgeZh,'灰礁走私线 1/2');
  assert.equal(hud.guidanceMode,'fuzzy_mystery');
  assert.doesNotMatch(JSON.stringify([hud,...g.notes]),/742|-351|hiddenLuck|probability|reef_tail|第二座码头|prereq|triggerSpec/);
  g.binder.open(at);g.binder.choose('open',at);
  g.binder.open(at);g.binder.choose('raid',at);
  assert.equal(g.binder.trackedQuestId,hunt.id);
  assert.equal(g.binder.trackQuest('not_discovered'),false);
  assert.equal(g.binder.trackQuest(court.id),false);
  g.director.tick(at);
  assert.match(g.binder.getTrackedQuestHud().compassHintZh,/742，-351/);
  g.binder.open(at);g.binder.choose('read',at);
  g.binder.open(at);g.binder.choose('bluff',{...at,skills:{deception:6}});
  assert.equal(g.binder.getTrackedQuestHud(),null);
  assert.equal(g.binder.listJournalByCategory().archive.length,5);
});

test('legacy active and pausedLocal saves migrate without reaccepting or forgetting the clock',()=>{
  const f=harness();
  f.binder.activate(court,'court_0',ctx);
  f.binder.activate(north,'north_0',ctx);
  const save=f.save();
  delete save.quests.journal;
  const data=save.seed.binder;
  data.pausedLocal=data.background[0];
  delete data.background;delete data.discovery;delete data.pending;delete data.declines;
  const g=f.reload(ctx,save);
  assert.equal(g.quests.listQuests('ACTIVE').length,2);
  assert.equal(g.binder.trackedQuestId,court.id);
  const npc=g.binder.npcId;
  g.director.advanceClock({...ctx,hour:29});
  assert.equal(g.binder.npcId,npc);
  assert.equal(g.binder.listJournalByCategory().archive[0].journalZh,north.timeLimitSpec.expiredAftermath.journalZh);
});

test('live previews deliver a board, hail, courier and rumor before direct investigation',()=>{
  for(const [q,mode] of [[hunt,'board_notice'],[court,'npc_hail'],[warrant,'courier_followup'],[wake,'rumor_overhear']]) {
    const f=harness();
    const at={...ctx,previewDiscovery:true};
    f.binder.discover(q,q.id+'_0',at);
    const groups=f.binder.listJournalByCategory();
    assert.equal((groups.offered[0]??groups.leads[0]).discoveryMode,mode);
    assert.equal(f.binder.active,null);
    assert.equal(f.entities.size,0);
    assert.equal(f.binder.trackQuest(q.id),false);
  }
});

test('live adapter and journal projection accept a contract from J, update its pin and restore across reload',async()=>{
  const f=harness();
  const hero={position:ctx.position,abilities:{}},scene=new Scene(),hydrator=new PackWorldHydrator();
  let source,tracker;
  const game={
    renderer3d:{scene},worldDirector:{packWorldHydrator:hydrator,getWalkableY:()=>5,isWalkable:()=>true,
      macroGraph:{classifyTopologyLayerAt:()=>'L2_procedural',sampleMacro:()=>({macroZone:'forest'})}},
    _getActiveV18WeatherId:()=>'clear',dayCount:0,_resolveAuthoritativeHourOfDay:()=>20,
    _resolveActiveOwnerPassportId:()=>f.passportId,getActiveRealmPolicy:()=>({realmScope:'private_outer_world'}),
    seedQuestWorldSignals:{monsterPopulation:2},questService:f.quests,rewardGrantService:f.rewards,
    worldRarityBudgetManager:f.budget,rareEncounterEngine:new RareEncounterEngine({budgetManager:f.budget}),
    hud:{bindQuestJournal:api=>{source=api;return ()=>{source=null;tracker=null;};},
      updateQuestTracker:row=>{tracker=row;},showRegionBanner(){}},
  };
  const start=()=>createSeedRuntime(game,f.passportId,{blueprints:[hunt]});
  let live=start();
  try {
    live.update(hero);
    assert.equal(tracker,null);
    assert.equal(scene.children.length,0);
    const html=()=>renderSeedJournal(source.listJournalByCategory(),String);
    assert.match(html(),/待接委托/);
    assert.doesNotMatch(html(),/弟弟|救人|南沟口|hiddenLuck/);
    assert.ok(source.actions.deferQuest(hunt.id));
    assert.match(html(),/已暂缓/);
    assert.ok(source.actions.acceptQuest(hunt.id).ok);
    assert.match(html(),/正在追踪/);
    assert.match(renderQuestTracker(tracker,String),/查验裂颚狼的悬赏/);
    assert.equal(live.getTrackedQuestHud().discoveryMode,'board_notice');
    assert.equal(scene.children.length,2);
    const save=json(live.serialize()),snapshot=json(game.questService.serialize());
    const stale=source.actions;
    live.dispose();
    assert.equal(stale.trackQuest(hunt.id),false);
    game.questService=new QuestService();
    game.questService.restore(snapshot);
    live=start();live.restore(save,hero);
    assert.equal(tracker.questId,hunt.id);
    assert.equal(live.listJournalByCategory().tracked[0].sourceSummaryZh,hunt.discoverySpec.sourceSummaryZh);
    source.actions.untrackQuest();
    assert.equal(tracker,null);
    assert.match(html(),/进行中/);
  } finally {live.dispose();await hydrator.dispose();}
});

test('inspection requires a real source in exploration and cannot reveal unavailable quests',()=>{
  const q=scenario('tracks','object_inspect',{onInspect:'active'});
  const f=harness([q]);
  const at={...ctx,previewDiscovery:true};
  assert.equal(f.director.tick(at),null);
  assert.equal(f.director.inspectObject('secret',at),null);
  assert.equal(f.director.inspectObject(q.id,{...at,regionId:'deepwell'}),null);
  assert.equal(f.binder.getTrackedQuestHud(),null);
  assert.ok(f.director.inspectObject(q.id,at).ok);
  assert.equal(f.binder.trackedQuestId,q.id);
  assert.equal(f.director.inspectObject(q.id,at),null);
});

test('the real codex renders the new journal and clears the compass on detach',()=>{
  const f=harness(),hud=Object.create(DiegeticHudController.prototype);
  hud.els={seedTracker:{hidden:true}};
  hud.state={codexOpen:true,codexTab:'quests'};
  const detach=hud.bindQuestJournal({listJournalByCategory:()=>f.binder.listJournalByCategory()});
  f.binder.discover(hunt,'splitjaw_0',{...ctx,previewDiscovery:true});
  const pending=hud._buildQuestsTabHtml({});
  assert.match(pending,/待接委托/);
  assert.match(pending,/data-seed-action="acceptQuest"/);
  assert.doesNotMatch(pending,/牧人其实还活着/);
  f.binder.acceptQuest(hunt.id);
  hud.updateQuestTracker(f.binder.getTrackedQuestHud());
  assert.match(hud.els.seedTracker.innerHTML,/查验裂颚狼的悬赏/);
  assert.match(hud._buildQuestsTabHtml({}),/取消追踪/);
  hud.closeCodex=()=>{hud.state.codexOpen=false;};
  hud.toggleCodex('journal');
  assert.equal(hud.state.codexOpen,false);
  detach();
  assert.equal(hud.els.seedTracker.hidden,true);
  assert.doesNotMatch(hud._buildQuestsTabHtml({}),/猎杀裂颚狼/);
});
