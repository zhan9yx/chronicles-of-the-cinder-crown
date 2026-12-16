import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Vector3 } from 'three';
import batch from '../docs/review_annotations/batch_20261216_02.json' with {type:'json'};
import { packSources, readDescriptor, selectSources } from '../src/core/asset_runtime/PackSources.js';
import { PackWorldHydrator } from '../src/world/PackWorldHydrator.js';
import { WildernessStream } from '../src/app/WildernessStream.js';
import { families } from '../src/ai/ecology/FamilyCatalog.js';
import { appearance } from '../src/ai/ecology/VariantSpawner.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { motionTerrain } from '../src/core/creature_motion/MotionTerrain.js';
import { AssetMuseumViewer, convertHandleToThreeGroup } from '../src/dev/assetViewerApp.js';
import { StageActionBarState } from '../src/dev/showcase/StageActionBar.js';
import { GalleryExperienceController } from '../src/dev/showcase/GalleryExperienceController.js';
import { previewClips, postureGauge, previewTiming } from '../src/dev/MotionPreview.js';
import { sampleContact } from '../scripts/engineering/inspect-pose-contact.mjs';

async function descriptor(number) {
  const {packId,targetId}=batch.annotations[number-1];
  const pack=await readDescriptor(selectSources(packSources(),packId)[0]);
  return pack.entries.find(e=>e.id===targetId);
}
async function model(number,lodLevel=0) {
  const e=await descriptor(number);
  return e.buildVisual({lodLevel,motionProfile:e.motionProfile,availableActions:e.availableActions});
}

test('measured rigs retain contact in both meshes, the reference stays on its authored solver', async()=>{
  const reference=await model(3);
  assert.equal(reference.motionFit,undefined);
  reference.dispose();
  for (const lod of [0,1]) for (const i of [7,8,11,12,13,14]) {
    const h=await model(i,lod);
    try {
      assert.ok(h.motionFit,h.assetId);
      const {primary,extra}=previewClips(h);
      const keys=[...primary,...extra].map(c=>c.key);
      assert.equal(keys.length,new Set(keys).size);
      assert.equal(primary.at(-1).key,h.special);
      for (const t of [0,.1,.4,.7]) {
        h.animate(t,'idle');
        const errors=h.motionState.residuals;
        assert.equal(errors.length,h.motionFit.contacts.length);
        assert.ok(errors.every(r=>r.distanceM<1e-4),h.assetId);
      }
      if (i===14) {
        h.animate(0,'graze');
        assert.equal(h.motionState.forage.reachable,false);
        assert.ok(h.motionState.forage.residualM>.1);
        assert.ok(h.motionState.residuals.every(e=>e.distanceM<.0001));
        assert.ok(keys.includes('trot'));
      }
      if (i===11) {
        for (const key of ['attack_claw_l','attack_claw_r']) {
          assert.ok(keys.includes(key));
          const t=h.motionProfile.windup+h.motionProfile.strike/2;
          h.animate(t,key,{actionElapsed:t});
          assert.equal(h.motionState.stage,'strike');
          assert.equal(h.motionState.supports.filter(s=>s.stance).length,2);
        }
      }
    } finally {h.dispose();}
  }
});

test('grounded gel keeps membrane and appendages above the floor, even after source disposal',async()=>{
  for (const lod of [0,1]) {
    const h=await model(2,lod),cv=convertHandleToThreeGroup(h);
    try {
      for (const clip of ['run','pulse']) {
        const row=sampleContact(h,clip,{seconds:1.2});
        assert.ok(row.minY>=-1e-6 && row.maxBottomY>.02);
        assert.ok(row.gelChannels.translucent_gel.minDistanceM>=-1e-6);
      }
      const driver=h.bindMotion(cv.group,h.motionProfile,'a');
      h.dispose();
      driver.update(.12,'pulse');
      const gel=cv.group.getObjectByName('torso');
      assert.ok(gel.scale.y<1 && Math.abs(gel.scale.x*gel.scale.y*gel.scale.z-1)<1e-8);
      driver.update(.48,'pulse');
      assert.equal(driver.handle.motionState.stage,'airborne');
      assert.ok(gel.position.y>0);
    } finally {cv.dispose();h.dispose();}
  }
});

