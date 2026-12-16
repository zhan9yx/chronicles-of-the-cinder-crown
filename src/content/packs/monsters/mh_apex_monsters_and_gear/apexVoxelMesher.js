/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/apexVoxelMesher.js
 * V2 Sculpted Craft Adapter & V3.2 Articulated Rig Helper powered by `src/core/VoxelCraftKernel.js`
 * and `src/core/creature_motion/*` for `pack_c7_mh_apex_monsters_and_gear` (48 entries).
 *
 * Guarantees:
 * - 100% 26-neighbor 4-corner Baked Vertex AO + diagonal flip + directional & height shading.
 * - Largest-component 6-connectivity pruning (`grid.pruneFloatingVoxels({ policy: 'largest_component' })`).
 * - V3.2 parametric `motionProfile` (`CreatureMotionDriver`), `availableActions` (`actionsFor`),
 *   `bindMotion`, and 4-fold wing chains (`shoulder -> inner -> wrist -> tip`).
 */

import { actionsFor } from '../../../../core/creature_motion/CreatureActions.js';
import { CreatureMotionDriver } from '../../../../core/creature_motion/CreatureMotionDriver.js';
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  MASTER,
  finish,
  grid,
  paint,
  relief,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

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

/* ============================================================================
 * Session 2 Voxel V3.2 Mastercraft Shared Rig & Trophy Surface Helpers
 * ========================================================================== */

export const V3_RIG_PROFILES = Object.freeze({
  quadruped: { bones: 16, special: 'graze', pace: 5 },
  biped: { bones: 12, special: 'roar', pace: 4 },
  winged_drake: { bones: 18, special: 'fly', pace: 3 },
  avian: { bones: 10, special: 'fly', pace: 7 },
  serpentine_aquatic: { bones: 7, special: 'swim', pace: 3 },
  arachnid: { bones: 18, special: 'scuttle', pace: 8 },
  slime_elemental: { bones: 3, special: 'pulse', pace: 4 },
});

const V3_AXES = ['x', 'y', 'z'];
const V3_EMPTY = Object.freeze({});
const v3Vec = (x = 0, y = 0, z = 0) => ({ x, y, z });

export function qPaint(kind, hex, q = 2) {
  const fn = paint(kind, hex);
  return (x, y, z) =>
    fn(Math.floor(x / q) * q, Math.floor(y / q) * q, Math.floor(z / q) * q);
}

export function turnAxisY(g, cx, cz, profile, color, mat = 1) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    for (let y = y0; y <= y1; y += 1) {
      const r = Math.max(0.6, r0 + ((r1 - r0) * (y - y0)) / Math.max(1, y1 - y0));
      g.ellipsoid(cx, y, cz, r, 0.6, r, color, mat);
    }
  }
}

export function dualTonePaint(kindA, hexA, kindB, hexB, scale = 4, q = 1) {
  const pA = q > 1 ? qPaint(kindA, hexA, q) : paint(kindA, hexA);
  const pB = q > 1 ? qPaint(kindB, hexB, q) : paint(kindB, hexB);
  return (x, y, z) => {
    const band = Math.floor(x / scale) + Math.floor(y / scale) + Math.floor(z / scale);
    return band & 1 ? pA(x, y, z) : pB(x, y, z);
  };
}

export function countershadePaint(kind, dorsalHex, flankHex, bellyHex, yMid, halfH, q = 1) {
  const pD = q > 1 ? qPaint(kind, dorsalHex, q) : paint(kind, dorsalHex);
  const pF = q > 1 ? qPaint(kind, flankHex, q) : paint(kind, flankHex);
  const pB = q > 1 ? qPaint(kind, bellyHex, q) : paint(kind, bellyHex);
  return (x, y, z) => {
    const ny = (y - yMid) / Math.max(1, halfH);
    if (ny > 0.32) return pD(x, y, z);
    if (ny < -0.32) return pB(x, y, z);
    return pF(x, y, z);
  };
}

