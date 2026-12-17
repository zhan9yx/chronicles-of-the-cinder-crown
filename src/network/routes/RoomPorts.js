import { formatRegionKey } from '../RegionSubscriptionManager.js';
import { validateNetworkCommandEnvelope } from '../WireProtocol.js';
import { createHostIntentRoutes } from './HostIntentRoutes.js';
import { matchPlantDevScene } from './RoomCapabilities.js';

const reserved=value=>{
  const s=String(value??'').trim();
  return s.startsWith('port/') || s.startsWith('system/');
};
const identityKeys=['actorId','recipientId','recipientActorId','merchantId','buyerId','sellerId','fromActorId','toActorId'];
const forbiddenStateKeys=['worldEffects','worldEffectsView','statusRows','worldFacts','facts'];
const dangerousKeys=new Set(['__proto__','constructor','prototype']);
const hex32Re=/^[0-9a-f]{32}$/;
const hasOwn=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);

function readOwn(obj,key) {
  if (!obj || typeof obj!=='object') return {ok:false,present:false,value:undefined};
  const desc=Object.getOwnPropertyDescriptor(obj,key);
  if (!desc) return {ok:true,present:false,value:undefined};
  if (!hasOwn(desc,'value') || !desc.enumerable) return {ok:false,present:true,value:undefined};
  return {ok:true,present:true,value:desc.value};
}

function hasDangerousOwnKey(obj) {
  if (!obj || typeof obj!=='object') return false;
  const keys=Reflect.ownKeys(obj);
  for (let i=0;i<keys.length;i+=1) {
    if (typeof keys[i]==='string' && dangerousKeys.has(keys[i])) return true;
  }
  return false;
}

function validateAgreement(raw,room,admission) {
  if (!raw || typeof raw!=='object' || Array.isArray(raw)) return null;
  const proto=Object.getPrototypeOf(raw);
  if (proto!==Object.prototype && proto!==null) return null;
  const keys=Reflect.ownKeys(raw);
  if (keys.length!==5) return null;
  const w=readOwn(raw,'worldId'),r=readOwn(raw,'roomId'),e=readOwn(raw,'epoch'),
    v=readOwn(raw,'version'),d=readOwn(raw,'digest');
  if (!w.ok || !r.ok || !e.ok || !v.ok || !d.ok || !w.present || !r.present || !e.present || !v.present || !d.present) {
    return null;
  }
  if (typeof w.value!=='string' || !w.value || typeof r.value!=='string' || !r.value ||
      typeof e.value!=='string' || !e.value) return null;
  if (typeof v.value!=='number' || !Number.isSafeInteger(v.value) || v.value<1) return null;
  if (typeof d.value!=='string' || !hex32Re.test(d.value)) return null;
  if (room?.roomId && r.value!==room.roomId) return null;
  if (room?.worldDescriptor?.worldId && w.value!==room.worldDescriptor.worldId) return null;
  const activeEpoch=admission?.epoch??null;
  if (activeEpoch!==null && e.value!==activeEpoch) return null;
  return raw;
}

// Network command numbers also include movement. Keep them distinct from the
// persisted per-actor sequence, which also includes offline interactions.
export class RoomPorts {
  constructor(session,getWorld,admission=null) {
    this.room=session;
    this.getWorld=getWorld??(()=>null);
    this._explicitAdmission=admission??null;
    this.ids=new Map();
    this.sequences=new Map();
    this.remoteRevision=0;
    this.lastFrame=-1;
    this.lastError=null;
  }

  _admission() {
    return this.room?._admission??this._explicitAdmission??null;
  }

  agreement() {
    const admission=this._admission();
    let raw=null;
    if (typeof this.room?.plantDevelopmentAgreement==='function') {
      raw=this.room.plantDevelopmentAgreement();
    } else if (typeof admission?.plantDevelopmentAgreement==='function') {
      raw=admission.plantDevelopmentAgreement();
    }
    if (raw===null || raw===undefined) return null;
    return validateAgreement(raw,this.room,admission);
  }

