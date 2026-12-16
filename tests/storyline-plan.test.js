import test from 'node:test';
import assert from 'node:assert/strict';
import exemplars from '../src/content/quest_packs/seed_v3_exemplars_pack12.js';
import { registerQuestPacks } from '../src/content/quest_packs/index.js';
import { actor, ledger, scene, story } from '../src/domain/quests/seed/StoryBuilder.js';
import { validateBlueprint } from '../src/domain/quests/seed/SeedQuestSchema.js';
import { WorldSeedQuestDirector } from '../src/domain/quests/seed/WorldSeedQuestDirector.js';
import { readStorylineSpec } from '../src/domain/quests/storyline/StorylineSpec.js';
import { compileStoryline } from '../src/domain/quests/storyline/StorylinePlan.js';
import { allocateStorylines } from '../src/domain/quests/storyline/StorylineAllocation.js';

const ordinary='rew_rel_t1_ferryman_oilskin_boots';
const unique='rew_rel_t3_ember_surface_signet';
const personal='rew_ttl_t1_court_witness';
const deadline={durationHours:6,urgencyLabelZh:'天亮前回港',
  expiredAftermath:{journalZh:'潮水淹没了石阶，渡船已经离开码头。'}};
const offer={mode:'board_notice'};
const reef=registerQuestPacks([exemplars]).filter(q=>q.seriesSpec?.seriesId==='grey_reef');
const reefExits=['reef_warrant/hide','reef_warrant/obey','reef_warrant/declined',
  'reef_white_wake/save','reef_white_wake/seal'];

// Use the same builder, validation and reward catalog as the seed director.
function quest(id,endings=['done'],{rewards={},hooks={},...options}={}) {
  return validateBlueprint(story({id,title:'码头的信',tier:'emergent_local',...options,
    cast:[actor('pilot','林恩','领航员','寡言','nearby','ask')],
    scenes:[scene('pier','nearby',ledger)],
    beats:[['ask','dialogue','pier','pilot','你收到我的信了吗？',
      endings.map(e=>[e,'信还在这里。',e])]],
    endings:endings.map(e=>[e,'领航员收起信纸。',rewards[e]??ordinary,'kingdom_greyharbor_south',1,0,hooks[e]])}));
}
function series(chapterIndex,options={},totalChapters=2) {
  return {seriesId:'crossing',seriesTitleZh:'回港的航路',totalChapters,chapterIndex,...options};
}
function term(s) {
  const [questId,endingId='done']=s.split('/');
  return {questId,endingId};
}
const any=(...keys)=>keys.map(key=>[term(key)]);
const all=(...keys)=>[keys.map(term)];
const step=(questId,requiresAny,delayHours=0)=>({id:'node_'+questId,questId,delayHours,
  ...(requiresAny?{requiresAny}:{})});
const finish=(id,requiresAny)=>({id,requiresAny});
const end=(...keys)=>[finish('home',any(...keys))];
function manifest(nodes,finishes,id='ferry_line') {
  return readStorylineSpec({version:1,id,titleZh:'停航的那一季',
    arcs:[{id:'port',titleZh:'留在岸上的人',nodes}],finishes});
}
function compile(nodes,finishes,quests,id) {
  return compileStoryline(manifest(nodes,finishes,id),quests);
}
const crossing={id:'trials',seriesId:'crossing'};
const allocate=(plans,selectedRoots,availableIds)=>allocateStorylines(plans,{selectedRoots,availableIds});

