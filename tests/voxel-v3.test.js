import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Box3} from 'three';
import {inspect,exemplars,checkSiblings} from '../scripts/engineering/check-voxel-v3-admission.mjs';
import {convertHandleToThreeGroup, AssetMuseumViewer,parseViewerUrlParams} from '../src/dev/assetViewerApp.js';
import {ResourceScope} from '../src/core/ResourceScope.js';
import {categoryIndex} from '../src/core/VoxelV3Standards.js';
import {grid,paint,finish,upgrade} from '../src/core/VoxelV3SurfaceCraft.js';
import {W07_RURAL_BUILDERS} from '../src/content/packs/buildings_rural/mastercraftPart1.js';

const packs=new URL('../src/content/packs/',import.meta.url);
const entries=new Map();
for(const {modulePath} of JSON.parse(readFileSync(new URL('manifest.json',packs))).packs){
  const mod=await import(new URL(modulePath,packs));
  for(const e of (mod.pack??mod.default).entries)if(exemplars.includes(e.id))entries.set(e.id,e);
}
const get=id=>entries.get(exemplars[id]);

function createCoveredArchBridgeFixture(){
  const vs=0.0625,span=[144,96,100];
  const ashlar=paint('ashlar',0x8a847a),flagstone=paint('tile',0x7d776d);
  const timber=paint('timber',0x68422b),slate=paint('tile',0x3d5363),brass=paint('metal',0xd49f3e);
  const base={
    id:'c8_str_stone_arch_skybridge',
    name:'青石单拱廊桥',
    category:'building',
    bounds:{min:{x:-4.5,y:0,z:-3.125},max:{x:4.5,y:6,z:3.125}},
    budget:{voxelSizeMeters:vs},
    buildVisual(){return null;},
  };
  const civicStructureMeta={
    archetype:'bridge_aqueduct',
    purpose:'跨越溪谷的青石单拱廊桥与引水栈道',
    archRiseCells:5,
    deck:{x0:4,x1:139,z0:34,z1:65,y:32},
    underVoid:{x0:44,x1:99,y0:3,y1:25,z0:34,z1:65},
  };
  return upgrade(base,(id,ctx,mutate)=>{
    const g=grid(...span,vs);
    // Riverbed flagstone apron & abutment banks spanning full 144x100 footprint
    g.box(0,0,0,143,2,99,flagstone);
    g.box(0,3,0,39,28,99,ashlar);
    g.box(0,29,0,39,29,99,flagstone);
    g.box(104,3,0,143,28,99,ashlar);
    g.box(104,29,0,143,29,99,flagstone);
    // Arched bridge deck spanning x=4..139, z=34..65 with clear underVoid at x=44..99, y=3..25
    for(let x=4;x<=139;x++){
      const u=Math.abs(x-71.5)/68;
      const topY=30+Math.round(5*(1-u*u));
      const botY=x>=44&&x<=99?topY-4:3;
      g.box(x,botY,34,x,topY-1,65,ashlar);
      g.box(x,topY,34,x,topY,65,flagstone);
      if(x%8===0){
        g.box(x,topY+1,33,x+1,topY+8,33,timber);
        g.box(x,topY+1,66,x+1,topY+8,66,timber);
      }
    }
    g.box(4,36,33,139,37,33,timber);
    g.box(4,36,66,139,37,66,timber);
    // Covered pavilion posts (outside deck z=34..65) joined solidly into high pitched canopy >= 2.25m above deck
    for(const px of [24,70,118])for(const pz of [30,67]){
      g.box(px,3,pz,px+3,82,pz+2,timber);
      g.box(px+1,52,pz,px+2,54,pz+2,brass,'emissive_lamp');
    }
    for(let z=28;z<=71;z++){
      const rise=Math.round(16*(1-Math.abs(z-49.5)/22));
      g.box(18,78+rise-2,z,125,79+rise,z,slate);
    }
    g.box(70,92,48,73,95,51,brass);
    mutate?.(g,civicStructureMeta);
    return finish(id,g,ctx,{civicStructureMeta});
  },vs,span);
}

