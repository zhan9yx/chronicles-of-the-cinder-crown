import test from 'node:test';
import assert from 'node:assert/strict';
import { Color, Euler, Group, Matrix4, Vector3 } from 'three';
import { featureSpec, KineticAndWaterDriver } from '../src/core/asset_runtime/KineticAndWaterDriver.js';
import { MaterialChannels } from '../src/core/asset_runtime/MaterialChannels.js';
import { SpecialMaterialChannels } from '../src/core/asset_runtime/SpecialMaterialChannels.js';
import { inspectSurfaceSpec } from '../src/core/asset_runtime/SurfaceSpec.js';
import { surveyLegacyWater } from '../src/core/water/LegacyWaterSurvey.js';

const sheet = Object.freeze({position:Object.freeze([1,3,2]),size:Object.freeze([1.25,2])});
const near = (a,b) => assert.ok(Math.abs(a-b)<1e-6,a+' differs from '+b);
const pool = {kind:'surface',position:[0,.5,0],size:[1.2,1]};
const probe = {cellM:.05,sampleSolid:([,y]) => y < .3 || y >= 1.5};

function runtime(t,Materials = MaterialChannels) {
  const materials = new Materials(), root = new Group(), driver = new KineticAndWaterDriver(materials);
  t.after(() => {driver.dispose(); materials.dispose();});
  return {materials,root,driver};
}

function matrixAt(mesh,i) {
  const matrix = new Matrix4();
  mesh.getMatrixAt(i,matrix);
  return matrix;
}

// LA02 brocade uses rotationY, Greyharbor uses axis + opacity, LA04 Griffin
// also has 45 degree facets. Check actual instance space on both render paths.
for (const Materials of [MaterialChannels,SpecialMaterialChannels]) {
  test(Materials.name+' keeps signed yaw, wall normals, diagonal facets and per-pane opacity in a single batch',t => {
    const {materials,root,driver} = runtime(t,Materials);
    const canonical = [Math.PI/7,-Math.PI/4,Math.PI/8];
    const glassPanes = [
      {rotationY:Math.PI/2},{axis:'x',opacity:.38},{axis:'z',opacity:0},{rotationY:-Math.PI/4,opacity:1},
      {rotY:Math.PI/4,opacity:.4},{rotation:canonical},{rotation:[0,-Math.PI/2,0],axis:'x'}, {},
    ].map(props => Object.freeze({...sheet,...props}));
    const spec = featureSpec({glassPanes:Object.freeze(glassPanes)});
    const binding = driver.bind(root,spec);
    assert.equal(binding.meshes.length,1);
    const mesh = root.getObjectByName('glass_window');
    assert.equal(mesh.count,glassPanes.length);
    assert.equal(mesh.material,materials.get('glass_window'));
    const rgba = mesh.geometry.getAttribute('color');
    assert.ok(rgba.isInstancedBufferAttribute && rgba.itemSize===4 && rgba.count===mesh.count);
    const expected = [Math.PI/2,Math.PI/2,0,-Math.PI/4,Math.PI/4,canonical,-Math.PI/2,0];
    for (const [i,angle] of expected.entries()) {
      const euler = Array.isArray(angle) ? new Euler(...angle) : new Euler(0,angle,0);
      const matrix = matrixAt(mesh,i);
      const normal = new Vector3(0,0,1).transformDirection(matrix);
      near(normal.distanceTo(new Vector3(0,0,1).applyEuler(euler)),0);
      near(new Vector3().setFromMatrixPosition(matrix).distanceTo(new Vector3(...sheet.position)),0);
      near(rgba.getW(i)*mesh.material.opacity,glassPanes[i].opacity ?? .58);
    }
    assert.equal(mesh.material.opacity,.58);
    assert.ok(binding.surfaceFindings.every(f => f.severity==='compat'));
    assert.equal(glassPanes[0].rotation,undefined);
    let geometryFreed = 0, materialFreed = 0;
    mesh.geometry.addEventListener('dispose',()=>geometryFreed++);
    mesh.material.addEventListener('dispose',()=>materialFreed++);
    binding.dispose();
    binding.dispose();
    assert.equal(root.children.length,0);
    assert.equal(geometryFreed,1);
    assert.equal(materialFreed,0);
    materials.dispose();
    assert.equal(materialFreed,1);
  });
}

test('cloth keeps the signed pole edge, reads AT colour forms and surfaces unsupported trim',t => {
  const {root,driver} = runtime(t);
  const spec = {clothParts:[
    {...sheet,color:'#6e2638',rotationY:-Math.PI/2,pin:'left',phase:0,amplitude:0},
    {...sheet,color:0xe11d48,trimColor:0xfacc15,rotationY:Math.PI},
    {...sheet,color:'#000',tint:0,pinnedEdge:'top'},
    {...sheet,axis:'x',pin:'left'},
  ]};
  const binding = driver.bind(root,spec);
  const mesh = root.getObjectByName('cloth_wind');
  const pole = new Vector3(-.5,0,0).applyMatrix4(matrixAt(mesh,0));
  near(pole.z,sheet.position[2]-sheet.size[0]/2);
  const flow = mesh.geometry.getAttribute('aFlow');
  assert.deepEqual(Array.from(flow.array.slice(0,4)),[0,1,0,0]);
  const color = new Color();
  for (const [i,hex] of [0x6e2638,0xe11d48,0,0x962626].entries()) {
    mesh.getColorAt(i,color);
    assert.equal(color.getHex(),hex);
  }
  assert.deepEqual(binding.surfaceFindings.filter(f=>f.severity==='warning').map(f=>[f.index,f.field]),
    [[1,'trimColor'],[3,'axis']]);
});

