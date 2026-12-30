/**
 * @file src/simulation/SpatialHeightCache.js
 * WP-01-05 Spatial Ground Height & Multi-Floor Walkability Cache.
 *
 * Implements P1-04 & WP-01-05 requirements aligned with src/contracts/Spatial.d.ts:
 * - 16m Chunk height grids at 0.25m resolution (64x64 = 4,096 cells per chunk) backed by
 *   Float32Array + Int16Array (cm-quantized SpatialCell terrain) + Uint8Array flags.
 * - 8m spatial hash index for all architectural complexes, 4-kingdom settlements,
 *   18-class scenic bridges/wharves/windmills, hostile strongholds, neutral enclaves,
 *   geological wonders, fishing piers, griffon roosts, and roadside POI decks.
 * - Zero-allocation open-addressing 5-tuple query cache keyed strictly on:
 *     (quantizedX, quantizedZ, domainId, floorHint, revision)
 * - Preserves full multi-story referenceY candidate disambiguation semantics.
 * - Increments monotonic `revision` ONLY on chunk load/unload, building/structure mutation,
 *   or explicit `invalidate()`.
 */

export const SPATIAL_CHUNK_SIZE_M = 16;
export const SPATIAL_CELL_SIZE_M = 0.25;
export const SPATIAL_INV_CELL_SIZE = 4; // 1 / 0.25
export const SPATIAL_GRID_RES = 64; // 16 / 0.25
export const SPATIAL_CELLS_PER_CHUNK = 4096; // 64 * 64
export const STRUCTURE_BUCKET_SIZE_M = 8;
export const STRUCTURE_CELLS_PER_BUCKET = 32; // 8 / 0.25
export const NO_FLOOR_HINT = -2147483648;
export const DEFAULT_QUERY_CACHE_SLOTS = 65536; // 2^16
export const DEFAULT_MAX_CACHED_CHUNKS = 4096;

export const SPATIAL_DOMAIN_IDS = Object.freeze({
  OVERWORLD: 0,
  SUBTERRANEAN: 1,
  FLOATING_ISLAND: 2,
  VESSEL_DECK: 3,
  INTERIOR_INSTANCE: 4,
});

const CELL_FLAG_POPULATED = 1;
const CELL_FLAG_BASE_WALKABLE_NO_BRIDGE = 2;
const CELL_FLAG_HAS_MACRO_BRIDGE = 4;
const CELL_FLAG_BRIDGE_BLOCKED_WALL = 8;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function packGridCoord(ix, iz) {
  return ((ix + 32768) * 65536) + (iz + 32768);
}

function normalizePowerOfTwo(n, fallback = DEFAULT_QUERY_CACHE_SLOTS) {
  const raw = Number.isInteger(n) && n >= 64 ? n : fallback;
  let p = 64;
  while (p < raw && p < 1048576) {
    p <<= 1;
  }
  return p;
}

function evaluateComplexAt(complex, wx, wz, refY, hasRef) {
  const wp = complex.worldPos || { x: 0, y: 0, z: 0 };
  const reach = (complex.footprintRadius || 34) + 8.0;
  if (Math.abs(wx - wp.x) > reach || Math.abs(wz - wp.z) > reach) {
    return null;
  }

  let candidateY = null;
  let candidateDist = Infinity;

  const stairs = complex.stairsAndLadders;
  if (Array.isArray(stairs)) {
    for (let i = 0; i < stairs.length; i++) {
      const st = stairs[i];
      if (st.type === 'ladder' || st.type === 'jump_gap') continue;
      if (
        typeof st.minX === 'number' &&
        typeof st.maxX === 'number' &&
        typeof st.minZ === 'number' &&
        typeof st.maxZ === 'number' &&
        wx >= st.minX &&
        wx <= st.maxX &&
        wz >= st.minZ &&
        wz <= st.maxZ
      ) {
        let rampY = (st.bottomY + st.topY) * 0.5;
        const bx = st.bottomExit?.x;
        const bz = st.bottomExit?.z;
        const tx = st.topExit?.x;
        const tz = st.topExit?.z;
        if (
          typeof bx === 'number' &&
          typeof bz === 'number' &&
          typeof tx === 'number' &&
          typeof tz === 'number'
        ) {
          const vx = tx - bx;
          const vz = tz - bz;
          const lenSq = vx * vx + vz * vz;
          if (lenSq > 1e-5) {
            const t = clamp(((wx - bx) * vx + (wz - bz) * vz) / lenSq, 0, 1);
            rampY = st.bottomY + (st.topY - st.bottomY) * t;
          }
        }
        if (!hasRef) {
          if (candidateY === null || rampY > candidateY) candidateY = rampY;
        } else {
          const d = Math.abs(rampY - refY);
          if (d < candidateDist) {
            candidateDist = d;
            candidateY = rampY;
          }
        }
      }
    }
  }

  const floors = complex.floors;
  if (Array.isArray(floors) && floors.length > 0) {
    if (!hasRef) {
      if (typeof complex.queryWalkableFloorY === 'function') {
        const topFloorY = complex.queryWalkableFloorY(wx, wz);
        if (topFloorY !== null && (candidateY === null || topFloorY >= candidateY)) {
          candidateY = topFloorY;
        }
      } else {
        for (let i = 0; i < floors.length; i++) {
          const fl = floors[i];
          if (wx >= fl.minX && wx <= fl.maxX && wz >= fl.minZ && wz <= fl.maxZ) {
            if (candidateY === null || fl.y >= candidateY) candidateY = fl.y;
          }
        }
      }
    } else {
      for (let i = 0; i < floors.length; i++) {
        const fl = floors[i];
        if (wx >= fl.minX && wx <= fl.maxX && wz >= fl.minZ && wz <= fl.maxZ) {
          const d = Math.abs(fl.y - refY);
          if (d < candidateDist) {
            candidateDist = d;
            candidateY = fl.y;
          }
        }
      }
    }
  }

  return candidateY;
}

