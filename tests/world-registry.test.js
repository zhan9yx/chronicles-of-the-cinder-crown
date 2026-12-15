import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { worldLayers,worldRegistry as registry } from '../src/content/world_registry/index.js';
import { createWorldRegistry } from '../src/domain/world/WorldRegistry.js';
import { collectWorldYield,sourcesFor } from '../src/domain/world/WorldSources.js';
import { adventurerChecks } from '../src/app/SeedQuestTelemetry.js';
import { checkTag } from '../src/domain/quests/seed/QuestVoice.js';
import { resolveChoice } from '../src/domain/quests/seed/UniqueScenarioEvaluator.js';
import { InventoryService } from '../src/domain/inventory/index.js';
import { validateBlueprint } from '../src/domain/quests/seed/SeedQuestSchema.js';
import exemplars from '../src/content/quest_packs/seed_v3_exemplars_pack12.js';
import starter from '../src/content/quest_packs/seed_unique_scenarios_pack01.js';
import { registerQuestPacks } from '../src/content/quest_packs/index.js';
import { auditTerms,checkStory,measureStory,scriptWorldRefs,storyCatalog } from '../scripts/engineering/lib/story-world.mjs';
import { auditBindings,auditWorld } from '../scripts/engineering/lib/world-catalog.mjs';

const quests=registerQuestPacks([exemplars,starter]);
const assets=new Map(registry.all().filter(r=>r.asset).map(r=>[r.asset[1],r.asset[0]]));
const molt={via:'drop',from:['sand_crab'],event:'molt',where:'salt_pool',conditions:['low_tide','dry_spell']};
function edited(id,changes) {
  const layers=structuredClone(worldLayers);
  Object.assign(Object.values(layers).flat().find(c=>c.id===id),changes);
  return createWorldRegistry(layers);
}

test('aliases and recursive provenance identify the same immutable cards',()=>{
  assert.equal(registry.get('潮间沙蟹'),registry.get('潮滩沙蟹'));
  assert.deepEqual(registry.trace('六方盐晶壳').map(r=>r.id),['salt_shell','molt','low_tide','tide','dry_spell','salt_pool','tidal_flats','sand_crab']);
  assert.throws(()=>registry.get('salt_shell').sources[0].from.push('wolf'));
  assert.throws(()=>registry.trace('无名水晶'),/unknown term/);
  assert.throws(()=>edited('salt_shell',{aliases:['海盐']}),/name/);
  assert.throws(()=>edited('salt_shell',{id:'wolf'}),/id/);
  assert.throws(()=>edited('tide',{requires:['salt_pool']}),/narrower/);
  assert.throws(()=>edited('tide',{requires:['ward','tide']}),/cycle/);
  assert.throws(()=>edited('tide',{kind:'creature'}),/invalid card/);
});

test('an obtainable material needs a real producer living in the stated habitat',()=>{
  const change=o=>edited('salt_shell',{sources:[{...molt,howZh:'退潮后去池边捡取完整的旧壳。',...o}]});
  assert.throws(()=>edited('sand_crab',{habitats:[]}),/habitat/);
  assert.throws(()=>edited('rope',{sources:[]}),/sources/);
  assert.throws(()=>change({from:['unknown']}),/dependency/);
  assert.throws(()=>change({from:['tide']}),/dependency/);
  assert.throws(()=>change({where:'grove'}),/unreachable/);
  assert.throws(()=>change({from:['salt_pool'],via:'gather'}),/event/);
  assert.throws(()=>change({howZh:'无'}),/source/);
  assert.throws(()=>change({conditions:['invented_condition']}),/dependency/);
  assert.deepEqual(sourcesFor({via:'craft',from:['silver']}),[]);
  assert.deepEqual(sourcesFor({via:'craft',from:['silver','gel']}).map(r=>r.id),['silver_oil']);
});

test('molt event needs weather and tide, credits the real inventory only once',()=>{
  const bag=new InventoryService();
  bag.ensureActor('traveler',[]);
  const event={...molt,eventId:'beach-3'};
  const award=e=>collectWorldYield(bag,'traveler',e);
  for (const x of [{conditions:['low_tide']},{where:'grove'},{event:'harvest'}])
    assert.equal(award({...event,...x}).ok,false);
  assert.equal(bag.getItemCount('traveler','salt_shell'),0);
  assert.equal(award(event).ok,true);
  award(event);
  assert.equal(bag.getItemCount('traveler','salt_shell'),1);
  const check={type:'item',key:'salt_shell',value:1};
  const context=adventurerChecks({abilities:{}},bag.getInventory('traveler'));
  assert.equal(checkTag(check),'[物品：灰白六方盐晶壳]');
  assert.equal(resolveChoice({check,to:'show',failTo:'wait'},context),'show');
  assert.throws(()=>award({...event,via:'reward'}),/Invalid/);
  assert.throws(()=>award({...event,eventId:''}),/Invalid/);
});

