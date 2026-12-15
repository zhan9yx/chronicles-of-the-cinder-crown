import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import { categories } from '../src/core/VoxelV3Standards.js';
import { scan } from '../scripts/engineering/lib/v3-inventory.mjs';
import { diagnose, levels, budgets, shellReady } from '../scripts/engineering/lib/v3-rules.mjs';
import { countMesh, pruneGround } from '../scripts/engineering/lib/v3-mesh.mjs';
import { surfaceClear } from '../scripts/engineering/lib/v3-evidence.mjs';
import { makeSchedule, summaryOf, brief } from '../scripts/engineering/lib/v3-plan.mjs';
import { outputPath } from '../scripts/engineering/scan-v3-remediation.mjs';

const sample=(kind,extra={})=>({kind,id:'example',name:'样板',size:[.4,.2,.25],minY:0,
  lod0:{vertices:1000,draws:1},lod1:{vertices:350,draws:1},shape:{tones:20,dominant:.25},...extra});
const codes=(kind,extra)=>diagnose(sample(kind,extra)).map(d=>d.code);
function verifySchedule(result) {
  const plan=makeSchedule(result),seen=[];
  for(const w of plan.waves) {
    const paths=new Set(),agents=new Set(),packs=new Set();
    assert.ok(w.assignments.length>0 && w.assignments.length<=10);
    for(const job of w.assignments) {
      assert.ok(!agents.has(job.agent) && !packs.has(job.packId));
      agents.add(job.agent); packs.add(job.packId);
      assert.ok(job.entries.length>0 && job.entries.length<=12);
      for(const path of job.writePaths) {
        const key=path.toLowerCase();
        assert.ok(!paths.has(key),key);
        paths.add(key);
      }
      seen.push(...job.entries.map(r=>r.id));
    }
  }
  assert.deepEqual(seen.sort(),result.rows.filter(r=>r.defects.some(d=>d.severity!==levels[2])).map(r=>r.id).sort());
  assert.deepEqual(plan,makeSchedule({...result,rows:result.rows.slice().reverse()}));
  return plan;
}

test('real Wave 01–02 full scan, three geometry baselines, actionable evidence and write sets',async()=>{
  const result=await scan({waves:'1-2'}),{rows}=result;
  assert.equal(rows.length,347);
  assert.equal(result.skipped.length,0);
  const byId=Object.fromEntries(rows.map(r=>[r.id,r]));
  const finding=(r,code,l=1)=>{
    const f=r.defects.find(d=>d.code===code);
    assert.equal(f?.severity,levels[l],r.id+' '+code);
    return f.metric;
  };
  const a=byId.c9_fpt_octagonal_auction_hall,b=byId.c6_guild_bounty_board_hall,c=byId.c9_cap_iv_brass_gear_clocktower;
  assert.deepEqual([a,b,c].map(r=>[r.lod0.vertices,r.lod1.vertices]),[[342836,134416],[231760,114304],[152620,68548]]);
  finding(a,'hub_vertex_budget_bloat',0);
  for(const r of [a,b]) {
    finding(r,'missing_shell_spec');finding(r,'baked_interior_coupling');
    finding(r,'fake_silhouette_or_boxiness');
  }
  assert.ok(finding(a,'fake_silhouette_or_boxiness').roofOnly);
  assert.equal(b.shape.front,.93071);
  assert.deepEqual(finding(b,'mirrored_exterior_repetition')[0].centersX,[48,172]);
  assert.equal(finding(c,'slope_foundation_gap').gap,.5025);
  finding(c,'mechanical_detail_review',2);
  assert.ok(!c.defects.some(d=>d.code==='fake_silhouette_or_boxiness'));
  finding(byId.c8_shop_furn_tailor_cutting_table,'missing_support_surface_meta');
  const refs=new Set();
  for(const r of rows) {
    assert.ok(!r.error,r.id);
    assert.ok(r.writePaths.length && r.writePaths.every(p=>existsSync(p)),r.id);
    if(r.packId.includes('deepwell_secret_floors')) {
      assert.ok(r.writePaths.some(p=>p.endsWith('/secretFloorVoxelEngine.js')));
    }
    for(const d of r.defects) {
      assert.ok(d.metric && d.threshold && d.fixActionZh && d.category===r.category);
      refs.add(d.skillRef);
    }
  }
  for(const ref of refs) {
    const [path,anchor]=ref.split('#');
    assert.ok(readFileSync(path,'utf8').includes('id="'+anchor+'"'));
  }
  const plan=verifySchedule(result);
  assert.ok(brief(result,plan,'plan.json').includes('plan.json'));
  assert.equal(summaryOf(rows).assets,347);
});

