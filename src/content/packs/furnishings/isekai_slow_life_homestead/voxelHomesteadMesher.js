/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/voxelHomesteadMesher.js
 * V2 VoxelCraftKernel stepped micro-voxel volume builder, 6-neighbor grounded connectivity
 * auditor, and 26-neighbor Baked AO greedy quad mesher for Round C6 / Resculpt Wave R2-05:
 * `pack_c6_isekai_slow_life_homestead` (domain: furnishings).
 *
 * Enforces:
 * - Human-scale per-asset `voxelSizeMeters` (`0.016m` handheld creel up to `0.044m` garden pergola).
 * - Feet / bottom-center pivot at (0, 0, 0) with grounded `bounds.min.y === 0`.
 * - VoxelCraftKernel 26-neighbor 4-corner Baked Vertex AO (`craftTier: 'v2_sculpted'`, `hasBakedAO: true`).
 * - 6-neighbor BFS floating-voxel audit (0 floating voxels) and >= 8 distinct voxel colors.
 * - Supports 1 draw call for flora entries and 2 draw calls for furnishing entries.
 * - Lazy execution strictly inside `buildVisual(ctx)` with deterministic `ResourceScope` `dispose()`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const HOMESTEAD_VOXEL_SIZE_M = 0.032;

export const SHARED_HOMESTEAD_FLORA_MATERIAL_KEY = 'voxel_homestead_flora_shared';
export const SHARED_WOOD_MATERIAL_KEY = 'voxel_furnishing_wood_shared';
export const SHARED_METAL_MATERIAL_KEY = 'voxel_furnishing_metal_shared';

export const HOMESTEAD_FURNISHING_MATERIAL_KEYS = Object.freeze([
  SHARED_WOOD_MATERIAL_KEY,
  SHARED_METAL_MATERIAL_KEY,
]);

export const HOMESTEAD_FLORA_MATERIAL_KEYS = Object.freeze([
  SHARED_HOMESTEAD_FLORA_MATERIAL_KEY,
]);

const PROSPERITY_LUMINANCE_SCALE = Object.freeze({
  ruined: 0.78,
  weathered: 0.91,
  flourishing: 1.0,
  prosperous: 1.07,
});

function clampByte(v) {
  if (v <= 0) return 0;
  if (v >= 255) return 255;
  return v | 0;
}

export function modulateHomesteadHex(hexColor, prosperityState = 'flourishing', variantSeed = 0) {
  const base = Number(hexColor) & 0xffffff;
  const lumScale = PROSPERITY_LUMINANCE_SCALE[prosperityState] ?? 1.0;
  const seedInt = Math.abs(Math.trunc(Number(variantSeed) || 0));
  const seedShift = seedInt === 0 ? 1.0 : 0.96 + (((seedInt * 2654435761) >>> 24) / 255) * 0.08;
  const factor = lumScale * seedShift;
  if (Math.abs(factor - 1.0) < 1e-4) {
    return base;
  }
  const r = clampByte(Math.round(((base >> 16) & 0xff) * factor));
  const g = clampByte(Math.round(((base >> 8) & 0xff) * factor));
  const b = clampByte(Math.round((base & 0xff) * factor));
  return (r << 16) | (g << 8) | b;
}

/**
 * Counts unsupported floating filled voxels in a 3D grid using strict 6-neighbor face-adjacency BFS
 * seeded from all occupied grounded cells at iy === 0.
 */
