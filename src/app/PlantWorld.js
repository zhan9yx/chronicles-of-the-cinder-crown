import { Group, Vector3 } from 'three';
import { ALL_ITEMS_CATALOG } from '../rules/UnifiedRulesAndNarrativeBridge.js';
import { worldRegistry } from '../content/world_registry/index.js';
import { sourcesFor } from '../domain/world/WorldSources.js';
import { computeDeterministicHash128 } from '../core/IdentityIds.js';
import { CHUNK_SIZE_M } from '../world/MacroWorldGraph.js';
import { closestPointsSegmentLocalBox, quatInverseRotateVec3 } from '../physics/SpatialWorld.js';
import { runPortAction } from '../world/interaction/StationRecipes.js';
import { hostSpec } from '../core/authoring/PortDeclarations.js';
import { createPlantSource } from '../world/botany/PlantSource.js';
import { buildPlant, planPlant, plantSite, plantVersion } from '../world/botany/PlantStand.js';
import { bindPlantBatch } from '../world/botany/PlantBatch.js';
import { worldSight } from './WorldSight.js';

const goods = {herb:'herb_yarrow_styptic',timber:'raw_timber_logs',resin:'herb_pine_resin_amber',
  sweet_forest_berry:'sweet_forest_berry',bog_reed_pollen_dust:'bog_reed_pollen_dust'};

// Preserve a host's own catalog and all exact model bindings. An unmapped
// crop still grows, but cannot become a source or advertise a gather prompt.
export function plantGoods(options) {
  const {registry=worldRegistry,items=[],hasItem=id=>ALL_ITEMS_CATALOG[id]?.id===id}=options;
  const added=[];
  for (const [cardId,itemId] of Object.entries(goods)) {
    if (items.some(r=>r.cardId===cardId || r.itemId===itemId) || registry.get(cardId)?.id!==cardId ||
        hasItem(itemId)!==true) continue;
    added.push({cardId,itemId,packId:null,assetId:null});
  }
  return {...options,hasItem,items:[...items,...added]};
}

const outdoor=actor=>actor?.position && !(actor.domainId??0) && !(actor.floorId??0);
const seedId=seed=>computeDeterministicHash128(String(seed));
const fail=reason=>({ok:false,reason});
const clock=g=>g.unifiedWorld?.simMs??g.pendingUnifiedWorld?.simMs??0;
const ground=(x,y,z)=>({position:{x,y,z},yaw:Math.PI});

function harvestHost(plant) {
  const {id,site,fit,yaw}=plant;
  const root=new Group();
  root.position.fromArray(fit.at);
  root.rotation.y=yaw;
  const z=plant.habit.form==='tree'?.9:.6;
  const socket={id:'pick',actionId:site.requiresCut && plant.habit.form!=='reed'
    ?'work_chop_firewood':'idle_breathing_look',approachLocal:ground(0,0,z+.28),
    contactLocal:ground(0,0,z),exitLocal:ground(0,0,z+.28)};
  const port={id:site.portId,kind:'resource',socket:socket.id,at:[0,0,z]};
  const entry={interactionSockets:[socket],atomicSpec:hostSpec(port)};
  const contact=root.localToWorld(new Vector3(0,0,z));
  return {id,entry,root,contact,socket:{...socket,id:id+'::pick',entityId:id}};
}

// Use the same exact segment vs rotated box distance as the movement sweep.
// checkCapsuleOverlap deliberately ignores all trigger shapes.
function brushes(position,bounds,radius,height) {
  const {center:c,orientation:q,halfExtents:e}=bounds;
  const local=y=>quatInverseRotateVec3(q,position.x-c.x,position.y+y-c.y,position.z-c.z);
  const a=local(radius),b=local(height-radius);
  const out={};
  closestPointsSegmentLocalBox(a.x,a.y,a.z,b.x,b.y,b.z,e.x,e.y,e.z,out);
  return out.dist<radius;
}

function loadSource(site,authorize,saved) {
  const source=createPlantSource({sites:[site],authorize});
  if (saved && !source.restore(saved).ok) {
    source.dispose();
    throw Error('Invalid plant source');
  }
  return source;
}