function createSubterraneanPortalFixture(){
  const vs=0.05,span=[128,96,100];
  const basalt=paint('ashlar',0x5c6472),flagstone=paint('tile',0x4b5563),moss=paint('tile',0x377a62);
  const oak=paint('timber',0x5e3e29),gold=paint('metal',0xd9a441);
  const base={
    id:'c9_dws_str_fissure_glimmer_door',
    name:'裂缝微光暗门',
    category:'building',
    bounds:{min:{x:-3.2,y:0,z:-2.5},max:{x:3.2,y:4.8,z:2.5}},
    budget:{voxelSizeMeters:vs},
    buildVisual(){return null;},
  };
  const civicStructureMeta={
    archetype:'subterranean_portal_stair',
    mode:'portal',
    purpose:'地底裂隙微光符文暗门与石阶前坪',
    deck:{x0:12,x1:115,z0:10,z1:89,y:5},
    clearPassage:{x0:48,x1:79,y0:6,y1:53,z0:40,z1:59},
  };
  return upgrade(base,(id,ctx,mutate)=>{
    const g=grid(...span,vs);
    g.box(0,0,0,127,4,99,flagstone);
    g.box(0,5,0,127,5,99,flagstone);
    g.box(8,5,8,119,5,91,moss);
    // Monolithic rune-carved portal wall reaching y=95 with carved doorway x=48..79, y=6..53
    g.box(18,6,42,109,85,57,basalt);
    g.box(18,86,42,109,86,57,flagstone);
    g.box(34,87,44,93,94,55,basalt);
    g.box(34,95,44,93,95,55,flagstone);
    for(const px of [42,83]){
      g.box(px,6,39,px+3,72,60,oak);
      g.box(px+1,24,38,px+2,46,61,gold,'emissive_rune');
    }
    g.box(44,54,39,83,62,60,basalt);
    g.clearBox(48,6,40,79,53,59);
    mutate?.(g,civicStructureMeta);
    return finish(id,g,ctx,{civicStructureMeta});
  },vs,span);
}

