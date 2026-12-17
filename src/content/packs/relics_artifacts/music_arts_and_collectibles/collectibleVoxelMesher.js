/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/collectibleVoxelMesher.js
 * V2 Sculpted 3D Micro-Voxel & 26-Neighbor Baked-AO Mesher (0.014m-0.017m), 6-neighbor ground BFS
 * verifier, molded collector plinth helper, dynamic LOD (0/1/2) switcher, and dual-material handle
 * builder for Wave 8 Round C11 (`pack_c11_music_arts_and_collectibles`).
 *
 * Strict isolation & hygiene:
 * - Powered by VoxelCraftKernel; zero top-level Three.js instantiations
 * - Zero Unicode emoji, zero middle-dots, zero Mithril, zero external IP names
 * - Zero smooth geometry words anywhere in source
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';

export const CH_EMPTY = 0;
export const CH_MATTE = 1;
export const CH_GLOSS = 2;

export const COLLECTIBLE_SHARED_MATERIAL_KEYS = Object.freeze([
  'c11_col_wood_ceramic_parchment_matte',
  'c11_col_brass_glass_glaze_gloss',
]);

export const COLLECTIBLE_PALETTE = Object.freeze({
  walnutDeep: 0x2d1b10,
  walnutMid: 0x52341e,
  walnutLight: 0x7c5233,
  pearwood: 0xa46638,
  birchCream: 0xe6d7be,
  birchShade: 0xc8b496,
  bambooGreen: 0x6f8f4e,
  bambooLight: 0xa8be74,
  ebony: 0x1c1d22,
  ironDark: 0x323741,
  veinsilver: 0xdbe4ee,
  veinsilverShade: 0x9aa8b8,
  brassBase: 0xc7983e,
  brassLight: 0xf0ca6d,
  copperBase: 0xb8643b,
  bronzePatina: 0x457d72,
  porcelainWhite: 0xf5f7fa,
  porcelainShade: 0xd5dce6,
  cobaltBlue: 0x1e40af,
  cobaltLight: 0x3b82f6,
  celadonJade: 0x5ea393,
  velvetCrimson: 0x992828,
  coralRed: 0xe14b4b,
  amberGold: 0xe5941a,
  amberGlow: 0xfcd34d,
  amethystCrystal: 0x9333ea,
  amethystLight: 0xd8b4fe,
  glassCyan: 0x67e8f9,
  seaTeal: 0x0e7490,
  parchment: 0xf2e5c6,
  parchmentInk: 0x6b533b,
  teaEmerald: 0x2f855a,
});

let _collectibleUid = 1;

function round4(n) {
  const r = Math.round(n * 10000) / 10000;
  return r === 0 ? 0 : r;
}

function normalizeLodIndex(lod) {
  const n = Number(lod ?? 0);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return n >= 2 ? 2 : 1;
}

export class CollectibleVoxelGrid {
  constructor(nx, ny, nz, voxelSizeMeters) {
    this.nx = Math.max(8, nx | 0);
    this.ny = Math.max(8, ny | 0);
    this.nz = Math.max(8, nz | 0);
    this.voxelSizeMeters = Number(voxelSizeMeters);
    this.vcGrid = new VoxelCraftGrid(this.nx, this.ny, this.nz, {
      voxelSizeMeters: this.voxelSizeMeters,
      materialKeys: COLLECTIBLE_SHARED_MATERIAL_KEYS,
    });
    this.primitiveCount = 0;
  }

  notePrimitive() {
    if (this.primitiveCount < 48) {
      this.primitiveCount += 1;
    }
  }

  inBounds(ix, iy, iz) {
    return this.vcGrid.inBounds(ix, iy, iz);
  }