test('twelve quests in three arcs keep dependency levels, joins, entry IDs and immutable timing clauses',()=>{
  const quests=Array.from({length:12},(_,i)=>quest('q'+i));
  const nodes=quests.map((q,i)=>step(q.id,i?any('q'+(i-1)):undefined));
  nodes[5]=step('q5',any('q3'),6);
  nodes[6]=step('q6',all('q5','q4'),12.5);
  nodes[6].id='ahead_by_name';
  const arcs=[8,4,0].map(i=>({id:'arc_'+i,titleZh:'渡船复航',nodes:nodes.slice(i,i+4).reverse()}));
  const spec=readStorylineSpec({version:1,id:'harbor',titleZh:'回家的船',arcs,finishes:end('q11')});
  const plan=compileStoryline(spec,[...quests].reverse());
  assert.deepEqual(plan,compileStoryline(spec,quests));
  assert.deepEqual(Object.keys(plan),['spec','rootQuestId','nodes']);
  assert.deepEqual(plan.spec,spec);
  assert.equal(plan.rootQuestId,'q0');
  assert.deepEqual(plan.nodes.map(n=>n.entryQuestId),quests.map(q=>q.id));
  assert.deepEqual(plan.nodes[6],{...nodes[6],arcId:'arc_4',entryQuestId:'q6',
    questIds:['q6'],exits:[term('q6')]});
  assert.deepEqual(JSON.parse(JSON.stringify(plan)),plan);
  assert.throws(()=>plan.nodes.pop(),TypeError);
  assert.throws(()=>plan.nodes[0].questIds.push('other'),TypeError);
  assert.throws(()=>plan.nodes[0].exits[0].endingId='other',TypeError);
  assert.throws(()=>plan.nodes[6].requiresAny[0][0].questId='q9',TypeError);
  assert.throws(()=>plan.nodes[6].delayHours=0,TypeError);
  assert.throws(()=>plan.spec.arcs[0].nodes.reverse(),TypeError);
  assert.throws(()=>plan.rootQuestId='other',TypeError);
});

test('the real two-chapter fork fits between a timed standalone and a common return',()=>{
  const quests=[quest('letter',undefined,{timeLimitSpec:deadline}),...reef,quest('arrival')];
  const copy=structuredClone(quests);
  const nodes=[step('arrival',any(...reefExits.slice(0,2),...reefExits.slice(3)),24),
    {id:'sail',seriesId:'grey_reef',requiresAny:any('letter')},step('letter')];
  const finishes=[finish('late',any('letter/expired')),finish('refused',any('reef_warrant/declined')),
    finish('home',any('arrival'))];
  const plan=compile(nodes,finishes,quests.reverse());
  const branch=plan.nodes[1];
  assert.equal(branch.entryQuestId,'grey_reef_manifest');
  assert.deepEqual(branch.questIds,reef.map(q=>q.id));
  assert.deepEqual(branch.exits,reefExits.map(term));
  assert.deepEqual(quests.reverse(),copy);
  assert.throws(()=>compile(nodes,end('grey_reef_manifest/raid'),quests),/nonterminal.*manifest\/raid/);
  assert.throws(()=>compile(nodes,end('reef_white_wake/declined'),quests),/nonterminal.*declined/);
});

test('refusing a chapter, closing an early branch and following an expiry hook are distinct exits',()=>{
  const first=quest('first',['sail','stop'],{seriesSpec:series(1),discoverySpec:offer,
    timeLimitSpec:{...deadline,expiredAftermath:{...deadline.expiredAftermath,spawnFollowupHook:'late_boat'}}});
  const final=quest('sail',undefined,{seriesSpec:series(2,{prereqEndings:[term('first/sail')]})});
  const late=quest('late',undefined,{seriesSpec:series(2,{prereqQuestIds:['first'],afterHook:'late_boat'})});
  const exits=['first/declined','first/stop','sail','late'];
  const plan=compile([crossing],end(...exits),[late,final,first]);
  assert.equal(plan.rootQuestId,'first');
  assert.deepEqual(plan.nodes[0].questIds,['first','late','sail']);
  assert.deepEqual(new Set(plan.nodes[0].exits),new Set(exits.map(term)));
  assert.throws(()=>compile([crossing],end('first/expired'),[first,final,late]),/nonterminal/);
  assert.throws(()=>compile([crossing],[finish('both',all('sail','late'))],[first,final,late]),/exclusive/);
});

test('a distant ancestor selects the third chapter after both paths cross the same second chapter',()=>{
  const first=quest('first',['north','south'],{seriesSpec:series(1,{},3)});
  const middle=quest('middle',undefined,{seriesSpec:series(2,{prereqQuestIds:['first']},3)});
  const forks=['north','south'].map(key=>quest(key,undefined,{seriesSpec:series(3,
    {prereqQuestIds:['middle'],prereqEndings:[term('first/'+key)],minDelayHours:10},3)}));
  const plan=compile([crossing],end('north','south'),[middle,...forks,first]);
  assert.deepEqual(plan.nodes[0].exits, ['north','south'].map(term));
  assert.throws(()=>compile([crossing],end('north'),[first,middle,...forks]),/no continuation.*south/);
});