test('length, one played route and number of real scenes all constrain the label',()=>{
  const story=(total,path,count)=>{
    const route=Array.from({length:count},(_,i)=>'场'+i);
    const text=route.map((key,i)=>'## '+key+'\n'+'潮'.repeat(i?1:path-count+1)).join('\n')+
      '\n## 另一结局\n'+'浪'.repeat(total-path)+'<!--不可累计的旁注-->';
    return measureStory(text,route);
  };
  assert.deepEqual(story(1800,900,2),{total:1800,path:900,scale:'short',byLength:'short'});
  assert.equal(story(1265,1100,3).scale,'micro');
  assert.equal(story(3350,2740,6).scale,'short');
  assert.equal(story(5315,2400,4).scale,'medium');
  assert.equal(story(10000,5200,7).scale,'long');
  assert.equal(story(11000,2200,7).scale,'short');
  assert.equal(story(11000,8000,2).scale,'short');
  assert.throws(()=>measureStory('## 桥\n涨水',['桥','桥']),/重复/);
  assert.throws(()=>measureStory('## 桥\n涨水',['河']),/不存在/);
});

test('writer uses Chinese only, unregistered coinages and omitted tracked names fail',()=>{
  const example=storyCatalog().find(r=>r.file.endsWith('晾盐人的工钱.md'));
  assert.ok(example.ids.includes('salt_shell') && example.path<example.total);
  const text='# 盐场旧账\n# 场\n低潮捡到六方盐晶壳。';
  const meta={scale:'micro',terms:['灰白六方盐晶壳'],questIds:[]};
  assert.equal(checkStory(text,meta).scale,'micro');
  assert.throws(()=>checkStory(text,{...meta,terms:['salt_shell']}),/中文/);
  assert.throws(()=>checkStory(text+'〔落日熔金〕',meta),/漏引/);
  assert.throws(()=>checkStory(text,{...meta,terms:['潮汐']}),/专名/);
  assert.throws(()=>checkStory(text+'\uFF1B',meta),/正文/);
  assert.throws(()=>checkStory(text+'隐藏幸运',meta),/Private/);
  assert.throws(()=>checkStory(text+'村'.repeat(2000),meta),/代表路线/);
  assert.throws(()=>auditTerms('六方**盐晶壳**',['tide']),/漏引/);
  assert.throws(()=>scriptWorldRefs('- 设定：tide'),/中文/);
  const script=readFileSync('docs/quest_scripts/examples/splitjaw_contract.story.md','utf8');
  assert.deepEqual(scriptWorldRefs(script),quests[0].worldRefs);
});

test('bound scene props, bodies, checks, rewards and live asset pairs are independently verified',()=>{
  const {custom,checks}=auditBindings(registry,quests,assets);
  for (const key of ['rope','torch','rations','lockpick','chisel','antidote','silver_oil','guild_seal','salt_shell'])
    assert.equal(checks.get(key),key);
  assert.equal(custom.get('qst_white_falcon_dry_hold'),'hold_hatch');
  assert.throws(()=>auditBindings(registry,quests,new Map()),/unknown live asset/);
  const reject=(id,change,reason)=>assert.throws(()=>auditBindings(edited(id,change),quests,assets),reason);
  reject('slime',{species:'missing'},/species/);
  reject('salt_pool',{biome:'missing'},/biome/);
  reject('rope',{checkKey:'torch'},/invalid binding/);
  reject('hold_hatch',{request:'missing'},/request/);
  const source=(via,key)=>[{via,from:[key],howZh:'在潮水退去后向船长领取。'}];
  reject('falcon',{sources:source('scene','grey_reef_manifest/unknown')},/unbound/);
  reject('falcon',{sources:source('reward','unknown_reward')},/unobtainable/);
});

test('real handoff requires registered references, edited old quests lose the migration exemption',()=>{
  const gate=(rows,stories=[])=>auditWorld({quests:rows,assets,stories,scripts:[]});
  const result=gate(quests);
  assert.equal(result.linked,6);
  assert.equal(result.frozen,4);
  assert.throws(()=>validateBlueprint({...quests[0],worldRefs:['ghost_ore']}),/Unknown worldRef/);
  assert.throws(()=>validateBlueprint({...quests[0],worldRefs:['wolf','wolf']}),/Invalid worldRefs/);
  const mismatch=structuredClone(quests);
  mismatch[0].scenes[1].props[0].assetId='wrong_asset';
  assert.throws(()=>gate(mismatch,[{questIds:[mismatch[0].id],ids:['splitjaw']}]),/模型/);
  const changed=structuredClone(quests);
  const old=changed.at(-1);
  old.title='失约的船夫';
  assert.throws(()=>gate(changed),/设定清单/);
  old.worldRefs=['ferry'];
  assert.throws(()=>gate(changed),/移交/);
  const handoff={questIds:[old.id],ids:['ferry'],file:'旧港'};
  assert.throws(()=>gate(changed,[{...handoff,ids:['salt_shell']}]),/漏引/);
  assert.throws(()=>gate(changed,[handoff,handoff]),/重复/);
  assert.equal(gate(changed,[handoff]).linked,7);
});
