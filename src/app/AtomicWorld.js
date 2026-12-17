import { Vector3 } from 'three';
import { compileItemBindings } from '../domain/inventory/bindings/ItemBindings.js';
import { sourceCoverage } from '../domain/inventory/bindings/SourceCoverage.js';
import { compileAssetRoutes } from '../core/asset_runtime/AssetRoutes.js';
import { worldRegistry } from '../content/world_registry/index.js';
import { readAtomicSpec, portVerbs } from '../world/interaction/AtomicSpec.js';
import { InteractionAuthority } from '../world/interaction/InteractionAuthority.js';
import { PortLease } from '../world/interaction/PortLease.js';
import { AtomicMounts } from '../world/interaction/AtomicMounts.js';
import { projectMounts } from '../world/interaction/MountProjection.js';
import { DrawerAccess } from '../world/interaction/DrawerAccess.js';
import { migrateLegacyStock } from '../world/interaction/LegacyStockMigration.js';
import { StationRecipes } from '../world/interaction/StationRecipes.js';
import { ResourceActions } from '../world/interaction/ResourceActions.js';
import { ExteriorPorts } from './ExteriorPorts.js';
import { WorldFacilities } from './WorldFacilities.js';
import { PlantWorld, plantGoods } from './PlantWorld.js';
import { OccupantActions } from '../world/interaction/OccupantActions.js';
import { worldSight } from './WorldSight.js';
import { subjectKey, worldFact } from '../domain/world/WorldContext.js';

const denied=()=>false;
const missing=()=>null;
const fail=reason=>({ok:false,reason});
const moveVerbs=new Set(['place','take','deposit','withdraw']);
const roleKinds=new Set(['seat','rest','passenger','helm','counter','station']);
const yieldFactTypes=new Set(['world.yield_collected','resource.gathered']);
const dangerousKeys=new Set(['__proto__','constructor','prototype']);
const isNonEmptyTrimmed=v=>typeof v==='string' && v.length>0 && v.trim()===v;
const isValidActorId=v=>isNonEmptyTrimmed(v) && !v.startsWith('port/') && !v.startsWith('system/');
const isPlainRecord=v=>v!==null && typeof v==='object' && !Array.isArray(v) &&
  (Object.getPrototypeOf(v)===Object.prototype || Object.getPrototypeOf(v)===null);

function readOwnData(obj,key) {
  const desc=Object.getOwnPropertyDescriptor(obj,key);
  if (!desc) return {ok:true,present:false,value:undefined};
  if (!desc.enumerable || !Object.hasOwn(desc,'value')) return fail('accessor_property');
  return {ok:true,present:true,value:desc.value};
}

function copyOwnDataRecord(raw) {
  if (!isPlainRecord(raw)) return null;
  const out={};
  for (const key of Reflect.ownKeys(raw)) {
    if (typeof key!=='string' || dangerousKeys.has(key)) return null;
    const desc=Object.getOwnPropertyDescriptor(raw,key);
    if (!desc || !desc.enumerable || !Object.hasOwn(desc,'value')) return null;
    out[key]=desc.value;
  }
  return out;
}

function parseSubjectKey(raw) {
  if (typeof raw!=='string' || raw.length<7 || raw[0]!=='[' || raw[raw.length-1]!==']') return null;
  let parts;
  try { parts=JSON.parse(raw); }
  catch { return null; }
  if (!Array.isArray(parts) || parts.length!==3 || JSON.stringify(parts)!==raw) return null;
  const [worldId,kind,id]=parts;
  if (!isNonEmptyTrimmed(worldId) || !isNonEmptyTrimmed(kind) || !isNonEmptyTrimmed(id)) return null;
  return {worldId,kind,id};
}

function checkSubjectOverride(raw,expected,worldId,keyReason,mismatchReason) {
  if (raw===undefined) return {ok:true};
  if (raw===null) return expected===null ? {ok:true} : fail(mismatchReason);
  const parsed=parseSubjectKey(raw);
  if (!parsed) return fail(keyReason);
  if (parsed.worldId!==worldId) return fail('cross_world_identity');
  return raw===expected ? {ok:true} : fail(mismatchReason);
}