export class SpatialHeightCache {
  /**
   * @param {{
   *   director?: any,
   *   macroGraph?: any,
   *   rawGetWalkableY?: ((wx: number, wz: number, refY?: number | null) => number) | null,
   *   rawIsWalkable?: ((wx: number, wz: number, refY?: number | null) => boolean) | null,
   *   wonders?: ReadonlyArray<any> | null,
   *   cacheSlots?: number,
   *   maxCachedChunks?: number,
   * }} [options]
   */
  constructor(options = {}) {
    this.director = options.director || null;
    this.macroGraph = options.macroGraph || this.director?.macroGraph || null;
    this._rawGetWalkableY =
      typeof options.rawGetWalkableY === 'function' ? options.rawGetWalkableY : null;
    this._rawIsWalkable =
      typeof options.rawIsWalkable === 'function' ? options.rawIsWalkable : null;
    this._wondersSource = options.wonders || null;

    this._cacheSlots = normalizePowerOfTwo(options.cacheSlots, DEFAULT_QUERY_CACHE_SLOTS);
    this._cacheMask = this._cacheSlots - 1;
    this._maxCachedChunks =
      Number.isInteger(options.maxCachedChunks) && options.maxCachedChunks >= 16
        ? options.maxCachedChunks
        : DEFAULT_MAX_CACHED_CHUNKS;

    // Monotonic revision incremented ONLY on chunk load/unload, structure change, or invalidate().
    this.revision = 1;
    this._terrainGridRevision = 1;
    this._structureIndexDirty = true;
    this._indexedAtRevision = 0;

    // 16m Chunk (64x64 @ 0.25m) height grids + sparse far-field promotion counter
    /** @type {Map<number, object>} */
    this._chunks = new Map();
    /** @type {Map<number, number>} */
    this._chunkTouchCounts = new Map();
    this._densePromotionThreshold = Number.isInteger(options.densePromotionThreshold)
      ? options.densePromotionThreshold
      : 16;

    // 8m Spatial Hash Index for architecture, wonders, bridges, and piers
    /** @type {Map<number, object>} */
    this._structureBuckets = new Map();
    /** @type {Map<string, object>} */
    this._customStructures = new Map();

    // Zero-allocation 5-tuple open-addressing query cache:
    //   key = (quantizedX, quantizedZ, domainId, floorHint, revision)
    this._keyQx = new Int32Array(this._cacheSlots);
    this._keyQz = new Int32Array(this._cacheSlots);
    this._keyDomain = new Int16Array(this._cacheSlots);
    this._keyFloorHint = new Int32Array(this._cacheSlots);
    this._keyRevision = new Uint32Array(this._cacheSlots);
    this._hasValY = new Uint8Array(this._cacheSlots);
    this._valY = new Float64Array(this._cacheSlots);
    this._valWalkable = new Int8Array(this._cacheSlots);
    this._valWalkable.fill(-1);

    // Telemetry counters
    this._heightHits = 0;
    this._heightMisses = 0;
    this._walkableHits = 0;
    this._walkableMisses = 0;
    this._terrainCellComputations = 0;
    this._structureBucketHits = 0;
    this._emptyBucketFastPaths = 0;
    this._invalidationCount = 0;
    this._structureRebuildCount = 0;
    this._disposed = false;
  }

  /**
   * Bind or update underlying terrain/director providers after construction.
   */
  bindProviders(providers = {}) {
    if (providers.director !== undefined) this.director = providers.director;
    if (providers.macroGraph !== undefined) this.macroGraph = providers.macroGraph;
    if (typeof providers.rawGetWalkableY === 'function') {
      this._rawGetWalkableY = providers.rawGetWalkableY;
    }
    if (typeof providers.rawIsWalkable === 'function') {
      this._rawIsWalkable = providers.rawIsWalkable;
    }
    if (providers.wonders !== undefined) {
      this._wondersSource = providers.wonders;
    }
    this.invalidate('bind_providers');
  }

  /**
   * Quantize world X or Z coordinate to 0.25m integer grid index.
   * @param {number} coordMeters
   * @returns {number}
   */
  quantizeCoord(coordMeters) {
    return Math.round((Number(coordMeters) || 0) * SPATIAL_INV_CELL_SIZE);
  }

  /**
   * Quantize vertical referenceY into an integer 0.25m floorHint (or NO_FLOOR_HINT when null).
   * @param {number | null | undefined} refY
   * @returns {number}
   */
  quantizeFloorHint(refY) {
    if (typeof refY === 'number' && Number.isFinite(refY)) {
      return Math.round(refY * SPATIAL_INV_CELL_SIZE);
    }
    return NO_FLOOR_HINT;
  }

  /**
   * Return canonical 5-tuple descriptor for diagnostics and contract verification.
   */
  buildCacheKeyTuple(wx, wz, domainId = 0, refY = null) {
    return {
      quantizedX: this.quantizeCoord(wx),
      quantizedZ: this.quantizeCoord(wz),
      domainId: domainId | 0,
      floorHint: this.quantizeFloorHint(refY),
      revision: this.revision,
    };
  }

  _bumpRevision() {
    if (this.revision >= 0xfffffffe) {
      this._keyRevision.fill(0);
      this.revision = 1;
    } else {
      this.revision += 1;
    }
    this._invalidationCount += 1;
  }

  /**
   * Explicitly invalidate cached queries (and optionally 16m chunk grids + 8m structure index).
   *
   * @param {string | { reason?: string, keepTerrainChunks?: boolean, keepStructureIndex?: boolean }} [reasonOrOpts]
   * @returns {number} New revision number.
   */
  invalidate(reasonOrOpts = 'manual') {
    const opts =
      reasonOrOpts && typeof reasonOrOpts === 'object' ? reasonOrOpts : { reason: String(reasonOrOpts) };
    this._bumpRevision();
    if (!opts.keepTerrainChunks) {
      this._terrainGridRevision += 1;
      this._chunks.clear();
      this._chunkTouchCounts.clear();
    }
    if (!opts.keepStructureIndex) {
      this._structureIndexDirty = true;
    }
    return this.revision;
  }

  /**
   * Notify that one or more 16m terrain chunks loaded or unloaded.
   * Increments `revision` per WP-01-05 cache invalidation rules while preserving unaffected chunk grids.
   *
   * @param {number | null} [chunkX=null]
   * @param {number | null} [chunkZ=null]
   * @returns {number} New revision number.
   */
  notifyChunkLoadChanged(chunkX = null, chunkZ = null) {
    if (Number.isInteger(chunkX) && Number.isInteger(chunkZ)) {
      this._chunks.delete(packGridCoord(chunkX, chunkZ));
    }
    this._bumpRevision();
    return this.revision;
  }

  /**
   * Notify that architectural settlements, bridges, hostile strongholds, neutral enclaves,
   * piers, or custom multi-floor structures changed. Marks 8m spatial hash dirty and increments revision.
   *
   * @returns {number} New revision number.
   */
  notifyStructureChanged() {
    this._structureIndexDirty = true;
    this._bumpRevision();
    return this.revision;
  }