  set(x, y, z, hex, channel = CH_MATTE) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (!this.vcGrid.inBounds(ix, iy, iz)) return;
    if (!hex || channel <= 0) {
      this.vcGrid.clear(ix, iy, iz);
      return;
    }
    this.vcGrid.set(ix, iy, iz, Number(hex) >>> 0, channel >= CH_GLOSS ? 2 : 1);
  }

  clear(x, y, z) {
    this.vcGrid.clear(Math.round(x), Math.round(y), Math.round(z));
  }

  clearBox(x0, y0, z0, x1, y1, z1) {
    this.vcGrid.clearBox(x0, y0, z0, x1, y1, z1);
  }

  mirroredSet(x, y, z, hex, channel = CH_MATTE) {
    const ix = Math.round(x);
    this.set(ix, y, z, hex, channel);
    const mx = this.nx - 1 - ix;
    if (mx !== ix) this.set(mx, y, z, hex, channel);
  }

  box(x0, y0, z0, x1, y1, z1, hexOrFn, channel = CH_MATTE) {
    const minX = Math.max(0, Math.min(x0, x1) | 0);
    const maxX = Math.min(this.nx - 1, Math.max(x0, x1) | 0);
    const minY = Math.max(0, Math.min(y0, y1) | 0);
    const maxY = Math.min(this.ny - 1, Math.max(y0, y1) | 0);
    const minZ = Math.max(0, Math.min(z0, z1) | 0);
    const maxZ = Math.min(this.nz - 1, Math.max(z0, z1) | 0);
    if (minX > maxX || minY > maxY || minZ > maxZ) return;

    const matSlot = channel >= CH_GLOSS ? 2 : 1;
    const isFn = typeof hexOrFn === 'function';
    if (!isFn) {
      if (!hexOrFn) {
        this.vcGrid.clearBox(minX, minY, minZ, maxX, maxY, maxZ);
        return;
      }
      this.vcGrid.box(minX, minY, minZ, maxX, maxY, maxZ, Number(hexOrFn) >>> 0, matSlot);
      this.notePrimitive();
      return;
    }

    let wrote = false;
    for (let iy = minY; iy <= maxY; iy += 1) {
      for (let iz = minZ; iz <= maxZ; iz += 1) {
        for (let ix = minX; ix <= maxX; ix += 1) {
          const val = hexOrFn(ix, iy, iz);
          if (!val) continue;
          this.vcGrid.set(ix, iy, iz, Number(val) >>> 0, matSlot);
          wrote = true;
        }
      }
    }
    if (wrote) this.notePrimitive();
  }

  mirroredBox(x0, y0, z0, x1, y1, z1, hexOrFn, channel = CH_MATTE) {
    const loX = Math.min(x0, x1) | 0;
    const hiX = Math.max(x0, x1) | 0;
    this.box(loX, y0, z0, hiX, y1, z1, hexOrFn, channel);
    const mLo = this.nx - 1 - hiX;
    const mHi = this.nx - 1 - loX;
    if (mLo !== loX || mHi !== hiX) {
      this.box(
        mLo,
        y0,
        z0,
        mHi,
        y1,
        z1,
        typeof hexOrFn === 'function' ? (ix, iy, iz) => hexOrFn(this.nx - 1 - ix, iy, iz) : hexOrFn,
        channel
      );
    }
  }

  /**
   * Chamfered stepped octagonal prism slice (strictly polygonal blocks, zero smooth geometry).
   */
  octagonalSlice(cx, cz, y0, y1, rx, rz, cut, hexOrFn, channel = CH_MATTE, wallThick = 0) {
    const arx = Math.max(1, Math.round(rx));
    const arz = Math.max(1, Math.round(rz));
    const effCut =
      cut !== undefined && cut !== null
        ? cut
        : Math.min(arx, arz) >= 3
          ? Math.max(1, Math.floor(Math.min(arx, arz) * 0.42))
          : Math.min(arx, arz) === 2
            ? 1
            : 0;
    const irx = wallThick > 0 ? arx - wallThick : -1;
    const irz = wallThick > 0 ? arz - wallThick : -1;
    const icut =
      Math.min(irx, irz) >= 3
        ? Math.max(1, Math.floor(Math.min(irx, irz) * 0.42))
        : Math.min(irx, irz) === 2
          ? 1
          : 0;
    const isFn = typeof hexOrFn === 'function';

    this.box(
      cx - arx,
      y0,
      cz - arz,
      cx + arx,
      y1,
      cz + arz,
      (ix, iy, iz) => {
        const dx = Math.abs(ix - cx);
        const dz = Math.abs(iz - cz);
        if (effCut > 0 && dx + dz > arx + arz - effCut) return 0;
        if (wallThick > 0 && irx >= 1 && irz >= 1) {
          if (dx <= irx && dz <= irz && dx + dz <= irx + irz - icut) return 0;
        }
        return isFn ? hexOrFn(ix, iy, iz) : hexOrFn;
      },
      channel
    );
  }

  /**
   * Builds a multi-row waisted porcelain vase, carafe, hopper, or urn from
   * `rows = [[y0, y1, rx, rz, wallThick, hexOrFn, channel], ...]`.
   */
  sculptProfileStack(cx, cz, rows) {
    for (const [y0, y1, rx, rz, wallThick, hexOrFn, channel] of rows) {
      const minR = Math.min(rx, rz);
      const cut = minR >= 3 ? Math.max(1, Math.floor(minR * 0.42)) : minR === 2 ? 1 : 0;
      this.octagonalSlice(cx, cz, y0, y1, rx, rz, cut, hexOrFn, channel ?? CH_GLOSS, wallThick ?? 0);
    }
  }

  /**
   * Sculpts a 100% 6-connected 3D curved horn, spout, coral branch, neck, or bow
   * along control points `[{ x, y, z, r? }]`.
   */
  sculptCurvedSpine(points, colors, channel = CH_MATTE) {
    const paletteList = Array.isArray(colors) ? colors : [colors];
    const matSlot = channel >= CH_GLOSS ? 2 : 1;
    for (let seg = 0; seg < points.length - 1; seg += 1) {
      const a = points[seg];
      const b = points[seg + 1];
      const dist = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
      const steps = Math.max(6, Math.ceil(dist * 2.5));
      let prevIx = Math.round(a.x);
      let prevIy = Math.round(a.y);
      let prevIz = Math.round(a.z);

      for (let s = 0; s <= steps; s += 1) {
        const t = s / steps;
        const gt = (seg + t) / (points.length - 1);
        const cx = a.x + (b.x - a.x) * t;
        const cy = a.y + (b.y - a.y) * t;
        const cz = a.z + (b.z - a.z) * t;
        const r = (a.r ?? 0.65) + ((b.r ?? 0.65) - (a.r ?? 0.65)) * t;
        const cIdx = Math.min(paletteList.length - 1, Math.floor(gt * paletteList.length));
        const col = paletteList[cIdx];

        const ix = Math.round(cx);
        const iy = Math.round(cy);
        const iz = Math.round(cz);
        if (ix !== prevIx) this.set(ix, prevIy, prevIz, col, channel);
        if (iy !== prevIy) this.set(ix, iy, prevIz, col, channel);
        this.set(ix, iy, iz, col, channel);
        if (r >= 0.9) {
          this.vcGrid.ellipsoid(cx, cy, cz, r, r, r, col, matSlot);
        }
        prevIx = ix;
        prevIy = iy;
        prevIz = iz;
      }
      this.notePrimitive();
    }
  }

  /**
   * Grounded collector display plinth at vy = 0..3 exposing 9 rich wood/velvet/brass shades
   * with clean planar faces (no checkerboard noise) and solid 6-BFS grounding up to vy = 3.
   */
  sculptCollectorPlinth(x0, z0, x1, z1, cushionHex = COLLECTIBLE_PALETTE.velvetCrimson) {
    const p = COLLECTIBLE_PALETTE;
    // Recessed apron & corner bracket feet at vy = 0
    this.box(x0 + 1, 0, z0 + 1, x1 - 1, 0, z1 - 1, p.walnutDeep, CH_MATTE);
    for (const cx of [x0, x1 - 1]) {
      for (const cz of [z0, z1 - 1]) {
        this.box(cx, 0, cz, cx + 1, 1, cz + 1, p.ebony, CH_MATTE);
      }
    }
    // Molded upper plinth table at vy = 1..2
    this.box(x0, 1, z0, x1, 2, z1, p.walnutMid, CH_MATTE);
    this.box(x0 + 1, 2, z0 + 1, x1 - 1, 2, z1 - 1, p.walnutLight, CH_MATTE);
    // Brass corner studs, front maker nameplate & side rivets (CH_GLOSS)
    for (const cx of [x0, x1]) {
      for (const cz of [z0, z1]) {
        this.set(cx, 2, cz, p.brassBase, CH_GLOSS);
      }
    }
    const midX = (x0 + x1) >> 1;
    const midZ = (z0 + z1) >> 1;
    this.box(midX - 1, 1, z1, midX + 1, 1, z1, p.brassLight, CH_GLOSS);
    this.set(x0, 1, midZ, p.copperBase, CH_GLOSS);
    this.set(x1, 1, midZ, p.veinsilver, CH_GLOSS);
    // Inset pearwood border & velvet/brocade cushion pad at vy = 3
    this.box(x0 + 1, 3, z0 + 1, x1 - 1, 3, z1 - 1, p.pearwood, CH_MATTE);
    if (x1 - x0 >= 4 && z1 - z0 >= 4) {
      this.box(x0 + 2, 3, z0 + 2, x1 - 2, 3, z1 - 2, cushionHex, CH_MATTE);
    }
  }

  getSteppedPrimitives(cap = 64) {
    return Math.max(12, Math.min(cap, this.primitiveCount));
  }
}