test('an intermediate ending is a possible exit only on the histories without an eligible sequel',()=>{
  const first=quest('first',['north','south'],{seriesSpec:series(1,{},3),rewards:{north:unique}});
  const middle=quest('middle',undefined,{seriesSpec:series(2,{prereqQuestIds:['first']},3)});
  const last=quest('last',undefined,{seriesSpec:series(3,
    {prereqQuestIds:['middle'],prereqEndings:[term('first/north')]},3)});
  const prize=quest('prize',undefined,{rewards:{done:unique}});
  const books=[first,middle,last,prize];
  // The north route continues to "last", so only the south route can collect
  // "prize" after "middle". Both routes physically pass through "middle".
  const plan=compile([crossing,step('prize',any('middle'))],end('prize','last'),books);
  assert.deepEqual(new Set(plan.nodes[0].exits),new Set(['middle','last'].map(term)));
  assert.throws(()=>compile([crossing,step('prize',any('last'))],end('middle','prize'),books),
    {first:term('first/north'),second:term('prize')});
});

test('bare quest prerequisites exclude expiration, an explicit expired ending can continue',()=>{
  const first=quest('first',undefined,{seriesSpec:series(1),timeLimitSpec:deadline});
  const next=quest('next',undefined,{seriesSpec:series(2,{prereqQuestIds:['first']})});
  const plan=compile([crossing],end('first/expired','next'),[first,next]);
  assert.ok(plan.nodes[0].exits.some(e=>e.endingId==='expired'));
  const late=quest('late',undefined,{seriesSpec:series(2,{prereqEndings:[term('first/expired')]})});
  assert.deepEqual(compile([crossing],end('next','late'),[first,next,late]).nodes[0].exits,
    [term('next'),term('late')]);
});

test('declined is reserved, permanent only, and respects default, explicit and preview policies',()=>{
  for (const [discoverySpec,permanent] of [
    [undefined,false],[offer,true],[{...offer,canDecline:false},false],[{...offer,reofferHours:12},false],
    [{mode:'rumor_overhear',canDecline:true},true],[{mode:'object_inspect',previewMode:'npc_hail'},true],
  ]) {
    const q=quest('ask_pilot',undefined,{discoverySpec});
    const exits=permanent?['ask_pilot','ask_pilot/declined']:['ask_pilot'];
    const make=keys=>compile([step(q.id)],end(...keys),[q]);
    assert.deepEqual(make(exits).nodes[0].exits,exits.map(term));
    if (permanent) assert.throws(()=>make([q.id]),/no continuation.*declined/);
    else assert.throws(()=>make(['ask_pilot/declined']),/nonterminal/);
  }
  assert.throws(()=>compile([step('q')],end('q/declined'),[quest('q',['declined'])]),/reserved.*declined/);
});

test('rejects missing, duplicated, partial, repeatable and malformed catalog entries at startup',()=>{
  const q=quest('q');
  const single=books=>compile([step('q')],end('q'),books);
  assert.throws(()=>single(null),/blueprint/);
  assert.throws(()=>single([]),/missing target q/);
  assert.throws(()=>single([q,q]),/duplicate blueprint/);
  assert.throws(()=>single([quest('q',undefined,{trigger:{repeatable:true,cooldownHours:1}})]),/repeatable/);
  assert.throws(()=>single([{...q,worldSeedAllocation:{...q.worldSeedAllocation,probability:NaN}}]));
  assert.throws(()=>compile([crossing],end('q'),[q]),/missing target crossing/);
  assert.throws(()=>compile([step(reef[1].id)],end(reefExits[0]),reef),/split series/);
  const first=quest('first',undefined,{seriesSpec:series(1)});
  assert.throws(()=>compile([crossing],end('first'),[first]),/missing.*chapter/);
  const sibling=id=>quest(id,undefined,{seriesSpec:series(2,{prereqQuestIds:['first']})});
  assert.throws(()=>compile([crossing],end('a'),[first,sibling('a'),sibling('b')]),/ambiguous sibling/);
  assert.throws(()=>compile([step('q'),{...step('q',any('q')),id:'other'}],end('q'),[q]),/duplicate/);
});

