/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/clueVoxelMesher.js
 * Pure-ESM single-draw-call 3D voxel volume builder, 6-connected BFS ground-anchor
 * connectivity verifier, terrain elevation/painter hooks, and VoxelCraftKernel 26-neighbor
 * Baked AO greedy quad mesher for Wave 8 Round C9 (`pack_c9_rare_encounter_clue_sites`).
 *
 * Enforces:
 * - Feet / bottom-center pivot (0, 0, 0) with grounded anti-float plinth bounds.min.y === 0.
 * - 6-connected BFS from ground slice iy === 0 guaranteeing 0 floating voxels.
 * - Single vertex-colored shared material batch (declaredDrawCalls: 1, buffers.length === 1).
 * - High-contrast diegetic visual hooks exposing >= 12 distinct RGB colors on every site.
 * - 100% stepped voxel boxes and AO-baked greedy quads (usesSmoothPrimitives: false).
 * - Lazy construction inside buildVisual(ctx) with zero-leak ResourceScope dispose().
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';

export const CLUE_PROP_VOXEL_M = 0.04;
export const CLUE_WONDER_VOXEL_M = 0.04;

export const SHARED_CLUE_MATERIAL_KEY = 'voxel_biomes_rare_clue_shared';

export const CLUE_SHARED_MATERIAL_KEYS = Object.freeze([
  SHARED_CLUE_MATERIAL_KEY,
]);

export const CLUE_PALETTE = Object.freeze({
  // Terrain plinths: turf, moss, mud, sand, gravel & snow
  turfDeep: 0x355828,
  turfMid: 0x4d7a36,
  mossBright: 0x6ea343,
  lichenPale: 0xa2ba7d,
  soilDark: 0x3f2d20,
  mudRut: 0x5c4330,
  sandOchre: 0xc99c5b,
  sandScorched: 0x7d5832,
  gravelDry: 0x9b9284,
  pebbleWet: 0x676d73,

  // Bedrock, monoliths, marble & ruins
  basaltBlack: 0x22252c,
  basaltDark: 0x353a45,
  slateGrey: 0x505866,
  graniteMid: 0x7a766e,
  limestoneLight: 0xcfc7b6,
  marbleWhite: 0xedeae2,
  ochreCliff: 0x9e5e38,
  charredStone: 0x1b1918,

  // Woods, deadwood, ropes, parchment & fabrics
  oakDark: 0x3d2718,
  oakWarm: 0x6e472b,
  cedarWeathered: 0x876a4d,
  deadwoodBleached: 0xbdb3a2,
  charredBark: 0x241d1a,
  bambooAged: 0xb89c58,
  hempCord: 0xd4b982,
  parchmentPage: 0xf2e7cb,
  leatherSaddle: 0x7a3e20,
  bannerNavy: 0x21488a,
  cordCrimson: 0xc9242b,
  tasselScarlet: 0xeb4538,
  canvasTorn: 0xd9ceb8,

  // Metals, chains, gears, locks & blades
  ironRusted: 0x5c3828,
  ironForged: 0x2c3038,
  steelClean: 0x7d8896,
  silverBright: 0xdbe5f0,
  brassTarnished: 0x9e7932,
  brassGilded: 0xd9a838,
  goldLeaf: 0xf7cc4f,
  copperWarm: 0xb8582e,
  bronzeVerdigris: 0x4b8f7a,
  celadonBlade: 0x9fd4c7,

  // Diegetic anomaly visual hooks: rifts, frost, fulgurite, fumes, fungi, bones & potions
  riftCyan: 0x3bf0ff,
  riftAzure: 0x249fde,
  frostIce: 0xc8f2ff,
  frostDeep: 0x6ec2e8,
  fulguriteEmerald: 0x38c97a,
  fulguriteGlass: 0x8df0b6,
  fumeViolet: 0x8a42cc,
  fumePlum: 0xc47af0,
  sulfurYellow: 0xf2d935,
  emberRed: 0xd13317,
  emberOrange: 0xf7791e,
  lanternAmber: 0xffbf42,
  lanternCore: 0xfff3a1,
  jadeFlame: 0x4df59b,
  fungusBlue: 0x286be0,
  fungusGlow: 0x5cc8ff,
  boneBleached: 0xf0eadc,
  boneAged: 0xc9bfa9,
  serpentScalePale: 0xd9f2ec,
  serpentScaleIrid: 0x88d4c8,
  amberHoney: 0xe68a1e,
  amethystCrystal: 0x6f3ab5,
  saltCrust: 0xf5f7fa,
  waterShoal: 0x387fa8,
  potionEmerald: 0x27d96b,
  waxSealRed: 0xa61c24,
  indigoChart: 0x27356e,
  pearGolden: 0xf5b82e,
  flowerWhite: 0xfaf8f5,
  vineGreen: 0x3d7330,
});