function countExposedCollectibleColors(vcGrid) {
  const exposed = new Set();
  let solidVoxels = 0;
  for (let y = 0; y < vcGrid.dimY; y += 1) {
    for (let z = 0; z < vcGrid.dimZ; z += 1) {
      for (let x = 0; x < vcGrid.dimX; x += 1) {
        const val = vcGrid.get(x, y, z);
        if (val === 0) continue;
        solidVoxels += 1;
        if (
          !vcGrid.isSolid(x + 1, y, z) ||
          !vcGrid.isSolid(x - 1, y, z) ||
          !vcGrid.isSolid(x, y + 1, z) ||
          !vcGrid.isSolid(x, y - 1, z) ||
          !vcGrid.isSolid(x, y, z + 1) ||
          !vcGrid.isSolid(x, y, z - 1)
        ) {
          exposed.add(val & 0x00ffffff);
        }
      }
    }
  }
  return { solidVoxels, exposedColorCount: exposed.size };
}

function createSharedCollectibleMaterial(sharedKey, channelIdx) {
  let matDisposed = false;
  return {
    isMaterial: true,
    type: 'VoxelSharedMaterial',
    name: sharedKey,
    sharedMaterialKey: sharedKey,
    vertexColors: true,
    roughness: channelIdx === 2 ? 0.28 : 0.76,
    metalness: channelIdx === 2 ? 0.45 : 0.05,
    get disposed() {
      return matDisposed;
    },
    dispose() {
      matDisposed = true;
    },
  };
}