  /**
   * Register a custom multi-floor building/bridge/deck structure directly into the 8m spatial hash
   * (useful for standalone tests and dynamic runtime structures).
   *
   * @param {{
   *   id: string,
   *   kind?: 'complex' | 'kingdom' | 'scenic' | 'hostile' | 'neutral_enclave' | 'pier' | 'wonder' | 'poi',
   *   floors: Array<{ minX: number, maxX: number, minZ: number, maxZ: number, y: number }>,
   * }} spec
   */
  registerCustomStructure(spec) {
    if (!spec || typeof spec.id !== 'string' || !Array.isArray(spec.floors)) {
      throw new Error('SpatialHeightCache.registerCustomStructure requires { id, floors }');
    }
    this._customStructures.set(spec.id, {
      id: spec.id,
      kind: spec.kind || 'complex',
      floors: spec.floors.map((f) => ({
        minX: Number(f.minX),
        maxX: Number(f.maxX),
        minZ: Number(f.minZ),
        maxZ: Number(f.maxZ),
        y: Number(f.y),
      })),
    });
    return this.notifyStructureChanged();
  }

  /**
   * Unregister a custom structure by id and increment revision.
   * @param {string} id
   * @returns {boolean}
   */
  unregisterCustomStructure(id) {
    const removed = this._customStructures.delete(id);
    if (removed) {
      this.notifyStructureChanged();
    }
    return removed;
  }

  _getOrCreateStructureBucket(bx, bz) {
    const key = packGridCoord(bx, bz);
    let bucket = this._structureBuckets.get(key);
    if (!bucket) {
      bucket = {
        complexes: null,
        kingdomFloors: null,
        scenic: null,
        hostile: null,
        neutral: null,
        piers: null,
        wonderFloors: null,
        pois: null,
        custom: null,
      };
      this._structureBuckets.set(key, bucket);
    }
    return bucket;
  }

  _insertIntoBuckets(minX, maxX, minZ, maxZ, field, item) {
    if (!Number.isFinite(minX) || !Number.isFinite(maxX) || !Number.isFinite(minZ) || !Number.isFinite(maxZ)) {
      return;
    }
    const pad = 0.5;
    const bx0 = Math.floor((minX - pad) / STRUCTURE_BUCKET_SIZE_M);
    const bx1 = Math.floor((maxX + pad) / STRUCTURE_BUCKET_SIZE_M);
    const bz0 = Math.floor((minZ - pad) / STRUCTURE_BUCKET_SIZE_M);
    const bz1 = Math.floor((maxZ + pad) / STRUCTURE_BUCKET_SIZE_M);

    for (let bz = bz0; bz <= bz1; bz++) {
      for (let bx = bx0; bx <= bx1; bx++) {
        const bucket = this._getOrCreateStructureBucket(bx, bz);
        if (!bucket[field]) {
          bucket[field] = [item];
        } else {
          bucket[field].push(item);
        }
      }
    }
  }

  /**
   * Rebuild the 8m spatial hash index across all 8 architectural/wonder/pier sources.
   */
  rebuildStructureIndex() {
    this._structureBuckets.clear();
    const dir = this.director;

    // 1. Expansion Complexes (multi-story floors + sloped stairs/ramps)
    const complexes = dir?.expansionComplexes;
    if (Array.isArray(complexes)) {
      for (let i = 0; i < complexes.length; i++) {
        const c = complexes[i];
        if (!c) continue;
        const wp = c.worldPos || { x: 0, z: 0 };
        const reach = (c.footprintRadius || 34) + 8.0;
        this._insertIntoBuckets(wp.x - reach, wp.x + reach, wp.z - reach, wp.z + reach, 'complexes', c);
      }
    }

    // 2. 4-Kingdom Procedural Settlements (bin each individual worldFloor slab into 8m cells)
    const settlements = dir?.kingdomDirector?.settlements;
    if (Array.isArray(settlements)) {
      for (let i = 0; i < settlements.length; i++) {
        const spec = settlements[i];
        const floors = spec?.worldFloors;
        if (!Array.isArray(floors)) continue;
        for (let j = 0; j < floors.length; j++) {
          const fl = floors[j];
          if (!fl) continue;
          this._insertIntoBuckets(fl.minX, fl.maxX, fl.minZ, fl.maxZ, 'kingdomFloors', fl);
        }
      }
    }

    // 3. 18-Class Scenic Architecture (bridges, wharves, windmills, aqueducts, coaching inns)
    const scenicPlacements = dir?.scenicArchitectureDirector?.placements;
    if (Array.isArray(scenicPlacements)) {
      for (let i = 0; i < scenicPlacements.length; i++) {
        const p = scenicPlacements[i];
        if (!p || !Array.isArray(p.walkableSurfaces) || p.walkableSurfaces.length === 0) continue;
        const r = (p.footprintRadius || 12) + 1.0;
        const entry = {
          x: p.x,
          y: p.y,
          z: p.z,
          r,
          cosNeg: Math.cos(-p.yaw),
          sinNeg: Math.sin(-p.yaw),
          surfaces: p.walkableSurfaces,
        };
        this._insertIntoBuckets(p.x - r, p.x + r, p.z - r, p.z + r, 'scenic', entry);
      }
    }

    // 4. Hostile Dark Strongholds (currently loaded sites with walkableSurfaces)
    const loadedHostile = dir?.hostileDomainDirector?.loadedSites;
    if (loadedHostile && typeof loadedHostile.values === 'function') {
      for (const rec of loadedHostile.values()) {
        const site = rec?.site;
        const surfaces = rec?.meshGroup?.userData?.walkableSurfaces;
        if (!site || !Array.isArray(surfaces) || surfaces.length === 0) continue;
        const r = (site.footprintRadius || 16) + 2.0;
        const entry = {
          x: site.x,
          y: site.y,
          z: site.z,
          r,
          cosNeg: Math.cos(-site.yawRad),
          sinNeg: Math.sin(-site.yawRad),
          surfaces,
        };
        this._insertIntoBuckets(site.x - r, site.x + r, site.z - r, site.z + r, 'hostile', entry);
      }
    }

    // 5. Neutral Faction Enclaves (currently loaded enclaves with walkableSurfaces)
    const loadedNeutral = dir?.neutralEnclaveDirector?.loadedEnclaves;
    if (loadedNeutral && typeof loadedNeutral.values === 'function') {
      for (const rec of loadedNeutral.values()) {
        const record = rec?.record;
        const surfaces = rec?.meshGroup?.userData?.walkableSurfaces;
        if (!record || !Array.isArray(surfaces) || surfaces.length === 0) continue;
        const sx = Number(record.spanX) || 24;
        const sz = Number(record.spanZ) || 24;
        const entry = {
          x: record.x,
          y: record.y,
          z: record.z,
          spanX: sx,
          spanZ: sz,
          cosNeg: Math.cos(-record.yawRad),
          sinNeg: Math.sin(-record.yawRad),
          surfaces,
        };
        this._insertIntoBuckets(record.x - sx, record.x + sx, record.z - sz, record.z + sz, 'neutral', entry);
      }
    }

    // 6. Grounded Fishing Piers & Royal Griffon Roost Perch Decks
    const piers = dir?._groundedFishingPierSpots;
    if (Array.isArray(piers)) {
      for (let i = 0; i < piers.length; i++) {
        const sp = piers[i];
        if (!sp) continue;
        const r = sp.deckRadiusM || 3.6;
        const entry = { x: sp.x, z: sp.z, rSq: r * r, y: sp.deckWalkableY, order: i };
        this._insertIntoBuckets(sp.x - r, sp.x + r, sp.z - r, sp.z + r, 'piers', entry);
      }
    }
    const roosts = dir?._groundedGriffonRoosts;
    if (Array.isArray(roosts)) {
      const baseOrder = Array.isArray(piers) ? piers.length : 0;
      for (let i = 0; i < roosts.length; i++) {
        const gr = roosts[i];
        if (!gr) continue;
        const r = gr.perchRadiusM || 1.65;
        const entry = { x: gr.x, z: gr.z, rSq: r * r, y: gr.perchDeckY, order: baseOrder + i };
        this._insertIntoBuckets(gr.x - r, gr.x + r, gr.z - r, gr.z + r, 'piers', entry);
      }
    }

    // 7. Geological Wonders (unwrap Proxy once per index rebuild and bin each floor AABB!)
    const wonders = this._wondersSource || dir?.wonders;
    if (wonders && typeof wonders.length === 'number') {
      const len = wonders.length;
      for (let i = 0; i < len; i++) {
        const w = wonders[i];
        const floors = w?.floors;
        if (!w || !Array.isArray(floors) || floors.length === 0) continue;
        for (let j = 0; j < floors.length; j++) {
          const fl = floors[j];
          if (!fl) continue;
          this._insertIntoBuckets(fl.minX, fl.maxX, fl.minZ, fl.maxZ, 'wonderFloors', fl);
        }
      }
    }

    // 8. Procedural Roadside POI Decks
    const pois = dir?.proceduralRoadside?.pois;
    if (Array.isArray(pois)) {
      for (let i = 0; i < pois.length; i++) {
        const p = pois[i];
        if (!p || !p.deckOffset) continue;
        const r = Number(p.footprintRadius) || 5.0;
        const entry = {
          x: p.x,
          y: p.y,
          z: p.z,
          r,
          cosNeg: Math.cos(-p.yaw),
          sinNeg: Math.sin(-p.yaw),
          deckOffset: p.deckOffset,
        };
        this._insertIntoBuckets(p.x - r, p.x + r, p.z - r, p.z + r, 'pois', entry);
      }
    }

    // 9. Custom registered structures (for dynamic structures and standalone unit tests)
    for (const custom of this._customStructures.values()) {
      for (let i = 0; i < custom.floors.length; i++) {
        const fl = custom.floors[i];
        this._insertIntoBuckets(fl.minX, fl.maxX, fl.minZ, fl.maxZ, 'custom', {
          kind: custom.kind,
          minX: fl.minX,
          maxX: fl.maxX,
          minZ: fl.minZ,
          maxZ: fl.maxZ,
          y: fl.y,
        });
      }
    }

    this._structureIndexDirty = false;
    this._indexedAtRevision = this.revision;
    this._structureRebuildCount += 1;
  }