const PROSPERITY_LUMINANCE_SCALE = Object.freeze({
  ruined: 0.86,
  weathered: 0.94,
  flourishing: 1.0,
  prosperous: 1.04,
});

function clampByte(v) {
  if (v <= 0) return 0;
  if (v >= 255) return 255;
  return v | 0;
}

export function modulateClueHex(hexColor, prosperityState = 'flourishing', variantSeed = 0) {
  const base = Number(hexColor) & 0xffffff;
  const lumScale = PROSPERITY_LUMINANCE_SCALE[prosperityState] ?? 1.0;
  const seedInt = Math.abs(Math.trunc(Number(variantSeed) || 0));
  const seedShift = seedInt === 0 ? 1.0 : 0.98 + (((seedInt * 2654435761) >>> 24) / 255) * 0.04;
  const factor = lumScale * seedShift;
  if (Math.abs(factor - 1.0) < 1e-4) {
    return base;
  }
  const r = clampByte(Math.round(((base >> 16) & 0xff) * factor));
  const g = clampByte(Math.round(((base >> 8) & 0xff) * factor));
  const b = clampByte(Math.round((base & 0xff) * factor));
  return (r << 16) | (g << 8) | b;
}

function countDistinctRgbInFloatColors(colorArray) {
  const seen = new Set();
  for (let i = 0; i < colorArray.length; i += 3) {
    const r = Math.round(colorArray[i] * 255);
    const g = Math.round(colorArray[i + 1] * 255);
    const b = Math.round(colorArray[i + 2] * 255);
    seen.add((r << 16) | (g << 8) | b);
  }
  return seen.size;
}

/**
 * Clean macro geological / plank / vein band resolver with ZERO single-voxel random noise.
 */
function resolveCleanMacroBand(pattern, mx, my, mz, baseHex, altHex) {
  if (!pattern || altHex === null || altHex === baseHex) return baseHex;
  if (pattern === 'strata_band') {
    return (my % 3) === 0 ? altHex : baseHex;
  }
  if (pattern === 'turf_mottle') {
    return (((mx >> 2) + (mz >> 2)) & 1) === 1 ? altHex : baseHex;
  }
  if (pattern === 'rift_vein') {
    return ((mx + my) % 4) === 0 ? altHex : baseHex;
  }
  if (pattern === 'claw_gash') {
    return ((mx + my) % 3) === 0 ? altHex : baseHex;
  }
  if (pattern === 'plank_grain') {
    return ((mz >> 1) & 1) === 1 ? altHex : baseHex;
  }
  if (pattern === 'ember_pulse') {
    return (((mx >> 1) + (mz >> 1)) & 1) === 0 ? altHex : baseHex;
  }
  return baseHex;
}

/**
 * Accumulates stepped voxel boxes, carved reliefs, tapered organic spines, and anomaly
 * visual-hook dabs on a fine V2 VoxelCraftGrid (`gridScale` = 3 for wonders, 2 for props).
 */
