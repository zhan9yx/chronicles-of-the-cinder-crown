/**
 * @file src/network/ClientReplicator3D.js
 * Client-side 3D entity replicator implementing EntityReplicator3D (src/contracts/Multiplayer.d.ts):
 * - Fixed-capacity Snapshot Ring Buffer (100ms - 150ms interpolation playback delay, default 120ms).
 * - Cubic Hermite spline position interpolation + shortest-arc Quaternion SLERP for remote peers.
 * - Client-side movement prediction & authoritative Server Reconciliation via ackedCommandSeqByPeer.
 * - Version-diffed stepped micro-voxel 3D avatar synchronization & missing cosmetic visual fallback
 *   with invariant collision bounding box (100% THREE.BoxGeometry, 0 smooth primitives).
 * - Dual-Realm L0 shared hub stranger presence replication (wardrobe, titles, mounts, exhibit state)
 *   and immediate private outer-world track eviction on access revocation (Wave 8 W8-B7-03).
 */

import * as THREE from 'three';
import { computeFnv1a32Hex, roundDeterministic } from './WireProtocol.js';
import {
  CANONICAL_ACTOR_COLLISION_CAPSULE,
  VISUAL_FALLBACK_PLACEHOLDER_ASSET_ID,
} from './WorldJoinHandshake.js';

function clampNum(v, lo, hi) {
  const n = Number(v);
  if (!Number.isFinite(n)) return lo;
  return n < lo ? lo : n > hi ? hi : n;
}

function deepClonePlain(val) {
  if (val === null || val === undefined || typeof val !== 'object') return val;
  return JSON.parse(JSON.stringify(val));
}

export function yawToQuat(yawRad = 0) {
  const half = (Number(yawRad) || 0) * 0.5;
  return {
    x: 0,
    y: roundDeterministic(Math.sin(half), 6),
    z: 0,
    w: roundDeterministic(Math.cos(half), 6),
  };
}

export function quatToYaw(q) {
  if (!q || typeof q !== 'object') return 0;
  const x = Number(q.x) || 0;
  const y = Number(q.y) || 0;
  const z = Number(q.z) || 0;
  const w = Number(q.w ?? 1) || 1;
  const sinyCosp = 2 * (w * y + x * z);
  const cosyCosp = 1 - 2 * (y * y + z * z);
  return Math.atan2(sinyCosp, cosyCosp);
}

export function slerpQuatShortestArc(qa, qb, tRaw) {
  const t = clampNum(tRaw, 0, 1);
  const ax = Number(qa?.x) || 0;
  const ay = Number(qa?.y) || 0;
  const az = Number(qa?.z) || 0;
  const aw = Number(qa?.w ?? 1);

  let bx = Number(qb?.x) || 0;
  let by = Number(qb?.y) || 0;
  let bz = Number(qb?.z) || 0;
  let bw = Number(qb?.w ?? 1);

  let cosHalfTheta = ax * bx + ay * by + az * bz + aw * bw;
  if (cosHalfTheta < 0) {
    bx = -bx;
    by = -by;
    bz = -bz;
    bw = -bw;
    cosHalfTheta = -cosHalfTheta;
  }

  if (cosHalfTheta >= 0.9995) {
    const lx = ax + (bx - ax) * t;
    const ly = ay + (by - ay) * t;
    const lz = az + (bz - az) * t;
    const lw = aw + (bw - aw) * t;
    const inv = 1 / Math.max(1e-8, Math.hypot(lx, ly, lz, lw));
    return {
      x: roundDeterministic(lx * inv, 6),
      y: roundDeterministic(ly * inv, 6),
      z: roundDeterministic(lz * inv, 6),
      w: roundDeterministic(lw * inv, 6),
    };
  }

  const halfTheta = Math.acos(clampNum(cosHalfTheta, -1, 1));
  const sinHalfTheta = Math.sqrt(Math.max(1e-10, 1 - cosHalfTheta * cosHalfTheta));
  const ratioA = Math.sin((1 - t) * halfTheta) / sinHalfTheta;
  const ratioB = Math.sin(t * halfTheta) / sinHalfTheta;

  return {
    x: roundDeterministic(ax * ratioA + bx * ratioB, 6),
    y: roundDeterministic(ay * ratioA + by * ratioB, 6),
    z: roundDeterministic(az * ratioA + bz * ratioB, 6),
    w: roundDeterministic(aw * ratioA + bw * ratioB, 6),
  };
}

function hermiteInterpolate1D(p0, v0, p1, v1, spanSec, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  const h00 = 2 * t3 - 3 * t2 + 1;
  const h10 = t3 - 2 * t2 + t;
  const h01 = -2 * t3 + 3 * t2;
  const h11 = t3 - t2;
  return h00 * p0 + h10 * (v0 * spanSec) + h01 * p1 + h11 * (v1 * spanSec);
}

/**
 * Fixed-capacity ring buffer storing time-ordered PeerActorSnapshots for a single remote peer.
 */
