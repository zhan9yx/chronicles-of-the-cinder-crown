/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/voxelRanchMesher.js
 * V2 Sculpted Micro-Voxel Mesher & Organic/Architectural Helpers for
 * `pack_c8_ranch_livestock_pets_and_coops`, powered by `src/core/VoxelCraftKernel.js`
 * (`VoxelCraftGrid` + `buildCraftAssetHandle`, 26-neighbor Baked Vertex AO, directional
 * hemisphere shading, organic tapered spines, thin feather/wing membranes, and pitched roofs).
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export { lerpColorHex, shadeColorHex };

const RGB_MASK = 0x00ffffff;

export const SHARED_RANCH_MATERIALS = Object.freeze({
  fauna: Object.freeze([
    'voxel_c8_ranch_livestock_hide_shared',
    'voxel_c8_ranch_livestock_horn_shared',
  ]),
  pet: Object.freeze([
    'voxel_c8_ranch_companion_coat_shared',
    'voxel_c8_ranch_companion_eye_shared',
  ]),
  prop: Object.freeze([
    'voxel_c8_ranch_coop_timber_shared',
    'voxel_c8_ranch_coop_iron_shared',
  ]),
});

export function modulateProsperityHex(hex, prosperityState) {
  if (prosperityState !== 'ruined' && prosperityState !== 'weathered') {
    return (Number(hex) & RGB_MASK) >>> 0;
  }
  const factor = prosperityState === 'ruined' ? 0.74 : 0.88;
  return shadeColorHex(hex, factor, 0);
}

/**
 * High-craft 3D micro-voxel volume wrapping `VoxelCraftGrid` with proportional rasterization
 * (`sculptScale`), bilateral `sym*` helpers around `centerX`, and prosperity tint support.
 */
export class RanchVoxelVolume {
  constructor(
    sx,
    sy,
    sz,
    voxelSizeMeters = 0.04,
    singleMaterialOnly = false,
    options = {}
  ) {
    this.sx = Math.max(8, sx | 0);
    this.sy = Math.max(8, sy | 0);
    this.sz = Math.max(8, sz | 0);
    this.voxelSizeMeters = Number(voxelSizeMeters);
    this.singleMaterialOnly = Boolean(singleMaterialOnly);
    this.sculptScale = Number(options.sculptScale) > 0 ? Number(options.sculptScale) : 1.0;
    this.prosperityState = options.prosperityState || 'flourishing';
    const matKeys = Array.isArray(options.materialKeys) && options.materialKeys.length > 0
      ? [...options.materialKeys]
      : ['ranch_primary_shared', 'ranch_secondary_shared'];

    const rsx = Math.max(8, Math.round(this.sx * this.sculptScale));
    const rsy = Math.max(8, Math.round(this.sy * this.sculptScale));
    const rsz = Math.max(8, Math.round(this.sz * this.sculptScale));

    this.craftGrid = new VoxelCraftGrid(rsx, rsy, rsz, {
      voxelSizeMeters: this.voxelSizeMeters,
      materialKeys: matKeys,
    });
    this.materialKeys = matKeys;
    this.steppedPrimitiveCount = 0;
  }

  get centerX() {
    return (this.sx - 1) * 0.5;
  }

  get centerZ() {
    return (this.sz - 1) * 0.5;
  }

  _sx(x) {
    return (x / Math.max(1, this.sx - 1)) * (this.craftGrid.dimX - 1);
  }

  _sy(y) {
    return y * this.sculptScale;
  }

  _sz(z) {
    return (z / Math.max(1, this.sz - 1)) * (this.craftGrid.dimZ - 1);
  }

  _sr(r) {
    return Math.max(0.80, r * this.sculptScale);
  }

  _matKey(bucket = 0) {
    if (this.singleMaterialOnly) return this.materialKeys[0];
    const idx = (bucket | 0) >= 1 ? Math.min(1, this.materialKeys.length - 1) : 0;
    return this.materialKeys[idx];
  }

  _tint(hex) {
    if (hex === null || hex === undefined || hex === 0) return null;
    return modulateProsperityHex(hex, this.prosperityState);
  }

  inBounds(vx, vy, vz) {
    return vx >= 0 && vx < this.sx && vy >= 0 && vy < this.sy && vz >= 0 && vz < this.sz;
  }

