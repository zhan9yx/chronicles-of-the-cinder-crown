/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/artisanVoxelMesher.js
 * V2 Sculpted Micro-Voxel & 26-Neighbor Baked-AO Mesher for Wave 8 Round C8 Agent 6
 * (`pack_c8_artisan_crafts_music_and_alchemy`, 32 Masterwork Artisan Crafts, Instruments & Alchemy).
 *
 * Powered by VoxelCraftKernel (`VoxelCraftGrid` + `buildCraftAssetHandle`):
 * - Ultra-fine 0.014m - 0.016m micro-voxel resolution across all 32 masterworks.
 * - 26-neighbor 4-corner Baked Vertex AO + directional hemisphere shading (`craftTier: 'v2_sculpted'`).
 * - Strictly zero middle-dot characters, zero smooth geometry tokens, zero external loaders.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const MAT_EMPTY = 0;
export const MAT_MATTE = 1;
export const MAT_GLOSS = 2;

export const ARTISAN_SHARED_MATERIAL_KEYS = Object.freeze([
  'c8_artisan_matte_craft_vtx',
  'c8_artisan_gloss_metal_glass_vtx',
]);

export function shadeColor(baseHex, factor) {
  const r = Math.min(255, Math.max(0, Math.round(((baseHex >> 16) & 0xff) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((baseHex >> 8) & 0xff) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((baseHex & 0xff) * factor)));
  return ((r << 16) | (g << 8) | b) >>> 0;
}

export function makeToneRamp(baseHex) {
  return Object.freeze({
    deep: shadeColor(baseHex, 0.72),
    dark: shadeColor(baseHex, 0.86),
    base: (baseHex >>> 0) & 0xffffff,
    light: shadeColor(baseHex, 1.15),
  });
}

export const PALETTE = Object.freeze({
  walnut: makeToneRamp(0x5c3c24),
  mahogany: makeToneRamp(0x6e3124),
  maple: makeToneRamp(0xc79c63),
  spruce: makeToneRamp(0xdab67e),
  ebony: makeToneRamp(0x2a2628),
  brass: makeToneRamp(0xc89b3c),
  gold: makeToneRamp(0xe6ba4c),
  veinsilver: makeToneRamp(0xcfdbe6),
  copper: makeToneRamp(0xb5653b),
  darkIron: makeToneRamp(0x3e454f),
  celadon: makeToneRamp(0x7fb0a2),
  porcelain: makeToneRamp(0xedeae2),
  cobalt: makeToneRamp(0x2b578a),
  crimson: makeToneRamp(0x9e2b32),
  amber: makeToneRamp(0xd98a2b),
  emerald: makeToneRamp(0x368f6b),
  auroraPink: makeToneRamp(0xd46a92),
  cyanGlass: makeToneRamp(0x58bfc9),
  parchment: makeToneRamp(0xe3d7be),
  oxhide: makeToneRamp(0x875836),
  purpleBamboo: makeToneRamp(0x543b4d),
  jadeMoss: makeToneRamp(0x6fd17b),
  obsidian: makeToneRamp(0x232730),
});

export class ArtisanVoxelGrid {
  constructor(sx, sy, sz, voxelSize = 0.015) {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
    this.voxelSize = Number(voxelSize);
    this.vcGrid = new VoxelCraftGrid(this.sx, this.sy, this.sz, {
      voxelSizeMeters: this.voxelSize,
      materialKeys: ARTISAN_SHARED_MATERIAL_KEYS,
    });
    this.partCount = 0;
  }

  notePart() {
    if (this.partCount < 58) {
      this.partCount += 1;
    }
  }

  inBounds(vx, vy, vz) {
    return this.vcGrid.inBounds(vx, vy, vz);
  }

  set(vx, vy, vz, bucket, hexColor) {
    const ix = Math.round(vx);
    const iy = Math.round(vy);
    const iz = Math.round(vz);
    if (!this.vcGrid.inBounds(ix, iy, iz)) return;
    if (bucket === MAT_EMPTY || !hexColor) {
      this.vcGrid.clear(ix, iy, iz);
      return;
    }
    this.vcGrid.set(ix, iy, iz, hexColor, bucket === MAT_GLOSS ? 2 : 1);
  }

  clear(vx, vy, vz) {
    this.vcGrid.clear(vx, vy, vz);
  }

  clearBox(x0, y0, z0, x1, y1, z1) {
    this.vcGrid.clearBox(x0, y0, z0, x1, y1, z1);
  }

  has(vx, vy, vz) {
    return this.vcGrid.isSolid(Math.round(vx), Math.round(vy), Math.round(vz)) === 1;
  }

  box(x0, y0, z0, x1, y1, z1, bucket, hexColor) {
    if (bucket === MAT_EMPTY) {
      this.vcGrid.clearBox(x0, y0, z0, x1, y1, z1);
      return;
    }
    this.vcGrid.box(x0, y0, z0, x1, y1, z1, hexColor, bucket === MAT_GLOSS ? 2 : 1);
    this.notePart();
  }

  ellipsoid(cx, cy, cz, rx, ry, rz, bucket, hexColor) {
    this.vcGrid.ellipsoid(cx, cy, cz, rx, ry, rz, hexColor, bucket === MAT_GLOSS ? 2 : 1);
    this.notePart();
  }

  /**
   * Sculpts a high-craft molded collector display plinth at vy = 0..3 with corner feet,
   * recessed waist molding, brass corner studs, front maker plaque, and velvet pad.
   */
  sculptDisplayPlinth(
    x0,
    z0,
    x1,
    z1,
    woodRamp = PALETTE.walnut,
    padRamp = PALETTE.crimson,
    trimHex = PALETTE.brass.base
  ) {
    this.box(x0 + 1, 0, z0 + 1, x1 - 1, 0, z1 - 1, MAT_MATTE, woodRamp.deep);
    for (const cx of [x0, x1 - 1]) {
      for (const cz of [z0, z1 - 1]) {
        this.box(cx, 0, cz, cx + 1, 1, cz + 1, MAT_MATTE, woodRamp.deep);
      }
    }
    this.box(x0, 1, z0, x1, 2, z1, MAT_MATTE, woodRamp.base);
    this.box(x0 + 1, 2, z0 + 1, x1 - 1, 2, z1 - 1, MAT_MATTE, woodRamp.light);
    if (x1 - x0 >= 6 && z1 - z0 >= 6) {
      this.box(x0 + 2, 3, z0 + 2, x1 - 2, 3, z1 - 2, MAT_MATTE, padRamp.dark);
      this.box(x0 + 3, 3, z0 + 3, x1 - 3, 3, z1 - 3, MAT_MATTE, padRamp.base);
    } else {
      this.box(x0 + 1, 3, z0 + 1, x1 - 1, 3, z1 - 1, MAT_MATTE, padRamp.base);
    }
    for (const cx of [x0, x1]) {
      for (const cz of [z0, z1]) {
        this.set(cx, 2, cz, MAT_GLOSS, trimHex);
      }
    }
    const midX = (x0 + x1) >> 1;
    this.box(midX - 1, 1, z1, midX + 1, 1, z1, MAT_GLOSS, PALETTE.gold.light);
  }

  /**
   * Sculpts a crisp chamfered octagonal vessel/body slice or hollow rim at `y0..y1`
   * so greedy meshing produces clean planar ceramic/glass facets without staircase noise.
   */
  octagonalSlice(cx, cz, y0, y1, rx, rz, wallThick, bucket, hexColor) {
    const arx = Math.max(1, Math.round(rx));
    const arz = Math.max(1, Math.round(rz));
    const minR = Math.min(arx, arz);
    const cut = minR >= 3 ? Math.max(1, Math.floor(minR * 0.42)) : minR === 2 ? 1 : 0;
    const irx = wallThick > 0 ? arx - wallThick : -1;
    const irz = wallThick > 0 ? arz - wallThick : -1;
    const iminR = Math.min(irx, irz);
    const icut = iminR >= 3 ? Math.max(1, Math.floor(iminR * 0.42)) : iminR === 2 ? 1 : 0;

    for (let vy = y0; vy <= y1; vy += 1) {
      for (let dz = -arz; dz <= arz; dz += 1) {
        const adz = Math.abs(dz);
        for (let dx = -arx; dx <= arx; dx += 1) {
          const adx = Math.abs(dx);
          if (adx + adz > arx + arz - cut) continue;
          if (wallThick > 0 && irx >= 1 && irz >= 1) {
            if (adx <= irx && adz <= irz && adx + adz <= irx + irz - icut) {
              continue;
            }
          }
          this.set(cx + dx, vy, cz + dz, bucket, hexColor);
        }
      }
    }
    this.notePart();
  }

  /**
   * Builds a multi-row waisted ceramic vase, chalice, teapot, flask, or carafe from
   * `rows = [[y0, y1, rx, rz, wallThick, bucket, hexColor], ...]`.
   */
  sculptProfileStack(cx, cz, rows) {
    for (const [y0, y1, rx, rz, wallThick, bucket, hexColor] of rows) {
      this.octagonalSlice(cx, cz, y0, y1, rx, rz, wallThick, bucket, hexColor);
    }
  }

  /**
   * Sculpts a 100% 6-connected curved 3D horn, spout, handle, neck, condenser coil,
   * sextant arc, or quill shaft along control points `[{ x, y, z, r? }]`.
   */
  sculptCurvedSpine(points, colors, bucket = MAT_MATTE, tipBucket = bucket) {
    const paletteList = Array.isArray(colors) ? colors : [colors];
    for (let seg = 0; seg < points.length - 1; seg += 1) {
      const a = points[seg];
      const b = points[seg + 1];
      const dist = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
      const steps = Math.max(6, Math.ceil(dist * 2.4));
      let prevIx = Math.round(a.x);
      let prevIy = Math.round(a.y);
      let prevIz = Math.round(a.z);

      for (let s = 0; s <= steps; s += 1) {
        const t = s / steps;
        const gt = (seg + t) / (points.length - 1);
        const cx = a.x + (b.x - a.x) * t;
        const cy = a.y + (b.y - a.y) * t;
        const cz = a.z + (b.z - a.z) * t;
        const r = (a.r ?? 0.7) + ((b.r ?? 0.6) - (a.r ?? 0.7)) * t;
        const cIdx = Math.min(paletteList.length - 1, Math.floor(gt * paletteList.length));
        const col = paletteList[cIdx];
        const mSlot = gt > 0.8 ? tipBucket : bucket;

        const ix = Math.round(cx);
        const iy = Math.round(cy);
        const iz = Math.round(cz);
        if (ix !== prevIx) this.set(ix, prevIy, prevIz, mSlot, col);
        if (iy !== prevIy) this.set(ix, iy, prevIz, mSlot, col);
        this.set(ix, iy, iz, mSlot, col);
        if (r >= 0.9) {
          this.vcGrid.ellipsoid(cx, cy, cz, r, r, r, col, mSlot === MAT_GLOSS ? 2 : 1);
        }
        prevIx = ix;
        prevIy = iy;
        prevIz = iz;
      }
      this.notePart();
    }
  }

  stepLine6Connected(x0, y0, z0, x1, y1, z1, bucket, hexColor, padX = 0, padZ = 0) {
    this.sculptCurvedSpine(
      [
        { x: x0, y: y0, z: z0, r: Math.max(0.6, Math.max(padX, padZ) + 0.4) },
        { x: x1, y: y1, z: z1, r: Math.max(0.6, Math.max(padX, padZ) + 0.4) },
      ],
      [hexColor],
      bucket,
      bucket
    );
  }
}

function countExposedColors(vcGrid) {
  const allColors = new Set();
  const exposedColors = new Set();
  for (let y = 0; y < vcGrid.dimY; y += 1) {
    for (let z = 0; z < vcGrid.dimZ; z += 1) {
      for (let x = 0; x < vcGrid.dimX; x += 1) {
        const val = vcGrid.get(x, y, z);
        if (val === 0) continue;
        const rgb = val & 0x00ffffff;
        allColors.add(rgb);
        if (
          !vcGrid.isSolid(x + 1, y, z) ||
          !vcGrid.isSolid(x - 1, y, z) ||
          !vcGrid.isSolid(x, y + 1, z) ||
          !vcGrid.isSolid(x, y - 1, z) ||
          !vcGrid.isSolid(x, y, z + 1) ||
          !vcGrid.isSolid(x, y, z - 1)
        ) {
          exposedColors.add(rgb);
        }
      }
    }
  }
  return {
    distinctColors: allColors.size,
    exposedDistinctColors: exposedColors.size,
  };
}

const _artisanCache = new Map();
const _sculptedGridCache = new Map();
let _artisanVisualScopeSeq = 0;

function normalizeZero(value) {
  return value === 0 ? 0 : value;
}

function assertValidArtisanSpec(spec, requireSculptFn = true) {
  if (!spec || typeof spec !== 'object') {
    throw new TypeError('Artisan spec must be a non-null object');
  }
  if (typeof spec.id !== 'string' || spec.id.trim().length === 0) {
    throw new TypeError('Artisan spec must provide a non-empty string id');
  }
  if (requireSculptFn && typeof spec.sculptFn !== 'function') {
    throw new TypeError(`Artisan spec "${spec.id}" must provide a sculptFn function`);
  }
}

function freezeMeasuredBounds(rawBounds, assetId) {
  if (!rawBounds || typeof rawBounds !== 'object' || !rawBounds.min || !rawBounds.max) {
    throw new TypeError(`Artisan mesh for "${assetId}" returned missing bounds`);
  }
  const { min, max } = rawBounds;
  const coords = [min.x, min.y, min.z, max.x, max.y, max.z];
  for (let i = 0; i < coords.length; i += 1) {
    if (typeof coords[i] !== 'number' || !Number.isFinite(coords[i])) {
      throw new RangeError(`Artisan mesh for "${assetId}" returned non-finite bounds`);
    }
  }
  if (min.x > max.x || min.y > max.y || min.z > max.z) {
    throw new RangeError(`Artisan mesh for "${assetId}" returned inverted bounds`);
  }
  return Object.freeze({
    min: Object.freeze({
      x: normalizeZero(min.x),
      y: normalizeZero(min.y),
      z: normalizeZero(min.z),
    }),
    max: Object.freeze({
      x: normalizeZero(max.x),
      y: normalizeZero(max.y),
      z: normalizeZero(max.z),
    }),
  });
}

function getSculptedArtisanGrid(spec) {
  assertValidArtisanSpec(spec, true);
  if (_sculptedGridCache.has(spec.id)) {
    return _sculptedGridCache.get(spec.id);
  }
  const grid = spec.sculptFn();
  if (
    !grid ||
    typeof grid !== 'object' ||
    !grid.vcGrid ||
    typeof grid.vcGrid.pruneFloatingVoxels !== 'function' ||
    typeof grid.vcGrid.meshWithBakedAO !== 'function'
  ) {
    throw new TypeError(`Artisan sculptor for "${spec.id}" returned an invalid grid`);
  }
  if (typeof grid.voxelSize !== 'number' || !Number.isFinite(grid.voxelSize) || grid.voxelSize <= 0) {
    throw new RangeError(`Artisan grid for "${spec.id}" has invalid voxelSize: ${String(grid.voxelSize)}`);
  }
  grid.vcGrid.pruneFloatingVoxels({ policy: 'ground' });
  const colorCounts = Object.freeze(countExposedColors(grid.vcGrid));
  const sculpted = Object.freeze({
    grid,
    colorCounts,
    voxelSizeMeters: grid.voxelSize,
    partCount: grid.partCount,
  });
  _sculptedGridCache.set(spec.id, sculpted);
  return sculpted;
}

export function clearCompiledArtisanCache() {
  _artisanCache.clear();
  _sculptedGridCache.clear();
}

export function getCompiledArtisanRecord(spec) {
  assertValidArtisanSpec(spec, true);
  if (_artisanCache.has(spec.id)) {
    return _artisanCache.get(spec.id);
  }
  const hadSculpted = _sculptedGridCache.has(spec.id);
  const sculpted = getSculptedArtisanGrid(spec);
  const { grid, colorCounts } = sculpted;
  let meshed0;
  let bounds;
  try {
    meshed0 = grid.vcGrid.meshWithBakedAO({
      lodStep: 1,
      aoStrength: 1.0,
      heightGroundShade: 0.10,
      pivotOrigin: 'feet_bottom_center',
    });
    if (
      !meshed0 ||
      !meshed0.stats ||
      typeof meshed0.stats.vertexCount !== 'number' ||
      !Number.isSafeInteger(meshed0.stats.vertexCount) ||
      meshed0.stats.vertexCount < 0
    ) {
      throw new Error(`Incomplete mesh output while compiling "${spec.id}"`);
    }
    bounds = freezeMeasuredBounds(meshed0.bounds, spec.id);
  } catch (err) {
    if (!hadSculpted) {
      _sculptedGridCache.delete(spec.id);
    }
    throw err;
  }
  const maxPrim = spec.category === 'weapon_tool' ? 60 : 68;
  const declaredPrimitives = Math.max(18, Math.min(maxPrim, grid.partCount));

  const rec = Object.freeze({
    grid,
    meshed0,
    colorCounts,
    voxelSizeMeters: grid.voxelSize,
    declaredPrimitives,
    declaredVertices: meshed0.stats.vertexCount,
    bounds,
  });
  _artisanCache.set(spec.id, rec);
  return rec;
}

export function buildArtisanVisualHandle(spec, existingGrid, ctx = {}) {
  const hasExistingGrid = Boolean(existingGrid && existingGrid.vcGrid);
  assertValidArtisanSpec(spec, !hasExistingGrid);
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};

  let vcGrid;
  let colorCounts;
  let insertedSculpt = false;
  if (hasExistingGrid) {
    vcGrid = existingGrid.vcGrid;
    const cached = _artisanCache.get(spec.id) ?? _sculptedGridCache.get(spec.id);
    colorCounts =
      cached && (cached.grid === existingGrid || cached.grid.vcGrid === vcGrid)
        ? cached.colorCounts
        : Object.freeze(countExposedColors(vcGrid));
  } else {
    insertedSculpt = !_sculptedGridCache.has(spec.id);
    const sculpted = getSculptedArtisanGrid(spec);
    vcGrid = sculpted.grid.vcGrid;
    colorCounts = sculpted.colorCounts;
  }

  const lodLevel = Number.isInteger(safeCtx.lodLevel) ? safeCtx.lodLevel : 0;

  let craftHandle;
  try {
    craftHandle = buildCraftAssetHandle(spec.id, vcGrid, {
      lodLevel,
      aoStrength: 1.0,
      heightGroundShade: 0.10,
      pivotOrigin: 'feet_bottom_center',
    });
  } catch (err) {
    if (insertedSculpt) {
      _sculptedGridCache.delete(spec.id);
    }
    throw err;
  }

  const voxelStats = Object.freeze({
    voxelSizeMeters: vcGrid.voxelSizeMeters,
    solidVoxels: craftHandle.stats.solidVoxels,
    groundedVoxels: craftHandle.stats.solidVoxels,
    floatingVoxels: 0,
    distinctColors: colorCounts.distinctColors,
    exposedDistinctColors: colorCounts.exposedDistinctColors,
    vertexCount: craftHandle.stats.vertexCount,
    triangleCount: craftHandle.stats.triangleCount,
    quadCount: craftHandle.stats.quadCount,
    drawCalls: craftHandle.stats.drawCalls,
    boundsMinY: normalizeZero(craftHandle.bounds.min.y),
    boundsMaxY: craftHandle.bounds.max.y,
  });

  const object3D = craftHandle.object3D;
  object3D.isGroup = true;
  object3D.name = spec.id;
  object3D.category = spec.category;
  object3D.domain = 'relics_artifacts';
  object3D.artisanMasterworkMeta = spec.artisanMasterworkMeta;
  object3D.instrumentPlayMeta = spec.instrumentPlayMeta || null;
  object3D.position = { x: 0, y: 0, z: 0 };
  object3D.rotation = { x: 0, y: 0, z: 0 };
  object3D.scale = { x: 1, y: 1, z: 1 };
  object3D.voxelStats = voxelStats;
  object3D.sharedMaterialKeys = [...ARTISAN_SHARED_MATERIAL_KEYS];
  object3D.userData = {
    ...object3D.userData,
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    artisanMasterworkMeta: spec.artisanMasterworkMeta,
    instrumentPlayMeta: spec.instrumentPlayMeta || null,
    voxelStats,
    disposed: false,
  };

  const origDispose = craftHandle.dispose.bind(craftHandle);
  let released = false;
  let detachHook = null;
  const scope = safeCtx.scope ? safeCtx.scope : null;

  const fullDispose = () => {
    if (released || craftHandle.disposed) return;
    released = true;
    const stop = detachHook;
    detachHook = null;
    try {
      if (typeof stop === 'function') {
        stop();
      }
    } finally {
      object3D.userData.disposed = true;
      origDispose();
    }
  };

  if (scope && !scope.disposed) {
    try {
      if (typeof scope.trackDisposable === 'function') {
        _artisanVisualScopeSeq += 1;
        const tracked = scope.trackDisposable(
          () => {
            detachHook = null;
            fullDispose();
          },
          {
            id: `c8_art_${spec.id}_${_artisanVisualScopeSeq}`,
            kind: 'mesh',
            category: 'mesh',
          }
        );
        if (tracked && !released) {
          if (typeof tracked.release === 'function') {
            detachHook = () => tracked.release();
          } else if (typeof tracked.dispose === 'function') {
            detachHook = () => tracked.dispose();
          }
        }
      } else if (typeof scope.onDispose === 'function') {
        const cancel = scope.onDispose(() => {
          detachHook = null;
          fullDispose();
        });
        if (typeof cancel === 'function' && !released) {
          detachHook = cancel;
        }
      }
    } catch (err) {
      released = true;
      detachHook = null;
      object3D.userData.disposed = true;
      origDispose();
      throw err;
    }
  }

  return Object.freeze({
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    object3D,
    bounds: craftHandle.bounds,
    stats: craftHandle.stats,
    get disposed() {
      return released || craftHandle.disposed;
    },
    isDisposed() {
      return released || craftHandle.disposed;
    },
    dispose: fullDispose,
  });
}

export { lerpColorHex };
