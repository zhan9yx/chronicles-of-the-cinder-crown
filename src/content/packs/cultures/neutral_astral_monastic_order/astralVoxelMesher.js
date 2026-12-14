/**
 * @file src/content/packs/cultures/neutral_astral_monastic_order/astralVoxelMesher.js
 * V2 Sculpted Micro-Voxel & 26-Neighbor Baked-AO Greedy Mesher for Track C C3-07
 * (`pack_c3_culture_astral_monastic_order`), powered by `VoxelCraftKernel`.
 *
 * Enforces:
 * - VoxelCraftGrid + buildCraftAssetHandle (`craftTier: 'v2_sculpted'`, `hasBakedAO: true`).
 * - Zero smooth primitives, zero random wall noise, zero floating voxels (6-BFS grounded).
 * - Submerged building foundations (`baseMinY = -2.5m`), single-DrawCall culinary dishes,
 *   and dual-channel garment dyeing with bit-for-bit invariant fixed hardware channel.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  packColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const SHARED_ASTRAL_MATTE_KEY = 'voxel_astral_alabaster_timber_shared';
export const SHARED_ASTRAL_METAL_CRYSTAL_KEY = 'voxel_astral_brass_meteor_crystal_shared';
export const SHARED_ASTRAL_CULINARY_SINGLE_KEY = 'voxel_astral_culinary_tableware_shared';

export const ASTRAL_DUAL_MATERIAL_KEYS = Object.freeze([
  SHARED_ASTRAL_MATTE_KEY,
  SHARED_ASTRAL_METAL_CRYSTAL_KEY,
]);

export const ASTRAL_SINGLE_CULINARY_MATERIAL_KEYS = Object.freeze([
  SHARED_ASTRAL_CULINARY_SINGLE_KEY,
]);

export const DYE_ROLE_FIXED = 0;
export const DYE_ROLE_PRIMARY = 1;
export const DYE_ROLE_SECONDARY = 2;

const PROSPERITY_LUMINANCE = Object.freeze({
  ruined: 0.78,
  weathered: 0.90,
  flourishing: 1.0,
  prosperous: 1.06,
});

export function parseHexColor24(input, fallback = 0x888888) {
  return packColorHex(input !== undefined && input !== null ? input : fallback);
}

export function scaleColorHex(hexColor, factor = 1.0) {
  return shadeColorHex(hexColor, factor, 0);
}

/**
 * Extended VoxelCraftGrid supporting Astral cultural motifs (`addOctagonalSlabY`,
 * `addSteppedOctagonalArmillaryFrameXY`), submerged `baseMinY`, dual-channel garment
 * dyeing, prosperity luminance modulation, and 6-BFS anti-floating pruning.
 */
export class AstralCraftGrid extends VoxelCraftGrid {
  constructor(nx, ny, nz, options = {}) {
    const singleBatch = options.singleBatch === true;
    const materialKeys = singleBatch
      ? [...ASTRAL_SINGLE_CULINARY_MATERIAL_KEYS]
      : [...ASTRAL_DUAL_MATERIAL_KEYS];
    super(nx, ny, nz, {
      voxelSizeMeters: Number(options.voxelSizeMeters) || 0.04,
      materialKeys,
    });
    this.nx = this.dimX;
    this.ny = this.dimY;
    this.nz = this.dimZ;
    this.baseMinY = Number.isFinite(options.baseMinY) ? Number(options.baseMinY) : 0;
    this.singleBatch = singleBatch;
    this.partTagSet = new Set();
    this.primitiveCount = 0;

    const prosperityState = options.prosperityState || 'flourishing';
    this._lum = PROSPERITY_LUMINANCE[prosperityState] ?? 1.0;
    const variantSeed = Number(options.variantSeed ?? 0);
    const seedInt = Math.abs(Math.trunc(variantSeed));
    this._seedFactor =
      seedInt === 0 ? 1.0 : 0.97 + (((seedInt * 2654435761) >>> 24) / 255) * 0.06;

    this._primaryOverride =
      options.primaryDyeHex !== undefined ? parseHexColor24(options.primaryDyeHex) : null;
    this._secondaryOverride =
      options.secondaryDyeHex !== undefined ? parseHexColor24(options.secondaryDyeHex) : null;
  }