export class SnapshotRingBuffer {
  constructor(capacity = 32) {
    this.capacity = Math.max(4, Math.floor(Number(capacity) || 32));
    this._slots = new Array(this.capacity).fill(null);
    this._head = 0;
    this._count = 0;
  }

  get size() {
    return this._count;
  }

  clear() {
    this._slots.fill(null);
    this._head = 0;
    this._count = 0;
  }

  push(entry) {
    if (this._count > 0) {
      const newest = this.getAt(this._count - 1);
      if (newest && entry.frameSeq <= newest.frameSeq && entry.hostTimeSec <= newest.hostTimeSec) {
        return false;
      }
    }
    if (this._count < this.capacity) {
      const writeIdx = (this._head + this._count) % this.capacity;
      this._slots[writeIdx] = entry;
      this._count += 1;
    } else {
      this._slots[this._head] = entry;
      this._head = (this._head + 1) % this.capacity;
    }
    return true;
  }

  getAt(logicalIndex) {
    if (logicalIndex < 0 || logicalIndex >= this._count) return null;
    return this._slots[(this._head + logicalIndex) % this.capacity];
  }

  getLatest() {
    if (this._count === 0) return null;
    return this.getAt(this._count - 1);
  }
}

function buildSteppedVoxelBox(width, height, depth, colorHex) {
  const geometry = new THREE.BoxGeometry(width, height, depth);
  const material = new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorHex),
    roughness: 0.78,
    metalness: 0.10,
  });
  return new THREE.Mesh(geometry, material);
}

function resolveAvatarPrimaryColor(appearanceHash = '', isVisualFallback = false) {
  if (isVisualFallback) {
    return '#6e7a85';
  }
  const hueSeed = Number.parseInt(String(appearanceHash || '5c3a2100').slice(0, 6), 16) || 0x5c3a21;
  return `#${(hueSeed & 0xffffff).toString(16).padStart(6, '0')}`;
}

function createSteppedMicroVoxelPeerAvatar(
  peerId,
  appearanceHash = '',
  equipmentRevision = 1,
  visualFallbackAssetIds = [],
  socialMeta = {}
) {
  const isVisualFallback = Array.isArray(visualFallbackAssetIds) && visualFallbackAssetIds.length > 0;
  const primaryColor = resolveAvatarPrimaryColor(appearanceHash, isVisualFallback);
  const group = new THREE.Group();
  group.name = `replicated_peer_avatar_${peerId}`;
  group.userData = {
    peerId,
    isVisualFallback,
    visualFallbackPlaceholderId: isVisualFallback ? VISUAL_FALLBACK_PLACEHOLDER_ASSET_ID : null,
    collisionBounds: { ...CANONICAL_ACTOR_COLLISION_CAPSULE },
    activeTitleId: socialMeta.activeTitleId || null,
    activeTitleZh: socialMeta.activeTitleZh || null,
    activeMountId: socialMeta.activeMountId || null,
    realmScope: socialMeta.realmScope || null,
  };

  const torso = buildSteppedVoxelBox(0.46, 0.58, 0.26, primaryColor);
  torso.position.set(0, 0.95, 0);
  const head = buildSteppedVoxelBox(0.36, 0.36, 0.36, '#e6bea0');
  head.position.set(0, 1.44, 0);
  const legL = buildSteppedVoxelBox(0.17, 0.64, 0.19, '#2b2623');
  legL.position.set(-0.12, 0.32, 0);
  const legR = buildSteppedVoxelBox(0.17, 0.64, 0.19, '#2b2623');
  legR.position.set(0.12, 0.32, 0);

  group.add(torso, head, legL, legR);
  return {
    rootGroup: group,
    torso,
    head,
    legL,
    legR,
    appearanceHash: String(appearanceHash || ''),
    equipmentRevision: Number.isInteger(equipmentRevision) ? equipmentRevision : 1,
    isVisualFallback,
    visualFallbackAssetIds: isVisualFallback ? [...visualFallbackAssetIds] : [],
    collisionBounds: { ...CANONICAL_ACTOR_COLLISION_CAPSULE },
  };
}