  _ensureStructureIndexFresh() {
    if (this._structureIndexDirty) {
      this.rebuildStructureIndex();
    }
  }

  /**
   * Retrieve or allocate a 16m Chunk cell (64x64 @ 0.25m resolution).
   * @param {number} cx
   * @param {number} cz
   */
  getOrCreateChunkGrid(cx, cz) {
    const key = packGridCoord(cx, cz);
    let chunk = this._chunks.get(key);
    if (chunk && chunk.revision === this._terrainGridRevision) {
      return chunk;
    }

    if (this._chunks.size >= this._maxCachedChunks) {
      const oldestKey = this._chunks.keys().next().value;
      if (oldestKey !== undefined) {
        this._chunks.delete(oldestKey);
      }
    }

    chunk = {
      cx,
      cz,
      revision: this._terrainGridRevision,
      terrainY: new Float32Array(SPATIAL_CELLS_PER_CHUNK),
      terrain: new Int16Array(SPATIAL_CELLS_PER_CHUNK),
      bridgeY: null,
      flags: new Uint8Array(SPATIAL_CELLS_PER_CHUNK),
      populatedCount: 0,
    };
    this._chunks.set(key, chunk);
    return chunk;
  }

  _isChunkLoadedNearField(cx, cz) {
    const loaded = this.director?.chunkStreamer?.loadedChunks;
    if (!loaded || typeof loaded.has !== 'function') return false;
    return loaded.has(`${cx},${cz}`);
  }

  _shouldMaterializeDenseChunk(cx, cz) {
    const key = packGridCoord(cx, cz);
    const existing = this._chunks.get(key);
    if (existing && existing.revision === this._terrainGridRevision) return true;
    if (this._densePromotionThreshold <= 1 || this._isChunkLoadedNearField(cx, cz)) return true;
    const nextTouches = (this._chunkTouchCounts.get(key) || 0) + 1;
    this._chunkTouchCounts.set(key, nextTouches);
    return nextTouches >= this._densePromotionThreshold;
  }

  _sampleBaseTerrainDirect(qx, qz, refYQ, hasRef) {
    const wx = qx * SPATIAL_CELL_SIZE_M;
    const wz = qz * SPATIAL_CELL_SIZE_M;
    this._terrainCellComputations += 1;
    if (this.macroGraph && typeof this.macroGraph.sampleMacro === 'function') {
      const s = this.macroGraph.sampleMacro(wx, wz);
      const groundY = s.isWater ? s.waterY : s.height;
      if (s.bridgeY !== null && s.bridgeY !== undefined && Number.isFinite(s.bridgeY)) {
        if (hasRef && Math.abs(refYQ - groundY) + 0.6 < Math.abs(refYQ - s.bridgeY)) {
          return groundY;
        }
        return s.bridgeY;
      }
      return groundY;
    }
    if (this._rawGetWalkableY) {
      return Number(this._rawGetWalkableY(wx, wz, hasRef ? refYQ : null)) || 0;
    }
    return 0;
  }

