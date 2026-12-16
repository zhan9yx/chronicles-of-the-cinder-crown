import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3,PerspectiveCamera } from 'three';
import { grid } from '../src/core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../src/core/ArchitecturalRelief.js';
import { facadeSurvey } from '../src/core/FacadeSurvey.js';
import { featureSpec } from '../src/core/asset_runtime/KineticAndWaterDriver.js';
import { AssetMuseumViewer,convertHandleToThreeGroup,parseViewerUrlParams } from '../src/dev/assetViewerApp.js';
import { liveExemplar } from '../src/dev/LiveExemplars.js';
import { pack } from '../src/content/packs/settlement_layouts/world_event_and_estate_blueprints/index.js';
import { regressions,inspectArchitecture } from '../scripts/engineering/check-architecture.mjs';
import { diagnose,levels } from '../scripts/engineering/lib/v3-rules.mjs';
import baseline from '../docs/voxel_v3/architecture_w01.json' with {type:'json'};

const entry = key=>pack.entries.find(e=>e.id==='c9_blp_'+key);
const court=entry('fountain_atrium_courtyard');

test('full-size RGB speckle and painted seams cannot buy relief on any wall',()=>{
  const g=grid(70,48,70,.1);
  const plan={a:5,b:64,c:5,d:64,grade:0,plate:40};
  g.box(5,0,5,64,39,64,(x,y,z)=>0x808080+(x+y+z)%8);
  const survey=facadeSurvey(g,plan);
  assert.equal(survey.weak.length,4);
  for (const f of Object.values(survey.faces)) {
    assert.equal(f.relief,0);
    assert.equal(f.contrast,0);
    assert.equal(f.blankM,4);
  }
  for (let x=5;x<=64;x+=4) g.box(x,0,64,x,39,64,0xffffff);
  assert.equal(facadeSurvey(g,plan).faces.front.blankM,4);
  for (const [dir,plane] of Object.entries({front:64,rear:5,left:5,right:64})) {
    const wall=wallFrame(g,dir,plane);
    for (let u=10;u<=60;u+=10) wall(u,0,1,u+2,39,3,0x505050);
  }
  assert.deepEqual(facadeSurvey(g,plan).weak,[]);
  assert.equal(facadeSurvey(g,{...plan,plate:1000}),null);
});

test('an open arch has a projected key and a load path, rejects clipped forms',()=>{
  const g=grid(64,64,32,1/16), stamp=wallFrame(g,'rear',12);
  const arch={center:32,spring:24,radius:15,thickness:4,depth:4,stone:0x678912,joint:0x354228,key:0xeecaaa};
  archRing(stamp,arch);
  steppedPier(stamp,{...arch,base:1,center:15,half:3,trim:arch.key});
  assert.equal(g.get(32,30,12),0);
  assert.ok(g.get(32,41,8) && g.get(15,12,12));
  assert.throws(()=>archRing(stamp,{...arch,radius:2}),/Invalid/);
  assert.throws(()=>stamp(0,1,1,2,1,13,1),/outside/);
});