function updateSteppedAvatarAppearanceInPlace(
  rig,
  appearanceHash,
  equipmentRevision,
  visualFallbackAssetIds = [],
  socialMeta = {}
) {
  if (!rig) return false;
  const nextHash = String(appearanceHash || '');
  const nextRev = Number.isInteger(equipmentRevision) ? equipmentRevision : rig.equipmentRevision;
  const isVisualFallback = Array.isArray(visualFallbackAssetIds) && visualFallbackAssetIds.length > 0;
  if (rig.rootGroup?.userData) {
    if (socialMeta.activeTitleId !== undefined) rig.rootGroup.userData.activeTitleId = socialMeta.activeTitleId;
    if (socialMeta.activeTitleZh !== undefined) rig.rootGroup.userData.activeTitleZh = socialMeta.activeTitleZh;
    if (socialMeta.activeMountId !== undefined) rig.rootGroup.userData.activeMountId = socialMeta.activeMountId;
    if (socialMeta.realmScope !== undefined) rig.rootGroup.userData.realmScope = socialMeta.realmScope;
  }
  if (
    rig.appearanceHash === nextHash &&
    rig.equipmentRevision === nextRev &&
    rig.isVisualFallback === isVisualFallback
  ) {
    return false;
  }
  const nextColor = resolveAvatarPrimaryColor(nextHash, isVisualFallback);
  if (rig.torso?.material?.color) {
    rig.torso.material.color.set(nextColor);
  }
  rig.appearanceHash = nextHash;
  rig.equipmentRevision = nextRev;
  rig.isVisualFallback = isVisualFallback;
  rig.visualFallbackAssetIds = isVisualFallback ? [...visualFallbackAssetIds] : [];
  if (rig.rootGroup?.userData) {
    rig.rootGroup.userData.isVisualFallback = isVisualFallback;
    rig.rootGroup.userData.visualFallbackPlaceholderId = isVisualFallback
      ? VISUAL_FALLBACK_PLACEHOLDER_ASSET_ID
      : null;
  }
  return true;
}

function disposeSteppedAvatarRig(rig) {
  if (!rig || !rig.rootGroup) return;
  rig.rootGroup.traverse((obj) => {
    if (obj.isMesh) {
      obj.geometry?.dispose?.();
      if (Array.isArray(obj.material)) {
        for (const m of obj.material) m?.dispose?.();
      } else {
        obj.material?.dispose?.();
      }
    }
  });
}

export class ClientReplicator3D {
  /**
   * @param {object} [options]
   */
  constructor(options = {}) {
    this.localPeerId = options.localPeerId ? String(options.localPeerId).trim() : null;
    this.localActorId = options.localActorId ? String(options.localActorId).trim() : this.localPeerId;
    this.interpolationDelayMs = clampNum(options.interpolationDelayMs ?? 120, 50, 300);
    this.maxExtrapolationMs = clampNum(options.maxExtrapolationMs ?? 200, 0, 400);
    this.ringBufferCapacity = Math.max(8, Math.floor(Number(options.ringBufferCapacity ?? 32)));
    this.sceneRoot = options.sceneRoot || null;

    this._boundWorldSession = null;
    this._latestHostTimeSec = 0;
    this._localPlaybackTimeSec = 0;
    this._hasPlaybackClock = false;
    this._lastFrameSeq = 0;
    this._hubPresenceFrameSeq = 0;
    this._disposed = false;

    /**
     * @type {Map<string, {
     *   peerId: string,
     *   actorId: string,
     *   sourceChannel?: 'session_frame' | 'shared_hub',
     *   realmScope?: string | null,
     *   ring: SnapshotRingBuffer,
     *   currentPose: object,
     *   avatarRig: object | null,
     *   visualFallbackAssetIds: string[],
     *   collisionBounds: object
     * }>}
     */
    this._peerTracks = new Map();

    // Local prediction & server reconciliation queue
    this._authoritativeLocalPose = null;
    this._lastAckedLocalSeq = 0;
    /** @type {Array<{ clientSeq: number, dx: number, dy: number, dz: number, rotation?: object, floorId?: number, domainId?: number, animState?: string }>} */
    this._pendingPredictedMoves = [];

    this.telemetry = {
      framesApplied: 0,
      hubPresenceFramesApplied: 0,
      reconciliationsPerformed: 0,
      replayedPredictedInputs: 0,
      interpolatedSamples: 0,
      appearanceUpdatesApplied: 0,
      visualFallbackPeersCount: 0,
      evictedOuterWorldTracks: 0,
    };
  }

  get boundSessionId() {
    return this._boundWorldSession?.id || null;
  }

  setLocalIdentity(peerId, actorId = null) {
    this.localPeerId = peerId ? String(peerId).trim() : null;
    this.localActorId = actorId ? String(actorId).trim() : this.localPeerId;
  }

  /**
   * EntityReplicator3D.bind(worldSession)
   */
  bind(worldSession) {
    if (this._disposed) {
      throw new Error('ClientReplicator3D has been disposed');
    }
    if (!worldSession || typeof worldSession !== 'object' || typeof worldSession.id !== 'string') {
      throw new TypeError('ClientReplicator3D.bind requires a worldSession with a string id');
    }
    this._boundWorldSession = worldSession;
    if (worldSession.sceneRoot && !this.sceneRoot) {
      this.sceneRoot = worldSession.sceneRoot;
    }
    if (this.sceneRoot && typeof this.sceneRoot.add === 'function') {
      for (const track of this._peerTracks.values()) {
        if (!track.avatarRig) {
          track.avatarRig = createSteppedMicroVoxelPeerAvatar(
            track.peerId,
            track.currentPose?.appearanceHash,
            track.currentPose?.equipmentRevision,
            track.visualFallbackAssetIds,
            track.currentPose
          );
        }
        this.sceneRoot.add(track.avatarRig.rootGroup);
      }
    }
  }