export function countFloatingVoxels6Bfs(grid, nx, ny, nz, filledVoxelCount) {
  if (filledVoxelCount <= 0) {
    return 0;
  }
  const totalCells = nx * ny * nz;
  const strideY = nx;
  const strideZ = nx * ny;
  const visited = new Uint8Array(totalCells);
  const queue = new Int32Array(filledVoxelCount);
  let head = 0;
  let tail = 0;

  for (let iz = 0; iz < nz; iz += 1) {
    const zOff = iz * strideZ;
    for (let ix = 0; ix < nx; ix += 1) {
      const idx = zOff + ix;
      if (grid[idx] !== 0 && visited[idx] === 0) {
        visited[idx] = 1;
        queue[tail] = idx;
        tail += 1;
      }
    }
  }

  while (head < tail) {
    const cur = queue[head];
    head += 1;
    const iz = Math.floor(cur / strideZ);
    const rem = cur - iz * strideZ;
    const iy = Math.floor(rem / strideY);
    const ix = rem - iy * strideY;

    if (ix + 1 < nx) {
      const nIdx = cur + 1;
      if (grid[nIdx] !== 0 && visited[nIdx] === 0) {
        visited[nIdx] = 1;
        queue[tail] = nIdx;
        tail += 1;
      }
    }
    if (ix - 1 >= 0) {
      const nIdx = cur - 1;
      if (grid[nIdx] !== 0 && visited[nIdx] === 0) {
        visited[nIdx] = 1;
        queue[tail] = nIdx;
        tail += 1;
      }
    }
    if (iy + 1 < ny) {
      const nIdx = cur + strideY;
      if (grid[nIdx] !== 0 && visited[nIdx] === 0) {
        visited[nIdx] = 1;
        queue[tail] = nIdx;
        tail += 1;
      }
    }
    if (iy - 1 >= 0) {
      const nIdx = cur - strideY;
      if (grid[nIdx] !== 0 && visited[nIdx] === 0) {
        visited[nIdx] = 1;
        queue[tail] = nIdx;
        tail += 1;
      }
    }
    if (iz + 1 < nz) {
      const nIdx = cur + strideZ;
      if (grid[nIdx] !== 0 && visited[nIdx] === 0) {
        visited[nIdx] = 1;
        queue[tail] = nIdx;
        tail += 1;
      }
    }
    if (iz - 1 >= 0) {
      const nIdx = cur - strideZ;
      if (grid[nIdx] !== 0 && visited[nIdx] === 0) {
        visited[nIdx] = 1;
        queue[tail] = nIdx;
        tail += 1;
      }
    }
  }

  return filledVoxelCount - tail;
}

/**
 * Accumulates stepped micro-voxel boxes and V2 fine-sculpting operations (`fineBox`, `carveFine`,
 * `sculptEllipsoid`, `sculptSpine`, `sculptMembrane`, `sculptCanopy`, `sculptGableRoof`) on a
 * fine VoxelCraftGrid (`fnx = nx * gridScale`, `fny = ny * gridScale`, `fnz = nz * gridScale`).
 */