test('canonical sheets preserve explicit LOD suppression and never infer a rotation from location',() => {
  const glassPanes = [{...sheet,position:[-20,3,0]}];
  const active = featureSpec({clothParts:[]},{glassPanes,clothParts:[{...sheet,rotationY:Math.PI}]});
  const {findings,normalized} = inspectSurfaceSpec(active);
  assert.deepEqual(findings,[]);
  assert.deepEqual(normalized.clothParts,[]);
  assert.deepEqual(normalized.glassPanes[0].rotation,[0,0,0]);
  assert.deepEqual(inspectSurfaceSpec(normalized).normalized,normalized);
});

test('invalid, conflicting and unrecognised declarations keep their source indices and never mount a partial batch',t => {
  const {driver,root} = runtime(t);
  const glassPanes = [{...sheet,axis:'x',rotation:[0,0,0]},sheet,{...sheet,rotationY:NaN},
    {...sheet,rotationY:Math.PI/2,rotation:[0,-Math.PI/2,0]},{...sheet,opacity:1.1},
    {...sheet,axis:'width'},{...sheet,tint:0,color:'#abc'},{...sheet,color:'bogus'},
    {...sheet,size:[1,0]},{...sheet,position:Array(3)},null,{...sheet,rotation:[0,0,Infinity]},
    {...sheet,position:[0,1e100,0]},{...sheet,rotationY:0,rotY:-Math.PI/2}];
  const clothParts = [{...sheet,pin:'left',pinnedEdge:'top'},{...sheet,amplitude:-1},{...sheet,phase:Infinity},
    {...sheet,pin:'right'},{...sheet,heading:1.2}];
  const spec = {glassPanes,clothParts};
  const {normalized,findings} = inspectSurfaceSpec(spec);
  assert.deepEqual(normalized.glassPanes.map(Boolean),glassPanes.map((_,i)=>i===1));
  assert.deepEqual(normalized.clothParts.map(Boolean),[false,false,false,false,true]);
  assert.ok(findings.some(f=>f.channel==='clothParts' && f.index===4 && f.field==='heading' && f.severity==='warning'));
  assert.throws(()=>driver.bind(root,spec),/glassPanes\[0\]\.axis/);
  assert.equal(root.children.length,0);
  assert.equal(driver.bindings.size,0);
  assert.equal(inspectSurfaceSpec({glassPanes:'bad'}).findings[0].code,'invalid_channel');
});

test('old four-decimal pools retain the footprint, probe results, yaw and renderable water at both LODs',t => {
  const {root,driver} = runtime(t);
  const rotation = Object.freeze([-1.5708,0,Math.PI/3]);
  const waterFeatures = [Object.freeze({...pool,rotation})];
  const exact = [{...pool,rotation:[-Math.PI/2,0,Math.PI/3]}];
  const measured = surveyLegacyWater(waterFeatures,probe);
  assert.deepEqual(measured,surveyLegacyWater(exact,probe));
  assert.equal(measured.status,'passed');
  const {normalized,findings} = inspectSurfaceSpec({waterFeatures});
  assert.deepEqual(normalized.waterFeatures,exact);
  assert.deepEqual(findings.map(f=>f.code),['rounded_water_rotation']);
  for (const lod of [0,1]) {
    const binding = driver.bind(root,{waterFeatures},{lod});
    assert.equal(binding.fixture.layout.pools.length,1);
    assert.equal(binding.fixture.survey.status,'unverified');
    assert.equal(binding.water.meshes[0].userData.role,'pool');
    assert.ok(binding.water.meshes[0].geometry.index.count>6);
    binding.dispose();
  }
  assert.equal(rotation[0],-1.5708);
});

test('a genuine tilt remains observable and never renders a fictitious surface',t => {
  const {root,driver} = runtime(t);
  for (const rotation of [[-1.5708,.01,0],[-1.57081,0,0],[0,0,0]]) {
    const spec = {glassPanes:[sheet],waterFeatures:[{...pool,rotation}]};
    const binding = driver.bind(root,spec);
    assert.ok(binding.surfaceFindings.some(f=>f.code==='surface_tilted' && f.severity==='error'));
    assert.ok(binding.fixture.survey.findings.some(f=>f.code==='surface_tilted'));
    assert.equal(binding.water,undefined);
    assert.equal(binding.meshes[0].name,'glass_window');
    binding.dispose();
  }
  const cascade = {...pool,kind:'cascade',rotation:[-1.5708,0,0]};
  const {normalized} = inspectSurfaceSpec({waterFeatures:[cascade]});
  assert.deepEqual(normalized.waterFeatures,[cascade]);
});

test('offset pools in a legacy stream stay rectangular and one bad outlet does not hide the shell',t=>{
  const {driver,root}=runtime(t);
  const a={...pool,position:[0,2,-1]};
  const b={...pool,position:[0,1,1]};
  const falls={kind:'cascade',position:[0,1.5,1],size:[.25,1]};
  const spec={waterFeatures:[a,b,falls,{...falls,position:[4,1.5,1]}]};
  const {fixture}=driver.bind(root,spec);
  assert.equal(fixture.layout.pools.length,2);
  assert.equal(fixture.layout.pools[0].outlineXZ.length,4);
  assert.equal(fixture.layout.flows.length,1);
  assert.ok(fixture.survey.findings.some(f=>f.code==='legacy_flow_rejected'));
  assert.throws(()=>driver.bind(root,{waterLayout:{version:2,pools:fixture.layout.pools,
    flows:[{kind:'pour',id:'outside',source:[0,2,0],landingXZ:[4,1],widthM:.2,receiver:'water_1'}]}}),
    /landing outside/);
});