export function createClueVoxelCollector(nx = 24, ny = 24, nz = 24, options = {}) {
  const voxelSizeMeters =
    Number(options.voxelSizeMeters) > 0 ? Number(options.voxelSizeMeters) : CLUE_PROP_VOXEL_M;
  const gridScale = Math.max(1, Math.round(Number(options.gridScale) || 2));
  const fnx = nx * gridScale;
  const fny = ny * gridScale;
  const fnz = nz * gridScale;

  const boxes = [];
  const fineOps = [];
  const dabs = [];
  const partTagSet = new Set();

  function addBox(
    x0,
    y0,
    z0,
    x1,
    y1,
    z1,
    hexColor,
    partTag = 'plinth',
    pattern = null,
    altHex = null
  ) {
    const ix0 = Math.max(0, Math.min(nx, Math.round(x0)));
    const iy0 = Math.max(0, Math.min(ny, Math.round(y0)));
    const iz0 = Math.max(0, Math.min(nz, Math.round(z0)));
    const ix1 = Math.max(ix0, Math.min(nx, Math.round(x1)));
    const iy1 = Math.max(iy0, Math.min(ny, Math.round(y1)));
    const iz1 = Math.max(iz0, Math.min(nz, Math.round(z1)));
    if (ix1 <= ix0 || iy1 <= iy0 || iz1 <= iz0) return;

    boxes.push({
      x0: ix0,
      y0: iy0,
      z0: iz0,
      x1: ix1,
      y1: iy1,
      z1: iz1,
      hexColor: Number(hexColor) & 0xffffff,
      altHex: altHex !== null && altHex !== undefined ? (Number(altHex) & 0xffffff) : null,
      pattern: pattern || null,
    });
    if (partTag) partTagSet.add(`${partTag}`);
  }

  function addOctSlab(
    y0,
    y1,
    cx,
    cz,
    rx,
    rz,
    hexColor,
    partTag = 'terrain_base',
    pattern = null,
    altHex = null
  ) {
    const radX = Math.max(2, Math.round(rx));
    const radZ = Math.max(2, Math.round(rz));
    const inX = Math.max(1, radX - 1);
    const inZ = Math.max(1, radZ - 1);
    addBox(cx - inX, y0, cz - radZ, cx + inX, y1, cz + radZ, hexColor, partTag, pattern, altHex);
    addBox(cx - radX, y0, cz - inZ, cx + radX, y1, cz + inZ, hexColor, partTag, pattern, altHex);
  }

  function fineBox(fx0, fy0, fz0, fx1, fy1, fz1, hexColor, partTag = 'fine_detail') {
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
    });
    if (partTag) partTagSet.add(`${partTag}`);
  }

  function carveFineBox(fx0, fy0, fz0, fx1, fy1, fz1) {
    const ax0 = Math.max(0, Math.min(fnx, Math.round(fx0)));
    const ay0 = Math.max(0, Math.min(fny, Math.round(fy0)));
    const az0 = Math.max(0, Math.min(fnz, Math.round(fz0)));
    const ax1 = Math.max(ax0, Math.min(fnx, Math.round(fx1)));
    const ay1 = Math.max(ay0, Math.min(fny, Math.round(fy1)));
    const az1 = Math.max(az0, Math.min(fnz, Math.round(fz1)));
    if (ax1 <= ax0 || ay1 <= ay0 || az1 <= az0) return;
    fineOps.push({
      kind: 'carve_box',
      x0: ax0,
      y0: ay0,
      z0: az0,
      x1: ax1,
      y1: ay1,
      z1: az1,
    });
  }

  function sculptSpine(points, spineOptions = {}, partTag = 'organic_spine') {
    fineOps.push({
      kind: 'spine',
      points,
      spineOptions,
    });
    if (partTag) partTagSet.add(`${partTag}`);
  }

  function dab(ix, iy, iz, hexColor, partTag = 'visual_hook') {
    const x = Math.round(ix);
    const y = Math.round(iy);
    const z = Math.round(iz);
    if (x < 0 || x >= nx || y < 0 || y >= ny || z < 0 || z >= nz) return;
    dabs.push({
      x,
      y,
      z,
      hexColor: Number(hexColor) & 0xffffff,
    });
    if (partTag) partTagSet.add(`${partTag}`);
  }

  function dabList(points, partTag = 'visual_hook') {
    for (let i = 0; i < points.length; i += 1) {
      const [x, y, z, col] = points[i];
      dab(x, y, z, col, partTag);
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
    voxelSizeMeters,
    boxes,
    fineOps,
    dabs,
    partTagSet,
    addBox,
    addOctSlab,
    fineBox,
    carveFineBox,
    sculptSpine,
    dab,
    dabList,
  };
}

