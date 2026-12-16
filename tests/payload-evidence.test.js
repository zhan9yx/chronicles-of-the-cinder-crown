import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import { furnitureEntry } from '../src/core/asset_runtime/NextGenExemplarBuilders.js';
import { rackExample, hostSpec } from '../src/world/interaction/AtomicTemplates.js';
import { payloadEvidence } from '../scripts/engineering/lib/payload-evidence.mjs';
import { inspectEntry, run } from '../scripts/engineering/inspect-fused-assets.mjs';

const cli=new URL('../scripts/engineering/inspect-fused-assets.mjs',import.meta.url);
const rack={id:'display_rack',category:'furnishing',furnishingMeta:{functionalSlotType:'display_shelf'}};
const grid=(w=24,h=16,d=16)=>new VoxelCraftGrid(w,h,d,{voxelSizeMeters:.04});
const visual=(...children)=>({object3D:{children}});
const lattice=(g,origin=[0,0,0])=>new Map([['root',{g,origin}]]);
function shelf(loaded=false) {
  const g=grid();
  g.box(2,1,2,21,2,13,1);
  for (const x of [2,21]) g.box(x,3,2,x,13,13,1);
  if (loaded) g.box(9,3,6,14,8,9,1);
  return g;
}

const racks=[
  ['furnishings/hub_social_exhibits_and_life','c9_exh_carved_twinblade_rack',.224],
  ['cultures/morningstar_harvest_tourney','c4_ms_furn_heraldic_lance_armor_rack',.323],
  ['cultures/ironthorn_frostpass_garrison','c4_it_furn_halberd_shield_armory_stand',.288],
];
async function real(path,id) {
  const {pack}=await import('../src/content/packs/'+path+'/index.js');
  const entry=pack.entries.find(e=>e.id===id);
  assert.ok(entry,id);
  const row=inspectEntry(pack.packId,entry);
  assert.equal(row.error,undefined);
  return row;
}

for (const [path,id,top] of racks) test('real support and rendered occupancy at both LODs '+id,async()=>{
  const row=await real(path,id);
  assert.deepEqual(row.signals,['display','surface']);
  assert.equal(row.review,'check_separation');
  assert.equal(row.confidence,'medium');
  const {lod0,lod1,lodDifferences}=row.measurements;
  assert.deepEqual(lodDifferences,[]);
  assert.equal(lod0.supports.find(s=>s.source==='inferred').topM,top);
  assert.ok(lod1.voxelSizeM>lod0.voxelSizeM && lod1.rootCells<lod0.rootCells);
  for (const m of [lod0,lod1]) {
    assert.equal(m.protocol,'none');
    assert.equal(m.rootCells,m.meshCells);
    assert.ok(m.supports.some(s=>s.source==='declared' && s.supported>0 && s.contact===0));
    assert.ok(m.supports.some(s=>s.source==='inferred' && s.supported>s.contact && s.contact>0 && s.raised>0 && s.above>s.contact));
    assert.deepEqual(m.parts,[]);
  }
});

test('an empty rack with side posts and two shelves has no stock between them',()=>{
  const g=shelf();
  g.box(2,11,2,21,12,13,1);
  const row=payloadEvidence(rack,visual(),lattice(g));
  assert.deepEqual(Object.keys(row),['id','signals','measurements','confidence','review']);
  assert.deepEqual(row.measurements.supports.map(s=>[s.topM,s.above]),[[.08,0],[.48,0]]);
  assert.equal(row.review,'insufficient_evidence');
  assert.equal(row.confidence,'none');
});

test('fixed trim, floating islands, a suggestive name and a single mesh cannot establish stock',()=>{
  const g=shelf();
  g.box(8,3,5,14,3,9,2);
  g.box(9,7,6,12,9,9,3);
  for (const x of [6,10,14]) g.set(x,8,8,3);
  const node={name:'goods',geometry:{},userData:{fixed:true}};
  const row=payloadEvidence({id:'chest_rack',category:'prop'},visual(node),lattice(g));
  assert.equal(row.measurements.parts[0].role,'fixed');
  assert.equal(row.measurements.supports[0].raised,0);
  assert.equal(row.review,'insufficient_evidence');
  assert.equal(row.confidence,'none');
  assert.equal(payloadEvidence(rack,visual(node),new Map()).measurements.reason,'missing_root_grid');
  assert.equal(payloadEvidence(rack,visual(),lattice(grid())).measurements.reason,'empty_root_grid');
});