  /**
   * EntityReplicator3D.unbind()
   */
  unbind() {
    if (this.sceneRoot && typeof this.sceneRoot.remove === 'function') {
      for (const track of this._peerTracks.values()) {
        if (track.avatarRig?.rootGroup) {
          this.sceneRoot.remove(track.avatarRig.rootGroup);
        }
      }
    }
    this._boundWorldSession = null;
  }

  /**
   * Records an unacknowledged local player movement step for client-side prediction
   * and authoritative Server Reconciliation.
   */
  recordPredictedMove(clientSeq, moveDelta = {}) {
    if (!Number.isInteger(clientSeq) || clientSeq <= this._lastAckedLocalSeq) return;
    this._pendingPredictedMoves.push({
      clientSeq,
      dx: Number(moveDelta.dx) || 0,
      dy: Number(moveDelta.dy) || 0,
      dz: Number(moveDelta.dz) || 0,
      targetPosition: moveDelta.targetPosition ? { ...moveDelta.targetPosition } : null,
      rotation: moveDelta.rotation ? { ...moveDelta.rotation } : null,
      floorId: Number.isInteger(moveDelta.floorId) ? moveDelta.floorId : undefined,
      domainId: Number.isInteger(moveDelta.domainId) ? moveDelta.domainId : undefined,
      animState: typeof moveDelta.animState === 'string' ? moveDelta.animState : undefined,
    });
    if (this._pendingPredictedMoves.length > 128) {
      this._pendingPredictedMoves.shift();
    }
  }

  /**
   * Applies incremental version-diffed appearance/equipment changes without rebuilding
   * unchanged avatars or altering collision bounds.
   */
  applyAppearanceDiffs(diffs = []) {
    if (this._disposed || !Array.isArray(diffs)) return;
    for (let i = 0; i < diffs.length; i += 1) {
      const d = diffs[i];
      if (!d || typeof d.peerId !== 'string') continue;
      const track = this._peerTracks.get(d.peerId);
      if (!track) continue;
      if (Array.isArray(d.visualFallbackAssetIds)) {
        track.visualFallbackAssetIds = [...d.visualFallbackAssetIds];
      }
      if (typeof d.appearanceHash === 'string') {
        track.currentPose.appearanceHash = d.appearanceHash;
      }
      if (Number.isInteger(d.equipmentRevision)) {
        track.currentPose.equipmentRevision = d.equipmentRevision;
      }
      if (track.avatarRig) {
        const changed = updateSteppedAvatarAppearanceInPlace(
          track.avatarRig,
          track.currentPose.appearanceHash,
          track.currentPose.equipmentRevision,
          track.visualFallbackAssetIds,
          track.currentPose
        );
        if (changed) {
          this.telemetry.appearanceUpdatesApplied += 1;
        }
      }
    }
    this._refreshVisualFallbackCount();
  }

  _refreshVisualFallbackCount() {
    let count = 0;
    for (const track of this._peerTracks.values()) {
      if (track.visualFallbackAssetIds.length > 0) count += 1;
    }
    this.telemetry.visualFallbackPeersCount = count;
  }

