import * as THREE from 'three';
import { resolveQuestAsset } from '../domain/quests/seed/QuestAssets.js';
import { resolveCanonicalAssetRef } from '../content/packs/AssetIdAliases.js';
import { ResourceScope } from '../core/ResourceScope.js';
import { DeterministicPrngStream } from '../world/generation/WorldRngStreams.js';
import { resolveWorldFixedHubSitePlan } from '../world/FixedHubSitePlans.js';
import { sampleFootprint } from '../world/terrain/index.js';
import { mountBlocks } from './WorldBlendingRuntimeAdapter.js';

export function portLandmark(hub,role) {
  return hub && resolveWorldFixedHubSitePlan(hub.hubId,hub)?.buildings.find(b=>b.role===role);
}

/** Locations are saved on first visit. Search the walkable side of a pier or doorway. */
export function findSceneAnchor(world,seed,name,ctx,instance) {
  const rng=new DeterministicPrngStream(JSON.stringify([seed,name,instance]));
  const pier=name==='breakwater'||name==='tidal_cave';
  const building=(pier||name==='auction') && portLandmark(ctx.hub,pier?'angling_pier':'auction_hall');
  const origin=building||ctx.position;
  const angle=building?building.yaw+(name==='tidal_cave'?.96:0):rng.nextFloat()*2*Math.PI;
  const radius=building?8:name==='private_trail'||name==='glade'?12:3.5;
  const sample=(x,z)=>world.getWalkableY(x,z);
  for(let i=0;i<40;i++) {
    const a=angle+(i%2?1:-1)*i*.19,r=radius+i*.18;
    const x=origin.x+Math.sin(a)*r,z=origin.z+Math.cos(a)*r;
    if(!world.isWalkable(x,z)||!world.isWalkable(x+1.2,z+.6)) continue;
    const base=sampleFootprint({x:x+.6,z:z+.3,hx:1,hz:.65},sample);
    if(base.minY>ctx.waterY && base.slopeDeg<25) return {x,z};
  }
  return null;
}

/** Cloned meshes borrow shared buffers from the world. Only the local supports are owned. */
export function spawnQuestEntity(game,entity) {
  const {id,spec,position,blocks,request}=entity;
  const scope=new ResourceScope(id);
  const group=new THREE.Group();
  group.name=id;
  scope.track(group);
  game.renderer3d.scene.add(group);
  mountBlocks(blocks,group,scope);
  const hydrator=game.worldDirector.packWorldHydrator;
  async function load(packId,assetId) {
    if (hydrator.sceneAssets) return (await hydrator.sceneAssets.mount(packId,assetId,0,scope))?.group;
    await hydrator.preloadPacks([packId]);
    if (!scope.disposed) return hydrator.cloneLoadedAsset(packId,assetId);
  }
  async function mount() {
    let obj;
    const target=request && resolveCanonicalAssetRef(request.targetPackId,request.assetId);
    if(target && hydrator.registry?.get?.(target.packId)?.enabled!==false &&
      hydrator.registry?.has?.(target.packId)!==false) {
      try {
        obj=await load(target.packId,target.assetId);
        if(scope.disposed) return;
      } catch {
        // Partial delivery or a stale chunk must not block the verified fallback.
      }
    }
    const fallback=request ? {packId:request.fallbackPackId,assetId:request.fallbackAssetId} : spec;
    const resolution=resolveQuestAsset(fallback,request,()=>!!obj);
    if(!obj) {
      obj=await load(resolution.packId,resolution.assetId);
      if(scope.disposed) return;
    }
    if(!obj) throw Error('Missing scene model '+resolution.assetId);
    entity.resolution=resolution;
    entity.spec={...spec,...resolution};
    group.userData.questAsset=resolution;
    const bounds=new THREE.Box3().setFromObject(obj);
    const height=bounds.max.y-bounds.min.y;
    if(spec.kind==='npc'&&height>0) obj.scale.multiplyScalar(1.74/height);
    obj.position.set(position.x,position.y-bounds.min.y*obj.scale.y,position.z);
    group.add(obj);
  }
  entity.ready=mount().catch(error=>{ if(!scope.disposed) console.error('Quest scene',error); });
  return ()=>scope.dispose();
}

export { startQuestCombat } from './SeedQuestCombat.js';
