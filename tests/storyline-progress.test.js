import test from 'node:test';
import assert from 'node:assert/strict';
import { QuestJournal } from '../src/domain/quests/QuestJournal.js';
import { QuestWorldBinder } from '../src/domain/quests/seed/QuestWorldBinder.js';
import { applyConsequences } from '../src/domain/quests/seed/QuestConsequences.js';
import { readStorylineSpec } from '../src/domain/quests/storyline/StorylineSpec.js';
import { storylineProgress } from '../src/domain/quests/storyline/StorylineProgress.js';
import { projectStoryline } from '../src/domain/quests/storyline/StorylineJournal.js';

const term = (questId, endingId) => ({questId, endingId});
const snapshot = (patch = {}) => ({hour:30, outcomes:{}, declines:{}, discovered:[], ...patch});
const outcome = (key, endingId, hour) => ({topology:'standalone', instance:key+'_0', region:'wilderness',
  endingId, hour, status:endingId === 'expired' ? 'expired' : 'completed', hook:null});
const refusal = (key,hour) => ({instance:key+'_0',hour});
const delivered = {message:outcome('message','delivered',1)};
const parallel = {...delivered, pilot:outcome('pilot','hired',3), repairs:outcome('repairs','dry',6)};
const licensed = {...delivered, permit:outcome('permit','stamped',4)};

// Explicit WP-13N handoff. The three independent jobs can overlap. Either
// a permit, both dock jobs, or a missed delivery can lead to the old series.
function ferry() {
  const start = [[term('message','delivered')]];
  const spec = readStorylineSpec({version:1,id:'ferry',titleZh:'停航的那一季',arcs:[
    {id:'shore', titleZh:'岸上的人', nodes:[
      {id:'letter',questId:'message'},
      {id:'papers',questId:'permit',requiresAny:start,delayHours:2},
      {id:'recruit',questId:'pilot',requiresAny:start},
      {id:'yard',questId:'repairs',requiresAny:start},
    ]},
    {id:'channel',titleZh:'试航那天',nodes:[
      {id:'crossing',seriesId:'trials',delayHours:12,requiresAny:[
        [term('pilot','hired'),term('repairs','dry')],[term('permit','stamped')],[term('message','expired')],
      ]},
    ]},
  ], finishes:[
    {id:'refused',requiresAny:[[term('message','declined')]]},
    {id:'stranded',requiresAny:[[term('trial','grounded')],[term('trial','declined')],[term('south','declined')]]},
    {id:'passage',requiresAny:[[term('north','landed')],[term('south','landed')]]},
    {id:'missed',requiresAny:[[term('south','expired')]]},
  ]});
  const [shore,channel] = spec.arcs;
  const [letter,papers,recruit,yard] = shore.nodes;
  const single = (node,...endings) => ({...node,arcId:shore.id,entryQuestId:node.questId,
    questIds:[node.questId],exits:endings.map(ending => term(node.questId,ending))});
  return {spec,rootQuestId:'message',nodes:[
    single(letter,'delivered','expired','declined'),single(papers,'stamped'),
    single(recruit,'hired'),single(yard,'dry'),
    {...channel.nodes[0],arcId:channel.id,entryQuestId:'trial',questIds:['trial','north','south'],exits:[
      term('trial','grounded'),term('trial','declined'),term('north','landed'),
      term('south','landed'),term('south','expired'),term('south','declined'),
    ]},
  ]};
}
const plan = ferry();
const recover = patch => storylineProgress(plan,snapshot(patch));

function chapter(key,endingId,hour) {
  const binder = new QuestWorldBinder({quests:{journal:new QuestJournal()}});
  const q = {id:key,seriesSpec:{seriesId:'trials',seriesTitleZh:'风浪里的渡船',
    chapterIndex:key === 'trial' ? 1 : 2,totalChapters:2}};
  if (endingId === 'expired') q.timeLimitSpec = {urgencyLabelZh:'涨潮之前'};
  applyConsequences(binder,{q,instance:key+'_0',region:'wilderness',deadlineHour:hour},endingId,hour,{});
  return binder.aftermath.outcomes[key];
}

function rejected(result, reason) {
  assert.equal(result.ok,false);
  assert.equal(result.reason,reason);
  for (const key of ['ready','waiting','finishId','seen']) assert.equal(Object.hasOwn(result,key),false);
}