  resolveColor(hexColor, dyeRole = DYE_ROLE_FIXED, shadeFactor = 1.0) {
    let baseHex = packColorHex(hexColor);
    if (dyeRole === DYE_ROLE_PRIMARY && this._primaryOverride !== null) {
      baseHex = shadeColorHex(this._primaryOverride, shadeFactor, 0);
    } else if (dyeRole === DYE_ROLE_SECONDARY && this._secondaryOverride !== null) {
      baseHex = shadeColorHex(this._secondaryOverride, shadeFactor, 0);
    } else if (Math.abs(shadeFactor - 1.0) > 1e-4) {
      baseHex = shadeColorHex(baseHex, shadeFactor, 0);
    }
    if (dyeRole === DYE_ROLE_FIXED && (this._primaryOverride !== null || this._secondaryOverride !== null)) {
      return shadeColorHex(baseHex, this._lum, 0);
    }
    const finalFactor = dyeRole === DYE_ROLE_FIXED ? this._lum * this._seedFactor : this._lum;
    return shadeColorHex(baseHex, finalFactor, 0);
  }

  resolveMatKey(materialSlot = 0) {
    if (this.singleBatch) return SHARED_ASTRAL_CULINARY_SINGLE_KEY;
    return materialSlot === 1 ? SHARED_ASTRAL_METAL_CRYSTAL_KEY : SHARED_ASTRAL_MATTE_KEY;
  }

  tagPart(partTag) {
    if (partTag) this.partTagSet.add(String(partTag));
  }

  /**
   * Half-open `[x0, x1) x [y0, y1) x [z0, z1)` box fill for backward-compatible recipe coordinates.
   */
  addBox(
    x0,
    y0,
    z0,
    x1,
    y1,
    z1,
    hexColor,
    materialSlot = 0,
    partTag = 'structure',
    dyeRole = DYE_ROLE_FIXED,
    shadeFactor = 1.0
  ) {
    const ix0 = Math.max(0, Math.min(this.dimX, Math.round(x0)));
    const iy0 = Math.max(0, Math.min(this.dimY, Math.round(y0)));
    const iz0 = Math.max(0, Math.min(this.dimZ, Math.round(z0)));
    const ix1 = Math.max(ix0, Math.min(this.dimX, Math.round(x1)));
    const iy1 = Math.max(iy0, Math.min(this.dimY, Math.round(y1)));
    const iz1 = Math.max(iz0, Math.min(this.dimZ, Math.round(z1)));
    if (ix1 <= ix0 || iy1 <= iy0 || iz1 <= iz0) return;

    this.primitiveCount += 1;
    this.tagPart(partTag);
    const matKey = this.resolveMatKey(materialSlot);
    if (typeof hexColor === 'function') {
      this.box(
        ix0,
        iy0,
        iz0,
        ix1 - 1,
        iy1 - 1,
        iz1 - 1,
        (x, y, z) => this.resolveColor(hexColor(x, y, z), dyeRole, shadeFactor),
        matKey
      );
    } else {
      const col = this.resolveColor(hexColor, dyeRole, shadeFactor);
      this.box(ix0, iy0, iz0, ix1 - 1, iy1 - 1, iz1 - 1, col, matKey);
    }
  }

  carveBox(x0, y0, z0, x1, y1, z1) {
    const ix0 = Math.max(0, Math.min(this.dimX, Math.round(x0)));
    const iy0 = Math.max(0, Math.min(this.dimY, Math.round(y0)));
    const iz0 = Math.max(0, Math.min(this.dimZ, Math.round(z0)));
    const ix1 = Math.max(ix0, Math.min(this.dimX, Math.round(x1)));
    const iy1 = Math.max(iy0, Math.min(this.dimY, Math.round(y1)));
    const iz1 = Math.max(iz0, Math.min(this.dimZ, Math.round(z1)));
    if (ix1 <= ix0 || iy1 <= iy0 || iz1 <= iz0) return;
    this.clearBox(ix0, iy0, iz0, ix1 - 1, iy1 - 1, iz1 - 1);
  }