  set(vx, vy, vz, colorHex, bucket = 0) {
    const rx = Math.round(this._sx(vx));
    const ry = Math.round(this._sy(vy));
    const rz = Math.round(this._sz(vz));
    const col = this._tint(colorHex);
    if (col === null) {
      this.craftGrid.clear(rx, ry, rz);
      return;
    }
    this.craftGrid.set(rx, ry, rz, col, this._matKey(bucket));
  }

  clear(vx, vy, vz) {
    this.craftGrid.clear(
      Math.round(this._sx(vx)),
      Math.round(this._sy(vy)),
      Math.round(this._sz(vz))
    );
  }

  clearBox(x0, y0, z0, x1, y1, z1) {
    const rx0 = Math.round(this._sx(Math.min(x0, x1)));
    const rx1 = Math.round(this._sx(Math.max(x0, x1)));
    const ry0 = Math.round(this._sy(Math.min(y0, y1)));
    const ry1 = Math.round(this._sy(Math.max(y0, y1)));
    const rz0 = Math.round(this._sz(Math.min(z0, z1)));
    const rz1 = Math.round(this._sz(Math.max(z0, z1)));
    this.craftGrid.clearBox(rx0, ry0, rz0, rx1, ry1, rz1);
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, bucket = 0) {
    const rx0 = Math.round(this._sx(Math.min(x0, x1)));
    const rx1 = Math.round(this._sx(Math.max(x0, x1)));
    const ry0 = Math.round(this._sy(Math.min(y0, y1)));
    const ry1 = Math.round(this._sy(Math.max(y0, y1)));
    const rz0 = Math.round(this._sz(Math.min(z0, z1)));
    const rz1 = Math.round(this._sz(Math.max(z0, z1)));
    if (rx0 > rx1 || ry0 > ry1 || rz0 > rz1) return;

    this.steppedPrimitiveCount += 1;
    const matKey = this._matKey(bucket);
    if (typeof colorOrFn === 'function') {
      const invS = 1 / this.sculptScale;
      const ax = Math.max(0, Math.min(this.craftGrid.dimX - 1, rx0));
      const bx = Math.max(0, Math.min(this.craftGrid.dimX - 1, rx1));
      const ay = Math.max(0, Math.min(this.craftGrid.dimY - 1, ry0));
      const by = Math.max(0, Math.min(this.craftGrid.dimY - 1, ry1));
      const az = Math.max(0, Math.min(this.craftGrid.dimZ - 1, rz0));
      const bz = Math.max(0, Math.min(this.craftGrid.dimZ - 1, rz1));
      for (let iy = ay; iy <= by; iy += 1) {
        for (let iz = az; iz <= bz; iz += 1) {
          for (let ix = ax; ix <= bx; ix += 1) {
            const raw = colorOrFn(Math.round(ix * invS), Math.round(iy * invS), Math.round(iz * invS));
            const col = this._tint(raw);
            if (col !== null) {
              this.craftGrid.set(ix, iy, iz, col, matKey);
            }
          }
        }
      }
    } else {
      const col = this._tint(colorOrFn);
      if (col !== null) {
        this.craftGrid.box(rx0, ry0, rz0, rx1, ry1, rz1, col, matKey);
      }
    }
  }

  symBox(dx0, y0, z0, dx1, y1, z1, colorOrFn, bucket = 0) {
    const cx = this.centerX;
    const a = Math.min(dx0, dx1);
    const b = Math.max(dx0, dx1);
    this.box(cx + a, y0, z0, cx + b, y1, z1, colorOrFn, bucket);
    if (Math.abs(a) > 0.05 || Math.abs(b) > 0.05) {
      this.box(cx - b, y0, z0, cx - a, y1, z1, colorOrFn, bucket);
    }
  }

  symSet(dx, y, z, colorHex, bucket = 0) {
    const cx = this.centerX;
    this.set(cx + dx, y, z, colorHex, bucket);
    if (Math.abs(dx) > 0.05) {
      this.set(cx - dx, y, z, colorHex, bucket);
    }
  }