  _sampleBaseWalkableDirect(qx, qz, refYQ, hasRef) {
    const wx = qx * SPATIAL_CELL_SIZE_M;
    const wz = qz * SPATIAL_CELL_SIZE_M;
    this._terrainCellComputations += 1;
    if (this.macroGraph && typeof this.macroGraph.sampleMacro === 'function') {
      const s = this.macroGraph.sampleMacro(wx, wz);
      const hasBridge = s.bridgeY !== null && s.bridgeY !== undefined && Number.isFinite(s.bridgeY);
      const onBridge =
        hasBridge && (!hasRef || Math.abs(refYQ - s.bridgeY) <= Math.abs(refYQ - s.height) + 0.6);
      const y = onBridge ? s.bridgeY : s.height;
      if (!onBridge) {
        if (s.isWaterfall) return false;
        if (s.isWater && s.waterY - s.height > 0.30) return false;
      }
      if (typeof this.macroGraph.isBlockedByWall === 'function' && this.macroGraph.isBlockedByWall(wx, wz, y)) {
        return false;
      }
      return true;
    }
    if (this._rawIsWalkable) {
      return Boolean(this._rawIsWalkable(wx, wz, hasRef ? refYQ : null));
    }
    return true;
  }

  /**
   * Populate a single 0.25m cell inside its 16m 64x64 chunk grid on first touch.
   */
  _ensureChunkCellPopulated(qx, qz) {
    const cx = qx >> 6;
    const cz = qz >> 6;
    const lx = qx & 63;
    const lz = qz & 63;
    const idx = (lz << 6) | lx;

    const chunk = this.getOrCreateChunkGrid(cx, cz);
    if ((chunk.flags[idx] & CELL_FLAG_POPULATED) !== 0) {
      return { chunk, idx };
    }

    const wx = qx * SPATIAL_CELL_SIZE_M;
    const wz = qz * SPATIAL_CELL_SIZE_M;
    let groundOrWaterY = 0;
    let bridgeY = Number.NaN;
    let flags = CELL_FLAG_POPULATED;

    if (this.macroGraph && typeof this.macroGraph.sampleMacro === 'function') {
      const s = this.macroGraph.sampleMacro(wx, wz);
      groundOrWaterY = s.isWater ? s.waterY : s.height;
      const blockedByWallAtGround =
        typeof this.macroGraph.isBlockedByWall === 'function'
          ? Boolean(this.macroGraph.isBlockedByWall(wx, wz, s.height))
          : false;
      const groundWalkable =
        !s.isWaterfall && !(s.isWater && s.waterY - s.height > 0.30) && !blockedByWallAtGround;
      if (groundWalkable) {
        flags |= CELL_FLAG_BASE_WALKABLE_NO_BRIDGE;
      }
      if (s.bridgeY !== null && s.bridgeY !== undefined && Number.isFinite(s.bridgeY)) {
        bridgeY = s.bridgeY;
        flags |= CELL_FLAG_HAS_MACRO_BRIDGE;
        if (
          typeof this.macroGraph.isBlockedByWall === 'function' &&
          this.macroGraph.isBlockedByWall(wx, wz, s.bridgeY)
        ) {
          flags |= CELL_FLAG_BRIDGE_BLOCKED_WALL;
        }
      }
    } else if (this._rawGetWalkableY) {
      groundOrWaterY = Number(this._rawGetWalkableY(wx, wz, null)) || 0;
      const walkable = this._rawIsWalkable ? Boolean(this._rawIsWalkable(wx, wz, null)) : true;
      if (walkable) {
        flags |= CELL_FLAG_BASE_WALKABLE_NO_BRIDGE;
      }
    }

    chunk.terrainY[idx] = groundOrWaterY;
    chunk.terrain[idx] = clamp(Math.round(groundOrWaterY * 100), -32767, 32767);
    if (!Number.isNaN(bridgeY)) {
      if (!chunk.bridgeY) {
        chunk.bridgeY = new Float32Array(SPATIAL_CELLS_PER_CHUNK);
        chunk.bridgeY.fill(Number.NaN);
      }
      chunk.bridgeY[idx] = bridgeY;
    }
    chunk.flags[idx] = flags;
    chunk.populatedCount += 1;
    this._terrainCellComputations += 1;

    return { chunk, idx };
  }

  /**
   * Pre-populate all 64x64 (4,096) 0.25m cells of a 16m chunk.
   * @param {number} cx
   * @param {number} cz
   */
  primeChunk(cx, cz) {
    const baseQx = cx << 6;
    const baseQz = cz << 6;
    for (let lz = 0; lz < SPATIAL_GRID_RES; lz++) {
      const qz = baseQz + lz;
      for (let lx = 0; lx < SPATIAL_GRID_RES; lx++) {
        this._ensureChunkCellPopulated(baseQx + lx, qz);
      }
    }
    return this.getOrCreateChunkGrid(cx, cz);
  }

  _evalBaseTerrainFromCell(chunk, idx, refY, hasRef) {
    const flags = chunk.flags[idx];
    const groundY = chunk.terrainY[idx];
    if ((flags & CELL_FLAG_HAS_MACRO_BRIDGE) !== 0 && chunk.bridgeY) {
      const bY = chunk.bridgeY[idx];
      if (hasRef && Math.abs(refY - groundY) + 0.6 < Math.abs(refY - bY)) {
        return groundY;
      }
      return bY;
    }
    return groundY;
  }

  _evalBaseWalkableFromCell(chunk, idx, refY, hasRef, wx, wz) {
    if (!this.macroGraph && this._rawIsWalkable) {
      return Boolean(this._rawIsWalkable(wx, wz, hasRef ? refY : null));
    }
    const flags = chunk.flags[idx];
    if ((flags & CELL_FLAG_HAS_MACRO_BRIDGE) !== 0 && chunk.bridgeY) {
      const bY = chunk.bridgeY[idx];
      const groundY = chunk.terrainY[idx];
      const onBridge = !hasRef || Math.abs(refY - bY) <= Math.abs(refY - groundY) + 0.6;
      if (onBridge) {
        return (flags & CELL_FLAG_BRIDGE_BLOCKED_WALL) === 0;
      }
    }
    return (flags & CELL_FLAG_BASE_WALKABLE_NO_BRIDGE) !== 0;
  }

  _hashSlot(qx, qz, dom, floorHint) {
    let h = Math.imul(qx, 0x9e3779b1);
    h = Math.imul(h ^ qz, 0x85ebca6b);
    h = Math.imul(h ^ dom, 0xc2b2ae35);
    h = Math.imul(h ^ floorHint, 0x27d4eb2f);
    h ^= h >>> 16;
    return h & this._cacheMask;
  }