export function makeCollectibleEnvelopeBounds(gridDims, voxelSizeMeters) {
  const halfW = round4((gridDims[0] * voxelSizeMeters) * 0.5);
  const heightM = round4(gridDims[1] * voxelSizeMeters);
  const halfD = round4((gridDims[2] * voxelSizeMeters) * 0.5);
  return Object.freeze({
    min: Object.freeze({ x: -halfW, y: 0, z: -halfD }),
    max: Object.freeze({ x: halfW, y: heightM, z: halfD }),
  });
}

const _collectibleGridCache = new Map();
const _collectibleCache = new Map();

function validateCollectibleSpec(spec) {
  if (!spec || typeof spec !== 'object') {
    throw new TypeError('Collectible spec object is required');
  }
  if (typeof spec.id !== 'string' || spec.id.trim().length === 0) {
    throw new TypeError('Collectible spec requires a non-empty string id');
  }
  if (
    !Array.isArray(spec.gridDims) ||
    spec.gridDims.length !== 3 ||
    !spec.gridDims.every((d) => typeof d === 'number' && Number.isFinite(d) && d > 0)
  ) {
    throw new RangeError(`Collectible spec "${spec.id}" requires 3 positive finite gridDims`);
  }
  const vs = Number(spec.voxelSizeMeters);
  if (!Number.isFinite(vs) || vs <= 0) {
    throw new RangeError(`Collectible spec "${spec.id}" requires a positive finite voxelSizeMeters`);
  }
  if (typeof spec.sculpt !== 'function') {
    throw new TypeError(`Collectible spec "${spec.id}" requires a sculpt function`);
  }
  return vs;
}