test('the museum uses the real seat and back anchors, transient gauges and one playback clock',async()=>{
  const h=await model(13),group=new Group();
  try {
    for (const [clip,id] of [['sit','seat'],['lie_down','back']]) {
      const gauge=postureGauge(h,group,clip);
      h.animate(0,clip);
      assert.equal(h.motionState.reason,'missing_surface');
      const options=previewTiming(h,clip,1.5,gauge.surface);
      h.animate(1.5,clip,options);
      const marker=h.motionFit.anchors.find(a=>a.id===id);
      const actual=new Vector3(...marker.at).applyMatrix4({elements:h.motionState.worldByBone[marker.bone]});
      assert.ok(actual.distanceTo(new Vector3(...gauge.surface.at))<1e-6);
      assert.equal(previewTiming(h,clip,3.5,gauge.surface).stage,'exit');
      gauge.dispose();
      assert.equal(group.children.length,0);
    }
    h.animate(.1,'walk',{occupiedHands:['L']});
    assert.equal(h.joints.arm_L_upper.rotation.x,-.18);
    h.animate(.1,'walk',{occupiedHands:[]});
    assert.notEqual(h.joints.arm_L_upper.rotation.x,-.18);
  } finally {h.dispose();}
});

test('zone clones use the sampled slope, respect visibility cadence and release all bindings',async()=>{
  const e=await descriptor(12);
  const hyd=new PackWorldHydrator({sampleGroundY:(x,z)=>.03*x+.05*z});
  const scope=new ResourceScope('forest');
  try {
    hyd._packEntryMapCache.set('forest',new Map([[e.id,e]]));
    const group=new Group(),root=hyd.cloneLoadedAsset('forest',e.id);
    group.add(root);
    root.userData.clip='walk';
    hyd.assetRuntime.mount({group,scope,zoneKey:'zone'});
    const [{driver}]=hyd.assetRuntime.poses;
    const tick=t=>hyd.assetRuntime.update({x:0,y:0,z:0},t,12);
    tick(0);
    const state=driver.handle.motionState;
    assert.ok(state.supports.every(s=>s.normal[0]<0 && s.normal[2]<0));
    root.position.z=.14;
    tick(.1);
    assert.notEqual(driver.handle.motionState.phase,state.phase);
    root.position.z=100;
    tick(1);
    assert.equal(driver.handle.motionState.t,.1);
    scope.dispose();
    assert.equal(hyd.assetRuntime.poses.size,0);
  } finally {scope.dispose();hyd.dispose();}
});

test('a missing slope sample and nonuniform display scale cannot become verified contacts',async()=>{
  const h=await model(7),group=new Group();
  try {
    const params=motionTerrain(group,()=>NaN)({});
    h.animate(0,'idle',params);
    assert.ok(h.motionState.residuals.every(r=>r.status==='unverified'));
    group.scale.x=2;
    assert.equal(motionTerrain(group,()=>0)({}).sampleGround,null);
  } finally {h.dispose();}
});