test('11 production descriptors, LOD, bound Three hierarchies and lifecycle',()=>{
  assert.equal(entries.size,11);
  assert.equal(parseViewerUrlParams('?craft=v3').craft,'v3_mastercraft');
  for(const e of entries.values()){
    const scope=new ResourceScope({scopeId:e.id});
    const h=e.buildVisual({scope}),cv=convertHandleToThreeGroup(h);
    assert.equal(h.craftTier,'v3_mastercraft');
    assert.equal(cv.stats.totalVertices,h.stats.vertexCount);
    assert.equal(cv.stats.drawCalls,h.stats.drawCalls);
    // The descriptor bounds describe the voxel hull. Live sheets can hang
    // outside it, so check the two sets of submitted geometry independently.
    const b=new Box3();
    const sheets=new Set(cv.binding?.meshes);
    for(const child of cv.group.children){
      if(!sheets.has(child))b.expandByObject(child);
      else assert.ok(!new Box3().setFromObject(child).isEmpty(),e.id);
    }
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
  function corrupt(index,fn,build=get(index).buildVisual){
    const e=get(index);
    return inspect(e,{build(ctx){
      let g;
      const h=build({...ctx,inspectGrid:(grid,...args)=>{g=grid;ctx.inspectGrid?.(grid,...args);}});
      if(!ctx.lodLevel)fn(g,h);
      return h;
    }}).issues;
  }
  // LA26 is a single-storey hovel. Sabotage the real two-storey W07
  // builder retained in the pack to keep all three negative controls.
  const issues=corrupt(1,(g,h)=>{
    const {mid,d,plate,grade}=h.interiorMeta.plan;
    g.set(mid,grade+4,d,0xffffff);
    g.clearBox(0,plate,0,g.dimX-1,plate,g.dimZ-1);
    const {x,z,rise}=h.interiorMeta.stairwell;
    g.clear(x+5,grade-1+rise,z-2);
  },ctx=>W07_RURAL_BUILDERS[get(1).id].build(get(1).id,ctx));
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

test('non-residential civicStructure verification and negative sabotage controls',()=>{
  // 1. Residential hovel forging civicStructureMeta must be blocked by RESIDENTIAL_MUST_USE_HOUSE
  const hovel=get(1);
  const forgedIssues=inspect(hovel,{build(ctx){
    const h=hovel.buildVisual(ctx);
    delete h.interiorMeta;
    h.civicStructureMeta={
      archetype:'plaza_pavilion_stall',
      purpose:'伪装成露天棚亭逃避双层住宅检查',
      deck:{x0:16,x1:153,z0:14,z1:123,y:4},
      clearPassage:{x0:72,x1:96,y0:4,y1:41,z0:118,z1:126},
      canopyY:96,
    };
    return h;
  }}).issues;
  assert(forgedIssues.includes('RESIDENTIAL_MUST_USE_HOUSE'),forgedIssues.join(','));
  assert(forgedIssues.includes('INTERIOR_META'),forgedIssues.join(','));

  // 2. Valid bridge_aqueduct passes 100%, while filling underVoid or blocking deck headroom fails
  const bridge=createCoveredArchBridgeFixture();
  const cleanBridge=inspect(bridge,{strict:true});
  assert.deepEqual(cleanBridge.issues,[],`Bridge failed: ${cleanBridge.issues.join(',')}`);

  const pluggedArchIssues=inspect(bridge,{strict:true,build(ctx){
    let captured;
    const h=bridge.buildVisual({...ctx,inspectGrid:(g,...args)=>{captured=g;ctx.inspectGrid?.(g,...args);}});
    if(!ctx.lodLevel){
      const u=h.civicStructureMeta.underVoid;
      captured.box(u.x0,u.y0,u.z0,u.x1,u.y1,u.z1,paint('tile',0x777268));
    }
    return h;
  }}).issues;
  assert(pluggedArchIssues.includes('CIVIC_ARCH_VOID'),pluggedArchIssues.join(','));

  const blockedDeckIssues=inspect(bridge,{strict:true,build(ctx){
    let captured;
    const h=bridge.buildVisual({...ctx,inspectGrid:(g,...args)=>{captured=g;ctx.inspectGrid?.(g,...args);}});
    if(!ctx.lodLevel){
      captured.box(60,36,34,90,52,65,paint('tile',0x777268));
    }
    return h;
  }}).issues;
  assert(blockedDeckIssues.includes('CIVIC_DECK'),blockedDeckIssues.join(','));

  // 3. Valid subterranean_portal_stair passes 100%, while blocking clearPassage or removing lintel fails
  const portal=createSubterraneanPortalFixture();
  const cleanPortal=inspect(portal,{strict:true});
  assert.deepEqual(cleanPortal.issues,[],`Portal failed: ${cleanPortal.issues.join(',')}`);

  const blockedPortalIssues=inspect(portal,{strict:true,build(ctx){
    let captured;
    const h=portal.buildVisual({...ctx,inspectGrid:(g,...args)=>{captured=g;ctx.inspectGrid?.(g,...args);}});
    if(!ctx.lodLevel){
      const cp=h.civicStructureMeta.clearPassage;
      captured.box(cp.x0+4,cp.y0,cp.z0+4,cp.x0+8,cp.y0+10,cp.z0+8,paint('tile',0x555c68));
    }
    return h;
  }}).issues;
  assert(blockedPortalIssues.includes('CIVIC_BLOCKED_PASSAGE'),blockedPortalIssues.join(','));

  const missingLintelIssues=inspect(portal,{strict:true,build(ctx){
    let captured;
    const h=portal.buildVisual({...ctx,inspectGrid:(g,...args)=>{captured=g;ctx.inspectGrid?.(g,...args);}});
    if(!ctx.lodLevel){
      const cp=h.civicStructureMeta.clearPassage;
      captured.clearBox(cp.x0,cp.y1+1,cp.z0,cp.x1,cp.y1+6,cp.z1);
    }
    return h;
  }}).issues;
  assert(missingLintelIssues.includes('CIVIC_PORTAL_OR_STAIR'),missingLintelIssues.join(','));

  // 4. Archetype-specific sabotage checks for plaza_pavilion_stall, tower_belfry_scaffold, ruin_enclave, and CIVIC_META
  const badMetaIssues=inspect(portal,{strict:true,build(ctx){
    const h=portal.buildVisual(ctx);
    h.civicStructureMeta={archetype:'unknown_type',purpose:''};
    return h;
  }}).issues;
  assert(badMetaIssues.includes('CIVIC_META'),badMetaIssues.join(','));

  const plazaValidIssues=inspect(portal,{strict:true,build(ctx){
    const h=portal.buildVisual(ctx);
    h.civicStructureMeta={
      archetype:'plaza_pavilion_stall',
      purpose:'露天拱门前坪与雕花立柱',
      deck:{x0:12,x1:115,z0:10,z1:89,y:5},
      clearPassage:{x0:48,x1:79,y0:6,y1:53,z0:12,z1:37},
      focalBox:{x0:18,x1:47,y0:6,y1:85,z0:42,z1:57},
    };
    return h;
  }}).issues;
  assert.deepEqual(plazaValidIssues,[],`Plaza failed: ${plazaValidIssues.join(',')}`);

  const plazaMissingFocalIssues=inspect(portal,{strict:true,build(ctx){
    const h=portal.buildVisual(ctx);
    h.civicStructureMeta={
      archetype:'plaza_pavilion_stall',
      purpose:'无顶棚亦无主景体的裸地摊位',
      deck:{x0:12,x1:115,z0:10,z1:89,y:5},
      clearPassage:{x0:48,x1:79,y0:6,y1:53,z0:12,z1:37},
    };
    return h;
  }}).issues;
  assert(plazaMissingFocalIssues.includes('CIVIC_CANOPY_OR_FOCAL'),plazaMissingFocalIssues.join(','));

  const ruinValidIssues=inspect(portal,{strict:true,build(ctx){
    const h=portal.buildVisual(ctx);
    h.civicStructureMeta={
      archetype:'ruin_enclave',
      purpose:'残垣断壁遗迹门廊与碎石前坪',
      deck:{x0:12,x1:115,z0:10,z1:89,y:5},
      clearPassage:{x0:48,x1:79,y0:6,y1:53,z0:40,z1:59},
    };
    return h;
  }}).issues;
  assert.deepEqual(ruinValidIssues,[],`Ruin failed: ${ruinValidIssues.join(',')}`);

  const towerLowPlatformIssues=inspect(bridge,{strict:true,build(ctx){
    const h=bridge.buildVisual(ctx);
    h.civicStructureMeta={
      archetype:'tower_belfry_scaffold',
      purpose:'层高不足的伪造瞭望台',
      platforms:[
        {x0:4,x1:39,z0:34,z1:65,y:31},
        {x0:4,x1:39,z0:34,z1:65,y:38},
      ],
      clearPassage:{x0:48,x1:95,y0:3,y1:38,z0:4,z1:26},
    };
    return h;
  }}).issues;
  assert(towerLowPlatformIssues.includes('CIVIC_PLATFORMS'),towerLowPlatformIssues.join(','));
});

test('cutaway planes, clip selection and pause toggle through viewer handlers',()=>{
  const bar={children:[],replaceChildren(){this.children=[];},appendChild(b){this.children.push(b);},get childElementCount(){return this.children.length;}};
  globalThis.document={getElementById:()=>bar,createElement:()=>({classList:{toggle(){}},setAttribute(){},dataset:{}})};
  try{
    for(const i of [2,8,9,10]){
      const h=get(i).buildVisual(),cv=convertHandleToThreeGroup(h);
      const viewer=Object.assign(Object.create(AssetMuseumViewer.prototype),{renderer:{},activeConverted:cv,target:{y:0}});
      AssetMuseumViewer.prototype._configurePreview.call(viewer,h,i===2,{y:10},h.bounds.min.y);
      if(i===2){
        const material=cv.group.children[0].material;
        // Use the delivered story heights, not a previous sculpt's ceiling.
        // A below-grade foundation can add an independent lower clip.
        const [first,second]=h.interiorMeta.storyHeightsMeters;
        assert.ok(first>1.75 && second>1.75);
        const upper=()=>material.clippingPlanes.filter(p=>p.normal.y===-1).map(p=>p.constant);
        bar.children[2].onclick();assert.deepEqual(upper(),[first-.48]);
        bar.children[1].onclick();assert.deepEqual(upper(),[first+second-.55]);
        bar.children[0].onclick();assert.deepEqual(upper(),[]);
        assert.equal(material.clippingPlanes.length,h.bounds.min.y<-.3?1:0);
      }else if(i===10 && !h.animate){
        assert.equal(h.bounds.min.y,0);
        assert.equal(bar.children.some(b=>b.textContent==='暂停'),false);
        assert.equal(bar.childElementCount,cv.binding?1:0);
      }else{
        bar.children[4].onclick();assert.equal(viewer.activeClip,h.clips[4]);
        bar.children[5].onclick();assert(viewer.paused);
        bar.children[5].onclick();assert(!viewer.paused);
      }
      cv.dispose();h.dispose();
    }
  }finally{delete globalThis.document;}
});