test('all 7 categories run on upgraded exemplars and old entries are counted separately',async()=>{
  const result=await scan({'all-v3':true,fast:true});
  assert.equal(result.rows.length+result.skipped.length,2661);
  assert.deepEqual(new Set(result.rows.map(r=>r.category)),new Set(categories));
  for(const id of ['c2_dish_feast_greyharbor_seafood_paella_pan','c4_eb_furn_moss_canopy_cradle_daybed',
    'c10_amb_forest_sika_deer','c7_apex_frostwing_icedrake','c1_flora_spring_blossom_cherry_tree',
    'c6_mhg_wep_frosthorn_greatsword','c11_veh_arched_merchant_wagon']) {
    const r=result.rows.find(r=>r.id===id);
    assert.ok(r?.lod0?.vertices>0 && !r.error && !r.lod1,id);
    if(r.rig) assert.deepEqual(r.rig.errors,[]);
    if(id==='c10_amb_forest_sika_deer' || id==='c11_veh_arched_merchant_wagon') {
      assert.equal(r.rig.footGap,0);
      assert.ok(!r.defects.some(d=>d.code.includes('grounding')));
    }
    if(r.category===categories[5]) assert.ok(!r.defects.some(d=>d.code==='avatar_socket_transform_gap'));
    if(r.shape.tones) assert.ok(r.shape.tones>=16);
  }
  const one=await scan({waves:'2',entry:'c9_fpt_octagonal_auction_hall',category:categories[0],
    pack:'pack_c9_grand_freeport_landmarks',severity:'P0',fast:true});
  assert.equal(one.rows.length,1);
  assert.deepEqual(one.rows[0].defects.map(d=>d.severity),[levels[0]]);
  await assert.rejects(scan({waves:'2-1'}));
  await assert.rejects(scan({severity:'P3'}));
  assert.throws(()=>outputPath('src/content/packs/example.md','.md'));
  assert.throws(()=>outputPath('docs/narrative_reference/example.md','.md'));
});

test('greedy count and ground pruning match production on odd, boundary and multi-material grids',()=>{
  for(let k=0;k<6;k++) {
    const g=new VoxelCraftGrid(17,12,15);
    for(let i=0;i<g.cells.length;i++) if((i*731+k)%19<9) g.cells[i]=(1+(i%2))*16777216+i%7;
    g.box(2,1,0,11,7,12,0xeeeeee);
    const copy=new VoxelCraftGrid(17,12,15);
    copy.cells.set(g.cells);
    assert.deepEqual(pruneGround(copy),g.pruneFloatingVoxels({policy:'ground'}));
    assert.deepEqual(g.cells,copy.cells);
    for(const lodStep of [1,2]) {
      const a=countMesh(g,{lodStep}),b=g.meshWithBakedAO({lodStep});
      for(const key of ['vertexCount','drawCalls','solidVoxels']) assert.equal(a.stats[key],b.stats[key]);
    }
  }
});

test('prop scale, tabletop contact, rug states, shell completeness and clearance',()=>{
  assert.deepEqual(codes(1,{}),[]);
  assert.deepEqual(new Set(codes(1,{minY:.1,dish:true,size:[1,.1,.2],shape:{tones:1,dominant:.99}})),
    new Set(['base_grounding_offset','monochrome_or_low_detail_density','prop_scale_anomaly']));
  const table={id:'desk',size:[1,.8,1],furnishing:{surfaceTopY:.8,supportRects:[{x:0,z:0,hx:.2,hz:.2}],
    interactionSockets:[{approachLocal:{position:{x:0,y:0,z:1}}}]}};
  assert.deepEqual(codes(2,table),[]);
  const g=new VoxelCraftGrid(10,14,10,{voxelSizeMeters:.1});
  g.box(0,0,0,9,7,9,0x123456);
  assert.ok(surfaceClear(g,table.furnishing,0));
  g.clear(4,7,4);
  assert.equal(surfaceClear(g,table.furnishing,0),false);
  table.furnishing.supportRects[0].x=.49;
  assert.ok(codes(2,table).includes('missing_support_surface_meta'));
  const rug={id:'wool_rug',size:[1,1,.2]};
  assert.ok(codes(2,rug).includes('rug_orientation_mismatch'));
  assert.deepEqual(codes(2,{...rug,furnishing:{rugState:'rolled'}}),[]);
  assert.ok(codes(2,{...rug,furnishing:{rugState:'rolled',role:'rug'}}).includes('rug_orientation_mismatch'));
  assert.deepEqual(codes(2,{...rug,size:[1,.02,.8]}),[]);
  const rect={x:0,z:0,hx:1,hz:1};
  const room={...rect,floorId:0,floorY:0,kind:'shop',ceiling:3,doors:[rect],windows:[],stairs:[]};
  assert.ok(shellReady({rooms:[room]}));
  assert.ok(!shellReady({rooms:[room]},2));
  assert.ok(!shellReady({rooms:[{...room,windows:undefined}]}));
});

