import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { WarmLightPool, bakeLampAnchors } from '../../../src/engine/WarmLightPool.js';
import { SceneRenderer3D } from '../../../src/engine/SceneRenderer3D.js';
import { computeViewportBudget, DirtyShadowTracker, getRenderQualityPreset } from '../../../src/engine/RenderBudget.js';
import { createVoxelPBRMaterial, createVoxelEmissiveMaterial, updateShaderUniforms } from '../../../src/engine/VoxelMesherAndShaders.js';
import { TerrainShaderFactory, TERRAIN_MATERIAL_ROLES } from '../../../src/engine/shaders/TerrainShaderFactory.js';

const origin = new T.Vector3();
const camera = new T.Vector3(0,0,8);
function compileTemplate(mat) {
  const shader = {...T.ShaderLib.standard, uniforms:{}};
  mat.onBeforeCompile(shader);
  return shader;
}

test('Lamp ranking is stable across draw order, clusters panes, and resets on warp or sunrise', () => {
  const pool = new WarmLightPool(new T.Scene());
  const packed = pool.packed;
  const positions = pool.positions;
  pool.beginFrame(origin,camera,1,0,.1);
  const points = [[-3,0,0],[3,0,0],[0,0,3],[0,0,-3],[7,0,0],[0,0,-3.1],[0,0,-60]];
  for (const xyz of points) pool.submit(...xyz);
  pool.beginFrame(origin,camera,1,1,.1);
  assert.deepEqual([...positions], [0,0,-3,-3,0,0,3,0,0,0,0,3]);
  const gain = packed[3];
  assert.ok(gain > 0);
  for (const xyz of points.reverse()) pool.submit(...xyz);
  pool.beginFrame(origin,camera,1,2,.1);
  assert.equal(pool.packed,packed);
  assert.equal(pool.positions,positions);
  assert.deepEqual([...positions], [0,0,-3,-3,0,0,3,0,0,0,0,3]);
  assert.ok(packed[3] > gain);
  pool.beginFrame(origin,camera,1,3,.1);
  assert.ok(packed[3] < gain);
  pool.beginFrame(new T.Vector3(200,0,0),camera,1,4,.1);
  for (let i=3;i<16;i+=4) assert.equal(packed[i],0);
  pool.submit(200,0,0);
  pool.beginFrame(pool.focus,camera,0,5,.1);
  assert.equal(packed[3],0);
});

test('Emissive quads use instance and parent transforms, cold surfaces are excluded', () => {
  const scene = new T.Scene();
  const pool = new WarmLightPool(scene);
  const geo = new T.PlaneGeometry(1,1);
  geo.setAttribute('color',new T.Float32BufferAttribute(Array(4).fill([.1,.7,1]).flat(),3));
  assert.equal(bakeLampAnchors(geo).length,0);
  geo.setAttribute('color',new T.Float32BufferAttribute(Array(4).fill([1,.5,.1]).flat(),3));
  assert.equal(bakeLampAnchors(geo).length,3);
  const lamp = createVoxelEmissiveMaterial();
  const mesh = new T.InstancedMesh(geo,lamp,2);
  mesh.position.x = 4;
  mesh.setMatrixAt(0,new T.Matrix4().makeTranslation(2,1,0));
  mesh.setMatrixAt(1,new T.Matrix4().makeTranslation(70,1,0));
  scene.add(mesh);
  scene.updateMatrixWorld();
  pool.beginFrame(origin,camera,1,0,.1);
  lamp.onBeforeRender(null,scene,null,geo,mesh);
  pool.beginFrame(origin,camera,1,1,.1);
  assert.equal(pool.packed[0],6);
  assert.equal(pool.packed[1],1);
  assert.equal(pool.packed[7],0);
  lamp.dispose();
  geo.dispose();
  mesh.dispose();
});

test('Both standard shader patches bind scene-local arrays without changing cache keys or versions', () => {
  const scene = new T.Scene(), other = new T.Scene();
  const a = new WarmLightPool(scene), b = new WarmLightPool(other);
  const factory = new TerrainShaderFactory();
  const material = createVoxelPBRMaterial();
  for (const mat of [material,...['LOW','MEDIUM','HIGH'].map(t => factory.getTerrainMaterial(t))]) {
    const { fragmentShader:src, uniforms } = compileTemplate(mat);
    const key = mat.customProgramCacheKey(), version = mat.version;
    assert.equal(src.match(/uniform vec4 uLocalFires\[4\]/g)?.length,1);
    for (const dependency of ['float mvxRawAO','vec3 outgoingLight','<roughnessmap_fragment>','varying vec3 vWorldPos','uniform vec3 uSunDirection']) {
      assert.ok(src.includes(dependency) && src.indexOf(dependency) < src.indexOf('float ccContact'),dependency);
    }
    assert.ok(src.indexOf('float ccContact') < src.indexOf('#include <opaque_fragment>'));
    for (let frame=0;frame<240;frame++) {
      mat.onBeforeRender(null,frame%2 ? scene : other);
      assert.equal(uniforms.uLocalFires.value,frame%2 ? a.packed : b.packed);
      assert.equal(mat.customProgramCacheKey(),key);
      assert.equal(mat.version,version);
    }
  }
  assert.equal(factory.getTerrainMaterial('HIGH'),factory.getTerrainMaterial('HIGH'));
  const distant = factory.getTerrainMaterial('HIGH',{materialRole:TERRAIN_MATERIAL_ROLES.DISTANT_CHUNK});
  assert.doesNotMatch(compileTemplate(distant).fragmentShader,/uLocalFires/);
  const u = compileTemplate(material).uniforms;
  const sun = u.uSunDirection.value;
  updateShaderUniforms(12,{sunDirection:new T.Vector3(0,3,4),season:3.25,wetness:.42});
  assert.equal(u.uSunDirection.value,sun);
  assert.ok(sun.distanceTo(new T.Vector3(0,.6,.8)) < 1e-6);
  assert.deepEqual(u.uSeasonWeights.value.toArray(),[.25,0,0,.75]);
  assert.equal(u.uSurfaceWetness.value,.42);
  factory.disposeTierCache();
  material.dispose();
});