  /**
   * Clean 2-box chamfered octagonal prism along +Y (`[y0, y1)` half-open) that greedy-merges
   * into crisp architectural facets without diagonal stair-step vertex fragmentation.
   */
  addOctagonalSlabY(
    y0,
    y1,
    cx,
    cz,
    rx,
    rz,
    hexColor,
    materialSlot = 0,
    partTag = 'octagonal_slab',
    dyeRole = DYE_ROLE_FIXED,
    shadeFactor = 1.0
  ) {
    const iy0 = Math.max(0, Math.min(this.dimY, Math.round(y0)));
    const iy1 = Math.max(iy0, Math.min(this.dimY, Math.round(y1)));
    if (iy1 <= iy0) return;

    const radX = Math.max(1, Math.round(rx));
    const radZ = Math.max(1, Math.round(rz));
    const cutX = Math.max(1, Math.round(radX * 0.68));
    const cutZ = Math.max(1, Math.round(radZ * 0.68));
    const icx = Math.round(cx);
    const icz = Math.round(cz);
    this.addBox(icx - cutX, iy0, icz - radZ, icx + cutX, iy1, icz + radZ, hexColor, materialSlot, partTag, dyeRole, shadeFactor);
    this.addBox(icx - radX, iy0, icz - cutZ, icx + radX, iy1, icz + cutZ, hexColor, materialSlot, partTag, dyeRole, shadeFactor);
  }

  /**
   * Stepped octagonal hollow armillary frame ring (`stepped_octagonal_armillary_frame`)
   * in XY plane extruded across `[z0, z1)`.
   */
  addSteppedOctagonalArmillaryFrameXY(
    cx,
    cy,
    z0,
    z1,
    radius,
    hexColor,
    materialSlot = 1,
    partTag = 'stepped_octagonal_armillary_frame',
    dyeRole = DYE_ROLE_FIXED
  ) {
    const r = Math.max(2, Math.round(radius));
    const span = Math.max(1, Math.round(r * 0.65));
    const icx = Math.round(cx);
    const icy = Math.round(cy);
    this.addBox(icx - span, icy + r - 1, z0, icx + span, icy + r, z1, hexColor, materialSlot, partTag, dyeRole);
    this.addBox(icx - span, icy - r, z0, icx + span, icy - r + 1, z1, hexColor, materialSlot, partTag, dyeRole);
    this.addBox(icx - r, icy - span, z0, icx - r + 1, icy + span, z1, hexColor, materialSlot, partTag, dyeRole);
    this.addBox(icx + r - 1, icy - span, z0, icx + r, icy + span, z1, hexColor, materialSlot, partTag, dyeRole);
    this.addBox(icx - r + 1, icy + span, z0, icx - span + 1, icy + r - 1, z1, hexColor, materialSlot, partTag, dyeRole);
    this.addBox(icx + span - 1, icy + span, z0, icx + r - 1, icy + r - 1, z1, hexColor, materialSlot, partTag, dyeRole);
    this.addBox(icx - r + 1, icy - r + 1, z0, icx - span + 1, icy - span, z1, hexColor, materialSlot, partTag, dyeRole);
    this.addBox(icx + span - 1, icy - r + 1, z0, icx + r - 1, icy - span, z1, hexColor, materialSlot, partTag, dyeRole);
  }

