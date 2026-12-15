import test from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { packSources, packSource, selectSources, readDescriptor } from '../src/core/asset_runtime/PackSources.js';
import { createRuntimePackLoader } from '../src/core/asset_runtime/RuntimePackLoader.js';
import { compileAssetRoutes, describeAsset } from '../src/core/asset_runtime/AssetRoutes.js';
import { PackWorldHydrator } from '../src/world/PackWorldHydrator.js';
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import { componentFrame, resolveAnchors } from '../src/core/authoring/ComponentFrame.js';
import { rackExample, displayPort } from '../src/world/interaction/AtomicTemplates.js';
import { readAtomicSpec, fitItem } from '../src/world/interaction/AtomicSpec.js';
import { loadAssetCatalog } from '../scripts/engineering/lib/asset-catalog.mjs';
import { traceRoutes } from '../scripts/engineering/check-asset-routes.mjs';
import { checkPackDelivery } from '../scripts/build/pack-delivery.mjs';

const packId='pack_c12_quest_bespoke_props', assetId='qst_splitjaw_overturned_cart';

test('single-pack preview and metadata reads fail closed without loading an instance',async()=>{
  const rec=selectSources(packSources(),packId)[0];
  const {modulePath}=rec;
  const disabled={...rec,enabled:false};
  assert.throws(()=>selectSources([disabled],packId));
  assert.throws(()=>selectSources([rec],'absent'));
  assert.throws(()=>packSource(modulePath,disabled,{}));
  assert.throws(()=>packSource('./other/index.js',rec,{}));
  assert.throws(()=>packSource(modulePath,rec,{}),/not bundled/);
  const descriptor={packId,domain:rec.domain,entries:[],load(){ assert.fail('instance load'); }};
  const modules={['../../content/packs/'+modulePath.slice(2)]:()=>({pack:descriptor})};
  assert.equal(await readDescriptor(rec,(path,r)=>packSource(path,r,modules)),descriptor);
  await assert.rejects(readDescriptor(rec,()=>({...descriptor,domain:'wrong'})),/mismatch/);
  assert.equal((await loadAssetCatalog([disabled],()=>assert.fail())).routes.all.length,0);
});

test('real catalog, validated session and world share C12 identity, deduplicate inflight, release once',async()=>{
  const record=selectSources(packSources(),packId)[0];
  const view=await readDescriptor(record);
  const loader=createRuntimePackLoader();
  const first=loader.loadPack(packId);
  assert.equal(loader.loadPack(packId),first);
  const loaded=await first;
  assert.equal(view,loaded.descriptor);
  const world=new PackWorldHydrator({packLoader:loader});
  try {
    const [entries]=await world.preloadPacks([packId,packId]);
    assert.equal(entries.get(assetId),view.entries.find(e=>e.id===assetId));
    assert.equal(world.cloneLoadedAsset(packId,'absent'),null);
  } finally { world.dispose(); loader.dispose(); }
  assert.equal(loaded.scope.disposed,true);
  await assert.rejects(loader.loadPack(packId),/disposed/);
});

const fixture=(id,extra={})=>({id,buildVisual(){ assert.fail('unexpected mesh'); },...extra});
test('declarations route empty hosts, independent items and families without guessing from names',()=>{
  const {rack,prop}=rackExample();
  const entries=[fixture('weather',{category:'weather_curtain'}),fixture('rack',rack),
    fixture('tool',prop),fixture('fox',{creatureFamily:{id:'fox'}}),fixture('rack_clone',{clothParts:[{}]})];
  const routes=compileAssetRoutes([{packId,entries}]);
  assert.deepEqual(routes.select('world').map(e=>e.assetId),['fox','rack','rack_clone','tool']);
  assert.equal(routes.exact(packId,'weather'),null);
  assert.equal(routes.exact(packId,'weather','gallery').system,'weather_fx');
  assert.equal(routes.exact('other','rack'),null);
  assert.equal(routes.exact(packId,'fox','family').family,'fox');
  assert.equal(routes.exact(packId,'rack_clone','host'),null);
  assert.deepEqual(routes.exact(packId,'rack_clone').channels,['clothParts']);
  assert.deepEqual(routes.exact(packId,'rack','host').ports,['display','display']);
  assert.ok(Object.isFrozen(routes.select('item')));
  assert.throws(()=>describeAsset(packId,{...entries[0],...rack}),/Nonphysical/);
  assert.throws(()=>describeAsset(packId,fixture('broken',{creatureFamily:{}})));
  assert.throws(()=>compileAssetRoutes([{packId,entries:[...entries,entries[0]]}]),/Duplicate/);
  assert.throws(()=>compileAssetRoutes([{packId,entries},{packId:'other',entries}]),/Ambiguous/);
  assert.throws(()=>compileAssetRoutes([{packId,entries},{packId,entries:[]}]),/Duplicate pack/);
});

test('reference audit distinguishes accepted fallbacks, promotions and invalid hub and registry references',()=>{
  const descriptors=[{packId,entries:[fixture('prop'),fixture('event',{category:'narrative'})]}];
  const quest={id:'q',cast:[],scenes:[{id:'s',props:[{assetId:'prop',packId,customAssetRef:'custom'}]}],
    customAssetRequests:[{assetId:'custom',targetPackId:packId}]};
  const hub={hubId:'h',buildings:[],streetFurniture:[],streetTrees:[],npcs:[],
    centerpiece:{assetId:'prop',packId:'other',placementId:'p'}};
  const trace=()=>traceRoutes({descriptors,routes:compileAssetRoutes(descriptors)},
    [{id:'card',asset:[packId,'event']}],[quest],[hub]);
  const pending=trace();
  assert.deepEqual(pending.errors.map(e=>e.kind),['card','hub']);
  assert.deepEqual(pending.summary.links,{scene:1});
  assert.match(pending.rows.find(r=>r.assetId==='prop').preview,/onlyPack=pack_c12_quest_bespoke_props&asset=prop/);
  descriptors[0].entries.push(fixture('custom'));
  assert.deepEqual(trace().summary.links,{scene:1,bespoke:1});
});

