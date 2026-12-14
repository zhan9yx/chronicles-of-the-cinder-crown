/**
 * @file src/physics/LocalAvoidance.js
 * WP-03-07 Floor-Isolated 2.0m Spatial-Hash Predictive Local Avoidance,
 * Doorway Queueing & Wall-Clamped Capsule Separation Engine.
 *
 * Frozen Contract Alignment (src/contracts/Spatial.d.ts, contractVersion = 1):
 * - Length unit: meter; angle unit: radian; right-handed +Y up, +Z forward; feet at local y = 0.
 * - Strict vertical & floor isolation: two entities interact ONLY when they share the same
 *   domainId AND satisfy vertical/floor compatibility (|y_A - y_B| <= 1.20m and compatible floorId),
 *   preventing bridge patrols from pushing under-bridge pedestrians or upper-floor actors from
 *   displacing ground-floor travelers.
 * - Zero-allocation steady-state hot path using reusable TypedArray SoA buffers and an open-addressed
 *   2.0m spatial hash grid (zero closures or temporary per-cell arrays during simulation ticks).
 * - Predictive lookahead steering (0.35s - 0.60s), right-hand chiral passing, narrow-doorway
 *   priority queueing, deterministic entityId-hash tie-breaking at zero distance (0 NaNs),
 *   and substepped wall/cliff-clamped position constraints (0 units pushed into walls).
 */

export const CONTRACT_VERSION = 1;
export const DEFAULT_AVOIDANCE_CELL_SIZE_M = 2.0;
export const DEFAULT_MAX_VERTICAL_SEPARATION_M = 1.20;
export const DEFAULT_LOOKAHEAD_MIN_SEC = 0.35;
export const DEFAULT_LOOKAHEAD_MAX_SEC = 0.60;

export const AVOIDANCE_PRIORITY = Object.freeze({
  COMPANION_PET: 0,
  NORMAL_NPC: 1,
  STORY_STATIONED: 2,
  PLAYER: 3,
  FIXED_ANCHOR: 4,
});