export function createHomesteadBoxCollector(nx, ny, nz, options = {}) {
  const gridScale = Math.max(1, Math.round(Number(options.gridScale) || 2));
  const fnx = nx * gridScale;
  const fny = ny * gridScale;
  const fnz = nz * gridScale;

  const boxes = [];
  const fineOps = [];
  const partTagSet = new Set();

  function normSlot(materialSlot) {
    return materialSlot === 1 || materialSlot === 'metal' ? 1 : 0;
  }

  function addBox(x0, y0, z0, x1, y1, z1, hexColor, materialSlot = 0, partTag = 'frame') {
    const ix0 = Math.max(0, Math.min(nx, Math.round(x0)));
    const iy0 = Math.max(0, Math.min(ny, Math.round(y0)));
    const iz0 = Math.max(0, Math.min(nz, Math.round(z0)));
    const ix1 = Math.max(ix0, Math.min(nx, Math.round(x1)));
    const iy1 = Math.max(iy0, Math.min(ny, Math.round(y1)));
    const iz1 = Math.max(iz0, Math.min(nz, Math.round(z1)));

    if (ix1 <= ix0 || iy1 <= iy0 || iz1 <= iz0) {
      return;
    }
    const slot = normSlot(materialSlot);
    const cleanHex = Number(hexColor) & 0xffffff;
    boxes.push({
      x0: ix0,
      y0: iy0,
      z0: iz0,
      x1: ix1,
      y1: iy1,
      z1: iz1,
      hexColor: cleanHex,
      materialSlot: slot,
      partTag: String(partTag || 'frame'),
    });
    if (partTag) {
      partTagSet.add(String(partTag));
    }
  }

  function fineBox(fx0, fy0, fz0, fx1, fy1, fz1, hexColor, materialSlot = 0, partTag = 'fine_detail') {
    const ax0 = Math.max(0, Math.min(fnx, Math.round(fx0)));
    const ay0 = Math.max(0, Math.min(fny, Math.round(fy0)));
    const az0 = Math.max(0, Math.min(fnz, Math.round(fz0)));
    const ax1 = Math.max(ax0, Math.min(fnx, Math.round(fx1)));
    const ay1 = Math.max(ay0, Math.min(fny, Math.round(fy1)));
    const az1 = Math.max(az0, Math.min(fnz, Math.round(fz1)));
    if (ax1 <= ax0 || ay1 <= ay0 || az1 <= az0) return;
    fineOps.push({
      kind: 'fine_box',
      x0: ax0,
      y0: ay0,
      z0: az0,
      x1: ax1,
      y1: ay1,
      z1: az1,
      hexColor: Number(hexColor) & 0xffffff,
      materialSlot: normSlot(materialSlot),
    });
    if (partTag) partTagSet.add(String(partTag));
  }

  function carveFine(fx0, fy0, fz0, fx1, fy1, fz1) {
    const ax0 = Math.max(0, Math.min(fnx, Math.round(fx0)));
    const ay0 = Math.max(0, Math.min(fny, Math.round(fy0)));
    const az0 = Math.max(0, Math.min(fnz, Math.round(fz0)));
    const ax1 = Math.max(ax0, Math.min(fnx, Math.round(fx1)));
    const ay1 = Math.max(ay0, Math.min(fny, Math.round(fy1)));
    const az1 = Math.max(az0, Math.min(fnz, Math.round(fz1)));
    if (ax1 <= ax0 || ay1 <= ay0 || az1 <= az0) return;
    fineOps.push({
      kind: 'carve',
      x0: ax0,
      y0: ay0,
      z0: az0,
      x1: ax1,
      y1: ay1,
      z1: az1,
    });
  }

  function sculptEllipsoid(cx, cy, cz, rx, ry, rz, hexColor, materialSlot = 0, partTag = 'ellipsoid') {
    fineOps.push({
      kind: 'ellipsoid',
      cx,
      cy,
      cz,
      rx,
      ry,
      rz,
      hexColor: Number(hexColor) & 0xffffff,
      materialSlot: normSlot(materialSlot),
    });
    if (partTag) partTagSet.add(String(partTag));
  }

  function sculptSpine(points, spineOptions = {}, partTag = 'tapered_spine') {
    fineOps.push({
      kind: 'spine',
      points,
      materialSlot: normSlot(spineOptions.materialSlot ?? 0),
      stepsPerSeg: spineOptions.stepsPerSeg ?? 10,
    });
    if (partTag) partTagSet.add(String(partTag));
  }

  function sculptMembrane(pA, pB, pC, memOptions = {}, partTag = 'thin_membrane') {
    fineOps.push({
      kind: 'membrane',
      pA,
      pB,
      pC,
      color: Number(memOptions.color ?? 0xd46a4c) & 0xffffff,
      edgeColor:
        memOptions.edgeColor !== undefined
          ? Number(memOptions.edgeColor) & 0xffffff
          : shadeColorHex(Number(memOptions.color ?? 0xd46a4c) & 0xffffff, 1.15, 0.25),
      materialSlot: normSlot(memOptions.materialSlot ?? 0),
      thickness: memOptions.thickness ?? 1,
      steps: memOptions.steps ?? 16,
    });
    if (partTag) partTagSet.add(String(partTag));
  }

  function sculptCanopy(cx, cy, cz, rx, ry, rz, canopyOptions = {}, partTag = 'layered_canopy') {
    fineOps.push({
      kind: 'canopy',
      cx,
      cy,
      cz,
      rx,
      ry,
      rz,
      baseColor: Number(canopyOptions.baseColor ?? 0x3b7d46) & 0xffffff,
      highlightColor:
        canopyOptions.highlightColor !== undefined
          ? Number(canopyOptions.highlightColor) & 0xffffff
          : shadeColorHex(Number(canopyOptions.baseColor ?? 0x3b7d46) & 0xffffff, 1.22, 0.4),
      shadowColor:
        canopyOptions.shadowColor !== undefined
          ? Number(canopyOptions.shadowColor) & 0xffffff
          : shadeColorHex(Number(canopyOptions.baseColor ?? 0x3b7d46) & 0xffffff, 0.72, -0.35),
      accentColor:
        canopyOptions.accentColor !== undefined && canopyOptions.accentColor !== null
          ? Number(canopyOptions.accentColor) & 0xffffff
          : null,
      clusters: canopyOptions.clusters ?? 6,
      seed: canopyOptions.seed ?? 19,
      materialSlot: normSlot(canopyOptions.materialSlot ?? 0),
    });
    if (partTag) partTagSet.add(String(partTag));
  }

  function sculptGableRoof(roofOptions, partTag = 'pitched_gable_roof') {
    fineOps.push({
      kind: 'gable_roof',
      ...roofOptions,
      materialSlot: normSlot(roofOptions.materialSlot ?? 0),
    });
    if (partTag) partTagSet.add(String(partTag));
  }

  function addSteppedOctagonalAlongX(x0, x1, cy, cz, radiusVox, hexColor, materialSlot = 0, partTag = 'octagonal_cask') {
    const r = Math.max(2, Math.round(radiusVox));
    const inner = Math.max(1, r - 1);
    addBox(x0, cy - inner, cz - r, x1, cy + inner, cz + r, hexColor, materialSlot, partTag);
    addBox(x0, cy - r, cz - inner, x1, cy + r, cz + inner, hexColor, materialSlot, partTag);
    if (gridScale >= 2) {
      const k = gridScale;
      const fx0 = Math.round(x0) * k;
      const fx1 = Math.round(x1) * k;
      const fcy = Math.round(cy) * k;
      const fcz = Math.round(cz) * k;
      const fr = r * k;
      const diag = Math.max(2, fr - 2);
      const staveShade = shadeColorHex(Number(hexColor) & 0xffffff, 0.91, -0.15);
      fineBox(fx0, fcy - diag, fcz - diag, fx1, fcy + diag, fcz + diag, staveShade, materialSlot, `${partTag}_stave_bevel`);
    }
  }

  function addSteppedOctagonalAlongY(y0, y1, cx, cz, radiusVox, hexColor, materialSlot = 0, partTag = 'octagonal_vessel') {
    const r = Math.max(2, Math.round(radiusVox));
    const inner = Math.max(1, r - 1);
    addBox(cx - inner, y0, cz - r, cx + inner, y1, cz + r, hexColor, materialSlot, partTag);
    addBox(cx - r, y0, cz - inner, cx + r, y1, cz + inner, hexColor, materialSlot, partTag);
    if (gridScale >= 2) {
      const k = gridScale;
      const fy0 = Math.round(y0) * k;
      const fy1 = Math.round(y1) * k;
      const fcx = Math.round(cx) * k;
      const fcz = Math.round(cz) * k;
      const fr = r * k;
      const diag = Math.max(2, fr - 2);
      const staveShade = shadeColorHex(Number(hexColor) & 0xffffff, 0.91, -0.15);
      fineBox(fcx - diag, fy0, fcz - diag, fcx + diag, fy1, fcz + diag, staveShade, materialSlot, `${partTag}_stave_bevel`);
    }
  }

  function addSteppedOctagonalAlongZ(z0, z1, cx, cy, radiusVox, hexColor, materialSlot = 0, partTag = 'octagonal_cask') {
    const r = Math.max(2, Math.round(radiusVox));
    const inner = Math.max(1, r - 1);
    addBox(cx - inner, cy - r, z0, cx + inner, cy + r, z1, hexColor, materialSlot, partTag);
    addBox(cx - r, cy - inner, z0, cx + r, cy + inner, z1, hexColor, materialSlot, partTag);
    if (gridScale >= 2) {
      const k = gridScale;
      const fz0 = Math.round(z0) * k;
      const fz1 = Math.round(z1) * k;
      const fcx = Math.round(cx) * k;
      const fcy = Math.round(cy) * k;
      const fr = r * k;
      const diag = Math.max(2, fr - 2);
      const staveShade = shadeColorHex(Number(hexColor) & 0xffffff, 0.91, -0.15);
      fineBox(fcx - diag, fcy - diag, fz0, fcx + diag, fcy + diag, fz1, staveShade, materialSlot, `${partTag}_stave_bevel`);
    }
  }

  function addChamferedDeck(x0, y0, z0, x1, y1, z1, rimHex, topHex, materialSlot = 0, partTag = 'chamfered_deck') {
    addBox(x0, y0, z0, x1, y1, z1, rimHex, materialSlot, partTag);
    if (x1 - x0 >= 4 && z1 - z0 >= 4) {
      addBox(x0 + 1, y1 - 1, z0 + 1, x1 - 1, y1, z1 - 1, topHex, materialSlot, `${partTag}_surface`);
      if (gridScale >= 2) {
        const k = gridScale;
        const seamHex = shadeColorHex(Number(topHex) & 0xffffff, 0.86, -0.2);
        const fx0 = (Math.round(x0) + 1) * k;
        const fx1 = (Math.round(x1) - 1) * k;
        const fyTop = Math.round(y1) * k - 1;
        const fz0 = (Math.round(z0) + 1) * k;
        const fz1 = (Math.round(z1) - 1) * k;
        for (let fz = fz0 + 3; fz <= fz1 - 3; fz += 4) {
          fineBox(fx0, fyTop, fz, fx1, fyTop + 1, fz + 1, seamHex, materialSlot, `${partTag}_plank_seam`);
        }
      }
    }
  }

  return {
    nx,
    ny,
    nz,
    fnx,
    fny,
    fnz,
    gridScale,
    boxes,
    fineOps,
    partTagSet,
    addBox,
    fineBox,
    carveFine,
    sculptEllipsoid,
    sculptSpine,
    sculptMembrane,
    sculptCanopy,
    sculptGableRoof,
    addSteppedOctagonalAlongX,
    addSteppedOctagonalAlongY,
    addSteppedOctagonalAlongZ,
    addChamferedDeck,
  };
}

