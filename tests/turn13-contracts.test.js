import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readWaterLayout } from '../src/core/water/WaterLayout.js';
import { readStorylineSpec } from '../src/domain/quests/storyline/StorylineSpec.js';
import { checkFleet,checkDelta } from '../scripts/engineering/check-astra-fleet.mjs';
import first from '../docs/engineering/astra_turn10_fleet.json' with {type:'json'};
import second from '../docs/engineering/astra_turn10b_fleet.json' with {type:'json'};
import next from '../docs/engineering/astra_turn15_fleet.json' with {type:'json'};
import seats from '../docs/engineering/astra_turn13_fleet.json' with {type:'json'};

const pool={id:'basin',outlineXZ:[[-1,-1],[-1,1],[1,1],[1,-1]],bottomY:.25,levelY:.4,rimY:.5,waveM:.02};
const pour={id:'tap',kind:'pour',receiver:'basin',source:[0,.97,0],landingXZ:[.25,0],widthM:.06};
const sheet={...pour,kind:'cascade',id:'spill',spanXZ:[1,0],widthM:.6};
const jet={...pour,kind:'jet',id:'jet',source:[0,.35,0],apexY:1.2};
const layout=(p={},f={})=>readWaterLayout({version:2,pools:[{...pool,...p}],flows:[{...pour,...f}]});

test('water anchors preserve source, derive landing height from the selected pool and copy all vectors',()=>{
  const input=structuredClone({version:2,pools:[pool],flows:[pour,sheet,jet]});
  const result=readWaterLayout(input);
  input.flows[0].source[0]=14;
  assert.equal(result.flows[0].source[0],0);
  for (const flow of result.flows) assert.deepEqual(flow.target,[.25,.4,0]);
  assert.equal(layout({levelY:.44}).flows[0].target[1],.44);
  assert.throws(()=>result.pools[0].outlineXZ[0].reverse());
  assert.throws(()=>result.flows[1].spanXZ[0]=0);
});
test('buried water, overtopping crests, crossed outlines and stale receiver names fail at intake',()=>{
  for (const p of [{bottomY:.45},{rimY:.41},{waveM:-1},{levelY:NaN},
    {outlineXZ:[[0,0],[1,1],[1,0],[0,1]]},{outlineXZ:[[0,0],[1,0],[0,0]]}])
    assert.throws(()=>layout(p),/Water layout/);
  for (const f of [{receiver:'missing'},{id:'basin'},{kind:'surface'},{source:[0,.3,0]},
    {target:[0,.1,0]},{widthM:Infinity},{...jet,apexY:.4},{...sheet,spanXZ:[0,0]}])
    assert.throws(()=>layout({},f),/Water layout/);
});
test('stream radius and full sheet width must fit even at an off-centre landing',()=>{
  assert.throws(()=>layout({},{landingXZ:[.98,0]}),/landing/);
  assert.throws(()=>layout({},{...sheet,landingXZ:[.8,0]}),/landing/);
  assert.doesNotThrow(()=>layout({},{...sheet,landingXZ:[.8,0],spanXZ:[0,1]}));
});

const term=(questId,endingId='safe')=>({questId,endingId});
function story() {
  const nodes=Array.from({length:12},(_,i)=>({id:'part_'+i,questId:'quest_'+i,
    ...(i?{requiresAny:[[term('quest_'+(i-1))]]}:{})}));
  return {version:1,id:'coast',titleZh:'旧港的新航道',
    arcs:[0,4,8].map((i,k)=>({id:'arc_'+k,titleZh:['海图','封港','归来'][k],nodes:nodes.slice(i,i+4)})),
    finishes:[{id:'home',requiresAny:[[term('quest_11')]]}]};
}
test('three arcs can span twelve distinct quests, or refer to an existing series without copying its chapters',()=>{
  const input=story();
  const spec=readStorylineSpec(input);
  assert.equal(spec.arcs.flatMap(a=>a.nodes).length,12);
  assert.deepEqual(readStorylineSpec(spec),spec);
  const node=input.arcs[2].nodes[3];
  delete node.questId;
  node.seriesId='coast_series';
  node.requiresAny=[[term('quest_9'),term('quest_10')],[term('quest_10','expired')]];
  const changed=readStorylineSpec(input);
  assert.equal(changed.arcs[2].nodes[3].seriesId,'coast_series');
  assert.equal(spec.arcs[2].nodes[3].questId,'quest_11');
  assert.throws(()=>changed.arcs[2].nodes[3].requiresAny[0].pop());
});
test('storyline contract rejects ambiguous owners, duplicate predicates, accidental alternate roots and private labels',()=>{
  for (const patch of [{id:'part_2'},{questId:'quest_4'},{seriesId:'duplicate'},
    {delayHours:-1},{requiresAny:[]},{requiresAny:[[term('a'),term('a','expired')]]},
    {requiresAny:[[term('a'),term('b')],[term('b'),term('a')]]},{rewardId:'extra'}]) {
    const spec=story();
    Object.assign(spec.arcs[0].nodes[1],patch);
    assert.throws(()=>readStorylineSpec(spec));
  }
  const input=story();
  assert.throws(()=>readStorylineSpec({...input,titleZh:'隐藏幸运'}));
  assert.throws(()=>readStorylineSpec({...input,finishes:[]}));
  delete input.arcs[0].nodes[1].requiresAny;
  assert.throws(()=>readStorylineSpec(input),/root/);
});