test('courtyard binds real glass, sheet and jet batches to the studio clock and cutaway',()=>{
  const h=court.buildVisual({lodLevel:0}), view=convertHandleToThreeGroup(h,false,0,court);
  const {binding,stats}=view;
  const pane=binding.meshes.find(m=>m.name==='glass_window');
  const water=binding.meshes.find(m=>m.name==='fixture_water_pool');
  const jet=binding.meshes.find(m=>m.name==='fixture_water_jet');
  assert.ok(pane.count>=15 && water.geometry.index.count>6 && jet.geometry.index.count>48);
  assert.equal(binding.fixture.layout.pools.length,3);
  assert.equal(binding.fixture.layout.flows.length,5);
  assert.equal(binding.water.meshes.length,3);
  assert.equal(stats.submitted.calls,stats.drawCalls+binding.meshes.length);
  assert.ok(stats.submitted.vertices>=stats.totalVertices+102);
  view.updateSurfaces(0,12);
  assert.equal(pane.material.emissiveIntensity,0);
  view.updateSurfaces(3,23);
  assert.ok(pane.material.emissiveIntensity>1);
  assert.equal(water.material.uniforms.uTime.value,3);
  assert.equal(water.material.clipping,true);
  assert.match(water.material.vertexShader,/clipping_planes_vertex/);
  assert.ok(Object.values(parseViewerUrlParams('?light=night')).includes('moonlight'));
  const old=globalThis.document, buttons=[];
  const bar={replaceChildren(){},appendChild:b=>buttons.push(b),children:buttons};
  globalThis.document={getElementById:id=>id==='preview-controls'?bar:null,
    createElement:()=>({classList:{toggle(){}},setAttribute(){},dataset:{}})};
  const studio=Object.assign(Object.create(AssetMuseumViewer.prototype),
    {activeConverted:view,renderer:{},target:new Vector3(),turntableGroup:{rotation:{}}});
  const click=name=>buttons.find(b=>b.textContent===name).onclick();
  let freed=0;
  for (const m of binding.meshes) m.geometry.addEventListener('dispose',()=>freed++);
  try {
    AssetMuseumViewer.prototype._configurePreview.call(studio,h,true,new Vector3(13,8,9),0);
    click('一层剖切');
    assert.equal(water.material.clippingPlanes.length,1);
    studio.camera=new PerspectiveCamera(45,16/9,.01,100);
    studio.distance=25;
    const captured=[];
    studio.renderer.render=(_,camera)=>captured.push([camera.isOrthographicCamera,camera.top,camera.position.clone()]);
    for (const label of ['正面','右侧','背面','左侧']) {
      click(label);
      AssetMuseumViewer.prototype._drawView.call(studio);
    }
    assert.ok(captured.every(([ortho,top])=>ortho && top===captured[0][1]));
    assert.ok(captured[2][2].z<0 && captured[3][2].x<0);
    click('沿街平视');
    assert.equal(studio.elevation,null);
    assert.equal(studio.target.y,1.65);
    click('水景近看');
    assert.equal(pane.material.clippingPlanes.length,0);
    click('暂停动态');
    assert.equal(studio.paused,true);
    click('播放动态');
    assert.equal(studio.paused,false);
  } finally {
    if (old===undefined) delete globalThis.document;
    else globalThis.document=old;
    view.dispose();
    h.dispose();
  }
  assert.equal(freed,binding.meshes.length);
  assert.ok(binding.meshes.every(m=>!m.parent));
});

test('named mill mesh rotates, LOD suppression wins over entry descriptors',()=>{
  const e=entry('windmill_granary_estate'),h=e.buildVisual({lodLevel:0});
  const view=convertHandleToThreeGroup(h,false,0,e);
  const rotor=view.group.getObjectByName('granary_rotor');
  const before=rotor.quaternion.clone();
  view.updateSurfaces(.8,12);
  assert.ok(before.angleTo(rotor.quaternion)>.1);
  view.dispose();
  h.dispose();
  assert.deepEqual(featureSpec({glassPanes:[]},{glassPanes:[{}]}),{});
  assert.throws(()=>featureSpec({waterFeatures:null},{waterFeatures:'bad'}),/array/);
});

test('arcade study retains cloth, panes and flowing water at both levels',async()=>{
  const study=await liveExemplar('exemplar_arcade');
  const counts=[0,1].map(lodLevel=>{
    const h=study.buildVisual({lodLevel});
    const view=convertHandleToThreeGroup(h,false,lodLevel,study);
    const cloth=view.group.getObjectByName('cloth_wind');
    assert.ok(cloth.geometry.getAttribute('color').array.every(x=>x===1));
    assert.equal(cloth.count,2);
    assert.equal(view.binding.meshes.length,4);
    view.updateSurfaces(1,23);
    assert.equal(cloth.material.uniforms.uTime.value,1);
    view.dispose();
    h.dispose();
    return view.stats.totalVertices;
  });
  assert.ok(counts[0]>counts[1] && counts[1]>0);
});

