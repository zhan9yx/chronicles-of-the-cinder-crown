// The host registers sockets (and owns their lifetime). A moving part or port
// must never introduce a second lock for the same physical contact point.
const fail=reason=>({ok:false,reason});
const actorKey=actor=>actor?.actorId??actor?.id;

function socketFor(sockets,host,port) {
  const scoped=sockets.getSocket(host.id+'::'+port.socket);
  const local=sockets.getSocket(port.socket);
  const socket=scoped??local;
  if (!socket || socket.disposed || socket.entityId!==host.id) return null;
  if (scoped && local?.entityId===host.id && scoped!==local) return null;
  return socket;
}

function matches(reservation,socket,actorId) {
  return reservation?.phase==='Active' && reservation.actorId===actorId &&
    reservation.entityId===socket.entityId && reservation.socketId===socket.id &&
    socket.occupancy==='occupied' && socket.occupantId===actorId;
}

function finish(reservation,reason) {
  if (!reason || reason==='leave') return reservation.release();
  if (reason==='combat') reason='COMBAT_INTERRUPTED';
  if (reason==='disconnect') reason='SESSION_TEARDOWN';
  // SocketReservation.cancel invokes cancelSync before returning its promise.
  void reservation.cancel(reason);
}

/** Transient only. Safe exit, pose restoration and cancellation belong to the registry. */
export class PortLease {
  #sockets;
  #reachable;
  #held=new Map();
  #busy=false;
  #disposed=false;

  constructor({sockets,reachable}) {
    if (!sockets || typeof reachable!=='function') throw TypeError('Missing sockets or reach test');
    this.#sockets=sockets;
    this.#reachable=reachable;
  }

  // A read-only preview uses the same host range and line-of-sight test as acquisition.
  reachable(actor,host,port) {
    const actorId=actorKey(actor);
    if (this.#disposed || typeof actorId!=='string' || !actorId.trim() || actorId!==actorId.trim() ||
        actorId.startsWith('port/') || !host?.id || !port?.socket) return false;
    const socket=socketFor(this.#sockets,host,port);
    if (!socket || this.#reachable(actor,host,port)!==true) return false;
    const active=this.#sockets.getActiveReservationForActor(actorId);
    return active?matches(active,socket,actorId):socket.occupancy==='free';
  }

  current(actorId) {
    const row=this.#held.get(actorId);
    if (!row) return null;
    const {socket,reservation,session}=row;
    if (this.#sockets.getActiveReservationForActor(actorId)!==reservation ||
        this.#sockets.getSocket(socket.id)!==socket || socket.disposed ||
        !matches(reservation,socket,actorId)) return null;
    return session;
  }

  acquire(actor,host,port) {
    if (this.#busy || this.#disposed) return fail('unavailable');
    this.#busy=true;
    let pending;
    try {
      const actorId=actorKey(actor);
      if (!this.reachable(actor,host,port)) return fail('unavailable');
      const socket=socketFor(this.#sockets,host,port);
      let reservation=this.#sockets.getActiveReservationForActor(actorId);
      const reused=!!reservation;
      if (!reservation) {
        const start=this.#sockets.beginInteraction({
          actorId,targetEntityId:host.id,socketId:socket.id,actionId:socket.actionId,
          sourceDevice:'system',cancelPrevious:false,
        },{actor,entityObject3D:host.root,heightScale:actor.heightScale});
        if (!start.ok) return fail(start.code);
        pending=reservation=start.reservation;
        const step=start.driver.advanceToActive();
        if (!step.ok) return fail(step.cancelReason??'alignment_failed');
      }
      if (!matches(reservation,socket,actorId) ||
          this.#sockets.getActiveReservationForActor(actorId)!==reservation)
        return fail('lost_reservation');

      // Expose no driver or release/cancel capabilities to domain handlers.
      const previous=this.current(actorId);
      const session=previous?.portId===port.id ? previous : Object.freeze({
        actorId,hostId:host.id,portId:port.id,socketId:socket.id,
        reservationId:reservation.reservationId,actionId:reservation.actionId,
        get phase() { return reservation.phase; },
      });
      this.#held.set(actorId,{socket,reservation,session});
      pending=null;
      return {ok:true,session,reused};
    } catch {
      return fail('unavailable');
    } finally {
      if (pending && pending.phase!=='Idle') finish(pending,'ALIGN_BLOCKED');
      this.#busy=false;
    }
  }

  release(actorId,reason) {
    const row=this.#held.get(actorId);
    if (this.#busy || !row) return false;
    this.#held.delete(actorId);
    if (this.#sockets.getActiveReservationForActor(actorId)!==row.reservation) return false;
    this.#busy=true;
    try { finish(row.reservation,reason); }
    finally { this.#busy=false; }
    return true;
  }

  releaseHost(hostId) {
    for (const [id,{session}] of this.#held)
      if (session.hostId===hostId) this.release(id,'ENTITY_DISPOSED');
  }

  dispose() {
    if (this.#busy) return;
    this.#disposed=true;
    for (const id of this.#held.keys()) this.release(id,'SESSION_TEARDOWN');
  }
}