// A stand produces one portion per generation. Validate the actual receipts
// in a single pass, without trusting a saved generation as a loop bound.
function verifyHarvests(expected,claimed,hasExternalSource) {
  const seen=new Set();
  for (const event of claimed) {
    const match=/^plant\/([a-f0-9]{32})\/(0|[1-9]\d*)\/1$/.exec(event);
    if (!match) continue;
    const [,identity,index]=match;
    const row=expected.get(identity);
    if (!row && hasExternalSource) continue;
    if (!row || seen.has(event) || !(Number(index)<row.count)) throw Error('Unexpected plant receipt');
    seen.add(event);
    row.found++;
  }
  for (const row of expected.values()) if (row.count!==row.found) throw Error('Missing plant receipt');
}

// Each chunk owns only live drawing, collisions and reservations. The save
// keeps changed placements even if no chunk has been loaded since restore.
export class PlantWorld {
  constructor(world,options={},save,claimed=[]) {
    this.world=world;
    this.game=world.game;
    this.rows=new Map();
    this.regions=new Map();
    this.changed=new Map();
    this.enabled=options?.enabled!==false;
    this.worldId=save?.worldId;
    this.seedKey=save?.seedKey;
    if (options?.placements) {
      this.placements=new Map();
      const ids=new Set();
      for (const p of structuredClone(options.placements)) {
        const {id}=plantSite('check',p.regionId,p.placementId,p.species);
        if (ids.has(id) || p.at?.length!==3 || !Array.from(p.at).every(Number.isFinite) ||
            p.regionId!==[p.at[0],p.at[2]].map(n=>Math.floor(n/CHUNK_SIZE_M)).join(','))
          throw Error('Invalid or duplicate plant placement');
        ids.add(id);
        if (!this.placements.has(p.regionId)) this.placements.set(p.regionId,[]);
        this.placements.get(p.regionId).push(p);
      }
    }
    if (save!=null) {
      if (save.version!==plantVersion || !Array.isArray(save.sites) || !save.worldId ||
          !save.seedKey || (this.game.seed && seedId(this.game.seed)!==save.seedKey))
        throw Error('Invalid plant world');
      const expected=new Map();
      for (const record of save.sites) {
        const {regionId,placementId,species,source}=record;
        const {site,id}=plantSite(this.worldId,regionId,placementId,species);
        if (!site || !source || this.changed.has(id)) throw Error('Invalid plant record');
        const restored=loadSource(site,()=>false,source);
        const {identity,generation,remaining}=restored.inspect(id,site.portId);
        restored.dispose();
        expected.set(identity,{count:generation+(remaining===0?1:0),found:0});
        this.changed.set(id,structuredClone(record));
      }
      verifyHarvests(expected,claimed,typeof world.options?.readSource==='function');
    }
  }

  owns(id) { return !!this.rows.get(id)?.host; }

  readSource(id,port,verb,ctx) {
    return this.rows.get(id)?.source?.readSource(id,port,verb,ctx,true);
  }

  commitSource(change) {
    return this.rows.get(change.hostId)?.source?.commitSource(change)===true;
  }

  gather(cmd,ctx) {
    const row=this.rows.get(cmd.hostId);
    if (!row?.source || this.world.client || !outdoor(ctx.actor)) return fail('denied');
    if (!row.source.advance(ctx.simMs).ok) return fail('invalid_time');
    const {site}=row.plant;
    const state=row.source.inspect(cmd.hostId,cmd.portId);
    if (!state) return fail('missing_source');
    if (site.requiresCut && state.durability>1) {
      return runPortAction(this.game.transactionCoordinator,cmd,ctx,['resource'],()=>{
        const hit=row.source.damage({actorId:cmd.actorId,hostId:cmd.hostId,portId:cmd.portId,
          amount:1,generation:state.generation,expectedDurability:state.durability},ctx);
        return hit.ok?{ok:true}:hit;
      });
    }
    return this.world.resources.handle(cmd,ctx);
  }

  stage(row) {
    if (this.world.client) return this.remote?.states.get(row.plant.id)??'hidden';
    if (!row.source) return 'wild';
    const {id,site}=row.plant;
    const s=row.source.inspect(id,site.portId);
    if (!s.remaining) return 'spent';
    return s.durability<site.durability?'cut':'ready';
  }

  remember(row) {
    if (!row.source) return;
    const {id,site,species}=row.plant;
    const {regionId,placementId,durability}=site;
    const s=row.source.inspect(id,site.portId);
    if (s.generation || !s.remaining || s.durability!==durability)
      this.changed.set(id,{regionId,placementId,species,source:row.source.serialize()});
  }

  serialize() {
    for (const row of this.rows.values()) this.remember(row);
    if (!this.worldId) return null;
    const sites=[...this.changed.keys()].sort().map(id=>structuredClone(this.changed.get(id)));
    return {version:plantVersion,seedKey:this.seedKey,worldId:this.worldId,sites};
  }