// Single producer-side direction rule: operations flow actor -> port (or optional
// environmental source -> port when unowned); world.yield_collected flows port -> actor.
function normalizeFactEndpoints({worldId,type,actorId,hostId,portId,overrideSource,evSource,evTarget}) {
  if (!isNonEmptyTrimmed(hostId) || !isNonEmptyTrimmed(portId)) return fail('invalid_target');
  const portKey=subjectKey({worldId,kind:'port',id:JSON.stringify([hostId,portId])});
  if (typeof portKey!=='string') return portKey;
  let actorKey=null;
  if (actorId!==null) {
    if (!isValidActorId(actorId)) return fail('invalid_actor_id');
    actorKey=subjectKey({worldId,kind:'actor',id:actorId});
    if (typeof actorKey!=='string') return actorKey;
  }
  let sourceKey;
  let targetKey;
  if (type==='world.yield_collected') {
    sourceKey=portKey;
    targetKey=actorKey;
    if (overrideSource!==undefined && overrideSource!==null) {
      const check=checkSubjectOverride(overrideSource,portKey,worldId,'invalid_source_key','invalid_direction');
      if (!check.ok) return check;
    }
  } else {
    targetKey=portKey;
    if (actorId===null) {
      if (overrideSource!==undefined && overrideSource!==null) {
        const parsed=parseSubjectKey(overrideSource);
        if (!parsed) return fail('invalid_source_key');
        if (parsed.worldId!==worldId) return fail('cross_world_identity');
        sourceKey=overrideSource;
      } else {
        sourceKey=null;
      }
    } else {
      sourceKey=actorKey;
      if (overrideSource!==undefined && overrideSource!==null) {
        const check=checkSubjectOverride(overrideSource,actorKey,worldId,'invalid_source_key','invalid_direction');
        if (!check.ok) return check;
      }
    }
  }
  const srcCheck=checkSubjectOverride(evSource,sourceKey,worldId,'invalid_source_key','invalid_direction');
  if (!srcCheck.ok) return srcCheck;
  const tgtCheck=checkSubjectOverride(evTarget,targetKey,worldId,'invalid_target_key','invalid_direction');
  if (!tgtCheck.ok) return tgtCheck;
  return {ok:true,sourceKey,targetKey};
}

function goods(options) {
  const {packs=[],items=[],hasItem=denied,registry=worldRegistry}=options;
  const routes=compileAssetRoutes(packs);
  const entries=new Map(packs.flatMap(p=>p.entries.map(e=>[e.assetId??e.id,e])));
  const bindings=compileItemBindings(items,{routes,registry,hasItem,entryFor:(_,id)=>entries.get(id)});
  // Gathered timber can be deposited as anonymous stock without a display model.
  const timber=bindings.itemsForCard('timber').includes('raw_timber_logs') &&
    !bindings.visualFor('raw_timber_logs') ? Object.freeze({tags:Object.freeze(['fuel']),mounts:Object.freeze([])}) : null;
  const lookupItem=id=>id==='raw_timber_logs' && timber ? timber : bindings.lookupItem(id);
  return {...bindings,lookupItem,coverage:()=>sourceCoverage({bindings,registry,
    hasRecipe:options.hasRecipe??denied,hasVendor:options.hasVendor??denied})};
}