test('the survey borrows its inputs and uses occupancy alone across palette and material changes',()=>{
  const g=shelf(true),before=g.cells.slice(),h=visual();
  h.dispose=()=>assert.fail('borrowed handle disposed');
  const a=payloadEvidence(rack,h,lattice(g));
  assert.deepEqual(g.cells,before);
  assert.equal(a.review,'check_separation');
  g.box(9,3,6,14,8,9,0xbb2255,'paint');
  const bucket=k=>({name:'voxel_craft_'+k,materialKey:k,geometry:{}});
  assert.deepEqual(payloadEvidence(rack,visual(bucket('paint'),bucket('matte_voxel')),lattice(g)),a);
});

test('declared local support uses occupied bounds, minY and a quarter metre of headroom',()=>{
  const g=shelf();
  const meta={supportsClutter:true,surfaceTopY:.48,supportRects:[{x:0,z:0,hx:.08,hz:.08}]};
  const h={...visual(),bounds:{min:{y:.4}}};
  const measure=()=>payloadEvidence({...rack,furnishingMeta:meta},h,lattice(g)).measurements.supports[0];
  g.box(4,3,4,7,6,8,1);
  g.box(10,10,6,13,11,9,1);
  assert.deepEqual(measure(),{source:'declared',topM:.48,xz:[10,6,13,9],supported:16,contact:0,above:0,raised:0});
  g.box(10,3,6,11,5,7,1);
  assert.equal(measure().above,12);
  assert.equal(measure().contact,4);
});

test('independent stock needs a distinct rendered node, with offsets in the common lattice',()=>{
  const grids=lattice(shelf(),[-12,-1,-8]),box=grid(4,4,4);
  box.box(0,0,0,3,3,3,1);
  const part={g:box,origin:[-2,2,-2]};
  grids.set('parcel',part);
  const node={name:'parcel',children:[{geometry:{}}]};
  const row=payloadEvidence(rack,visual(node),grids);
  assert.equal(row.review,'separate_geometry');
  assert.deepEqual(row.measurements.parts[0].grid,{solid:64,above:64,overlap:0});
  for (const h of [visual(),visual({name:'parcel'}),visual(node,{...node})]) {
    assert.equal(payloadEvidence(rack,h,grids).review,'insufficient_evidence');
  }
  part.origin[1]--;
  assert.equal(payloadEvidence(rack,visual(node),grids).measurements.parts[0].grid.overlap,16);
  assert.equal(payloadEvidence(rack,visual(node),grids).review,'insufficient_evidence');
  part.origin[0]+=40;
  assert.equal(payloadEvidence(rack,visual(node),grids).measurements.parts[0].grid.above,0);
});

test('a portable item, a display declaration and an unrelated control have different implications',()=>{
  const {rack:host,prop}=rackExample(),grids=lattice(shelf(true));
  const item=payloadEvidence({id:'parcel',category:'prop',...prop},visual(),grids);
  assert.equal(item.review,'independent_item');
  const declared=payloadEvidence({...rack,...host},visual(),grids);
  assert.deepEqual(declared.signals,[]);
  assert.equal(declared.measurements.protocol,'host');
  assert.equal(declared.review,'check_separation');
  const control={id:'lever',kind:'control',at:[0,0,0],socket:'front'};
  const unrelated=payloadEvidence({...rack,...host,atomicSpec:hostSpec(control)},visual(),grids);
  assert.deepEqual(unrelated.signals,['display']);
  assert.throws(()=>payloadEvidence({...rack,atomicSpec:hostSpec()},visual(),grids),/empty ports/);
});

test('real twenty-drawer cabinet exposes moving parts only in its interactive build',async()=>{
  const row=await real('furnishings','c1_furn_apothecary_herb_drawer_cabinet');
  assert.equal(row.review,'articulated_storage');
  assert.ok(row.signals.includes('verify_compartments'));
  const {interactive,lod0,lod1}=row.measurements;
  assert.equal(interactive.parts.filter(p=>p.role==='joint' && p.separable).length,20);
  assert.equal(interactive.slots,20);
  assert.deepEqual(interactive.missingNodes,[]);
  for (const m of [lod0,lod1]) {
    assert.equal(m.missingNodes.length,20);
    assert.equal(m.supports[0].above,0);
  }
});

