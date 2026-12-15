import { worldRegistry } from '../../../content/world_registry/index.js';
import { validateDiscovery } from './QuestDiscovery.js';
import { validateRequests } from './QuestAssets.js';
import { publicCopy,requireText,validateVoice } from './QuestVoice.js';
import { seedRewardCatalog as catalog } from './SeedRewards.js';
import { MechanicAffixRegistry } from '../../rewards/MechanicAffixRegistry.js';
import { FIXED_HUB_IDS } from '../../../world/FixedHubSitePlans.js';
import { assertZeroAffinityExposure } from '../DialogueSession.js';

/** @typedef {{id:string,version:1,quests:SeedQuestBlueprint[]}} SeedQuestPack
 * @typedef {{id:string,title:string,tier:string,worldSeedAllocation:object,triggerSpec:object,
 * discoverySpec?:object,worldRefs?:string[],customAssetRequests?:object[],cast:object[],scenes:object[],start:string,stages:object[],dialogues:object[],rewards:string[]}} SeedQuestBlueprint
 */
export const tiers=['emergent_local','rare_chain','mythic_omen','unique_scenario'];
export const regions=[...FIXED_HUB_IDS,'wilderness','deepwell'];
export const biomes=['ocean_coast','inland_lake','river_network','alluvial_plain','rolling_hills',
  'alpine_mountain','snow_mountain','high_plateau','active_volcano','forest'];
export const hooks=['inspected_unmarked_shrine','spared_wounded_beast','tended_stag','fished_during_storm',
  'entered_deepwell_solo','carried_item_tag','read_auction_marks','followed_caravan'];
export const metrics=['factionTension','monsterPopulation','tradeShortage','routeDisruption','tremor','migration','lowTide'];
export const periods=['dawn','day','dusk','night'];
export const weather=['storm','rain','snow','clear','fog'];
export const anchors=['nearby','breakwater','auction','private_trail','glade','tidal_cave','roadside'];
export const factions=['kingdom_greyharbor_south','concord_emerald_bough','commonwealth_copperanvil','kingdom_morningstar','marches_ironthorn'];
const kinds=['investigation','dialogue','choice','stealth','combat','craft','escort','discovery','ending'];

const affixes=new MechanicAffixRegistry({rewardCatalog:catalog});
const idPattern=/^[a-z][a-z0-9_]{0,95}$/;
const proseBan=/命运的齿轮|命运的交织|命运的召唤|史诗般的|谱写.*篇章|勇敢的冒险者|古老而神秘|踏上.*征程|击杀\s*\d+\s*只|待补充|占位符|TODO|lorem ipsum/i;
function check(ok,message){ if(!ok) throw TypeError(message); }
function id(value){check(typeof value==='string'&&idPattern.test(value),'Invalid id '+value);}
function prose(s){check(typeof s==='string'&&/[\u3400-\u9fff]/.test(s)&&!proseBan.test(s),'Invalid copy '+s);publicCopy(s);assertZeroAffinityExposure(s);}
function shape(obj,required,optional='') {
  check(obj && typeof obj==='object'&&!Array.isArray(obj),'Expected object');
  const keys=required.split(' ').filter(Boolean);
  for(const k of keys) check(Object.hasOwn(obj,k),'Missing '+k);
  const allowed=new Set([...keys,...optional.split(' ')]);
  for(const k of Object.keys(obj)) check(allowed.has(k),'Unknown field '+k);
}
function bounded(n,min,max){check(Number.isFinite(n)&&n>=min&&n<=max,'Out of range '+n);}
function list(a,choices){
  check(Array.isArray(a)&&new Set(a).size===a.length,'Invalid list');
  for(const x of a) check(choices.includes(x),'Unknown value '+x);
}
function mapById(items) {
  check(Array.isArray(items)&&items.length,'Empty collection');
  const map=new Map();
  for(const v of items){id(v.id); check(!map.has(v.id),'Duplicate '+v.id);map.set(v.id,v);}
  return map;
}