test('detects self edges, cycles hidden in alternatives, foreign producers and unknown facts',()=>{
  const quests=['a','b','c'].map(id=>quest(id));
  const check=(req,pattern)=>assert.throws(()=>compile([step('a'),step('b',req),step('c',any('b'))],
    end('c'),quests),pattern);
  check(any('b'),/cycle/);
  check(any('a','c'),/cycle/);
  check(any('foreign'),/uncontrolled.*foreign/);
  check(any('a/expired'),/nonterminal.*expired/);
  assert.throws(()=>compile([step('a')],end('c'),quests),/nonterminal.*c\/done/);
});

test('OR alternatives cannot conceal an impossible join or an unreachable finish',()=>{
  const quests=[quest('fork',['east','west']),quest('a'),quest('b'),quest('join')];
  const branches=[step('fork'),step('a',any('fork/east')),step('b',any('fork/west'))];
  const bad=all('a','b');
  assert.throws(()=>compile([...branches,step('join',[...any('a','b'),...bad])],end('join'),quests),
    /unreachable prerequisite.*a\/done,b\/done/);
  assert.throws(()=>compile(branches,[...end('a','b'),finish('never',bad)],quests),/unreachable finish never/);
  assert.throws(()=>compile([...branches,step('join',any('a'))],end('join'),quests),/no continuation.*b\/done/);
  assert.deepEqual(compile([...branches,step('join',any('a','b'))],end('join'),quests).nodes.at(-1).requiresAny,
    any('a','b'));
});

test('parallel finishes can collide even when sorted apart, while a single finish may match twice',()=>{
  const quests=['root','a','b','c'].map(id=>quest(id));
  const nodes=[step('root'),step('b',any('root')),step('a',any('root')),step('c',any('b'))];
  assert.throws(()=>compile(nodes,[finish('left',any('a')),finish('right',any('c'))],quests),
    /overlapping finishes left and right/);
  assert.throws(()=>compile(nodes,[...end('a'),finish('also',all('a','root'))],quests),/overlapping/);
  assert.doesNotThrow(()=>compile(nodes,end('a','c'),quests));
  assert.throws(()=>compile(nodes,end('root'),quests),/unreachable prerequisite/);
  assert.doesNotThrow(()=>compile(nodes,[finish('both',all('c','a'))],quests));
});

test('only rewards on the same possible path conflict, including after earlier facts have been dropped',()=>{
  const forks=[step('fork'),step('a',any('fork/east')),step('b',any('fork/west')),
    step('join',any('a','b')),step('last',any('join'))];
  for (const [rewardId,scope] of [[unique,'world'],[personal,'passport']]) {
    const prize=id=>quest(id,undefined,{rewards:{done:rewardId}});
    const safe=[quest('fork',['east','west']),prize('a'),prize('b'),quest('join'),quest('last')];
    assert.doesNotThrow(()=>compile(forks,end('last'),safe));
    // Only the first route carries the reward. Merging into the second route
    // must not discard that evidence, even several steps later.
    const books=[safe[0],prize('a'),quest('b'),quest('join'),prize('last')];
    const before=structuredClone(books);
    assert.throws(()=>compile(forks,end('last'),books),{
      code:'UNIQUE_REWARD_CONFLICT',rewardId,scope,first:term('a'),second:term('last'),
    });
    assert.deepEqual(books,before);
    assert.throws(()=>compile([step('root'),step('a',any('root')),step('b',any('root'))],
      [finish('home',all('a','b'))],[quest('root'),prize('a'),prize('b')]),/unique reward conflict/);
  }
});

test('reward witnesses follow concrete endings, including nonterminal chapters, without granting on timeout',()=>{
  const start=quest('start',['paid','free'],{rewards:{paid:unique},timeLimitSpec:deadline});
  const prize=quest('prize',undefined,{rewards:{done:unique}});
  assert.doesNotThrow(()=>compile([step('start'),step('prize',any('start/free','start/expired'))],
    end('start/paid','prize'),[start,prize]));
  const branch={id:'sail',seriesId:'grey_reef'};
  const books=[...reef,prize];
  assert.doesNotThrow(()=>compile([branch,step('prize',any('reef_white_wake/save'))],
    end(...reefExits.filter(s=>s!=='reef_white_wake/save'),'prize'),books));
  assert.throws(()=>compile([branch,step('prize',any('reef_warrant/hide'))],
    end(...reefExits.filter(s=>s!=='reef_warrant/hide'),'prize'),books),{
    rewardId:unique,first:term('grey_reef_manifest/raid'),second:term('prize'),
  });
  const first=quest('first',undefined,{seriesSpec:series(1),rewards:{done:unique}});
  const last=quest('last',undefined,{seriesSpec:series(2,{prereqQuestIds:['first']}),rewards:{done:unique}});
  assert.throws(()=>compile([crossing],end('last'),[last,first]),{first:term('first'),second:term('last')});
});