  _findCacheSlot(baseSlot, qx, qz, dom, floorHint, rev) {
    const mask = this._cacheMask;
    const kRev = this._keyRevision;
    const kQx = this._keyQx;
    const kQz = this._keyQz;
    const kDom = this._keyDomain;
    const kFl = this._keyFloorHint;

    for (let p = 0; p < 4; p++) {
      const slot = (baseSlot + p) & mask;
      if (
        kRev[slot] === rev &&
        kQx[slot] === qx &&
        kQz[slot] === qz &&
        kDom[slot] === dom &&
        kFl[slot] === floorHint
      ) {
        return slot;
      }
    }
    return -1;
  }

  _allocCacheSlot(baseSlot, qx, qz, dom, floorHint, rev) {
    const mask = this._cacheMask;
    const kRev = this._keyRevision;
    let targetSlot = baseSlot;
    for (let p = 0; p < 4; p++) {
      const slot = (baseSlot + p) & mask;
      if (kRev[slot] !== rev) {
        targetSlot = slot;
        break;
      }
      if (p === 3) {
        targetSlot = (baseSlot + ((this._heightMisses + this._walkableMisses) & 3)) & mask;
      }
    }

    this._keyQx[targetSlot] = qx;
    this._keyQz[targetSlot] = qz;
    this._keyDomain[targetSlot] = dom;
    this._keyFloorHint[targetSlot] = floorHint;
    this._keyRevision[targetSlot] = rev;
    this._hasValY[targetSlot] = 0;
    this._valWalkable[targetSlot] = -1;
    return targetSlot;
  }

  _evaluateBucketStructuresY(bucket, wx, wz, refY, hasRef, baseTerrainY) {
    let complexY = null;
    if (bucket.complexes) {
      let bestDist = Infinity;
      for (let i = 0; i < bucket.complexes.length; i++) {
        const y = evaluateComplexAt(bucket.complexes[i], wx, wz, refY, hasRef);
        if (y === null) continue;
        if (!hasRef) {
          if (complexY === null || y > complexY) complexY = y;
        } else {
          const d = Math.abs(y - refY);
          if (d < bestDist) {
            bestDist = d;
            complexY = y;
          }
        }
      }
    }

    let kingdomY = null;
    if (bucket.kingdomFloors) {
      for (let i = 0; i < bucket.kingdomFloors.length; i++) {
        const fl = bucket.kingdomFloors[i];
        if (wx >= fl.minX && wx <= fl.maxX && wz >= fl.minZ && wz <= fl.maxZ) {
          if (kingdomY === null || fl.y > kingdomY) kingdomY = fl.y;
        }
      }
    }

    let scenicY = null;
    if (bucket.scenic) {
      let bestDiff = Infinity;
      for (let i = 0; i < bucket.scenic.length; i++) {
        const p = bucket.scenic[i];
        const dx = wx - p.x;
        const dz = wz - p.z;
        if (Math.abs(dx) > p.r || Math.abs(dz) > p.r) continue;
        const lx = dx * p.cosNeg + dz * p.sinNeg;
        const lz = -dx * p.sinNeg + dz * p.cosNeg;
        const surfs = p.surfaces;
        for (let s = 0; s < surfs.length; s++) {
          const sf = surfs[s];
          if (lx >= sf.minX && lx <= sf.maxX && lz >= sf.minZ && lz <= sf.maxZ) {
            const deckY = p.y + sf.dy;
            if (!hasRef) {
              if (scenicY === null || deckY > scenicY) scenicY = deckY;
            } else {
              const diff = Math.abs(deckY - refY);
              if (diff < bestDiff) {
                bestDiff = diff;
                scenicY = deckY;
              }
            }
          }
        }
      }
    }

    let hostileY = null;
    if (bucket.hostile) {
      for (let i = 0; i < bucket.hostile.length; i++) {
        const st = bucket.hostile[i];
        const dx = wx - st.x;
        const dz = wz - st.z;
        if (Math.abs(dx) > st.r || Math.abs(dz) > st.r) continue;
        const lx = dx * st.cosNeg + dz * st.sinNeg;
        const lz = -dx * st.sinNeg + dz * st.cosNeg;
        const surfs = st.surfaces;
        for (let s = 0; s < surfs.length; s++) {
          const sf = surfs[s];
          if (lx >= sf.minX && lx <= sf.maxX && lz >= sf.minZ && lz <= sf.maxZ) {
            const wy = st.y + sf.y;
            if (hostileY === null || wy > hostileY) hostileY = wy;
          }
        }
      }
    }

    let neutralY = null;
    if (bucket.neutral) {
      for (let i = 0; i < bucket.neutral.length; i++) {
        const ne = bucket.neutral[i];
        const dx = wx - ne.x;
        const dz = wz - ne.z;
        if (Math.abs(dx) > ne.spanX || Math.abs(dz) > ne.spanZ) continue;
        const lx = dx * ne.cosNeg + dz * ne.sinNeg;
        const lz = -dx * ne.sinNeg + dz * ne.cosNeg;
        const surfs = ne.surfaces;
        for (let s = 0; s < surfs.length; s++) {
          const sf = surfs[s];
          if (lx >= sf.minX && lx <= sf.maxX && lz >= sf.minZ && lz <= sf.maxZ) {
            const wy = ne.y + sf.y;
            if (neutralY === null || wy > neutralY) neutralY = wy;
          }
        }
      }
    }

    let pierDeckY = null;
    if (bucket.piers) {
      let bestOrder = Infinity;
      for (let i = 0; i < bucket.piers.length; i++) {
        const sp = bucket.piers[i];
        const dx = wx - sp.x;
        const dz = wz - sp.z;
        if (dx * dx + dz * dz <= sp.rSq && sp.order < bestOrder) {
          bestOrder = sp.order;
          pierDeckY = sp.y;
        }
      }
    }

    let wonderY = null;
    if (bucket.wonderFloors) {
      let bestDist = Infinity;
      for (let i = 0; i < bucket.wonderFloors.length; i++) {
        const fl = bucket.wonderFloors[i];
        if (wx >= fl.minX && wx <= fl.maxX && wz >= fl.minZ && wz <= fl.maxZ) {
          if (!hasRef) {
            if (wonderY === null || fl.y > wonderY) wonderY = fl.y;
          } else {
            const d = Math.abs(fl.y - refY);
            if (d < bestDist) {
              bestDist = d;
              wonderY = fl.y;
            }
          }
        }
      }
    }

    let poiDeckY = null;
    if (bucket.pois) {
      let bestDelta = Infinity;
      for (let i = 0; i < bucket.pois.length; i++) {
        const p = bucket.pois[i];
        const dx = wx - p.x;
        const dz = wz - p.z;
        if (Math.abs(dx) > p.r || Math.abs(dz) > p.r) continue;
        // Note exact ProceduralRoadsideDirector3D rotation sign convention:
        const lx = dx * p.cosNeg - dz * p.sinNeg;
        const lz = dx * p.sinNeg + dz * p.cosNeg;
        const d = p.deckOffset;
        if (lx >= d.minX && lx <= d.maxX && lz >= d.minZ && lz <= d.maxZ) {
          const deckY = p.y + d.dy;
          if (!hasRef) {
            if (poiDeckY === null || deckY > poiDeckY) poiDeckY = deckY;
          } else {
            const diff = Math.abs(deckY - refY);
            if (diff < bestDelta) {
              bestDelta = diff;
              poiDeckY = deckY;
            }
          }
        }
      }
    }

    if (bucket.custom) {
      let customBestDist = Infinity;
      for (let i = 0; i < bucket.custom.length; i++) {
        const cf = bucket.custom[i];
        if (wx >= cf.minX && wx <= cf.maxX && wz >= cf.minZ && wz <= cf.maxZ) {
          if (!hasRef) {
            if (complexY === null || cf.y > complexY) complexY = cf.y;
          } else {
            const d = Math.abs(cf.y - refY);
            if (d < customBestDist) {
              customBestDist = d;
              complexY = cf.y;
            }
          }
        }
      }
    }

    if (
      complexY === null &&
      kingdomY === null &&
      scenicY === null &&
      hostileY === null &&
      neutralY === null &&
      pierDeckY === null &&
      wonderY === null &&
      poiDeckY === null
    ) {
      return { hasStructureHit: false, y: baseTerrainY };
    }

    if (!hasRef) {
      let best = baseTerrainY;
      if (complexY !== null) best = complexY;
      if (kingdomY !== null && (complexY === null || kingdomY > best)) best = kingdomY;
      if (scenicY !== null && scenicY > best) best = scenicY;
      if (hostileY !== null && hostileY > best) best = hostileY;
      if (neutralY !== null && neutralY > best) best = neutralY;
      if (pierDeckY !== null && pierDeckY > best) best = pierDeckY;
      if (wonderY !== null && (complexY === null || wonderY > best)) best = wonderY;
      if (poiDeckY !== null && poiDeckY > best) best = poiDeckY;
      return { hasStructureHit: true, y: best };
    }

    let bestY = null;
    let bestDelta = Infinity;
    const consider = (candY) => {
      if (candY === null) return;
      const d = Math.abs(candY - refY);
      if (d < bestDelta) {
        bestDelta = d;
        bestY = candY;
      }
    };
    consider(complexY);
    consider(kingdomY);
    consider(scenicY);
    consider(hostileY);
    consider(neutralY);
    consider(pierDeckY);
    consider(wonderY);
    consider(poiDeckY);

    const dBase = Math.abs(baseTerrainY - refY);
    if (
      dBase + 0.35 < bestDelta &&
      complexY === null &&
      kingdomY === null &&
      scenicY === null &&
      hostileY === null &&
      neutralY === null &&
      pierDeckY === null
    ) {
      return { hasStructureHit: true, y: baseTerrainY };
    }

    return { hasStructureHit: true, y: bestY };
  }