test('rig, flora, wearable scale, vehicle and budget controls',()=>{
  const lod0={vertices:370000,draws:1};
  assert.deepEqual(codes(3,{rig:{errors:[],footGap:0}}),[]);
  assert.deepEqual(new Set(codes(3,{rig:{errors:['gap:tail'],footGap:.25},lod0})),
    new Set(['rig_or_clip_defect','creature_grounding_offset','creature_vertex_budget_bloat']));
  const tree={id:'oak_tree',size:[4,5,4],shape:{crownVoid:.4,trunkFill:.13},minY:-.16};
  assert.deepEqual(codes(4,tree),[]);
  assert.deepEqual(new Set(codes(4,{...tree,lod0,minY:0,shape:{crownVoid:.03,trunkFill:.04}})),
    new Set(['lollipop_canopy_boxiness','flora_slope_root_gap','flora_vertex_budget_bloat']));
  assert.deepEqual(codes(5,{}),[]);
  assert.ok(codes(5,{size:[.1,4,.2]}).includes('scale_or_aspect_anomaly'));
  assert.deepEqual(codes(6,{id:'wagon',size:[2,2,3],rig:{wheels:4,errors:[],footGap:0}}),[]);
  assert.ok(codes(6,{id:'wagon',rig:{wheels:3}}).includes('vehicle_grounding_or_wheel_gap'));
  assert.ok(codes(6,{id:'sailboat',size:[3,3,5]}).includes('vehicle_grounding_or_wheel_gap'));
  assert.deepEqual(codes(6,{id:'high_airship',tags:['airship'],size:[3,3,5],minY:-1}),[]);
  assert.ok(codes(6,{id:'clipper',tags:['seafaring'],size:[3,3,5]}).includes('vehicle_grounding_or_wheel_gap'));
  const doc=readFileSync('docs/voxel_v3_skills/00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md','utf8');
  for(const [tier,caps] of Object.entries(budgets)) assert.ok(doc.includes([tier,...caps.map(a=>a.join('/'))].join(' | ')));
});

test('shared paths across packs, overflow, severity priority and optional P2',()=>{
  const rows=Array.from({length:41},(_,i)=>({id:'row'+i,packId:i<25?'a':'pack'+i,
    writePaths:['src/content/packs/'+(i<=25?(i===25?'Shared':'shared'):i)+'.js'],
    tier:i===2?'major_landmark':'small_building',defects:[{severity:levels[i===40?2:i===39?0:1]}]}));
  const scan={rows,skipped:[]},plan=verifySchedule(scan);
  assert.equal(plan.waves[0].assignments[0].entries[0].id,'row39');
  assert.equal(plan.waves[0].assignments[1].entries[0].id,'row2');
  assert.equal(plan.scheduled,40);
  assert.equal(makeSchedule(scan,true).scheduled,41);
});

test('avatar display matrices and garment region clearances reject inconsistent metadata',()=>{
  const socket={socketId:'prop',parentBoneId:'hand.R',position:{x:0,y:.25,z:0},
    rotation:{x:0,y:0,z:0,w:1},localMatrix:[1,0,0,0,0,1,0,0,0,0,1,0,0,.25,0,1]};
  const item={assetType:'weapon_tool',sockets:[socket]};
  assert.deepEqual(codes(5,item),[]);
  socket.localMatrix[13]=1;
  assert.deepEqual(codes(5,item),['avatar_socket_transform_gap']);
  const garment={requiredBones:['neck'],bodyMask:['NECK'],shellOffsetMeters:.02,clearanceByRegion:{NECK:.02}};
  assert.deepEqual(codes(5,{assetType:'garment',garment}),[]);
  garment.clearanceByRegion.NECK=0;
  assert.deepEqual(codes(5,{assetType:'garment',garment}),['garment_clearance_gap']);
});