  /**
   * Replicates visible L0 Shared Public Hub peers (including total strangers with zero invites)
   * from SharedHubPresenceChannel directly into 3D stepped micro-voxel avatar tracks.
   *
   * @param {ReadonlyArray<object>} hubPeers
   * @param {{ replaceSharedHubTracks?: boolean }} [options]
   */
  applySharedHubPresenceList(hubPeers = [], options = {}) {
    if (this._disposed || !Array.isArray(hubPeers)) return;
    this._hubPresenceFrameSeq += 1;
    const hostTimeSec = Math.max(this._latestHostTimeSec + 0.05, Date.now() / 1000);
    this._latestHostTimeSec = hostTimeSec;
    if (!this._hasPlaybackClock) {
      this._localPlaybackTimeSec = hostTimeSec;
      this._hasPlaybackClock = true;
    }

    const activeHubPeerIds = new Set();
    for (let i = 0; i < hubPeers.length; i += 1) {
      const entry = hubPeers[i];
      if (!entry || typeof entry !== 'object') continue;
      const peerKey = String(entry.peerId || entry.passportId || '').trim();
      if (!peerKey) continue;
      if (this.localPeerId && peerKey === this.localPeerId) continue;

      activeHubPeerIds.add(peerKey);
      const appearanceHash =
        typeof entry.wardrobeAppearance?.appearanceHash === 'string' &&
        entry.wardrobeAppearance.appearanceHash.trim()
          ? entry.wardrobeAppearance.appearanceHash.trim()
          : computeFnv1a32Hex(entry.wardrobeAppearance || entry.passportId || peerKey);

      const normalizedSnap = {
        peerId: peerKey,
        actorId: String(entry.actorId || `actor_${peerKey}`),
        passportId: entry.passportId || undefined,
        displayName: entry.displayName || peerKey,
        position: {
          x: Number(entry.position?.x) || 0,
          y: Number(entry.position?.y) || 0,
          z: Number(entry.position?.z) || 0,
        },
        rotation: yawToQuat(Number(entry.yaw) || 0),
        yaw: Number(entry.yaw) || 0,
        velocity: { x: 0, y: 0, z: 0 },
        floorId: Number.isInteger(entry.floorId) ? entry.floorId : 0,
        domainId: 0,
        animState: entry.activeMountId ? 'mount_idle' : 'idle_breathe',
        appearanceHash,
        equipmentRevision: Number.isInteger(entry.equipmentRevision) ? entry.equipmentRevision : 1,
        wardrobeAppearance: deepClonePlain(entry.wardrobeAppearance || {}),
        activeTitleId: entry.activeTitleId ?? null,
        activeTitleZh: entry.activeTitleZh ?? null,
        activeMountId: entry.activeMountId ?? null,
        exhibitInteractionState: deepClonePlain(entry.exhibitInteractionState ?? null),
        realmScope: 'shared_hub_public',
        publicShardKey: entry.publicShardKey || null,
      };

      let track = this._peerTracks.get(peerKey);
      if (!track) {
        const avatarRig =
          this.sceneRoot && typeof this.sceneRoot.add === 'function'
            ? createSteppedMicroVoxelPeerAvatar(
                peerKey,
                appearanceHash,
                normalizedSnap.equipmentRevision,
                [],
                normalizedSnap
              )
            : null;
        if (avatarRig && this.sceneRoot) {
          this.sceneRoot.add(avatarRig.rootGroup);
        }
        track = {
          peerId: peerKey,
          actorId: normalizedSnap.actorId,
          sourceChannel: 'shared_hub',
          realmScope: 'shared_hub_public',
          ring: new SnapshotRingBuffer(this.ringBufferCapacity),
          currentPose: this._cloneSnapshotPose(normalizedSnap),
          avatarRig,
          visualFallbackAssetIds: [],
          collisionBounds: { ...CANONICAL_ACTOR_COLLISION_CAPSULE },
        };
        this._peerTracks.set(peerKey, track);
      } else {
        track.sourceChannel = 'shared_hub';
        track.realmScope = 'shared_hub_public';
        if (track.avatarRig) {
          const changed = updateSteppedAvatarAppearanceInPlace(
            track.avatarRig,
            appearanceHash,
            normalizedSnap.equipmentRevision,
            track.visualFallbackAssetIds,
            normalizedSnap
          );
          if (changed) {
            this.telemetry.appearanceUpdatesApplied += 1;
          }
        }
      }

      track.currentPose = this._cloneSnapshotPose(normalizedSnap);
      track.ring.push({
        frameSeq: this._lastFrameSeq + this._hubPresenceFrameSeq,
        hostTimeSec,
        snapshot: this._cloneSnapshotPose(normalizedSnap),
      });
    }

    if (options.replaceSharedHubTracks !== false) {
      for (const [peerId, track] of this._peerTracks.entries()) {
        if (track.sourceChannel === 'shared_hub' && !activeHubPeerIds.has(peerId)) {
          if (track.avatarRig) {
            this.sceneRoot?.remove?.(track.avatarRig.rootGroup);
            disposeSteppedAvatarRig(track.avatarRig);
          }
          this._peerTracks.delete(peerId);
        }
      }
    }

    this.telemetry.hubPresenceFramesApplied += 1;
    this.update(0);
  }

  /**
   * Immediately strips and disposes all remote 3D avatar tracks belonging to `private_outer_world`
   * when a guest's outer-world access pass is revoked and they are evicted back to L0 Freeport.
   */
  evictOuterWorldTracks() {
    if (this._disposed) return 0;
    let evicted = 0;
    for (const [peerId, track] of this._peerTracks.entries()) {
      if (track.sourceChannel !== 'shared_hub' || track.realmScope === 'private_outer_world') {
        if (track.avatarRig) {
          this.sceneRoot?.remove?.(track.avatarRig.rootGroup);
          disposeSteppedAvatarRig(track.avatarRig);
        }
        track.ring.clear();
        this._peerTracks.delete(peerId);
        evicted += 1;
      }
    }
    this.telemetry.evictedOuterWorldTracks += evicted;
    this._refreshVisualFallbackCount();
    return evicted;
  }