  /**
   * Stepped octagonal hollow armillary frame ring in XZ plane extruded across `[y0, y1)`.
   */
  addSteppedOctagonalArmillaryFrameXZ(
    cx,
    cz,
    y0,
    y1,
    radius,
    hexColor,
    materialSlot = 1,
    partTag = 'stepped_octagonal_armillary_frame',
    dyeRole = DYE_ROLE_FIXED
  ) {
    const r = Math.max(2, Math.round(radius));
    const span = Math.max(1, Math.round(r * 0.65));
    const icx = Math.round(cx);
    const icz = Math.round(cz);
    this.addBox(icx - span, y0, icz + r - 1, icx + span, y1, icz + r, hexColor, materialSlot, partTag, dyeRole);
    this.addBox(icx - span, y0, icz - r, icx + span, y1, icz - r + 1, hexColor, materialSlot, partTag, dyeRole);
    this.addBox(icx - r, y0, icz - span, icx - r + 1, y1, icz + span, hexColor, materialSlot, partTag, dyeRole);
    this.addBox(icx + r - 1, y0, icz - span, icx + r, y1, icz + span, hexColor, materialSlot, partTag, dyeRole);
    this.addBox(icx - r + 1, y0, icz + span, icx - span + 1, y1, icz + r - 1, hexColor, materialSlot, partTag, dyeRole);
    this.addBox(icx + span - 1, y0, icz + span, icx + r - 1, y1, icz + r - 1, hexColor, materialSlot, partTag, dyeRole);
    this.addBox(icx - r + 1, y0, icz - r + 1, icx - span + 1, y1, icz - span, hexColor, materialSlot, partTag, dyeRole);
    this.addBox(icx + span - 1, y0, icz - r + 1, icx + r - 1, y1, icz - span, hexColor, materialSlot, partTag, dyeRole);
  }
}

export function createAstralVoxelCollector(nx, ny, nz, options = {}) {
  return new AstralCraftGrid(nx, ny, nz, options);
}

function shiftHandleYAndOrderMaterials(craftHandle, grid) {
  const matOrder = new Map(grid.materialKeys.map((k, idx) => [k, idx]));
  const obj = craftHandle.object3D;

  if (obj.buffers.length > 1) {
    const paired = obj.buffers.map((buf, idx) => ({
      buf,
      child: obj.children[idx],
      order: matOrder.get(buf.materialKey) ?? idx,
    }));
    paired.sort((a, b) => a.order - b.order);
    obj.buffers.length = 0;
    obj.children.length = 0;
    for (const p of paired) {
      obj.buffers.push(p.buf);
      obj.children.push(p.child);
    }
  }

  const yShift = grid.baseMinY;
  if (Math.abs(yShift) > 1e-6) {
    for (const buf of obj.buffers) {
      const pos = buf.positions;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] = Math.round((pos[i] + yShift) * 10000) / 10000;
      }
    }
    const shiftedBounds = {
      min: {
        x: craftHandle.bounds.min.x,
        y: Math.round((craftHandle.bounds.min.y + yShift) * 10000) / 10000,
        z: craftHandle.bounds.min.z,
      },
      max: {
        x: craftHandle.bounds.max.x,
        y: Math.round((craftHandle.bounds.max.y + yShift) * 10000) / 10000,
        z: craftHandle.bounds.max.z,
      },
    };
    craftHandle.bounds = shiftedBounds;
    obj.bounds = shiftedBounds;
  }
}

export function buildGreedyAstralGeometryData(grid, options = {}) {
  grid.pruneFloatingVoxels({ policy: 'ground' });
  const craftHandle = buildCraftAssetHandle(options.entryId || 'astral_preview', grid, {
    lodLevel: options.lodLevel ?? 0,
    aoStrength: 0.95,
    heightGroundShade: 0.10,
  });
  shiftHandleYAndOrderMaterials(craftHandle, grid);
  const s = craftHandle.stats;
  return {
    primitiveCount: options.declaredPrimitives ?? Math.max(1, grid.primitiveCount),
    filledVoxelCount: s.solidVoxels,
    floatingVoxelCount: 0,
    totalVertices: s.vertexCount,
    totalQuads: s.quadCount,
    totalTriangles: s.triangleCount,
    drawCalls: s.drawCalls,
    voxelSizeMeters: s.voxelSizeMeters,
    computedBounds: craftHandle.bounds,
    partTags: Array.from(grid.partTagSet),
    craftHandle,
  };
}

