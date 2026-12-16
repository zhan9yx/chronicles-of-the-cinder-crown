import { formatRegionKey } from '../RegionSubscriptionManager.js';
import { validateNetworkCommandEnvelope } from '../WireProtocol.js';
import { createHostIntentRoutes } from './HostIntentRoutes.js';

const reserved=value=>{
  const s=String(value??'').trim();
  return s.startsWith('port/') || s.startsWith('system/');
};
const identityKeys=['actorId','recipientId','recipientActorId','merchantId','buyerId','sellerId','fromActorId','toActorId'];
const forbiddenStateKeys=['worldEffects','worldEffectsView','statusRows','worldFacts','facts'];

// Network command numbers also include movement. Keep them distinct from the
// persisted per-actor sequence, which also includes offline interactions.
export class RoomPorts {
  constructor(session,getWorld) {
    this.room=session;
    this.getWorld=getWorld??(()=>null);
    this.ids=new Map();
    this.sequences=new Map();
    this.remoteRevision=0;
    this.lastFrame=-1;
  }

  revision() {
    return this.room.role==='host'?this.room.inventoryService.getRevision?.()??0:this.remoteRevision;
  }

  localToHost(peerId) {
    const s=this.room;
    const local=s._actorSnapshotsByPeerId.get(s._localPeerId);
    const remote=s._actorSnapshotsByPeerId.get(peerId);
    if (!local || !remote || local.domainId!==remote.domainId || local.floorId!==remote.floorId) return false;
    const hostRegion=s._getPeerRegionKey(s._localPeerId);
    if (formatRegionKey(s._getPeerRegionKey(peerId))!==formatRegionKey(hostRegion)) return false;
    return !s.regionSubscriptionManager || s.regionSubscriptionManager.isPeerSubscribed(peerId,hostRegion);
  }

  scene(peerId) {
    const s=this.room;
    const peer=s._peersById.get(peerId);
    if (!peer?.connected || !this.localToHost(peerId) || !s._isPeerVisibleToViewer(peerId,s._localPeerId)) return {slots:[],active:null};
    return this.getWorld()?.publicScene?.(peer.actorId)??{slots:[],active:null};
  }

  changed() {
    const next=new Map();
    const s=this.room;
    for (const [id,p] of s._peersById) if (p.connected && id!==s._localPeerId)
      next.set(id,JSON.stringify(this.scene(id)));
    const changed=[...next].some(([id,hash])=>this.last?.get(id)!==hash);
    this.last=next;
    return changed;
  }

  observe(packet) {
    if (!packet || typeof packet!=='object') return;
    if (this.room?.role && this.room.role!=='client') return;
    if (this.room?.roomId===null) return;
    if (this.room?.roomId && Object.hasOwn(packet,'roomId') && packet.roomId!==this.room.roomId) return;
    // Several clock-only snapshots can share one command revision.
    if (packet.portScene && Number.isSafeInteger(packet.frameSeq)) {
      if (packet.frameSeq <= this.lastFrame) return;
      this.lastFrame=packet.frameSeq;
    }
    if (packet.portScene && JSON.stringify(packet.portScene)!==JSON.stringify(this.projection)) {
      this.projection=packet.portScene;
      this.getWorld()?.receiveScene?.(this.projection);
    }
    const n=packet.portInventoryRevision;
    if (Number.isSafeInteger(n)) this.remoteRevision=Math.max(n,this.remoteRevision);
  }

  check(env) {
    const {clientId,commandId,clientSeq,actorId,type,payload}=env;
    if (reserved(actorId) || identityKeys.some(k=>reserved(payload?.[k]))) return 'Reserved inventory';
    if (payload && typeof payload==='object' && !Array.isArray(payload) &&
        forbiddenStateKeys.some(k=>Object.hasOwn(payload,k))) return 'Forbidden state mutation';
    const key=JSON.stringify([clientId,clientSeq]);
    const prior=this.ids.get(commandId);
    const other=this.sequences.get(key);
    if (type!=='interaction/port') return prior || other ? 'Reserved receipt' : null;
    const s=this.room;
    if (!s.roomId || env.roomId!==s.roomId) return 'Session mismatch';
    const peer=s._peersById.get(clientId);
    const snap=s._actorSnapshotsByPeerId.get(clientId);
    if (s.role!=='host' || !peer?.connected || !snap || snap.actorId!==actorId || peer.actorId!==actorId ||
        !this.localToHost(clientId) || !s._isPeerVisibleToViewer(s._localPeerId,clientId)) return 'Unknown port actor';
    if ((other && other!==commandId) || (!other && s._commandReceiptsByPeerSeq.has(clientId+'::'+clientSeq)))
      return 'Sequence conflict';
    if (prior) return prior===JSON.stringify([clientId,actorId,payload]) ? null : 'Command conflict';
    if (s._commandReceiptsById.has(commandId) ||
        clientSeq<=(s._ackedCommandSeqByPeer[clientId]??0)) return 'Old port command';
    this.ids.set(commandId,JSON.stringify([clientId,actorId,payload]));
    this.sequences.set(key,commandId);
    return null;
  }

  execute(env) {
    const s=this.room;
    const {commandId,clientId,actorId}=env;
    const world=this.getWorld();
    if (!world || world.disposed || world.inventory!==s.inventoryService || s._combatSummary.inCombat)
      return s._wrapFailure(commandId,'BLOCKED','Port unavailable');
    this.routes??=createHostIntentRoutes({sessionId:s.roomId,validate:validateNetworkCommandEnvelope,
      actorFor:id=>s._peersById.get(id),
      execute:cmd=>{
        const live=this.getWorld();
        if (!live || live.disposed || live.inventory!==s.inventoryService || s._combatSummary.inCombat)
          return {ok:false,reason:'unavailable'};
        const member=s._peersById.get(this.activePeerId);
        const actor=member?.connected && member.actorId===cmd.actorId
          ? s._actorSnapshotsByPeerId.get(member.peerId) : null;
        if (!actor || actor.actorId!==cmd.actorId) return {ok:false,reason:'unauthorized_actor'};
        const sequence=live.authority.nextSequence(cmd.actorId);
        const result=live.execute({...cmd,sequence},actor);
        return {...result,sequence:cmd.sequence};
      }});
    this.activePeerId=clientId;
    let receipt;
    try {
      receipt=this.routes.dispatch(clientId,env);
    } finally {
      this.activePeerId=null;
    }
    if (!receipt.ok) return s._wrapFailure(commandId,'BLOCKED',receipt.reason);
    return s._makeSuccessResult(commandId,[],receipt,[{kind:'ledger_inventory_delta',
      globalPartyScope:true,privatePeerId:clientId,
      actorInventories:{[actorId]:s._exportSingleActorInventorySlice(actorId)}}]);
  }

  release(id) { this.getWorld()?.release(id,'disconnect'); }
  interrupt() { this.getWorld()?.interrupt('combat'); }
  reset() {
    if (this.room.role==='host') for (const p of this.room._peersById.values()) this.release(p.actorId);
    this.routes?.dispose();
    this.routes=null;
    this.projection=null;
    this.last=null;
    this.lastFrame=-1;
    this.ids.clear();
    this.sequences.clear();
    this.remoteRevision=0;
  }
}
