/**
 * @file src/physics/SurfaceRegistry.js
 * Multi-layer micro-voxel & barycentric triangle Support Surface Registry (WP-03-01).
 *
 * Aligns 100% with src/contracts/Spatial.d.ts (contractVersion = 1):
 * - Length unit: meter; right-handed +Y up, +Z forward; feet origin at local y = 0.
 * - Stores multiple vertical SurfaceSpans per 0.25m (lx, lz) column using compact CSR
 *   TypedArrays so bridges, viaducts, stairs, indoor upper floors, water surfaces, and
 *   underlying riverbeds/terrain coexist without overwriting lower layers.
 * - Supports exact 2D XZ barycentric interpolation on wedge/chamfered slope triangles
 *   so physical supportY matches rendered BufferGeometry triangles within <= 0.01m.
 * - Enforces refY step/snap continuity and vertical headroom clearance (default 1.75m),
 *   preventing under-bridge actors from snapping onto bridge decks or standing in low caves.
 */

export const CONTRACT_VERSION = 1;
export const SURFACE_CELL_SIZE_M = 0.25;
export const INV_SURFACE_CELL_SIZE_M = 4.0; // Exact IEEE-754 power-of-two reciprocal
export const SURFACE_CHUNK_GRID_RES = 64;
export const SURFACE_CHUNK_CELL_COUNT = 4096;
export const SURFACE_CHUNK_SPAN_M = 16.0;
export const UNBOUNDED_HEADROOM_M = 255.0;

// Maximum natural walkable slope angle 42 degrees -> minGroundNormalY = cos(42 deg) ~= 0.7431448
export const DEFAULT_MAX_SLOPE_RAD = (42.0 * Math.PI) / 180.0;
export const DEFAULT_MIN_GROUND_NORMAL_Y = Math.cos(DEFAULT_MAX_SLOPE_RAD);

/**
 * Canonical SpatialDomainId enum values matching src/contracts/Spatial.d.ts.
 */
export const SpatialDomainId = Object.freeze({
  OVERWORLD: 0,
  SUBTERRANEAN: 1,
  FLOATING_ISLAND: 2,
  VESSEL_DECK: 3,
  INTERIOR_INSTANCE: 4,
});

const DOMAIN_NAME_TO_ID = Object.freeze({
  overworld: SpatialDomainId.OVERWORLD,
  surface: SpatialDomainId.OVERWORLD,
  subterranean: SpatialDomainId.SUBTERRANEAN,
  dungeon: SpatialDomainId.SUBTERRANEAN,
  underdark: SpatialDomainId.SUBTERRANEAN,
  floating_island: SpatialDomainId.FLOATING_ISLAND,
  floating: SpatialDomainId.FLOATING_ISLAND,
  vessel_deck: SpatialDomainId.VESSEL_DECK,
  maritime: SpatialDomainId.VESSEL_DECK,
  ship: SpatialDomainId.VESSEL_DECK,
  interior_instance: SpatialDomainId.INTERIOR_INSTANCE,
  interior: SpatialDomainId.INTERIOR_INSTANCE,
});

/**
 * Canonical SurfaceFlags bitmask matching src/contracts/Spatial.d.ts.
 */
export const SurfaceFlags = Object.freeze({
  NONE: 0,
  WALKABLE: 1,
  WATER: 2,
  BRIDGE: 4,
  STAIRS: 8,
  INDOOR: 16,
  MOVING: 32,
  LAVA: 64,
  DIFFICULT_TERRAIN: 128,
});

/**
 * Semantic SurfaceKind classification tags for multi-layer world spans.
 */
export const SurfaceKind = Object.freeze({
  TERRAIN: 'terrain',
  STAIR: 'stair',
  SLOPE: 'slope',
  BRIDGE_DECK: 'bridge_deck',
  WATER_SURFACE: 'water_surface',
  BOARDWALK: 'boardwalk',
  PLAZA: 'plaza',
  INDOOR_FLOOR: 'indoor_floor',
  LAVA_SURFACE: 'lava_surface',
  SUBMERGED_BED: 'submerged_bed',
});

export const SURFACE_KIND_BY_CODE = Object.freeze([
  SurfaceKind.TERRAIN,       // 0
  SurfaceKind.STAIR,         // 1
  SurfaceKind.SLOPE,         // 2
  SurfaceKind.BRIDGE_DECK,   // 3
  SurfaceKind.WATER_SURFACE, // 4
  SurfaceKind.BOARDWALK,     // 5
  SurfaceKind.PLAZA,         // 6
  SurfaceKind.INDOOR_FLOOR,  // 7
  SurfaceKind.LAVA_SURFACE,  // 8
  SurfaceKind.SUBMERGED_BED, // 9
]);

export const SURFACE_CODE_BY_KIND = Object.freeze({
  [SurfaceKind.TERRAIN]: 0,
  [SurfaceKind.STAIR]: 1,
  [SurfaceKind.SLOPE]: 2,
  [SurfaceKind.BRIDGE_DECK]: 3,
  [SurfaceKind.WATER_SURFACE]: 4,
  [SurfaceKind.BOARDWALK]: 5,
  [SurfaceKind.PLAZA]: 6,
  [SurfaceKind.INDOOR_FLOOR]: 7,
  [SurfaceKind.LAVA_SURFACE]: 8,
  [SurfaceKind.SUBMERGED_BED]: 9,
});

