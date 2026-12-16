import { Vector3 } from 'three';
import { readAtomicSpec } from '../world/interaction/AtomicSpec.js';
import { worldSight } from './WorldSight.js';

// Subscribe once to the scene's lifetime. A building has no furniture record,
// but uses the same authoritative socket registry and transactions as a chair.
export class ExteriorPorts {
  constructor(world) {
    this.world=world;
    this.rows=new Map();
  }

  connect(runtime) {
    if (runtime===this.runtime) return;
    this.dispose();
    this.runtime=runtime;
    this.detach=runtime?.observeFacilities?.((host,mounted)=>{
      if (!mounted) return this.remove(host);
      try { this.add(host); }
      catch (error) { this.world.lastProjectionError=error.message; }
    });
  }

  add(host) {
    const {world}=this;
    const {entry,id,root}=host;
    const sockets=world.controller.socketRegistry;
    const spec=readAtomicSpec(entry);
    if (!spec?.ports || world.hosts.has(id)) throw Error('Invalid exterior facility '+id);
    const targets=new Map();
    const scale=root.getWorldScale(new Vector3());
    const local=entry.furnishingMeta?.interactionSockets??entry.interactionSockets;
    for (const {socket,kind} of spec.ports) {
      const socketId=id+'::'+socket;
      if (targets.has(socketId) || sockets.getSocket(socketId)) throw Error('Ambiguous facility socket');
      const raw=local.find(r=>r.id===socket);
      const point=key=>{
        const {position,yaw}=raw[key];
        return {position:{x:position.x*scale.x,y:position.y*scale.y,z:position.z*scale.z},yaw:yaw??0};
      };
      targets.set(socketId,{kind,socket:{...raw,id:socketId,entityId:id,
        contactLocal:point('contactLocal'),approachLocal:point('approachLocal'),exitLocal:point('exitLocal')}});
    }
    try {
      for (const row of targets.values()) {
        const s=sockets.registerSocket(row.socket);
        row.point=new Vector3().fromArray(s.contactLocal,12)
          .applyQuaternion(root.getWorldQuaternion(root.quaternion.clone())).add(root.getWorldPosition(new Vector3()));
      }
      const off=world.bind(host);
      this.rows.set(host,{targets,off});
    } catch (error) {
      void sockets.unregisterEntity(id);
      throw error;
    }
  }

  nearest(hero) {
    if (!hero?.position || hero.domainId || this.world.terrainMismatch) return;
    let best;
    for (const [host,{targets}] of this.rows) {
      if (!host.root.visible || (host.private && this.world.client)) continue;
      for (const {point,socket,kind} of targets.values()) {
        const distanceM=point.distanceTo(hero.position);
        if (distanceM>2.6 || distanceM>=best?.distanceM || (socket.floorId??0)!==(hero.floorId??0)) continue;
        if (!['control','light','fuel'].includes(kind) || !worldSight(this.world.game,hero.position,point)) continue;
        const offer=this.world.offer(hero.id,host.id,socket.id);
        if (offer) best={offer,distanceM,socketId:socket.id};
      }
    }
    return best;
  }

  remove(host) {
    const row=this.rows.get(host);
    if (!row) return;
    row.off();
    this.rows.delete(host);
    void this.world.controller.socketRegistry.unregisterEntity(host.id);
  }

  dispose() {
    this.detach?.();
    this.detach=null;
    this.runtime=null;
    for (const host of this.rows.keys()) this.remove(host);
  }
}