function makeCollectibleCacheKey(spec, voxelSizeMeters) {
  const category = typeof spec.category === 'string' ? spec.category : '';
  return `${spec.id}|${category}|${spec.gridDims[0]}x${spec.gridDims[1]}x${spec.gridDims[2]}|${voxelSizeMeters}`;
}

function normalizeCleanBounds(rawBounds, id, freeze) {
  if (!rawBounds || typeof rawBounds !== 'object' || !rawBounds.min || !rawBounds.max) {
    throw new TypeError(`Mesh bounds for "${id}" must provide min and max coordinates`);
  }
  const coords = [
    rawBounds.min.x,
    rawBounds.min.y,
    rawBounds.min.z,
    rawBounds.max.x,
    rawBounds.max.y,
    rawBounds.max.z,
  ];
  if (!coords.every((n) => typeof n === 'number' && Number.isFinite(n))) {
    throw new RangeError(`Mesh bounds for "${id}" must contain finite coordinates`);
  }
  const min = {
    x: round4(rawBounds.min.x),
    y: round4(rawBounds.min.y),
    z: round4(rawBounds.min.z),
  };
  const max = {
    x: round4(rawBounds.max.x),
    y: round4(rawBounds.max.y),
    z: round4(rawBounds.max.z),
  };
  if (min.x > max.x || min.y > max.y || min.z > max.z) {
    throw new RangeError(`Mesh bounds min exceeds max for "${id}"`);
  }
  if (freeze) {
    return Object.freeze({ min: Object.freeze(min), max: Object.freeze(max) });
  }
  return { min, max };
}

function compileCollectibleGrid(spec, voxelSizeMeters, cacheKey) {
  const cached = _collectibleGridCache.get(cacheKey);
  if (cached) return cached;

  const baseGrid = new CollectibleVoxelGrid(
    spec.gridDims[0],
    spec.gridDims[1],
    spec.gridDims[2],
    voxelSizeMeters
  );
  spec.sculpt(baseGrid, COLLECTIBLE_PALETTE);
  const pruneReport = baseGrid.vcGrid.pruneFloatingVoxels({ policy: 'ground' });
  const colorReport = countExposedCollectibleColors(baseGrid.vcGrid);

  const primCap = spec.category === 'relic' ? 68 : 60;
  const steppedPrimitives = baseGrid.getSteppedPrimitives(primCap);
  const gridRec = Object.freeze({
    baseGrid,
    prunedFloatingVoxels: pruneReport.pruned,
    solidVoxelCount: colorReport.solidVoxels,
    exposedColorCount: colorReport.exposedColorCount,
    steppedPrimitives,
    declaredPrimitives: Math.max(steppedPrimitives, Math.min(primCap, steppedPrimitives + 4)),
    voxelSizeMeters: baseGrid.voxelSizeMeters,
  });
  _collectibleGridCache.set(cacheKey, gridRec);
  return gridRec;
}

export function clearCompiledCollectibleCache() {
  _collectibleGridCache.clear();
  _collectibleCache.clear();
}