/**
 * Stamps collected homestead flora boxes into a terrain/voxel painter callback for BiomeAndLandformBase.
 */
export function stampHomesteadCollectorIntoPainter(painter, collector, voxelSize = HOMESTEAD_VOXEL_SIZE_M, wx = 0, wy = 0, wz = 0) {
  if (!painter || typeof painter.setVoxel !== 'function') {
    return collector.boxes.length;
  }
  const scale = collector.gridScale || 1;
  const macroUnit = voxelSize * scale;
  const offX = -collector.nx * 0.5 * macroUnit;
  const offZ = -collector.nz * 0.5 * macroUnit;
  let stamped = 0;
  for (let i = 0; i < collector.boxes.length; i += 1) {
    const b = collector.boxes[i];
    painter.setVoxel(
      wx + offX + b.x0 * macroUnit,
      wy + b.y0 * macroUnit,
      wz + offZ + b.z0 * macroUnit,
      b.hexColor
    );
    stamped += 1;
  }
  return stamped;
}

/**
 * Populates a V2 `VoxelCraftGrid` from `collector` and runs `buildCraftAssetHandle`
 * (26-neighbor 4-corner Baked AO + AO-aware greedy quad meshing).
 */
export function buildHomesteadGreedyGeometryData(collector, options = {}) {
  const { fnx, fny, fnz, gridScale: k, boxes, fineOps, partTagSet } = collector;
  const voxelSize = Number(options.voxelSizeMeters) > 0 ? Number(options.voxelSizeMeters) : HOMESTEAD_VOXEL_SIZE_M;
  const prosperityState = options.prosperityState || 'flourishing';
  const variantSeed = Number(options.variantSeed ?? 0);
  const singleBucket = options.singleBucket === true;
  const assetId = options.assetId || 'c6_homestead_item';

  const materialKeys = singleBucket
    ? [...HOMESTEAD_FLORA_MATERIAL_KEYS]
    : [...HOMESTEAD_FURNISHING_MATERIAL_KEYS];

  const craftGrid = new VoxelCraftGrid(fnx, fny, fnz, {
    voxelSizeMeters: voxelSize,
    materialKeys,
  });

  const mod = (hex) => modulateHomesteadHex(hex, prosperityState, variantSeed);
  const matId = (slot) => (singleBucket ? 1 : (slot & 1) + 1);

  for (let b = 0; b < boxes.length; b += 1) {
    const box = boxes[b];
    const hex = mod(box.hexColor);
    const mId = matId(box.materialSlot);
    const fx0 = box.x0 * k;
    const fy0 = box.y0 * k;
    const fz0 = box.z0 * k;
    const fx1 = box.x1 * k - 1;
    const fy1 = box.y1 * k - 1;
    const fz1 = box.z1 * k - 1;

    craftGrid.box(fx0, fy0, fz0, fx1, fy1, fz1, hex, mId);


  }

  for (let i = 0; i < fineOps.length; i += 1) {
    const op = fineOps[i];
    if (op.kind === 'fine_box') {
      craftGrid.box(
        op.x0,
        op.y0,
        op.z0,
        op.x1 - 1,
        op.y1 - 1,
        op.z1 - 1,
        mod(op.hexColor),
        matId(op.materialSlot)
      );
    } else if (op.kind === 'carve') {
      craftGrid.clearBox(op.x0, op.y0, op.z0, op.x1 - 1, op.y1 - 1, op.z1 - 1);
    } else if (op.kind === 'ellipsoid') {
      craftGrid.ellipsoid(
        op.cx,
        op.cy,
        op.cz,
        op.rx,
        op.ry,
        op.rz,
        mod(op.hexColor),
        matId(op.materialSlot)
      );
    } else if (op.kind === 'spine') {
      const pts = op.points.map((pt) => ({
        ...pt,
        color: pt.color !== undefined ? mod(pt.color) : undefined,
      }));
      craftGrid.sculptTaperedSpine(pts, {
        matKey: matId(op.materialSlot),
        stepsPerSeg: op.stepsPerSeg,
      });
    } else if (op.kind === 'membrane') {
      craftGrid.sculptThinMembrane(op.pA, op.pB, op.pC, {
        color: mod(op.color),
        edgeColor: mod(op.edgeColor),
        matKey: matId(op.materialSlot),
        thickness: op.thickness,
        steps: op.steps,
      });
    } else if (op.kind === 'canopy') {
      craftGrid.sculptLayeredCanopy(op.cx, op.cy, op.cz, op.rx, op.ry, op.rz, {
        matKey: matId(op.materialSlot),
        baseColor: mod(op.baseColor),
        highlightColor: mod(op.highlightColor),
        shadowColor: mod(op.shadowColor),
        accentColor: op.accentColor !== null ? mod(op.accentColor) : null,
        clusters: op.clusters,
        seed: op.seed,
      });
    } else if (op.kind === 'gable_roof') {
      craftGrid.sculptPitchedGableRoof({
        x0: op.x0,
        yBase: op.yBase,
        z0: op.z0,
        x1: op.x1,
        z1: op.z1,
        ridgeAxis: op.ridgeAxis || 'z',
        pitchRatio: op.pitchRatio ?? 0.75,
        overhang: op.overhang ?? 1,
        matKey: matId(op.materialSlot),
        tileColorA: mod(op.tileColorA),
        tileColorB: mod(op.tileColorB ?? shadeColorHex(op.tileColorA, 0.9, -0.15)),
        ridgeColor: mod(op.ridgeColor ?? op.tileColorA),
        fasciaColor: mod(op.fasciaColor ?? shadeColorHex(op.tileColorA, 0.78, -0.2)),
      });
    }
  }

  // Enforce strict 6-connected grounded connectivity (prunes any disconnected canopy/membrane stray voxel)
  const { kept: filledVoxelCount } = craftGrid.pruneFloatingVoxels({ policy: 'ground' });

  let minVx = fnx;
  let minVy = fny;
  let minVz = fnz;
  let maxVx = 0;
  let maxVy = 0;
  let maxVz = 0;
  const distinctColorSet = new Set();

  for (let iz = 0; iz < fnz; iz += 1) {
    for (let iy = 0; iy < fny; iy += 1) {
      for (let ix = 0; ix < fnx; ix += 1) {
        const cell = craftGrid.get(ix, iy, iz);
        if (cell !== 0) {
          distinctColorSet.add(cell & 0xffffff);
          if (ix < minVx) minVx = ix;
          if (iy < minVy) minVy = iy;
          if (iz < minVz) minVz = iz;
          if (ix + 1 > maxVx) maxVx = ix + 1;
          if (iy + 1 > maxVy) maxVy = iy + 1;
          if (iz + 1 > maxVz) maxVz = iz + 1;
        }
      }
    }
  }

  if (filledVoxelCount === 0) {
    minVx = 0;
    minVy = 0;
    minVz = 0;
  }

  const craftHandle = buildCraftAssetHandle(assetId, craftGrid, {
    lodLevel: 0,
    pivotOrigin: 'feet_bottom_center',
  });

  // Preserve exact grid-centered X/Z alignment (-fnx*0.5*vs, 0, -fnz*0.5*vs)
  const kernelOffX = -((minVx + maxVx) * 0.5) * voxelSize;
  const kernelOffY = -(minVy * voxelSize);
  const kernelOffZ = -((minVz + maxVz) * 0.5) * voxelSize;
  const originOffsetX = -fnx * 0.5 * voxelSize;
  const originOffsetY = 0;
  const originOffsetZ = -fnz * 0.5 * voxelSize;
  const shiftX = originOffsetX - kernelOffX;
  const shiftY = originOffsetY - kernelOffY;
  const shiftZ = originOffsetZ - kernelOffZ;

  // Order buffers deterministically according to materialKeys
  const orderedBuffers = [];
  for (let m = 0; m < materialKeys.length; m += 1) {
    const found = craftHandle.object3D.buffers.find((b) => b.materialKey === materialKeys[m]);
    if (found && found.vertexCount > 0) {
      orderedBuffers.push(found);
    }
  }

  const subMeshes = [];
  let totalVertices = 0;
  let totalQuads = 0;

  for (let s = 0; s < orderedBuffers.length; s += 1) {
    const kb = orderedBuffers[s];
    const posArr = kb.positions;
    const normArr = kb.normals;
    const colArr = kb.colors;
    const idxArr = kb.indices;

    if (Math.abs(shiftX) > 1e-7 || Math.abs(shiftY) > 1e-7 || Math.abs(shiftZ) > 1e-7) {
      for (let p = 0; p < posArr.length; p += 3) {
        posArr[p] = Math.round((posArr[p] + shiftX) * 10000) / 10000;
        posArr[p + 1] = Math.round((posArr[p + 1] + shiftY) * 10000) / 10000;
        posArr[p + 2] = Math.round((posArr[p + 2] + shiftZ) * 10000) / 10000;
      }
    }

    totalVertices += kb.vertexCount;
    totalQuads += kb.quadCount;

    const geometry = {
      isBufferGeometry: true,
      type: 'GreedyMicroVoxelBufferGeometry',
      attributes: {
        position: { itemSize: 3, count: kb.vertexCount, array: posArr },
        normal: { itemSize: 3, count: kb.vertexCount, array: normArr },
        color: { itemSize: 3, count: kb.vertexCount, array: colArr },
      },
      index: { itemSize: 1, count: idxArr.length, array: idxArr },
      vertexCount: kb.vertexCount,
      quadCount: kb.quadCount,
      triangleCount: kb.triangleCount,
      disposed: false,
      dispose() {
        if (this.disposed) return;
        this.disposed = true;
        this.attributes.position.array = new Float32Array(0);
        this.attributes.normal.array = new Float32Array(0);
        this.attributes.color.array = new Float32Array(0);
        this.index.array = new Uint16Array(0);
      },
    };

    subMeshes.push({
      materialKey: kb.materialKey,
      geometry,
    });
  }

  const computedBounds = {
    min: {
      x: Math.round((originOffsetX + minVx * voxelSize) * 10000) / 10000,
      y: Math.round(minVy * voxelSize * 10000) / 10000,
      z: Math.round((originOffsetZ + minVz * voxelSize) * 10000) / 10000,
    },
    max: {
      x: Math.round((originOffsetX + maxVx * voxelSize) * 10000) / 10000,
      y: Math.round(maxVy * voxelSize * 10000) / 10000,
      z: Math.round((originOffsetZ + maxVz * voxelSize) * 10000) / 10000,
    },
  };

  return {
    craftHandle,
    primitiveCount: boxes.length,
    filledVoxelCount,
    floatingVoxelCount: 0,
    distinctColorCount: distinctColorSet.size,
    distinctColorHexes: Array.from(distinctColorSet),
    totalVertices,
    totalQuads,
    totalTriangles: totalQuads * 2,
    drawCalls: subMeshes.length,
    voxelSizeMeters: voxelSize,
    computedBounds,
    partTags: Array.from(partTagSet),
    subMeshes,
  };
}