test('only the unvisited root is initially eligible, regardless of unrelated history', () => {
  const result = recover({hour:0,discovered:['elsewhere'],outcomes:{elsewhere:{hour:99}},declines:{other:{}}});
  assert.deepEqual(result,{state:'unseen',finishId:null,ready:['message'],waiting:[],seen:[]});
  assert.equal(projectStoryline(plan,result,{journalRows:[{questId:'message',title:'误投的信'}]}),null);
  assert.deepEqual(recover({discovered:['message','elsewhere','message']}),
    {state:'active',finishId:null,ready:[],waiting:[],seen:['message']});
});

test('same-arc jobs open together and a seen job never gets a second offer', () => {
  assert.deepEqual(recover({outcomes:delivered,hour:1,discovered:['message']}),{
    state:'active',finishId:null,ready:['pilot','repairs'],waiting:[{nodeId:'papers',untilHour:3}],seen:['message'],
  });
  assert.deepEqual(recover({outcomes:delivered,hour:3,discovered:['pilot']}).ready,['permit','repairs']);
  assert.deepEqual(recover({outcomes:delivered,hour:3}).seen,[]);
});

test('a new arc waits for the latest AND receipt, then the earliest satisfied OR, including fractional hours', () => {
  const wait = untilHour => [{nodeId:'crossing',untilHour}];
  assert.deepEqual(recover({outcomes:{...delivered,pilot:parallel.pilot},hour:8}).waiting,[]);
  assert.deepEqual(recover({outcomes:parallel,hour:17.999}).waiting,wait(18));
  assert.deepEqual(recover({outcomes:parallel,hour:18}).ready,['permit','trial']);
  const outcomes = {...parallel,permit:outcome('permit','stamped',4.25)};
  assert.deepEqual(recover({outcomes,hour:16.249}).waiting,wait(16.25));
  assert.deepEqual(recover({outcomes,hour:16.25}).ready,['trial']);
  assert.deepEqual(recover({outcomes:{...parallel,permit:outcome('permit','stamped',10)},hour:17}).waiting,wait(18));
});

test('permanent refusal is a terminal fact only for the declared quest', () => {
  assert.deepEqual(recover({declines:{message:refusal('message',0)},hour:0,discovered:['message']}),
    {state:'finished',finishId:'refused',ready:[],waiting:[],seen:['message']});
  rejected(recover({outcomes:delivered,declines:{pilot:refusal('pilot',4)}}),'conflicting_history');
  rejected(recover({outcomes:{message:outcome('message','declined',1)}}),'conflicting_history');
  rejected(recover({outcomes:delivered,declines:{message:refusal('message',0)}}),'conflicting_history');
});

test('a temporary decline is never an exit and reopens exactly at the absolute reoffer hour', () => {
  const declines = {message:{...refusal('message',2),reofferAt:7.5}};
  const saved = snapshot({declines,discovered:['message'],hour:7.499});
  assert.deepEqual(storylineProgress(plan,saved),{state:'active',finishId:null,seen:['message'],
    ready:[],waiting:[{nodeId:'letter',untilHour:7.5}]});
  assert.deepEqual(recover({...saved,hour:7.5}).ready,['message']);
  assert.deepEqual(recover({...saved,hour:50}).ready,['message']);
  for (const reofferAt of [null,1,2,Infinity,'7']) {
    rejected(recover({declines:{message:{...refusal('message',2),reofferAt}}}),'invalid_reoffer');
  }
});

test('expiry uses the exact exit and hour, never a generic failure or an inferred timeout', () => {
  const outcomes = {message:outcome('message','expired',0)};
  assert.deepEqual(recover({outcomes,hour:11.99}).waiting,[{nodeId:'crossing',untilHour:12}]);
  assert.deepEqual(recover({outcomes,hour:12}).ready,['trial']);
  const series = {...outcomes,trial:chapter('trial','continue',12)};
  assert.deepEqual(recover({outcomes:series}).ready,[]);
  assert.equal(recover({outcomes:{...series,south:chapter('south','expired',20)}}).finishId,'missed');
  rejected(recover({outcomes:{...series,north:chapter('north','expired',20)}}),'conflicting_history');
  rejected(recover({outcomes:{message:{...outcomes.message,status:'completed'}}}),'conflicting_history');
});