test('Light-space quantization at negative and large coordinates, depth matrix held between refreshes', () => {
  const renderer = {shadowMap:{},domElement:{style:{},removeEventListener(){}}, info:{}, setSize(){},setPixelRatio(){},
    getPixelRatio(){return 1;},getSize(t){return t.set(1440,900);},dispose(){}};
  const sr = new SceneRenderer3D({renderer,cssWidth:1440,cssHeight:900,enableEnvironmentProbe:false});
  const target = sr.cameraController.currentTarget;
  for (const x of [-650.17,.001,10534.82]) {
    target.set(x,3,-x*.7);
    sr.updateShadowFrustumTracking(true);
    for (const axis of [sr._shadowLightRight,sr._shadowLightUp,sr._shadowLightDir]) {
      const coord = sr.sunLight.target.position.dot(axis)/sr.shadowTexelSize;
      assert.ok(Math.abs(coord-Math.round(coord)) < 1e-7);
    }
    assert.ok(sr._evaluateDirtyShadowUpdate());
  }
  const shadow = sr.sunLight.shadow;
  const old = shadow.matrix.clone();
  target.x += .8;
  sr._frameDtAvg = .03;
  sr.updateShadowFrustumTracking();
  assert.equal(sr._evaluateDirtyShadowUpdate(),false);
  assert.ok(shadow.matrix.equals(old));
  sr.renderBudget.markShadowsDirty('building-loaded');
  assert.equal(sr._evaluateDirtyShadowUpdate(),true);
  assert.ok(!shadow.matrix.equals(old));
  assert.ok(shadow.bias < 0 && shadow.normalBias > 0);
  assert.equal(sr._evaluateDirtyShadowUpdate(),false);
  sr.dispose();
});

test('Slow frames coalesce movement but never defer a teleport, resize or explicit dirtiness', () => {
  const tracker = new DirtyShadowTracker();
  const tick = (x,map=1024) => tracker.evaluateAndCommit(0,1,0,x,0,0,x,0,0,false,0,0,0,28,map,false,3);
  assert.deepEqual([tick(0),tick(.8),tick(.9),tick(1)], [true,false,false,true]);
  assert.equal(tick(100),true);
  assert.equal(tick(100,512),true);
  tracker.markDirty('chunk');
  assert.equal(tick(100,512),true);
  for (let frame=0;frame<120;frame++) assert.equal(tick(100,512),false);
});

test('Retina, ultrawide and 6K backing buffers respect the pixel ceiling at every tier', () => {
  for (const tier of ['low','standard','high']) {
    for (const [w,h] of [[1440,900],[2560,1440],[5120,2160],[6016,3384],[7680,4320]]) {
      const budget = computeViewportBudget(tier,w,h,2);
      assert.ok(budget.effectiveDpr > 0);
      assert.ok(budget.internalWidth*budget.internalHeight <= getRenderQualityPreset(tier).pixelBudget);
      assert.equal(budget.cssWidth,w);
    }
  }
});

test('LOD hysteresis prevents chatter and distant props stop casting before buildings', async () => {
  const {DistanceTieredEntityScheduler3D} = await import('../../../src/engine/PerformanceAndCullingOptimizer3D.js');
  const scheduler = new DistanceTieredEntityScheduler3D({tier0MaxMeters:28});
  const actor = new T.Mesh(new T.BoxGeometry(1,1,1));
  const prop = actor.clone();
  const house = new T.Mesh(new T.BoxGeometry(6,6,6));
  prop.position.z = house.position.z = -36;
  prop.castShadow = house.castShadow = true;
  const packet = {camera:new T.PerspectiveCamera(60,1,.1,120),entities:[actor],setPieceGroup:[prop,house]};
  const frames = [27,28.8,30,28.5,27].map(distance => {
    actor.position.z = -distance;
    const stats = scheduler.updateFrame(packet);
    assert.equal(stats,scheduler.stats);
    assert.equal(stats.setPieceShadowCasters,1);
    assert.equal(prop.castShadow,false);
    assert.equal(house.castShadow,true);
    return stats.tier0Count;
  });
  assert.deepEqual(frames,[1,1,0,0,1]);
  prop.position.z = -9;
  scheduler.updateFrame(packet);
  assert.equal(prop.castShadow,true);
});

test('300 unchanged frames commit one shadow map, one fog update per frame and no telemetry snapshots', () => {
  const renderer = {shadowMap:{},domElement:{style:{},removeEventListener(){}},info:{},
    setSize(){},setPixelRatio(){},getPixelRatio(){return 1;},getSize(t){return t.set(1440,900);},dispose(){},render(){}};
  const game = new SceneRenderer3D({renderer,cssWidth:1440,cssHeight:900,enableEnvironmentProbe:false});
  let commits=0, updates=0, snapshots=0;
  const normal = game._updateDiurnalHeightFogAndShaderBounce.bind(game);
  game._updateDiurnalHeightFogAndShaderBounce = flag => { updates++; normal(flag); };
  game.getRegionalMoodGrading = () => snapshots++;
  const env = game._shaderEnvState;
  for (let i=0;i<300;i++) {
    game.render(1/60);
    assert.equal(game._shaderEnvState,env);
    if (renderer.shadowMap.needsUpdate) commits++;
  }
  assert.deepEqual({commits,updates,snapshots},{commits:1,updates:300,snapshots:0});
  game.dispose();
});