/**
 * Rasterizes a clue collector into a `VoxelCraftGrid` and verifies 6-connected ground BFS.
 */
export function buildClueCraftGrid(collector, options = {}) {
  const { fnx, fny, fnz, gridScale: k, voxelSizeMeters, boxes, fineOps, dabs } = collector;
  const prosperityState = options.prosperityState || 'flourishing';
  const variantSeed = Number(options.variantSeed ?? 0);

  const craftGrid = new VoxelCraftGrid(fnx, fny, fnz, {
    voxelSizeMeters,
    materialKeys: [SHARED_CLUE_MATERIAL_KEY],
  });

  for (let b = 0; b < boxes.length; b += 1) {
    const box = boxes[b];
    const modBase = modulateClueHex(box.hexColor, prosperityState, variantSeed);
    const modAlt =
      box.altHex !== null
        ? modulateClueHex(box.altHex, prosperityState, variantSeed)
        : null;

    for (let mz = box.z0; mz < box.z1; mz += 1) {
      for (let my = box.y0; my < box.y1; my += 1) {
        for (let mx = box.x0; mx < box.x1; mx += 1) {
          const hex = resolveCleanMacroBand(box.pattern, mx, my, mz, modBase, modAlt);
          craftGrid.box(
            mx * k,
            my * k,
            mz * k,
            (mx + 1) * k - 1,
            (my + 1) * k - 1,
            (mz + 1) * k - 1,
            hex,
            1
          );
        }
      }
    }
  }

  for (let d = 0; d < dabs.length; d += 1) {
    const pt = dabs[d];
    const modHex = modulateClueHex(pt.hexColor, prosperityState, variantSeed);
    craftGrid.box(
      pt.x * k,
      pt.y * k,
      pt.z * k,
      (pt.x + 1) * k - 1,
      (pt.y + 1) * k - 1,
      (pt.z + 1) * k - 1,
      modHex,
      1
    );
  }

  for (let i = 0; i < fineOps.length; i += 1) {
    const op = fineOps[i];
    if (op.kind === 'fine_box') {
      const modHex = modulateClueHex(op.hexColor, prosperityState, variantSeed);
      craftGrid.box(op.x0, op.y0, op.z0, op.x1 - 1, op.y1 - 1, op.z1 - 1, modHex, 1);
    } else if (op.kind === 'carve_box') {
      craftGrid.clearBox(op.x0, op.y0, op.z0, op.x1 - 1, op.y1 - 1, op.z1 - 1);
    } else if (op.kind === 'spine') {
      const modPoints = op.points.map((p) => ({
        ...p,
        color:
          p.color !== undefined
            ? modulateClueHex(p.color, prosperityState, variantSeed)
            : undefined,
      }));
      craftGrid.sculptTaperedSpine(modPoints, {
        matKey: 1,
        stepsPerSeg: op.spineOptions.stepsPerSeg ?? 10,
      });
    }
  }

  const { kept: filledVoxelCount, pruned: floatingVoxelsPruned } = craftGrid.pruneFloatingVoxels({
    policy: 'ground',
  });

  return { craftGrid, filledVoxelCount, floatingVoxelsPruned };
}

/**
 * Deterministic terrain micro-relief modulation for BiomeAndLandformBase clue sites.
 */
export function sampleClueElevationDelta(wx, wz, seedBias = 0) {
  const x = Number(wx) || 0;
  const z = Number(wz) || 0;
  const r2 = x * x + z * z;
  const mound = Math.exp(-r2 / 36) * 0.65;
  const ripple = Math.sin(x * 0.45 + seedBias) * Math.cos(z * 0.45 - seedBias) * 0.12;
  return Math.round((mound + ripple) * 1000) / 1000;
}