test('an early series exit or a late chapter ends the line without opening parallel jobs', () => {
  const early = {...licensed,trial:chapter('trial','grounded',16)};
  assert.deepEqual(recover({outcomes:early}),{state:'finished',finishId:'stranded',ready:[],waiting:[],seen:[]});
  const outcomes = {...licensed,trial:chapter('trial','continue',16)};
  assert.deepEqual(recover({outcomes,discovered:['trial','south']}).ready,['pilot','repairs']);
  assert.equal(recover({outcomes:{...outcomes,north:chapter('north','landed',18)}}).finishId,'passage');
  assert.equal(recover({outcomes,declines:{south:refusal('south',20)}}).finishId,'stranded');
  const declines = {south:{...refusal('south',20),reofferAt:31}};
  assert.deepEqual(recover({outcomes,declines}).waiting,[{nodeId:'crossing',untilHour:31}]);
  assert.deepEqual(recover({outcomes,declines,hour:31}).ready,['pilot','repairs']);
});

test('mutually exclusive chapters, exit plus later chapter, and reverse causality fail closed', () => {
  const trial = chapter('trial','continue',18), north = chapter('north','landed',20);
  for (const records of [
    {trial,north,south:chapter('south','landed',21)},
    {trial:chapter('trial','grounded',18),north},
    {trial,north:{...north,hour:17}}, {trial,north:{...north,seriesId:'other'}},
    {trial,north:{...north,chapterIndex:1}}, {trial:{...trial,hour:15}},
  ]) rejected(recover({outcomes:{...licensed,...records}}),'conflicting_history');
  rejected(recover({outcomes:{...licensed,trial:chapter('trial','grounded',18)},
    declines:{south:refusal('south',19)}}),'conflicting_history');
  rejected(recover({outcomes:{message:outcome('message','expired',2)},discovered:['pilot']}),'conflicting_history');
});

test('legacy omissions and orphaned evidence cannot unlock or silently restart a story', () => {
  for (const patch of [
    {outcomes:undefined}, {declines:undefined}, {discovered:undefined}, {hour:undefined},
    {declines:{message:{instance:'message_0'}}}, {outcomes:{message:{endingId:'delivered'}}},
    {outcomes:{message:{hour:2}}}, {discovered:['message','pilot']},
    {outcomes:{permit:licensed.permit}}, {outcomes:{...licensed,south:chapter('south','landed',18)}},
    {outcomes:licensed,discovered:['south']},
  ]) rejected(recover(patch),'missing_evidence');
});

test('malformed snapshots, contradictory receipts and ambiguous finishes return no partial schedule', () => {
  for (const hour of [Infinity,NaN,'3',-1]) rejected(recover({hour}),'invalid_snapshot');
  rejected(recover({discovered:[null]}),'invalid_snapshot');
  for (const row of [{hour:31},{hour:NaN},{endingId:'unknown'},{questId:'pilot'}]) {
    rejected(recover({outcomes:{message:{...delivered.message,...row}}}),'conflicting_history');
  }
  const bad = structuredClone(plan);
  bad.spec.finishes.push({id:'another',requiresAny:[[term('message','declined')]]});
  rejected(storylineProgress(bad,snapshot({declines:{message:refusal('message',1)}})),'conflicting_history');
});

test('reject malformed handoffs before reading the ledger', () => {
  for (const damage of [
    p => {p.rootQuestId = 'pilot';}, p => {p.nodes.reverse();},
    p => {p.nodes[4].questIds.push('pilot');}, p => {p.nodes[0].exits.pop();},
    p => {p.nodes[0].exits.push(term('other','lost'));}, p => {p.nodes[1].delayHours = 0;},
    p => {p.nodes[1].requiresAny = [[term('message','expired')]];},
  ]) {
    const copy = structuredClone(plan);
    damage(copy);
    assert.throws(() => storylineProgress(copy,snapshot()),TypeError);
  }
});