  ellipsoid(cx, cy, cz, rx, ry, rz, colorOrFn, bucket = 0) {
    const invS = 1 / this.sculptScale;
    const wrapped = typeof colorOrFn === 'function'
      ? (ix, iy, iz, dx, dy, dz) =>
          this._tint(colorOrFn(Math.round(ix * invS), Math.round(iy * invS), Math.round(iz * invS), dx, dy, dz))
      : this._tint(colorOrFn);
    if (wrapped === null) return;
    this.craftGrid.ellipsoid(
      this._sx(cx),
      this._sy(cy),
      this._sz(cz),
      this._sr(rx),
      this._sr(ry),
      this._sr(rz),
      wrapped,
      this._matKey(bucket)
    );
    this.steppedPrimitiveCount += 1;
  }

  symEllipsoid(dx, cy, cz, rx, ry, rz, colorOrFn, bucket = 0) {
    const cx = this.centerX;
    this.ellipsoid(cx + dx, cy, cz, rx, ry, rz, colorOrFn, bucket);
    if (Math.abs(dx) > 0.15) {
      this.ellipsoid(cx - dx, cy, cz, rx, ry, rz, colorOrFn, bucket);
    }
  }

  sculptTaperedSpine(points, options = {}) {
    if (!Array.isArray(points) || points.length < 2) return;
    const bucket = options.bucket ?? 0;
    const invS = 1 / this.sculptScale;
    const rawColorFn = typeof options.colorFn === 'function' ? options.colorFn : null;
    const scaledPts = points.map((pt) => ({
      x: this._sx(pt.x),
      y: this._sy(pt.y),
      z: this._sz(pt.z),
      rx: this._sr(pt.rx ?? pt.r ?? 1.5),
      ry: this._sr(pt.ry ?? pt.rx ?? pt.r ?? 1.5),
      rz: this._sr(pt.rz ?? pt.rx ?? pt.r ?? 1.5),
    }));
    const defaultCol = this._tint(options.color ?? points[0]?.color ?? 0x9aa4b0);
    const bandedColorFn = rawColorFn
      ? (x, y, z, globalT, dx, dy, dz) =>
          this._tint(rawColorFn(x * invS, y * invS, z * invS, globalT, dx, dy, dz))
      : (_x, _y, _z, globalT) => {
          const segFloat = globalT * Math.max(1, points.length - 1);
          const segIdx = Math.min(points.length - 2, Math.max(0, Math.floor(segFloat)));
          const localT = segFloat - segIdx;
          const cA = this._tint(points[segIdx]?.color ?? defaultCol);
          const cB = this._tint(points[segIdx + 1]?.color ?? cA);
          if (cA === cB) return cA;
          if (localT < 0.34) return cA;
          if (localT > 0.67) return cB;
          return lerpColorHex(cA, cB, 0.5);
        };
    this.craftGrid.sculptTaperedSpine(scaledPts, {
      ...options,
      color: defaultCol,
      colorFn: bandedColorFn,
      matKey: this._matKey(bucket),
      stepsPerSeg: options.stepsPerSeg ?? 16,
    });
    this.steppedPrimitiveCount += 1;
  }

  symSpine(pointsWithDx, options = {}) {
    const cx = this.centerX;
    const rightPts = pointsWithDx.map((pt) => ({ ...pt, x: cx + (pt.dx ?? 0) }));
    const leftPts = pointsWithDx.map((pt) => ({ ...pt, x: cx - (pt.dx ?? 0) }));
    this.sculptTaperedSpine(rightPts, options);
    this.sculptTaperedSpine(leftPts, options);
  }

  sculptThinMembrane(pA, pB, pC, options = {}) {
    const bucket = options.bucket ?? 0;
    const sp = (p) => ({ x: this._sx(p.x), y: this._sy(p.y), z: this._sz(p.z) });
    const col = this._tint(options.color ?? 0x8ec5e6);
    const edge = this._tint(options.edgeColor ?? shadeColorHex(col, 1.15, 0.25));
    this.craftGrid.sculptThinMembrane(sp(pA), sp(pB), sp(pC), {
      ...options,
      color: col,
      edgeColor: edge,
      thickness: Math.max(1, Math.round((options.thickness ?? 1) * this.sculptScale)),
      matKey: this._matKey(bucket),
      steps: options.steps ?? 28,
    });
    this.steppedPrimitiveCount += 1;
  }

  symMembrane(pA, pB, pC, options = {}) {
    const cx = this.centerX;
    const toRight = (p) => ({ x: cx + (p.dx ?? 0), y: p.y, z: p.z });
    const toLeft = (p) => ({ x: cx - (p.dx ?? 0), y: p.y, z: p.z });
    this.sculptThinMembrane(toRight(pA), toRight(pB), toRight(pC), options);
    this.sculptThinMembrane(toLeft(pA), toLeft(pB), toLeft(pC), options);
  }