  /**
   * EntityReplicator3D.applySyncFrame(frame)
   */
  applySyncFrame(frame) {
    if (this._disposed || !frame || typeof frame !== 'object') return;
    const frameSeq = Number(frame.frameSeq) || 0;
    if (frameSeq < this._lastFrameSeq) return;
    this._lastFrameSeq = frameSeq;

    const hostTimeSec = Number.isFinite(Number(frame.hostTimeSec))
      ? Number(frame.hostTimeSec)
      : frameSeq * 0.05;
    this._latestHostTimeSec = Math.max(this._latestHostTimeSec, hostTimeSec);
    if (!this._hasPlaybackClock) {
      this._localPlaybackTimeSec = hostTimeSec;
      this._hasPlaybackClock = true;
    } else if (Math.abs(hostTimeSec - this._localPlaybackTimeSec) > 1.5) {
      this._localPlaybackTimeSec = hostTimeSec;
    }

    const activeRemotePeerIds = new Set();
    const peersList = Array.isArray(frame.peers) ? frame.peers : [];

    for (let i = 0; i < peersList.length; i += 1) {
      const snap = peersList[i];
      if (!snap || typeof snap.peerId !== 'string') continue;

      const isLocal =
        (this.localPeerId && snap.peerId === this.localPeerId) ||
        (this.localActorId && snap.actorId === this.localActorId);

      if (isLocal) {
        this._reconcileLocalPeerSnapshot(snap, frame.ackedCommandSeqByPeer || {});
        continue;
      }

      activeRemotePeerIds.add(snap.peerId);
      const fallbackIds = Array.isArray(snap.visualFallbackAssetIds) ? [...snap.visualFallbackAssetIds] : [];
      let track = this._peerTracks.get(snap.peerId);
      if (!track) {
        const avatarRig =
          this.sceneRoot && typeof this.sceneRoot.add === 'function'
            ? createSteppedMicroVoxelPeerAvatar(
                snap.peerId,
                snap.appearanceHash,
                snap.equipmentRevision,
                fallbackIds,
                snap
              )
            : null;
        if (avatarRig && this.sceneRoot) {
          this.sceneRoot.add(avatarRig.rootGroup);
        }
        track = {
          peerId: snap.peerId,
          actorId: snap.actorId || snap.peerId,
          sourceChannel: 'session_frame',
          realmScope: snap.realmScope || null,
          ring: new SnapshotRingBuffer(this.ringBufferCapacity),
          currentPose: this._cloneSnapshotPose(snap),
          avatarRig,
          visualFallbackAssetIds: fallbackIds,
          collisionBounds: { ...CANONICAL_ACTOR_COLLISION_CAPSULE },
        };
        this._peerTracks.set(snap.peerId, track);
      } else {
        track.sourceChannel = 'session_frame';
        track.realmScope = snap.realmScope || track.realmScope || null;
        if (Array.isArray(snap.visualFallbackAssetIds)) {
          track.visualFallbackAssetIds = fallbackIds;
        }
        if (track.avatarRig) {
          const changed = updateSteppedAvatarAppearanceInPlace(
            track.avatarRig,
            snap.appearanceHash,
            snap.equipmentRevision,
            track.visualFallbackAssetIds,
            snap
          );
          if (changed) {
            this.telemetry.appearanceUpdatesApplied += 1;
          }
        }
      }

      track.actorId = snap.actorId || track.actorId;
      track.ring.push({
        frameSeq,
        hostTimeSec,
        snapshot: this._cloneSnapshotPose(snap),
      });
    }

    if (Array.isArray(frame.appearanceDiffs) && frame.appearanceDiffs.length > 0) {
      this.applyAppearanceDiffs(frame.appearanceDiffs);
    }

    for (const [peerId, track] of this._peerTracks.entries()) {
      if (track.sourceChannel === 'shared_hub') {
        continue;
      }
      if (!activeRemotePeerIds.has(peerId)) {
        if (track.avatarRig) {
          this.sceneRoot?.remove?.(track.avatarRig.rootGroup);
          disposeSteppedAvatarRig(track.avatarRig);
        }
        this._peerTracks.delete(peerId);
      }
    }

    this._refreshVisualFallbackCount();
    this.telemetry.framesApplied += 1;
    this.update(0);
  }

  _cloneSnapshotPose(snap) {
    return {
      peerId: snap.peerId,
      actorId: snap.actorId || snap.peerId,
      position: {
        x: Number(snap.position?.x) || 0,
        y: Number(snap.position?.y) || 0,
        z: Number(snap.position?.z) || 0,
      },
      rotation: {
        x: Number(snap.rotation?.x) || 0,
        y: Number(snap.rotation?.y) || 0,
        z: Number(snap.rotation?.z) || 0,
        w: Number(snap.rotation?.w ?? 1),
      },
      velocity: {
        x: Number(snap.velocity?.x) || 0,
        y: Number(snap.velocity?.y) || 0,
        z: Number(snap.velocity?.z) || 0,
      },
      floorId: Number.isInteger(snap.floorId) ? snap.floorId : 0,
      domainId: Number.isInteger(snap.domainId) ? snap.domainId : 0,
      animState: String(snap.animState || 'idle_breathe'),
      appearanceHash: String(snap.appearanceHash || 'default_appearance'),
      equipmentRevision: Number.isInteger(snap.equipmentRevision) ? snap.equipmentRevision : 0,
      hp: typeof snap.hp === 'number' ? snap.hp : undefined,
      maxHp: typeof snap.maxHp === 'number' ? snap.maxHp : undefined,
      ...(snap.passportId ? { passportId: snap.passportId } : {}),
      ...(snap.displayName ? { displayName: snap.displayName } : {}),
      ...(typeof snap.yaw === 'number' ? { yaw: snap.yaw } : {}),
      ...(snap.wardrobeAppearance ? { wardrobeAppearance: deepClonePlain(snap.wardrobeAppearance) } : {}),
      ...(snap.activeTitleId !== undefined ? { activeTitleId: snap.activeTitleId } : {}),
      ...(snap.activeTitleZh !== undefined ? { activeTitleZh: snap.activeTitleZh } : {}),
      ...(snap.activeMountId !== undefined ? { activeMountId: snap.activeMountId } : {}),
      ...(snap.exhibitInteractionState !== undefined
        ? { exhibitInteractionState: deepClonePlain(snap.exhibitInteractionState) }
        : {}),
      ...(snap.realmScope ? { realmScope: snap.realmScope } : {}),
      ...(snap.publicShardKey ? { publicShardKey: snap.publicShardKey } : {}),
    };
  }