test('validated storage nodes are host parts even with no inspection grid',()=>{
  const cabinet=furnitureEntry(),h=cabinet.buildVisual();
  try {
    const row=payloadEvidence(cabinet,h,new Map());
    assert.equal(row.review,'articulated_storage');
    assert.deepEqual(row.measurements.ports.map(p=>p.node),['upper','lower']);
    assert.deepEqual(row.signals,[]);
    assert.equal(payloadEvidence(cabinet,visual(),new Map()).review,'insufficient_evidence');
  } finally {
    for (const mesh of h.object3D.children) {
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
  }
});

test('a real chest-shaped creature and policy routes never enter a furniture build',async()=>{
  const mimic=await real('monsters','c2_mon_treasure_chest_hermit_mimic');
  assert.equal(mimic.measurements.excluded,'creature');
  for (const [pack,id,route] of [
    ['pack_c7_race_facial_expressions','face_rack','avatar_expression'],
    ['fixtures','c1_settle_planner_chest','layout'],
    ['fixtures','c1_weather_display_rack','weather_fx'],
  ]) {
    const row=inspectEntry(pack,{...rack,id,buildVisual:()=>assert.fail('nonphysical build')});
    assert.equal(row.review,'excluded');
    assert.equal(row.measurements.route,route);
    assert.deepEqual(row.signals,[]);
  }
});

test('a bespoke distant mesh supersedes the source grid, with no stale near children',()=>{
  const disposed=[];
  const row=inspectEntry('fixtures',{...rack,buildVisual(ctx) {
    const {lodLevel}=ctx;
    ctx.inspectGrid(shelf());
    if (lodLevel) ctx.inspectMeshGrid(shelf(true),'root',[0,0,0],1);
    const h=lodLevel?visual():visual({name:'bundle',geometry:{},userData:{itemId:'parcel'}});
    return {...h,dispose:()=>disposed.push(lodLevel)};
  }});
  assert.deepEqual(disposed,[0,1]);
  assert.equal(row.review,'check_lod');
  assert.equal(row.measurements.lod0.review,'separate_geometry');
  assert.equal(row.measurements.lod1.review,'check_separation');
  assert.ok(row.measurements.lodDifferences.includes('parts'));
});

test('release on inspection failure, late build failure and successful interactive build',()=>{
  for (const fail of ['invalid','throw','none']) {
    const disposed=[];
    const row=inspectEntry('fixtures',{...rack,kineticParts:[{node:'wheel'}],buildVisual({lodLevel}) {
      if (fail==='throw' && lodLevel===1) throw Error('far failed');
      return {object3D:fail==='invalid'?null:{children:[]},dispose:()=>disposed.push(lodLevel)};
    }});
    assert.deepEqual(disposed,fail==='none'?[0,1,undefined]:[0]);
    if (fail==='none') assert.equal(row.error,undefined);
    else assert.match(row.error,fail==='invalid'?/LOD0 Missing visual root/:/LOD1 far failed/);
  }
});

test('CLI requires one selector, rejects scheduling output, unknown IDs and duplicates',async()=>{
  for (const args of [[],['--all','--entry','x'],['--entry',''],['--all','--emit-plan','file']]) {
    await assert.rejects(run(args,()=>assert.fail('unexpected scan')),/Use --entry|Unknown option/);
  }
  await assert.rejects(run(['--entry','absent'],()=>[]),/Unknown asset/);
  await assert.rejects(run(['--all'],()=>[{id:'a'},{id:'a'}]),/Duplicate/);
});

test('all-mode JSON preserves other rows and exits nonzero after a build failure',()=>{
  const script=`
    import {run,inspectEntry} from '${cli.href}';
    await run(['--all','--json'],()=>[
      inspectEntry('p',{id:'story',category:'narrative'}),
      inspectEntry('p',{id:'broken',buildVisual(){throw Error('bad build')}}),
    ]);`;
  const child=spawnSync(process.execPath,['--input-type=module','-e',script],{encoding:'utf8'});
  assert.equal(child.status,1,child.stderr);
  assert.equal(child.stderr,'');
  const {summary,rows}=JSON.parse(child.stdout);
  assert.equal(summary.assets,2);
  assert.equal(summary.errors,1);
  assert.match(rows[0].error,/LOD0 bad build/);
  assert.equal(rows[1].review,'excluded');
});

test('real CLI selects a single asset by ID and writes just JSON to stdout',()=>{
  const id=racks[0][1];
  const child=spawnSync(process.execPath,[fileURLToPath(cli),'--entry',id,'--json'],{encoding:'utf8'});
  assert.equal(child.status,0,child.stderr);
  assert.equal(child.stderr,'');
  const row=JSON.parse(child.stdout);
  assert.equal(row.id,id);
  assert.equal(row.review,'check_separation');
  assert.ok(row.measurements.lod1.meshCells>0);
});
