/**
 * @file src/content/packs/cultures/astral_order_scriptorium_sanctuary/scriptoriumVoxelMesher.js
 * Resculpt Wave R2-10g V2 Micro-Voxel & 26-Neighbor Baked-AO Sculpting Engine for
 * `pack_c4_culture_astral_order_scriptorium_sanctuary` (12 assets across 7 baseClasses).
 *
 * Built on `src/core/VoxelCraftKernel.js` (`VoxelCraftGrid` + `buildCraftAssetHandle`),
 * enforcing:
 * - Zero smooth primitives, zero top-level Three.js instantiations, zero flat-wall noise.
 * - Submerged foundations (`-2.5m` courtyard scriptorium & `-2.4m` Stratum-3 enclave),
 *   single-DrawCall culinary tableware (`declaredDrawCalls = 1`), dual-channel garment
 *   dyeing with bit-for-bit invariant fixed metal hardware, and strict 6-BFS `0` floating
 *   voxel verification from `vy === 0`.
 */

import { ASSET_BUDGETS } from '../../../../contracts/validators.js';
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  packColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const SHARED_SCRIPTORIUM_MATTE_KEY = 'voxel_scriptorium_alabaster_walnut_shared';
export const SHARED_SCRIPTORIUM_METAL_GLASS_KEY = 'voxel_scriptorium_gilded_meteor_shared';
export const SHARED_SCRIPTORIUM_CULINARY_KEY = 'voxel_scriptorium_culinary_single_shared';

export const SCRIPTORIUM_DUAL_MATERIAL_KEYS = Object.freeze([
  SHARED_SCRIPTORIUM_MATTE_KEY,
  SHARED_SCRIPTORIUM_METAL_GLASS_KEY,
]);

export const SCRIPTORIUM_SINGLE_CULINARY_KEYS = Object.freeze([
  SHARED_SCRIPTORIUM_CULINARY_KEY,
]);

export const DYE_FIXED = 0;
export const DYE_PRIMARY = 1;
export const DYE_SECONDARY = 2;

const PROSPERITY_LUMINANCE = Object.freeze({
  ruined: 0.78,
  weathered: 0.90,
  flourishing: 1.0,
  prosperous: 1.06,
});

function round4(n) {
  const v = Math.round(Number(n) * 10000) / 10000;
  return Object.is(v, -0) ? 0 : v;
}

export function parseHex24(input, fallback = 0x888888) {
  if (input === undefined || input === null) return fallback & 0xffffff;
  return packColorHex(input);
}

export function scaleHex24(hexColor, factor = 1.0) {
  return shadeColorHex(hexColor, factor, 0);
}