// One authority per inventory, shared by furniture and exterior hosts. All callbacks
// are game-side capabilities. A model can request a port but cannot grant a verb.
export class AtomicWorld {
  constructor(game,controller,options={},save) {
    this.game=game;
    this.controller=controller;
    this.inventory=game.inventoryService;
    this.options=options;
    this.hosts=new Map();
    this.visible=new Map();
    this.guest=null;
    this.roomKey=null;
    this.hostSession=null;
    this.hostRoomKey=null;
    this.migrations=new Map();
    this.exterior=new ExteriorPorts(this);
    this.bindings=goods(plantGoods(options));
    this.plants=new PlantWorld(this,game.worldPorts?.plants,save?.plants,save?.resources?.claimed);
    const {lookupItem,visualFor}=this.bindings;
    const {articulated,socketRegistry:sockets}=controller;
    const transactions=game.transactionCoordinator;
    if (transactions.inventory!==this.inventory) throw Error('Different port inventory');
    this.mounts=new AtomicMounts({buildItem:(row,lod)=>{
      const model=visualFor(row.itemId);
      if (!model) return null;
      if (options.buildItem) return options.buildItem(model,row,lod);
      return game.worldDirector?.packWorldHydrator?.sceneAssets?.mount(model.packId,model.assetId,lod);
    }});
    this.lease=new PortLease({sockets,reachable:(actor,host,port)=>{
      const socket=sockets.getSocket(host.id+'::'+port.socket);
      if (!actor.position || !socket || !host.root?.isObject3D ||
          (actor.floorId??0)!==(socket.floorId??0) ||
          (this.plants.owns(host.id) &&
            ((actor.domainId??0)!==this.plants.domainId || (actor.floorId??0)!==this.plants.floorId))) return false;
      const p=new Vector3().fromArray(socket.contactLocal,12);
      host.root.updateWorldMatrix(true,false);
      p.applyQuaternion(host.root.getWorldQuaternion(host.root.quaternion.clone()))
        .add(host.root.getWorldPosition(new Vector3()));
      return p.distanceTo(actor.position)<=2.6 && worldSight(game,actor.position,p);
    }});
    const drawer=new DrawerAccess({articulated,containerFor:id=>{
      const containerId=articulated.bindings.get(id)?.containerId;
      return {containerId,doorToStorage:options.doors?.(id)??{}};
    },clearSweep:options.clearSweep??denied});
    const station=new StationRecipes({transactions,production:game.productionService,
      recipes:{lookupItem,get:options.recipe??missing}});
    this.resources=new ResourceActions({transactions,registry:options.registry??worldRegistry,
      readSource:(id,...args)=>this.plants.owns(id)?this.plants.readSource(id,...args):
        options.readSource ? options.readSource(id,...args) : this.facility.source(id,...args),
      commitSource:c=>this.plants.owns(c.hostId)?this.plants.commitSource(c):options.commitSource?.(c),
      itemsForCard:this.bindings.itemsForCard});
    const facilityOptions={...options,game,consume:this.resources.consume};
    delete facilityOptions.onFact;
    const facility=this.facility=new WorldFacilities(facilityOptions);
    const occupant=this.occupant=new OccupantActions({clock:game.restResolver??game.worldClock,
      vehicle:options.vehicle,align:options.align??(({pose},ctx)=>{
        const a=ctx.actor;
        a.activeSocketId=ctx.session.socketId;
        a.contactPose=pose;
        return {ok:true,release(){delete a.contactPose;delete a.activeSocketId;}};
      }),exit:options.exit??(()=>true)});
    const door={handle:(cmd,ctx)=>Object.hasOwn(options.doors?.(cmd.hostId)??{},cmd.portId)
      ?drawer.handle(cmd,ctx):facility.handle(cmd,ctx)};
    const handlers={storage:drawer,door,station,water:this.resources,
      resource:(cmd,ctx)=>this.plants.owns(cmd.hostId)?this.plants.gather(cmd,ctx):this.resources.handle(cmd,ctx),
      seat:occupant,rest:occupant,passenger:occupant,helm:occupant,
      counter:facility,text:facility,clue:facility,control:facility,light:facility};
    this.authority=new InteractionAuthority({inventory:this.inventory,lookupItem,lease:this.lease,handlers,
      authorize:(cmd,ctx)=>{
        const actor=this.networkActor??options.actorFor?.(cmd.actorId)??game.party?.find(u=>u.id===cmd.actorId);
        if (!actor || actor.hp<=0 || actor.alive===false || actor.removed===true || actor.inCombat || game.combat?.inCombat ||
            game.unifiedWorld?.room?.active || !this.inventory.hasActor(cmd.actorId)) return false;
        const contact=(ctx.host.exterior || this.plants.owns(cmd.hostId)) && actor.position ? {...actor,position:{...actor.position}} : actor;
        Object.assign(ctx,{actor:contact,simMs:game.unifiedWorld?.simMs??game.pendingUnifiedWorld?.simMs??0,tick:game.unifiedWorld?.tickId??0});
        return options.authorize?options.authorize(cmd,ctx)===true:!ctx.host.private;
      }});
    if (save) this.restore(save);
  }

  get client() {
    const room=this.game.multiplayerRuntime?.session;
    return room?.roomId && room.role==='client'?room:null;
  }