test('long branching chains collapse to the live facts and still enforce the final old prerequisite',()=>{
  const books=Array.from({length:90},(_,i)=>quest('q'+i,['up','down']));
  const nodes=books.map((q,i)=>step(q.id,i?any('q'+(i-1)+'/up','q'+(i-1)+'/down'):undefined));
  const ends=['up','down'].map(key=>finish('home_'+key,
    ['up','down'].map(last=>[term('q0/'+key),term('q89/'+last)])));
  assert.equal(compile(nodes,ends,books).nodes.length,90);
  ends[1].requiresAny.pop();
  assert.throws(()=>compile(nodes,ends,books),/no continuation.*q89\/down/);
});

test('a wide parallel join needs only one ready slot and one partial all-missed clause',()=>{
  const parallel=Array.from({length:64},(_,i)=>quest('boat_'+i,['arrive','miss']));
  const books=[quest('start'),...parallel,quest('return_trip')];
  const nodes=[step('start'),...parallel.map(q=>step(q.id,any('start'))),
    step('return_trip',any(...parallel.map(q=>q.id+'/arrive')))];
  const finishes=[finish('stranded',all(...parallel.map(q=>q.id+'/miss'))),...end('return_trip')];
  const plan=compile(nodes,finishes,books);
  assert.equal(plan.nodes.length,66);
  assert.equal(plan.nodes.at(-1).requiresAny.length,64);
});

test('static delay bounds use the last fact per group and earliest satisfied group regardless of term order',()=>{
  const books=['root','early','late','next'].map(id=>quest(id));
  const big=Number.MAX_VALUE;
  const base=[step('root'),step('early',any('root'),1),step('late',any('root'),big)];
  const make=requiresAny=>compile([...base,step('next',requiresAny,big)],end('next'),books);
  for (const both of [all('early','late'),all('late','early')]) {
    assert.throws(()=>make(both),/delay overflow at node_next/);
    assert.doesNotThrow(()=>make([...both,...any('early')]));
    assert.doesNotThrow(()=>make([...any('early'),...both]));
  }
  const fork=[step('root'),step('early',any('root/fast'),1),step('late',any('root/slow'),big),
    step('next',any('early','late'),big)];
  for (const order of [['fast','slow'],['slow','fast']]) {
    assert.throws(()=>compile(fork,end('next'),[quest('root',order),...books.slice(1)]),/delay overflow/);
  }
});

test('a missing alternative chapter prevents allocation of the whole series even when its root won',()=>{
  const plan=compile([{id:'sail',seriesId:'grey_reef'}],end(...reefExits),reef);
  const ids=reef.map(q=>q.id);
  const audit={storylineId:'ferry_line',rootQuestId:ids[0]};
  const reserved=ids.toSorted();
  assert.deepEqual(allocate([plan],[ids[0]],ids.slice(0,2)),{
    included:[],reserved,skipped:[{...audit,reason:'missing_quests',missingIds:[ids[2]]}],
  });
  assert.deepEqual(allocate([plan],[ids[0]],[]),{
    included:[],reserved,skipped:[{...audit,reason:'missing_quests',missingIds:ids}],
  });
  assert.deepEqual(allocate([plan],ids.slice(1),ids),{
    included:[],reserved,skipped:[{...audit,reason:'not_selected'}],
  });
  assert.deepEqual(allocate([plan],ids,ids),{included:ids,reserved,skipped:[]});
});

