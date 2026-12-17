import { interiorIntents } from './InteriorIntents.js';
import { wantsInterior } from '../core/asset_runtime/AssetCadence.js';
import { InteriorFurnishingAndFurnitureInteraction } from '../systems/InteriorFurnishingAndFurnitureInteraction.js';

const ACCESSOR = Symbol('interior_accessor');
const isFiniteNum = value => typeof value === 'number' && Number.isFinite(value);

function readOwnData(obj, key) {
  if (!obj || typeof obj !== 'object') return undefined;
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return undefined;
  if (!Object.prototype.hasOwnProperty.call(desc, 'value')) return ACCESSOR;
  return desc.enumerable ? desc.value : undefined;
}

function resolveCandidateRooms(b, w, d) {
  const meta = b.interiorMeta && typeof b.interiorMeta === 'object' ? b.interiorMeta : null;
  const explicit = meta?.layout?.rooms ?? b.shellSpec?.rooms ?? meta?.shellRooms ?? meta?.shellSpec?.rooms;
  if (explicit !== undefined) return Array.isArray(explicit) ? explicit : [];
  if (!isFiniteNum(w) || !(w > 0) || !isFiniteNum(d) || !(d > 0)) return [];
  const rawFloors = meta ? readOwnData(meta, 'floors') : undefined;
  if (rawFloors === ACCESSOR) return [];
  if (rawFloors === undefined || rawFloors === null) {
    return [{ hx: w / 2, hz: d / 2, ceiling: 3 }];
  }
  // Numeric floor counts carry no measured elevation semantics; never throw or fabricate a room.
  if (!Array.isArray(rawFloors) || rawFloors.length === 0) return [];
  for (let i = 0; i < rawFloors.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(rawFloors, i);
    if (!desc || !Object.prototype.hasOwnProperty.call(desc, 'value') || !isFiniteNum(desc.value)) {
      return [];
    }
  }
  return [{ hx: w / 2, hz: d / 2, ceiling: rawFloors[rawFloors.length - 1] + 3 }];
}

/** Serializes entry/exit across async pack loads. A cancelled entry releases its scope. */
export function createInteriorRuntime(controller,worldSeed) {
  let current=null, desired=null, busy=false, elapsed=1, activeWorld=null;
  async function reconcile() {
    if(busy) return;
    busy=true;
    try {
      while(current?.id!==desired?.id) {
        if(current) {
          await controller.leaveBuildingInterior(current.id);
          current=null;
          activeWorld?.invalidateSpatialEvidence?.('interior_exited');
        }
        const next=desired;
        if(next && !controller._disposed) {
          await controller.enterBuildingInterior({...next,buildingId:next.id,worldSeed});
          current=next;
          activeWorld?.invalidateSpatialEvidence?.('interior_entered');
        } else break;
      }
    } finally { busy=false; }
  }
  return {
    controller,
    async update(dt,world,hero) {
      if (world) activeWorld=world;
      controller.articulated?.update(dt);
      elapsed+=dt;
      if(elapsed<.25) return;
      elapsed=0;
      const p=hero?.position;
      const buildings=p && world?.getHydratedInteractiveProps?.({x:p.x,z:p.z,radiusM:26})?.buildingsWithRooms;
      desired=null;
      let nearest=Infinity;
      for(const b of buildings||[]) {
        if(!b || (!b.shellSpec && !b.interiorMeta && !b.rooms?.length)) continue;
        if(!isFiniteNum(b.x) || !isFiniteNum(b.z)) continue;
        const scale=b.scale??1;
        if(!isFiniteNum(scale) || !(scale>0)) continue;
        const dx=p.x-b.x,dz=p.z-b.z,c=Math.cos(b.yaw||0),s=Math.sin(b.yaw||0);
        const u=(dx*c-dz*s)/scale,v=(dx*s+dz*c)/scale;
        const y=((p.y??0)-(b.y??0))/scale;
        const [w,d]=Array.isArray(b.interiorMeta?.footprintMeters)
          ? b.interiorMeta.footprintMeters
          : [b.obb?.hx*1.6,b.obb?.hz*1.6];
        const rooms=resolveCandidateRooms(b,w,d);
        for(const r of rooms) {
          if(!r || !isFiniteNum(r.hx) || !(r.hx>0) || !isFiniteNum(r.hz) || !(r.hz>0)) continue;
          const floor=r.floorY??0;
          if(y<floor-1 || y>floor+(r.ceiling??3)) continue;
          const gap=Math.max(0,Math.abs(u-(r.x||0))-r.hx,Math.abs(v-(r.z||0))-r.hz)*scale;
          if(gap<nearest && wantsInterior(gap,b.id===current?.id,1.5,3)) {
            nearest=gap;
            desired=b;
          }
        }
      }
      if(!controller._disposed) await reconcile();
    },
    async dispose(){ desired=null; try { await reconcile(); } finally { activeWorld=null; } },
  };
}

export function connectInteriorRuntime(game,worldId,seed,rebuild) {
  const world=game.worldDirector;
  const scene=game.renderer3d?.scene;
  const shared=world?.interiorFurnishingController || world?.interiorInteractionSystem;
  let controller=game.interiorFurnitureController;
  if(shared && !shared._disposed) controller=shared;
  else if(rebuild || !controller || controller._disposed) {
    void controller?.dispose();
    controller=new InteriorFurnishingAndFurnitureInteraction({scene,sessionId:'furnishing_'+worldId});
  }
  if(!controller.scene && scene) {
    controller.scene=scene;
    const halo=controller.getBrassHaloObject3D?.();
    if(halo && !halo.parent) scene.add(halo);
  }
  if(world && world.interiorInteractionSystem!==controller) world.setInteriorInteractionSystem?.(controller);
  if(game.interiorRuntime?.controller!==controller || rebuild) {
    void game.interiorRuntime?.dispose();
    game.interiorRuntime=createInteriorRuntime(controller,seed);
  }
  game.interiorFurnitureController=controller;
  if (game.pendingFurniture) restoreFurniture(game,game.pendingFurniture);
}

/** Route only successful entries. A second press still releases the occupied socket. */
export function interactWithInterior(game) {
  const hero=game._getSelectedUnit?.()||game.party?.[0];
  if(!hero?.position||game.combat?.inCombat||game._fishingOverlayOpen) return false;
  const ctrl=game.interiorFurnitureController||game.worldDirector?.interiorInteractionSystem;
  const {winner,prompts}=interiorIntents(game,hero,ctrl?._disposed?null:ctrl);
  if (!winner) return false;
  game.hud?.setInteractionPrompts?.(prompts);
  const result=winner.run();
  if (typeof result?.then==='function') {
    void result.then(r=>{if (!r.ok) game.hud?.showRegionBanner?.('互动未完成',r.message);},
      ()=>game.hud?.showRegionBanner?.('互动未完成','房间已断开'));
    return true;
  }
  if (typeof result==='boolean') return result;
  if(!result?.ok) return false;
  if(result.transitioned==='entered') {
    if(result.craftingStationType==='exchange_counter') game.openRegionalTrade?.();
    else if(result.prompt) game.hud?.showRegionBanner?.(result.prompt.promptZh,result.craftingSession?.stationTypeZh||'');
  }
  return true;
}

/** The existing extension bag is round-tripped by both the quick and canonical save paths. */
export function restoreFurniture(game,save) {
  game.pendingFurniture=save??{version:1,containers:[],poses:[]};
  const controller=game.interiorFurnitureController;
  if (!controller?.articulated || controller._disposed) return;
  controller.restoreFurniture(game.pendingFurniture);
  game.pendingFurniture=null;
}