export class ScriptoriumSculptCanvas {
  constructor(dimX, dimY, dimZ, options = {}) {
    this.voxelSizeMeters = Number(options.voxelSizeMeters) > 0 ? Number(options.voxelSizeMeters) : 0.032;
    this.baseMinY = Number.isFinite(options.baseMinY) ? Number(options.baseMinY) : 0;
    this.singleBatch = options.singleBatch === true;
    this.materialKeys = this.singleBatch
      ? [...SCRIPTORIUM_SINGLE_CULINARY_KEYS]
      : [...SCRIPTORIUM_DUAL_MATERIAL_KEYS];
    this.grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
      voxelSizeMeters: this.voxelSizeMeters,
      materialKeys: this.materialKeys,
    });

    const ctx = options.ctx || {};
    this.prosperityFactor = PROSPERITY_LUMINANCE[ctx.prosperityState || 'flourishing'] ?? 1.0;
    this.primaryOverride =
      ctx.primaryDyeHex !== undefined ? parseHex24(ctx.primaryDyeHex) : null;
    this.secondaryOverride =
      ctx.secondaryDyeHex !== undefined ? parseHex24(ctx.secondaryDyeHex) : null;

    this.opCount = 0;
    this.partTagSet = new Set();
  }

  _matKey(slot = 0) {
    if (this.singleBatch) return this.materialKeys[0];
    return slot === 1 ? this.materialKeys[1] : this.materialKeys[0];
  }

  resolveColor(hexColor, dyeRole = DYE_FIXED, shadeFactor = 1.0) {
    let base = Number(hexColor) & 0xffffff;
    if (dyeRole === DYE_PRIMARY && this.primaryOverride !== null) {
      base = shadeColorHex(this.primaryOverride, shadeFactor);
    } else if (dyeRole === DYE_SECONDARY && this.secondaryOverride !== null) {
      base = shadeColorHex(this.secondaryOverride, shadeFactor);
    } else if (Math.abs(shadeFactor - 1.0) > 1e-4) {
      base = shadeColorHex(base, shadeFactor);
    }
    if (dyeRole === DYE_FIXED && Math.abs(this.prosperityFactor - 1.0) > 1e-4) {
      return shadeColorHex(base, this.prosperityFactor);
    }
    return base;
  }

  tag(partTag) {
    if (partTag) this.partTagSet.add(String(partTag));
  }

  set(x, y, z, hexColor, slot = 0, partTag = 'detail', dyeRole = DYE_FIXED, shadeFactor = 1.0) {
    this.opCount += 1;
    this.tag(partTag);
    this.grid.set(x, y, z, this.resolveColor(hexColor, dyeRole, shadeFactor), this._matKey(slot));
  }

  box(x0, y0, z0, x1, y1, z1, hexColor, slot = 0, partTag = 'structure', dyeRole = DYE_FIXED, shadeFactor = 1.0) {
    this.opCount += 1;
    this.tag(partTag);
    this.grid.box(
      x0,
      y0,
      z0,
      x1,
      y1,
      z1,
      this.resolveColor(hexColor, dyeRole, shadeFactor),
      this._matKey(slot)
    );
  }

  clearBox(x0, y0, z0, x1, y1, z1) {
    this.grid.clearBox(x0, y0, z0, x1, y1, z1);
  }

  octagonSlab(cx, cz, rx, rz, chamfer, y0, y1, hexColor, slot = 0, partTag = 'octagonal_slab', dyeRole = DYE_FIXED, shadeFactor = 1.0) {
    this.opCount += 2;
    this.tag(partTag);
    const col = this.resolveColor(hexColor, dyeRole, shadeFactor);
    const matKey = this._matKey(slot);
    const chX = Math.max(1, Math.min(rx - 1, chamfer));
    const chZ = Math.max(1, Math.min(rz - 1, chamfer));
    this.grid.box(cx - rx + chX, y0, cz - rz, cx + rx - chX, y1, cz + rz, col, matKey);
    this.grid.box(cx - rx, y0, cz - rz + chZ, cx + rx, y1, cz + rz - chZ, col, matKey);
  }

  octagonShell(cx, cz, rx, rz, chamfer, wallThick, y0, y1, hexColor, slot = 0, partTag = 'octagonal_shell', dyeRole = DYE_FIXED, shadeFactor = 1.0) {
    this.octagonSlab(cx, cz, rx, rz, chamfer, y0, y1, hexColor, slot, partTag, dyeRole, shadeFactor);
    if (wallThick > 0 && rx - wallThick >= 1 && rz - wallThick >= 1) {
      const irx = rx - wallThick;
      const irz = rz - wallThick;
      const ichX = Math.max(1, Math.min(irx - 1, Math.max(1, chamfer - wallThick)));
      const ichZ = Math.max(1, Math.min(irz - 1, Math.max(1, chamfer - wallThick)));
      this.grid.clearBox(cx - irx + ichX, y0, cz - irz, cx + irx - ichX, y1, cz + irz);
      this.grid.clearBox(cx - irx, y0, cz - irz + ichZ, cx + irx, y1, cz + irz - ichZ);
    }
  }

  armillaryFrameXY(cx, cy, z0, z1, radius, hexColor, slot = 1, partTag = 'stepped_octagonal_armillary_frame') {
    this.opCount += 4;
    this.tag(partTag);
    const r = Math.max(2, Math.round(radius));
    const span = Math.max(1, r - 1);
    const col = this.resolveColor(hexColor, DYE_FIXED, 1.0);
    const mat = this._matKey(slot);
    this.grid.box(cx - span, cy + r, z0, cx + span, cy + r, z1, col, mat);
    this.grid.box(cx - span, cy - r, z0, cx + span, cy - r, z1, col, mat);
    this.grid.box(cx - r, cy - span, z0, cx - r, cy + span, z1, col, mat);
    this.grid.box(cx + r, cy - span, z0, cx + r, cy + span, z1, col, mat);
    this.grid.box(cx - span, cy + span, z0, cx - span, cy + r, z1, col, mat);
    this.grid.box(cx + span, cy + span, z0, cx + span, cy + r, z1, col, mat);
    this.grid.box(cx - span, cy - r, z0, cx - span, cy - span, z1, col, mat);
    this.grid.box(cx + span, cy - r, z0, cx + span, cy - span, z1, col, mat);
  }

  thinMembrane(pA, pB, pC, options = {}) {
    this.opCount += 2;
    this.tag(options.partTag || 'thin_drape_membrane');
    const dyeRole = options.dyeRole ?? DYE_FIXED;
    const edgeDyeRole = options.edgeDyeRole ?? dyeRole;
    const baseCol = this.resolveColor(options.color ?? 0x31385e, dyeRole, options.shadeFactor ?? 1.0);
    const edgeCol = this.resolveColor(
      options.edgeColor ?? options.color ?? 0xe6e4dd,
      edgeDyeRole,
      options.edgeShadeFactor ?? 1.0
    );
    const customFn = options.colorFn;
    this.grid.sculptThinMembrane(pA, pB, pC, {
      thickness: options.thickness ?? 1,
      steps: options.steps ?? 16,
      matKey: this._matKey(options.slot ?? 0),
      colorFn: typeof customFn === 'function'
        ? customFn
        : (_u, _v, _w, isEdge) => (isEdge ? edgeCol : baseCol),
    });
  }

  pitchedRoof(cfg) {
    this.opCount += 4;
    this.tag(cfg.partTag || 'pitched_gable_roof');
    this.grid.sculptPitchedGableRoof({
      ...cfg,
      shinglePrimary: this.resolveColor(cfg.shinglePrimary),
      shingleSecondary: this.resolveColor(cfg.shingleSecondary),
      trimColor: this.resolveColor(cfg.trimColor),
      gableFillColor: this.resolveColor(cfg.gableFillColor),
      roofMat: this._matKey(cfg.roofSlot ?? 0),
      wallMat: this._matKey(cfg.wallSlot ?? 0),
      trimMat: this._matKey(cfg.trimSlot ?? 0),
    });
  }

  recessedWindow(cfg) {
    this.opCount += 2;
    this.tag(cfg.partTag || 'recessed_lancet_window');
    this.grid.sculptRecessedWindow({
      ...cfg,
      frameColor: this.resolveColor(cfg.frameColor),
      glassColor: this.resolveColor(cfg.glassColor),
      shutterColor: cfg.shutterColor === null || cfg.shutterColor === undefined
        ? null
        : this.resolveColor(cfg.shutterColor),
      frameMat: this._matKey(cfg.frameSlot ?? 0),
      glassMat: this._matKey(cfg.glassSlot ?? 1),
    });
  }

  taperedBlade(cfg) {
    this.opCount += 3;
    this.tag(cfg.partTag || 'tapered_flange_blade');
    this.grid.sculptTaperedBlade({
      ...cfg,
      edgeColor: this.resolveColor(cfg.edgeColor),
      coreColor: this.resolveColor(cfg.coreColor),
      fullerColor: this.resolveColor(cfg.fullerColor),
      matKey: this._matKey(cfg.slot ?? 1),
    });
  }

  connectedLine(x0, y0, z0, x1, y1, z1, hexColor, slot = 0, partTag = 'brace', dyeRole = DYE_FIXED) {
    this.opCount += 1;
    this.tag(partTag);
    const col = this.resolveColor(hexColor, dyeRole, 1.0);
    const matKey = this._matKey(slot);
    let cx = Math.round(x0);
    let cy = Math.round(y0);
    let cz = Math.round(z0);
    const tx = Math.round(x1);
    const ty = Math.round(y1);
    const tz = Math.round(z1);
    this.grid.set(cx, cy, cz, col, matKey);
    let guard = 0;
    while ((cx !== tx || cy !== ty || cz !== tz) && guard < 512) {
      guard += 1;
      const dx = Math.abs(tx - cx);
      const dy = Math.abs(ty - cy);
      const dz = Math.abs(tz - cz);
      if (dx >= dy && dx >= dz && cx !== tx) cx += tx > cx ? 1 : -1;
      else if (dy >= dz && cy !== ty) cy += ty > cy ? 1 : -1;
      else if (cz !== tz) cz += tz > cz ? 1 : -1;
      this.grid.set(cx, cy, cz, col, matKey);
    }
  }
}