test('the actual seeded director draws only roots, then every child inherits the winning allocation',()=>{
  const books=[quest('rare',undefined,{probability:.01}),quest('child',undefined,{probability:0}),
    quest('steady'),quest('return_trip'),quest('local')];
  const a=compile([step('rare'),step('child',any('rare'))],end('child'),books,'a');
  const b=compile([step('steady'),step('return_trip',any('steady'))],end('return_trip'),books,'b');
  function world(worldSeed,plans,catalog) {
    const availableIds=catalog.map(q=>q.id);
    const {reserved}=allocate(plans,[],availableIds);
    const roots=catalog.filter(q=>!reserved.includes(q.id) || plans.some(p=>p.rootQuestId===q.id));
    const director=new WorldSeedQuestDirector({worldSeed,blueprints:roots});
    const before=director.rng.getState();
    const selected=[...director.pool.keys()];
    const allocation=allocate(plans,selected,availableIds);
    assert.deepEqual(director.rng.getState(),before);
    assert.ok(selected.includes('local'));
    assert.ok(!selected.includes('child'));
    assert.deepEqual(allocation.included,selected.flatMap(id=>
      plans.find(plan=>plan.rootQuestId===id)?.nodes.flatMap(node=>node.questIds)??[]));
    return allocation;
  }
  for (const seed of ['tide_0','tide_29']) {
    const draw=world(seed,[a,b],books);
    assert.deepEqual(world(seed,[b,a],books.toReversed()),draw);
    assert.equal(draw.included.includes('child'),seed==='tide_29');
    assert.deepEqual(draw.reserved,['child','rare','return_trip','steady']);
  }
});

test('exclusive groups are checked against independent winners and never partially occupied on a skip',()=>{
  const grouped=(id,exclusiveGroup)=>quest(id,undefined,{exclusiveGroup});
  const books=[grouped('a','free'),grouped('a_child','taken'),grouped('local','taken'),
    grouped('b','free'),grouped('c','free')];
  const ids=books.map(q=>q.id);
  const a=compile([step('a'),step('a_child',any('a'))],end('a_child'),books,'line_a');
  const b=compile([step('b')],end('b'),books,'line_b');
  const c=compile([step('c')],end('c'),books,'line_c');
  books[1].worldSeedAllocation.exclusiveGroup='changed_after_compile';
  const result=allocate([b,c,a],['a','b','c','local'],ids);
  assert.deepEqual(result,{included:['b'],reserved:['a','a_child','b','c'],skipped:[
    {storylineId:'line_a',rootQuestId:'a',reason:'exclusive_group',group:'taken',questId:'a_child',occupiedBy:'local'},
    {storylineId:'line_c',rootQuestId:'c',reason:'exclusive_group',group:'free',questId:'c',occupiedBy:'b'},
  ]});
  assert.deepEqual(allocate([a,b,c],['c','a','b'],ids).included,['c']);
  assert.deepEqual(allocate([a,b,c],['a','c','b'],ids).included,['a','a_child']);
  assert.deepEqual(allocate([a,b],['a','b'],['b','a']).included,['b']);
  const clash=compile([step('a'),step('b',any('a'))],end('b'),books);
  assert.equal(allocate([clash],['a'],ids).skipped[0].occupiedBy,'a');
  assert.throws(()=>allocate([a],['b','c'],ids),/independent winners.*free/);
  const changed=compile([step('b')],end('b'),books,'revised');
  assert.throws(()=>allocate([a,changed],[],ids),/inconsistent group for a_child/);
});

test('duplicate ownership is rejected even on a losing draw, and invalid inputs never alter a later draw',()=>{
  const books=['a','b','c'].map(id=>quest(id));
  const line=(q,id)=>compile([step(q),step('c',any(q))],end('c'),books,id);
  const a=line('a','line_a'),b=line('b','line_b');
  assert.throws(()=>allocate([a,b],[],[]),/duplicate control of c/);
  assert.throws(()=>allocate([a,a],[],[]),/duplicate storyline/);
  assert.throws(()=>allocate([structuredClone(a)],[],[]),/recompile/);
  for (const bad of [null,{},['a','a'],[null],[' bad '],Array(1)]) {
    assert.throws(()=>allocate([a],bad,[]),TypeError);
    assert.throws(()=>allocate([a],[],bad),TypeError);
  }
  assert.deepEqual(allocate([],[],[]),{included:[],reserved:[],skipped:[]});
  const selected=Object.freeze(['a']),available=Object.freeze(['c','a']);
  const result=allocate([a],selected,available);
  result.included.length=0;
  assert.deepEqual(allocate([a],selected,available),{included:['a','c'],reserved:['a','c'],skipped:[]});
});