test('a twelve-quest, three-arc save replays identically without editing the ledger or issuing rewards', () => {
  const nodes = Array.from({length:12}, (_,i) => ({id:'part_'+i,questId:'stop_'+i,
    ...(i ? {requiresAny:[[term('stop_'+(i-1),'safe')]]} : {})}));
  const spec = readStorylineSpec({version:1,id:'mail_run',titleZh:'沿河送信',
    arcs:[0,4,8].map((i,k) => ({id:'arc_'+k,titleZh:['上游','过闸','入海'][k],nodes:nodes.slice(i,i+4)})),
    finishes:[{id:'home',requiresAny:[[term('stop_11','safe')]]}]});
  const route = {spec,rootQuestId:'stop_0',nodes:spec.arcs.flatMap(arc => arc.nodes.map(node =>
    ({...node,arcId:arc.id,entryQuestId:node.questId,questIds:[node.questId],exits:[term(node.questId,'safe')]})))};
  const saved = snapshot({claimed:['scenario_stop_0']});
  for (const [i,node] of nodes.entries()) {
    assert.deepEqual(storylineProgress(route,saved).ready,[node.questId]);
    saved.discovered.push(node.questId);
    saved.outcomes[node.questId] = outcome(node.questId,'safe',i);
  }
  const raw = JSON.stringify(saved), original = structuredClone(route);
  const complete = {state:'finished',finishId:'home',ready:[],waiting:[],seen:[...saved.discovered]};
  assert.deepEqual(storylineProgress(route,saved),complete);
  assert.equal(JSON.stringify(saved),raw);
  for (let i = 0; i < 2; i++) {
    const restored = JSON.parse(raw);
    restored.outcomes = Object.fromEntries(Object.entries(restored.outcomes).reverse());
    restored.discovered.reverse();
    assert.deepEqual(storylineProgress(route,restored),complete);
  }
  assert.deepEqual(route,original);
});

test('the real binder rolls over at 100 pages without erasing outcomes or allowing a second entry', () => {
  const binder = new QuestWorldBinder({quests:{journal:new QuestJournal()}});
  const q = {id:'message',title:'未送达的信',timeLimitSpec:{urgencyLabelZh:'天黑之前'}};
  const run = {q,deadlineHour:9,region:'wilderness',instance:'message_0'};
  applyConsequences(binder,run,'delivered',1,{});
  binder.recordPage({journalZh:'信已经交到她手里。'},run);
  const pages = Array.from({length:105},(_,i) => ({questId:'pilot',title:'请领航员',journalZh:'第'+i+'条记录'}));
  for (const page of pages) binder.recordPage({journalZh:page.journalZh},{q:{id:'pilot',title:page.title}});
  assert.equal(binder.journal.length,100);
  assert.ok(binder.journal.every(row => row.questId === 'pilot'));
  const progress = recover({outcomes:binder.aftermath.outcomes,discovered:['message','pilot']});
  assert.deepEqual(progress.ready,['permit','repairs']);
  assert.deepEqual(progress.seen,['message','pilot']);
  for (const journalRows of [binder.journal,pages]) {
    const view = projectStoryline(plan,progress,{journalRows});
    assert.deepEqual(view.arcs[0].rows,pages.slice(-journalRows.length));
  }
});

test('different readers see only their own visited pages and arc titles, in editorial order', () => {
  const outcomes = {...licensed,trial:chapter('trial','continue',16),south:chapter('south','landed',19)};
  const letter = {questId:'message',title:'谁接了信',status:'completed',journalZh:'她收好了信。'};
  const crossing = {questId:'south',title:'南岸',status:'completed',journalZh:'船在南岸靠了岸。'};
  const journalRows = [
    {...crossing,endingId:'landed',conditions:[{private:true}],seriesId:'trials',totalChapters:2},
    {questId:'north',title:'不曾去过的北岸',status:'completed'},
    {...letter,instance:'message_0',hook:'secret',requiresAny:plan.nodes[4].requiresAny,
      position:[1,2,3],compassHintZh:'荒野 35，45',regionId:'wilderness',rewardId:'token'},
    {questId:'permit',title:'渡船文书',visible:false}, {questId:'outside',title:'别处的事'},
  ];
  const first = recover({outcomes,discovered:['message','permit','south','outside']});
  const second = recover({outcomes,discovered:['message']});
  const view = projectStoryline(plan,first,{journalRows});
  assert.deepEqual(view,{titleZh:'停航的那一季',state:'finished',arcs:[
    {titleZh:'岸上的人',rows:[letter]},{titleZh:'试航那天',rows:[crossing]},
  ]});
  assert.deepEqual(projectStoryline(plan,second,{journalRows}).arcs,[{titleZh:'岸上的人',rows:[letter]}]);
  assert.equal(projectStoryline(plan,recover({outcomes}),{journalRows}),null);
  assert.equal(projectStoryline(plan,first,{journalRows:[]}),null);
  assert.equal(projectStoryline(plan,first,{journalRows:[journalRows[1],journalRows[3]]}),null);
  view.arcs[0].rows[0].title = '改写';
  assert.equal(journalRows[2].title,letter.title);
});

