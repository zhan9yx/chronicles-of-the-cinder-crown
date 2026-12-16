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

const denied=()=>false;
const missing=()=>null;
const fail=reason=>({ok:false,reason});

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
          (actor.floorId??0)!==(socket.floorId??0)) return false;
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
    const facility=this.facility=new WorldFacilities({...options,game,consume:this.resources.consume});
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
        if (!actor || actor.hp<=0 || actor.alive===false || actor.inCombat || game.combat?.inCombat ||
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
    if (this.guest===client && this.roomId===client?.roomId) return;
    this.roomId=client?.roomId;
    this.terrainMismatch=false;
    this.exterior.dispose();
    for (const id of this.hosts.keys()) this.unbind(id);
    this.guest=client;
    this.remote=null;
    this.plants.resetRoom();
    this.facility.resetRoom(!!client);
    this.controller.atomicWorld=null;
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
    this.plants.receiveScene(scene.plants);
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

  updateFacilities(frame={}) {
    const simMs=this.game.unifiedWorld?.simMs??this.game.pendingUnifiedWorld?.simMs??0;
    const events=this.facility.update({seconds:simMs/1000,...frame,simMs,guest:!!this.client});
    if (events?.length) {
      try { this.options.onCommit?.(null,events); }
      catch (error) { this.lastProjectionError=error.message; }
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
      const result=this.authority.execute(cmd);
      if (result.ok && !result.replay) {
        this.project(cmd.hostId);
        try { this.options.onCommit?.(cmd,result.events??[]); }
        catch (error) { this.lastProjectionError=error.message; }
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
    for (const id of this.hosts.keys()) this.unbind(id);
    for (const service of [this.authority,this.lease,this.mounts,this.resources,this.facility,this.occupant])
      service.dispose();
    if (this.controller.atomicWorld===this) this.controller.atomicWorld=null;
  }
}