test('Turn 13 assignments are complete, path-disjoint and selectable from the CLI',()=>{
  assert.equal(checkFleet(first,second,seats).size,120);
  for (const s of seats) {
    checkDelta(s.id,[...s.files,s.test],seats,true);
    assert.throws(()=>checkDelta(s.id,s.files,seats,true),/Missing/);
    assert.throws(()=>checkDelta(s.id,[seats[(seats.indexOf(s)+1)%seats.length].test]),/Outside/);
  }
  const cli=wave=>JSON.parse(execFileSync(process.execPath,
    ['scripts/engineering/check-astra-fleet.mjs','--wave',wave,'--json'],{encoding:'utf8'}));
  assert.deepEqual(cli('13'),seats);
  assert.deepEqual(cli('all'),[...first,...second,...seats,...next]);
  for (const file of ['src/contracts/Bad.js','src/core/water/../Bad.js','src/content/packs/Bad.js',
    'src/dev/showcase/Bad.js','pilot_3d/Bad.js',seats[0].files[0].toLowerCase()]) {
    const changed=structuredClone(seats);
    changed[1].files[1]=file;
    assert.throws(()=>checkFleet(first,second,changed));
  }
  const changed=structuredClone(seats);
  changed[0].test=second[0].test;
  assert.throws(()=>checkFleet(first,second,changed),/Shared/);
  assert.throws(()=>checkFleet(first,second,seats.slice(1)),/size/);
  assert.throws(()=>checkFleet(first,second,[{...seats[0],reasoningEffort:'low'},...seats.slice(1)]));
});

test('the immutable annotation batch, verbatim index and review assignments correspond one to one',()=>{
  const root='docs/review_annotations/batch_20261216_01';
  const raw=readFileSync(root+'.json','utf8').replaceAll('\r\n','\n');
  const batch=JSON.parse(raw);
  const sections=readFileSync(root+'_indexed.md','utf8').split(/^### /m).slice(1);
  const queue=JSON.parse(readFileSync(root+'_review.json','utf8'));
  assert.equal(queue.sourceSha256,createHash('sha256').update(raw).digest('hex'));
  assert.deepEqual([queue.items.length,batch.annotations.length,sections.length],[16,16,16]);
  assert.equal(new Set(queue.items.map(r=>r.annotationId)).size,16);
  assert.equal(queue.items.filter(r=>r.severity==='P0').length,12);
  for (const [i,a] of batch.annotations.entries()) {
    const r=queue.items[i];
    assert.deepEqual([r.number,r.annotationId,r.packId,r.targetId,r.severity],
      [i+1,a.id,a.packId,a.targetId,a.severity]);
    assert.ok(sections[i].includes(a.note) && sections[i].includes(a.id) && r.verify);
    assert.ok(r.sourceRefs.length);
    assert.deepEqual([...sections[i].matchAll(/`(src\/content\/packs\/[^\x60]+:\d+)`/g)].map(m=>m[1]),r.sourceRefs);
  }
  const all=[...queue.items,...queue.supplemental];
  assert.equal(new Set(all.map(r=>r.targetId)).size,25);
  for (const r of all) assert.ok(r.seats.length && r.seats.every(id=>seats.some(s=>s.id===id)));
});

test('published water and storyline examples use the executable protocols, and each work order matches its manifest',()=>{
  const read=f=>readFileSync('docs/'+f,'utf8');
  const example=f=>JSON.parse(read(f).split('~~~json\n')[1].split('~~~')[0]);
  const water=readWaterLayout(example('voxel_v3_skills/09_KINETICS_CLOTH_GLASS_AND_WATER.md'));
  assert.deepEqual(water.flows[0].target,[.25,.51,-.06]);
  const line=readStorylineSpec(example('world_bible/REGISTRY_AND_SESSION3.md'));
  assert.equal(line.arcs[1].nodes[0].delayHours,12);
  const orders=read('ASTRA_TURN13_WORKPACKAGES.md');
  for (const s of seats) {
    const table=orders.split('\n').find(row=>row.startsWith('| '+s.id+' | '));
    assert.ok([...s.files,s.test].every(path=>table.includes(path)));
    const spec=orders.split('### '+s.id+' ')[1].split('\n### ')[0];
    assert.ok(s.exports.every(name=>spec.includes(name+'(')));
  }
});