test('reading the actual journal preserves tracking, lead text, archive and row order', () => {
  const log = new QuestJournal();
  log.recordLead({questId:'message',instance:'message_0',title:'口信',sourceSummaryZh:'她在找妹妹。'});
  log.close('message_0','completed',{journalZh:'妹妹已经回来了。'});
  log.accept({questId:'pilot',instance:'pilot_0',title:'领航员',objectiveZh:'去码头找人'});
  log.accept({questId:'repairs',instance:'repairs_0',title:'修船',objectiveZh:'找到漏水处'});
  log.recordLead({questId:'permit',instance:'permit_0',title:'行船许可',sourceSummaryZh:'去找港务官。'});
  assert.ok(log.trackQuest('repairs'));
  const before = log.serialize();
  const journalRows = [...log.archive,...log.rows.values()];
  const progress = recover({outcomes:delivered,discovered:journalRows.map(r => r.questId)});
  const view = projectStoryline(plan,progress,{journalRows});
  assert.deepEqual(view.arcs[0].rows.map(row => row.status),['completed','active','active','lead']);
  assert.equal(view.arcs[0].rows[3].sourceSummaryZh,'去找港务官。');
  assert.equal(view.arcs[0].rows[2].objectiveZh,'找到漏水处');
  assert.deepEqual(log.serialize(),before);
  assert.equal(log.trackedQuestId,'repairs');
});

test('a malformed visible record cannot relay objects, private copy or an arbitrary status', () => {
  const progress = recover({discovered:['message']});
  for (const patch of [{journalZh:{endingId:'secret'}},{title:'世界种子'},{status:'hidden_branch'}]) {
    const journalRows = [{questId:'message',title:'口信'},{questId:'message',...patch}];
    assert.deepEqual(projectStoryline(plan,progress,{journalRows}),{ok:false,reason:'invalid_journal'});
  }
  const invalid = recover({outcomes:{pilot:parallel.pilot}});
  assert.deepEqual(projectStoryline(plan,invalid,{journalRows:[]}),{ok:false,reason:'invalid_progress'});
});

test('decline time starts a downstream delay, and a finish suppresses outstanding clocks and offers', () => {
  const branch = structuredClone(plan);
  branch.spec.finishes.shift();
  branch.spec.arcs[1].nodes[0].requiresAny.push([term('message','declined')]);
  branch.nodes[4].requiresAny = branch.spec.arcs[1].nodes[0].requiresAny;
  const saved = snapshot({hour:14,declines:{message:refusal('message',2.5)}});
  assert.deepEqual(storylineProgress(branch,saved).waiting,[{nodeId:'crossing',untilHour:14.5}]);
  assert.deepEqual(storylineProgress(branch,{...saved,hour:14.5}).ready,['trial']);
  const outcomes = {...licensed,trial:chapter('trial','grounded',16)};
  const declines = {repairs:{...refusal('repairs',4),reofferAt:50}};
  assert.deepEqual(recover({outcomes,declines}),
    {state:'finished',finishId:'stranded',ready:[],waiting:[],seen:[]});
});

test('instance collisions or accessor-backed evidence cannot create another fact or run external code', () => {
  const pilot = {...parallel.pilot,instance:delivered.message.instance};
  rejected(recover({outcomes:{...delivered,pilot}}),'conflicting_history');
  rejected(recover({outcomes:delivered,declines:{pilot:{instance:pilot.instance,hour:4,reofferAt:9}}}),
    'conflicting_history');
  let calls = 0;
  const getter = {get() { calls++; return 'private'; }};
  const message = Object.defineProperty({...delivered.message},'endingId',getter);
  rejected(recover({outcomes:{message}}),'missing_evidence');
  rejected(recover({outcomes:Object.defineProperty({},'message',getter)}),'missing_evidence');
  const progress = recover({discovered:['message']});
  const row = Object.defineProperty({questId:'message',title:'口信'},'journalZh',getter);
  assert.deepEqual(projectStoryline(plan,progress,{journalRows:[row]}),{ok:false,reason:'invalid_journal'});
  const hidden = Object.defineProperty({questId:'message',title:'口信'},'visible',getter);
  assert.equal(projectStoryline(plan,progress,{journalRows:[hidden]}),null);
  assert.equal(calls,0);
  assert.deepEqual(recover({outcomes:delivered}).ready,['permit','pilot','repairs']);
});
