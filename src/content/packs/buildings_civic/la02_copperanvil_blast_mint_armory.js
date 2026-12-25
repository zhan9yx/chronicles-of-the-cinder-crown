/**
 * @file src/content/packs/buildings_civic/la02_copperanvil_blast_mint_armory.js
 * Unified Gold-Standard Mastercraft Module - Copperanvil Blast Mint Armory (`c1_civic_copperanvil_blast_mint_armory`).
 *
 * V3 Mastercraft 2-story Dwarven-industrial civic landmark (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - 100% canonical semantic materials (0 `matte_voxel` ID 29, 0 undeclared kinetic material keys).
 * - West Furnace Yard: twin stepped heavy-stone blast furnaces and smelting chimneys with riveted bronze hoops,
 *   soot-weathered brickwork, blast-air tuyere pipes, forged-iron inspection ladders, true hollow flues carved
 *   continuously from hearth to chimney crown (zero static flame/smoke voxels), plus articulated kinetic
 *   `blast_mint_bellows_wheel` and `blast_mint_flue_damper`.
 * - Main 2-Story Mint & Armory Hall: orthogonal face-tangent ashlar masonry, alternating corner quoins,
 *   deeply recessed South bronze-trimmed portal with hinged `blast_mint_armory_door`, guard bollards & bracketed
 *   guild trade sign, 2-vox glowing mullioned furnace-warm windows carved after outer frames, exposed dark-oak
 *   rafter tails, copper eave guttering, rear unloading dock & coal bunkers, and frozen pure-data `frontageSpec`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  strand,
  lockRoof,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_civic_copperanvil_blast_mint_armory';

const VS = 1 / 16; // 0.0625m (building civic lattice)
const GRADE = 14; // -0.875m slope-ready foundation depth
const FLOOR2 = 62; // Story 1 ceiling / Story 2 slab top (48 cells = 3.00m)
const PLATE = 108; // Eave wall plate (Story 2 height = 46 cells = 2.875m)

// Main 2-story mint & armory wall envelope
const A = 44;
const B = 186;
const C = 22;
const D = 154;
const MID = Math.floor((A + B) / 2); // 115

const GRID_W = 204;
const GRID_H = 192;
const GRID_D = 172;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(6); // 3.0m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(6); // 2.875m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(30 * VS).toFixed(5),
    height: +(38 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 30,
    heightCells: 38,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 9) * VS).toFixed(5),
    +((D - C - 9) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'blast_minting_hall',
      name: '鼓风熔炼铸币压印大厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'mint_foundry',
    }),
    Object.freeze({
      id: 'armory_assay_gallery',
      name: '军械检验库房与铸币监造回廊',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'armory_gallery',
    }),
  ]),
});

// Pure-data Wave 6 + Unified Gold contracts (atomicSpec strictly 3-key clean)
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.6875 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.7875 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.6875 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.2272, y: 0, z: 0.0094 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.2272, y: 0, z: -0.7406 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.2272, y: 0, z: 0.0094 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.2272, y: 0, z: -0.1887 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.2272, y: 0, z: -0.8887 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.2272, y: 0, z: -0.1887 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
]);

export const furnishingMeta = Object.freeze({ interactionSockets });

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 4.7875]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-1.2272, 0, -0.7406]), domain: 'smithing' }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.2272, 0, -0.8887]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'blast_mint_bellows_wheel',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([-5.3125, 2.0, 0.0]),
    amplitude: 6.2832,
    speed: 0.45,
  }),
  Object.freeze({
    node: 'blast_mint_flue_damper',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([-4.625, 10.625, 2.125]),
    amplitude: 0.28,
    speed: 0.55,
  }),
  Object.freeze({
    node: 'blast_mint_armory_door',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([1.8125, 1.1875, 4.5625]),
    amplitude: 0.65,
    speed: 0.35,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.6875,
  depthM: 9.875,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.625,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'street_primary',
      planeCoordM: 4.5,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.6875,
      flushFace: false,
      cornerType: 'rusticated_quoin_foundry',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'alley_service',
      planeCoordM: -4.625,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.6875,
      flushFace: false,
      cornerType: 'coal_bunker_loading_dock',
    }),
    Object.freeze({
      side: 'left',
      kind: 'freestanding_side',
      planeCoordM: -5.8438,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.875,
      flushFace: false,
      cornerType: 'blast_furnace_yard',
    }),
    Object.freeze({
      side: 'right',
      kind: 'street_secondary',
      planeCoordM: 5.8438,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.875,
      flushFace: false,
      cornerType: 'armory_inspection_porch',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'primary_mint_portal',
      at: Object.freeze([0, 0, 4.7875]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: +(30 * VS).toFixed(5),
      clearHeightM: +(38 * VS).toFixed(5),
      thresholdY: 0,
    }),
    Object.freeze({
      socketId: 'sock_rear_ingot_dock',
      portId: null,
      role: 'rear_service_loading',
      at: Object.freeze([0.75, 0, -4.375]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: +(28 * VS).toFixed(5),
      clearHeightM: +(34 * VS).toFixed(5),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_mint_main_hall',
      minX: -3.75,
      maxX: 5.375,
      minZ: -4.5,
      maxZ: 4.5,
      baseY: -0.875,
      topY: 0.0,
      profile: 'stepped_foundry_plinth',
    }),
    Object.freeze({
      id: 'plinth_west_furnace_yard',
      minX: -5.8438,
      maxX: -3.5,
      minZ: -3.5,
      maxZ: 3.5,
      baseY: -0.875,
      topY: 0.0,
      profile: 'furnace_hearth_base',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'foundry_granite_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_weathered_harbor_plinth',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([-0.875, 0.25]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'mint_coursed_ashlar_body',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_dressed_limestone_ashlar',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0.25, 5.875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'west_blast_furnace_brick',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_weathered_red_brick',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 10.5]),
      faces: Object.freeze(['left', 'front', 'rear']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_mint_portal_lantern_west', kind: 'lantern', at: Object.freeze([-0.5625, 1.875, 4.6875]), normal: Object.freeze([0, 0, 1]), clearanceM: 1.75 }),
    Object.freeze({ id: 'fix_mint_portal_lantern_east', kind: 'lantern', at: Object.freeze([2.0625, 1.875, 4.6875]), normal: Object.freeze([0, 0, 1]), clearanceM: 1.75 }),
    Object.freeze({ id: 'fix_mint_guild_trade_sign', kind: 'sign_bracket', at: Object.freeze([3.5625, 2.75, 4.8125]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.4375 }),
    Object.freeze({ id: 'fix_east_inspection_canopy', kind: 'awning', at: Object.freeze([5.5, 2.875, 0.125]), normal: Object.freeze([1, 0, 0]), clearanceM: 2.625 }),
    Object.freeze({ id: 'fix_rear_ingot_hoist', kind: 'hoist_beam', at: Object.freeze([0.75, 5.5, -4.625]), normal: Object.freeze([0, 0, -1]), clearanceM: 4.5 }),
  ]),
});

export const moduleMeta = Object.freeze({
  entryId,
  nameZh: '铜砧高炉铸币与军械总署',
  nameEn: 'Copperanvil Blast-Furnace Mint and Armory',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  hasKineticParts: true,
  kineticParts,
  interactionSockets,
  atomicSpec,
  frontageSpec,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'copperanvil_blast_mint_armory',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  minY: +(-(GRADE * VS)).toFixed(5),
  frontageSpec,
});

// Orthogonal face-tangent masonry/surface painters (zero 45-deg striping)
function makeAshlarXY(baseHex, dampHex = null) {
  const base = paint('ashlar', baseHex, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.055 });
  const damp = dampHex ? paint('ashlar', dampHex, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.05 }) : null;
  return (x, y, z) => {
    if (damp && y <= GRADE + 8 + Math.round(Math.sin(x * 0.18) * 1.5)) return damp(x, y, z);
    return base(x, y, z);
  };
}

function makeAshlarZY(baseHex, dampHex = null) {
  const base = paint('ashlar', baseHex, { plane: 'zy', courseH: 6, blockD: 16, variance: 0.055 });
  const damp = dampHex ? paint('ashlar', dampHex, { plane: 'zy', courseH: 6, blockD: 16, variance: 0.05 }) : null;
  return (x, y, z) => {
    if (damp && y <= GRADE + 8 + Math.round(Math.sin(z * 0.18) * 1.5)) return damp(x, y, z);
    return base(x, y, z);
  };
}

function makeBrickWeathered(loHex, hiHex) {
  const main = paint('ashlar', hiHex, { plane: 'zy', courseH: 4, blockD: 10, variance: 0.065 });
  const soot = paint('ashlar', loHex, { plane: 'zy', courseH: 4, blockD: 10, variance: 0.06 });
  return (x, y, z) => {
    const sootBand = y >= 118 + Math.round(Math.sin(z * 0.16 + x * 0.14) * 3);
    return sootBand ? soot(x, y, z) : main(x, y, z);
  };
}

function semanticWallFrame(g, face, plane, defaultMat = 'ashlar') {
  const wf = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMat) => {
    wf(u0, v0, d0, u1, v1, d1, color, key ?? defaultMat);
  };
}

function semanticLockRoof(g, opts, coverMat = 'tile', wallMat = 'ashlar') {
  const rawBox = g.box.bind(g);
  const proxy = {
    box(x0, y0, z0, x1, y1, z1, color, mat) {
      const m = mat !== undefined ? mat : (color === opts.cover ? coverMat : wallMat);
      return rawBox(x0, y0, z0, x1, y1, z1, color, m);
    },
    get roofSeams() { return g.roofSeams; },
    set roofSeams(v) { g.roofSeams = v; },
  };
  lockRoof(proxy, opts);
}

function scanOccupiedBounds(g) {
  const { dimX, dimY, dimZ, cells } = g;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * dimX * dimZ;
    for (let z = 0; z < dimZ; z += 1) {
      const row = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[row + x] === 0) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function makeGridMapper(g) {
  const occ = scanOccupiedBounds(g);
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  return {
    occ,
    toX: (cellX) => +((cellX - cx) * VS).toFixed(5),
    toY: (cellY) => +((cellY - GRADE) * VS).toFixed(5),
    toZ: (cellZ) => +((cellZ - cz) * VS).toFixed(5),
    sizeW: +((occ.maxX - occ.minX + 1) * VS).toFixed(4),
    sizeD: +((occ.maxZ - occ.minZ + 1) * VS).toFixed(4),
    minYM: +(-(GRADE * VS)).toFixed(5),
  };
}

// Carve apertures AFTER outer stone frames, then install 2-vox luminous furnace-warm panes
// behind 2-vox forged-iron mullions so LOD downsampling never swallows mullions or seals glazing.
function cutWindow(g, glassSpecs, {
  axis,
  wallOuter,
  inwardSign,
  centerU,
  y0,
  halfU = 7,
  height = 18,
  frameFn,
  mullionFn,
  ironFn,
  glowFn,
  copperFn,
  barred = false,
  arched = false,
  tint = 0xa8c2cc,
}) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const y1 = y0 + height - 1;
  const mullionA = wallOuter + inwardSign * 1;
  const mullionB = wallOuter + inwardSign * 2;
  const mMin = Math.min(mullionA, mullionB);
  const mMax = Math.max(mullionA, mullionB);
  const glowA = wallOuter + inwardSign * 3;
  const glowB = wallOuter + inwardSign * 4;
  const gMin = Math.min(glowA, glowB);
  const gMax = Math.max(glowA, glowB);
  const outer1 = wallOuter - inwardSign * 1;
  const outer2 = wallOuter - inwardSign * 2;
  const oMin = Math.min(outer2, wallOuter);
  const oMax = Math.max(outer2, wallOuter);
  const jMin = Math.min(outer1, wallOuter);
  const jMax = Math.max(outer1, wallOuter);
  const transY = y0 + Math.floor(height * 0.52);

  if (axis === 'z') {
    // 1. Outer projecting stone frame, sill corbels, lintel & keystone FIRST
    g.box(u0 - 2, y0 - 2, oMin, u1 + 2, y0 - 1, oMax, frameFn, 'ashlar');
    g.box(u0 - 2, y0 - 4, jMin, u0, y0 - 3, jMax, frameFn, 'ashlar');
    g.box(u1, y0 - 4, jMin, u1 + 2, y0 - 3, jMax, frameFn, 'ashlar');
    g.box(u0 - 2, y1 + 1, oMin, u1 + 2, y1 + 3, oMax, frameFn, 'ashlar');
    g.box(u0 - 2, y0, jMin, u0 - 1, y1, jMax, frameFn, 'ashlar');
    g.box(u1 + 1, y0, jMin, u1 + 2, y1, jMax, frameFn, 'ashlar');
    if (arched) {
      g.box(u0 - 1, y1 + 3, oMin, u1 + 1, y1 + 4, oMax, frameFn, 'ashlar');
      g.box(centerU - 1, y1 + 2, oMin, centerU + 1, y1 + 5, oMax, copperFn || frameFn, copperFn ? 'brass' : 'ashlar');
    }
    // 2. Carve opening cleanly AFTER frame
    g.clearBox(u0, y0, d0, u1, y1, d1);
    // 3. 2-vox luminous furnace-warm glazing behind 2-vox mullions
    if (glowFn) {
      g.box(u0, y0, gMin, u1, y1, gMax, glowFn, 'emissive_lamp');
    }
    g.box(centerU, y0, mMin, centerU + 1, y1, mMax, mullionFn, 'iron');
    g.box(u0, transY, mMin, u1, transY + 1, mMax, mullionFn, 'iron');
    if (barred && ironFn) {
      for (let bx = u0 + 3; bx <= u1 - 3; bx += 4) {
        g.box(bx, y0, wallOuter, bx, y1, wallOuter, ironFn, 'forged_metal');
      }
    }
    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: y0 + height * 0.5,
      cellZ: wallOuter + inwardSign * 2.4 + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height,
      tint,
    });
  } else {
    g.box(oMin, y0 - 2, u0 - 2, oMax, y0 - 1, u1 + 2, frameFn, 'ashlar');
    g.box(jMin, y0 - 4, u0 - 2, jMax, y0 - 3, u0, frameFn, 'ashlar');
    g.box(jMin, y0 - 4, u1, jMax, y0 - 3, u1 + 2, frameFn, 'ashlar');
    g.box(oMin, y1 + 1, u0 - 2, oMax, y1 + 3, u1 + 2, frameFn, 'ashlar');
    g.box(jMin, y0, u0 - 2, jMax, y1, u0 - 1, frameFn, 'ashlar');
    g.box(jMin, y0, u1 + 1, jMax, y1, u1 + 2, frameFn, 'ashlar');
    if (arched) {
      g.box(oMin, y1 + 3, u0 - 1, oMax, y1 + 4, u1 + 1, frameFn, 'ashlar');
      g.box(oMin, y1 + 2, centerU - 1, oMax, y1 + 5, centerU + 1, copperFn || frameFn, copperFn ? 'brass' : 'ashlar');
    }
    g.clearBox(d0, y0, u0, d1, y1, u1);
    if (glowFn) {
      g.box(gMin, y0, u0, gMax, y1, u1, glowFn, 'emissive_lamp');
    }
    g.box(mMin, y0, centerU, mMax, y1, centerU + 1, mullionFn, 'iron');
    g.box(mMin, transY, u0, mMax, transY + 1, u1, mullionFn, 'iron');
    if (barred && ironFn) {
      for (let bz = u0 + 3; bz <= u1 - 3; bz += 4) {
        g.box(wallOuter, y0, bz, wallOuter, y1, bz, ironFn, 'forged_metal');
      }
    }
    glassSpecs.push({
      axis: 'x',
      cellX: wallOuter + inwardSign * 2.4 + 0.5,
      cellY: y0 + height * 0.5,
      cellZ: centerU + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height,
      tint,
    });
  }
}

function addLantern(g, x, y, z, iron, lamp, copper) {
  g.box(x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, copper || iron, 'brass');
  g.box(x - 1, y, z - 1, x + 1, y + 2, z + 1, lamp, 'emissive_lamp');
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, iron, 'forged_metal');
}

function stampCornerQuoins(g, pal) {
  const corners = [
    [A, C, 1, 1],
    [B, C, -1, 1],
    [A, D, 1, -1],
    [B, D, -1, -1],
  ];
  for (const [cx, cz, sx, sz] of corners) {
    for (let y = GRADE + 2; y <= PLATE - 6; y += 6) {
      const longX = ((y - GRADE) / 6) % 2 === 0;
      const lenX = longX ? 5 : 3;
      const lenZ = longX ? 3 : 5;
      const x0 = Math.min(cx - sx, cx + sx * lenX);
      const x1 = Math.max(cx - sx, cx + sx * lenX);
      const z0 = Math.min(cz - sz, cz + sz * lenZ);
      const z1 = Math.max(cz - sz, cz + sz * lenZ);
      g.box(x0, y, z0, x1, y + 4, z1, pal.quoin, 'ashlar');
    }
  }
}

function buildBlastFurnacesAndChimneys(g, pal) {
  const { plinth, quoin, brick, sootBrick, iron, copper, lamp } = pal;

  // Twin stepped heavy-stone blast furnaces & smelting chimneys along West wall (z = 56 & z = 118)
  const furnaceCenters = [56, 118];
  const fcx = 28;

  // Shared solid furnace yard stone plinth grounded to gy = 0
  g.box(12, 0, 34, A, GRADE - 1, 140, plinth, 'stone');
  g.box(12, GRADE - 1, 34, A, GRADE, 140, quoin, 'ashlar');

  for (const fcz of furnaceCenters) {
    // 1. Massive stepped stone hearth & bosch base (gy = 0..64)
    g.box(fcx - 15, 0, fcz - 16, A, 36, fcz + 16, plinth, 'stone');
    g.box(fcx - 13, 37, fcz - 14, A, 64, fcz + 14, brick, 'stone');
    // Riveted copper reinforcement hoops with bronze corner bosses
    for (const cy of [28, 46, 62]) {
      g.box(fcx - 16, cy, fcz - 17, A + 1, cy + 2, fcz + 17, copper, 'brass');
    }

    // 2. Stepped mid-chimney shaft (gy = 65..124) & upper stack (gy = 125..178)
    g.box(fcx - 11, 65, fcz - 11, fcx + 11, 124, fcz + 11, brick, 'stone');
    g.box(fcx - 9, 125, fcz - 9, fcx + 9, 174, fcz + 9, sootBrick, 'stone');
    // Flared corbelled stone & copper chimney crown (gy = 175..182)
    g.box(fcx - 11, 175, fcz - 11, fcx + 11, 178, fcz + 11, quoin, 'ashlar');
    g.box(fcx - 10, 179, fcz - 10, fcx + 10, 181, fcz + 10, copper, 'brass');
    for (const cy of [84, 108, 138, 162]) {
      const r = cy >= 125 ? 10 : 12;
      g.box(fcx - r, cy, fcz - r, fcx + r, cy + 2, fcz + r, copper, 'brass');
    }

    // 3. Carve TRUE continuous hollow flue from furnace hearth straight out the top (zero static flame/smoke!)
    g.clearBox(fcx - 4, GRADE + 2, fcz - 4, fcx + 4, 186, fcz + 4);
    // Arched West tuyere / stoking hearth opening with recessed ember glow grate
    g.clearBox(fcx - 16, GRADE + 2, fcz - 5, fcx, GRADE + 20, fcz + 5);
    g.box(fcx - 16, GRADE + 21, fcz - 6, fcx - 13, GRADE + 23, fcz + 6, iron, 'forged_metal');
    // Subtle ember glow bars recessed inside stoking grate (still dry/hollow above)
    g.box(fcx - 12, GRADE + 3, fcz - 4, fcx - 11, GRADE + 9, fcz + 4, lamp, 'emissive_lamp');
    for (let gz = fcz - 4; gz <= fcz + 4; gz += 2) {
      g.box(fcx - 13, GRADE + 2, gz, fcx - 13, GRADE + 11, gz, iron, 'forged_metal');
    }
    // Interior hearth draw-arch connecting furnace to Story 1 foundry floor
    g.clearBox(fcx + 4, GRADE + 2, fcz - 4, A + 6, GRADE + 18, fcz + 4);

    // 4. Exterior forged-iron inspection ladder climbing outer West flank of each chimney
    const lx = fcx - 12;
    g.box(lx, GRADE + 24, fcz - 8, lx, 174, fcz - 8, iron, 'forged_metal');
    g.box(lx, GRADE + 24, fcz - 11, lx, 174, fcz - 11, iron, 'forged_metal');
    for (let ry = GRADE + 26; ry <= 172; ry += 5) {
      g.box(lx, ry, fcz - 11, lx, ry, fcz - 8, iron, 'forged_metal');
    }
  }

  // Twin horizontal blast-air tuyere pipes, axle hub for kinetic bellows wheel & elevated steel catwalk
  g.box(fcx - 3, 40, 72, fcx + 3, 46, 102, copper, 'brass');
  g.box(fcx - 12, 43, 84, fcx - 3, 48, 90, iron, 'forged_metal');
  g.box(fcx - 6, 108, 67, fcx + 6, 110, 107, iron, 'forged_metal');
  g.box(fcx - 6, 111, 67, fcx - 6, 120, 107, iron, 'forged_metal');
  g.box(fcx + 6, 111, 67, fcx + 6, 120, 107, iron, 'forged_metal');
  g.clearBox(fcx - 5, 112, 68, fcx + 5, 119, 106);
}

function buildBronzeGearAndAnvilEmblem(g, pal) {
  const { copper, iron, gold } = pal;
  const cx = MID;
  const cy = PLATE + 13;
  const ez = D + 3;

  // Sculpted Bronze Cogwheel ring behind the Copper Anvil crest on the front gable
  for (let dx = -12; dx <= 12; dx += 1) {
    for (let dy = -12; dy <= 12; dy += 1) {
      const r = Math.hypot(dx, dy);
      if (r >= 8.2 && r <= 11.2) {
        g.set(cx + dx, cy + dy, ez - 1, copper(cx + dx, cy + dy, ez - 1), 'brass');
        g.set(cx + dx, cy + dy, ez, copper(cx + dx, cy + dy, ez), 'brass');
      } else if (r > 11.2 && r <= 13.0) {
        const ang = Math.atan2(dy, dx);
        if (Math.cos(ang * 8) > 0.35) {
          g.set(cx + dx, cy + dy, ez, gold(cx + dx, cy + dy, ez), 'brass');
        }
      }
    }
  }
  // Relief Copper Anvil silhouette centered inside the bronze cogwheel
  g.box(cx - 5, cy - 6, ez, cx + 5, cy - 4, ez + 2, iron, 'forged_metal');
  g.box(cx - 3, cy - 3, ez, cx + 3, cy, ez + 2, iron, 'forged_metal');
  g.box(cx - 7, cy + 1, ez, cx + 6, cy + 4, ez + 2, copper, 'brass');
  g.box(cx + 7, cy + 2, ez, cx + 9, cy + 4, ez + 2, gold, 'brass');
}

function buildMainMintAndArmory(g, pal, glassSpecs) {
  const { wallXY, wallZY, plinth, quoin, oak, darkOak, plank, roof, iron, copper, gold, lamp, windowGlow } = pal;

  // 1. Deep slope-ready stone foundation (gy = 0..GRADE) & 2-story heavy masonry shell
  g.box(A - 2, 0, C - 2, B + 2, GRADE - 1, D + 2, plinth, 'stone');
  // Orthogonal XY front/rear walls and ZY left/right walls (zero diagonal striping!)
  g.box(A, GRADE, C, B, PLATE, C + 5, wallXY, 'ashlar');
  g.box(A, GRADE, D - 5, B, PLATE, D, wallXY, 'ashlar');
  g.box(A, GRADE, C, A + 5, PLATE, D, wallZY, 'ashlar');
  g.box(B - 5, GRADE, C, B, PLATE, D, wallZY, 'ashlar');

  // Corner alternating dressed quoins
  stampCornerQuoins(g, pal);

  // 2. Real 2-story walkable interior slabs, heavy stone piers & internal staircase
  g.box(A + 6, GRADE - 2, C + 6, B - 6, GRADE - 1, D - 6, plinth, 'stone');
  g.box(A + 6, FLOOR2 - 2, C + 6, B - 6, FLOOR2, D - 6, plank, 'timber');

  for (const cx of [78, 115, 152]) {
    for (const cz of [54, 88, 122]) {
      g.box(cx - 2, GRADE, cz - 2, cx + 2, PLATE, cz + 2, quoin, 'ashlar');
    }
    g.box(cx - 2, FLOOR2 - 4, C + 6, cx + 2, FLOOR2 - 3, D - 6, darkOak, 'timber');
  }

  // Interior staircase connecting Story 1 -> Story 2 (East bay x = 166..178, z = 44..94)
  g.clearBox(165, FLOOR2 - 3, 42, 179, FLOOR2 + 2, 96);
  for (let i = 0; i < 24; i += 1) {
    const sy = GRADE + i * 2;
    const sz = 46 + i * 2;
    g.box(166, sy, sz, 178, sy + 1, sz + 2, oak, 'timber');
  }

  // 3. Heavy projecting stone & copper-trimmed stringcourses + exposed eave rafters around all 4 facades
  for (const by of [GRADE, FLOOR2 - 2, PLATE - 3]) {
    const proj = by === PLATE - 3 ? 3 : 2;
    g.box(A - proj, by, C - proj, B + proj, by + 2, C + 1, quoin, 'ashlar');
    g.box(A - proj, by, D - 1, B + proj, by + 2, D + proj, quoin, 'ashlar');
    g.box(A - proj, by, C - proj, A + 1, by + 2, D + proj, quoin, 'ashlar');
    g.box(B - 1, by, C - proj, B + proj, by + 2, D + proj, quoin, 'ashlar');
  }
  // Exposed dark-oak rafter tails & bronze rivet frieze right under eave cornice
  for (let rx = A + 6; rx <= B - 6; rx += 8) {
    g.box(rx - 1, PLATE - 6, D + 1, rx + 1, PLATE - 4, D + 5, darkOak, 'timber');
    g.box(rx - 1, PLATE - 6, C - 5, rx + 1, PLATE - 4, C - 1, darkOak, 'timber');
  }
  g.box(A - 3, PLATE - 4, D + 2, B + 3, PLATE - 4, D + 3, copper, 'brass');
  g.box(A - 3, PLATE - 4, C - 3, B + 3, PLATE - 4, C - 2, copper, 'brass');
  g.box(B + 2, PLATE - 4, C - 3, B + 3, PLATE - 4, D + 3, copper, 'brass');

  // 4. FRONT FACADE (+Z, z = D = 154): Dwarven-industrial bronze-trimmed arch gate, bollards, trade sign & banners
  const frontWall = semanticWallFrame(g, 'front', D, 'ashlar');
  for (const px of [A + 4, MID - 26, MID + 26, B - 4]) {
    steppedPier(frontWall, { center: px, base: 0, spring: FLOOR2 - 2, half: 4, stone: quoin, trim: plinth });
    steppedPier(frontWall, { center: px, base: FLOOR2 + 2, spring: PLATE - 3, half: 3, stone: quoin, trim: plinth });
  }
  // Grand bronze-trimmed stone arch entrance (clear opening width = 30 cells, height = 38 cells)
  g.box(MID - 19, 0, D - 6, MID + 19, GRADE - 1, D + 8, quoin, 'ashlar');
  g.box(MID - 17, 0, D + 9, MID + 17, GRADE - 3, D + 11, plinth, 'stone');
  g.clearBox(MID - 15, GRADE, D - 7, MID + 15, GRADE + 38, D + 7);
  archRing(frontWall, {
    center: MID,
    spring: GRADE + 23,
    radius: 15,
    thickness: 4,
    depth: 6,
    stone: quoin,
    joint: 0x4b4640,
    key: copper,
  });
  // Flanking forged-iron & bronze mint guard bollards on threshold steps
  for (const bx of [MID - 17, MID + 17]) {
    g.box(bx - 1, GRADE, D + 7, bx + 1, GRADE + 9, D + 9, iron, 'forged_metal');
    g.box(bx - 1, GRADE + 10, D + 7, bx + 1, GRADE + 11, D + 9, gold, 'brass');
  }
  // Bronze portal arch crest trim, charter plaque & overhanging eaves lanterns
  g.box(MID - 18, GRADE + 41, D + 1, MID + 18, GRADE + 43, D + 4, copper, 'brass');
  g.box(MID - 3, GRADE + 40, D + 4, MID + 3, GRADE + 45, D + 5, gold, 'brass');
  // Mint charter bronze plaque mounted on left front pier
  g.box(MID - 31, GRADE + 18, D + 3, MID - 22, GRADE + 28, D + 4, copper, 'brass');
  g.box(MID - 30, GRADE + 19, D + 4, MID - 23, GRADE + 27, D + 4, iron, 'forged_metal');
  addLantern(g, MID - 21, GRADE + 30, D + 5, iron, lamp, copper);
  addLantern(g, MID + 21, GRADE + 30, D + 5, iron, lamp, copper);

  // Bracketed Mint Guild Trade Signboard (forged-iron scroll bracket + hanging copper coin plaque on front-right pier)
  const sgX = B - 16;
  g.box(sgX - 1, FLOOR2 - 4, D + 1, sgX + 1, FLOOR2 - 2, D + 11, iron, 'forged_metal');
  strand(g, [[sgX, FLOOR2 - 11, D + 2], [sgX, FLOOR2 - 3, D + 9]], iron, 1.2, 'forged_metal');
  g.box(sgX - 1, FLOOR2 - 14, D + 4, sgX + 1, FLOOR2 - 5, D + 10, copper, 'brass');
  g.box(sgX - 1, FLOOR2 - 12, D + 5, sgX + 1, FLOOR2 - 7, D + 9, gold, 'brass');

  // Projecting bronze banner poles for 2 Mint Heraldic Flags (clothParts)
  for (const fx of [MID - 26, MID + 26]) {
    g.box(fx - 1, FLOOR2 + 30, D + 2, fx + 1, FLOOR2 + 31, D + 11, copper, 'brass');
  }

  // Front facade through-wall windows with warm glowing recessed furnace/mint light (5 glassPanes)
  for (const wx of [68, 162]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D,
      inwardSign: -1,
      centerU: wx,
      y0: GRADE + 12,
      halfU: 7,
      height: 20,
      frameFn: quoin,
      mullionFn: iron,
      ironFn: iron,
      glowFn: windowGlow,
      copperFn: copper,
      barred: true,
      arched: true,
    });
  }
  for (const wx of [68, MID, 162]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D,
      inwardSign: -1,
      centerU: wx,
      y0: FLOOR2 + 10,
      halfU: 8,
      height: 20,
      frameFn: quoin,
      mullionFn: iron,
      glowFn: windowGlow,
      copperFn: copper,
      arched: wx === MID,
    });
  }

  // 5. REAR FACADE (-Z, z = C = 22): Ingot unloading arch, winch hoist beam, coal bunkers, barred windows & downspouts
  const rearWall = semanticWallFrame(g, 'rear', C, 'ashlar');
  for (const px of [A + 4, MID - 28, MID + 28, B - 4]) {
    steppedPier(rearWall, { center: px, base: 0, spring: FLOOR2 - 2, half: 4, stone: quoin, trim: plinth });
    steppedPier(rearWall, { center: px, base: FLOOR2 + 2, spring: PLATE - 3, half: 3, stone: quoin, trim: plinth });
  }
  // Heavy stepped stone coal bunker buttresses flanking the rear unloading dock
  for (const bx of [68, 162]) {
    g.box(bx - 12, 0, C - 10, bx + 12, GRADE + 16, C - 1, plinth, 'stone');
    g.box(bx - 11, GRADE + 17, C - 8, bx + 11, GRADE + 22, C - 1, quoin, 'ashlar');
    g.box(bx - 10, GRADE + 23, C - 5, bx + 10, GRADE + 26, C - 1, iron, 'forged_metal');
    g.box(bx - 6, GRADE + 6, C - 11, bx + 6, GRADE + 15, C - 10, iron, 'forged_metal');
  }
  // Rear ore & ingot unloading archway + grounded dock platform & stone wheel-guards
  g.box(MID - 16, 0, C - 10, MID + 16, GRADE - 1, C + 4, quoin, 'ashlar');
  g.clearBox(MID - 14, GRADE, C - 5, MID + 14, GRADE + 34, C + 7);
  archRing(rearWall, {
    center: MID,
    spring: GRADE + 20,
    radius: 14,
    thickness: 4,
    depth: 6,
    stone: quoin,
    joint: 0x4b4640,
    key: copper,
  });
  for (const gx of [MID - 15, MID + 15]) {
    g.box(gx - 2, GRADE, C - 6, gx + 2, GRADE + 8, C - 1, plinth, 'stone');
  }

  // Projecting iron-chain hoist winch beam above rear unloading arch
  g.box(MID - 2, PLATE - 8, C - 14, MID + 2, PLATE - 4, C + 3, darkOak, 'timber');
  strand(g, [[MID, PLATE - 18, C - 1], [MID, PLATE - 8, C - 11]], iron, 1.5, 'forged_metal');
  g.box(MID - 2, PLATE - 16, C - 13, MID + 2, PLATE - 9, C - 10, copper, 'brass');
  g.box(MID, FLOOR2 + 12, C - 11, MID, PLATE - 16, C - 11, iron, 'forged_metal');

  // Twin cast-iron rain downspouts with hopper heads on rear facade
  for (const dx of [A + 11, B - 11]) {
    g.box(dx - 1, GRADE, C - 3, dx + 1, PLATE - 2, C - 1, iron, 'forged_metal');
    g.box(dx - 2, PLATE - 5, C - 4, dx + 2, PLATE - 1, C - 1, copper, 'brass');
  }

  // Rear high iron-barred ventilation windows (5 glassPanes)
  for (const wx of [68, 162]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: wx,
      y0: GRADE + 28,
      halfU: 7,
      height: 14,
      frameFn: quoin,
      mullionFn: iron,
      ironFn: iron,
      glowFn: windowGlow,
      barred: true,
    });
  }
  for (const wx of [68, MID, 162]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: wx,
      y0: FLOOR2 + 12,
      halfU: 7,
      height: 18,
      frameFn: quoin,
      mullionFn: iron,
      ironFn: iron,
      glowFn: windowGlow,
      barred: true,
    });
  }

  // 6. LEFT FACADE (-X, x = A = 44): Stepped stone piers & furnace-watch windows between twin blast furnaces
  const leftWall = semanticWallFrame(g, 'left', A, 'ashlar');
  for (const pz of [C + 4, 87, D - 4]) {
    steppedPier(leftWall, { center: pz, base: 0, spring: FLOOR2 - 2, half: 3, stone: quoin, trim: plinth });
    steppedPier(leftWall, { center: pz, base: FLOOR2 + 2, spring: PLATE - 3, half: 3, stone: quoin, trim: plinth });
  }
  for (const wy of [GRADE + 14, FLOOR2 + 12]) {
    cutWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: 87,
      y0: wy,
      halfU: 8,
      height: 18,
      frameFn: quoin,
      mullionFn: iron,
      ironFn: iron,
      glowFn: windowGlow,
      barred: true,
    });
  }

  // 7. RIGHT FACADE (+X, x = B = 186): Stepped piers, tall arched windows & Armory Inspection Porch Canopy
  const rightWall = semanticWallFrame(g, 'right', B, 'ashlar');
  for (const pz of [C + 4, 56, 88, 120, D - 4]) {
    steppedPier(rightWall, { center: pz, base: 0, spring: FLOOR2 - 2, half: 3, stone: quoin, trim: plinth });
    steppedPier(rightWall, { center: pz, base: FLOOR2 + 2, spring: PLATE - 3, half: 3, stone: quoin, trim: plinth });
  }
  // Covered Armory Inspection Porch Canopy projecting along East street wall (clearance 2.625m >= 2.4m)
  g.box(B + 1, FLOOR2 - 2, 58, B + 11, FLOOR2, 118, darkOak, 'timber');
  g.box(B + 1, FLOOR2 + 1, 58, B + 12, FLOOR2 + 2, 118, copper, 'brass');
  for (const cz of [62, 88, 114]) {
    strand(g, [[B + 1, FLOOR2 - 12, cz], [B + 10, FLOOR2 - 2, cz]], iron, 1.5, 'forged_metal');
    addLantern(g, B + 9, FLOOR2 - 9, cz, iron, lamp, copper);
  }
  for (const wz of [40, 72, 104, 136]) {
    cutWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: B,
      inwardSign: -1,
      centerU: wz,
      y0: GRADE + 12,
      halfU: 7,
      height: 20,
      frameFn: quoin,
      mullionFn: iron,
      glowFn: windowGlow,
      copperFn: copper,
      arched: true,
    });
    cutWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: B,
      inwardSign: -1,
      centerU: wz,
      y0: FLOOR2 + 10,
      halfU: 7,
      height: 20,
      frameFn: quoin,
      mullionFn: iron,
      glowFn: windowGlow,
      copperFn: copper,
      arched: true,
    });
  }

  // 8. Pitched Slate-Tile Roof with Front Bronze Gear/Anvil Emblem, Ridge Finials & 3 East Skylight Dormers
  semanticLockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D,
    plate: PLATE,
    rise: 34,
    hip: false,
    kick: 2,
    sag: 0,
    cover: roof,
    wall: wallZY,
    over: 6,
  }, 'tile', 'ashlar');

  // Bronze ridge crest beam & sculpted end finials
  const ridgeZ = Math.floor((C + D) / 2);
  g.box(A - 4, PLATE + 35, ridgeZ - 1, B + 4, PLATE + 38, ridgeZ + 1, copper, 'brass');
  for (const fx of [A - 3, B + 3]) {
    g.box(fx - 1, PLATE + 39, ridgeZ - 1, fx + 1, PLATE + 45, ridgeZ + 1, gold, 'brass');
  }

  // Front gable Bronze Gear & Copper Anvil emblem
  buildBronzeGearAndAnvilEmblem(g, pal);

  // 3 East Roof Skylight Dormers with glowing panes & copper ridge caps (3 glassPanes)
  for (const dz of [48, 88, 128]) {
    g.box(B - 14, PLATE + 5, dz - 8, B + 1, PLATE + 22, dz + 8, oak, 'timber');
    g.clearBox(B - 10, PLATE + 8, dz - 5, B + 2, PLATE + 19, dz + 5);
    g.box(B - 3, PLATE + 8, dz - 5, B - 2, PLATE + 19, dz + 5, windowGlow, 'emissive_lamp');
    g.box(B - 1, PLATE + 8, dz, B, PLATE + 19, dz + 1, iron, 'forged_metal');
    g.box(B - 1, PLATE + 13, dz - 5, B, PLATE + 14, dz + 5, iron, 'forged_metal');
    for (let dy = 0; dy <= 7; dy += 1) {
      g.box(B - 15, PLATE + 22 + dy, dz - 9 + dy, B + 3, PLATE + 23 + dy, dz + 9 - dy, dy === 7 ? copper : roof, dy === 7 ? 'brass' : 'tile');
    }
    glassSpecs.push({
      axis: 'x',
      cellX: B - 1.2,
      cellY: PLATE + 13.5,
      cellZ: dz + 0.5,
      wCells: 11,
      hCells: 12,
      tint: 0xa8c2cc,
    });
  }
}

// Kinetic submesh builders (100% canonical semantic materials, zero undeclared keys!)
function buildBellowsWheelGrid(pal) {
  const sg = new VoxelCraftGrid(6, 26, 26, { voxelSizeMeters: VS });
  const cy = 13;
  const cz = 13;
  for (let y = 1; y <= 24; y += 1) {
    for (let z = 1; z <= 24; z += 1) {
      const r = Math.hypot(y - cy, z - cz);
      if (r >= 9.0 && r <= 11.4) {
        sg.box(1, y, z, 4, y, z, pal.iron, 'forged_metal');
      } else if (r <= 3.2) {
        sg.box(0, y, z, 5, y, z, pal.copper, 'brass');
      } else if (r < 9.0) {
        const ang = Math.atan2(y - cy, z - cz);
        if (Math.abs(Math.sin(ang * 3)) < 0.22) {
          sg.box(2, y, z, 3, y, z, pal.copper, 'brass');
        }
      }
    }
  }
  return sg;
}

function buildFlueDamperGrid(pal) {
  const sg = new VoxelCraftGrid(12, 8, 12, { voxelSizeMeters: VS });
  sg.box(1, 2, 1, 10, 3, 10, pal.iron, 'forged_metal');
  sg.box(2, 4, 2, 9, 4, 9, pal.copper, 'brass');
  sg.box(0, 1, 5, 11, 2, 6, pal.gold, 'brass');
  return sg;
}

function buildArmoryDoorGrid(pal) {
  const sg = new VoxelCraftGrid(4, 34, 14, { voxelSizeMeters: VS });
  sg.box(1, 0, 0, 2, 33, 13, pal.darkOak, 'timber');
  for (const by of [3, 16, 29]) {
    sg.box(0, by, 0, 3, by + 1, 13, pal.copper, 'brass');
  }
  sg.box(0, 0, 0, 3, 33, 1, pal.iron, 'forged_metal');
  sg.box(0, 14, 10, 3, 18, 11, pal.gold, 'brass');
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, pivot, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, pivot);
  const subHandle = buildCraftAssetHandle(nodeName, subGrid, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = pivot;
  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += px;
      pos[i + 1] += py;
      pos[i + 2] += pz;
    }
  }
  const childGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: nodeName,
    position: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    buffers: subHandle.object3D.buffers,
    bounds: subHandle.bounds,
    children: subHandle.object3D.children ?? [],
    userData: { kineticNode: nodeName, pivot },
    updateMatrix() {},
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(childGroup);
  return subHandle;
}

function buildShellSpec(mapper, glassSpecs) {
  const roomCx = +((mapper.toX(A + 6) + mapper.toX(B - 6)) * 0.5).toFixed(4);
  const roomCz = +((mapper.toZ(C + 6) + mapper.toZ(D - 6)) * 0.5).toFixed(4);
  const roomHx = +((B - A - 12) * VS * 0.5).toFixed(4);
  const roomHz = +((D - C - 12) * VS * 0.5).toFixed(4);
  const doorCx = mapper.toX(MID + 0.5);

  const mkWindows = (yLo, yHi) =>
    Object.freeze(
      glassSpecs
        .filter((gs) => gs.cellY >= yLo && gs.cellY <= yHi)
        .slice(0, 8)
        .map((gs) => {
          const halfSpan = Math.max(0.35, +(gs.wCells * VS * 0.5).toFixed(4));
          if (gs.axis === 'x') {
            const sgn = gs.cellX < (A + B) * 0.5 ? -1 : 1;
            return Object.freeze({
              x: +(roomCx + sgn * Math.max(0.2, roomHx - 0.42)).toFixed(4),
              z: mapper.toZ(gs.cellZ),
              hx: 0.42,
              hz: Math.min(halfSpan, +(roomHz - 0.2).toFixed(4)),
            });
          }
          const sgn = gs.cellZ < (C + D) * 0.5 ? -1 : 1;
          return Object.freeze({
            x: mapper.toX(gs.cellX),
            z: +(roomCz + sgn * Math.max(0.2, roomHz - 0.42)).toFixed(4),
            hx: Math.min(halfSpan, +(roomHx - 0.2).toFixed(4)),
            hz: 0.42,
          });
        })
    );

  return Object.freeze({
    mode: 'procedural',
    culture: 'copperanvil',
    wealthTier: 3,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: STORY1_M,
        kind: 'mint_foundry',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({
            x: doorCx,
            z: +(roomCz + Math.max(0.2, roomHz - 0.8)).toFixed(4),
            hx: +(15 * VS).toFixed(4),
            hz: 0.8,
          }),
        ]),
        windows: mkWindows(GRADE, FLOOR2),
        stairs: Object.freeze([
          Object.freeze({
            x: mapper.toX(172),
            z: mapper.toZ(70),
            hx: +(6.5 * VS).toFixed(4),
            hz: +(24 * VS).toFixed(4),
            landing: 'south',
          }),
        ]),
        fixed: Object.freeze([]),
      }),
      Object.freeze({
        roomId: 2,
        floorId: 1,
        floorY: STORY1_M,
        ceiling: STORY2_M,
        kind: 'armory_gallery',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: mkWindows(FLOOR2, PLATE + 26),
        stairs: Object.freeze([
          Object.freeze({
            x: mapper.toX(172),
            z: mapper.toZ(70),
            hx: +(6.5 * VS).toFixed(4),
            hz: +(24 * VS).toFixed(4),
            landing: 'north',
          }),
        ]),
        fixed: Object.freeze([]),
      }),
    ]),
  });
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const pal = {
    wallXY: makeAshlarXY(0x736c64, 0x5c5750),
    wallZY: makeAshlarZY(0x736c64, 0x5c5750),
    plinth: paint('ashlar', 0x4c4843, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.05 }),
    quoin: paint('ashlar', 0x999084, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.045 }),
    brick: makeBrickWeathered(0x5d3b2f, 0x875442),
    sootBrick: makeBrickWeathered(0x3f3430, 0x594b45),
    oak: paint('timber', 0x63442e, { plane: 'xy', plankW: 5, variance: 0.05 }),
    darkOak: paint('timber', 0x422d1e, { plane: 'xy', plankW: 5, variance: 0.045 }),
    plank: paint('timber', 0x78563c, { plane: 'xz', plankW: 6, variance: 0.05 }),
    roof: paint('tile', 0x343c44, { courseH: 5, blockW: 10, variance: 0.055 }),
    iron: paint('metal', 0x41474f, { variance: 0.05 }),
    copper: paint('metal', 0xb8743c, { variance: 0.06 }),
    gold: paint('metal', 0xd8a346, { variance: 0.055 }),
    lamp: () => 0xffd27d,
    windowGlow: (x, y) => ((y % 6 === 0) ? 0xeaa64a : shadeColorHex(0xf7bd62, 0.96 + ((x + y) % 3) * 0.02)),
  };

  const glassSpecs = [];
  buildBlastFurnacesAndChimneys(g, pal);
  buildMainMintAndArmory(g, pal, glassSpecs);

  const mapper = makeGridMapper(g);
  const hw = +(mapper.sizeW * 0.5).toFixed(4);
  const hd = +(mapper.sizeD * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    plinthDepthM: +(-mapper.minYM).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: -hw, y: mapper.minYM, z: hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: hd }),
    ]),
  });

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) =>
      Object.freeze({
        position: Object.freeze([
          mapper.toX(gs.cellX),
          mapper.toY(gs.cellY),
          mapper.toZ(gs.cellZ),
        ]),
        size: Object.freeze([
          +(gs.wCells * VS).toFixed(4),
          +(gs.hCells * VS).toFixed(4),
        ]),
        axis: gs.axis,
        tint: gs.tint,
        opacity: 0.36,
      })
    )
  );

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([
        mapper.toX(MID - 26),
        mapper.toY(FLOOR2 + 21),
        mapper.toZ(D + 9.5),
      ]),
      size: Object.freeze([0.95, 2.5]),
      tint: 0x8f3422,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([
        mapper.toX(MID + 26),
        mapper.toY(FLOOR2 + 21),
        mapper.toZ(D + 9.5),
      ]),
      size: Object.freeze([0.95, 2.5]),
      tint: 0x8f3422,
      pin: 'top',
      amplitude: 0.11,
      phase: 1.9,
    }),
  ]);

  const shellSpec = buildShellSpec(mapper, glassSpecs);
  const extra = {
    facadePlan,
    interiorMeta: Object.freeze({ ...interiorMeta, shellSpec }),
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
    frontageSpec,
    moduleMeta,
    spec,
  };

  const handle = finish(id, g, ctx, extra);
  const yShift = -(GRADE * VS);
  for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
    const pos = handle.object3D.buffers[i].positions;
    for (let j = 1; j < pos.length; j += 3) {
      pos[j] += yShift;
    }
  }
  const shiftedBounds = {
    min: {
      x: handle.bounds.min.x,
      y: +(handle.bounds.min.y + yShift).toFixed(5),
      z: handle.bounds.min.z,
    },
    max: {
      x: handle.bounds.max.x,
      y: +(handle.bounds.max.y + yShift).toFixed(5),
      z: handle.bounds.max.z,
    },
  };
  handle.bounds = shiftedBounds;
  handle.object3D.bounds = shiftedBounds;

  // Attach articulated kinetic submeshes (pure semantic materials, zero undeclared keys)
  const wheelPivot = [mapper.toX(14), mapper.toY(45), mapper.toZ(87)];
  const damperPivot = [mapper.toX(28), mapper.toY(184), mapper.toZ(118)];
  const doorPivot = [mapper.toX(MID + 14), mapper.toY(GRADE + 17), mapper.toZ(D - 1)];

  const subHandles = [
    attachKineticChild(handle, 'blast_mint_bellows_wheel', buildBellowsWheelGrid(pal), wheelPivot, ctx),
    attachKineticChild(handle, 'blast_mint_flue_damper', buildFlueDamperGrid(pal), damperPivot, ctx),
    attachKineticChild(handle, 'blast_mint_armory_door', buildArmoryDoorGrid(pal), doorPivot, ctx),
  ];

  if (typeof handle.object3D.getObjectByName !== 'function') {
    handle.object3D.getObjectByName = function getObjectByName(targetName) {
      const walk = (node) => {
        if (!node) return null;
        if (node.name === targetName) return node;
        for (const ch of node.children ?? []) {
          const hit = walk(ch);
          if (hit) return hit;
        }
        return null;
      };
      return walk(this);
    };
  }
  handle.object3D.userData.frontageSpec = frontageSpec;

  const baseDispose = handle.dispose.bind(handle);
  handle.dispose = () => {
    for (const sh of subHandles) sh.dispose?.();
    baseDispose();
  };

  return handle;
}

const _S2W6_FLOORS = Object.freeze([0, 1]);
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [12.4876, 12.175, 10.675], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.4871, 0, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_plan_primary_f0_f1', kind: 'stair', at: [-2.1318, 0, 0], yaw: 0, sizeM: [0.93, 3.2, 3.27], options: ['stair_plan_primary_f0_f1_flight'] },
    { id: 'stair_plan_alt_f0_f1', kind: 'stair', at: [-2.4871, 0, 0], yaw: 0, sizeM: [0.93, 3.2, 3.27], options: ['stair_plan_alt_f0_f1_flight'] },
  ],
  variants: [
    { id: 'stair_plan_primary_f0_f1_flight', kind: 'stair', widthM: 0.85, points: [[0, 0, -1.15], [0, 3, 1.15]] },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_forge_hall', floorId: 0, kind: 'hall', x: -2.1318, z: 0, hx: 2.3095, hz: 3.7525, floorY: 0, ceiling: 2.85 },
        { roomId: 'f0_quench_bay', floorId: 0, kind: 'storage', x: 2.3495, z: 0, hx: 2.0918, hz: 3.7525, floorY: 0, ceiling: 2.85 },
        { roomId: 'f1_pattern_loft', floorId: 1, kind: 'storage', x: -2.1318, z: 0, hx: 2.3095, hz: 3.7525, floorY: 3, ceiling: 3.25 },
        { roomId: 'f1_smith_quarters', floorId: 1, kind: 'bedroom', x: 2.3495, z: 0, hx: 2.0918, hz: 3.7525, floorY: 3, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_forge_hall', to: 'f0_quench_bay', points: [[-0.9771, 0, 0], [1.3036, 0, 0]] },
        { id: 'door_plan_primary_f1', kind: 'doorway', from: 'f1_pattern_loft', to: 'f1_smith_quarters', points: [[-0.9771, 3, 0], [1.3036, 3, 0]] },
        { id: 'stair_plan_primary_f0_f1', kind: 'stair', from: 'f0_forge_hall', to: 'f1_pattern_loft' },
      ],
      targets: [
        { id: 'target_f0_forge_hall', kind: 'room', at: [-2.1318, 0, 0] },
        { id: 'target_f0_quench_bay', kind: 'room', at: [2.3495, 0, 0] },
        { id: 'target_f1_pattern_loft', kind: 'room', at: [-2.1318, 3, 0] },
        { id: 'target_f1_smith_quarters', kind: 'room', at: [2.3495, 3, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_forge_hall' }],
    },
    { id: 'stair_plan_alt_f0_f1_flight', kind: 'stair', widthM: 0.85, points: [[0, 0, -1.15], [0, 3, 1.15]] },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_forge_hall', floorId: 0, kind: 'hall', x: -2.4871, z: 0, hx: 1.9542, hz: 3.7525, floorY: 0, ceiling: 2.85 },
        { roomId: 'f0_quench_bay', floorId: 0, kind: 'storage', x: 1.9942, z: 0, hx: 2.4472, hz: 3.7525, floorY: 0, ceiling: 2.85 },
        { roomId: 'f1_pattern_loft', floorId: 1, kind: 'storage', x: -2.4871, z: 0, hx: 1.9542, hz: 3.7525, floorY: 3, ceiling: 3.25 },
        { roomId: 'f1_smith_quarters', floorId: 1, kind: 'bedroom', x: 1.9942, z: 0, hx: 2.4472, hz: 3.7525, floorY: 3, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_forge_hall', to: 'f0_quench_bay', points: [[-1.51, 0, 0], [0.7706, 0, 0]] },
        { id: 'door_plan_alt_f1', kind: 'doorway', from: 'f1_pattern_loft', to: 'f1_smith_quarters', points: [[-1.51, 3, 0], [0.7706, 3, 0]] },
        { id: 'stair_plan_alt_f0_f1', kind: 'stair', from: 'f0_forge_hall', to: 'f1_pattern_loft' },
      ],
      targets: [
        { id: 'target_f0_forge_hall', kind: 'room', at: [-2.4871, 0, 0] },
        { id: 'target_f0_quench_bay', kind: 'room', at: [1.9942, 0, 0] },
        { id: 'target_f1_pattern_loft', kind: 'room', at: [-2.4871, 3, 0] },
        { id: 'target_f1_smith_quarters', kind: 'room', at: [1.9942, 3, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_forge_hall' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const id = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _s2w6BaseBuild(id, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    if (handle.object3D?.userData) {
      handle.object3D.userData.frontageSpec = frontageSpec;
    }
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : [0, 1.5, 0];
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (gp.axis === 'x' ? Math.PI / 2 : 0);
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : [0, yaw, 0];
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : [0.5, 0.7];
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : 0x8ea4a8;
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : [0, 2.0, 0];
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (cp.axis === 'x' ? Math.PI / 2 : 0);
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : [0, yaw, 0];
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : [0.45, 1.1];
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : 0x8b3a2e;
        const out = { position: pos, rotation: rot, size: sz, tint };
        const pin = cp.pin ?? cp.pinnedEdge;
        if (pin === 'top' || pin === 'left') out.pin = pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
  }
  return handle;
}
export const buildVisual = build;