test('emitted chunks must be reachable from the correct application, including shared lazy imports',()=>{
  const root=resolve('.'), entry='index.html';
  const packs=['a','b','c'].map(packId=>({packId,modulePath:'./'+packId+'/index.js',enabled:packId!=='c'}));
  const chunk=(fileName,idx)=>({type:'chunk',fileName,imports:[],dynamicImports:[],
    modules:{[resolve(root,'src/content/packs',packs[idx].modulePath)]:{}}});
  const bundle={a:{...chunk('a',0),isEntry:true,facadeModuleId:resolve(root,entry)},b:chunk('b',1)};
  assert.throws(()=>checkPackDelivery(bundle,entry,root,packs),/Unreachable/);
  assert.throws(()=>checkPackDelivery(bundle,'asset-viewer.html',root,packs),/Missing/);
  bundle.a.dynamicImports.push('b');
  assert.deepEqual(checkPackDelivery(bundle,entry,root,packs),{entry,eager:['a'],lazy:['b']});
  bundle.a.imports.push('b');
  assert.deepEqual(checkPackDelivery(bundle,entry,root,packs).eager,['a','b']);
});

test('fixed stamps rotate local grain and contact normals together at all four quarter turns',()=>{
  for (let turns=0;turns<4;turns++) {
    const grid=new VoxelCraftGrid(12,9,12,{voxelSizeMeters:.1});
    const frame=componentFrame(grid,{origin:[5,2,6],size:[3,2,4],turns});
    frame.box(0,0,0,2,1,3,(u,v,w)=>100*u+10*v+w);
    assert.equal(grid.get(...frame.cell(2,1,3))&0xffffff,213);
    assert.deepEqual(frame.cell(0,0,1),[[5,2,7],[6,2,6],[5,2,5],[4,2,6]][turns]);
    const [top]=resolveAnchors(grid,[frame.anchor(1,1.5,1.5)]);
    const {bounds,stats}=grid.meshWithBakedAO();
    assert.deepEqual(top.at,[0,bounds.max.y,0]);
    assert.equal(stats.solidVoxels,24);
    const {rack,prop}=rackExample();
    const port={...displayPort('top','front',top.at,[.3,1.4,.2],['long_gear']),rotation:top.rotation};
    rack.atomicSpec.ports=[port];
    assert.equal(fitItem(readAtomicSpec(rack).ports[0],readAtomicSpec(prop).item).ok,true);
  }
});

test('bad frame bounds fail before writing, occupied pivot accounts for later asymmetric stamps',()=>{
  const grid=new VoxelCraftGrid(12,10,8,{voxelSizeMeters:.125});
  assert.throws(()=>resolveAnchors(grid,[]),/empty/);
  assert.throws(()=>componentFrame(grid,{origin:[1,1,1],size:[4,2,2],turns:1}),/outside/);
  const frame=componentFrame(grid,{origin:[3,2,1],size:[2,2,2]});
  assert.throws(()=>frame.box(0,0,0,2,1,1,5));
  assert.equal(grid.cells.some(Boolean),false);
  frame.box(0,0,0,1,1,1,5);
  const corner=frame.anchor(-.5,-.5,-.5);
  grid.set(10,6,6,7);
  const {min}=grid.meshWithBakedAO().bounds;
  assert.deepEqual(resolveAnchors(grid,[corner])[0].at,[min.x,min.y,min.z]);
});

test('hydration records failure until retry, rejects duplicate IDs and disposes only owned loaders',async()=>{
  let loads=0;
  const external={async loadPack(){
    loads++;
    return {entries:loads===1?[fixture('a'),fixture('a')]:[fixture('a')]};
  },dispose(){assert.fail('borrowed loader');}};
  const first=new PackWorldHydrator({packLoader:external});
  assert.deepEqual(await first.preloadPacks([packId]),[null]);
  assert.equal(first.getStats().packFailures[packId],'PACK_LOAD_FAILED');
  assert.equal((await first.preloadPacks([packId]))[0].size,1);
  assert.deepEqual(first.getStats().packFailures,{});
  first.dispose();
  const second=new PackWorldHydrator();
  const [entries]=await second.preloadPacks([packId]);
  assert.ok(entries.has(assetId));
  second.dispose();
  assert.equal(second.loader.disposed,true);
});

test('author templates pass the existing pack import boundary and retain gameplay export identity',async()=>{
  const {auditPackJsSource}=await import('../scripts/engineering/validate-asset-packs.mjs');
  const pure=await import('../src/core/authoring/PortDeclarations.js');
  assert.equal(displayPort,pure.displayPort);
  const audit=path=>auditPackJsSource("import { displayPort } from '../../../"+path+"';",
    'fixture/index.js',{repoRoot:resolve('.'),repoRelPath:'src/content/packs/fixture/index.js'});
  assert.deepEqual(audit('core/authoring/PortDeclarations.js'),[]);
  assert.ok(audit('world/interaction/AtomicTemplates.js').some(e=>e.code==='FORBIDDEN_CORE_IMPORT'));
});