function trigger(t,a) {
  shape(a,'cap probability regions','exclusiveGroup');
  bounded(a.probability,0,1); bounded(a.cap,1,1000000);
  check(Number.isInteger(a.cap),'Non-integer cap');
  if(a.exclusiveGroup!==undefined) id(a.exclusiveGroup);
  list(a.regions,regions);
  shape(t,'minHiddenLuck luckWeightCurve biomes regions timeOfDay weather behavioralHooks worldStatePredicates cooldownHours repeatable','itemTag afterHook');
  bounded(t.minHiddenLuck,0,1);
  check(typeof t.repeatable==='boolean' && (t.repeatable || a.cap===1),'Invalid repeat cap');
  bounded(t.cooldownHours,t.repeatable?1:0,87600);
  shape(t.luckWeightCurve,'base gain exponent');
  bounded(t.luckWeightCurve.base,0,1); bounded(t.luckWeightCurve.gain,0,1); bounded(t.luckWeightCurve.exponent,.1,10);
  list(t.biomes,biomes); list(t.regions,regions); list(t.timeOfDay,periods); list(t.weather,weather); list(t.behavioralHooks,hooks);
  if(t.behavioralHooks.includes('carried_item_tag')) id(t.itemTag);
  if(t.afterHook!==undefined) id(t.afterHook);
  check(!a.regions.length||!t.regions.length||a.regions.some(x=>t.regions.includes(x)),'Impossible region');
  check(Array.isArray(t.worldStatePredicates),'Expected predicate list');
  for(const p of t.worldStatePredicates) {
    shape(p,'key op value'); check(metrics.includes(p.key)&&['gte','lte','eq'].includes(p.op),'Bad predicate');
    bounded(p.value,-100000,100000);
  }
}

function asset(a,refs){
  id(a.assetId); id(a.packId);
  if(refs) check(refs.get(a.assetId)===a.packId,'Unknown pack/asset '+a.assetId);
}
/** Check the complete quest reward catalogue, including world-specific fallbacks. */
export function validateRewardCopy({rewardId,nameZh,flavorZh}) {
  prose(nameZh);
  requireText(flavorZh,8,120,'flavorZh '+rewardId);
  prose(flavorZh);
}
function checkReward(reward){
  const definition=catalog.get(reward);
  check(definition,'Unknown reward '+reward);
  if(definition.category==='rare_affix') check(affixes.has(definition.affixSpec.affixId),'Unknown affix');
}
function validateSpecs(q) {
  const {seriesSpec:s,timeLimitSpec:t}=q;
  if(q.schemaVersion!==undefined) check(Number.isSafeInteger(q.schemaVersion)&&q.schemaVersion>=1,'Unknown schema version');
  if(q.voiceVersion!==undefined) check([2,3].includes(q.voiceVersion),'Unknown voice version');
  if(q.setting!==undefined) check(['mainland','eastern_traveler','eastern_enclave'].includes(q.setting),'Unknown setting');
  if(q.topology!==undefined) check(q.topology===(s?'series':'standalone'),'Mismatched topology');
  if(s!==undefined) {
    shape(s,'seriesId seriesTitleZh chapterIndex totalChapters','prereqQuestIds prereqEndings afterHook minDelayHours');
    id(s.seriesId);prose(s.seriesTitleZh);requireText(s.seriesTitleZh,4,12,'series title');
    check(Number.isSafeInteger(s.chapterIndex)&&Number.isSafeInteger(s.totalChapters)&&s.totalChapters>=2 &&
      s.chapterIndex>=1&&s.chapterIndex<=s.totalChapters,'Invalid chapter index');
    check(!q.triggerSpec.repeatable,'Repeatable series chapter');
    if(s.chapterIndex>1) check(!q.triggerSpec.afterHook && !q.worldSeedAllocation.exclusiveGroup &&
      q.worldSeedAllocation.probability===1,'Continuation must inherit allocation and use series afterHook');
    if(s.minDelayHours!==undefined) bounded(s.minDelayHours,0,87600);
    if(s.afterHook!==undefined) id(s.afterHook);
    if(s.prereqQuestIds!==undefined) {
      check(Array.isArray(s.prereqQuestIds)&&new Set(s.prereqQuestIds).size===s.prereqQuestIds.length,'Invalid prerequisites');
      s.prereqQuestIds.forEach(id);
    }
    if(s.prereqEndings!==undefined) {
      check(Array.isArray(s.prereqEndings),'Invalid prerequisite endings');
      const pairs=new Set();
      for(const e of s.prereqEndings) {
        shape(e,'questId endingId');id(e.questId);id(e.endingId);
        pairs.add(e.questId+'/'+e.endingId);
      }
      check(pairs.size===s.prereqEndings.length,'Duplicate prerequisite ending');
    }
  }
  if(t===undefined) return;
  shape(t,'urgencyLabelZh expiredAftermath','durationHours deadlineWindow');
  check(t.deadlineWindow!==undefined || t.durationHours!==undefined,'Missing deadline');
  if(t.durationHours!==undefined) check(Number.isFinite(t.durationHours)&&t.durationHours>0,'Invalid durationHours');
  if(t.deadlineWindow!==undefined) check(['dawn','storm_clears'].includes(t.deadlineWindow),'Unknown deadline window');
  if(t.deadlineWindow==='storm_clears') check(!q.triggerSpec.weather.length || q.triggerSpec.weather.includes('storm'),'Impossible storm window');
  requireText(t.urgencyLabelZh,4,22,'urgencyLabelZh');prose(t.urgencyLabelZh);
  const a=t.expiredAftermath;
  shape(a,'journalZh','reactionZh factionId factionRepDelta priceDelta spawnFollowupHook unlockFlag');
  requireText(a.journalZh,12,160,'expired journalZh');prose(a.journalZh);
  if(a.reactionZh!==undefined) {requireText(a.reactionZh,8,120,'expired reactionZh');prose(a.reactionZh);}
  if(a.factionId!==undefined || a.factionRepDelta!==undefined) {
    check(factions.includes(a.factionId),'Invalid expiry faction');
    bounded(a.factionRepDelta,-20,20);
  }
  if(a.priceDelta!==undefined) bounded(a.priceDelta,-.25,.25);
  if(a.spawnFollowupHook!==undefined) id(a.spawnFollowupHook);
  if(a.unlockFlag!==undefined) id(a.unlockFlag);
}