  _peerAuthorized(peerId) {
    const s=this.room;
    const hostRegion=s._getPeerRegionKey?.(s._localPeerId);
    const admission=this._admission();
    if (admission && typeof admission.isPeerAdmitted==='function') {
      if (!admission.isPeerAdmitted(peerId,{
        roomId:s.roomId,
        worldId:s.worldDescriptor?.worldId,
        ...(hostRegion!==undefined?{regionKey:hostRegion}:{}),
      })) return false;
    }
    if (s._dualRealmEnforced && s.regionSubscriptionManager && hostRegion) {
      const peer=s._peersById?.get(peerId);
      const access=s.regionSubscriptionManager.canPeerSubscribeToRegion(peerId,hostRegion,{
        passportId:peer?.passportId||null,
      });
      if (!access?.allowed) return false;
    }
    return true;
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
    if (!this._peerAuthorized(peerId)) return {slots:[],active:null};
    const raw=this.getWorld()?.publicScene?.(peer.actorId)??{slots:[],active:null};
    if (this._admission() || typeof s.plantDevelopmentAgreement==='function') {
      const plantsField=readOwn(raw,'plants');
      if (!plantsField.ok) {
        this.lastError='invalid_plant_scene';
        return {slots:[],active:null};
      }
      if (plantsField.present) {
        const gate=matchPlantDevScene(plantsField.value,this.agreement());
        if (!gate.ok) {
          this.lastError=gate.reason;
          return {slots:[],active:null};
        }
      }
    }
    return raw;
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
    if (!packet || typeof packet!=='object' || Array.isArray(packet)) return;
    if (this.room?.role && this.room.role!=='client') return;
    if (this.room?.roomId===null) return;
    const roomField=readOwn(packet,'roomId');
    const worldField=readOwn(packet,'worldId');
    const wdField=readOwn(packet,'worldDescriptor');
    const epochField=readOwn(packet,'epoch');
    const effectsField=readOwn(packet,'worldEffects');
    const sceneField=readOwn(packet,'portScene');
    const frameField=readOwn(packet,'frameSeq');
    const revField=readOwn(packet,'portInventoryRevision');
    if (!roomField.ok || !worldField.ok || !wdField.ok || !epochField.ok ||
        !effectsField.ok || !sceneField.ok || !frameField.ok || !revField.ok ||
        hasDangerousOwnKey(packet)) {
      this.lastError='invalid_packet';
      return;
    }
    if (this.room?.roomId && roomField.present && roomField.value!==this.room.roomId) return;
    const expectedWorldId=this.room?.worldDescriptor?.worldId;
    if (expectedWorldId && worldField.present && worldField.value!==expectedWorldId) return;
    if (expectedWorldId && wdField.present && wdField.value && typeof wdField.value==='object') {
      const innerWorld=readOwn(wdField.value,'worldId');
      if (!innerWorld.ok || (innerWorld.present && innerWorld.value!==expectedWorldId)) return;
    }
    const admission=this._admission();
    if (admission && this.room?.role==='client') {
      const st=typeof admission.status==='function'?admission.status():admission;
      if (st.disposed || st.phase!=='connected') return;
    }
    const activeEpoch=admission?.epoch??null;
    if (activeEpoch!==null) {
      if (epochField.present && epochField.value!==activeEpoch) return;
      if (effectsField.present && effectsField.value && typeof effectsField.value==='object') {
        const effEpoch=readOwn(effectsField.value,'epoch');
        if (!effEpoch.ok || (effEpoch.present && effEpoch.value!==activeEpoch)) return;
      }
    }
    const portScene=sceneField.present?sceneField.value:undefined;
    if (portScene) {
      if (typeof portScene!=='object' || Array.isArray(portScene) || hasDangerousOwnKey(portScene)) {
        this.lastError='invalid_port_scene';
        return;
      }
      if (admission || typeof this.room?.plantDevelopmentAgreement==='function') {
        const plantsField=readOwn(portScene,'plants');
        if (!plantsField.ok) {
          this.lastError='invalid_plant_scene';
          return;
        }
        if (plantsField.present) {
          const gate=matchPlantDevScene(plantsField.value,this.agreement());
          if (!gate.ok) {
            this.lastError=gate.reason;
            return;
          }
        }
      }
    }
    // Several clock-only snapshots can share one command revision.
    const frameSeq=frameField.present?frameField.value:undefined;
    if (portScene && Number.isSafeInteger(frameSeq)) {
      if (frameSeq <= this.lastFrame) return;
      this.lastFrame=frameSeq;
    }
    if (portScene && JSON.stringify(portScene)!==JSON.stringify(this.projection)) {
      this.projection=portScene;
      this.getWorld()?.receiveScene?.(this.projection);
    }
    const n=revField.present?revField.value:undefined;
    if (Number.isSafeInteger(n)) this.remoteRevision=Math.max(n,this.remoteRevision);
  }

  check(env) {
    const {clientId,commandId,clientSeq,actorId,type,payload}=env;
    if (reserved(actorId)) return 'Reserved inventory';
    if (payload && typeof payload==='object' && !Array.isArray(payload)) {
      if (hasDangerousOwnKey(payload)) return 'Forbidden state mutation';
      for (const k of forbiddenStateKeys) {
        if (hasOwn(payload,k)) return 'Forbidden state mutation';
      }
      for (const k of identityKeys) {
        const field=readOwn(payload,k);
        if (!field.ok) return 'Forbidden state mutation';
        if (field.present && reserved(field.value)) return 'Reserved inventory';
      }
    }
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
    if (!this._peerAuthorized(clientId)) return 'Unauthorized port actor';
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
        if (!actor || actor.actorId!==cmd.actorId || !this._peerAuthorized(this.activePeerId)) return {ok:false,reason:'unauthorized_actor'};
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

  release(id,reason='disconnect') { return this.getWorld()?.release(id,reason)??false; }
  interrupt() { this.getWorld()?.interrupt('combat'); }
  reset() {
    if (this.room?.role==='host' && this.room._peersById) {
      for (const p of this.room._peersById.values()) this.release(p.actorId);
    }
    this.routes?.dispose();
    this.routes=null;
    this.projection=null;
    this.last=null;
    this.lastFrame=-1;
    this.lastError=null;
    this.ids.clear();
    this.sequences.clear();
    this.remoteRevision=0;
  }
}
