import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Box3} from 'three';
import {inspect,exemplars,checkSiblings} from '../scripts/engineering/check-voxel-v3-admission.mjs';
import {convertHandleToThreeGroup, AssetMuseumViewer,parseViewerUrlParams} from '../src/dev/assetViewerApp.js';
import {ResourceScope} from '../src/core/ResourceScope.js';
import {categoryIndex} from '../src/core/VoxelV3Standards.js';

const packs=new URL('../src/content/packs/',import.meta.url);
const entries=new Map();
for(const {modulePath} of JSON.parse(readFileSync(new URL('manifest.json',packs))).packs){
  const mod=await import(new URL(modulePath,packs));
  for(const e of (mod.pack??mod.default).entries)if(exemplars.includes(e.id))entries.set(e.id,e);
}
const get=id=>entries.get(exemplars[id]);

test('11 production descriptors, LOD, bound Three hierarchies and lifecycle',()=>{
  assert.equal(entries.size,11);
  assert.equal(parseViewerUrlParams('?craft=v3').craft,'v3_mastercraft');
  for(const e of entries.values()){
    const scope=new ResourceScope({scopeId:e.id});
    const h=e.buildVisual({scope}),cv=convertHandleToThreeGroup(h);
    assert.equal(h.craftTier,'v3_mastercraft');
    assert.equal(cv.stats.totalVertices,h.stats.vertexCount);
    assert.equal(cv.stats.drawCalls,h.stats.drawCalls);
    const b=new Box3().setFromObject(cv.group);
    for(const key of ['min','max'])for(const k of ['x','y','z'])assert(Math.abs(b[key][k]-e.bounds[key][k])<.001,e.id);
    if(h.animate){
      const nodes=Object.values(h.joints);
      for(const clip of h.clips){
        h.animate(.2,clip);
        cv.group.updateMatrixWorld();
        const pose=nodes.map(n=>n.object3D.matrixWorld.clone());
        h.animate(.78,clip);
        cv.group.updateMatrixWorld();
        assert(nodes.filter((n,i)=>!pose[i].equals(n.object3D.matrixWorld)).length>=4,clip);
        for(const n of nodes)assert.equal(n.rotation.x,n.object3D.rotation.x);
      }
    }
    cv.dispose();scope.dispose();assert(h.isDisposed());h.dispose();
  }
});

test('negative controls reject damaged geometry and frozen or idle-only rigs',()=>{
  function corrupt(index,fn){
    const e=get(index);
    return inspect(e,{build(ctx){
      let g;
      const h=e.buildVisual({...ctx,inspectGrid:(grid,...args)=>{g=grid;ctx.inspectGrid?.(grid,...args);}});
      if(!ctx.lodLevel)fn(g,h);
      return h;
    }}).issues;
  }
  const issues=corrupt(1,(g,h)=>{
    const {mid,d,plate}=h.interiorMeta.plan;
    g.set(mid,8,d,0xffffff);
    g.clearBox(0,plate,0,g.dimX-1,plate,g.dimZ-1);
    const {x,z}=h.interiorMeta.stairwell;
    g.clear(x+5,6,z-2);
  });
  for(const code of ['BLOCKED_DOOR','EAVE_GAP','MISSING_TREAD'])assert(issues.includes(code),issues.join(','));
  assert(corrupt(6,g=>{g.cells[g.drapes[0][44]]=0;}).includes('DRAPE_GAP'));
  assert(corrupt(4,g=>g.set(1,23,1,0xfeeadd)).includes('DISCONNECTED(2)'));
  assert(corrupt(4,(g,h)=>h.object3D.buffers.forEach(b=>b.colors.fill(.6))).includes('SURFACE'));
  assert(corrupt(9,(_,h)=>{h.animate=()=>{};}).includes('STATIC_walk'));
  assert(corrupt(9,(_,h)=>{const animate=h.animate;h.animate=t=>animate(t);}).includes('IDLE_ONLY_attack'));
  const a={category:'buildings_and_architecture',id:'a',vertices:20000,size:[11,9,8],issues:[]};
  checkSiblings([a,{...a,id:'b',vertices:20040,issues:[]}]);
  assert.deepEqual(a.issues,['CLONE:b']);
  assert.equal(categoryIndex(get(6)),2);
  assert(inspect(get(6).budgetVariant).issues.includes('COARSE'));
});

test('cutaway planes, clip selection and pause toggle through viewer handlers',()=>{
  const bar={children:[],replaceChildren(){this.children=[];},appendChild(b){this.children.push(b);},get childElementCount(){return this.children.length;}};
  globalThis.document={getElementById:()=>bar,createElement:()=>({classList:{toggle(){}},setAttribute(){}})};
  try{
    for(const i of [2,8,9,10]){
      const h=get(i).buildVisual(),cv=convertHandleToThreeGroup(h);
      const viewer={renderer:{},activeConverted:cv,target:{y:0}};
      AssetMuseumViewer.prototype._configurePreview.call(viewer,h,i===2,{y:10},h.bounds.min.y);
      if(i===2){
        const material=cv.group.children[0].material;
        bar.children[2].onclick();assert.equal(material.clippingPlanes[0].constant,2.52);
        bar.children[1].onclick();assert.equal(material.clippingPlanes[0].constant,5.45);
        bar.children[0].onclick();assert.equal(material.clippingPlanes.length,0);
      }else{
        bar.children[4].onclick();assert.equal(viewer.activeClip,h.clips[4]);
        bar.children[5].onclick();assert(viewer.paused);
        bar.children[5].onclick();assert(!viewer.paused);
      }
      cv.dispose();h.dispose();
    }
  }finally{delete globalThis.document;}
});