test('gallery action bar resumes a paused real pose and never caches the temporary measuring surface',async()=>{
  const h=await model(13,1),cv=convertHandleToThreeGroup(h);
  const doc=globalThis.document;
  const bar={children:[],replaceChildren(){this.children=[];},appendChild(b){this.children.push(b);},
    get childElementCount(){return this.children.length;}};
  globalThis.document={getElementById:()=>bar,createElement:()=>({classList:{toggle(){}},setAttribute(){},dataset:{}})};
  try {
    const state=new StageActionBarState();
    const viewer=Object.assign(Object.create(AssetMuseumViewer.prototype),{
      turntableGroup:new Group(),activeConverted:cv,activeBuiltHandle:h,
      stageActionBar:{configure:config=>state.configure(config),syncExternalPaused:v=>{state.paused=v;}},
    });
    const controller=Object.assign(Object.create(GalleryExperienceController.prototype),{
      viewer,activeCacheKey:'skeleton',cache:{gpuCache:new Map([['skeleton',{converted:cv}]])},
      onViewerContextChanged(){},
    });
    viewer.showcaseExperience=controller;
    viewer.turntableGroup.add(cv.group);
    viewer._configurePreview(h,false);
    viewer._applyPreviewPausedState(true);
    assert.equal(state.paused,true);
    state.selectIndex(state.items.findIndex(item=>item.label==='坐下'));
    assert.equal(viewer.activeClip,'sit');
    assert.equal(viewer.paused,false);
    const marker=cv.group.getObjectByName('posture_gauge');
    let cleared=0;
    marker.geometry.addEventListener('dispose',()=>cleared++);
    viewer._clearActiveVisual();
    assert.equal(cleared,1);
    assert.equal(marker.parent,null);
    assert.equal(h.disposed,false);
    viewer.turntableGroup.add(cv.group);
    viewer.activeConverted=cv;
    controller.activeCacheKey='skeleton';
    state.selectIndex(state.items.findIndex(item=>item.label==='躺下'));
    const saved=viewer.postureGauge;
    controller.releaseActiveVisual();
    assert.equal(viewer.postureGauge,null);
    assert.equal(cv.group.getObjectByName('posture_gauge'),undefined);
    saved.dispose();
    assert.equal(cleared,1);
  } finally {
    if (doc===undefined) delete globalThis.document;
    else globalThis.document=doc;
    cv.dispose();
    h.dispose();
  }
});

function campFixture(hyd) {
  const game={seed:42,worldDirector:{packWorldHydrator:hyd,getWalkableY:(x,z)=>.01*x+.03*z},
    party:[{position:{x:0,y:0,z:0}}],worldEntities:[],combat:{inCombat:false},
    _spawnUnitEntity(unit){
      const e={id:unit.id,unit,mesh:new Group()};
      this.worldEntities.push(e);
      return e;
    }};
  const gaps=[];
  const wild=new WildernessStream(game,{makeMonster:a=>({position:{...a.pos},maxHp:100}),
    onFamilyGap:(id,message)=>gaps.push([id,message])});
  const spec=families.byCard.skeleton;
  const spawn=id=>{
    const look=appearance(id,spec.speciesId,spec.biomes[0],0,'00000000',[]);
    wild.spawn({actorId:id,appearance:look,pos:{x:1,y:0,z:0},hpRatio:1,parts:spec.parts,
      brokenParts:[],availableActions:spec.availableActions,equippedIds:[]});
  };
  return {wild,spawn,gaps};
}

test('default camp reads family factories once, builds one nearby appearance per frame and skips departed actors',async()=>{
  const hyd=new PackWorldHydrator({});
  const {wild,spawn,gaps}=campFixture(hyd);
  try {
    const entries=await hyd.loadFamilyEntries();
    assert.equal(new Set(entries.map(e=>e.creatureFamily.id)).size,30);
    assert.equal(hyd._packEntryMapCache.size,0);
    spawn('a');
    const loading=wild.loadingModels;
    spawn('gone');
    spawn('b');
    wild.remove('gone');
    assert.equal(wild.loadingModels,loading);
    await loading;
    wild.animate(.02,.2);
    assert.deepEqual(gaps,[]);
    assert.deepEqual([...wild.awaitingVisual],['b']);
    const visual=wild.entities.get('a').campVisual;
    assert.equal(visual.group.userData.familyLook.familyId,'skeleton');
    assert.ok(visual.motionState.supports.every(s=>s.normal[0]<0 && s.normal[2]<0));
    wild.animate(.02,.22);
    assert.equal(wild.awaitingVisual.size,0);
    assert.equal(wild.entities.get('b').campVisual.motionFit.preset,'humanoid');
    wild.hide();
    assert.equal(visual.animate(.3),false);
  } finally {wild.dispose();hyd.dispose();}
});

test('late family descriptors cannot resurrect a disposed camp',async()=>{
  const {promise,resolve}=Promise.withResolvers();
  const {wild,spawn,gaps}=campFixture({loadFamilyEntries:()=>promise});
  spawn('a');
  wild.dispose();
  resolve([{}]);
  await wild.loadingModels;
  assert.deepEqual(gaps,[]);
  assert.equal(wild.population.hasModels,false);
  assert.equal(wild.awaitingVisual.size,0);
  assert.equal(wild.entities.size,0);
});
