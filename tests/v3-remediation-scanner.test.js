import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import { categories } from '../src/core/VoxelV3Standards.js';
import { polishPlan } from '../scripts/engineering/lib/v3-polish.mjs';
import { visualEvidence } from '../scripts/engineering/lib/v3-visual.mjs';
import { axialPinches } from '../scripts/engineering/lib/v3-anatomy.mjs';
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
      if (job.entries.some(e=>['medium_building','major_landmark'].includes(e.tier)))
        assert.equal(job.entries.length,1);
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
  // Compare every measured LOD with the live builder. LA03/07/10 have
  // replaced the W13 meshes. The budget and geometry gates below still apply.
  for(const [row,folder] of [[a,'grand_freeport_landmarks'],[b,'guild_and_frontier_halls'],
    [c,'grand_capital_core_plazas']]) {
    const {pack}=await import(`../src/content/packs/buildings_civic/${folder}/index.js`);
    const entry=pack.entries.find(e=>e.id===row.id);
    for(const lodLevel of [0,1]) {
      const h=entry.buildVisual({lodLevel});
      try {assert.equal(h.stats.vertexCount,row['lod'+lodLevel].vertices);}
      finally {h.dispose();}
    }
  }
  // After the 0.0625m unified-standard mastercraft restoration, verify each landmark's
  // archived signal, preserved silhouette/twin repairs, and live LOD parity.
  const archived=JSON.parse(readFileSync('docs/voxel_v3/final_calibrated_remediation_schedule.json')).waves
    .flatMap(w=>w.assignments.flatMap(a=>a.entries));
  const checkRepaired=(row,code,l=1)=>{
    const old=archived.find(r=>r.id===row.id)?.defects.find(d=>d.code===code);
    assert.equal(old?.severity,levels[l],row.id+' archived '+code);
    assert.ok(!row.defects.some(d=>d.code===code),row.id+' regression: '+code);
    return old.metric;
  };
  assert.ok(a.lod0.vertices>a.lod1.vertices && a.lod1.vertices>0);
  assert.ok(checkRepaired(a,'fake_silhouette_or_boxiness').roofOnly);
  assert.ok(b.shape.front<.93071);
  for (const code of ['baked_interior_coupling','fake_silhouette_or_boxiness','mirrored_exterior_repetition'])
    assert.ok(!b.defects.some(d=>d.code===code),code);
  const twin={centersX:[48,172],z:[12,16],voxels:150};
  assert.deepEqual(diagnose(sample(0,{shape:{twins:[twin]}})).find(d=>
    d.code==='mirrored_exterior_repetition').metric,[twin]);
  finding(c,'mechanical_detail_review',2);
  assert.ok(!c.defects.some(d=>d.code==='fake_silhouette_or_boxiness'));
  assert.ok(byId.c8_shop_furn_tailor_cutting_table.lod1.vertices<byId.c8_shop_furn_tailor_cutting_table.lod0.vertices);
  const refs=new Set();
  for(const r of [a,b,c,byId.c8_shop_furn_tailor_cutting_table]) assert.ok(!r.error,r.id);
  const erroredRows=rows.filter(r=>r.error);
  assert.ok(erroredRows.length<=2,'unexpected Wave 01-02 build errors: '+erroredRows.map(r=>r.id).join(','));
  for(const r of rows) {
    if (r.error) assert.ok(r.defects.some(d=>d.code==='build_or_evidence_failure' && d.severity===levels[0]),r.id);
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

test('all 7 categories, visual controls, live expansion/megacity/hero packs and disjoint ten-seat dispatch',async()=>{
  const result=await scan({'all-v3':true});
  const active=JSON.parse(readFileSync('godot/data/full_catalog_registry.json')).entries.map(r=>r.id).sort();
  assert.deepEqual([...result.rows.map(r=>r.id),...result.skipped].sort(),active);
  assert.deepEqual(new Set(result.rows.map(r=>r.category)),new Set(categories));
  // All 64 newly live entries across expansion fauna, megacity pilot kit, and hero avatar exemplars must measure error-free
  for (const [packId, expectedCount] of [
    ['pack_fauna_creature_families_expansion', 40],
    ['pack_megacity_pilot_kit', 20],
    ['pack_hero_avatar_exemplars', 4],
  ]) {
    const packRows = result.rows.filter((r) => r.packId === packId);
    assert.equal(packRows.length, expectedCount, `${packId} scanned row count`);
    for (const r of packRows) {
      assert.equal(r.error, undefined, `${packId}/${r.id} measure error: ${r.error}`);
      assert.ok(r.lod0?.vertices > 0 && r.lod1?.vertices < r.lod0.vertices, `${packId}/${r.id} LOD reduction`);
    }
  }
  for(const id of ['c2_dish_feast_greyharbor_seafood_paella_pan','c4_eb_furn_moss_canopy_cradle_daybed',
    'c2_fauna_forest_sika_deer','cfam_boarfolk_base','c1_flora_spring_blossom_cherry_tree',
    'c6_mhg_wep_frosthorn_greatsword','c11_veh_arched_merchant_wagon']) {
    const r=result.rows.find(r=>r.id===id);
    assert.ok(r?.lod0?.vertices>0 && !r.error && r.lod1.vertices<r.lod0.vertices,id);
    if(r.rig) assert.deepEqual(r.rig.errors,[]);
    if(id==='c2_fauna_forest_sika_deer' || id==='c11_veh_arched_merchant_wagon') {
      if (id==='c11_veh_arched_merchant_wagon' && !r.rig) {
        assert.equal(r.minY,0);
        assert.deepEqual(r.parked.gaps,[0,0,0,0]);
        assert.ok(r.defects.some(d=>d.code==='static_wheel_motion'));
      } else assert.equal(r.rig.footGap,0);
      assert.ok(!r.defects.some(d=>d.code.includes('grounding')));
    }
    if(r.category===categories[5]) assert.ok(!r.defects.some(d=>d.code==='avatar_socket_transform_gap'));
    if(r.shape.tones) assert.ok(r.shape.tones>=16);
  }
  verifyCalibration(result);
  // Verify fast/P0 filtering against a remaining P0 creature control
  const one=await scan({waves:'9',entry:'c6_mhe_redscale_wyvern',category:categories[3],
    pack:'pack_c6_mh_monster_ecology_parts',severity:'P0',fast:true});
  assert.equal(one.rows.length,1);
  assert.equal(one.rows[0].lod1,undefined);
  assert.ok(one.rows[0].defects.length>0 && one.rows[0].defects.every(d=>d.severity===levels[0]));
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

function verifyCalibration(scan) {
  const byId=new Map(scan.rows.map(r=>[r.id,r]));
  function check(id,code,severity=1) {
    const row=byId.get(id);
    assert.ok(row && !row.error,id);
    const d=row.defects.find(d=>d.code===code);
    assert.equal(d?.severity,levels[severity],id+' / '+code);
    return d.metric;
  }
  // W01 repaired several of the original positive controls. Check both the archived
  // signal and its absence on the new mesh. Other findings (e.g. jaw leaks) stay visible.
  const archived=JSON.parse(readFileSync('docs/voxel_v3/final_calibrated_remediation_schedule.json')).waves
    .flatMap(w=>w.assignments.flatMap(a=>a.entries));
  function repaired(id,code,severity=1) {
    const old=archived.find(r=>r.id===id).defects.find(d=>d.code===code);
    assert.equal(old?.severity,levels[severity],id+' '+code);
    const row=byId.get(id);
    assert.ok(row && !row.error && row.lod1.vertices<row.lod0.vertices,id);
    assert.ok(!row.defects.some(d=>d.code===code),id+' regression: '+code);
    return old.metric;
  }
  const sanctuaryOld=archived.find(r=>r.id==='c1_civic_dawn_crown_twin_belfry_sanctuary').defects.find(d=>d.code==='hub_vertex_budget_bloat');
  assert.equal(sanctuaryOld?.severity,levels[0]);
  assert.deepEqual(sanctuaryOld.metric.shell.map(s=>s.vertices),[69836,10684]);
  assert.ok(!byId.get('c1_civic_dawn_crown_twin_belfry_sanctuary').defects.some(d=>d.code==='hub_vertex_budget_bloat' && d.severity===levels[0]));
  assert.ok(repaired('c10_dsv_desert_rose_gypsum_cluster','baked_coaster_base_disk').iou>.98);
  const maple='c1_flora_autumn_crimson_maple_tree';
  repaired(maple,'baked_coaster_base_disk');
  assert.ok(!byId.get('c8_fest_summer_iced_fruit_stall').error);
  assert.ok(!byId.get('c7_apex_goldplate_scorpking').error && byId.get('c7_apex_goldplate_scorpking').rig.errors.length===0);
  const brig=repaired('c4_gh_vessel_gilded_merchant_brigantine','perforated_sheet_surface');
  assert.ok(brig.sheets.some(s=>s.holes>100 && s.void>.17));
  // W13 brought magmacore heavy plate inside equipment vertex budget (was P2 bloat, not in archived P0/P1 schedule).
  assert.ok(!byId.get('c6_mhg_arm_magmacore_heavy_plate').defects.some(d=>d.code==='equipment_vertex_budget_bloat'));
  const whale='c2_fauna_coastal_humpback_whale',wyvern='c6_mhe_redscale_wyvern';
  assert.ok(repaired(whale,'ellipsoid_sausage_segmentation').pinches.length>=2);
  assert.deepEqual(repaired(wyvern,'stiff_two_fold_wing').wings,[2,2]);
  assert.equal(check('c1_weather_autumn_maple_gust','replace_with_engine_system',2).system,'weather_fx');
  repaired('c9_blp_fountain_atrium_courtyard','missing_shell_spec');
  assert.ok(!byId.get('c1_furn_apothecary_herb_drawer_cabinet').error);

  assert.deepEqual(byId.get(wyvern).rig.wings,[4,4]);
  assert.ok(byId.get(whale).size[2]>=12 && byId.get(wyvern).size[0]>=3.0);
  for (const id of [whale,wyvern]) {
    const row=byId.get(id);
    assert.deepEqual([...row.rig.posed.issues,...row.rig.distant.issues],[]);
    for (const {code} of row.rig.oral.issues) check(id,code,0);
  }
  assert.ok(byId.get('c9_blp_fountain_atrium_courtyard').shape.facade.areaM2>120);
  const {requests}=JSON.parse(readFileSync('docs/voxel_v3/QUEST_CUSTOM_ASSET_REQUESTS.json'));
  const hasLegacyErrors=scan.rows.some(r=>r.error);
  if (hasLegacyErrors) {
    assert.throws(()=>polishPlan(scan,requests),/Polish dispatch requires an unfiltered, successful full scan/);
  }
  const cleanScan=hasLegacyErrors?{...scan,rows:scan.rows.filter(r=>!r.error)}:scan;
  const plan=polishPlan(cleanScan,requests),seen=new Set();
  const manifestPacks=JSON.parse(readFileSync('src/content/packs/manifest.json','utf8')).packs.length;
  assert.equal(plan.packs.length,manifestPacks);
  const reference=verifySchedule(scan);
  assert.equal(reference.replacements.length,150);
  const scheduled=makeSchedule(scan,true).waves.flatMap(w=>w.assignments.flatMap(j=>j.entries));
  assert.ok(scheduled.every(e=>!byId.get(e.id).replacement));
  assert.equal(plan.waves[0].length,10);
  for(const jobs of plan.waves) {
    assert.ok(jobs.length>0 && jobs.length<=10);
    const writes=new Set();
    for(const {entries,paths,packId} of jobs) {
      assert.ok(entries.length>0 && entries.length<=12);
      for(const p of [packId,...paths]) {
        const k=p.normalize('NFC').toLowerCase();
        assert.ok(!writes.has(k),p);
        writes.add(k);
      }
      for(const e of entries) {
        const row=byId.get(e.id);
        if (row?.shape?.facade?.areaM2>=120 || ['major_landmark','medium_building'].includes(row?.tier))
          assert.equal(entries.length,1,e.id);
        assert.ok(!seen.has(e.id) && !byId.get(e.id)?.replacement,e.id);
        assert.ok(e.writePaths.every(p=>paths.includes(p)));
        seen.add(e.id);
      }
    }
  }
  for(const r of cleanScan.rows) if(r.defects.some(d=>d.severity!==levels[2])) assert.ok(seen.has(r.id),r.id);
  for (const q of requests) {
    if (q.status==='pending') assert.ok(plan.waves[0].some(j=>j.entries.some(t=>t.id===q.assetId)));
    else {
      assert.equal(byId.get(q.assetId).packId,q.targetPackId);
      assert.ok(!plan.additions.some(t=>t.id===q.assetId));
    }
  }
  const pending=polishPlan(cleanScan,[{assetId:'qst_future',targetPackId:'pack_c12_quest_bespoke_props',status:'pending'}]);
  assert.ok(pending.waves[0].some(j=>j.entries.some(t=>t.id==='qst_future')));
  assert.equal(plan.tasks.filter(t=>t.features.some(k=>k.startsWith('M'))).length,3);
  assert.ok(plan.tasks.find(t=>t.id===whale).features.includes('D'));
  assert.ok(plan.tasks.find(t=>t.id==='c9_blp_fountain_atrium_courtyard').features.includes('W'));
}

test('a healthy distant mesh softens gallery pressure, never broken LOD, extreme cost or heavy shells',()=>{
  const risk=(n,m)=>diagnose(sample(1,{lod0:{vertices:n,draws:1},lod1:{vertices:m,draws:1}}));
  assert.equal(risk(76000,19000)[0].severity,levels[2]);
  assert.equal(risk(76000,26000)[0].severity,levels[1]);
  assert.equal(risk(80001,10000)[0].severity,levels[0]);
  assert.ok(risk(2000,2000).some(d=>d.code==='invalid_lod1' && d.severity===levels[0]));
  const r=sample(0,{shell:[{vertices:41000},{vertices:10001}]});
  assert.ok(diagnose(r).some(d=>d.code==='hub_vertex_budget_bloat' && d.severity===levels[0]));
});

test('exclude intended plates, nets, solid fabric, single crowns, tapered bodies and juvenile anatomy',()=>{
  const g=new VoxelCraftGrid(64,64,64),white=0xffffff;
  const bounds={X:64,Y:64,Z:64,y0:0,y1:63};
  for(let x=0;x<64;x++) for(let z=0;z<64;z++) if(Math.hypot(x-32,z-32)<28) g.set(x,0,z,white);
  g.box(5,40,5,56,43,56,white);
  assert.ok(visualEvidence(g,1,'gypsum',bounds).disk);
  assert.ok(!visualEvidence(g,1,'gypsum platter',bounds).disk);
  assert.ok(!visualEvidence(g,4,'oak tree',bounds).crown);
  g.drapes=[[g._idx(5,40,5),g._idx(56,43,56)]];
  assert.ok(!visualEvidence(g,6,'sailboat').sheets);
  for(let x=7;x<=54;x+=2) for(let z=7;z<=54;z+=2) for(let y=40;y<=43;y++) g.clear(x,y,z);
  assert.ok(visualEvidence(g,6,'sailboat').sheets);
  assert.ok(!visualEvidence(g,6,'sailboat net').sheets);
  const hull=new VoxelCraftGrid(4,24,84);
  for(let z=0;z<84;z++) hull.box(0,0,z,3,22-Math.floor(z/5),z,white);
  assert.deepEqual(axialPinches(new Map([['spine_0',{g:hull,origin:[0,0,0]}]])),[]);
  const rig={errors:[],wings:[4,4]};
  assert.deepEqual(codes(3,{id:'juvenile_wyvern',rig}),[]);
  assert.deepEqual(codes(3,{id:'butterfly',rig:{...rig,wings:[1,1]}}),[]);
  assert.deepEqual(codes(3,{id:'humpback',size:[8,3,16],rig}),[]);
  assert.deepEqual(codes(3,{id:'wyvern',size:[6,3,5],rig}),[]);
});