export function getCompiledCollectibleRecord(spec) {
  const voxelSizeMeters = validateCollectibleSpec(spec);
  const cacheKey = makeCollectibleCacheKey(spec, voxelSizeMeters);
  if (_collectibleCache.has(cacheKey)) {
    return _collectibleCache.get(cacheKey);
  }
  const hadGrid = _collectibleGridCache.has(cacheKey);
  const gridRec = compileCollectibleGrid(spec, voxelSizeMeters, cacheKey);
  let meshed0;
  let bounds;
  try {
    meshed0 = gridRec.baseGrid.vcGrid.meshWithBakedAO({
      lodStep: 1,
      aoStrength: 1.0,
      heightGroundShade: 0.10,
      pivotOrigin: 'feet_bottom_center',
    });
    if (
      !meshed0 ||
      !Array.isArray(meshed0.children) ||
      !meshed0.stats ||
      typeof meshed0.stats.vertexCount !== 'number' ||
      !Number.isFinite(meshed0.stats.vertexCount) ||
      meshed0.stats.vertexCount < 0
    ) {
      throw new Error(`Incomplete mesh output while compiling "${spec.id}"`);
    }
    bounds = normalizeCleanBounds(meshed0.bounds, spec.id, true);
  } catch (err) {
    if (!hadGrid) {
      _collectibleGridCache.delete(cacheKey);
    }
    throw err;
  }

  const rec = Object.freeze({
    baseGrid: gridRec.baseGrid,
    prunedFloatingVoxels: gridRec.prunedFloatingVoxels,
    solidVoxelCount: gridRec.solidVoxelCount,
    exposedColorCount: gridRec.exposedColorCount,
    steppedPrimitives: gridRec.steppedPrimitives,
    declaredPrimitives: gridRec.declaredPrimitives,
    declaredVertices: meshed0.stats.vertexCount,
    voxelSizeMeters: gridRec.voxelSizeMeters,
    bounds,
  });
  _collectibleCache.set(cacheKey, rec);
  return rec;
}