function clampNum(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

/**
 * Deterministic 32-bit FNV-1a + Murmur3 avalanche hash for stable entity IDs.
 */
export function hashAvoidanceEntityId(id) {
  const s = String(id ?? 'entity_0');
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}

/**
 * Computes an order-consistent deterministic unit separation normal { nx, nz } from a -> b
 * when two entities occupy the exact same (x, z) coordinate (dx === 0 && dz === 0).
 * Guaranteed finite and unit length (zero NaN).
 */
export function computeDeterministicTieBreakNormal(idOrHashA, idOrHashB) {
  const hA = typeof idOrHashA === 'number' ? (idOrHashA >>> 0) : hashAvoidanceEntityId(idOrHashA);
  const hB = typeof idOrHashB === 'number' ? (idOrHashB >>> 0) : hashAvoidanceEntityId(idOrHashB);
  const swapped = hA > hB;
  const lo = swapped ? hB : hA;
  const hi = swapped ? hA : hB;

  let mix = (Math.imul(lo ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(hi ^ 0x7f4a7c15, 0xc2b2ae35)) >>> 0;
  mix ^= mix >>> 15;
  mix = Math.imul(mix, 0x2c1b3c6d) >>> 0;
  mix ^= mix >>> 12;

  const angle = ((mix >>> 0) / 4294967296) * Math.PI * 2.0;
  const sign = swapped ? -1.0 : 1.0;
  return {
    nx: Math.cos(angle) * sign,
    nz: Math.sin(angle) * sign,
  };
}

/**
 * Checks whether two agents share the same spatial domain and compatible floor / vertical span.
 * Rejects interactions whenever:
 *   - domainId differs;
 *   - both y values are finite and |yA - yB| > maxVerticalDeltaM (default 1.20m, e.g. bridge over road);
 *   - floorId differs when y is not provided on both, or when strictFloorMatch is enabled and neither is on stairs.
 */
export function areAgentsVerticallyCompatible(
  agentA,
  agentB,
  maxVerticalDeltaM = DEFAULT_MAX_VERTICAL_SEPARATION_M,
  options = null
) {
  if (!agentA || !agentB) return false;
  const domA = Number.isInteger(agentA.domainId) ? agentA.domainId : 0;
  const domB = Number.isInteger(agentB.domainId) ? agentB.domainId : 0;
  if (domA !== domB) return false;

  const yARaw = agentA.y ?? agentA.worldPos?.y ?? agentA.position?.y;
  const yBRaw = agentB.y ?? agentB.worldPos?.y ?? agentB.position?.y;
  const hasYA = yARaw !== undefined && yARaw !== null && Number.isFinite(Number(yARaw));
  const hasYB = yBRaw !== undefined && yBRaw !== null && Number.isFinite(Number(yBRaw));

  if (hasYA && hasYB) {
    if (Math.abs(Number(yARaw) - Number(yBRaw)) > maxVerticalDeltaM) {
      return false;
    }
  }

  const fARaw = agentA.floorId ?? agentA.activeFloor ?? agentA.floorNumber;
  const fBRaw = agentB.floorId ?? agentB.activeFloor ?? agentB.floorNumber;
  const hasFA = fARaw !== undefined && fARaw !== null && Number.isFinite(Number(fARaw));
  const hasFB = fBRaw !== undefined && fBRaw !== null && Number.isFinite(Number(fBRaw));

  if (hasFA && hasFB) {
    const fA = Math.round(Number(fARaw));
    const fB = Math.round(Number(fBRaw));
    if (fA !== fB) {
      if (!hasYA || !hasYB) return false;
      if (options && options.strictFloorMatch === true && !agentA.onStairs && !agentB.onStairs) {
        return false;
      }
    }
  }

  return true;
}

/**
 * Reusable Zero-Allocation 2D Spatial Hash Grid (default 2.0m cell size)
 * backed by open-addressed Int32Arrays with O(touched_buckets) reset.
 */
export class SpatialHashGrid2D {
  constructor(cellSizeM = DEFAULT_AVOIDANCE_CELL_SIZE_M, initialAgentCapacity = 256, initialBucketPower = 12) {
    this.cellSizeM = Math.max(0.25, Number(cellSizeM) || DEFAULT_AVOIDANCE_CELL_SIZE_M);
    this.invCellSize = 1.0 / this.cellSizeM;

    const bucketCount = 1 << Math.max(8, Math.min(16, initialBucketPower));
    this._allocateBuckets(bucketCount);
    this._allocateAgents(Math.max(32, initialAgentCapacity));
  }

  _allocateBuckets(bucketCount) {
    this.bucketCount = bucketCount;
    this.bucketMask = bucketCount - 1;
    this._bucketHead = new Int32Array(bucketCount);
    this._bucketHead.fill(-1);
    this._bucketCellX = new Int32Array(bucketCount);
    this._bucketCellZ = new Int32Array(bucketCount);
    this._bucketUsed = new Uint8Array(bucketCount);
    this._dirtySlots = new Int32Array(bucketCount);
    this._dirtyCount = 0;
  }

  _allocateAgents(capacity) {
    this.agentCapacity = capacity;
    this._nextInBucket = new Int32Array(capacity);
    this._nextInBucket.fill(-1);
  }

  ensureCapacity(agentCount) {
    if (agentCount > this.agentCapacity) {
      let nextCap = this.agentCapacity;
      while (nextCap < agentCount) nextCap *= 2;
      this._allocateAgents(nextCap);
    }
    if (agentCount * 3 > this.bucketCount) {
      let nextBuckets = this.bucketCount;
      while (agentCount * 3 > nextBuckets && nextBuckets < 65536) nextBuckets *= 2;
      if (nextBuckets > this.bucketCount) {
        this._allocateBuckets(nextBuckets);
      }
    }
  }

  clear() {
    for (let i = 0; i < this._dirtyCount; i += 1) {
      const slot = this._dirtySlots[i];
      this._bucketUsed[slot] = 0;
      this._bucketHead[slot] = -1;
    }
    this._dirtyCount = 0;
  }

  _hashCell(cx, cz) {
    const h = (Math.imul(cx, 73856093) ^ Math.imul(cz, 19349663)) >>> 0;
    return h & this.bucketMask;
  }

  insert(agentIdx, wx, wz) {
    const cx = Math.floor(wx * this.invCellSize);
    const cz = Math.floor(wz * this.invCellSize);
    const mask = this.bucketMask;
    let slot = this._hashCell(cx, cz);

    for (let probe = 0; probe < this.bucketCount; probe += 1) {
      if (this._bucketUsed[slot] === 0) {
        this._bucketUsed[slot] = 1;
        this._bucketCellX[slot] = cx;
        this._bucketCellZ[slot] = cz;
        this._bucketHead[slot] = agentIdx;
        this._nextInBucket[agentIdx] = -1;
        this._dirtySlots[this._dirtyCount] = slot;
        this._dirtyCount += 1;
        return;
      }
      if (this._bucketCellX[slot] === cx && this._bucketCellZ[slot] === cz) {
        this._nextInBucket[agentIdx] = this._bucketHead[slot];
        this._bucketHead[slot] = agentIdx;
        return;
      }
      slot = (slot + 1) & mask;
    }
  }

  getCellHead(cx, cz) {
    const mask = this.bucketMask;
    let slot = this._hashCell(cx, cz);
    for (let probe = 0; probe < this.bucketCount; probe += 1) {
      if (this._bucketUsed[slot] === 0) return -1;
      if (this._bucketCellX[slot] === cx && this._bucketCellZ[slot] === cz) {
        return this._bucketHead[slot];
      }
      slot = (slot + 1) & mask;
    }
    return -1;
  }

  queryNeighborhood(wx, wz, cellRadius, outBuffer) {
    const cxCenter = Math.floor(wx * this.invCellSize);
    const czCenter = Math.floor(wz * this.invCellSize);
    let count = 0;
    const maxLen = outBuffer.length;

    for (let dz = -cellRadius; dz <= cellRadius; dz += 1) {
      const cz = czCenter + dz;
      for (let dx = -cellRadius; dx <= cellRadius; dx += 1) {
        let idx = this.getCellHead(cxCenter + dx, cz);
        while (idx !== -1) {
          if (count < maxLen) {
            outBuffer[count] = idx;
            count += 1;
          }
          idx = this._nextInBucket[idx];
        }
      }
    }
    return count;
  }
}

function _resolvePriorityTier(rawPriority, isFixed = false) {
  if (isFixed) return AVOIDANCE_PRIORITY.FIXED_ANCHOR;
  if (typeof rawPriority === 'number' && Number.isFinite(rawPriority)) {
    return clampNum(Math.round(rawPriority), 0, 4);
  }
  const s = String(rawPriority || '').toLowerCase();
  if (s === 'fixed' || s === 'anchor') return AVOIDANCE_PRIORITY.FIXED_ANCHOR;
  if (s === 'player' || s === 'hero') return AVOIDANCE_PRIORITY.PLAYER;
  if (s === 'story' || s === 'quest' || s === 'stationed') return AVOIDANCE_PRIORITY.STORY_STATIONED;
  if (s === 'pet' || s === 'companion') return AVOIDANCE_PRIORITY.COMPANION_PET;
  return AVOIDANCE_PRIORITY.NORMAL_NPC;
}

function _defaultInvMassForPriority(priorityTier, isFixed) {
  if (isFixed || priorityTier >= AVOIDANCE_PRIORITY.FIXED_ANCHOR) return 0.0;
  if (priorityTier === AVOIDANCE_PRIORITY.PLAYER) return 0.12;
  if (priorityTier === AVOIDANCE_PRIORITY.STORY_STATIONED) return 0.28;
  if (priorityTier === AVOIDANCE_PRIORITY.COMPANION_PET) return 1.35;
  return 1.0;
}

function _pointHitsWallCollider(wx, wz, wy, hasY, floorId, hasFloor, radius, wall) {
  if (!wall) return false;
  if (wall.isTrigger === true) return false;
  if (hasFloor && wall.floorId !== undefined && wall.floorId !== null) {
    if (Math.round(Number(wall.floorId)) !== floorId) {
      if (!hasY || wall.minY === undefined || wall.maxY === undefined) return false;
    }
  }
  if (hasY && Number.isFinite(wall.minY) && Number.isFinite(wall.maxY)) {
    if (wy + 1.7 < wall.minY || wy > wall.maxY) return false;
  }

  const kind = wall.kind || wall.shape || (wall.bounds?.center ? 'obb' : wall.bounds?.min ? 'aabb' : null);

  if (kind === 'circle' || kind === 'capsule' || (Number.isFinite(wall.x) && Number.isFinite(wall.z) && Number.isFinite(wall.radius))) {
    const cx = Number(wall.x ?? wall.baseCenter?.x ?? 0);
    const cz = Number(wall.z ?? wall.baseCenter?.z ?? 0);
    const wr = Number(wall.radius ?? wall.capsule?.radius ?? 0);
    const sumR = wr + radius;
    const dx = wx - cx;
    const dz = wz - cz;
    return dx * dx + dz * dz < sumR * sumR;
  }

  if (kind === 'obb' && wall.bounds?.center && wall.bounds?.halfExtents) {
    const cx = Number(wall.bounds.center.x);
    const cz = Number(wall.bounds.center.z);
    const hx = Number(wall.bounds.halfExtents.x) + radius;
    const hz = Number(wall.bounds.halfExtents.z) + radius;
    const q = wall.bounds.orientation;
    let yaw = Number(wall.yaw ?? 0);
    if (q && Number.isFinite(q.y) && Number.isFinite(q.w)) {
      yaw = 2.0 * Math.atan2(q.y, q.w);
    }
    const cosY = Math.cos(-yaw);
    const sinY = Math.sin(-yaw);
    const relX = wx - cx;
    const relZ = wz - cz;
    const lx = relX * cosY - relZ * sinY;
    const lz = relX * sinY + relZ * cosY;
    return Math.abs(lx) < hx && Math.abs(lz) < hz;
  }

  const minX = Number(wall.minX ?? wall.bounds?.min?.x);
  const maxX = Number(wall.maxX ?? wall.bounds?.max?.x);
  const minZ = Number(wall.minZ ?? wall.bounds?.min?.z);
  const maxZ = Number(wall.maxZ ?? wall.bounds?.max?.z);
  if (Number.isFinite(minX) && Number.isFinite(maxX) && Number.isFinite(minZ) && Number.isFinite(maxZ)) {
    const clampedX = clampNum(wx, minX, maxX);
    const clampedZ = clampNum(wz, minZ, maxZ);
    const dx = wx - clampedX;
    const dz = wz - clampedZ;
    if (dx === 0 && dz === 0) return true;
    return dx * dx + dz * dz < radius * radius;
  }

  return false;
}

/**
 * Floor-Isolated 2D Local Avoidance & Wall-Clamped Crowd Separation Solver.
 */
export class LocalAvoidanceSolver {
  constructor(options = {}) {
    this.cellSizeM = Math.max(0.5, Number(options.cellSizeM ?? DEFAULT_AVOIDANCE_CELL_SIZE_M));
    this.maxVerticalSeparationM = Math.max(
      0.25,
      Number(options.maxVerticalSeparationM ?? DEFAULT_MAX_VERTICAL_SEPARATION_M)
    );
    this.lookaheadMinSec = clampNum(Number(options.lookaheadMinSec ?? DEFAULT_LOOKAHEAD_MIN_SEC), 0.1, 1.5);
    this.lookaheadMaxSec = clampNum(
      Number(options.lookaheadMaxSec ?? DEFAULT_LOOKAHEAD_MAX_SEC),
      this.lookaheadMinSec,
      2.0
    );
    this.lookaheadSec = clampNum(
      Number(options.lookaheadSec ?? 0.48),
      this.lookaheadMinSec,
      this.lookaheadMaxSec
    );
    this.constraintIterations = clampNum(Math.round(Number(options.constraintIterations ?? 4)), 2, 6);
    this.softMarginM = Math.max(0.02, Number(options.softMarginM ?? 0.14));
    this.hardSkinM = Math.max(0.0, Number(options.hardSkinM ?? 0.008));
    this.strictFloorMatch = Boolean(options.strictFloorMatch);

    this.walls = Array.isArray(options.walls) ? [...options.walls] : [];
    this.doorways = Array.isArray(options.doorways) ? [...options.doorways] : [];
    this.worldBounds = options.worldBounds || null;
    this.canOccupy = typeof options.canOccupy === 'function' ? options.canOccupy : null;

    const initCap = Math.max(128, Number(options.initialCapacity ?? 256));
    this.grid = new SpatialHashGrid2D(this.cellSizeM, initCap, 12);
    this._allocateSoA(initCap);
    this._queryScratch = new Int32Array(initCap);
    this._scratchPt = { x: 0, z: 0, clamped: false };
    this._doorwayWinnerByPortal = new Int32Array(64);
    this._doorwayBestScoreByPortal = new Float64Array(64);

    this.telemetry = {
      stepsExecuted: 0,
      lastAgentCount: 0,
      pairsTested: 0,
      verticalFilteredPairs: 0,
      predictiveAvoidanceSteers: 0,
      hardOverlapsResolved: 0,
      zeroDistanceTieBreaks: 0,
      wallClampsApplied: 0,
      doorwayYieldsApplied: 0,
      maxResidualOverlapM: 0,
    };
  }

  _allocateSoA(cap) {
    this._capacity = cap;
    this._posX = new Float64Array(cap);
    this._posY = new Float64Array(cap);
    this._posZ = new Float64Array(cap);
    this._hasY = new Uint8Array(cap);
    this._velX = new Float64Array(cap);
    this._velZ = new Float64Array(cap);
    this._prefVx = new Float64Array(cap);
    this._prefVz = new Float64Array(cap);
    this._outVx = new Float64Array(cap);
    this._outVz = new Float64Array(cap);
    this._radius = new Float64Array(cap);
    this._softMargin = new Float64Array(cap);
    this._maxSpeed = new Float64Array(cap);
    this._invMass = new Float64Array(cap);
    this._domainId = new Int32Array(cap);
    this._floorId = new Int32Array(cap);
    this._hasFloor = new Uint8Array(cap);
    this._onStairs = new Uint8Array(cap);
    this._priority = new Int32Array(cap);
    this._fixed = new Uint8Array(cap);
    this._hash = new Uint32Array(cap);
    this._displaced = new Uint8Array(cap);
  }

  _ensureSoACapacity(count) {
    if (count > this._capacity) {
      let nextCap = this._capacity;
      while (nextCap < count) nextCap *= 2;
      this._allocateSoA(nextCap);
      this._queryScratch = new Int32Array(nextCap);
    }
    if (count > this._queryScratch.length) {
      this._queryScratch = new Int32Array(this._capacity);
    }
    this.grid.ensureCapacity(count);
  }

  setWalls(walls = []) {
    this.walls = Array.isArray(walls) ? walls : [];
  }

  setDoorways(doorways = []) {
    this.doorways = Array.isArray(doorways) ? doorways : [];
  }

  clearEnvironment() {
    this.walls = [];
    this.doorways = [];
    this.worldBounds = null;
  }

  resetTelemetry() {
    this.telemetry.stepsExecuted = 0;
    this.telemetry.lastAgentCount = 0;
    this.telemetry.pairsTested = 0;
    this.telemetry.verticalFilteredPairs = 0;
    this.telemetry.predictiveAvoidanceSteers = 0;
    this.telemetry.hardOverlapsResolved = 0;
    this.telemetry.zeroDistanceTieBreaks = 0;
    this.telemetry.wallClampsApplied = 0;
    this.telemetry.doorwayYieldsApplied = 0;
    this.telemetry.maxResidualOverlapM = 0;
  }

  getTelemetry() {
    return { ...this.telemetry };
  }

  _areIndicesVerticallyCompatible(i, j, strictFloor) {
    if (this._domainId[i] !== this._domainId[j]) return false;
    const hasYi = this._hasY[i] === 1;
    const hasYj = this._hasY[j] === 1;
    if (hasYi && hasYj) {
      if (Math.abs(this._posY[i] - this._posY[j]) > this.maxVerticalSeparationM) {
        return false;
      }
    }
    if (this._hasFloor[i] === 1 && this._hasFloor[j] === 1) {
      if (this._floorId[i] !== this._floorId[j]) {
        if (!hasYi || !hasYj) return false;
        if (strictFloor && this._onStairs[i] === 0 && this._onStairs[j] === 0) {
          return false;
        }
      }
    }
    return true;
  }

  _isWalkableForIndex(agentIdx, agentObj, wx, wz, env) {
    if (!Number.isFinite(wx) || !Number.isFinite(wz)) return false;
    const r = this._radius[agentIdx];
    const bounds = env?.worldBounds || this.worldBounds;
    if (bounds) {
      if (
        wx - r < bounds.minX ||
        wx + r > bounds.maxX ||
        wz - r < bounds.minZ ||
        wz + r > bounds.maxZ
      ) {
        return false;
      }
    }

    const walls = env?.walls || this.walls;
    if (walls && walls.length > 0) {
      const wy = this._posY[agentIdx];
      const hasY = this._hasY[agentIdx] === 1;
      const floorId = this._floorId[agentIdx];
      const hasFloor = this._hasFloor[agentIdx] === 1;

      // Check doorway pass-through cutouts first if walls declare portal gaps, or explicit wall list
      for (let w = 0; w < walls.length; w += 1) {
        if (_pointHitsWallCollider(wx, wz, wy, hasY, floorId, hasFloor, r, walls[w])) {
          return false;
        }
      }
    }

    const fn = env?.canOccupy || this.canOccupy;
    if (typeof fn === 'function') {
      return Boolean(fn(agentObj, wx, wz, r));
    }
    return true;
  }

  isPositionWalkable(agent, wx, wz, env = null) {
    if (!agent || !Number.isFinite(wx) || !Number.isFinite(wz)) return false;
    const r = Math.max(0.05, Number(agent.radius ?? agent.capsuleRadius ?? 0.48));
    const bounds = env?.worldBounds || this.worldBounds;
    if (bounds) {
      if (wx - r < bounds.minX || wx + r > bounds.maxX || wz - r < bounds.minZ || wz + r > bounds.maxZ) {
        return false;
      }
    }
    const yRaw = agent.y ?? agent.worldPos?.y ?? agent.position?.y;
    const hasY = yRaw !== undefined && yRaw !== null && Number.isFinite(Number(yRaw));
    const wy = hasY ? Number(yRaw) : 0;
    const fRaw = agent.floorId ?? agent.activeFloor ?? agent.floorNumber;
    const hasFloor = fRaw !== undefined && fRaw !== null && Number.isFinite(Number(fRaw));
    const floorId = hasFloor ? Math.round(Number(fRaw)) : 0;

    const walls = env?.walls || this.walls;
    if (walls && walls.length > 0) {
      for (let w = 0; w < walls.length; w += 1) {
        if (_pointHitsWallCollider(wx, wz, wy, hasY, floorId, hasFloor, r, walls[w])) {
          return false;
        }
      }
    }
    const fn = env?.canOccupy || this.canOccupy;
    if (typeof fn === 'function') {
      return Boolean(fn(agent, wx, wz, r));
    }
    return true;
  }

  /**
   * Moves (startX, startZ) toward (startX + dx, startZ + dz) with intermediate substep
   * anti-tunneling checks and axis-sliding wall clamping. Writes result into outPt.
   */
  _moveClampedWithSlide(agentIdx, agentObj, startX, startZ, dx, dz, env, outPt) {
    const dist = Math.hypot(dx, dz);
    if (dist <= 1e-8) {
      outPt.x = startX;
      outPt.z = startZ;
      outPt.clamped = false;
      return false;
    }

    const maxSubstep = Math.max(0.14, this._radius[agentIdx] * 0.45);
    const steps = dist > maxSubstep ? Math.ceil(dist / maxSubstep) : 1;
    const stepX = dx / steps;
    const stepZ = dz / steps;

    let curX = startX;
    let curZ = startZ;
    let clampedAny = false;
    let movedAny = false;

    for (let s = 0; s < steps; s += 1) {
      const candX = curX + stepX;
      const candZ = curZ + stepZ;
      if (this._isWalkableForIndex(agentIdx, agentObj, candX, candZ, env)) {
        curX = candX;
        curZ = candZ;
        movedAny = true;
        continue;
      }

      clampedAny = true;
      // Try X-only slide or Z-only slide along the wall face
      const xOk = Math.abs(stepX) > 1e-6 && this._isWalkableForIndex(agentIdx, agentObj, candX, curZ, env);
      const zOk = Math.abs(stepZ) > 1e-6 && this._isWalkableForIndex(agentIdx, agentObj, curX, candZ, env);
      if (xOk && (!zOk || Math.abs(stepX) >= Math.abs(stepZ))) {
        curX = candX;
        movedAny = true;
      } else if (zOk) {
        curZ = candZ;
        movedAny = true;
      } else {
        const halfX = curX + stepX * 0.45;
        const halfZ = curZ + stepZ * 0.45;
        if (this._isWalkableForIndex(agentIdx, agentObj, halfX, halfZ, env)) {
          curX = halfX;
          curZ = halfZ;
          movedAny = true;
        }
        break;
      }
    }

    if (clampedAny) {
      this.telemetry.wallClampsApplied += 1;
    }
    outPt.x = curX;
    outPt.z = curZ;
    outPt.clamped = clampedAny;
    return movedAny;
  }

  _ingestAgents(agents, dt, env) {
    const count = agents.length;
    this._ensureSoACapacity(count);
    const defaultSoft = Number(env?.softMarginM ?? this.softMarginM);

    for (let i = 0; i < count; i += 1) {
      const a = agents[i];
      const px = Number(a.x ?? a.worldPos?.x ?? a.position?.x ?? 0);
      const pz = Number(a.z ?? a.worldPos?.z ?? a.position?.z ?? 0);
      const yRaw = a.y ?? a.worldPos?.y ?? a.position?.y;
      const hasY = yRaw !== undefined && yRaw !== null && Number.isFinite(Number(yRaw));

      this._posX[i] = Number.isFinite(px) ? px : 0;
      this._posZ[i] = Number.isFinite(pz) ? pz : 0;
      this._posY[i] = hasY ? Number(yRaw) : 0;
      this._hasY[i] = hasY ? 1 : 0;

      const r = Math.max(0.08, Number(a.radius ?? a.capsuleRadius ?? 0.48));
      this._radius[i] = r;
      this._softMargin[i] = Math.max(0.0, Number(a.softMargin ?? defaultSoft));

      const isFixed = Boolean(a.fixed || a.isStatic || a.immovable);
      const prio = _resolvePriorityTier(a.priority, isFixed);
      this._fixed[i] = isFixed ? 1 : 0;
      this._priority[i] = prio;
      this._invMass[i] =
        a.invMass !== undefined && Number.isFinite(Number(a.invMass))
          ? Math.max(0, Number(a.invMass))
          : _defaultInvMassForPriority(prio, isFixed);
      if (this._invMass[i] <= 0) {
        this._fixed[i] = 1;
      }

      this._domainId[i] = Number.isInteger(a.domainId) ? a.domainId : 0;
      const fRaw = a.floorId ?? a.activeFloor ?? a.floorNumber;
      const hasFloor = fRaw !== undefined && fRaw !== null && Number.isFinite(Number(fRaw));
      this._hasFloor[i] = hasFloor ? 1 : 0;
      this._floorId[i] = hasFloor ? Math.round(Number(fRaw)) : 0;
      this._onStairs[i] = a.onStairs ? 1 : 0;

      const maxSpd = Math.max(0.0, Number(a.maxSpeed ?? a.speed ?? 2.4));
      this._maxSpeed[i] = maxSpd;

      let pvx = Number(a.prefVx ?? a.vx ?? 0);
      let pvz = Number(a.prefVz ?? a.vz ?? 0);
      if (
        a.prefVx === undefined &&
        a.goalX !== undefined &&
        a.goalZ !== undefined &&
        Number.isFinite(Number(a.goalX)) &&
        Number.isFinite(Number(a.goalZ))
      ) {
        const gdx = Number(a.goalX) - this._posX[i];
        const gdz = Number(a.goalZ) - this._posZ[i];
        const gd = Math.hypot(gdx, gdz);
        if (gd > 1e-4) {
          const desiredSpd = dt > 1e-5 ? Math.min(maxSpd, gd / dt) : maxSpd;
          pvx = (gdx / gd) * desiredSpd;
          pvz = (gdz / gd) * desiredSpd;
        } else {
          pvx = 0;
          pvz = 0;
        }
      }

      this._prefVx[i] = Number.isFinite(pvx) ? pvx : 0;
      this._prefVz[i] = Number.isFinite(pvz) ? pvz : 0;
      this._velX[i] = Number.isFinite(Number(a.vx)) ? Number(a.vx) : this._prefVx[i];
      this._velZ[i] = Number.isFinite(Number(a.vz)) ? Number(a.vz) : this._prefVz[i];
      this._outVx[i] = this._prefVx[i];
      this._outVz[i] = this._prefVz[i];

      this._hash[i] =
        typeof a.hashSeed === 'number'
          ? (a.hashSeed >>> 0)
          : hashAvoidanceEntityId(a.id ?? a.entityId ?? a.uid ?? `agent_${i}`);
      this._displaced[i] = 0;
    }
  }

  _applyDoorwayQueueing(count, portals) {
    if (!portals || portals.length === 0) return;
    const pCount = Math.min(portals.length, 64);
    if (pCount > this._doorwayWinnerByPortal.length) {
      this._doorwayWinnerByPortal = new Int32Array(pCount);
      this._doorwayBestScoreByPortal = new Float64Array(pCount);
    }

    for (let p = 0; p < pCount; p += 1) {
      this._doorwayWinnerByPortal[p] = -1;
      this._doorwayBestScoreByPortal[p] = -Infinity;
      const portal = portals[p];
      const px = Number(portal.x ?? portal.center?.x ?? 0);
      const pz = Number(portal.z ?? portal.center?.z ?? 0);
      const width = Number(portal.width ?? 1.6);
      if (width > 2.8) continue;
      const qRad = Math.max(1.6, Number(portal.queueRadiusM ?? 2.6));
      const qRadSq = qRad * qRad;

      for (let i = 0; i < count; i += 1) {
        if (this._fixed[i] === 1) continue;
        if (portal.domainId !== undefined && this._domainId[i] !== portal.domainId) continue;
        if (portal.floorId !== undefined && this._hasFloor[i] === 1 && this._floorId[i] !== portal.floorId) continue;

        const dx = px - this._posX[i];
        const dz = pz - this._posZ[i];
        const dSq = dx * dx + dz * dz;
        if (dSq > qRadSq) continue;

        const pvx = this._prefVx[i];
        const pvz = this._prefVz[i];
        if (pvx * dx + pvz * dz <= 0.02) continue;

        const dist = Math.sqrt(dSq);
        const score = this._priority[i] * 100.0 - dist + ((this._hash[i] & 1023) * 1e-6);
        if (score > this._doorwayBestScoreByPortal[p]) {
          this._doorwayBestScoreByPortal[p] = score;
          this._doorwayWinnerByPortal[p] = i;
        }
      }
    }

    for (let p = 0; p < pCount; p += 1) {
      const winner = this._doorwayWinnerByPortal[p];
      if (winner === -1) continue;
      const portal = portals[p];
      const px = Number(portal.x ?? portal.center?.x ?? 0);
      const pz = Number(portal.z ?? portal.center?.z ?? 0);
      const qRad = Math.max(1.6, Number(portal.queueRadiusM ?? 2.6));
      const qRadSq = qRad * qRad;
      const wVx = this._prefVx[winner];
      const wVz = this._prefVz[winner];

      for (let i = 0; i < count; i += 1) {
        if (i === winner || this._fixed[i] === 1) continue;
        if (portal.domainId !== undefined && this._domainId[i] !== portal.domainId) continue;
        if (portal.floorId !== undefined && this._hasFloor[i] === 1 && this._floorId[i] !== portal.floorId) continue;

        const dx = px - this._posX[i];
        const dz = pz - this._posZ[i];
        const dSq = dx * dx + dz * dz;
        if (dSq > qRadSq) continue;

        const pvx = this._prefVx[i];
        const pvz = this._prefVz[i];
        if (pvx * dx + pvz * dz <= 0.02) continue;

        const opposing = (pvx * wVx + pvz * wVz) < -0.05;
        const dist = Math.sqrt(dSq) || 0.001;
        const ux = dx / dist;
        const uz = dz / dist;
        // Right-hand side of approach direction
        const rightX = -uz;
        const rightZ = ux;

        if (opposing || dist < 1.55) {
          this._outVx[i] = rightX * Math.min(this._maxSpeed[i], 0.95) - ux * (dist < 1.15 ? 0.35 : 0.0);
          this._outVz[i] = rightZ * Math.min(this._maxSpeed[i], 0.95) - uz * (dist < 1.15 ? 0.35 : 0.0);
          this.telemetry.doorwayYieldsApplied += 1;
        }
      }
    }
  }

  _computePredictiveSteering(count, strictFloor) {
    this.grid.clear();
    let maxR = 0.5;
    for (let i = 0; i < count; i += 1) {
      this.grid.insert(i, this._posX[i], this._posZ[i]);
      if (this._radius[i] > maxR) maxR = this._radius[i];
    }

    const searchRadiusCells = Math.max(2, Math.ceil((maxR * 2 + 2.4) * this.grid.invCellSize));
    const scratch = this._queryScratch;

    for (let i = 0; i < count; i += 1) {
      if (this._fixed[i] === 1) {
        this._outVx[i] = 0;
        this._outVz[i] = 0;
        continue;
      }

      const xi = this._posX[i];
      const zi = this._posZ[i];
      let vx = this._outVx[i];
      let vz = this._outVz[i];
      const maxSpd = this._maxSpeed[i];
      if (maxSpd <= 1e-5) {
        this._outVx[i] = 0;
        this._outVz[i] = 0;
        continue;
      }

      const speedRatio = clampNum(Math.hypot(vx, vz) / Math.max(1.0, maxSpd), 0, 1);
      const horizon = this.lookaheadMinSec + (this.lookaheadMaxSec - this.lookaheadMinSec) * speedRatio;
      const ri = this._radius[i];
      const softI = this._softMargin[i];
      const invMassI = this._invMass[i];

      let steerX = 0;
      let steerZ = 0;
      let forwardThrottle = 1.0;
      const vMag = Math.hypot(vx, vz);
      const dirX = vMag > 1e-4 ? vx / vMag : 0;
      const dirZ = vMag > 1e-4 ? vz / vMag : 0;

      const nCount = this.grid.queryNeighborhood(xi, zi, searchRadiusCells, scratch);
      for (let n = 0; n < nCount; n += 1) {
        const j = scratch[n];
        if (j === i) continue;

        this.telemetry.pairsTested += 1;
        if (!this._areIndicesVerticallyCompatible(i, j, strictFloor)) {
          this.telemetry.verticalFilteredPairs += 1;
          continue;
        }

        const rx = this._posX[j] - xi;
        const rz = this._posZ[j] - zi;
        const curDistSq = rx * rx + rz * rz;
        const rHard = ri + this._radius[j];
        const rSoft = rHard + softI + this._softMargin[j];
        const maxLookDist = rSoft + (maxSpd + this._maxSpeed[j]) * horizon;
        if (curDistSq > maxLookDist * maxLookDist) continue;

        const curDist = Math.sqrt(curDistSq);
        const invMassJ = this._invMass[j];
        const wSum = invMassI + invMassJ;
        const yieldShare = wSum > 1e-6 ? invMassI / wSum : 0.5;

        // Forward crowd backpressure prevents rear ranks from ramming front ranks into walls/doorways
        if (vMag > 1e-4 && curDist > 1e-5 && curDist < rHard + 0.36) {
          const fwdCos = (rx / curDist) * dirX + (rz / curDist) * dirZ;
          if (fwdCos > 0.38) {
            const neighborMovingSameWay = (vx * this._prefVx[j] + vz * this._prefVz[j]) >= -0.05;
            const gap = Math.max(0, curDist - (rHard + 0.02));
            const allowedScale = clampNum(gap / 0.34, neighborMovingSameWay ? 0.0 : 0.12, 1.0);
            if (allowedScale < forwardThrottle) {
              forwardThrottle = allowedScale;
            }
          }
        }

        const rvx = vx - this._prefVx[j];
        const rvz = vz - this._prefVz[j];
        const rvSq = rvx * rvx + rvz * rvz;
        const tStar = rvSq > 1e-6 ? clampNum((rx * rvx + rz * rvz) / rvSq, 0.0, horizon) : 0.0;

        const px = rx - rvx * tStar;
        const pz = rz - rvz * tStar;
        const pDist = Math.hypot(px, pz);

        if (pDist < rSoft) {
          let nx;
          let nz;
          if (pDist > 1e-5) {
            // Away from j toward i
            nx = -px / pDist;
            nz = -pz / pDist;
          } else {
            this.telemetry.zeroDistanceTieBreaks += 1;
            const tb = computeDeterministicTieBreakNormal(this._hash[j], this._hash[i]);
            nx = tb.nx;
            nz = tb.nz;
          }

          // Right-hand passing tangent (symmetric chirality: flips sign for j vs i)
          const tx = -nz;
          const tz = nx;

          const penRatio = (rSoft - pDist) / Math.max(0.1, rSoft);
          const timeWeight = 1.0 - 0.55 * (tStar / Math.max(0.1, horizon));
          const strength = maxSpd * penRatio * timeWeight * (0.65 + 0.95 * yieldShare);

          steerX += (nx * 0.72 + tx * 0.68) * strength;
          steerZ += (nz * 0.72 + tz * 0.68) * strength;
        }
      }

      if (forwardThrottle < 1.0 && vMag > 1e-4) {
        vx *= forwardThrottle;
        vz *= forwardThrottle;
      }

      if (steerX !== 0 || steerZ !== 0) {
        this.telemetry.predictiveAvoidanceSteers += 1;
        vx += steerX;
        vz += steerZ;
      }

      const outMag = Math.hypot(vx, vz);
      if (outMag > maxSpd) {
        const s = maxSpd / outMag;
        vx *= s;
        vz *= s;
      }
      this._outVx[i] = vx;
      this._outVz[i] = vz;
    }
  }

  _runPositionConstraintPasses(agents, count, env, passes, strictFloor) {
    let maxR = 0.5;
    for (let i = 0; i < count; i += 1) {
      if (this._radius[i] > maxR) maxR = this._radius[i];
    }
    const cellRadius = Math.max(1, Math.ceil((maxR * 2 + 0.15) * this.grid.invCellSize));
    const scratch = this._queryScratch;
    const ptA = this._scratchPt;
    const maxCorrPerPass = 0.42;

    for (let pass = 0; pass < passes; pass += 1) {
      this.grid.clear();
      for (let i = 0; i < count; i += 1) {
        this.grid.insert(i, this._posX[i], this._posZ[i]);
      }

      for (let i = 0; i < count; i += 1) {
        const nCount = this.grid.queryNeighborhood(this._posX[i], this._posZ[i], cellRadius, scratch);
        for (let n = 0; n < nCount; n += 1) {
          const j = scratch[n];
          if (j <= i) continue;

          const invA = this._invMass[i];
          const invB = this._invMass[j];
          const wSum = invA + invB;
          if (wSum <= 1e-8) continue;

          if (!this._areIndicesVerticallyCompatible(i, j, strictFloor)) {
            continue;
          }

          const minSep = this._radius[i] + this._radius[j] + this.hardSkinM;
          const dx = this._posX[j] - this._posX[i];
          const dz = this._posZ[j] - this._posZ[i];
          const dSq = dx * dx + dz * dz;
          if (dSq >= minSep * minSep) continue;

          const dist = Math.sqrt(dSq);
          let nx;
          let nz;
          if (dist > 1e-6) {
            nx = dx / dist;
            nz = dz / dist;
          } else {
            this.telemetry.zeroDistanceTieBreaks += 1;
            const tb = computeDeterministicTieBreakNormal(this._hash[i], this._hash[j]);
            nx = tb.nx;
            nz = tb.nz;
          }

          const overlap = Math.min(minSep - dist, maxCorrPerPass * 2.0);
          const shareA = invA / wSum;
          const shareB = invB / wSum;

          const oldAx = this._posX[i];
          const oldAz = this._posZ[i];
          const oldBx = this._posX[j];
          const oldBz = this._posZ[j];

          let remForB = overlap * shareB;
          let remForA = overlap * shareA;

          if (invA > 0 && remForA > 1e-6) {
            const pushA = Math.min(remForA, maxCorrPerPass);
            this._moveClampedWithSlide(i, agents[i], oldAx, oldAz, -nx * pushA, -nz * pushA, env, ptA);
            const actualMovedA = Math.hypot(ptA.x - oldAx, ptA.z - oldAz);
            this._posX[i] = ptA.x;
            this._posZ[i] = ptA.z;
            if (actualMovedA > 1e-6) this._displaced[i] = 1;
            if (ptA.clamped && invB > 0) {
              // Reflect blocked wall push onto outer neighbor B so A is never crushed into the wall
              remForB += Math.max(0, pushA - actualMovedA);
            } else if (ptA.clamped && invB === 0 && actualMovedA < pushA * 0.5) {
              // Fixed anchor B (e.g. player) pressing A perpendicularly against a wall: slide A along wall tangent
              const sign = ((this._hash[i] ^ this._hash[j]) & 1) === 0 ? 1.0 : -1.0;
              const tx = -nz * sign;
              const tz = nx * sign;
              const esc = Math.min(0.28, pushA - actualMovedA + 0.08);
              if (this._isWalkableForIndex(i, agents[i], this._posX[i] + tx * esc, this._posZ[i] + tz * esc, env)) {
                this._posX[i] += tx * esc;
                this._posZ[i] += tz * esc;
                this._displaced[i] = 1;
              } else if (
                this._isWalkableForIndex(i, agents[i], this._posX[i] - tx * esc, this._posZ[i] - tz * esc, env)
              ) {
                this._posX[i] -= tx * esc;
                this._posZ[i] -= tz * esc;
                this._displaced[i] = 1;
              }
            }
          }

          if (invB > 0 && remForB > 1e-6) {
            const pushB = Math.min(remForB, maxCorrPerPass);
            this._moveClampedWithSlide(j, agents[j], oldBx, oldBz, nx * pushB, nz * pushB, env, ptA);
            const actualMovedB = Math.hypot(ptA.x - oldBx, ptA.z - oldBz);
            this._posX[j] = ptA.x;
            this._posZ[j] = ptA.z;
            if (actualMovedB > 1e-6) this._displaced[j] = 1;
            if (ptA.clamped && invA === 0 && actualMovedB < pushB * 0.5) {
              // Fixed anchor A pressing B perpendicularly against a wall: slide B along wall tangent
              const sign = ((this._hash[i] ^ this._hash[j]) & 1) === 0 ? 1.0 : -1.0;
              const tx = -nz * sign;
              const tz = nx * sign;
              const esc = Math.min(0.28, pushB - actualMovedB + 0.08);
              if (this._isWalkableForIndex(j, agents[j], this._posX[j] + tx * esc, this._posZ[j] + tz * esc, env)) {
                this._posX[j] += tx * esc;
                this._posZ[j] += tz * esc;
                this._displaced[j] = 1;
              } else if (
                this._isWalkableForIndex(j, agents[j], this._posX[j] - tx * esc, this._posZ[j] - tz * esc, env)
              ) {
                this._posX[j] -= tx * esc;
                this._posZ[j] -= tz * esc;
                this._displaced[j] = 1;
              }
            } else if (ptA.clamped && invA > 0 && actualMovedB < pushB * 0.5) {
              const extraA = Math.min(maxCorrPerPass, pushB - actualMovedB);
              if (extraA > 1e-4) {
                this._moveClampedWithSlide(
                  i,
                  agents[i],
                  this._posX[i],
                  this._posZ[i],
                  -nx * extraA,
                  -nz * extraA,
                  env,
                  ptA
                );
                if (Math.hypot(ptA.x - this._posX[i], ptA.z - this._posZ[i]) > 1e-6) {
                  this._posX[i] = ptA.x;
                  this._posZ[i] = ptA.z;
                  this._displaced[i] = 1;
                } else {
                  // Both pinched laterally against curbs/walls: slide along open corridor tangent
                  const tx = -nz;
                  const tz = nx;
                  const esc = Math.min(0.24, overlap);
                  if (this._isWalkableForIndex(j, agents[j], this._posX[j] + tx * esc, this._posZ[j] + tz * esc, env)) {
                    this._posX[j] += tx * esc;
                    this._posZ[j] += tz * esc;
                    this._displaced[j] = 1;
                  } else if (
                    this._isWalkableForIndex(j, agents[j], this._posX[j] - tx * esc, this._posZ[j] - tz * esc, env)
                  ) {
                    this._posX[j] -= tx * esc;
                    this._posZ[j] -= tz * esc;
                    this._displaced[j] = 1;
                  }
                }
              }
            }
          }

          this.telemetry.hardOverlapsResolved += 1;
        }
      }
    }
  }

  _writeBackAgents(agents, count, dt, writeVelocities) {
    for (let i = 0; i < count; i += 1) {
      if (this._fixed[i] === 1) continue;
      const a = agents[i];
      const nx = Number.isFinite(this._posX[i]) ? this._posX[i] : 0;
      const nz = Number.isFinite(this._posZ[i]) ? this._posZ[i] : 0;
      const prevX = Number(a.x ?? a.worldPos?.x ?? a.position?.x ?? nx);
      const prevZ = Number(a.z ?? a.worldPos?.z ?? a.position?.z ?? nz);

      if (typeof a.x === 'number') a.x = nx;
      if (typeof a.z === 'number') a.z = nz;
      if (a.worldPos && typeof a.worldPos === 'object') {
        a.worldPos.x = nx;
        a.worldPos.z = nz;
      }
      if (a.position && typeof a.position === 'object') {
        a.position.x = nx;
        a.position.z = nz;
      }
      if (writeVelocities && dt > 1e-6) {
        const rvx = (nx - prevX) / dt;
        const rvz = (nz - prevZ) / dt;
        if ('vx' in a) a.vx = Number.isFinite(rvx) ? rvx : 0;
        if ('vz' in a) a.vz = Number.isFinite(rvz) ? rvz : 0;
      }
    }
  }

  /**
   * Full Avoidance + Locomotion Integration + Wall-Clamped Hard-Capsule Separation Step.
   */
  step(agents, dtSec = 1 / 60, env = null) {
    if (!Array.isArray(agents) || agents.length === 0) return agents;
    const rawDt = Number(dtSec);
    const dt = Number.isFinite(rawDt) ? clampNum(rawDt, 0.0, 0.25) : 1 / 60;
    const count = agents.length;
    const strictFloor = Boolean(env?.strictFloorMatch ?? this.strictFloorMatch);
    const passes = clampNum(
      Math.round(Number(env?.constraintIterations ?? this.constraintIterations)),
      2,
      6
    );

    this.telemetry.stepsExecuted += 1;
    this.telemetry.lastAgentCount = count;

    this._ingestAgents(agents, dt, env);

    const portals = env?.doorways || this.doorways;
    if (portals && portals.length > 0) {
      this._applyDoorwayQueueing(count, portals);
    }

    this._computePredictiveSteering(count, strictFloor);

    // Integrate steered velocity with wall-sliding clamping
    if (dt > 0) {
      const pt = this._scratchPt;
      for (let i = 0; i < count; i += 1) {
        if (this._fixed[i] === 1) continue;
        const dx = this._outVx[i] * dt;
        const dz = this._outVz[i] * dt;
        if (Math.abs(dx) > 1e-7 || Math.abs(dz) > 1e-7) {
          this._moveClampedWithSlide(i, agents[i], this._posX[i], this._posZ[i], dx, dz, env, pt);
          this._posX[i] = pt.x;
          this._posZ[i] = pt.z;
        }
      }
    }

    // Iterative floor-isolated & wall-clamped hard-capsule PBD separation
    if (count > 1) {
      this._runPositionConstraintPasses(agents, count, env, passes, strictFloor);
    }

    this._writeBackAgents(agents, count, dt, true);
    return agents;
  }

  /**
   * Resolves floor-isolated & wall-clamped hard-capsule overlaps on already-moved agents
   * without re-integrating preferred velocity, optionally recording displaced agents into displacedSet.
   */
  resolveSeparationOnly(agents, env = null, displacedSet = null) {
    if (!Array.isArray(agents) || agents.length <= 1) return agents;
    const count = agents.length;
    const strictFloor = Boolean(env?.strictFloorMatch ?? this.strictFloorMatch);
    const passes = clampNum(
      Math.round(Number(env?.constraintIterations ?? this.constraintIterations)),
      2,
      6
    );

    this.telemetry.stepsExecuted += 1;
    this.telemetry.lastAgentCount = count;

    this._ingestAgents(agents, 0, env);
    this._runPositionConstraintPasses(agents, count, env, passes, strictFloor);

    for (let i = 0; i < count; i += 1) {
      if (this._fixed[i] === 1 || this._displaced[i] === 0) continue;
      const a = agents[i];
      const nx = Number.isFinite(this._posX[i]) ? this._posX[i] : 0;
      const nz = Number.isFinite(this._posZ[i]) ? this._posZ[i] : 0;
      if (typeof a.x === 'number') a.x = nx;
      if (typeof a.z === 'number') a.z = nz;
      if (a.worldPos && typeof a.worldPos === 'object') {
        a.worldPos.x = nx;
        a.worldPos.z = nz;
      }
      if (a.position && typeof a.position === 'object') {
        a.position.x = nx;
        a.position.z = nz;
      }
      if (displacedSet && typeof displacedSet.add === 'function') {
        displacedSet.add(a);
      }
    }

    return agents;
  }

  /**
   * Audits maximum pairwise hard-capsule overlap among all vertically-compatible non-fixed pairs.
   */
  measureMaxPairwiseOverlap(agents, options = null) {
    if (!Array.isArray(agents) || agents.length <= 1) return 0;
    const maxV = Number(options?.maxVerticalSeparationM ?? this.maxVerticalSeparationM);
    let maxOverlap = 0;
    for (let i = 0; i < agents.length; i += 1) {
      const a = agents[i];
      const ax = Number(a.x ?? a.worldPos?.x ?? a.position?.x ?? 0);
      const az = Number(a.z ?? a.worldPos?.z ?? a.position?.z ?? 0);
      const ar = Number(a.radius ?? a.capsuleRadius ?? 0.48);
      for (let j = i + 1; j < agents.length; j += 1) {
        const b = agents[j];
        if (a.fixed && b.fixed) continue;
        if (!areAgentsVerticallyCompatible(a, b, maxV, options)) continue;
        const bx = Number(b.x ?? b.worldPos?.x ?? b.position?.x ?? 0);
        const bz = Number(b.z ?? b.worldPos?.z ?? b.position?.z ?? 0);
        const br = Number(b.radius ?? b.capsuleRadius ?? 0.48);
        const dist = Math.hypot(bx - ax, bz - az);
        const overlap = ar + br - dist;
        if (overlap > maxOverlap) {
          maxOverlap = overlap;
        }
      }
    }
    this.telemetry.maxResidualOverlapM = maxOverlap;
    return maxOverlap;
  }
}

export default LocalAvoidanceSolver;