/**
 * Stamps a BiomeAndLandformBase clue site volume into an external voxel painter callback.
 */
export function stampClueSiteOntoPainter(recipeFn, painter, wx = 0, wy = 0, wz = 0, variantSeed = 0) {
  if (!painter) return 0;
  const setFn =
    typeof painter.setVoxel === 'function'
      ? (x, y, z, hex) => painter.setVoxel(x, y, z, hex)
      : typeof painter.set === 'function'
        ? (x, y, z, hex) => painter.set(x, y, z, hex)
        : typeof painter === 'function'
          ? painter
          : null;
  if (!setFn) return 0;

  const collector = recipeFn({ variantSeed });
  const { craftGrid } = buildClueCraftGrid(collector, { variantSeed });
  const halfX = collector.fnx >> 1;
  const halfZ = collector.fnz >> 1;
  let stamped = 0;

  for (let iz = 0; iz < collector.fnz; iz += 1) {
    for (let iy = 0; iy < collector.fny; iy += 1) {
      for (let ix = 0; ix < collector.fnx; ix += 1) {
        const raw = craftGrid.get(ix, iy, iz);
        if (raw !== 0) {
          setFn(wx + ix - halfX, wy + iy, wz + iz - halfZ, raw & 0xffffff);
          stamped += 1;
        }
      }
    }
  }
  return stamped;
}

/**
 * Emits a single-draw-call AO-baked greedy quad geometry buffer via `VoxelCraftKernel`.
 */