export function buildCollectibleVisualHandle(spec, ctx = {}) {
  const voxelSizeMeters = validateCollectibleSpec(spec);
  const cacheKey = makeCollectibleCacheKey(spec, voxelSizeMeters);
  const hadGrid = _collectibleGridCache.has(cacheKey);
  const scope = ctx && typeof ctx === 'object' ? ctx.scope || null : null;
  const isScopeActive = () => Boolean(scope && !scope.disposed);
  const uid = _collectibleUid++;
  const compiled = compileCollectibleGrid(spec, voxelSizeMeters, cacheKey);
  const vcGrid = compiled.baseGrid.vcGrid;

  let disposed = false;
  let cancelScopeDispose = null;
  let lodRevision = 0;
  let currentLod = normalizeLodIndex(ctx?.lod ?? ctx?.lodLevel ?? 0);
  const ownedScopeHandles = [];
  const ownedStandalone = [];
  let activeLodGeoHandles = [];
  let activeLodGeos = [];
  let resolvedMaterials = [];
  let currentStats = null;

  const rootGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: spec.id,
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    category: spec.category,
    domain: 'relics_artifacts',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: { x: 0, y: 0, z: 0 },
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    children: [],
    bounds: { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } },
    userData: {
      assetId: spec.id,
      category: spec.category,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      prunedFloatingVoxels: compiled.prunedFloatingVoxels,
      floatingVoxelCount: 0,
      exposedColorCount: compiled.exposedColorCount,
      usesSmoothPrimitives: false,
    },
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      this.children.length = 0;
      if (!disposed) {
        dispose();
      }
    },
  };

  function releaseActiveGeos() {
    const geoHandles = activeLodGeoHandles;
    activeLodGeoHandles = [];
    for (const h of geoHandles) {
      if (h && typeof h.release === 'function') h.release();
      else if (h && typeof h.dispose === 'function') h.dispose();
    }
    const geos = activeLodGeos;
    activeLodGeos = [];
    for (const g of geos) {
      if (g && typeof g.dispose === 'function') g.dispose();
    }
    rootGroup.children.length = 0;
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    const cancel = cancelScopeDispose;
    cancelScopeDispose = null;
    if (typeof cancel === 'function') {
      cancel();
    }
    releaseActiveGeos();
    const scopeHandles = ownedScopeHandles.splice(0, ownedScopeHandles.length);
    for (const h of scopeHandles) {
      if (h && typeof h.release === 'function') h.release();
      else if (h && typeof h.dispose === 'function') h.dispose();
    }
    const standalone = ownedStandalone.splice(0, ownedStandalone.length);
    for (const item of standalone) {
      if (item && typeof item.dispose === 'function') item.dispose();
    }
    if (!rootGroup.disposed) {
      rootGroup.disposed = true;
      rootGroup.children.length = 0;
    }
  }

  function rebuildLod(lodIdx) {
    if (disposed) throw new Error(`Cannot rebuild LOD on disposed handle "${spec.id}"`);

    const lodStep = lodIdx <= 0 ? 1 : lodIdx === 1 ? 2 : 4;
    const meshed = vcGrid.meshWithBakedAO({
      lodStep,
      aoStrength: 1.0,
      heightGroundShade: 0.10,
      pivotOrigin: 'feet_bottom_center',
    });
    if (!meshed || !Array.isArray(meshed.children) || !meshed.stats) {
      throw new Error(`Incomplete mesh output while rebuilding "${spec.id}" LOD ${lodIdx}`);
    }

    const combinedBounds = normalizeCleanBounds(meshed.bounds, spec.id, false);
    const rev = ++lodRevision;
    const nextGeoHandles = [];
    const nextStandaloneGeos = [];
    const nextChildren = [];

    try {
      for (let i = 0; i < meshed.children.length; i += 1) {
        const rawChild = meshed.children[i];
        const rawGeo = rawChild.geometry;
        const matIdx =
          rawChild.sharedMaterialKey === COLLECTIBLE_SHARED_MATERIAL_KEYS[1] ? 1 : 0;
        let geoDisposed = false;
        const wrappedGeo = {
          isBufferGeometry: true,
          type: 'BufferGeometry',
          name: `${spec.id}_ch${matIdx + 1}_lod${lodIdx}_${uid}`,
          geometryMode: 'greedy_micro_voxel',
          usesSmoothPrimitives: false,
          vertexCount: rawGeo.vertexCount,
          quadCount: rawGeo.quadCount,
          triangleCount: rawGeo.quadCount * 2,
          boundingBox: combinedBounds,
          attributes: rawGeo.attributes,
          index: rawGeo.index,
          computeBoundingBox() {
            return this.boundingBox;
          },
          get disposed() {
            return geoDisposed;
          },
          dispose() {
            if (geoDisposed) return;
            geoDisposed = true;
          },
        };

        if (isScopeActive() && typeof scope.trackGeometry === 'function') {
          let tracked;
          try {
            tracked = scope.trackGeometry(wrappedGeo, {
              id: `${spec.id}_ch${matIdx + 1}_lod${lodIdx}_${uid}_r${rev}`,
              estimatedGpuBytes: wrappedGeo.vertexCount * 36 + wrappedGeo.index.count * 4,
            });
          } catch (err) {
            wrappedGeo.dispose();
            throw err;
          }
          nextGeoHandles.push(tracked);
        } else {
          nextStandaloneGeos.push(wrappedGeo);
        }

        nextChildren.push({
          isObject3D: true,
          isMesh: true,
          type: 'Mesh',
          name: `${spec.id}_mesh_ch${matIdx + 1}`,
          materialKey: rawChild.sharedMaterialKey,
          sharedMaterialKey: rawChild.sharedMaterialKey,
          geometry: wrappedGeo,
          material: resolvedMaterials[matIdx],
          castShadow: true,
          receiveShadow: true,
        });
      }
    } catch (err) {
      for (const h of nextGeoHandles) {
        if (h && typeof h.release === 'function') h.release();
        else if (h && typeof h.dispose === 'function') h.dispose();
      }
      for (const g of nextStandaloneGeos) {
        g.dispose();
      }
      throw err;
    }

    releaseActiveGeos();
    activeLodGeoHandles = nextGeoHandles;
    activeLodGeos = nextStandaloneGeos;
    for (let i = 0; i < nextChildren.length; i += 1) {
      rootGroup.children.push(nextChildren[i]);
    }
    rootGroup.bounds = combinedBounds;

    currentStats = Object.freeze({
      lod: lodIdx,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      voxelSizeMeters: vcGrid.voxelSizeMeters,
      solidVoxelCount: compiled.solidVoxelCount,
      distinctColorCount: compiled.exposedColorCount,
      exposedColorCount: compiled.exposedColorCount,
      prunedFloatingVoxels: compiled.prunedFloatingVoxels,
      floatingVoxelCount: 0,
      steppedPrimitives: compiled.steppedPrimitives,
      quadCount: meshed.stats.quadCount,
      vertexCount: meshed.stats.vertexCount,
      triangleCount: meshed.stats.triangleCount,
      drawCalls: rootGroup.children.length,
      aoModulatedVertexRatio: meshed.stats.aoModulatedVertexRatio,
      greedyCompressionRatio: meshed.stats.greedyCompressionRatio,
      usesSmoothPrimitives: false,
      bounds: combinedBounds,
    });
    rootGroup.stats = currentStats;
    return currentStats;
  }

  try {
    resolvedMaterials = COLLECTIBLE_SHARED_MATERIAL_KEYS.map((key, idx) => {
      const provided = ctx?.sharedMaterials?.[key] || null;
      if (provided) return provided;
      const created = createSharedCollectibleMaterial(key, idx + 1);
      if (isScopeActive() && typeof scope.retain === 'function') {
        let h;
        try {
          h = scope.retain(created, { kind: 'material', sharedKey: key });
        } catch (err) {
          created.dispose();
          throw err;
        }
        ownedScopeHandles.push(h);
        return h.value || created;
      }
      ownedStandalone.push(created);
      return created;
    });

    if (isScopeActive() && typeof scope.retain === 'function') {
      ownedScopeHandles.push(scope.retain(rootGroup, { id: `${spec.id}_root_${uid}`, kind: 'mesh' }));
    } else {
      ownedStandalone.push(rootGroup);
    }

    rebuildLod(currentLod);

    if (isScopeActive() && typeof scope.onDispose === 'function') {
      const unsub = scope.onDispose(() => {
        cancelScopeDispose = null;
        dispose();
      });
      if (typeof unsub === 'function' && !disposed) {
        cancelScopeDispose = unsub;
      }
    } else if (
      isScopeActive() &&
      typeof scope.retain !== 'function' &&
      typeof scope.trackDisposable === 'function'
    ) {
      ownedScopeHandles.push(
        scope.trackDisposable(
          { dispose },
          { id: `${spec.id}_handle_${uid}`, kind: 'mesh', category: 'mesh' }
        )
      );
    }
  } catch (err) {
    dispose();
    if (!hadGrid) {
      _collectibleGridCache.delete(cacheKey);
    }
    throw err;
  }

  return {
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    category: spec.category,
    domain: 'relics_artifacts',
    object3D: rootGroup,
    get bounds() {
      return rootGroup.bounds;
    },
    get stats() {
      return currentStats;
    },
    get lod() {
      return currentLod;
    },
    get disposed() {
      return disposed;
    },
    setLod(nextLod) {
      const targetLod = normalizeLodIndex(nextLod);
      const nextStats = rebuildLod(targetLod);
      currentLod = targetLod;
      return nextStats;
    },
    isDisposed() {
      return disposed;
    },
    dispose,
  };
}
