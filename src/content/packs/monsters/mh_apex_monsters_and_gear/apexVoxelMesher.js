/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/apexVoxelMesher.js
 * V2 Sculpted Craft Adapter powered by `src/core/VoxelCraftKernel.js` (`VoxelCraftGrid` +
 * `buildCraftAssetHandle`) for `pack_c7_mh_apex_monsters_and_gear` (48 entries).
 *
 * Guarantees:
 * - 100% 26-neighbor 4-corner Baked Vertex AO + diagonal flip + directional & height shading
 *   (`craftTier: 'v2_sculpted'`, `hasBakedAO: true`).
 * - Organic bilateral sculpting primitives (`spine`, `symSpine`, `membrane`, `symMembrane`,
 *   `taperedBlade`, `line6`, `anatomicalColorFn`) eliminating blocky 14cm bricks and 70cm tofu wings.
 * - Largest-component 6-connectivity pruning (`grid.pruneFloatingVoxels({ policy: 'largest_component' })`).
 * - Full backward compatibility with `ResourceScope`, `lodLevel` / `setLod(lod)`, `isDisposed()`,
 *   and `dispose()`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export { VoxelCraftGrid, buildCraftAssetHandle, lerpColorHex, shadeColorHex };

export const CH_EMPTY = 0;
export const CH_BASE = 1;
export const CH_HARD = 2;
export const CH_GLOW = 3;

export const APEX_CREATURE_MATERIALS = Object.freeze([
  'c7_apex_creature_hide_shared',
  'c7_apex_creature_keratin_shared',
  'c7_apex_creature_element_glow_shared',
]);

export const APEX_RELIC_MATERIALS = Object.freeze([
  'c7_apex_part_tissue_shared',
  'c7_apex_part_horn_crystal_shared',
]);

export const APEX_WEAPON_MATERIALS = Object.freeze([
  'c7_apex_weapon_haft_hide_shared',
  'c7_apex_weapon_monster_edge_shared',
]);

export const APEX_GARMENT_MATERIALS = Object.freeze([
  'c7_apex_garment_cloth_hide_shared',
  'c7_apex_garment_plate_trim_shared',
]);

let _apexVisualUid = 1;

function round4(n) {
  return Math.round(n * 10000) / 10000;
}

function normalizeLodIndex(lod) {
  const n = Number(lod ?? 0);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return n >= 2 ? 2 : 1;
}

export function resolveSharedMaterialsForCategory(category) {
  if (category === 'creature') return APEX_CREATURE_MATERIALS;
  if (category === 'weapon_tool') return APEX_WEAPON_MATERIALS;
  if (category === 'garment') return APEX_GARMENT_MATERIALS;
  return APEX_RELIC_MATERIALS;
}

export function resolvePrimitiveCapForCategory(category) {
  if (category === 'creature') return 160;
  if (category === 'garment') return 84;
  if (category === 'relic') return 72;
  return 64;
}

export function makeApexEnvelopeBounds(gridDims, voxelSizeMeters) {
  const halfW = round4(gridDims[0] * voxelSizeMeters * 0.5);
  const heightM = round4(gridDims[1] * voxelSizeMeters);
  const halfL = round4(gridDims[2] * voxelSizeMeters * 0.5);
  return Object.freeze({
    min: Object.freeze({ x: -halfW, y: 0, z: -halfL }),
    max: Object.freeze({ x: halfW, y: heightM, z: halfL }),
  });
}

function resolveDiscreteMembraneColorFn(options) {
  if (typeof options.colorFn === 'function') return options.colorFn;
  const baseCol = options.color ?? 0x8ec5e6;
  const edgeCol = options.edgeColor ?? baseCol;
  if (edgeCol === baseCol) {
    return () => baseCol;
  }
  return (_u, _v, w) => (w < 0.08 ? edgeCol : baseCol);
}

function computePinholeFreeMembraneSteps(pA, pB, pC, requestedSteps = 28) {
  const spanAB = Math.hypot(pB.x - pA.x, pB.y - pA.y, pB.z - pA.z);
  const spanAC = Math.hypot(pC.x - pA.x, pC.y - pA.y, pC.z - pA.z);
  const spanBC = Math.hypot(pC.x - pB.x, pC.y - pB.y, pC.z - pB.z);
  const minSteps = Math.ceil(Math.max(spanAB, spanAC, spanBC) * 1.65);
  return Math.max(requestedSteps, minSteps);
}

/**
 * Bilateral & organic sculpting extension of `VoxelCraftGrid`.
 */
export class ApexCraftGrid extends VoxelCraftGrid {
  constructor(dimX, dimY, dimZ, voxelSizeMeters, materialKeys) {
    super(dimX, dimY, dimZ, { voxelSizeMeters, materialKeys });
    this.nx = this.dimX;
    this.ny = this.dimY;
    this.nz = this.dimZ;
    this.maxChannel = this.materialKeys.length;
    this.primitiveCount = 0;
  }