export function buildSingleBatchGreedyClueGeometry(collector, options = {}) {
  const { fnx, fny, fnz, boxes, partTagSet } = collector;
  const voxelSize =
    Number(options.voxelSizeMeters) > 0
      ? Number(options.voxelSizeMeters)
      : collector.voxelSizeMeters;
  const assetId = options.assetId || 'c9_clue_site';

  const { craftGrid, filledVoxelCount, floatingVoxelsPruned } = buildClueCraftGrid(collector, options);

  let minVx = fnx;
  let minVy = fny;
  let minVz = fnz;
  let maxVx = 0;
  let maxVy = 0;
  let maxVz = 0;

  for (let iz = 0; iz < fnz; iz += 1) {
    for (let iy = 0; iy < fny; iy += 1) {
      for (let ix = 0; ix < fnx; ix += 1) {
        if (craftGrid.get(ix, iy, iz) !== 0) {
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

  // Align horizontal origin to grid center (-fnx*0.5*vs, -fnz*0.5*vs) so bounds match descriptor
  const kernelOffX = -((minVx + maxVx) * 0.5) * voxelSize;
  const kernelOffY = -(minVy * voxelSize);
  const kernelOffZ = -((minVz + maxVz) * 0.5) * voxelSize;
  const targetOffX = -fnx * 0.5 * voxelSize;
  const targetOffY = 0;
  const targetOffZ = -fnz * 0.5 * voxelSize;
  const shiftX = targetOffX - kernelOffX;
  const shiftY = targetOffY - kernelOffY;
  const shiftZ = targetOffZ - kernelOffZ;

  const kernelBuf = craftHandle.object3D.buffers[0];
  const posArray = kernelBuf ? kernelBuf.positions : new Float32Array(0);
  const normArray = kernelBuf ? kernelBuf.normals : new Float32Array(0);
  const colArray = kernelBuf ? kernelBuf.colors : new Float32Array(0);
  const idxArray = kernelBuf ? kernelBuf.indices : new Uint16Array(0);
  const vertexCount = kernelBuf ? kernelBuf.vertexCount : 0;
  const quadCount = kernelBuf ? kernelBuf.quadCount : 0;

  if (Math.abs(shiftX) > 1e-7 || Math.abs(shiftY) > 1e-7 || Math.abs(shiftZ) > 1e-7) {
    for (let i = 0; i < posArray.length; i += 3) {
      posArray[i] = Math.round((posArray[i] + shiftX) * 10000) / 10000;
      posArray[i + 1] = Math.round((posArray[i + 1] + shiftY) * 10000) / 10000;
      posArray[i + 2] = Math.round((posArray[i + 2] + shiftZ) * 10000) / 10000;
    }
  }

  const distinctColors = countDistinctRgbInFloatColors(colArray);

  const singleBuffer = {
    materialKey: SHARED_CLUE_MATERIAL_KEY,
    positions: posArray,
    normals: normArray,
    colors: colArray,
    indices: idxArray,
    vertexCount,
    quadCount,
    triangleCount: quadCount * 2,
    distinctColors,
  };

  const geometry = {
    isBufferGeometry: true,
    type: 'GreedyMicroVoxelBufferGeometry',
    attributes: {
      position: { itemSize: 3, count: vertexCount, array: posArray },
      normal: { itemSize: 3, count: vertexCount, array: normArray },
      color: { itemSize: 3, count: vertexCount, array: colArray },
    },
    index: { itemSize: 1, count: idxArray.length, array: idxArray },
    vertexCount,
    quadCount,
    triangleCount: quadCount * 2,
    distinctColors,
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      const emptyF32 = new Float32Array(0);
      const emptyU16 = new Uint16Array(0);
      this.attributes.position.array = emptyF32;
      this.attributes.normal.array = emptyF32;
      this.attributes.color.array = emptyF32;
      this.index.array = emptyU16;
      singleBuffer.positions = emptyF32;
      singleBuffer.normals = emptyF32;
      singleBuffer.colors = emptyF32;
      singleBuffer.indices = emptyU16;
    },
  };

  const computedBounds = {
    min: {
      x: Math.round((targetOffX + minVx * voxelSize) * 10000) / 10000,
      y: Math.round(minVy * voxelSize * 10000) / 10000,
      z: Math.round((targetOffZ + minVz * voxelSize) * 10000) / 10000,
    },
    max: {
      x: Math.round((targetOffX + maxVx * voxelSize) * 10000) / 10000,
      y: Math.round(maxVy * voxelSize * 10000) / 10000,
      z: Math.round((targetOffZ + maxVz * voxelSize) * 10000) / 10000,
    },
  };

  return {
    craftHandle,
    primitiveCount: boxes.length,
    filledVoxelCount,
    floatingVoxelsPruned,
    zeroFloatingVoxelsVerified: floatingVoxelsPruned === 0,
    totalVertices: vertexCount,
    totalQuads: quadCount,
    totalTriangles: quadCount * 2,
    distinctColors,
    drawCalls: vertexCount > 0 ? 1 : 0,
    voxelSizeMeters: voxelSize,
    computedBounds,
    partTags: Array.from(partTagSet),
    geometry,
    buffers: [singleBuffer],
  };
}

let _clueVisualScopeSeq = 0;

/**
 * Lazily constructs a V2 sculpted single-draw-call BuiltAssetHandle with Baked AO
 * and deterministic ResourceScope lifecycle cleanup.
 */
export function buildClueVisualHandle(entryId, recipeFn, ctx = {}) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const collector = recipeFn(safeCtx);
  const meshData = buildSingleBatchGreedyClueGeometry(collector, {
    assetId: entryId,
    voxelSizeMeters: collector.voxelSizeMeters,
    prosperityState: safeCtx.prosperityState || 'flourishing',
    variantSeed: safeCtx.variantSeed ?? 0,
  });

  const sharedMats =
    safeCtx.sharedMaterials && typeof safeCtx.sharedMaterials === 'object'
      ? safeCtx.sharedMaterials
      : {};
  const sharedMat = sharedMats[SHARED_CLUE_MATERIAL_KEY] || {
    key: SHARED_CLUE_MATERIAL_KEY,
    vertexColors: true,
    roughness: 0.62,
    metalness: 0.15,
  };

  const batchedMesh = {
    isObject3D: true,
    isMesh: true,
    type: 'GreedyMicroVoxelMesh',
    name: `${entryId}_mesh_0_${SHARED_CLUE_MATERIAL_KEY}`,
    materialKey: SHARED_CLUE_MATERIAL_KEY,
    material: sharedMat,
    geometry: meshData.geometry,
    castShadow: true,
    receiveShadow: true,
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      this.geometry.dispose();
    },
  };

  const buffers = meshData.buffers;
  const craftStats = meshData.craftHandle.stats;

  const mergedStats = Object.freeze({
    ...craftStats,
    primitiveCount: meshData.primitiveCount,
    filledVoxelCount: meshData.filledVoxelCount,
    floatingVoxelsPruned: meshData.floatingVoxelsPruned,
    zeroFloatingVoxelsVerified: meshData.zeroFloatingVoxelsVerified,
    vertexCount: meshData.totalVertices,
    quadCount: meshData.totalQuads,
    triangleCount: meshData.totalTriangles,
    distinctColors: meshData.distinctColors,
    distinctColorCount: meshData.distinctColors,
    drawCalls: meshData.drawCalls,
    voxelSizeMeters: meshData.voxelSizeMeters,
    usesSmoothPrimitives: false,
  });

  const rootObject3D = {
    isObject3D: true,
    type: 'GreedyMicroVoxelClueSiteGroup',
    name: entryId,
    assetId: entryId,
    pivotOrigin: 'feet_bottom_center',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    bounds: meshData.computedBounds,
    partTags: meshData.partTags,
    buffers,
    stats: mergedStats,
    children: [batchedMesh],
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      batchedMesh.dispose();
      buffers.length = 0;
    },
  };

  const rawScope =
    safeCtx.scope && typeof safeCtx.scope === 'object' ? safeCtx.scope : null;
  const scope = rawScope && !rawScope.disposed ? rawScope : null;
  const visualSeq = (_clueVisualScopeSeq += 1);
  let retainedHandle = null;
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
      try {
        if (
          retainedHandle &&
          !retainedHandle.disposed &&
          typeof retainedHandle.release === 'function' &&
          (!scope || !scope.disposed)
        ) {
          retainedHandle.release();
        }
      } finally {
        retainedHandle = null;
        rootObject3D.dispose();
        if (
          meshData.craftHandle &&
          typeof meshData.craftHandle.dispose === 'function' &&
          !meshData.craftHandle.disposed
        ) {
          meshData.craftHandle.dispose();
        }
      }
    }
  }

  try {
    if (scope && typeof scope.retain === 'function') {
      const estimatedBytes =
        meshData.geometry.attributes.position.array.byteLength +
        meshData.geometry.attributes.normal.array.byteLength +
        meshData.geometry.attributes.color.array.byteLength +
        meshData.geometry.index.array.byteLength;
      retainedHandle = scope.retain(meshData.geometry, {
        id: `${entryId}:geom:0:${visualSeq}`,
        kind: 'geometry',
        estimatedGpuBytes: estimatedBytes,
        disposeFn: (geom) => geom.dispose(),
      });
    }

    if (scope && typeof scope.onDispose === 'function') {
      const unsub = scope.onDispose(() => {
        cancelScope = null;
        disposeVisual();
      });
      if (typeof unsub === 'function' && !handleDisposed) {
        cancelScope = unsub;
      }
    } else if (scope && typeof scope.trackDisposable === 'function') {
      const tracked = scope.trackDisposable(
        () => {
          cancelScope = null;
          disposeVisual();
        },
        {
          id: `visual_${entryId}_${visualSeq}`,
          category: 'mesh',
        }
      );
      if (tracked && typeof tracked.release === 'function' && !handleDisposed) {
        cancelScope = () => tracked.release();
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
    stats: mergedStats,
    buffers,
    object3D: rootObject3D,
    distinctColors: meshData.distinctColors,
    vertexCount: meshData.totalVertices,
    get disposed() {
      return handleDisposed || rootObject3D.disposed;
    },
    dispose: disposeVisual,
  };

  return handle;
}