function validateGraph(q,cast,scenes) {
  const stages=mapById(q.stages), dialogue=mapById(q.dialogues);
  const edges=new Map(), endings=new Set(),used=new Set(),usedRewards=new Set(),usedScenes=new Set();
  let branches=0;
  for(const s of stages.values()) {
    check(kinds.includes(s.kind),'Unknown stage '+s.kind);
    check(s.id!=='expired','Reserved expiry id');
    if(s.kind==='ending') {
      shape(s,'id kind textKey text reward aftermath','reactionZh');
      if(s.reactionZh!==undefined) prose(s.reactionZh);
      id(s.textKey);prose(s.text);
      check(q.rewards.includes(s.reward),'Undeclared reward');usedRewards.add(s.reward);
      const a=s.aftermath;
      shape(a,'factionDelta unlockFlag','spawnFollowupHook tradePriceDelta');
      shape(a.factionDelta,'id delta');check(factions.includes(a.factionDelta.id),'Unknown faction');
      bounded(a.factionDelta.delta,-20,20); id(a.unlockFlag);
      if(a.spawnFollowupHook!==undefined) id(a.spawnFollowupHook);
      if(a.tradePriceDelta!==undefined) bounded(a.tradePriceDelta,-.25,.25);
      endings.add(s.id);edges.set(s.id,[]);continue;
    }
    if(s.kind==='combat' && (s.combat || q.voiceVersion===3 || q.schemaVersion>=3)) {
      shape(s,'id kind scene combat objectiveZh journalZh','requires');
      const encounter=s.combat;
      shape(encounter,'archetype nameZh victoryTo defeatTo');
      check(['dire_wolf','goblin_iron_raider','false_seal_pikeman'].includes(encounter.archetype),'Unknown combatant');
      prose(encounter.nameZh);prose(s.objectiveZh);prose(s.journalZh);
      if(s.requires) list(s.requires,['lowTide','privateWorld','night']);
      check(scenes.get(s.scene)?.props.filter(p=>p.kind==='encounter').length===1,'Combat requires one encounter anchor');
      const routes=[encounter.victoryTo,encounter.defeatTo];
      check(routes[0]!==routes[1] && routes.every(k=>stages.has(k)),'Invalid combat outcomes');
      edges.set(s.id,routes);usedScenes.add(s.scene);
      continue;
    }
    shape(s,'id kind scene dialogue','requires objectiveZh journalZh clueFlavorZh');
    for(const key of ['objectiveZh','journalZh','clueFlavorZh']) if(s[key]!==undefined) prose(s[key]);
    check(scenes.has(s.scene)&&dialogue.has(s.dialogue),'Missing stage reference '+s.id);
    if(s.requires) list(s.requires,['lowTide','privateWorld','night']);
    usedScenes.add(s.scene);
    const d=dialogue.get(s.dialogue);
    used.add(d.id);
    shape(d,'id speaker textKey text choices');id(d.textKey);prose(d.text);
    check(cast.has(d.speaker),'Missing speaker');
    mapById(d.choices);
    const targets=new Set();
    for(const c of d.choices){
      shape(c,'id textKey text to','check failTo'); id(c.textKey);prose(c.text);
      targets.add(c.to);
      if(c.check) {
        shape(c.check,'type key value'); id(c.check.key);bounded(c.check.value,0,100);
        check(['luck','skill','item'].includes(c.check.type)&&c.failTo!==c.to&&c.failTo,'Invalid check');
        if(c.check.type==='luck') bounded(c.check.value,0,1);
        targets.add(c.failTo);
      } else check(!Object.hasOwn(c,'failTo'),'Failure without check');
    }
    if(s.kind==='choice') check(d.choices.length>=2 && targets.size>=2,'Hollow choice');
    if(d.choices.length>1 && targets.size>1) branches++;
    for(const target of targets) check(stages.has(target),'Broken transition '+target);
    edges.set(s.id,[...targets]);
  }
  check(used.size===dialogue.size && usedRewards.size===q.rewards.length,'Orphan dialogue or reward');
  check(usedScenes.size===scenes.size,'Unused scene');
  for(const actor of cast.values()) {
    const first=q.stages.find(s=>s.dialogue===actor.entry);
    check(first && dialogue.get(actor.entry)?.speaker===actor.id,'Invalid cast entry');
    check(scenes.get(first.scene).anchor===actor.anchor,'Mismatched cast anchor');
  }
  check(stages.has(q.start)&&!endings.has(q.start),'Invalid start');
  const seen=new Set([q.start]);
  for(const key of seen) for(const next of edges.get(key)) seen.add(next);
  check(seen.size===stages.size,'Unreachable stage or ending');
  const finished=new Set(),visiting=new Set();
  function visit(node) {
    if(finished.has(node)) return;
    check(!visiting.has(node),'Stage cycle '+node);
    visiting.add(node);
    for(const next of edges.get(node)) visit(next);
    visiting.delete(node);
    finished.add(node);
  }
  visit(q.start);
  const live=new Set(endings);
  for(const target of live) for(const [k,next] of edges) if(next.includes(target)) live.add(k);
  check(live.size===stages.size,'No path to ending');
  if(q.tier!=='emergent_local') check(endings.size>=2 && branches && stages.size-endings.size>=3 &&
    q.stages.some(s=>['investigation','discovery','escort','craft','stealth','combat'].includes(s.kind)),'Thin rare story');
}