  // A guest never binds a stock account, runs migration or acquires a local lease.
  // Rebuild attachments from public item IDs and our own declarations only.
  syncRoom() {
    const client=this.client;
    const clientKey=client?this.plants.roomSessionKey(client):null;
    if (this.guest!==client || this.roomId!==client?.roomId || this.roomKey!==clientKey) {
      const session=this.game.multiplayerRuntime?.session;
      const host=!client && session?.roomId && session.role==='host'?session:null;
      this.roomId=client?.roomId;
      this.roomKey=clientKey;
      this.hostSession=host;
      this.hostRoomKey=host?this.plants.roomSessionKey(host):null;
      this.terrainMismatch=false;
      this.exterior.dispose();
      for (const id of this.hosts.keys()) this.unbind(id);
      this.guest=client;
      this.remote=null;
      this.plants.resetRoom();
      this.facility.resetRoom(!!client);
      this.controller.atomicWorld=null;
      return;
    }
    if (!client) {
      const session=this.game.multiplayerRuntime?.session;
      const host=session?.roomId && session.role==='host'?session:null;
      const hostKey=host?this.plants.roomSessionKey(host):null;
      if (this.hostSession!==host || this.hostRoomKey!==hostKey) {
        const hadHost=this.hostSession!==null;
        const devKey=this.plants.devModeKey;
        this.hostSession=host;
        this.hostRoomKey=hostKey;
        if (hadHost || (hostKey!==null && devKey!==null && devKey.startsWith('auth:'))) {
          this.plants.resetRoom();
        }
      }
    }
  }

  publicScene(actorId) {
    const slots=[];
    for (const [id,{host}] of this.hosts) {
      if (host.private) continue;
      for (const row of this.visible.get(id)??[]) slots.push([id,row.portId,row.itemId]);
    }
    const current=this.lease.current(actorId);
    const active=current?{hostId:current.hostId,portId:this.authority.rolePort(actorId)??current.portId,
      socketId:current.socketId}:null;
    const terrain=this.game.worldDirector?.wonderIdentity;
    return {slots,active,facilities:this.facility.scene(actorId),plants:this.plants.publicScene(),
      ...(terrain?{terrain}:{})};
  }

  receiveScene(scene) {
    if (!this.client || !scene || !Array.isArray(scene.slots)) return;
    const local=this.game.worldDirector?.wonderIdentity;
    if (local && scene.terrain) this.terrainMismatch=local.digest!==scene.terrain.digest ||
      local.generatorVersion!==scene.terrain.generatorVersion;
    if (this.terrainMismatch) scene={slots:[],active:null};
    this.remote=scene;
    this.facility.receive(scene.facilities??[]);
    const plantsDesc=Object.hasOwn(scene,'plants')?Object.getOwnPropertyDescriptor(scene,'plants'):null;
    const plantsScene=plantsDesc && plantsDesc.enumerable && Object.hasOwn(plantsDesc,'value')
      ?plantsDesc.value:(plantsDesc?null:undefined);
    this.plants.receiveScene(plantsScene);
    for (const id of this.hosts.keys()) this.project(id);
  }

  current(actorId) {
    return this.client ? this.remote?.active : this.lease.current(actorId);
  }

  offer(actorId,id,socketId) {
    const host=this.hosts.get(id)?.host;
    if (!host) return;
    const ports=readAtomicSpec(host.entry).ports;
    const options=this.client ? ports.map(p=>({hostId:id,portId:p.id,kind:p.kind,verbs:portVerbs[p.kind]}))
      : this.authority.offers(actorId,id);
    for (const offer of options) {
      const port=ports.find(p=>p.id===offer.portId);
      if (id+'::'+port.socket===socketId) return {...offer,port};
    }
  }

  bind(host) {
    const {id,entry,containerId}=host;
    const spec=readAtomicSpec(entry);
    if (!spec?.ports) return null;
    if (this.hosts.has(id)) throw Error('Duplicate atomic host '+id);
    if (this.client) {
      try { this.facility.bind(host); }
      catch (error) { this.facility.unbind(id); throw error; }
      this.hosts.set(id,{host,off:()=>{}});
      this.project(id);
      return ()=>{ if (this.hosts.get(id)?.host===host) this.unbind(id); };
    }
    const before=this.inventory.createSavepoint();
    let off;
    try {
      off=this.authority.bind(host);
      this.facility.bind(host);
      const record=this.controller.articulated.containers.get(containerId);
      if (spec.ports.some(p=>p.kind==='storage')) {
        if (!record) throw Error('Missing port container');
        const prior=this.migrations.get(id);
        if (prior && (prior.containerId!==containerId || record.items.length)) throw Error('Conflicting legacy stock');
        if (!prior) {
          // Include every unmigrated drawer in the uniqueness check, even in unloaded rooms.
          const containers=[...this.controller.articulated.containers.values()].map(c=>
            c===record?{...c,buildingId:host.buildingId}:c);
          const result=migrateLegacyStock({inventory:this.inventory,legacy:{version:1,containers},
            hostId:id,ports:spec.ports,inspect:this.authority.inspect.bind(this.authority),
            lookupItem:this.bindings.lookupItem,resolveItem:this.options.resolveLegacy??(r=>r.itemId)});
          if (!result.ok) throw Error('Stock migration '+result.reason);
          this.migrations.set(id,result.value.receipt);
          record.items=[];
        }
        record.atomic=true;
      }
    } catch (error) {
      this.facility.unbind(id);
      off?.();
      this.inventory.rollbackToSavepoint(before);
      throw error;
    }
    this.hosts.set(id,{host,off});
    this.project(id);
    return ()=>{ if (this.hosts.get(id)?.host===host) this.unbind(id); };
  }