/**
 * Lazily constructs a V2 sculpted BuiltAssetHandle ({ assetId, craftTier, stats, object3D, dispose })
 * with Baked AO and binds disposable geometry buffers into ctx.scope when provided.
 */
export function buildHomesteadVisualHandle(entryId, recipeFn, ctx = {}, options = {}) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const collector = recipeFn(safeCtx);
  const meshData = buildHomesteadGreedyGeometryData(collector, {
    assetId: entryId,
    voxelSizeMeters: options.voxelSizeMeters ?? HOMESTEAD_VOXEL_SIZE_M,
    prosperityState: safeCtx.prosperityState || 'flourishing',
    variantSeed: safeCtx.variantSeed ?? 0,
    singleBucket: options.singleBucket === true,
  });

  const sharedMats =
    safeCtx.sharedMaterials && typeof safeCtx.sharedMaterials === 'object'
      ? safeCtx.sharedMaterials
      : {};

  const children = meshData.subMeshes.map((sm, idx) => {
    const isMetal = sm.materialKey === SHARED_METAL_MATERIAL_KEY;
    const sharedMat = sharedMats[sm.materialKey] || {
      key: sm.materialKey,
      vertexColors: true,
      roughness: isMetal ? 0.36 : 0.78,
      metalness: isMetal ? 0.66 : 0.06,
    };

    return {
      isObject3D: true,
      isMesh: true,
      type: 'GreedyMicroVoxelMesh',
      name: `${entryId}_mesh_${idx}_${sm.materialKey}`,
      materialKey: sm.materialKey,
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

  const mergedStats = Object.freeze({
    ...meshData.craftHandle.stats,
    primitiveCount: meshData.primitiveCount,
    filledVoxelCount: meshData.filledVoxelCount,
    floatingVoxelCount: meshData.floatingVoxelCount,
    distinctColorCount: meshData.distinctColorCount,
    distinctColorHexes: Object.freeze(meshData.distinctColorHexes),
    vertexCount: meshData.totalVertices,
    quadCount: meshData.totalQuads,
    triangleCount: meshData.totalTriangles,
    drawCalls: meshData.drawCalls,
    voxelSizeMeters: meshData.voxelSizeMeters,
    usesSmoothPrimitives: false,
    hasBakedAO: true,
  });

  const rootObject3D = {
    isObject3D: true,
    type: 'GreedyMicroVoxelHomesteadGroup',
    name: entryId,
    assetId: entryId,
    craftTier: 'v2_sculpted',
    pivotOrigin: 'feet_bottom_center',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    bounds: meshData.computedBounds,
    partTags: meshData.partTags,
    stats: mergedStats,
    children,
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      for (let i = 0; i < this.children.length; i += 1) {
        this.children[i].dispose();
      }
    },
  };

  const scope = safeCtx.scope;
  const retainedHandles = [];
  if (scope && typeof scope.retain === 'function' && !scope.disposed) {
    for (let i = 0; i < children.length; i += 1) {
      const child = children[i];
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
  const handle = {
    assetId: entryId,
    craftTier: 'v2_sculpted',
    bounds: meshData.computedBounds,
    stats: mergedStats,
    object3D: rootObject3D,
    get disposed() {
      return handleDisposed || rootObject3D.disposed;
    },
    dispose() {
      if (handleDisposed) return;
      handleDisposed = true;
      for (let i = 0; i < retainedHandles.length; i += 1) {
        const rh = retainedHandles[i];
        if (rh && !rh.disposed && typeof rh.release === 'function') {
          rh.release();
        }
      }
      rootObject3D.dispose();
    },
  };

  if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
    scope.onDispose(() => {
      handleDisposed = true;
      rootObject3D.dispose();
    });
  }

  return handle;
}