export function sculptTrophyPedestalV3(g, cfg) {
  const cx = cfg.cx ?? Math.floor(g.dimX / 2);
  const cz = cfg.cz ?? Math.floor(g.dimZ / 2);
  const rx = cfg.rx ?? 18;
  const rz = cfg.rz ?? 15;
  const wood = paint(cfg.baseKind ?? 'timber', cfg.baseHex ?? 0x4a2c1d);
  const trim = paint('metal', cfg.trimHex ?? 0xd49b38);
  const pad = paint(cfg.padKind ?? 'silk', cfg.padHex ?? 0x7c1d2e);
  const stone = paint('ashlar', cfg.stoneHex ?? 0x363d49);

  // 3-stepped beveled trophy plinth (y = 0..8)
  for (let h = 0; h < 3; h += 1) {
    const sx = rx - h * 2;
    const sz = rz - h * 2;
    g.box(cx - sx, h * 3, cz - sz, cx + sx, h * 3 + 2, cz + sz, h === 1 ? stone : wood);
  }
  // Velvet/fur specimen cushion at y = 9..10
  g.box(cx - rx + 5, 9, cz - rz + 5, cx + rx - 5, 10, cz + rz - 5, pad);

  // Four chased metal corner brackets & rivets
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const bx = cx + sx * (rx - 2);
      const bz = cz + sz * (rz - 2);
      g.box(bx - 1, 1, bz - 1, bx + 1, 8, bz + 1, trim, 'trophy_gleam');
      g.set(bx, 9, bz, 0xffe49c, 'trophy_gleam');
    }
  }

  // Front guild appraisal nameplate with relief frame
  const pw = Math.max(10, Math.min(20, rx - 4));
  const pz = cz + rz - 1;
  g.box(cx - Math.floor(pw / 2), 2, pz - 1, cx + Math.floor(pw / 2), 7, pz, trim, 'trophy_gleam');
  relief(g, cx - Math.floor(pw / 2) - 1, 1, pz, pw + 2, 6, 0xf7d57e);
  return { cx, cz, topY: 10, wood, trim, pad, stone };
}

export function finishV3Trophy(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return finish(id, g, ctx);
}