  publicScene() {
    if (!this.worldId || this.world.client) return null;
    return {version:plantVersion,worldId:this.worldId,seedKey:this.seedKey,
      rows:[...this.rows.values()].map(row=>[row.plant.id,this.stage(row)])};
  }

  receiveScene(scene) {
    if (!this.world.client) return;
    const previous=this.remote;
    this.remote=null;
    if (scene?.version===plantVersion && typeof scene.worldId==='string' && scene.worldId.length<=128 &&
        scene.worldId.trim() && Array.isArray(scene.rows)) {
      const states=new Map();
      for (const pair of scene.rows) {
        if (!Array.isArray(pair) || pair.length!==2 || typeof pair[0]!=='string' || states.has(pair[0]) ||
            !['ready','spent','cut','wild'].includes(pair[1])) break;
        states.set(pair[0],pair[1]);
      }
      if (states.size===scene.rows.length)
        this.remote={worldId:scene.worldId,seedKey:scene.seedKey,states};
    }
    if (previous?.worldId!==this.remote?.worldId || previous?.seedKey!==this.remote?.seedKey) this.clear();
  }

  nearest(hero) {
    if (!outdoor(hero) || this.disposed) return null;
    let best=null;
    for (const row of this.rows.values()) {
      const {host}=row;
      if (!host || !['ready','cut'].includes(this.stage(row))) continue;
      const distanceM=host.contact.distanceTo(hero.position);
      if (!(distanceM<=2.6) || (best && best.distanceM<=distanceM)) continue;
      if (this.world.client && !worldSight(this.game,hero.position,host.contact)) continue;
      const offer=this.world.offer(hero.id,host.id,host.socket.id);
      if (offer?.verbs.includes('gather')) best={distanceM,socketId:host.socket.id,
        intent:{hostId:host.id,portId:offer.portId,verb:'gather'}};
    }
    return best;
  }

  speedScale(hero) {
    if (!outdoor(hero) || !this.rows.size || !this.spatial?.queryCollidersInAabb) return 1;
    const {x,y,z}=hero.position, radius=.3, height=1.8;
    const bounds={min:{x:x-radius,y,z:z-radius},max:{x:x+radius,y:y+height,z:z+radius}};
    const colliders=this.spatial.queryCollidersInAabb(bounds,{domainId:0,layerMask:2,includeTriggers:true});
    let scale=1;
    for (const c of colliders) {
      const row=this.rows.get(c.ownerId);
      if (row?.visible && c.tag==='flora_slow' && row.plant.shape.speedScale<scale &&
          brushes(hero.position,c.bounds,radius,height)) scale=row.plant.shape.speedScale;
    }
    return scale;
  }

  mount(plant) {
    const {site,id}=plant;
    const row={plant,colliders:[]};
    const sockets=this.world.controller.socketRegistry;
    try {
      const bound=site && this.world.bindings.itemsForCard(site.itemId).length===1 &&
        sourcesFor({...site,via:'gather'},this.world.resources.registry).some(card=>card.id===site.itemId);
      if (bound) {
        if (!this.world.client) {
          const authorize=(cmd,ctx)=>!this.world.client && this.world.lease.current(cmd.actorId)===ctx.session &&
            ctx.session?.phase==='Active' && outdoor(ctx.actor) && (cmd.verb==='gather' || cmd.amount===1);
          row.source=loadSource(site,authorize,this.changed.get(id)?.source);
        }
        const host=harvestHost(plant);
        if (sockets.getSocket(host.socket.id) || this.world.hosts.has(id)) throw Error('Duplicate plant host');
        sockets.registerSocket(host.socket);
        row.host=host;
        row.off=this.world.bind(host);
      }
      this.rows.set(id,row);
      return row;
    } catch (error) {
      this.unmount(row);
      throw error;
    }
  }

  unmount(row) {
    this.remember(row);
    row.off?.();
    if (row.host) void this.world.controller.socketRegistry.unregisterEntity(row.host.id);
    for (const id of row.colliders) this.spatial.unregisterCollider(id);
    row.source?.dispose();
    row.plant.wind.dispose();
    this.rows.delete(row.plant.id);
    this.dirty=true;
  }