  sculptPitchedGableRoof(cfg) {
    this.craftGrid.sculptPitchedGableRoof({
      x0: Math.round(this._sx(cfg.x0)),
      x1: Math.round(this._sx(cfg.x1)),
      yBase: Math.round(this._sy(cfg.yBase)),
      z0: Math.round(this._sz(cfg.z0)),
      z1: Math.round(this._sz(cfg.z1)),
      overhang: Math.max(1, Math.round((cfg.overhang ?? 2) * this.sculptScale)),
      pitchSlope: cfg.pitchSlope ?? 0.68,
      ridgeAlongZ: cfg.ridgeAlongZ !== false,
      shinglePrimary: this._tint(cfg.shinglePrimary ?? 0x8c4632),
      shingleSecondary: this._tint(cfg.shingleSecondary ?? shadeColorHex(cfg.shinglePrimary ?? 0x8c4632, 0.84, -0.1)),
      trimColor: this._tint(cfg.trimColor ?? 0x5c3c22),
      gableFillColor: this._tint(cfg.gableFillColor ?? 0xa87c4c),
      roofMat: this._matKey(cfg.roofBucket ?? 0),
      wallMat: this._matKey(cfg.wallBucket ?? 0),
      trimMat: this._matKey(cfg.trimBucket ?? 0),
    });
    this.steppedPrimitiveCount += 2;
  }
}

/**
 * Lazily constructs a V2 Sculpted BuiltAssetHandle inside `buildVisual(ctx)` powered by
 * `buildCraftAssetHandle` (26-neighbor Baked Vertex AO + LOD0/LOD1/LOD2 + zero-leak ResourceScope).
 */