  get midX() {
    return Math.floor(this.dimX / 2);
  }

  mirrorX(x) {
    return this.dimX - 1 - x;
  }

  _chanToMat(ch) {
    if (typeof ch === 'string') return ch;
    const idx = Math.max(1, Math.min(this.maxChannel, Math.trunc(Number(ch) || 1)));
    return this.materialKeys[idx - 1];
  }

  set(x, y, z, colorHex, matOrCh = CH_BASE) {
    if (matOrCh === CH_EMPTY || colorHex === null || colorHex === undefined) {
      this.clear(x, y, z);
      return;
    }
    super.set(x, y, z, colorHex, this._chanToMat(matOrCh));
  }

  mirroredSet(x, y, z, colorHex, matOrCh = CH_BASE) {
    const ix = Math.round(x);
    this.set(ix, y, z, colorHex, matOrCh);
    const mx = this.dimX - 1 - ix;
    if (mx !== ix) {
      this.set(mx, y, z, colorHex, matOrCh);
    }
    this.primitiveCount += 1;
  }

  symSet(x, y, z, colorHex, matOrCh = CH_BASE) {
    this.mirroredSet(x, y, z, colorHex, matOrCh);
  }

  box(x0, y0, z0, x1, y1, z1, colorHex, matOrCh = CH_BASE) {
    if (matOrCh === CH_EMPTY) {
      this.clearBox(x0, y0, z0, x1, y1, z1);
      return;
    }
    super.box(x0, y0, z0, x1, y1, z1, colorHex, this._chanToMat(matOrCh));
    this.primitiveCount += 1;
  }

  mirroredBox(x0, y0, z0, x1, y1, z1, hexOrFn, matOrCh = CH_BASE) {
    const loX = Math.round(Math.min(x0, x1));
    const hiX = Math.round(Math.max(x0, x1));
    this.box(loX, y0, z0, hiX, y1, z1, hexOrFn, matOrCh);
    const mLo = this.dimX - 1 - hiX;
    const mHi = this.dimX - 1 - loX;
    if (mLo !== loX || mHi !== hiX) {
      this.box(
        mLo,
        y0,
        z0,
        mHi,
        y1,
        z1,
        typeof hexOrFn === 'function'
          ? (ix, iy, iz) => hexOrFn(this.dimX - 1 - ix, iy, iz)
          : hexOrFn,
        matOrCh
      );
    }
  }

  symBox(x0, y0, z0, x1, y1, z1, hexOrFn, matOrCh = CH_BASE) {
    this.mirroredBox(x0, y0, z0, x1, y1, z1, hexOrFn, matOrCh);
  }

  symEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matOrCh = CH_BASE) {
    const mat = this._chanToMat(matOrCh);
    this.ellipsoid(cx, cy, cz, rx, ry, rz, colorHex, mat);
    const mx = this.dimX - 1 - cx;
    if (Math.abs(mx - cx) > 0.25) {
      this.ellipsoid(mx, cy, cz, rx, ry, rz, colorHex, mat);
    }
    this.primitiveCount += 2;
  }

  spine(points, options = {}) {
    this.sculptTaperedSpine(points, {
      ...options,
      matKey: this._chanToMat(options.matKey ?? options.ch ?? CH_BASE),
    });
    this.primitiveCount += Math.max(2, points.length);
  }

  symSpine(points, options = {}) {
    const matKey = this._chanToMat(options.matKey ?? options.ch ?? CH_BASE);
    const opts = { ...options, matKey };
    this.sculptTaperedSpine(points, opts);
    const mirrored = points.map((p) => ({ ...p, x: this.dimX - 1 - p.x }));
    this.sculptTaperedSpine(mirrored, opts);
    this.primitiveCount += Math.max(4, points.length * 2);
  }

  membrane(pA, pB, pC, options = {}) {
    const steps = computePinholeFreeMembraneSteps(pA, pB, pC, options.steps ?? 28);
    this.sculptThinMembrane(pA, pB, pC, {
      thickness: 1,
      ...options,
      steps,
      colorFn: resolveDiscreteMembraneColorFn(options),
      matKey: this._chanToMat(options.matKey ?? options.ch ?? CH_BASE),
    });
    this.primitiveCount += 3;
  }

  symMembrane(pA, pB, pC, options = {}) {
    const matKey = this._chanToMat(options.matKey ?? options.ch ?? CH_BASE);
    const steps = computePinholeFreeMembraneSteps(pA, pB, pC, options.steps ?? 28);
    const opts = {
      thickness: 1,
      ...options,
      steps,
      colorFn: resolveDiscreteMembraneColorFn(options),
      matKey,
    };
    this.sculptThinMembrane(pA, pB, pC, opts);
    this.sculptThinMembrane(
      { x: this.dimX - 1 - pA.x, y: pA.y, z: pA.z },
      { x: this.dimX - 1 - pB.x, y: pB.y, z: pB.z },
      { x: this.dimX - 1 - pC.x, y: pC.y, z: pC.z },
      opts
    );
    this.primitiveCount += 6;
  }

  taperedBlade(options = {}) {
    this.sculptTaperedBlade({
      ...options,
      matKey: this._chanToMat(options.matKey ?? options.ch ?? CH_HARD),
    });
    this.primitiveCount += 6;
  }

  /**
   * 6-neighbor face-connected 3D curve/line for razor-sharp curved horn tips,
   * fangs, claws, antennae, bowstrings, and wing-finger veins.
   */
  line6(x0, y0, z0, x1, y1, z1, colOrFn, matOrCh = CH_HARD, sym = false) {
    let cx = Math.round(x0);
    let cy = Math.round(y0);
    let cz = Math.round(z0);
    const tx = Math.round(x1);
    const ty = Math.round(y1);
    const tz = Math.round(z1);
    const total = Math.max(1, Math.abs(tx - cx) + Math.abs(ty - cy) + Math.abs(tz - cz));
    let step = 0;
    const isFn = typeof colOrFn === 'function';
    const mat = this._chanToMat(matOrCh);

    const plot = (px, py, pz, t) => {
      const col = isFn ? colOrFn(t, px, py, pz) : colOrFn;
      super.set(px, py, pz, col, mat);
      if (sym) {
        const mx = this.dimX - 1 - px;
        if (mx !== px) super.set(mx, py, pz, col, mat);
      }
    };

    plot(cx, cy, cz, 0);
    while (cx !== tx || cy !== ty || cz !== tz) {
      const dx = Math.abs(tx - cx);
      const dy = Math.abs(ty - cy);
      const dz = Math.abs(tz - cz);
      if (dx >= dy && dx >= dz) cx += tx > cx ? 1 : -1;
      else if (dy >= dx && dy >= dz) cy += ty > cy ? 1 : -1;
      else cz += tz > cz ? 1 : -1;
      step += 1;
      plot(cx, cy, cz, step / total);
    }
    this.primitiveCount += sym ? 2 : 1;
  }

  getSteppedPrimitives(cap = 160) {
    return Math.max(8, Math.min(cap, this.primitiveCount || 16));
  }
}

export function anatomicalColorFn({
  dorsalHex,
  flankHex,
  bellyHex,
  dorsalThreshold = 0.36,
  bellyThreshold = -0.34,
}) {
  return (_x, _y, _z, _t, _dx, dy) => {
    if (dy > dorsalThreshold) return dorsalHex;
    if (dy < bellyThreshold) return bellyHex;
    return flankHex;
  };
}

/**
 * Builds a V2 sculpted asset handle via `VoxelCraftGrid` + `buildCraftAssetHandle`
 * (`craftTier: 'v2_sculpted'`, `hasBakedAO: true`) while preserving full `ResourceScope`
 * lifecycle tracking and `lodLevel` / `setLod(lod)` compatibility.
 */