  project(row,pos) {
    const {plant,source}=row;
    if (source) source.advance(clock(this.game));
    const stage=this.stage(row);
    const [x,,z]=plant.fit.at;
    const lod=Math.hypot(pos.x-x,pos.z-z)<18?0:1;
    if (row.stage===stage && row.lod===lod) return;
    const visible=stage!=='hidden' && (stage!=='spent' || !!plant.kind.perennial);
    if (this.spatial && visible!==row.visible) {
      if (visible) for (const collider of plant.shape.colliders) {
        this.spatial.registerCollider(collider);
        row.colliders.push(collider.id);
      }
      else for (const id of row.colliders.splice(0)) this.spatial.unregisterCollider(id);
    }
    Object.assign(row,{stage,lod,visible});
    this.dirty=true;
  }

  update(hero,underground=false) {
    if (this.disposed) return;
    const director=this.game.worldDirector,stream=director?.chunkStreamer;
    const seed=director?.seed,client=this.world.client;
    if (seed!==this.seed) {
      this.seed=seed;
      this.localKey=seedId(seed);
    }
    if (!this.enabled || underground || !outdoor(hero) || !seed || !stream?.loadedChunks ||
        !director.samplePlantTerrain || (client && this.remote?.seedKey!==this.localKey)) {
      if (this.regions.size) this.clear();
      return;
    }
    if (!client) {
      this.seedKey??=this.localKey;
      this.worldId??=seedId(JSON.stringify([this.game.activeWorldId??null,seed]));
      if (this.seedKey!==this.localKey) { this.clear(); return; }
    }
    const worldId=client?this.remote.worldId:this.worldId;
    const parent=stream.microFoliage?.group??stream.rootGroup;
    if (this.parent!==parent || this.spatial!==this.game.spatialWorld || this.stream!==stream) {
      this.clear();
      this.parent=parent;
      this.stream=stream;
      this.spatial=this.game.spatialWorld;
    }
    const zones=stream.microFoliage?.dynamicArenaExclusionZones;
    const exclusionsChanged=zones!==this.zones || zones?.length!==this.zoneCount;
    this.zones=zones;
    this.zoneCount=zones?.length;
    const forbidden=p=>stream.microFoliage?.isInsideExclusionZone?.(p.at[0],p.at[2],.5);
    const sample=(x,z)=>director.samplePlantTerrain(x,z);
    const pos=hero.position;
    const cx=Math.floor(pos.x/CHUNK_SIZE_M),cz=Math.floor(pos.z/CHUNK_SIZE_M);
    const nearby=new Map();
    for (const chunk of stream.loadedChunks.values()) {
      if (Math.abs(chunk.cx-cx)<=2 && Math.abs(chunk.cz-cz)<=2) nearby.set(chunk.cx+','+chunk.cz,chunk);
    }
    for (const [key,r] of this.regions) {
      if (nearby.get(key)===r.chunk && (!exclusionsChanged ||
          (r.rows.length && !r.rows.some(row=>forbidden(row.plant.fit)) && !r.excluded))) continue;
      for (const row of r.rows) this.unmount(row);
      this.regions.delete(key);
    }
    for (const [regionId,chunk] of nearby) {
      if (this.regions.has(regionId)) continue;
      const rows=[];
      try {
        const placements=this.placements?this.placements.get(regionId)??[]:[planPlant(seed,chunk,sample)];
        let excluded=false;
        for (const p of placements) {
          if (!p || forbidden(p)) { excluded=true; continue; }
          const plant=buildPlant(seed,worldId,p,sample);
          if (plant.ok) rows.push(this.mount(plant));
          else this.lastFinding=plant;
        }
        this.regions.set(regionId,{chunk,rows,excluded});
      } catch (error) {
        for (const row of rows) this.unmount(row);
        this.lastFinding=fail(error.message);
      }
    }
    try {
      for (const row of this.rows.values()) this.project(row,pos);
      if (parent) {
        this.batch??=bindPlantBatch(parent);
        if (this.dirty) this.batch.sync([...this.rows.values()]);
        this.batch.update(stream.microFoliage?.plantFrame?.()??{seconds:clock(this.game)/1000,wind:[0,0,0]});
      }
      this.dirty=false;
    } catch (error) {
      this.lastFinding=fail(error.message);
      this.clear();
    }
  }

  clear() {
    for (const row of this.rows.values()) this.unmount(row);
    this.regions.clear();
    this.batch?.dispose();
    this.batch=null;
  }

  resetRoom() { this.clear(); this.remote=null; }
  dispose() {
    if (this.disposed) return;
    this.resetRoom();
    this.changed.clear();
    this.disposed=true;
  }
}