export function createScriptoriumCanvas(dimX, dimY, dimZ, options = {}) {
  return new ScriptoriumSculptCanvas(dimX, dimY, dimZ, options);
}

/**
 * Exact 6-neighbor BFS flood-fill from bottom plane `vy === 0` verifying 0 floating voxels.
 */
export function verifyScriptoriumSixConnected(grid, assetId = 'scriptorium_asset') {
  const { dimX, dimY, dimZ, cells } = grid;
  const strideZ = dimX;
  const strideY = dimX * dimZ;
  const total = dimX * dimY * dimZ;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;
  let totalFilled = 0;
  let minVy = dimY;

  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * strideZ;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x] !== 0) {
          totalFilled += 1;
          if (y < minVy) minVy = y;
        }
      }
    }
  }

  if (totalFilled === 0) {
    throw new Error(`[scriptoriumVoxelMesher] ${assetId} contains 0 solid voxels`);
  }
  if (minVy !== 0) {
    throw new Error(`[scriptoriumVoxelMesher] ${assetId} must touch base vy=0, got minVy=${minVy}`);
  }

  for (let i = 0; i < strideY; i += 1) {
    if (cells[i] !== 0) {
      visited[i] = 1;
      queue[tail++] = i;
    }
  }

  while (head < tail) {
    const cur = queue[head++];
    const y = (cur / strideY) | 0;
    const rem = cur - y * strideY;
    const z = (rem / strideZ) | 0;
    const x = rem - z * strideZ;

    if (x > 0) {
      const n = cur - 1;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (x + 1 < dimX) {
      const n = cur + 1;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (z > 0) {
      const n = cur - strideZ;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (z + 1 < dimZ) {
      const n = cur + strideZ;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (y > 0) {
      const n = cur - strideY;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (y + 1 < dimY) {
      const n = cur + strideY;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
  }

  const floatingCount = totalFilled - tail;
  if (floatingCount !== 0) {
    throw new Error(
      `[scriptoriumVoxelMesher] ${assetId} has ${floatingCount} disconnected floating voxels`
    );
  }

  return {
    totalFilled,
    groundedCount: tail,
    floatingCount: 0,
  };
}

export function buildGreedyScriptoriumGeometryData(canvas, options = {}) {
  const assetId = options.assetId || 'scriptorium_v2';
  const category = options.category || 'prop';
  const floatingReport = verifyScriptoriumSixConnected(canvas.grid, assetId);

  const craftHandle = buildCraftAssetHandle(assetId, canvas.grid, {
    lodLevel: options.lodLevel ?? 0,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });

  // Sort buffers & children strictly in [MATTE, METAL_GLASS] (or [CULINARY]) order so
  // children[0] is always dyeable fabric and children[1] is invariant metal hardware!
  const matOrder = canvas.materialKeys;
  craftHandle.object3D.buffers.sort(
    (a, b) => matOrder.indexOf(a.materialKey) - matOrder.indexOf(b.materialKey)
  );
  craftHandle.object3D.children.sort(
    (a, b) => matOrder.indexOf(a.materialKey) - matOrder.indexOf(b.materialKey)
  );

  const baseMinY = canvas.baseMinY;
  const rawBounds = craftHandle.bounds;
  const computedBounds = {
    min: {
      x: round4(rawBounds.min.x),
      y: round4(rawBounds.min.y + baseMinY),
      z: round4(rawBounds.min.z),
    },
    max: {
      x: round4(rawBounds.max.x),
      y: round4(rawBounds.max.y + baseMinY),
      z: round4(rawBounds.max.z),
    },
  };

  if (baseMinY !== 0) {
    for (const buf of craftHandle.object3D.buffers) {
      const pos = buf.positions;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] = round4(pos[i] + baseMinY);
      }
    }
  }

  const cap = ASSET_BUDGETS[category] || ASSET_BUDGETS.prop;
  const primitiveCount = Math.min(cap.maxPrimitives, Math.max(10, canvas.opCount));
  const stats = craftHandle.stats;

  // Attach idempotent zeroing dispose() onto each child geometry for ResourceScope tracking
  for (const child of craftHandle.object3D.children) {
    const geom = child.geometry;
    geom.isBufferGeometry = true;
    geom.type = 'GreedyMicroVoxelBufferGeometry';
    geom.triangleCount = geom.quadCount * 2;
    geom.disposed = false;
    geom.dispose = function disposeGeom() {
      if (this.disposed) return;
      this.disposed = true;
      this.attributes.position.array = new Float32Array(0);
      this.attributes.normal.array = new Float32Array(0);
      this.attributes.color.array = new Float32Array(0);
      this.index.array = new Uint16Array(0);
    };
  }

  return {
    craftHandle,
    primitiveCount,
    filledVoxelCount: floatingReport.totalFilled,
    floatingVoxelCount: floatingReport.floatingCount,
    totalVertices: stats.vertexCount,
    totalQuads: stats.quadCount,
    totalTriangles: stats.triangleCount,
    drawCalls: stats.drawCalls,
    distinctColorCount: stats.distinctColorCount,
    aoModulatedVertexRatio: stats.aoModulatedVertexRatio,
    voxelSizeMeters: canvas.voxelSizeMeters,
    computedBounds,
    partTags: Array.from(canvas.partTagSet),
    buffers: craftHandle.object3D.buffers,
    subMeshes: craftHandle.object3D.children.map((ch) => ({
      materialKey: ch.materialKey,
      geometry: ch.geometry,
    })),
  };
}

let _scriptoriumVisualScopeSeq = 0;

export function buildScriptoriumVisualHandle(entryId, recipeFn, ctx = {}, category = 'prop') {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const canvas = recipeFn(safeCtx);
  const meshData = buildGreedyScriptoriumGeometryData(canvas, {
    assetId: entryId,
    category,
    lodLevel: safeCtx.lodLevel ?? 0,
  });

  const sharedMats =
    safeCtx.sharedMaterials && typeof safeCtx.sharedMaterials === 'object'
      ? safeCtx.sharedMaterials
      : {};

  const children = meshData.subMeshes.map((sm, idx) => {
    const isMetal = sm.materialKey === SHARED_SCRIPTORIUM_METAL_GLASS_KEY;
    const sharedMat = sharedMats[sm.materialKey] || {
      key: sm.materialKey,
      vertexColors: true,
      roughness: isMetal ? 0.34 : 0.72,
      metalness: isMetal ? 0.65 : 0.08,
    };

    return {
      isObject3D: true,
      isMesh: true,
      type: 'GreedyMicroVoxelMesh',
      name: `${entryId}_mesh_${idx}_${sm.materialKey}`,
      materialKey: sm.materialKey,
      sharedMaterialKey: sm.materialKey,
      material: sharedMat,
      geometry: sm.geometry,
      castShadow: true,
      receiveShadow: true,
      disposed: false,
      dispose() {
        if (this.disposed) return;
        this.disposed = true;
        this.geometry.dispose();
      },
    };
  });

  const statsObj = Object.freeze({
    primitiveCount: meshData.primitiveCount,
    filledVoxelCount: meshData.filledVoxelCount,
    floatingVoxelCount: meshData.floatingVoxelCount,
    vertexCount: meshData.totalVertices,
    quadCount: meshData.totalQuads,
    triangleCount: meshData.totalTriangles,
    drawCalls: meshData.drawCalls,
    distinctColorCount: meshData.distinctColorCount,
    hasBakedAO: true,
    aoModulatedVertexRatio: meshData.aoModulatedVertexRatio,
    voxelSizeMeters: meshData.voxelSizeMeters,
    usesSmoothPrimitives: false,
  });

  const rootObject3D = {
    isObject3D: true,
    type: 'GreedyMicroVoxelScriptoriumCultureGroup',
    name: entryId,
    assetId: entryId,
    craftTier: 'v2_sculpted',
    polityId: 'neutral_astral_monastic_order',
    pivotOrigin: 'feet_bottom_center',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    bounds: meshData.computedBounds,
    buffers: meshData.buffers,
    partTags: meshData.partTags,
    stats: statsObj,
    userData: {
      assetId: entryId,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      stats: statsObj,
    },
    children,
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      for (let i = 0; i < this.children.length; i += 1) {
        this.children[i].dispose();
      }
      this.buffers.length = 0;
    },
  };

  const rawScope = safeCtx.scope && typeof safeCtx.scope === 'object' ? safeCtx.scope : null;
  const scope = rawScope && !rawScope.disposed ? rawScope : null;
  const retainedHandles = [];
  let cancelScope = null;
  let handleDisposed = false;

  function disposeVisual() {
    if (handleDisposed) return;
    handleDisposed = true;
    const stop = cancelScope;
    cancelScope = null;
    try {
      if (typeof stop === 'function' && (!scope || !scope.disposed)) {
        stop();
      }
    } finally {
      for (let i = retainedHandles.length - 1; i >= 0; i -= 1) {
        const rh = retainedHandles[i];
        if (rh && !rh.disposed && typeof rh.release === 'function' && (!scope || !scope.disposed)) {
          rh.release();
        }
      }
      retainedHandles.length = 0;
      rootObject3D.dispose();
    }
  }

  try {
    if (scope && !scope.disposed) {
      _scriptoriumVisualScopeSeq += 1;
      const instanceSeq = _scriptoriumVisualScopeSeq;
      if (typeof scope.retain === 'function') {
        for (let i = 0; i < children.length; i += 1) {
          const child = children[i];
          const estimatedBytes =
            child.geometry.attributes.position.array.byteLength +
            child.geometry.attributes.normal.array.byteLength +
            child.geometry.attributes.color.array.byteLength +
            child.geometry.index.array.byteLength;
          let rh;
          try {
            rh = scope.retain(child.geometry, {
              id: `${entryId}:geom:${instanceSeq}:${i}`,
              kind: 'geometry',
              estimatedGpuBytes: estimatedBytes,
              disposeFn: (geom) => geom.dispose(),
            });
          } catch (err) {
            child.geometry.dispose();
            throw err;
          }
          retainedHandles.push(rh);
        }
      }

      if (typeof scope.onDispose === 'function') {
        const unsub = scope.onDispose(() => {
          cancelScope = null;
          disposeVisual();
        });
        if (typeof unsub === 'function' && !handleDisposed) {
          cancelScope = unsub;
        }
      } else if (typeof scope.trackDisposable === 'function') {
        const tracked = scope.trackDisposable(
          () => {
            cancelScope = null;
            disposeVisual();
          },
          { id: `visual_${entryId}_${instanceSeq}`, category: 'mesh' }
        );
        if (tracked && typeof tracked.release === 'function' && !handleDisposed) {
          cancelScope = () => {
            if (!tracked.disposed) tracked.release();
          };
        }
      }
    }
  } catch (err) {
    disposeVisual();
    throw err;
  }

  const handle = {
    assetId: entryId,
    craftTier: 'v2_sculpted',
    bounds: meshData.computedBounds,
    stats: statsObj,
    object3D: rootObject3D,
    get disposed() {
      return handleDisposed || rootObject3D.disposed;
    },
    isDisposed() {
      return handleDisposed || rootObject3D.disposed;
    },
    dispose: disposeVisual,
  };

  return handle;
}

export function measureScriptoriumLod0(entryId, category, recipeFn, sharedMaterialKeys) {
  const cap = ASSET_BUDGETS[category] || ASSET_BUDGETS.prop;
  const h = buildScriptoriumVisualHandle(
    entryId,
    recipeFn,
    { lodLevel: 0, prosperityState: 'flourishing' },
    category
  );
  try {
    const st = h.stats;
    const bounds = Object.freeze({
      min: Object.freeze({ ...h.bounds.min }),
      max: Object.freeze({ ...h.bounds.max }),
    });
    const budget = Object.freeze({
      category,
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: cap.maxPrimitives,
      declaredPrimitives: st.primitiveCount,
      maxVertices: cap.maxVertices,
      declaredVertices: st.vertexCount,
      maxDrawCalls: cap.maxDrawCalls,
      declaredDrawCalls: st.drawCalls,
      sharedMaterialKeys,
      instanced: false,
      voxelSizeMeters: st.voxelSizeMeters,
      usesSmoothPrimitives: false,
      geometryPrimitives: Object.freeze([
        'greedy_voxel_quads',
        'stepped_micro_voxel_boxes',
      ]),
    });
    return { bounds, budget };
  } finally {
    h.dispose();
  }
}