  /**
   * Resolve walkable elevation at (wx, wz) with full multi-story referenceY candidate semantics,
   * backed by the 5-tuple (quantizedX, quantizedZ, domainId, floorHint, revision) cache,
   * 16m 64x64 0.25m chunk grids, and 8m structure spatial hash.
   *
   * @param {number} wx
   * @param {number} wz
   * @param {number | null} [refY=null]
   * @param {number} [domainId=0]
   * @returns {number}
   */
  getWalkableY(wx, wz, refY = null, domainId = SPATIAL_DOMAIN_IDS.OVERWORLD) {
    const qx = this.quantizeCoord(wx);
    const qz = this.quantizeCoord(wz);
    const dom = domainId | 0;
    const hasRef = typeof refY === 'number' && Number.isFinite(refY);
    const floorHint = hasRef ? Math.round(refY * SPATIAL_INV_CELL_SIZE) : NO_FLOOR_HINT;
    const rev = this.revision >>> 0;

    const baseSlot = this._hashSlot(qx, qz, dom, floorHint);
    let slot = this._findCacheSlot(baseSlot, qx, qz, dom, floorHint, rev);
    if (slot !== -1 && this._hasValY[slot] === 1) {
      this._heightHits += 1;
      return this._valY[slot];
    }

    this._heightMisses += 1;
    this._ensureStructureIndexFresh();

    const wxQ = qx * SPATIAL_CELL_SIZE_M;
    const wzQ = qz * SPATIAL_CELL_SIZE_M;
    const refYQ = hasRef ? floorHint * SPATIAL_CELL_SIZE_M : null;

    let baseTerrainY;
    if (this._shouldMaterializeDenseChunk(qx >> 6, qz >> 6)) {
      const { chunk, idx } = this._ensureChunkCellPopulated(qx, qz);
      baseTerrainY = this._evalBaseTerrainFromCell(chunk, idx, refYQ, hasRef);
    } else {
      baseTerrainY = this._sampleBaseTerrainDirect(qx, qz, refYQ, hasRef);
    }

    // 8m spatial bucket lookup: 32 * 0.25m = 8m -> qx >> 5, qz >> 5
    const bx = qx >> 5;
    const bz = qz >> 5;
    const bucket = this._structureBuckets.get(packGridCoord(bx, bz));

    let resolvedY = baseTerrainY;
    let structureWalkable = false;

    if (!bucket) {
      this._emptyBucketFastPaths += 1;
    } else {
      this._structureBucketHits += 1;
      const evalRes = this._evaluateBucketStructuresY(bucket, wxQ, wzQ, refYQ, hasRef, baseTerrainY);
      resolvedY = evalRes.y;
      structureWalkable = evalRes.hasStructureHit;
    }

    if (slot === -1) {
      slot = this._allocCacheSlot(baseSlot, qx, qz, dom, floorHint, rev);
    }
    this._valY[slot] = resolvedY;
    this._hasValY[slot] = 1;
    if (structureWalkable) {
      this._valWalkable[slot] = 1;
    }

    return resolvedY;
  }