test('recorded debt cannot mask lost features, smaller walls or new blind spots',()=>{
  const old=baseline.find(r=>r.id===court.id);
  const current=inspectArchitecture(court);
  assert.deepEqual(regressions(current,old),[]);
  assert.deepEqual(regressions(old,undefined),['low_relief:rear,left']);
  const reduced={...old,channels:{glassPanes:14},survey:{...old.survey,areaM2:40}};
  assert.deepEqual(regressions(reduced,old).sort(),['lost:glassPanes','lost:waterFeatures','shrunk_envelope']);
  const classify=facade=>diagnose({id:court.id,kind:0,name:'庭院',size:[12,9,11],minY:0,
    lod0:{vertices:80000,draws:3},lod1:{vertices:45000,draws:3},shape:{facade}})
    .find(d=>d.code==='sparse_facade_relief')?.severity;
  assert.equal(classify(old.survey),levels[1]);
  assert.equal(classify({...old.survey,weak:['rear']}),levels[2]);
  assert.equal(classify({...old.survey,areaM2:70}),undefined);
  assert.ok(inspectArchitecture({...court,buildVisual:ctx=>{
    const h=court.buildVisual(ctx);
    return {...h,interiorMeta:null,facadePlan:null};
  }}).issues.includes('missing_wall_evidence'));
});

test('ten independent modules and fresh, distinct review views are required for release',async()=>{
  const {largeBuildingWave,evidenceIssues}=await import('../scripts/engineering/lib/architecture-review.mjs');
  const {createHash}=await import('node:crypto');
  const wave=largeBuildingWave(baseline);
  assert.equal(new Set(wave.map(x=>x.module)).size,10);
  assert.equal(new Set(wave.map(x=>x.coordinator)).size,2);
  assert.ok(wave[2].module.endsWith('/la01_fountain_atrium_courtyard.js'));
  assert.throws(()=>largeBuildingWave([...baseline.slice(1),baseline[1]]),/unique/);
  const row=baseline[2];
  const receipt={id:row.id,author:'席三',reviewer:'复审',approved:true,
    digest:createHash('sha256').update(JSON.stringify(row)).digest('hex'),
    silhouette:'檐口落差和背面退台清晰',function:'引水管接入池沿泄水口',
    route:'侧廊净宽容两人错身通行',cost:'实景帧耗与图形预算已核验'};
  const {crc32,deflateSync}=await import('node:zlib');
  function chunk(tag,data) {
    const out=Buffer.alloc(data.length+12);
    out.writeUInt32BE(data.length);
    out.write(tag,4);
    data.copy(out,8);
    out.writeUInt32BE(crc32(out.subarray(4,-4)),out.length-4);
    return out;
  }
  function read(file) {
    if (file.endsWith('.json')) return JSON.stringify(receipt);
    const header=Buffer.alloc(13);
    header.writeUInt32BE(1280);
    header.writeUInt32BE(720,4);
    header[8]=8;
    const data=Buffer.alloc(1281*720);
    data.write(file.split('/').at(-1),1);
    return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),
      chunk('IDAT',deflateSync(data)),chunk('IEND',Buffer.alloc(0))]);
  }
  assert.deepEqual(evidenceIssues(row,'captures',read),[]);
  assert.ok(evidenceIssues({...row,lod1:14},'captures',read).includes('outdated_survey'));
  assert.ok(evidenceIssues(row,'captures',f=>read(f.replace('water.png','night.png'))).includes('invalid_view:water'));
  receipt.reviewer=receipt.author;
  assert.ok(evidenceIssues(row,'captures',read).includes('incomplete_review'));
});