export function validateBlueprint(q,refs) {
  shape(q,'id title tier worldSeedAllocation triggerSpec cast scenes start stages dialogues rewards','voiceVersion schemaVersion topology seriesSpec timeLimitSpec setting discoverySpec customAssetRequests worldRefs');
  if (q.worldRefs!==undefined) {
    check(Array.isArray(q.worldRefs) && q.worldRefs.length>0 && new Set(q.worldRefs).size===q.worldRefs.length,
      'Invalid worldRefs');
    for (const key of q.worldRefs) {
      id(key);
      check(worldRegistry.get(key)?.id===key,'Unknown worldRef '+key);
    }
  }
  id(q.id);prose(q.title);check(tiers.includes(q.tier),'Unknown tier');
  trigger(q.triggerSpec,q.worldSeedAllocation);
  validateSpecs(q);
  validateDiscovery(q.discoverySpec,{shape,check,prose,bounded});
  if(['unique_scenario','mythic_omen'].includes(q.tier)) check(!q.triggerSpec.repeatable,'Scarce repeats');
  const cast=mapById(q.cast),scenes=mapById(q.scenes);
  for(const a of cast.values()){
    shape(a,'id name role traits packId assetId anchor schedule entry');
    prose(a.name);prose(a.role);prose(a.traits);asset(a,refs);
    check(anchors.includes(a.anchor),'Unknown cast anchor');list(a.schedule,periods);
  }
  for(const s of scenes.values()){
    shape(s,'id anchor placement props');check(anchors.includes(s.anchor),'Unknown scene anchor');
    check(['dry','quay','slope'].includes(s.placement)&&Array.isArray(s.props)&&s.props.length,'Invalid scene');
    for(const p of s.props){
      shape(p,'packId assetId kind x z','customAssetRef');asset(p,refs);
      check(['clue','prop','encounter'].includes(p.kind),'Unknown spawn kind');
      bounded(p.x,-36,36); bounded(p.z,-36,36);
    }
  }
  validateRequests(q,refs,{shape,check,id,prose});
  check(Array.isArray(q.rewards)&&q.rewards.length&&new Set(q.rewards).size===q.rewards.length,'Bad rewards');
  q.rewards.forEach(checkReward);assertZeroAffinityExposure(q.dialogues);
  validateGraph(q,cast,scenes);
  if(q.voiceVersion!==undefined || q.schemaVersion>=3) {
    validateVoice(q,catalog);
    for(const reward of q.rewards) prose(catalog.get(reward).flavorZh);
  }
  return q;
}
export function validateQuestPack(pack,refs) {
  shape(pack,'version id quests','voiceVersion schemaVersion');id(pack.id);check(pack.version===1,'Unknown pack version');
  mapById(pack.quests);
  if(pack.voiceVersion!==undefined) check([2,3].includes(pack.voiceVersion),'Unknown pack voice');
  if(pack.schemaVersion!==undefined) check(Number.isSafeInteger(pack.schemaVersion)&&pack.schemaVersion>0,'Invalid schema version');
  const quests=pack.quests.map(q=>{
    const strict=pack.voiceVersion===3 || pack.schemaVersion>=3 || q.schemaVersion>=3;
    const version=strict?3:(q.voiceVersion??pack.voiceVersion);
    return validateBlueprint({...q,topology:q.topology??(q.seriesSpec?'series':'standalone'),
      ...(version?{voiceVersion:version}:{})},refs);
  });
  return {...pack,quests};
}
