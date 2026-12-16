import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { assembleMonument } from '../src/core/asset_runtime/MonumentalModularAssembler.js';
import { planComplexBatches } from '../src/core/asset_runtime/complex/BatchPlan.js';
import { measureProxyCost } from '../src/core/asset_runtime/complex/ProxyCost.js';

const bay=(n,module='wall')=>({id:'c'+n,module,position:[-3,0,n*8+4],yaw:Math.PI/2});
const levels=(dynamic=false)=>[0,1,2].map(lod=>({
  geometry:new THREE.BoxGeometry(),channel:'opaque_voxel',digest:'stone'+lod,dynamic
}));
const make=(cells,library,patch={})=>planComplexBatches({
  cells,library,lodById:new Map(cells.map(c=>[c.id,0])),sectorM:80,...patch
});
const materials=new Map([['opaque_voxel',new THREE.MeshBasicMaterial()]]);
const services={
  driver:{materials,bind:()=>({dispose(){}})},
  budget:{register:({levels})=>{levels.forEach((g,i)=>g.visible=i===0);return ()=>{};}}
};

test('one thousand rotated bays segment by space and retain instance-to-cell lookup after assembly',()=>{
  const cells=Array.from({length:1000},(_,i)=>bay(i));
  const library=new Map([['wall',levels()]]);
  const {batches,dynamic}=make(cells,library);
  assert.equal(batches.length,100);
  assert.deepEqual(dynamic,[]);
  assert.equal(batches.reduce((n,b)=>n+b.bays.length,0),1000);
  assert.deepEqual(make([...cells].reverse(),library).batches.map(b=>b.key),batches.map(b=>b.key));
  const byId=new Map(cells.map(c=>[c.id,c]));
  const matrix=new THREE.Matrix4(),position=new THREE.Vector3();
  for (const batch of batches) {
    assert.equal(batch.origin[0],-80);
    const handle=assembleMonument(batch,library,services);
    handle.root.position.fromArray(batch.origin);
    const [mesh]=handle.levels[0].children;
    for (let i=0;i<mesh.count;i++) {
      mesh.getMatrixAt(i,matrix);
      position.setFromMatrixPosition(matrix).add(handle.root.position);
      assert.deepEqual(position.toArray(),byId.get(batch.instanceIds[i]).position);
      assert.ok(Math.abs(matrix.elements[8]-1)<1e-6);
    }
    handle.dispose();
  }
});

test('moving leaves stay outside static batches and a stale far prototype invalidates reuse',()=>{
  const cells=[bay(0),bay(1,'gate'),bay(2),bay(3,'moving')];
  const library=new Map([['wall',levels()],['gate',levels(['hinge'])],['moving',levels(true)]]);
  const lodById={c0:0,c1:0,c2:2,c3:1};
  const first=make(cells,library,{lodById});
  assert.equal(first.batches.length,3);
  assert.deepEqual(first.dynamic.map(r=>[r.id,r.dynamic]),[['c1',['hinge']],['c3',true]]);
  assert.ok(!first.batches.some(b=>b.instanceIds.includes('c3')));
  const before=first.batches.find(b=>b.module==='wall' && b.lod===0);
  library.get('wall')[2].digest='changed';
  const changed=make(cells,library,{lodById}).batches.find(b=>b.id===before.id);
  assert.notEqual(before.key,changed.key);
  assert.notEqual(make(cells,library,{lodById,revision:2}).batches[0].id,first.batches[0].id);
  library.get('wall').pop();
  assert.throws(()=>make(cells,library),/LOD/);
  assert.throws(()=>make(cells,library,{sectorM:0}),RangeError);
});

test('shared buffers are counted once across two wings, hidden levels remain resident until release',()=>{
  const library=new Map([['wall',levels()]]);
  let released=0;
  library.get('wall')[0].geometry.addEventListener('dispose',()=>released++);
  const handles=make([bay(0),bay(1),bay(10)],library).batches.map(b=>assembleMonument(b,library,services));
  const [left,right]=handles.map(h=>h.root);
  const {cost,residentBytes,exceeded}=measureProxyCost({roots:[left,right,left.children[0]],
    caps:{vertices:71,calls:2,triangles:36,shadows:1,residentBytes:1}});
  assert.deepEqual(exceeded,['vertices','shadows','residentBytes']);
  assert.deepEqual([cost.vertices,cost.triangles,cost.calls,cost.shadows],[72,36,2,2]);
  const bytes=24*8*4+36*2+(16+3)*4*3;
  assert.equal(cost.bytes,bytes);
  assert.equal(residentBytes,bytes*3);
  left.visible=false;
  const hidden=measureProxyCost({roots:[left,right]});
  assert.equal(hidden.cost.vertices,24);
  assert.equal(hidden.residentBytes,residentBytes);
  handles[0].dispose();
  assert.equal(released,0);
  assert.equal(measureProxyCost({roots:[left,right]}).cost.vertices,24);
  handles[1].dispose();
  assert.equal(measureProxyCost({roots:[left,right]}).residentBytes,0);
  assert.equal(released,0);
  library.get('wall')[0].geometry.dispose();
  assert.equal(released,1);
});

test('transparent double-pass draws share their colour storage and obey explicit single pass',()=>{
  const mat=new THREE.MeshBasicMaterial({transparent:true,side:THREE.DoubleSide});
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(),mat);
  const cost=()=>measureProxyCost({roots:[mesh],caps:{calls:1}});
  assert.deepEqual(cost().exceeded,['calls']);
  assert.equal(cost().cost.calls,2);
  mat.forceSinglePass=true;
  assert.deepEqual(cost().exceeded,[]);
  mat.visible=false;
  assert.equal(cost().cost.calls,0);
  assert.ok(cost().residentBytes>0);
});