export function createV3ApexRig(id, vs, archetype, ctx = {}, options = {}) {
  const profile = { ...V3_RIG_PROFILES[archetype], ...options };
  const joints = Object.create(null);
  const nodes = [];
  const step = ctx.lodLevel >= 1 ? (profile.lodStep ?? 2) : 1;
  const bounds = {
    min: v3Vec(Infinity, Infinity, Infinity),
    max: v3Vec(-Infinity, -Infinity, -Infinity),
  };
  const stats = {
    vertexCount: 0,
    triangleCount: 0,
    drawCalls: 0,
    solidVoxels: 0,
    hasBakedAO: true,
    voxelSizeMeters: vs,
  };

  function bone(name, parent, origin, dims, anchor, sculpt) {
    const base = joints[parent];
    if (joints[name] || (!base && name !== 'root')) {
      throw new Error(`Invalid bone ${name}`);
    }
    const pivotLocal = v3Vec(
      ...origin.map((v, i) => (v - (base?.origin[i] ?? 0)) * vs)
    );
    const node = {
      name,
      origin,
      pivotLocal,
      position: { ...pivotLocal },
      rotation: v3Vec(),
      children: [],
      buffers: [],
      parentId: parent,
      isBone: true,
      side: /_L|_FL|_BL/.test(name) ? -1 : 1,
      phase: /_FL|_BR|_L_|_L1|_L3|_R2|_R4/.test(name) ? Math.PI : 0,
    };
    if (base) base.children.push(node);
    nodes.push(node);
    joints[name] = node;
    if (!sculpt) return;

    const g = grid(...dims, vs);
    sculpt(g, ...anchor);
    g.pruneFloatingVoxels({ policy: 'largest_component' });
    ctx.inspectGrid?.(
      g,
      name,
      origin.map((n, i) => n - anchor[i])
    );

    const meshGrid = step === 1 ? g : g.downsample(step);
    const mesh = meshGrid.meshWithBakedAO();
    if (!mesh.buffers.length) {
      throw new Error(`Empty bone ${name}`);
    }
    const lo = [Infinity, Infinity, Infinity];
    for (let i = 0; i < meshGrid.cells.length; i += 1) {
      if (meshGrid.cells[i]) {
        lo[0] = Math.min(lo[0], i % meshGrid.dimX);
        lo[1] = Math.min(lo[1], Math.floor(i / meshGrid._strideY));
        lo[2] = Math.min(lo[2], Math.floor(i / meshGrid.dimX) % meshGrid.dimZ);
      }
    }
    for (const [i, k] of V3_AXES.entries()) {
      const delta = (lo[i] * step - anchor[i]) * vs - mesh.bounds.min[k];
      for (const b of mesh.buffers) {
        for (let j = i; j < b.positions.length; j += 3) {
          b.positions[j] += delta;
        }
      }
      bounds.min[k] = Math.min(bounds.min[k], mesh.bounds.min[k] + delta + origin[i] * vs);
      bounds.max[k] = Math.max(bounds.max[k], mesh.bounds.max[k] + delta + origin[i] * vs);
    }
    node.buffers = mesh.buffers;
    node.voxelSizeMeters = meshGrid.voxelSizeMeters;
    for (const key of ['vertexCount', 'triangleCount', 'drawCalls', 'solidVoxels']) {
      stats[key] += mesh.stats[key];
    }
  }

  /**
   * World-lattice bone builder: author geometry directly in shared bind-pose lattice
   * coordinates `[wx, wy, wz]` inside `[wMin[0]..wMax[0], wMin[1]..wMax[1], wMin[2]..wMax[2]]`
   * around `origin`. Guarantees exact joint overlap with parent bone at `origin`.
   */
  function worldBone(name, parent, origin, wMin, wMax, sculptWorld) {
    const dims = [
      wMax[0] - wMin[0] + 1,
      wMax[1] - wMin[1] + 1,
      wMax[2] - wMin[2] + 1,
    ];
    const anchor = [
      origin[0] - wMin[0],
      origin[1] - wMin[1],
      origin[2] - wMin[2],
    ];
    bone(name, parent, origin, dims, anchor, (g) => {
      const ox = wMin[0];
      const oy = wMin[1];
      const oz = wMin[2];
      const wrapColor = (c) =>
        typeof c === 'function' ? (lx, ly, lz) => c(lx + ox, ly + oy, lz + oz) : c;
      const w = {
        g,
        set(x, y, z, c, m = 1) {
          g.set(Math.round(x) - ox, Math.round(y) - oy, Math.round(z) - oz, wrapColor(c), m);
        },
        box(x0, y0, z0, x1, y1, z1, c, m = 1) {
          g.box(
            Math.round(x0) - ox,
            Math.round(y0) - oy,
            Math.round(z0) - oz,
            Math.round(x1) - ox,
            Math.round(y1) - oy,
            Math.round(z1) - oz,
            wrapColor(c),
            m
          );
        },
        ellipsoid(x, y, z, rx, ry, rz, c, m = 1) {
          g.ellipsoid(x - ox, y - oy, z - oz, rx, ry, rz, wrapColor(c), m);
        },
        strand(pts, c, r = 0, m = 1) {
          strand(
            g,
            pts.map(([px, py, pz]) => [px - ox, py - oy, pz - oz]),
            wrapColor(c),
            r,
            m
          );
        },
      };
      sculptWorld(w);
    });
  }

  function complete() {
    const root = joints.root;
    stats.voxelSizeMeters = vs * step;
    for (const k of V3_AXES) {
      const shift = k === 'y' ? bounds.min[k] : (bounds.min[k] + bounds.max[k]) / 2;
      root.position[k] = root.pivotLocal[k] -= shift;
      for (const side of ['min', 'max']) {
        bounds[side][k] = +(bounds[side][k] - shift).toFixed(5);
      }
    }
    const schema = 'voxel_v3_articulated';
    Object.assign(root, {
      assetId: id,
      craftTier: MASTER,
      rigSchema: schema,
      bounds,
      stats,
      userData: { hasBakedAO: true },
    });
    let disposed = false;
    const { pace, special } = profile;

    for (const side of ['L', 'R']) {
      const outer = `wing_${side}_outer`;
      const wrist = joints[`wing_${side}_wrist`];
      if (wrist && !joints[outer]) {
        Object.defineProperty(joints, outer, { value: wrist });
      }
    }

    function sample(pose, t, clip = 'idle', params = V3_EMPTY) {
      if (clip === 'special') clip = special;
      const run = clip === 'run';
      const speed = run ? 1.85 : 1;
      const stride =
        run ? 0.63 : clip === 'walk' || clip === 'scuttle' || clip === 'swim' ? 0.36 : 0;
      const beat = t * pace * speed;
      const breath = Math.sin(2 * t);
      const attack = clip === 'attack' ? Math.pow((1 - Math.cos(5 * t)) * 0.5, 3) : 0;

      for (let i = 0; i < pose.length; i += 1) {
        const n = pose[i];
        const key = n.name;
        const r = n.rotation;
        const p = n.position;
        const b = n.pivotLocal;
        p.x = b.x;
        p.y = b.y;
        p.z = b.z;
        r.x = 0;
        r.y = 0;
        r.z = 0;
        const swing = Math.sin(beat + n.phase);
        if (key === 'pelvis' || key === 'torso' || key === 'body' || key.startsWith('spine_')) {
          p.y += vs * (0.5 * breath + stride * Math.abs(swing) * 2 + (clip === 'fly' ? 5 * Math.sin(4 * t) : 0));
          r.x = 0.018 * breath - 0.16 * attack;
          if (archetype === 'slime_elemental' || archetype === 'serpentine_aquatic') {
            r.y = stride * 0.25 * Math.sin(beat);
            if (clip === special) r.z = 0.2 * Math.sin(beat);
          }
          if (clip === 'pulse') p.y += vs * 4 * Math.sin(beat);
        } else if (key.startsWith('leg_') || key.startsWith('arm_')) {
          r.x = stride * (key.endsWith('lower') ? Math.max(0, -swing) * 1.18 : swing);
          if (clip === 'scuttle') r.z = n.side * 0.32 * Math.cos(beat + n.phase);
          if (clip === 'fly') r.x = 0.7;
        } else if (key.startsWith('neck') || key === 'head') {
          r.x =
            0.036 * breath +
            0.25 * attack +
            (clip === 'graze' ? 0.62 + 0.07 * Math.sin(3 * t) : 0) +
            (params.headLook?.pitch ?? 0) * 0.33;
          r.y = 0.05 * Math.sin(t * 1.5) + (params.headLook?.yaw ?? 0) * 0.33;
        } else if (key === 'jaw') {
          r.x = 0.05 + 0.04 * breath + 0.62 * attack + (clip === 'roar' ? 0.65 : 0);
        } else if (key.startsWith('ear') || key.startsWith('frill') || key.startsWith('rostrum')) {
          r.z = n.side * (0.12 + 0.1 * Math.sin(4 * t + n.side) + 0.24 * attack);
        } else if (key.startsWith('wing')) {
          const fold = key.endsWith('tip')
            ? 3
            : key.endsWith('wrist') || key.endsWith('outer')
              ? 2
              : key.endsWith('inner')
                ? 1
                : 0;
          r.z =
            n.side *
            ((clip === 'fly' ? 0.58 : 0.055) *
              Math.sin(t * (clip === 'fly' ? 5 : 2) - fold * 0.45) +
              0.22 * attack);
        } else if (key.startsWith('tail') || key.startsWith('segment') || key === 'stinger') {
          r.y = (clip === 'swim' ? 0.42 : 0.14) * Math.sin(t * (2 + stride * 5) - i * 0.63);
          r.x = 0.06 * Math.sin(3 * t - i * 0.35);
        } else if (
          key.startsWith('fin') ||
          key.startsWith('pelvic') ||
          key.startsWith('fluke') ||
          key === 'dorsal' ||
          key === 'adipose'
        ) {
          r.z = n.side * (0.12 * breath + (clip === 'swim' ? 0.38 : 0.22 * stride) * Math.sin(beat + n.phase));
          r.x = 0.12 * attack;
        } else if (key.startsWith('trunk')) {
          r.x = -0.18 + 0.16 * Math.sin(2.5 * t) - 0.45 * attack + (clip === 'graze' ? 0.38 : 0);
          r.y = 0.12 * Math.cos(2 * t);
        } else if (key.startsWith('claw')) {
          r.y = n.side * (0.12 + 0.08 * breath - 0.45 * attack);
        } else if (key.startsWith('foot') || key.startsWith('paw')) {
          r.x = -stride * 0.35 * swing;
        }
        profile.solve?.(n, t, clip, params, { beat, breath, attack, stride, swing });
        if (n.object3D) {
          n.object3D.rotation.set(r.x, r.y, r.z);
          n.object3D.position.set(p.x, p.y, p.z);
        }
      }
    }

    function animate(t, clip = 'idle', params = V3_EMPTY) {
      if (!disposed) sample(nodes, t, clip, params);
    }

    function bindMotion(group, dna, instanceId) {
      const pose = nodes.map((n) => ({
        ...n,
        rotation: v3Vec(),
        position: { ...n.pivotLocal },
        object3D: group.getObjectByName(n.name),
      }));
      const clone = {
        assetId: id,
        archetype,
        special,
        joints: pose,
        animate: (t, clip, params) => sample(pose, t, clip, params),
      };
      return new CreatureMotionDriver(clone, dna, instanceId, pace);
    }

    const handle = {
      assetId: id,
      special,
      object3D: root,
      bindMotion,
      bounds,
      stats,
      joints,
      archetype,
      rigSchema: schema,
      craftTier: MASTER,
      clips: ['idle', 'walk', 'run', 'attack', special],
      animate,
      get disposed() {
        return disposed;
      },
      isDisposed: () => disposed,
      dispose() {
        disposed = true;
        for (const n of nodes) {
          n.object3D = null;
          n.buffers.length = 0;
          n.children.length = 0;
        }
      },
    };

    const declared = ctx.availableActions ?? options.availableActions;
    const dna =
      ctx.motionProfile ??
      options.motionProfile ??
      (declared ? V3_EMPTY : null);
    if (dna || declared) {
      handle.availableActions = actionsFor(
        archetype,
        nodes,
        declared ?? dna?.availableActions,
        id
      );
      if (dna) {
        const driver = new CreatureMotionDriver(
          handle,
          dna,
          ctx.instanceId ?? id,
          pace
        );
        handle.motionProfile = driver.dna;
        handle.animate = driver.update.bind(driver);
      }
    }

    return handle;
  }

  return { bone, worldBone, complete, joints };
}