  _reconcileLocalPeerSnapshot(snap, ackedMap) {
    const ackedSeq = Number(
      (this.localPeerId && ackedMap[this.localPeerId]) ??
        (this.localActorId && ackedMap[this.localActorId]) ??
        0
    );
    this._lastAckedLocalSeq = Math.max(this._lastAckedLocalSeq, ackedSeq);
    this._pendingPredictedMoves = this._pendingPredictedMoves.filter(
      (item) => item.clientSeq > this._lastAckedLocalSeq
    );

    const reconciled = this._cloneSnapshotPose(snap);
    for (let i = 0; i < this._pendingPredictedMoves.length; i += 1) {
      const step = this._pendingPredictedMoves[i];
      if (step.targetPosition) {
        reconciled.position.x = Number(step.targetPosition.x) || 0;
        reconciled.position.y = Number(step.targetPosition.y) || 0;
        reconciled.position.z = Number(step.targetPosition.z) || 0;
      } else {
        reconciled.position.x += step.dx;
        reconciled.position.y += step.dy;
        reconciled.position.z += step.dz;
      }
      if (step.rotation) reconciled.rotation = { ...step.rotation };
      if (step.floorId !== undefined) reconciled.floorId = step.floorId;
      if (step.domainId !== undefined) reconciled.domainId = step.domainId;
      if (step.animState !== undefined) reconciled.animState = step.animState;
      this.telemetry.replayedPredictedInputs += 1;
    }

    reconciled.position.x = roundDeterministic(reconciled.position.x, 4);
    reconciled.position.y = roundDeterministic(reconciled.position.y, 4);
    reconciled.position.z = roundDeterministic(reconciled.position.z, 4);
    this._authoritativeLocalPose = reconciled;
    this.telemetry.reconciliationsPerformed += 1;
  }

  getReconciledLocalPose() {
    return this._authoritativeLocalPose ? { ...this._authoritativeLocalPose } : null;
  }

  /**
   * Returns invariant collision capsule and interaction radius for a tracked remote peer,
   * proving that missing cosmetic placeholder visuals never alter hitboxes.
   */
  getPeerCollisionBounds(peerId) {
    const track = this._peerTracks.get(peerId);
    if (!track) return null;
    return {
      ...track.collisionBounds,
      isVisualFallback: track.visualFallbackAssetIds.length > 0,
      visualFallbackAssetIds: [...track.visualFallbackAssetIds],
    };
  }

  /**
   * Advances playback clock by dtSec and samples smooth Cubic Hermite + SLERP poses
   * for all tracked remote peers at (playbackTimeSec - interpolationDelaySec).
   */
  update(dtSec = 1 / 60, explicitRenderHostTimeSec = null) {
    if (this._disposed) return {};
    if (explicitRenderHostTimeSec !== null && Number.isFinite(Number(explicitRenderHostTimeSec))) {
      this._localPlaybackTimeSec = Number(explicitRenderHostTimeSec);
      this._hasPlaybackClock = true;
    } else if (this._hasPlaybackClock && Number.isFinite(Number(dtSec)) && dtSec > 0) {
      const rawNext = this._localPlaybackTimeSec + Math.min(0.25, Number(dtSec));
      const drift = this._latestHostTimeSec - rawNext;
      this._localPlaybackTimeSec = rawNext + clampNum(drift * 0.1, -0.02, 0.02);
    }

    const delaySec = this.interpolationDelayMs / 1000;
    const sampleTimeSec = this._localPlaybackTimeSec - delaySec;
    const out = {};

    for (const [peerId, track] of this._peerTracks.entries()) {
      const pose = this._sampleTrackAtTime(track, sampleTimeSec);
      track.currentPose = pose;
      if (track.avatarRig?.rootGroup) {
        track.avatarRig.rootGroup.position.set(pose.position.x, pose.position.y, pose.position.z);
        track.avatarRig.rootGroup.quaternion.set(
          pose.rotation.x,
          pose.rotation.y,
          pose.rotation.z,
          pose.rotation.w
        );
      }
      out[peerId] = pose;
    }

    this.telemetry.interpolatedSamples += 1;
    return out;
  }