  project(id) {
    const host=this.hosts.get(id)?.host;
    if (!host) return;
    try {
      const inspect=this.client ? (hostId,portId)=>{
        const slot=this.remote?.slots.find(r=>r[0]===hostId && r[1]===portId);
        return slot?{items:[{id:slot[2],quantity:1}]}:null;
      } : this.authority.inspect.bind(this.authority);
      const rows=projectMounts(host,inspect,this.bindings.lookupItem);
      this.visible.set(id,rows);
      return this.mounts.sync(host,rows,host.lod??0);
    } catch (error) { this.lastProjectionError=error.message; }
  }

  unbind(id) {
    const bound=this.hosts.get(id);
    if (!bound) return;
    this.facility.unbind(id);
    bound.off();
    this.hosts.delete(id);
    this.visible.delete(id);
    this.mounts.unmount(id);
  }

  resolveWorldId(frame) {
    const raw=this.options.worldId??this.game.activeWorldId??frame?.worldId;
    return isNonEmptyTrimmed(raw) ? raw : 'local';
  }

  #resolveCheckedWorldId(frame) {
    const rawOwn=this.options.worldId??this.game.activeWorldId;
    const own=isNonEmptyTrimmed(rawOwn) ? rawOwn : null;
    if (frame!==undefined && frame!==null) {
      if (typeof frame!=='object') return fail('invalid_frame');
      const fw=readOwnData(frame,'worldId');
      if (!fw.ok) return fail('invalid_world_id');
      if (fw.present && fw.value!==undefined && fw.value!==null) {
        if (!isNonEmptyTrimmed(fw.value)) return fail('invalid_world_id');
        if (own!==null && fw.value!==own) return fail('cross_world_identity');
        return {ok:true,worldId:fw.value};
      }
    }
    return {ok:true,worldId:own??'local'};
  }

  resolveGameSec(frame,simMs) {
    const clockSec=this.game.worldClock?.getTotalGameSeconds?.();
    if (typeof clockSec==='number' && Number.isFinite(clockSec) && clockSec>=0)
      return clockSec===0 ? 0 : clockSec;
    if (typeof frame?.gameSec==='number' && Number.isFinite(frame.gameSec) && frame.gameSec>=0)
      return frame.gameSec===0 ? 0 : frame.gameSec;
    const sec=Number.isFinite(simMs) && simMs>=0 ? simMs/1000 : 0;
    return sec===0 ? 0 : sec;
  }

  #readDrawerState(hostId,port) {
    const binding=this.controller.articulated.bindings.get(hostId);
    if (!binding?.parts) return null;
    if (port.node) return binding.parts.get(port.node)?.open===true ? '1' : '0';
    return Array.from(binding.parts.values()).map(p=>p.open===true ? '1' : '0').join('');
  }

  #capturePortSnapshot(cmd) {
    if (!cmd || typeof cmd!=='object' || typeof cmd.hostId!=='string' || typeof cmd.portId!=='string') return null;
    const host=this.hosts.get(cmd.hostId)?.host;
    let port=null;
    if (host) {
      try { port=readAtomicSpec(host.entry)?.ports?.find(p=>p.id===cmd.portId)??null; }
      catch { port=null; }
    }
    const isDrawer=!!port && (port.kind==='storage' ||
      (port.kind==='door' && Object.hasOwn(this.options.doors?.(cmd.hostId)??{},port.id)));
    return {
      portKind:port?.kind??null,
      port,
      isDrawer,
      drawerState:isDrawer ? this.#readDrawerState(cmd.hostId,port) : null,
      plantOwned:this.plants.owns(cmd.hostId),
      rolePort:typeof cmd.actorId==='string' ? this.authority.rolePort(cmd.actorId) : undefined,
    };
  }

  #dispatchFact(input) {
    const listener=this.options.onFact;
    if (typeof listener!=='function') return;
    const fact=worldFact(input);
    if (fact.ok===false) {
      this.lastProjectionError=fact.reason;
      return;
    }
    try { listener(fact); }
    catch (error) { this.lastProjectionError=error.message; }
  }

  #emitSystemFacts(events,frame,meta={}) {
    if (typeof this.options.onFact!=='function' || !Array.isArray(events) || !events.length) return;
    const simMs=this.game.unifiedWorld?.simMs??this.game.pendingUnifiedWorld?.simMs??0;
    const worldCheck=this.#resolveCheckedWorldId(frame);
    if (!worldCheck.ok) {
      this.lastProjectionError=worldCheck.reason;
      return;
    }
    const worldId=worldCheck.worldId;
    const gameSec=this.resolveGameSec(frame,simMs);
    for (const ev of events) {
      if (!isPlainRecord(ev)) { this.lastProjectionError='invalid_fact_input'; continue; }
      const typeField=readOwnData(ev,'type');
      const idField=readOwnData(ev,'eventId');
      const actorField=readOwnData(ev,'actorId');
      const payloadField=readOwnData(ev,'payload');
      const srcField=readOwnData(ev,'sourceKey');
      const tgtField=readOwnData(ev,'targetKey');
      if (!typeField.ok || !idField.ok || !actorField.ok || !payloadField.ok || !srcField.ok || !tgtField.ok) {
        this.lastProjectionError='accessor_property';
        continue;
      }
      const type=typeField.value;
      const rawPayload=copyOwnDataRecord(payloadField.value);
      if (!rawPayload) { this.lastProjectionError='invalid_payload'; continue; }
      const hostId=rawPayload.hostId;
      const portId=rawPayload.portId;
      if (!isNonEmptyTrimmed(hostId) || !isNonEmptyTrimmed(portId)) {
        this.lastProjectionError='invalid_target';
        continue;
      }
      // PlantWorld owns all resource.gathered / harvest facts for its hosts.
      if (yieldFactTypes.has(type) && this.plants.owns(hostId)) continue;
      if (type==='resource.gathered') { this.lastProjectionError='unsupported_fact_type'; continue; }
      const rawActor=actorField.value;
      if (rawActor!==undefined && rawActor!==null && typeof rawActor!=='string') {
        this.lastProjectionError='invalid_actor_id';
        continue;
      }
      const actorId=typeof rawActor==='string' ? rawActor : null;
      const endpoints=normalizeFactEndpoints({
        worldId,type,actorId,hostId,portId,
        overrideSource:meta.sourceKey,
        evSource:srcField.present ? srcField.value : undefined,
        evTarget:tgtField.present ? tgtField.value : undefined,
      });
      if (!endpoints.ok) { this.lastProjectionError=endpoints.reason; continue; }
      const cause=meta.cause ??
        (type==='facility.changed' && actorId===null && typeof idField.value==='string' &&
          idField.value.startsWith('burnout/') ? 'burnout' : undefined);
      const payload=cause!==undefined ? {...rawPayload,cause} : rawPayload;
      this.#dispatchFact({
        eventId:idField.value,type,actorId,
        sourceKey:endpoints.sourceKey,targetKey:endpoints.targetKey,
        gameSec,payload,
      });
    }
  }

  #emitCommandFacts(cmd,result,before) {
    if (typeof this.options.onFact!=='function' || !before) return;
    // PlantWorld gather facts are emitted exclusively by the plant/site layer (WP-18K).
    if (cmd.verb==='gather' && (before.plantOwned || this.plants.owns(cmd.hostId))) return;
    const simMs=this.game.unifiedWorld?.simMs??this.game.pendingUnifiedWorld?.simMs??0;
    const worldId=this.resolveWorldId();
    const gameSec=this.resolveGameSec(null,simMs);
    if (Array.isArray(result.events) && result.events.length>0) {
      for (const ev of result.events) {
        if (!isPlainRecord(ev)) { this.lastProjectionError='invalid_fact_input'; continue; }
        const typeField=readOwnData(ev,'type');
        const idField=readOwnData(ev,'eventId');
        const actorField=readOwnData(ev,'actorId');
        const payloadField=readOwnData(ev,'payload');
        const srcField=readOwnData(ev,'sourceKey');
        const tgtField=readOwnData(ev,'targetKey');
        if (!typeField.ok || !idField.ok || !actorField.ok || !payloadField.ok || !srcField.ok || !tgtField.ok) {
          this.lastProjectionError='accessor_property';
          continue;
        }
        const type=typeField.value;
        if (yieldFactTypes.has(type) && (before.plantOwned || this.plants.owns(cmd.hostId))) continue;
        if (type==='resource.gathered') { this.lastProjectionError='unsupported_fact_type'; continue; }
        const payload=payloadField.value===undefined ? {} : copyOwnDataRecord(payloadField.value);
        if (!payload) { this.lastProjectionError='invalid_payload'; continue; }
        if (Object.hasOwn(payload,'hostId') && payload.hostId!==undefined) {
          if (payload.hostId!==cmd.hostId) { this.lastProjectionError='host_mismatch'; continue; }
        } else {
          payload.hostId=cmd.hostId;
        }
        if (Object.hasOwn(payload,'portId') && payload.portId!==undefined) {
          if (payload.portId!==cmd.portId) { this.lastProjectionError='port_mismatch'; continue; }
        } else {
          payload.portId=cmd.portId;
        }
        if (!Object.hasOwn(payload,'verb')) payload.verb=cmd.verb;
        const rawActor=actorField.value;
        let actorId;
        if (rawActor===null) {
          actorId=null;
        } else if (rawActor===undefined) {
          actorId=cmd.actorId;
        } else if (typeof rawActor!=='string') {
          this.lastProjectionError='invalid_actor_id';
          continue;
        } else if (rawActor!==cmd.actorId) {
          this.lastProjectionError='actor_mismatch';
          continue;
        } else {
          actorId=rawActor;
        }
        const endpoints=normalizeFactEndpoints({
          worldId,type,actorId,hostId:cmd.hostId,portId:cmd.portId,
          evSource:srcField.present ? srcField.value : undefined,
          evTarget:tgtField.present ? tgtField.value : undefined,
        });
        if (!endpoints.ok) { this.lastProjectionError=endpoints.reason; continue; }
        this.#dispatchFact({
          eventId:idField.value,type,actorId,
          sourceKey:endpoints.sourceKey,targetKey:endpoints.targetKey,
          gameSec,payload,
        });
      }
      return;
    }
    const endpoints=normalizeFactEndpoints({
      worldId,type:'facility.changed',actorId:cmd.actorId,hostId:cmd.hostId,portId:cmd.portId,
    });
    if (!endpoints.ok) { this.lastProjectionError=endpoints.reason; return; }
    const {sourceKey,targetKey}=endpoints;
    const eventId='facility/'+JSON.stringify([cmd.actorId,result.sequence,result.commandId]);
    if (moveVerbs.has(cmd.verb) && cmd.args) {
      const payload={
        hostId:cmd.hostId,portId:cmd.portId,kind:before.portKind,verb:cmd.verb,
        itemId:cmd.args.itemId,quantity:cmd.args.quantity,revision:result.revision,
        ...(cmd.args.instanceId ? {instanceId:cmd.args.instanceId} : {}),
      };
      this.#dispatchFact({eventId,type:'facility.changed',actorId:cmd.actorId,sourceKey,targetKey,gameSec,payload});
      return;
    }
    if (before.isDrawer && (cmd.verb==='open' || cmd.verb==='close')) {
      if (this.#readDrawerState(cmd.hostId,before.port)!==before.drawerState) {
        const payload={hostId:cmd.hostId,portId:cmd.portId,kind:before.portKind,verb:cmd.verb,active:cmd.verb==='open'};
        this.#dispatchFact({eventId,type:'facility.changed',actorId:cmd.actorId,sourceKey,targetKey,gameSec,payload});
      }
      return;
    }
    if (roleKinds.has(before.portKind) && this.authority.rolePort(cmd.actorId)!==before.rolePort) {
      const payload={hostId:cmd.hostId,portId:cmd.portId,kind:before.portKind,verb:cmd.verb,active:cmd.verb!=='leave'};
      this.#dispatchFact({eventId,type:'facility.changed',actorId:cmd.actorId,sourceKey,targetKey,gameSec,payload});
    }
  }

  extinguishByContact({hostId,portId,commandId,cause='environment',sourceKey=null,frame}={}) {
    if (this.client || this.busy || this.disposed) return fail('unavailable');
    if (!isNonEmptyTrimmed(hostId) || !isNonEmptyTrimmed(portId) || !isNonEmptyTrimmed(commandId))
      return fail('invalid_command');
    const bound=this.hosts.get(hostId);
    if (!bound) return fail('unbound');
    const port=readAtomicSpec(bound.host.entry)?.ports?.find(p=>p.id===portId);
    if (!port || port.kind!=='light') return fail('unsupported');
    const worldCheck=this.#resolveCheckedWorldId(frame);
    if (!worldCheck.ok) return worldCheck;
    if (sourceKey!==null) {
      const parsed=parseSubjectKey(sourceKey);
      if (!parsed) return fail('invalid_source_key');
      if (parsed.worldId!==worldCheck.worldId) return fail('cross_world_identity');
    }
    this.busy=true;
    try {
      this.updateFacilities(frame);
      const simMs=this.game.unifiedWorld?.simMs??this.game.pendingUnifiedWorld?.simMs??0;
      const result=this.facility.extinguishByContact({hostId,portId,commandId,simMs,cause});
      if (result.ok && result.changed) {
        this.project(hostId);
        const events=result.events??[];
        try { this.options.onCommit?.(null,events); }
        catch (error) { this.lastProjectionError=error.message; }
        this.#emitSystemFacts(events,frame,{sourceKey,cause:result.cause});
        const room=this.game.multiplayerRuntime?.session;
        if (room?.role==='host') room.syncPortChanges?.();
      }
      return result;
    } finally { this.busy=false; }
  }

  updateFacilities(frame={}) {
    const simMs=this.game.unifiedWorld?.simMs??this.game.pendingUnifiedWorld?.simMs??0;
    const events=this.facility.update({seconds:simMs/1000,...frame,simMs,guest:!!this.client});
    if (events?.length) {
      const wasBusy=this.busy;
      this.busy=true;
      try {
        try { this.options.onCommit?.(null,events); }
        catch (error) { this.lastProjectionError=error.message; }
        this.#emitSystemFacts(events,frame);
      } finally { this.busy=wasBusy; }
    }
    const room=this.game.multiplayerRuntime?.session;
    if (room?.role==='host' && (events?.length || !(simMs<this.nextSyncMs))) {
      this.nextSyncMs=simMs+250;
      room.syncPortChanges?.();
    }
    return events;
  }

  execute(cmd,actor) {
    if (this.client || this.busy || this.disposed) return fail('unavailable');
    this.busy=true;
    this.networkActor=actor;
    try {
      this.updateFacilities();
      const before=typeof this.options.onFact==='function' ? this.#capturePortSnapshot(cmd) : null;
      const result=this.authority.execute(cmd);
      if (result.ok && !result.replay) {
        this.project(cmd.hostId);
        try { this.options.onCommit?.(cmd,result.events??[]); }
        catch (error) { this.lastProjectionError=error.message; }
        this.#emitCommandFacts(cmd,result,before);
      }
      return result;
    } finally { this.networkActor=null; this.busy=false; }
  }

  request(actorId,intent) {
    const room=this.game.multiplayerRuntime?.session;
    if (this.client && this.terrainMismatch) return fail('world_mismatch');
    if (room?.roomId) return room.submitCommand('interaction/port',intent);
    const sequence=this.authority.nextSequence(actorId);
    return this.execute({...intent,actorId,commandId:'local/'+sequence,sequence,expectedRevision:this.inventory.getRevision()});
  }

  interrupt(reason) {
    for (const {host} of this.hosts.values()) this.authority.releaseHost(host.id,reason);
  }

  release(actorId,reason) { return this.authority.release(actorId,reason); }

  serialize() {
    if (this.busy) throw Error('Port transaction in progress');
    return {version:1,authority:this.authority.serialize(),migrations:structuredClone([...this.migrations]),
      plants:this.plants.serialize(),facility:this.facility.serialize(),resources:this.resources.serialize()};
  }

  restore(save) {
    if (save.version!==1 || !Array.isArray(save.migrations)) throw Error('Invalid port save');
    this.authority.restore(save.authority);
    this.resources.restore(save.resources);
    this.facility.restore(save.facility);
    for (const [id,row] of save.migrations) {
      if (row?.hostId!==id || row.version!==1 || this.migrations.has(id) ||
          !row.containerId || !Number.isSafeInteger(row.revision) || row.revision<0 ||
          row.revision>this.inventory.getRevision()) throw Error('Invalid stock receipt');
      this.migrations.set(id,structuredClone(row));
    }
  }

  dispose() {
    if (this.disposed) return;
    this.disposed=true;
    this.exterior.dispose();
    this.plants.dispose();
    this.roomKey=null;
    this.hostSession=null;
    this.hostRoomKey=null;
    for (const id of this.hosts.keys()) this.unbind(id);
    for (const service of [this.authority,this.lease,this.mounts,this.resources,this.facility,this.occupant])
      service.dispose();
    if (this.controller.atomicWorld===this) this.controller.atomicWorld=null;
  }
}