export function buildRanchVisualHandle(entry, spec, sculptFn, ctx = {}) {
  const variantSeed = Number.isFinite(ctx?.variantSeed) ? (ctx.variantSeed | 0) : 0;
  const polityId =
    typeof ctx?.polityId === 'string' && ctx.polityId.length > 0
      ? ctx.polityId
      : spec.defaultPolityId || 'kingdom_morningstar';
  const prosperityState =
    typeof ctx?.prosperityState === 'string' && ctx.prosperityState.length > 0
      ? ctx.prosperityState
      : 'flourishing';
  const lodLevel = Math.max(0, Math.min(2, Number(ctx?.lodLevel ?? ctx?.lod ?? 0) | 0));

  const sharedMaterialKeys = SHARED_RANCH_MATERIALS[entry.category] || SHARED_RANCH_MATERIALS.prop;
  const vol0 = new RanchVoxelVolume(
    spec.grid.sx,
    spec.grid.sy,
    spec.grid.sz,
    spec.voxelSizeMeters,
    false,
    {
      sculptScale: spec.sculptScale ?? 1.0,
      prosperityState,
      materialKeys: sharedMaterialKeys,
    }
  );
  sculptFn(vol0, spec, variantSeed);

  const policy =
    spec.prunePolicy ||
    (spec.habitatMedium === 'aerial' || spec.rigCategory === 'floating'
      ? 'largest_component'
      : 'ground');
  const pruneReport = vol0.craftGrid.pruneFloatingVoxels({ policy });

  const craft0 = buildCraftAssetHandle(entry.id, vol0.craftGrid, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  const craft1 = buildCraftAssetHandle(`${entry.id}_lod1`, vol0.craftGrid, {
    lodLevel: 1,
    aoStrength: 0.85,
    heightGroundShade: 0.08,
    pivotOrigin: 'feet_bottom_center',
  });

  const cs0 = craft0.stats;
  const cs1 = craft1.stats;
  const primCap = Math.min(
    spec.declaredPrimitives || 48,
    Math.max(1, vol0.steppedPrimitiveCount)
  );

  // Combine buffers for legacy `object3D.geometryData` inspection while keeping `buffers` & `children`
  const firstBuf = craft0.object3D.buffers[0] || {
    positions: new Float32Array(0),
    normals: new Float32Array(0),
    colors: new Float32Array(0),
    indices: new Uint16Array(0),
  };

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${entry.id}_craft_v2`,
    assetId: entry.id,
    craftTier: 'v2_sculpted',
    category: entry.category,
    domain: entry.domain,
    baseClass: entry.baseClass,
    polityId,
    prosperityState,
    variantSeed,
    isMicroVoxelConstruct: true,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: { x: 0, y: 0, z: 0 },
    castShadow: true,
    receiveShadow: true,
    drawCalls: cs0.drawCalls,
    sharedMaterialKeys: [...sharedMaterialKeys],
    steppedPrimitiveCount: primCap,
    prunedFloatingVoxelCount: pruneReport.pruned,
    distinctColorCount: cs0.distinctColorCount,
    solidVoxelCount: cs0.solidVoxels,
    buffers: craft0.object3D.buffers,
    children: craft0.object3D.children,
    stats: cs0,
    userData: {
      assetId: entry.id,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      stats: cs0,
    },
    bounds: {
      min: { ...craft0.bounds.min },
      max: { ...craft0.bounds.max },
    },
    geometryData: {
      positions: firstBuf.positions,
      normals: firstBuf.normals,
      colors: firstBuf.colors,
      uvs: new Float32Array((cs0.vertexCount || 0) * 2),
      indices: firstBuf.indices,
      primitiveCount: primCap,
      quadCount: cs0.quadCount,
      vertexCount: cs0.vertexCount,
      indexCount: cs0.triangleCount * 3,
    },
    lodLevels: [
      {
        lod: 0,
        maxDistanceM: 32,
        quadCount: cs0.quadCount,
        vertexCount: cs0.vertexCount,
        geometryData: craft0.object3D,
      },
      {
        lod: 1,
        maxDistanceM: 96,
        quadCount: cs1.quadCount,
        vertexCount: cs1.vertexCount,
        geometryData: craft1.object3D,
      },
    ],
    disposed: false,
  };

  let isDisposed = false;
  let scopeHandle = null;
  let cancelCallback = null;

  function disposeHandle() {
    if (isDisposed) return;
    isDisposed = true;
    object3D.disposed = true;
    craft0.dispose();
    craft1.dispose();

    const sh = scopeHandle;
    scopeHandle = null;
    if (sh && !sh.disposed && typeof sh.dispose === 'function') {
      sh.dispose();
    }

    const cb = cancelCallback;
    cancelCallback = null;
    if (typeof cb === 'function') {
      cb();
    }

    const emptyF32 = new Float32Array(0);
    const emptyU32 = new Uint32Array(0);
    object3D.geometryData = {
      positions: emptyF32,
      normals: emptyF32,
      colors: emptyF32,
      uvs: emptyF32,
      indices: emptyU32,
      primitiveCount: 0,
      quadCount: 0,
      vertexCount: 0,
      indexCount: 0,
    };
    for (let i = 0; i < object3D.lodLevels.length; i += 1) {
      object3D.lodLevels[i].geometryData = null;
    }
  }

  const statsObj = Object.freeze({
    hasBakedAO: true,
    craftTier: 'v2_sculpted',
    aoModulatedVertexRatio: cs0.aoModulatedVertexRatio,
    greedyCompressionRatio: cs0.greedyCompressionRatio,
    voxelSizeMeters: cs0.voxelSizeMeters,
    heightMeters: craft0.bounds.max.y,
    primitiveCount: primCap,
    quadCount: cs0.quadCount,
    vertexCount: cs0.vertexCount,
    triangleCount: cs0.triangleCount,
    lod1QuadCount: Math.max(1, cs1.quadCount),
    distinctColorCount: cs0.distinctColorCount,
    solidVoxelCount: cs0.solidVoxels,
    prunedFloatingVoxelCount: pruneReport.pruned,
    drawCalls: cs0.drawCalls,
  });

  const handle = {
    assetId: entry.id,
    craftTier: 'v2_sculpted',
    object3D,
    get disposed() {
      return isDisposed;
    },
    get bounds() {
      return object3D.bounds;
    },
    get stats() {
      return statsObj;
    },
    dispose: disposeHandle,
  };

  if (ctx?.scope && !ctx.scope.disposed) {
    if (typeof ctx.scope.track === 'function') {
      scopeHandle = ctx.scope.track(handle, {
        kind: 'mesh',
        category: 'ranch_fauna_visual',
      });
    } else if (typeof ctx.scope.onDispose === 'function') {
      cancelCallback = ctx.scope.onDispose(() => {
        cancelCallback = null;
        disposeHandle();
      });
    }
  }

  return handle;
}