  _sampleTrackAtTime(track, sampleTimeSec) {
    const ring = track.ring;
    const count = ring.size;
    if (count === 0) return track.currentPose;
    if (count === 1) return this._cloneSnapshotPose(ring.getAt(0).snapshot);

    const oldest = ring.getAt(0);
    const newest = ring.getAt(count - 1);

    if (sampleTimeSec <= oldest.hostTimeSec) {
      return this._cloneSnapshotPose(oldest.snapshot);
    }

    if (sampleTimeSec >= newest.hostTimeSec) {
      const overSec = Math.min(this.maxExtrapolationMs / 1000, sampleTimeSec - newest.hostTimeSec);
      const damp = Math.exp(-3.5 * overSec);
      const snap = this._cloneSnapshotPose(newest.snapshot);
      snap.position.x = roundDeterministic(snap.position.x + snap.velocity.x * overSec * damp, 4);
      snap.position.y = roundDeterministic(snap.position.y + snap.velocity.y * overSec * damp, 4);
      snap.position.z = roundDeterministic(snap.position.z + snap.velocity.z * overSec * damp, 4);
      return snap;
    }

    let left = oldest;
    let right = newest;
    for (let i = 0; i < count - 1; i += 1) {
      const cur = ring.getAt(i);
      const nxt = ring.getAt(i + 1);
      if (sampleTimeSec >= cur.hostTimeSec && sampleTimeSec <= nxt.hostTimeSec) {
        left = cur;
        right = nxt;
        break;
      }
    }

    const spanSec = Math.max(1e-5, right.hostTimeSec - left.hostTimeSec);
    const alpha = clampNum((sampleTimeSec - left.hostTimeSec) / spanSec, 0, 1);
    const sA = left.snapshot;
    const sB = right.snapshot;

    const ix = hermiteInterpolate1D(sA.position.x, sA.velocity.x, sB.position.x, sB.velocity.x, spanSec, alpha);
    const iy = hermiteInterpolate1D(sA.position.y, sA.velocity.y, sB.position.y, sB.velocity.y, spanSec, alpha);
    const iz = hermiteInterpolate1D(sA.position.z, sA.velocity.z, sB.position.z, sB.velocity.z, spanSec, alpha);
    const iRot = slerpQuatShortestArc(sA.rotation, sB.rotation, alpha);

    return {
      peerId: sB.peerId,
      actorId: sB.actorId,
      position: {
        x: roundDeterministic(ix, 4),
        y: roundDeterministic(iy, 4),
        z: roundDeterministic(iz, 4),
      },
      rotation: iRot,
      velocity: {
        x: roundDeterministic(sA.velocity.x + (sB.velocity.x - sA.velocity.x) * alpha, 4),
        y: roundDeterministic(sA.velocity.y + (sB.velocity.y - sA.velocity.y) * alpha, 4),
        z: roundDeterministic(sA.velocity.z + (sB.velocity.z - sA.velocity.z) * alpha, 4),
      },
      floorId: alpha < 0.5 ? sA.floorId : sB.floorId,
      domainId: alpha < 0.5 ? sA.domainId : sB.domainId,
      animState: alpha < 0.5 ? sA.animState : sB.animState,
      appearanceHash: sB.appearanceHash,
      equipmentRevision: sB.equipmentRevision,
      hp: sB.hp,
      maxHp: sB.maxHp,
      ...(sB.passportId ? { passportId: sB.passportId } : {}),
      ...(sB.displayName ? { displayName: sB.displayName } : {}),
      ...(typeof sB.yaw === 'number' ? { yaw: sB.yaw } : {}),
      ...(sB.wardrobeAppearance ? { wardrobeAppearance: deepClonePlain(sB.wardrobeAppearance) } : {}),
      ...(sB.activeTitleId !== undefined ? { activeTitleId: sB.activeTitleId } : {}),
      ...(sB.activeTitleZh !== undefined ? { activeTitleZh: sB.activeTitleZh } : {}),
      ...(sB.activeMountId !== undefined ? { activeMountId: sB.activeMountId } : {}),
      ...(sB.exhibitInteractionState !== undefined
        ? { exhibitInteractionState: deepClonePlain(sB.exhibitInteractionState) }
        : {}),
      ...(sB.realmScope ? { realmScope: sB.realmScope } : {}),
      ...(sB.publicShardKey ? { publicShardKey: sB.publicShardKey } : {}),
    };
  }

  getRemotePeerCount() {
    return this._peerTracks.size;
  }

  getInterpolatedPeerPose(peerId) {
    return this._peerTracks.get(peerId)?.currentPose || null;
  }

  /**
   * EntityReplicator3D.dispose()
   */
  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    for (const track of this._peerTracks.values()) {
      if (track.avatarRig) {
        this.sceneRoot?.remove?.(track.avatarRig.rootGroup);
        disposeSteppedAvatarRig(track.avatarRig);
      }
      track.ring.clear();
    }
    this._peerTracks.clear();
    this._pendingPredictedMoves.length = 0;
    this._boundWorldSession = null;
  }
}

export default ClientReplicator3D;
