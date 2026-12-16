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

const quotes=['我用通行章换了船票','我请船长带我出港','我替她担保','我烧掉了委托书','我让证人登船'];
const routeText='# 末班船\n'+quotes.join('。')+'。';
const decisions=quotes.map((quote,i)=>({
  quote,kind:'choice',action:quote,alternative:['留在港内','转向陆路','交出船长','保留证据','留下证人'][i],
  outcome:['失去通行权','离开港口','承担罚金','失去公会保护','证人逃离追捕'][i],
}));
const run=play=>measureStory(routeText,[],play);

test('prose length and alternate endings never award play scope, a continuous story needs no headings',()=>{
  const route=['钟声','启航'];
  const text='开场\n## 钟声\n'+quotes[0]+'\n## 启航\n潮\n## 留下\n'+'浪'.repeat(12000)+'<!--旁注-->';
  const reading=measureStory(text,route);
  assert.equal(reading.path,quotes[0].length+3);
  assert.equal(reading.total,reading.path+12000);
  assert.equal(reading.scale,null);
  assert.equal(measureStory(text,route,decisions.slice(0,1)).scale,'micro');
  assert.equal(measureStory(routeText+'潮'.repeat(12000),[],decisions.slice(0,1)).scale,'micro');
  assert.equal(measureStory(routeText).path,measureStory(routeText).total);
  assert.throws(()=>measureStory(text,[],decisions),/代表路线/);
  assert.throws(()=>measureStory(text,['钟声','钟声']),/重复/);
  assert.throws(()=>measureStory(text,['桥']),/不存在/);
  assert.throws(()=>measureStory(text+'\n## 钟声\n潮',route),/重复/);
  assert.throws(()=>measureStory(text+'\n## 桥\n<!--空-->', ['桥']),/为空/);
  for (const quote of ['开场白','钟声','浪','旁注'])
    assert.throws(()=>measureStory(text,route,[{...decisions[0],quote}]),/引文/);
});

test('separate decisions or challenges count once, actual downstream obligations determine depth',()=>{
  const linked=decisions.map((step,i)=>i===2 || i===4?{...step,dependsOn:i-1}:step);
  const challenge={...decisions[0],kind:'challenge'};
  assert.equal(run([challenge]).scale,'micro');
  assert.equal(run([challenge,decisions[1]]).scale,'short');
  assert.equal(run(decisions).scale,'short');
  assert.equal(run(linked.slice(0,3)).scale,'medium');
  assert.equal(run(linked.slice(0,4)).scale,'medium');
  assert.equal(run([...linked.slice(0,4),{...linked[4],dependsOn:1}]).scale,'medium');
  const full=run(linked);
  assert.equal(full.scale,'long');
  assert.deepEqual([full.choices,full.challenges,full.depth],[5,0,3]);
  assert.equal(run(linked.map(s=>({...s,kind:'challenge'}))).scale,'long');
});

test('a route requires verifiable, non-overlapping evidence and earlier dependencies',()=>{
  const [a,b]=decisions;
  for (const deps of [0,2,3,-1,1.5,'1',null])
    assert.throws(()=>run([a,{...b,dependsOn:deps}]),/承接/);
  for (const change of [{kind:'walk'},{alternative:' '},{outcome:undefined},{combatCount:99}])
    assert.throws(()=>run([{...a,...change}]),/行动/);
  for (const change of [{action:a.action+'。'},{outcome:a.outcome},{alternative:b.outcome},{outcome:b.action}])
    assert.throws(()=>run([a,{...b,...change}]),/重复/);
  assert.throws(()=>run([b,a]),/引文/);
  assert.throws(()=>run([a,{...b,quote:'换了船票'}]),/引文/);
  assert.throws(()=>run([{...a,quote:'我'}]),/引文/);
  assert.throws(()=>run([]),/行动/);
});

test('reading, provisional scope, independent selection and quest handoff are distinct states',()=>{
  const draft={terms:['钱币'],questIds:[]};
  const {sha256,selected,scale}=checkStory(routeText,draft);
  assert.equal(scale,null);
  assert.equal(selected,false);
  const pitch={...draft,scale:'micro',play:[decisions[0]]};
  assert.equal(checkStory(routeText,pitch).selected,false);
  assert.throws(()=>checkStory(routeText,{...draft,scale:'short'}),/play/);
  assert.throws(()=>checkStory(routeText,{...pitch,scale:'short'}),/micro/);
  assert.throws(()=>checkStory(routeText,{...draft,play:pitch.play}),/micro/);
  const selection={author:'writer',editor:'reader',quote:quotes[0],reason:'船票的代价在结尾才显现',sha256};
  const questIds=['ferry_passage'];
  assert.equal(checkStory(routeText,{...draft,selection}).selected,true);
  assert.throws(()=>checkStory(routeText,{...draft,selection,questIds}),/移交/);
  assert.throws(()=>checkStory(routeText,{...pitch,questIds}),/移交/);
  for (const bad of [{editor:'WRITER'},{quote:'末班船'},{reason:''},{approved:true}])
    assert.throws(()=>checkStory(routeText,{...pitch,selection:{...selection,...bad}}),/独立/);
  const handoff={...pitch,selection,questIds};
  assert.equal(checkStory(routeText.replaceAll('\n','\r\n'),handoff).selected,true);
  assert.throws(()=>checkStory(routeText+'新结局',handoff),/复审/);
});

test('writer uses Chinese only, unregistered coinages and omitted tracked names fail',()=>{
  const example=storyCatalog().find(r=>r.file.endsWith('晾盐人的工钱.md'));
  assert.ok(example.ids.includes('salt_shell') && example.ids.includes('return_scroll'));
  assert.equal(example.path,example.total);
  // Keep this revision on the reading shelf until an independent editor selects it.
  if (!example.selected) {
    assert.deepEqual(example.questIds,[]);
    assert.deepEqual([example.scale,example.choices,example.challenges],[null,0,0]);
  }
  const text='# 盐场旧账\n低潮捡到六方盐晶壳。';
  const meta={terms:['灰白六方盐晶壳'],questIds:[]};
  assert.equal(checkStory(text,meta).scale,null);
  assert.throws(()=>checkStory(text,{...meta,terms:['salt_shell']}),/中文/);
  assert.throws(()=>checkStory(text+'〔落日熔金〕',meta),/漏引/);
  assert.throws(()=>checkStory(text,{...meta,terms:['潮汐']}),/专名/);
  assert.throws(()=>checkStory(text+'\uFF1B',meta),/正文/);
  assert.throws(()=>checkStory(text+'隐藏幸运',meta),/Private/);
  assert.equal(checkStory(text+'村'.repeat(2000),meta).scale,null);
  assert.throws(()=>checkStory(text+';',meta),/正文/);
  assert.throws(()=>checkStory('# 只有标题',meta),/正文/);
  assert.throws(()=>checkStory(text,{...meta,route:null}),/路线/);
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
  const draft={terms:['渡口'],questIds:[]};
  const {sha256}=checkStory(routeText,draft);
  const handoff=checkStory(routeText,{
    ...draft,questIds:[old.id],play:decisions.slice(0,1),scale:'micro',
    selection:{author:'writer',editor:'reader',quote:quotes[0],reason:'搭船的代价有了着落',sha256},
  },'旧港.md');
  assert.throws(()=>gate(changed,[{...handoff,ids:['salt_shell']}]),/漏引/);
  assert.throws(()=>gate(changed,[handoff,handoff]),/重复/);
  assert.equal(gate(changed,[handoff]).linked,7);
});