  /**
   * Resolve walkability at (wx, wz) using the shared 5-tuple cache + 8m structure hash + 16m chunk grid.
   *
   * @param {number} wx
   * @param {number} wz
   * @param {number | null} [refY=null]
   * @param {number} [domainId=0]
   * @returns {boolean}
   */
  isWalkable(wx, wz, refY = null, domainId = SPATIAL_DOMAIN_IDS.OVERWORLD) {
    const qx = this.quantizeCoord(wx);
    const qz = this.quantizeCoord(wz);
    const dom = domainId | 0;
    const hasRef = typeof refY === 'number' && Number.isFinite(refY);
    const floorHint = hasRef ? Math.round(refY * SPATIAL_INV_CELL_SIZE) : NO_FLOOR_HINT;
    const rev = this.revision >>> 0;

    const baseSlot = this._hashSlot(qx, qz, dom, floorHint);
    let slot = this._findCacheSlot(baseSlot, qx, qz, dom, floorHint, rev);
    if (slot !== -1 && this._valWalkable[slot] !== -1) {
      this._walkableHits += 1;
      return this._valWalkable[slot] === 1;
    }

    this._walkableMisses += 1;
    this._ensureStructureIndexFresh();

    const wxQ = qx * SPATIAL_CELL_SIZE_M;
    const wzQ = qz * SPATIAL_CELL_SIZE_M;
    const refYQ = hasRef ? floorHint * SPATIAL_CELL_SIZE_M : null;

    const useDense = this._shouldMaterializeDenseChunk(qx >> 6, qz >> 6);
    const denseEntry = useDense ? this._ensureChunkCellPopulated(qx, qz) : null;

    const bx = qx >> 5;
    const bz = qz >> 5;
    const bucket = this._structureBuckets.get(packGridCoord(bx, bz));

    let walkable = false;
    if (bucket) {
      let baseTerrainY;
      let preSampled = null;
      if (denseEntry) {
        baseTerrainY = this._evalBaseTerrainFromCell(denseEntry.chunk, denseEntry.idx, refYQ, hasRef);
      } else if (this.macroGraph && typeof this.macroGraph.sampleMacro === 'function') {
        this._terrainCellComputations += 1;
        preSampled = this.macroGraph.sampleMacro(wxQ, wzQ);
        const groundY = preSampled.isWater ? preSampled.waterY : preSampled.height;
        if (preSampled.bridgeY !== null && preSampled.bridgeY !== undefined && Number.isFinite(preSampled.bridgeY)) {
          baseTerrainY = hasRef && Math.abs(refYQ - groundY) + 0.6 < Math.abs(refYQ - preSampled.bridgeY)
            ? groundY
            : preSampled.bridgeY;
        } else {
          baseTerrainY = groundY;
        }
      } else {
        baseTerrainY = this._sampleBaseTerrainDirect(qx, qz, refYQ, hasRef);
      }
      const evalRes = this._evaluateBucketStructuresY(bucket, wxQ, wzQ, refYQ, hasRef, baseTerrainY);
      if (evalRes.hasStructureHit) {
        walkable = true;
      } else if (denseEntry) {
        walkable = this._evalBaseWalkableFromCell(denseEntry.chunk, denseEntry.idx, refYQ, hasRef, wxQ, wzQ);
      } else if (preSampled) {
        const hasBridge = preSampled.bridgeY !== null && preSampled.bridgeY !== undefined && Number.isFinite(preSampled.bridgeY);
        const onBridge =
          hasBridge && (!hasRef || Math.abs(refYQ - preSampled.bridgeY) <= Math.abs(refYQ - preSampled.height) + 0.6);
        const y = onBridge ? preSampled.bridgeY : preSampled.height;
        if (!onBridge && (preSampled.isWaterfall || (preSampled.isWater && preSampled.waterY - preSampled.height > 0.30))) {
          walkable = false;
        } else if (typeof this.macroGraph.isBlockedByWall === 'function' && this.macroGraph.isBlockedByWall(wxQ, wzQ, y)) {
          walkable = false;
        } else {
          walkable = true;
        }
      } else {
        walkable = this._sampleBaseWalkableDirect(qx, qz, refYQ, hasRef);
      }
    } else {
      walkable = denseEntry
        ? this._evalBaseWalkableFromCell(denseEntry.chunk, denseEntry.idx, refYQ, hasRef, wxQ, wzQ)
        : this._sampleBaseWalkableDirect(qx, qz, refYQ, hasRef);
    }

    if (slot === -1) {
      slot = this._allocCacheSlot(baseSlot, qx, qz, dom, floorHint, rev);
    }
    this._valWalkable[slot] = walkable ? 1 : 0;

    return walkable;
  }

  recordHeightHit() {
    this._heightHits += 1;
  }

  recordHeightMiss(computedTerrain = true) {
    this._heightMisses += 1;
    if (computedTerrain) this._terrainCellComputations += 1;
  }

  recordWalkableHit() {
    this._walkableHits += 1;
  }

  recordWalkableMiss(computedTerrain = true) {
    this._walkableMisses += 1;
    if (computedTerrain) this._terrainCellComputations += 1;
  }

  getMetrics() {
    const totalHeightQueries = this._heightHits + this._heightMisses;
    const totalWalkableQueries = this._walkableHits + this._walkableMisses;
    const totalQueries = totalHeightQueries + totalWalkableQueries;
    const totalHits = this._heightHits + this._walkableHits;

    return {
      revision: this.revision,
      terrainGridRevision: this._terrainGridRevision,
      cachedChunkCount: this._chunks.size,
      indexedStructureBuckets: this._structureBuckets.size,
      cacheSlots: this._cacheSlots,
      heightHits: this._heightHits,
      heightMisses: this._heightMisses,
      heightHitRate: totalHeightQueries > 0 ? this._heightHits / totalHeightQueries : 0,
      walkableHits: this._walkableHits,
      walkableMisses: this._walkableMisses,
      walkableHitRate: totalWalkableQueries > 0 ? this._walkableHits / totalWalkableQueries : 0,
      overallHitRate: totalQueries > 0 ? totalHits / totalQueries : 0,
      terrainCellComputations: this._terrainCellComputations,
      structureBucketHits: this._structureBucketHits,
      emptyBucketFastPaths: this._emptyBucketFastPaths,
      invalidationCount: this._invalidationCount,
      structureRebuildCount: this._structureRebuildCount,
    };
  }

  resetMetrics() {
    this._heightHits = 0;
    this._heightMisses = 0;
    this._walkableHits = 0;
    this._walkableMisses = 0;
    this._terrainCellComputations = 0;
    this._structureBucketHits = 0;
    this._emptyBucketFastPaths = 0;
  }

  dispose() {
    this._chunks.clear();
    this._chunkTouchCounts.clear();
    this._structureBuckets.clear();
    this._customStructures.clear();
    this._keyRevision.fill(0);
    this.director = null;
    this.macroGraph = null;
    this._rawGetWalkableY = null;
    this._rawIsWalkable = null;
    this._wondersSource = null;
    this._disposed = true;
  }
}

export default SpatialHeightCache;