function clampInt(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

/**
 * Normalizes a numeric or string domain identifier to canonical SpatialDomainId (0..4).
 */
export function normalizeDomainId(domainInput) {
  if (typeof domainInput === 'number' && Number.isInteger(domainInput) && domainInput >= 0) {
    return domainInput;
  }
  if (typeof domainInput === 'string') {
    const key = domainInput.trim().toLowerCase();
    if (key in DOMAIN_NAME_TO_ID) {
      return DOMAIN_NAME_TO_ID[key];
    }
  }
  return SpatialDomainId.OVERWORLD;
}

export function formatSurfaceChunkKey(cx, cz) {
  return `${cx | 0},${cz | 0}`;
}

export function parseSurfaceChunkKey(chunkKey) {
  if (typeof chunkKey !== 'string') return null;
  const idx = chunkKey.indexOf(',');
  if (idx <= 0 || idx >= chunkKey.length - 1) return null;
  const cx = Number(chunkKey.slice(0, idx));
  const cz = Number(chunkKey.slice(idx + 1));
  if (!Number.isInteger(cx) || !Number.isInteger(cz)) return null;
  return { cx, cz };
}

/**
 * Evaluates exact 2D XZ barycentric interpolation and upward unit 3D face normal
 * for world point (px, pz) against triangle A(ax, ay, az), B(bx, by, bz), C(cx, cy, cz).
 * Returns null if triangle is vertical in XZ or (px, pz) lies outside the triangle.
 */
export function evaluateTriangleBarycentricXZ(
  px,
  pz,
  ax,
  ay,
  az,
  bx,
  by,
  bz,
  cx,
  cy,
  cz,
  edgeEpsilon = 1e-5
) {
  const det = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
  if (Math.abs(det) <= 1e-9) {
    return null;
  }
  const invDet = 1.0 / det;
  const u = ((bz - cz) * (px - cx) + (cx - bx) * (pz - cz)) * invDet;
  if (u < -edgeEpsilon || u > 1.0 + edgeEpsilon) return null;

  const v = ((cz - az) * (px - cx) + (ax - cx) * (pz - cz)) * invDet;
  if (v < -edgeEpsilon || v > 1.0 + edgeEpsilon) return null;

  const w = 1.0 - u - v;
  if (w < -edgeEpsilon || w > 1.0 + edgeEpsilon) return null;

  const surfaceY = u * ay + v * by + w * cy;

  const abx = bx - ax;
  const aby = by - ay;
  const abz = bz - az;
  const acx = cx - ax;
  const acy = cy - ay;
  const acz = cz - az;

  let nx = aby * acz - abz * acy;
  let ny = abz * acx - abx * acz;
  let nz = abx * acy - aby * acx;
  const len = Math.hypot(nx, ny, nz);
  if (len <= 1e-9) {
    return null;
  }
  const sign = ny < 0 ? -1.0 / len : 1.0 / len;
  nx *= sign;
  ny *= sign;
  nz *= sign;

  return {
    surfaceY,
    normal: {
      x: nx === 0 ? 0 : nx,
      y: ny === 0 ? 0 : ny,
      z: nz === 0 ? 0 : nz,
    },
    u,
    v,
    w,
  };
}

/**
 * Extracts sloped/walkable upward triangles from raw position/index arrays
 * (e.g. from a THREE.BufferGeometry or Worker layer) into a flat Float32Array(9 * triCount)
 * in world coordinates `[ax, ay, az, bx, by, bz, cx, cy, cz, ...]`.
 */
export function extractWalkableTrianglesFromBuffers(positions, indices = null, options = {}) {
  if (!(positions instanceof Float32Array) || positions.length < 9) {
    return new Float32Array(0);
  }
  const offX = Number(options.offsetX) || 0;
  const offY = Number(options.offsetY) || 0;
  const offZ = Number(options.offsetZ) || 0;
  const minNormalY = Number.isFinite(options.minNormalY) ? options.minNormalY : 0.35;
  const onlySloped = Boolean(options.onlySloped);
  const out = [];

  const triCount = indices ? Math.floor(indices.length / 3) : Math.floor(positions.length / 9);
  for (let t = 0; t < triCount; t++) {
    const i0 = indices ? indices[t * 3] * 3 : t * 9;
    const i1 = indices ? indices[t * 3 + 1] * 3 : t * 9 + 3;
    const i2 = indices ? indices[t * 3 + 2] * 3 : t * 9 + 6;

    const ax = positions[i0] + offX;
    const ay = positions[i0 + 1] + offY;
    const az = positions[i0 + 2] + offZ;
    const bx = positions[i1] + offX;
    const by = positions[i1 + 1] + offY;
    const bz = positions[i1 + 2] + offZ;
    const cx = positions[i2] + offX;
    const cy = positions[i2 + 1] + offY;
    const cz = positions[i2 + 2] + offZ;

    const abx = bx - ax;
    const aby = by - ay;
    const abz = bz - az;
    const acx = cx - ax;
    const acy = cy - ay;
    const acz = cz - az;

    let nx = aby * acz - abz * acy;
    let ny = abz * acx - abx * acz;
    let nz = abx * acy - aby * acx;
    const len = Math.hypot(nx, ny, nz);
    if (len <= 1e-8) continue;
    const absNy = Math.abs(ny) / len;
    if (absNy < minNormalY) continue;
    if (onlySloped && absNy >= 0.9999) continue;

    if (ny < 0) {
      out.push(ax, ay, az, cx, cy, cz, bx, by, bz);
    } else {
      out.push(ax, ay, az, bx, by, bz, cx, cy, cz);
    }
  }

  return new Float32Array(out);
}

function defaultFlagsForKind(kind) {
  switch (kind) {
    case SurfaceKind.BRIDGE_DECK:
    case SurfaceKind.BOARDWALK:
      return SurfaceFlags.WALKABLE | SurfaceFlags.BRIDGE;
    case SurfaceKind.STAIR:
      return SurfaceFlags.WALKABLE | SurfaceFlags.STAIRS;
    case SurfaceKind.INDOOR_FLOOR:
      return SurfaceFlags.WALKABLE | SurfaceFlags.INDOOR;
    case SurfaceKind.WATER_SURFACE:
      return SurfaceFlags.WATER;
    case SurfaceKind.LAVA_SURFACE:
      return SurfaceFlags.LAVA | SurfaceFlags.DIFFICULT_TERRAIN;
    case SurfaceKind.SUBMERGED_BED:
      return SurfaceFlags.DIFFICULT_TERRAIN;
    default:
      return SurfaceFlags.WALKABLE;
  }
}

export class SurfaceRegistry {
  /**
   * @param {object} [options]
   * @param {number} [options.minGroundNormalY]
   */
  constructor(options = {}) {
    this.contractVersion = CONTRACT_VERSION;
    this.minGroundNormalY = Number.isFinite(options.minGroundNormalY)
      ? options.minGroundNormalY
      : DEFAULT_MIN_GROUND_NORMAL_Y;

    this._revision = 1;
    this._nextSpanId = 1;
    // domainId (number) -> Map<chunkKey, ChunkSurfaceRecord>
    this._domains = new Map();
    this._totalSpans = 0;
    this._totalSlopeTriangles = 0;
  }

  get revision() {
    return this._revision;
  }

  _getDomainMap(domainId, createIfMissing = false) {
    let map = this._domains.get(domainId);
    if (!map && createIfMissing) {
      map = new Map();
      this._domains.set(domainId, map);
    }
    return map || null;
  }

  hasChunk(chunkKey, domainId = SpatialDomainId.OVERWORLD) {
    const domId = normalizeDomainId(domainId);
    const map = this._domains.get(domId);
    return Boolean(map && map.has(chunkKey));
  }

  hasChunkAt(x, z, domainId = SpatialDomainId.OVERWORLD) {
    if (!Number.isFinite(x) || !Number.isFinite(z)) return false;
    const cx = Math.floor(x / SURFACE_CHUNK_SPAN_M);
    const cz = Math.floor(z / SURFACE_CHUNK_SPAN_M);
    return this.hasChunk(formatSurfaceChunkKey(cx, cz), domainId);
  }

  /**
   * Registers multi-layer SurfaceSpans (and optional slope/water triangles) for a 16m x 16m chunk.
   * Accepts either:
   *   1. Compact CSR TypedArray pack `{ offsets, bottomY, topY, headroomM, flags, floorIds, kindCodes, normals }`
   *   2. Array of SurfaceSpan descriptors `Array<object>`
   */
  registerChunkSurfaces(chunkKey, spansInput, metadata = {}) {
    const parsed = parseSurfaceChunkKey(chunkKey);
    const cx = Number.isInteger(metadata?.cx) ? metadata.cx : parsed ? parsed.cx : 0;
    const cz = Number.isInteger(metadata?.cz) ? metadata.cz : parsed ? parsed.cz : 0;
    const normKey = parsed ? chunkKey : formatSurfaceChunkKey(cx, cz);
    const domainId = normalizeDomainId(metadata?.domainId ?? SpatialDomainId.OVERWORLD);
    const defaultOwnerId = Number.isInteger(metadata?.ownerId) ? metadata.ownerId : 0;

    // Remove previous registration for this chunk if replacing
    this._removeChunkInternal(normKey, domainId, false);
    this._revision += 1;
    const revision = this._revision;

    let csrRecord;
    if (
      spansInput &&
      typeof spansInput === 'object' &&
      !Array.isArray(spansInput) &&
      spansInput.offsets instanceof Uint32Array &&
      spansInput.offsets.length === SURFACE_CHUNK_CELL_COUNT + 1
    ) {
      csrRecord = this._buildRecordFromCompactPack(
        normKey,
        cx,
        cz,
        domainId,
        defaultOwnerId,
        revision,
        spansInput,
        metadata
      );
    } else if (Array.isArray(spansInput)) {
      csrRecord = this._buildRecordFromSpanArray(
        normKey,
        cx,
        cz,
        domainId,
        defaultOwnerId,
        revision,
        spansInput,
        metadata
      );
    } else {
      throw new TypeError('[SurfaceRegistry] registerChunkSurfaces expected compact CSR pack or Array of SurfaceSpans');
    }

    const domMap = this._getDomainMap(domainId, true);
    domMap.set(normKey, csrRecord);
    this._totalSpans += csrRecord.spanCount;
    this._totalSlopeTriangles += csrRecord.triangleCount;

    return {
      chunkKey: normKey,
      domainId,
      revision,
      spanCount: csrRecord.spanCount,
      triangleCount: csrRecord.triangleCount,
    };
  }

  _buildRecordFromCompactPack(chunkKey, cx, cz, domainId, defaultOwnerId, revision, pack, metadata) {
    const spanCount = pack.topY.length;
    const baseSpanId = this._nextSpanId;
    this._nextSpanId += Math.max(1, spanCount);

    let headroomM = pack.headroomM;
    if (!(headroomM instanceof Float32Array) || headroomM.length !== spanCount) {
      headroomM = new Float32Array(spanCount);
      for (let cell = 0; cell < SURFACE_CHUNK_CELL_COUNT; cell++) {
        const s0 = pack.offsets[cell];
        const s1 = pack.offsets[cell + 1];
        for (let idx = s0; idx < s1; idx++) {
          let nextSolidBottom = Infinity;
          const myFlags = pack.flags ? pack.flags[idx] : SurfaceFlags.WALKABLE;
          for (let upper = idx + 1; upper < s1; upper++) {
            const uFlags = pack.flags ? pack.flags[upper] : SurfaceFlags.WALKABLE;
            // Water surface does not act as a solid stone ceiling over a riverbed
            if ((uFlags & SurfaceFlags.WATER) !== 0 && (uFlags & SurfaceFlags.WALKABLE) === 0) {
              continue;
            }
            if ((myFlags & SurfaceFlags.WATER) !== 0 && pack.bottomY[upper] <= pack.topY[idx]) {
              continue;
            }
            nextSolidBottom = pack.bottomY[upper];
            break;
          }
          headroomM[idx] = Number.isFinite(nextSolidBottom)
            ? Math.max(0, nextSolidBottom - pack.topY[idx])
            : UNBOUNDED_HEADROOM_M;
        }
      }
    }

    const triBins = this._binSlopeTriangles(
      cx,
      cz,
      metadata?.slopeTriangles || pack.slopeTriangles || null,
      metadata?.slopeTriangleMeta || null
    );

    return {
      chunkKey,
      cx,
      cz,
      baseWx: cx * SURFACE_CHUNK_SPAN_M,
      baseWz: cz * SURFACE_CHUNK_SPAN_M,
      domainId,
      defaultOwnerId,
      revision,
      baseSpanId,
      spanCount,
      offsets: pack.offsets,
      bottomY: pack.bottomY,
      topY: pack.topY,
      headroomM,
      flags: pack.flags,
      floorIds: pack.floorIds,
      kindCodes: pack.kindCodes || null,
      normals: pack.normals || null,
      ownerIds: pack.ownerIds || null,
      triBins: triBins.bins,
      triangleCount: triBins.triangleCount,
    };
  }

  _buildRecordFromSpanArray(chunkKey, cx, cz, domainId, defaultOwnerId, revision, spansArray, metadata) {
    const baseWx = cx * SURFACE_CHUNK_SPAN_M;
    const baseWz = cz * SURFACE_CHUNK_SPAN_M;
    const cellLists = new Array(SURFACE_CHUNK_CELL_COUNT);
    const extraTriangles = [];
    const extraTriangleMeta = [];

    if (metadata?.slopeTriangles instanceof Float32Array && metadata.slopeTriangles.length >= 9) {
      for (let i = 0; i < metadata.slopeTriangles.length; i++) {
        extraTriangles.push(metadata.slopeTriangles[i]);
      }
    }

    for (let i = 0; i < spansArray.length; i++) {
      const sp = spansArray[i];
      if (!sp || typeof sp !== 'object') continue;

      const kind = typeof sp.kind === 'string' ? sp.kind : SurfaceKind.TERRAIN;
      const kindCode = kind in SURFACE_CODE_BY_KIND ? SURFACE_CODE_BY_KIND[kind] : 0;
      const flags = Number.isInteger(sp.flags) ? sp.flags : defaultFlagsForKind(kind);
      const floorId = Number.isInteger(sp.floorId) ? sp.floorId : 0;
      const ownerId = Number.isInteger(sp.ownerId) ? sp.ownerId : defaultOwnerId;

      if (Array.isArray(sp.triangles) && sp.triangles.length > 0) {
        for (let t = 0; t < sp.triangles.length; t++) {
          const tri = sp.triangles[t];
          if (Array.isArray(tri) && tri.length >= 9) {
            extraTriangles.push(
              tri[0], tri[1], tri[2],
              tri[3], tri[4], tri[5],
              tri[6], tri[7], tri[8]
            );
            extraTriangleMeta.push({
              flags,
              floorId,
              ownerId,
              kindCode: SURFACE_CODE_BY_KIND[SurfaceKind.SLOPE],
              headroomM: Number.isFinite(sp.headroomM) ? sp.headroomM : UNBOUNDED_HEADROOM_M,
              bottomY: Number.isFinite(sp.bottomY) ? sp.bottomY : Math.min(tri[1], tri[4], tri[7]) - 0.25,
            });
          } else if (tri && typeof tri === 'object' && tri.a && tri.b && tri.c) {
            extraTriangles.push(
              tri.a.x, tri.a.y, tri.a.z,
              tri.b.x, tri.b.y, tri.b.z,
              tri.c.x, tri.c.y, tri.c.z
            );
            extraTriangleMeta.push({
              flags,
              floorId,
              ownerId,
              kindCode: SURFACE_CODE_BY_KIND[SurfaceKind.SLOPE],
              headroomM: Number.isFinite(sp.headroomM) ? sp.headroomM : UNBOUNDED_HEADROOM_M,
              bottomY: Number.isFinite(sp.bottomY) ? sp.bottomY : Math.min(tri.a.y, tri.b.y, tri.c.y) - 0.25,
            });
          }
        }
        if (!Number.isFinite(sp.topY)) continue;
      }

      const topY = Number(sp.topY ?? sp.surfaceY ?? 0);
      const bottomY = Number.isFinite(sp.bottomY) ? sp.bottomY : topY - SURFACE_CELL_SIZE_M;
      const nx = Number.isFinite(sp.normalX) ? sp.normalX : Number.isFinite(sp.normal?.x) ? sp.normal.x : 0;
      const ny = Number.isFinite(sp.normalY) ? sp.normalY : Number.isFinite(sp.normal?.y) ? sp.normal.y : 1;
      const nz = Number.isFinite(sp.normalZ) ? sp.normalZ : Number.isFinite(sp.normal?.z) ? sp.normal.z : 0;
      const explicitHeadroom = Number.isFinite(sp.headroomM) ? sp.headroomM : null;

      let lx0 = 0;
      let lx1 = 63;
      let lz0 = 0;
      let lz1 = 63;

      if (Number.isInteger(sp.lx) && Number.isInteger(sp.lz)) {
        lx0 = lx1 = clampInt(sp.lx, 0, 63);
        lz0 = lz1 = clampInt(sp.lz, 0, 63);
      } else if (
        Number.isFinite(sp.minX) &&
        Number.isFinite(sp.maxX) &&
        Number.isFinite(sp.minZ) &&
        Number.isFinite(sp.maxZ)
      ) {
        lx0 = clampInt(Math.floor((sp.minX - baseWx) * INV_SURFACE_CELL_SIZE_M), 0, 63);
        lx1 = clampInt(Math.floor((sp.maxX - 1e-6 - baseWx) * INV_SURFACE_CELL_SIZE_M), lx0, 63);
        lz0 = clampInt(Math.floor((sp.minZ - baseWz) * INV_SURFACE_CELL_SIZE_M), 0, 63);
        lz1 = clampInt(Math.floor((sp.maxZ - 1e-6 - baseWz) * INV_SURFACE_CELL_SIZE_M), lz0, 63);
      } else if (Number.isFinite(sp.x) && Number.isFinite(sp.z)) {
        lx0 = lx1 = clampInt(Math.floor((sp.x - baseWx) * INV_SURFACE_CELL_SIZE_M), 0, 63);
        lz0 = lz1 = clampInt(Math.floor((sp.z - baseWz) * INV_SURFACE_CELL_SIZE_M), 0, 63);
      }

      for (let lz = lz0; lz <= lz1; lz++) {
        const row = lz << 6;
        for (let lx = lx0; lx <= lx1; lx++) {
          const cell = row + lx;
          let list = cellLists[cell];
          if (!list) {
            list = [];
            cellLists[cell] = list;
          }
          list.push({
            bottomY,
            topY,
            explicitHeadroom,
            flags,
            floorId,
            ownerId,
            kindCode,
            nx,
            ny,
            nz,
          });
        }
      }
    }

    let totalSpans = 0;
    for (let c = 0; c < SURFACE_CHUNK_CELL_COUNT; c++) {
      const list = cellLists[c];
      if (!list) continue;
      list.sort((a, b) => (a.topY !== b.topY ? a.topY - b.topY : a.bottomY - b.bottomY));
      totalSpans += list.length;
    }

    const offsets = new Uint32Array(SURFACE_CHUNK_CELL_COUNT + 1);
    const bottomYArr = new Float32Array(totalSpans);
    const topYArr = new Float32Array(totalSpans);
    const headroomArr = new Float32Array(totalSpans);
    const flagsArr = new Uint16Array(totalSpans);
    const floorIdsArr = new Int16Array(totalSpans);
    const kindCodesArr = new Uint8Array(totalSpans);
    const normalsArr = new Float32Array(totalSpans * 3);
    const ownerIdsArr = new Int32Array(totalSpans);

    let cursor = 0;
    for (let c = 0; c < SURFACE_CHUNK_CELL_COUNT; c++) {
      offsets[c] = cursor;
      const list = cellLists[c];
      if (!list) continue;
      for (let j = 0; j < list.length; j++) {
        const item = list[j];
        let computedHeadroom = UNBOUNDED_HEADROOM_M;
        if (item.explicitHeadroom !== null) {
          computedHeadroom = Math.max(0, item.explicitHeadroom);
        } else {
          for (let upper = j + 1; upper < list.length; upper++) {
            const u = list[upper];
            if ((u.flags & SurfaceFlags.WATER) !== 0 && (u.flags & SurfaceFlags.WALKABLE) === 0) {
              continue;
            }
            if (u.bottomY >= item.topY - 1e-4) {
              computedHeadroom = Math.max(0, u.bottomY - item.topY);
              break;
            }
          }
        }
        bottomYArr[cursor] = item.bottomY;
        topYArr[cursor] = item.topY;
        headroomArr[cursor] = computedHeadroom;
        flagsArr[cursor] = item.flags;
        floorIdsArr[cursor] = item.floorId;
        kindCodesArr[cursor] = item.kindCode;
        normalsArr[cursor * 3] = item.nx;
        normalsArr[cursor * 3 + 1] = item.ny;
        normalsArr[cursor * 3 + 2] = item.nz;
        ownerIdsArr[cursor] = item.ownerId;
        cursor += 1;
      }
    }
    offsets[SURFACE_CHUNK_CELL_COUNT] = cursor;

    const baseSpanId = this._nextSpanId;
    this._nextSpanId += Math.max(1, totalSpans);

    const triFloatArr = extraTriangles.length >= 9 ? new Float32Array(extraTriangles) : null;
    const triBins = this._binSlopeTriangles(
      cx,
      cz,
      triFloatArr,
      extraTriangleMeta.length > 0 ? extraTriangleMeta : metadata?.slopeTriangleMeta || null
    );

    return {
      chunkKey,
      cx,
      cz,
      baseWx,
      baseWz,
      domainId,
      defaultOwnerId,
      revision,
      baseSpanId,
      spanCount: totalSpans,
      offsets,
      bottomY: bottomYArr,
      topY: topYArr,
      headroomM: headroomArr,
      flags: flagsArr,
      floorIds: floorIdsArr,
      kindCodes: kindCodesArr,
      normals: normalsArr,
      ownerIds: ownerIdsArr,
      triBins: triBins.bins,
      triangleCount: triBins.triangleCount,
    };
  }

  _binSlopeTriangles(cx, cz, triCoords, triMetaList) {
    if (!(triCoords instanceof Float32Array) || triCoords.length < 9) {
      return { bins: null, triangleCount: 0 };
    }
    const baseWx = cx * SURFACE_CHUNK_SPAN_M;
    const baseWz = cz * SURFACE_CHUNK_SPAN_M;
    const triCount = Math.floor(triCoords.length / 9);
    const bins = new Map();

    for (let t = 0; t < triCount; t++) {
      const o = t * 9;
      const ax = triCoords[o];
      const ay = triCoords[o + 1];
      const az = triCoords[o + 2];
      const bx = triCoords[o + 3];
      const by = triCoords[o + 4];
      const bz = triCoords[o + 5];
      const cxp = triCoords[o + 6];
      const cyp = triCoords[o + 7];
      const czp = triCoords[o + 8];

      const minX = Math.min(ax, bx, cxp);
      const maxX = Math.max(ax, bx, cxp);
      const minZ = Math.min(az, bz, czp);
      const maxZ = Math.max(az, bz, czp);

      if (maxX < baseWx || minX > baseWx + SURFACE_CHUNK_SPAN_M || maxZ < baseWz || minZ > baseWz + SURFACE_CHUNK_SPAN_M) {
        continue;
      }

      const lx0 = clampInt(Math.floor((minX - baseWx) * INV_SURFACE_CELL_SIZE_M), 0, 63);
      const lx1 = clampInt(Math.floor((maxX - baseWx) * INV_SURFACE_CELL_SIZE_M), 0, 63);
      const lz0 = clampInt(Math.floor((minZ - baseWz) * INV_SURFACE_CELL_SIZE_M), 0, 63);
      const lz1 = clampInt(Math.floor((maxZ - baseWz) * INV_SURFACE_CELL_SIZE_M), 0, 63);

      const meta = Array.isArray(triMetaList) && triMetaList[t] ? triMetaList[t] : null;
      const entry = {
        id: this._nextSpanId++,
        ax, ay, az,
        bx, by, bz,
        cx: cxp, cy: cyp, cz: czp,
        flags: meta?.flags ?? SurfaceFlags.WALKABLE,
        floorId: meta?.floorId ?? 0,
        ownerId: meta?.ownerId ?? 0,
        kindCode: meta?.kindCode ?? SURFACE_CODE_BY_KIND[SurfaceKind.SLOPE],
        headroomM: meta?.headroomM ?? UNBOUNDED_HEADROOM_M,
        bottomY: meta?.bottomY ?? Math.min(ay, by, cyp) - 0.25,
      };

      for (let lz = lz0; lz <= lz1; lz++) {
        const row = lz << 6;
        for (let lx = lx0; lx <= lx1; lx++) {
          const cell = row + lx;
          let list = bins.get(cell);
          if (!list) {
            list = [entry];
            bins.set(cell, list);
          } else {
            list.push(entry);
          }
        }
      }
    }

    return {
      bins: bins.size > 0 ? bins : null,
      triangleCount: triCount,
    };
  }

  _removeChunkInternal(chunkKey, domainId, bumpRev = true) {
    const map = this._domains.get(domainId);
    if (!map) return false;
    const prev = map.get(chunkKey);
    if (!prev) return false;
    map.delete(chunkKey);
    this._totalSpans = Math.max(0, this._totalSpans - prev.spanCount);
    this._totalSlopeTriangles = Math.max(0, this._totalSlopeTriangles - prev.triangleCount);
    if (bumpRev) {
      this._revision += 1;
    }
    return true;
  }

  /**
   * Unregisters all SurfaceSpans belonging to `chunkKey` (in a specific domain, or across all domains if omitted).
   */
  unregisterChunkSurfaces(chunkKey, domainId = undefined) {
    if (domainId !== undefined) {
      return this._removeChunkInternal(chunkKey, normalizeDomainId(domainId), true);
    }
    let removedAny = false;
    for (const domId of this._domains.keys()) {
      if (this._removeChunkInternal(chunkKey, domId, false)) {
        removedAny = true;
      }
    }
    if (removedAny) {
      this._revision += 1;
    }
    return removedAny;
  }

  clear() {
    const hadData = this._totalSpans > 0 || this._totalSlopeTriangles > 0;
    this._domains.clear();
    this._totalSpans = 0;
    this._totalSlopeTriangles = 0;
    if (hadData) {
      this._revision += 1;
    }
  }

  dispose() {
    this.clear();
  }

  _readNormal(rec, idx) {
    const nArr = rec.normals;
    if (!nArr) return { x: 0, y: 1, z: 0 };
    const o = idx * 3;
    if (nArr instanceof Int8Array) {
      const rx = nArr[o];
      const ry = nArr[o + 1];
      const rz = nArr[o + 2];
      if (rx === 0 && ry === 127 && rz === 0) return { x: 0, y: 1, z: 0 };
      const len = Math.hypot(rx, ry, rz) || 127.0;
      return { x: rx / len, y: ry / len, z: rz / len };
    }
    return { x: nArr[o], y: nArr[o + 1], z: nArr[o + 2] };
  }

  /**
   * Returns all vertical SurfaceSpans at world coordinates (x, z) in ascending topY order.
   */
  getSpansAt(x, z, domainId = SpatialDomainId.OVERWORLD) {
    if (!Number.isFinite(x) || !Number.isFinite(z)) return [];
    const domId = normalizeDomainId(domainId);
    const domMap = this._domains.get(domId);
    if (!domMap) return [];

    const cx = Math.floor(x / SURFACE_CHUNK_SPAN_M);
    const cz = Math.floor(z / SURFACE_CHUNK_SPAN_M);
    const rec = domMap.get(formatSurfaceChunkKey(cx, cz));
    if (!rec) return [];

    const lx = clampInt(Math.floor((x - rec.baseWx) * INV_SURFACE_CELL_SIZE_M), 0, 63);
    const lz = clampInt(Math.floor((z - rec.baseWz) * INV_SURFACE_CELL_SIZE_M), 0, 63);
    const cell = (lz << 6) + lx;

    const out = [];
    const s0 = rec.offsets[cell];
    const s1 = rec.offsets[cell + 1];

    for (let idx = s0; idx < s1; idx++) {
      const n = this._readNormal(rec, idx);
      const kindCode = rec.kindCodes ? rec.kindCodes[idx] : 0;
      const kind = SURFACE_KIND_BY_CODE[kindCode] || SurfaceKind.TERRAIN;
      out.push({
        id: rec.baseSpanId + idx,
        domainId: domId,
        floorId: rec.floorIds ? rec.floorIds[idx] : 0,
        ownerId: rec.ownerIds ? rec.ownerIds[idx] : rec.defaultOwnerId,
        bottomY: rec.bottomY[idx],
        topY: rec.topY[idx],
        normalX: n.x,
        normalY: n.y,
        normalZ: n.z,
        flags: rec.flags[idx],
        revision: rec.revision,
        kind,
        headroomM: rec.headroomM[idx],
        chunkKey: rec.chunkKey,
      });
    }

    if (rec.triBins) {
      const tris = rec.triBins.get(cell);
      if (tris) {
        for (let t = 0; t < tris.length; t++) {
          const tri = tris[t];
          const hit = evaluateTriangleBarycentricXZ(
            x, z,
            tri.ax, tri.ay, tri.az,
            tri.bx, tri.by, tri.bz,
            tri.cx, tri.cy, tri.cz
          );
          if (!hit) continue;
          let dupEdgeHit = false;
          for (let e = s1 - s0; e < out.length; e++) {
            const prev = out[e];
            if (
              prev.floorId === tri.floorId &&
              prev.flags === tri.flags &&
              Math.abs(prev.topY - hit.surfaceY) <= 1e-4
            ) {
              dupEdgeHit = true;
              break;
            }
          }
          if (dupEdgeHit) continue;
          const kind = SURFACE_KIND_BY_CODE[tri.kindCode] || SurfaceKind.SLOPE;
          out.push({
            id: tri.id,
            domainId: domId,
            floorId: tri.floorId,
            ownerId: tri.ownerId || rec.defaultOwnerId,
            bottomY: Math.min(tri.bottomY, hit.surfaceY - 0.05),
            topY: hit.surfaceY,
            normalX: hit.normal.x,
            normalY: hit.normal.y,
            normalZ: hit.normal.z,
            flags: tri.flags,
            revision: rec.revision,
            kind,
            headroomM: tri.headroomM,
            chunkKey: rec.chunkKey,
          });
        }
      }
    }

    if (out.length > 1) {
      out.sort((a, b) => (a.topY !== b.topY ? a.topY - b.topY : a.bottomY - b.bottomY));
    }
    return out;
  }

  _queryPointSupport(
    px,
    pz,
    domId,
    hasRefY,
    refY,
    maxStepUp,
    maxSnapDown,
    headroom,
    minGroundNormalY,
    includeWater,
    currentFloorId,
    preferBridgeWhenUnreferenced
  ) {
    const spans = this.getSpansAt(px, pz, domId);
    if (spans.length === 0) return null;

    let bestSpan = null;
    let bestScore = Infinity;

    for (let i = 0; i < spans.length; i++) {
      const sp = spans[i];
      const isWalkable = (sp.flags & SurfaceFlags.WALKABLE) !== 0;
      const isWater = (sp.flags & SurfaceFlags.WATER) !== 0;

      if (!isWalkable && !(includeWater && isWater)) {
        continue;
      }
      if (!includeWater && isWater && !isWalkable) {
        continue;
      }
      if (sp.normalY < minGroundNormalY) {
        continue;
      }
      if (sp.headroomM < headroom) {
        continue;
      }

      if (hasRefY) {
        const dy = sp.topY - refY;
        if (dy > maxStepUp + 1e-5 || dy < -(maxSnapDown + 1e-5)) {
          continue;
        }
        let score = Math.abs(dy);
        if (currentFloorId !== null && sp.floorId === currentFloorId) {
          score -= 0.08;
        }
        if (score < bestScore) {
          bestScore = score;
          bestSpan = sp;
        }
      } else {
        // Unreferenced lookup: never snap onto high building roofs when a ground floor exists!
        let score = sp.topY;
        if (currentFloorId !== null && sp.floorId === currentFloorId) {
          score -= 10000.0;
        } else if (preferBridgeWhenUnreferenced && (sp.flags & SurfaceFlags.BRIDGE) !== 0) {
          score -= 5000.0;
        }
        if (score < bestScore) {
          bestScore = score;
          bestSpan = sp;
        }
      }
    }

    if (!bestSpan) return null;

    const deltaY = hasRefY ? bestSpan.topY - refY : 0;
    const isCurrentFloor =
      currentFloorId !== null ? bestSpan.floorId === currentFloorId : true;

    return {
      spanId: bestSpan.id,
      domainId: domId,
      floorId: bestSpan.floorId,
      ownerId: bestSpan.ownerId,
      surfaceY: bestSpan.topY,
      normal: {
        x: bestSpan.normalX,
        y: bestSpan.normalY,
        z: bestSpan.normalZ,
      },
      flags: bestSpan.flags,
      deltaY: deltaY === 0 ? 0 : deltaY,
      revision: bestSpan.revision,
      isCurrentFloor,
      kind: bestSpan.kind,
      bottomY: bestSpan.bottomY,
      topY: bestSpan.topY,
      headroomM: bestSpan.headroomM,
      chunkKey: bestSpan.chunkKey,
    };
  }

  /**
   * Resolves multi-layer ground support under an actor at (x, z) matching Spatial.d.ts SupportQuery
   * and WP-03-01 continuity & headroom rules.
   */
  querySupport(query = {}) {
    if (!query || typeof query !== 'object') return null;
    const x = Number(query.x);
    const z = Number(query.z);
    if (!Number.isFinite(x) || !Number.isFinite(z)) return null;

    const rawRef =
      query.refY !== undefined && query.refY !== null
        ? query.refY
        : query.feetY !== undefined && query.feetY !== null
          ? query.feetY
          : query.referenceY !== undefined && query.referenceY !== null
            ? query.referenceY
            : null;
    const hasRefY = typeof rawRef === 'number' && Number.isFinite(rawRef);
    const refY = hasRefY ? rawRef : 0;

    const maxStepUp = Number.isFinite(query.maxStepUp) ? Math.max(0, query.maxStepUp) : 0.30;
    const maxSnapDown = Number.isFinite(query.maxSnapDown) ? Math.max(0, query.maxSnapDown) : 0.35;
    const headroom = Number.isFinite(query.headroom)
      ? Math.max(0, query.headroom)
      : Number.isFinite(query.height)
        ? Math.max(0, query.height)
        : 1.75;
    const domId = normalizeDomainId(query.domainId ?? SpatialDomainId.OVERWORLD);
    const locomotion = typeof query.locomotion === 'string' ? query.locomotion : 'walk';
    const includeWater =
      Boolean(query.includeWater) || locomotion === 'swim' || locomotion === 'ship';
    const minGroundNormalY = Number.isFinite(query.minGroundNormalY)
      ? query.minGroundNormalY
      : this.minGroundNormalY;
    const currentFloorId = Number.isInteger(query.currentFloorId) ? query.currentFloorId : null;
    const preferBridgeWhenUnreferenced = Boolean(query.preferBridgeWhenUnreferenced);

    const centerHit = this._queryPointSupport(
      x,
      z,
      domId,
      hasRefY,
      refY,
      maxStepUp,
      maxSnapDown,
      headroom,
      minGroundNormalY,
      includeWater,
      currentFloorId,
      preferBridgeWhenUnreferenced
    );
    if (centerHit || !(Number.isFinite(query.radius) && query.radius > 0 && hasRefY)) {
      return centerHit;
    }

    // Capsule footprint rim fallback (e.g. bridging 0.22m slatted wooden suspension bridge plank gaps)
    const r = Math.min(query.radius * 0.75, 0.35);
    const offsets = [
      [r, 0],
      [-r, 0],
      [0, r],
      [0, -r],
    ];
    let bestRim = null;
    for (let i = 0; i < offsets.length; i++) {
      const hit = this._queryPointSupport(
        x + offsets[i][0],
        z + offsets[i][1],
        domId,
        true,
        refY,
        Math.min(maxStepUp, 0.16),
        Math.min(maxSnapDown, 0.16),
        headroom,
        minGroundNormalY,
        includeWater,
        currentFloorId,
        preferBridgeWhenUnreferenced
      );
      if (hit && (!bestRim || Math.abs(hit.deltaY) < Math.abs(bestRim.deltaY))) {
        bestRim = hit;
      }
    }
    return bestRim;
  }

  /**
   * Performs an O(1) vertical downward raycast from (x, y, z) up to `maxDist` meters
   * against registered multi-layer SurfaceSpans and barycentric slope triangles.
   */
  raycastDown(x, y, z, maxDist = 256.0, domainId = SpatialDomainId.OVERWORLD, options = {}) {
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return null;
    const maxD = Number.isFinite(maxDist) && maxDist >= 0 ? maxDist : 256.0;
    const domId = normalizeDomainId(domainId);
    const includeWater = Boolean(options?.includeWater);
    const minHeadroom = Number.isFinite(options?.minHeadroom) ? options.minHeadroom : 0;

    const spans = this.getSpansAt(x, z, domId);
    if (spans.length === 0) return null;

    let bestSpan = null;
    let bestSurfaceY = -Infinity;

    for (let i = 0; i < spans.length; i++) {
      const sp = spans[i];
      const isWater = (sp.flags & SurfaceFlags.WATER) !== 0 && (sp.flags & SurfaceFlags.WALKABLE) === 0;
      if (isWater && !includeWater) continue;
      if (sp.headroomM < minHeadroom) continue;

      if (sp.topY <= y + 1e-5 && y - sp.topY <= maxD + 1e-5) {
        if (sp.topY > bestSurfaceY) {
          bestSurfaceY = sp.topY;
          bestSpan = sp;
        }
      }
    }

    if (!bestSpan) return null;
    const dist = Math.max(0, y - bestSpan.topY);

    return {
      hit: true,
      distance: dist,
      surfaceY: bestSpan.topY,
      point: { x, y: bestSpan.topY, z },
      normal: {
        x: bestSpan.normalX,
        y: bestSpan.normalY,
        z: bestSpan.normalZ,
      },
      colliderId: `surface_span_${bestSpan.id}`,
      spanId: bestSpan.id,
      ownerId: bestSpan.ownerId,
      floorId: bestSpan.floorId,
      domainId: domId,
      surfaceFlags: bestSpan.flags,
      flags: bestSpan.flags,
      kind: bestSpan.kind,
      headroomM: bestSpan.headroomM,
      revision: bestSpan.revision,
      chunkKey: bestSpan.chunkKey,
    };
  }

  getStats() {
    let registeredChunks = 0;
    const domains = {};
    for (const [domId, map] of this._domains.entries()) {
      registeredChunks += map.size;
      domains[domId] = map.size;
    }
    return {
      contractVersion: this.contractVersion,
      revision: this._revision,
      registeredChunks,
      totalSpans: this._totalSpans,
      totalSlopeTriangles: this._totalSlopeTriangles,
      domains,
    };
  }
}

export default SurfaceRegistry;