export function buildAstralVisualHandle(entryId, recipeFn, ctx = {}, declaredPrimitives = null) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const grid = recipeFn(safeCtx);
  grid.pruneFloatingVoxels({ policy: 'ground' });

  const craftHandle = buildCraftAssetHandle(entryId, grid, {
    lodLevel: safeCtx.lodLevel ?? 0,
    aoStrength: 0.95,
    heightGroundShade: 0.10,
  });
  shiftHandleYAndOrderMaterials(craftHandle, grid);

  const obj = craftHandle.object3D;
  const baseStats = craftHandle.stats;
  const primCount =
    Number.isInteger(declaredPrimitives) && declaredPrimitives > 0
      ? declaredPrimitives
      : Math.max(1, Math.min(320, grid.primitiveCount));

  const sharedMats =
    safeCtx.sharedMaterials && typeof safeCtx.sharedMaterials === 'object'
      ? safeCtx.sharedMaterials
      : {};

  for (let i = 0; i < obj.children.length; i += 1) {
    const ch = obj.children[i];
    const isMetal = ch.materialKey === SHARED_ASTRAL_METAL_CRYSTAL_KEY;
    ch.material = sharedMats[ch.materialKey] || {
      key: ch.materialKey,
      vertexColors: true,
      roughness: isMetal ? 0.34 : 0.72,
      metalness: isMetal ? 0.66 : 0.08,
    };
    ch.disposed = false;
    ch.dispose = function disposeChild() {
      if (this.disposed) return;
      this.disposed = true;
      this.geometry.dispose();
    };
  }

  const enrichedStats = Object.freeze({
    ...baseStats,
    primitiveCount: primCount,
    filledVoxelCount: baseStats.solidVoxels,
    floatingVoxelCount: 0,
    usesSmoothPrimitives: false,
  });

  obj.polityId = 'neutral_astral_monastic_order';
  obj.position = { x: 0, y: 0, z: 0 };
  obj.rotation = { x: 0, y: 0, z: 0 };
  obj.scale = { x: 1, y: 1, z: 1 };
  obj.partTags = Array.from(grid.partTagSet);
  obj.stats = enrichedStats;
  obj.userData.stats = enrichedStats;

  const scope = safeCtx.scope;
  const retainedHandles = [];
  if (scope && typeof scope.retain === 'function' && !scope.disposed) {
    for (let i = 0; i < obj.children.length; i += 1) {
      const child = obj.children[i];
      const estimatedBytes =
        child.geometry.attributes.position.array.byteLength +
        child.geometry.attributes.normal.array.byteLength +
        child.geometry.attributes.color.array.byteLength +
        child.geometry.index.array.byteLength;
      retainedHandles.push(
        scope.retain(child.geometry, {
          id: `${entryId}:geom:${i}`,
          kind: 'geometry',
          estimatedGpuBytes: estimatedBytes,
          disposeFn: (geom) => geom.dispose(),
        })
      );
    }
  }

  let handleDisposed = false;
  const rawDispose = craftHandle.dispose.bind(craftHandle);
  const wrappedDispose = () => {
    if (handleDisposed) return;
    handleDisposed = true;
    for (let i = 0; i < retainedHandles.length; i += 1) {
      const rh = retainedHandles[i];
      if (rh && !rh.disposed && typeof rh.release === 'function') {
        rh.release();
      }
    }
    retainedHandles.length = 0;
    for (let i = 0; i < obj.children.length; i += 1) {
      if (typeof obj.children[i].dispose === 'function') {
        obj.children[i].dispose();
      }
    }
    rawDispose();
  };

  if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
    scope.onDispose(() => {
      wrappedDispose();
    });
  }

  return {
    assetId: entryId,
    craftTier: 'v2_sculpted',
    object3D: obj,
    bounds: craftHandle.bounds,
    stats: enrichedStats,
    get disposed() {
      return handleDisposed || craftHandle.disposed;
    },
    isDisposed() {
      return handleDisposed || craftHandle.disposed;
    },
    dispose: wrappedDispose,
  };
}

export { lerpColorHex, shadeColorHex };