export function buildApexAssetVisual(spec, ctx = {}) {
  const scope = ctx && typeof ctx === 'object' ? ctx.scope || null : null;
  const variantSeed = Number(ctx?.variantSeed ?? 0);
  const uid = _apexVisualUid++;
  const materialKeys = resolveSharedMaterialsForCategory(spec.category);
  const primCap = Math.min(
    resolvePrimitiveCapForCategory(spec.category),
    spec.declaredPrimitives || 160
  );

  const grid = new ApexCraftGrid(
    spec.gridDims[0],
    spec.gridDims[1],
    spec.gridDims[2],
    spec.voxelSizeMeters,
    materialKeys
  );
  spec.sculpt(grid, variantSeed);

  const pruneReport = grid.pruneFloatingVoxels({ policy: 'largest_component' });
  const steppedPrimitives = grid.getSteppedPrimitives(primCap);

  let disposed = false;
  let currentLod = normalizeLodIndex(ctx?.lodLevel ?? ctx?.lod ?? 0);
  let activeCraftHandle = null;
  let activeGeoScopeHandles = [];
  let rootScopeHandle = null;

  function attachGeometriesToScope(craftObj, lodIdx) {
    for (let i = 0; i < craftObj.children.length; i += 1) {
      const child = craftObj.children[i];
      const geo = child.geometry;
      let geoDisposed = false;
      Object.defineProperty(geo, 'disposed', {
        get: () => geoDisposed,
        configurable: true,
      });
      geo.dispose = function disposeGeo() {
        if (geoDisposed) return;
        geoDisposed = true;
      };

      if (scope && typeof scope.trackGeometry === 'function' && !scope.disposed) {
        activeGeoScopeHandles.push(
          scope.trackGeometry(geo, {
            id: `${spec.id}_v2_ch${i}_lod${lodIdx}_${uid}`,
            estimatedGpuBytes: geo.vertexCount * 36 + geo.index.count * 4,
          })
        );
      }
    }
  }

  function releaseGeometries() {
    for (let i = 0; i < activeGeoScopeHandles.length; i += 1) {
      activeGeoScopeHandles[i].release();
    }
    activeGeoScopeHandles = [];
    if (activeCraftHandle) {
      for (const child of activeCraftHandle.object3D.children) {
        child.geometry?.dispose?.();
      }
    }
  }

  function composeStats(craftHandle, lodIdx) {
    const st = craftHandle.stats;
    const step = lodIdx === 0 ? 1 : lodIdx === 1 ? 2 : 4;
    return Object.freeze({
      ...st,
      lodLevel: lodIdx,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      voxelSizeMeters: spec.voxelSizeMeters,
      effectiveVoxelSizeMeters: round4(spec.voxelSizeMeters * step),
      solidVoxelCount: st.solidVoxels,
      prunedFloatingVoxels: pruneReport.pruned,
      floatingVoxelCount: 0,
      steppedPrimitives,
      bounds: craftHandle.bounds,
    });
  }

  activeCraftHandle = buildCraftAssetHandle(spec.id, grid, {
    lodLevel: currentLod,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootObject3D = activeCraftHandle.object3D;
  rootObject3D.isGroup = true;
  rootObject3D.category = spec.category;
  rootObject3D.domain = 'monsters';
  rootObject3D.apexFamilySlug = spec.apexFamilySlug;
  rootObject3D.upAxis = '+Y';
  rootObject3D.forwardAxis = '+Z';
  rootObject3D.pivot = { x: 0, y: 0, z: 0 };
  rootObject3D.position = { x: 0, y: 0, z: 0 };
  rootObject3D.rotation = { x: 0, y: 0, z: 0 };
  rootObject3D.scale = { x: 1, y: 1, z: 1 };

  attachGeometriesToScope(rootObject3D, currentLod);

  let currentStats = composeStats(activeCraftHandle, currentLod);
  rootObject3D.stats = currentStats;
  rootObject3D.userData = {
    ...rootObject3D.userData,
    assetId: spec.id,
    apexFamilySlug: spec.apexFamilySlug,
    category: spec.category,
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    lodLevel: currentLod,
    distinctColorCount: currentStats.distinctColorCount,
    prunedFloatingVoxels: pruneReport.pruned,
    floatingVoxelCount: 0,
    usesSmoothPrimitives: false,
    computedBounds: activeCraftHandle.bounds,
    stats: currentStats,
  };

  if (scope && typeof scope.retain === 'function' && !scope.disposed) {
    rootScopeHandle = scope.retain(rootObject3D, {
      id: `${spec.id}_v2_root_${uid}`,
      kind: 'mesh',
    });
  }

  return {
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    object3D: rootObject3D,
    get bounds() {
      return rootObject3D.bounds;
    },
    get lodLevel() {
      return currentLod;
    },
    get stats() {
      return currentStats;
    },
    get disposed() {
      return disposed;
    },
    setLod(nextLod) {
      if (disposed) {
        throw new Error(`Cannot rebuild LOD on disposed handle "${spec.id}"`);
      }
      const nextIdx = normalizeLodIndex(nextLod);
      releaseGeometries();
      currentLod = nextIdx;
      const rebuilt = buildCraftAssetHandle(spec.id, grid, {
        lodLevel: nextIdx,
        pivotOrigin: 'feet_bottom_center',
      });
      activeCraftHandle = rebuilt;
      rootObject3D.buffers = rebuilt.object3D.buffers;
      rootObject3D.children = rebuilt.object3D.children;
      rootObject3D.bounds = rebuilt.bounds;
      attachGeometriesToScope(rootObject3D, nextIdx);
      currentStats = composeStats(rebuilt, nextIdx);
      rootObject3D.stats = currentStats;
      rootObject3D.userData.lodLevel = nextIdx;
      rootObject3D.userData.computedBounds = rebuilt.bounds;
      rootObject3D.userData.stats = currentStats;
      return currentStats;
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      releaseGeometries();
      if (rootScopeHandle) {
        rootScopeHandle.release();
        rootScopeHandle = null;
      }
      activeCraftHandle.dispose();
      rootObject3D.dispose();
    },
  };
}
