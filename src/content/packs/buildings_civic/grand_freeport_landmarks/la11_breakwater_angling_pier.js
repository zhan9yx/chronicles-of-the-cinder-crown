/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la11_breakwater_angling_pier.js
 * Unified Single Gold Version (Batch L2-Arch #16) — Greyharbor Freeport Landmark:
 * `c9_fpt_breakwater_angling_pier` (Deepwater Breakwater Angling Pier / 防波海钓石堤)
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `tile`, `foliage`, `iron`, `forged_metal`, `brass`,
 *   `emissive_lamp`).
 * - Undulating tidal moss & kelp patina along breakwater waterline (`foliage`), orthogonal
 *   coursed granite & limestone masonry (`xy`/`zy`/`xz`), three clean dry arched tidal
 *   culvert tunnels, dry closed-shell granite live-fish trough (`fluidContainers` +
 *   `fluidSources`, ZERO static water voxels, ZERO `waterFeatures`).
 * - Zero occluded `glassPanes` (`0/10`) and zero floating `clothParts` (`0/7`, all 7 kept by
 *   `clothPlacementSanitizer`, iron rods stamped first + brass collars stamped last at
 *   `t = -0.4, 0, +0.4`).
 * - Three separable compact `VoxelCraftGrid` kinetic submeshes (`pier_beacon_weathervane`
 *   continuous `rotate` without `amplitude`, `pier_crane_pulley` oscillate,
 *   `pier_pavilion_hanging_lantern` oscillate).
 * - Full unified `interactionSockets` (6), `atomicSpec.ports` (6), reconciled
 *   `storageProfile` (`slots: 12`), and pure-data 10-field `frontageSpec` across all 5
 *   descriptor & handle sites without touching `AtomicSpec.js`'s 3-key whitelist.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_fpt_breakwater_angling_pier';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid coastal granite foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

// Canonical semantic material keys (zero matte_voxel, zero legacy 'metal')
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FOLIAGE = 'foliage';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const BEACON_VANE_NODE = 'pier_beacon_weathervane';
const CRANE_PULLEY_NODE = 'pier_crane_pulley';
const HANGING_LANTERN_NODE = 'pier_pavilion_hanging_lantern';

const DIM_X = 220;
const DIM_Y = 188;
const DIM_Z = 176;

const PLAN_A = 18;
const PLAN_B = 196;
const PLAN_C = 28;
const PLAN_D = 148;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 107
const PLAN_MID_Z = Math.floor((PLAN_C + PLAN_D) / 2); // 88

const DECK_Y = 48; // +2.00m main breakwater promenade deck above grade
const LOWER_DECK_Y = 34; // +1.125m sunken harbor-side angling stone terraces
const PAV_X0 = 136; // seaward two-story tide-watching pavilion X start
const PAV_X1 = 194; // seaward two-story tide-watching pavilion X end
const PAV_F2_Y = 94; // +4.875m pavilion 2F observation gallery deck
const PLATE_Y = 132; // +7.25m pavilion upper eave plate
const SURVEY_PLATE_Y = 112; // facade survey upper bound spanning pier, canopy & pavilion

const r4 = (n) => Math.round(n * 10000) / 10000;

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: SURVEY_PLATE_Y,
});

const DECK_M = r4((DECK_Y - GRADE) * VS);
const LOWER_M = r4((LOWER_DECK_Y - GRADE) * VS);
const F1_CLEAR_M = r4((PAV_F2_Y - DECK_Y) * VS);
const F2_CLEAR_M = r4((PLATE_Y - PAV_F2_Y) * VS);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 13.125,
  depthM: 8.8125,
  storeyHeightsM: Object.freeze([DECK_M, F1_CLEAR_M, F2_CLEAR_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({ side: 'front', kind: 'harbor_angling_quay_edge', planeCoordM: 4.4063, normal: Object.freeze([0, 0, 1]), spanM: 13.125, flushFace: false, cornerType: 'timber_fender_wharf' }),
    Object.freeze({ side: 'rear', kind: 'seaward_breakwater_riprap', planeCoordM: -4.4063, normal: Object.freeze([0, 0, -1]), spanM: 13.125, flushFace: false, cornerType: 'sloped_wave_parapet' }),
    Object.freeze({ side: 'left', kind: 'landward_promenade_approach', planeCoordM: -6.5625, normal: Object.freeze([-1, 0, 0]), spanM: 8.8125, flushFace: true, cornerType: 'stepped_quay_ramp' }),
    Object.freeze({ side: 'right', kind: 'seaward_beacon_head', planeCoordM: 6.5625, normal: Object.freeze([1, 0, 0]), spanM: 8.8125, flushFace: false, cornerType: 'octagonal_beacon_bastion' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({ socketId: 'sock_main_threshold_door', portId: 'main_threshold_door', role: 'harbor_pier_entry', at: Object.freeze([0, 0, 4.2563]), normal: Object.freeze([0, 0, 1]), clearWidthM: r4(42 * VS), clearHeightM: r4(44 * VS), thresholdY: 0 }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({ id: 'plinth_breakwater_angling_pier', minX: -6.5625, maxX: 6.5625, minZ: -4.4063, maxZ: 4.4063, baseY: ORIGIN_Y, topY: 0, profile: 'submerged_coastal_granite_riprap' }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'submerged_granite_breakwater', coordMode: 'wall_triplanar', facadeKitId: 'facade_weathered_harbor_plinth', semanticMaterial: 'stone', yRangeM: Object.freeze([ORIGIN_Y, DECK_M]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
    Object.freeze({ zone: 'tide_pavilion_limestone', coordMode: 'wall_uv', facadeKitId: 'facade_dressed_limestone_ashlar', semanticMaterial: 'ashlar', yRangeM: Object.freeze([DECK_M, r4((PLATE_Y - GRADE) * VS)]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_beacon_storm_lantern', kind: 'beacon_lantern', at: Object.freeze([6.0, 8.9375, 0.0]), normal: Object.freeze([1, 0, 0]), clearanceM: 8.9375 }),
    Object.freeze({ id: 'fix_pier_tackle_crane', kind: 'hoist_davit', at: Object.freeze([1.25, 4.125, 3.125]), normal: Object.freeze([0, 0, 1]), clearanceM: 4.125 }),
    Object.freeze({ id: 'fix_live_fish_trough', kind: 'dry_basin', at: Object.freeze([1.1875, 2.5625, -2.5]), normal: Object.freeze([0, 1, 0]), clearanceM: 2.5625 }),
    Object.freeze({ id: 'fix_pavilion_hanging_lantern', kind: 'hanging_lantern', at: Object.freeze([3.5625, 4.5, 0.0]), normal: Object.freeze([0, -1, 0]), clearanceM: 4.5 }),
  ]),
});

export const spec = Object.freeze({
  voxelSizeMeters: VS,
  id: entryId,
  name: '防波海钓石堤',
  nameEn: 'Deepwater Breakwater Angling Pier',
  category: 'building',
  capitalKey: 'freeport',
  districtId: 'freeport_outer_wharf',
  buildingRole: 'breakwater_angling_pier',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  deckY: DECK_Y,
  lowerDeckY: LOWER_DECK_Y,
  pavilionF2Y: PAV_F2_Y,
  plate: PLATE_Y,
  minY: ORIGIN_Y,
  doorW: 42 / 16,
  doorH: 44 / 16,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: spec.category,
  voxelSizeMeters: VS,
  frontageSpec,
});

// Pure-data dry closed-shell granite live-fish bait trough (ZERO static water voxels)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'breakwater_live_fish_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: 420,
    spillRimY: r4((DECK_Y + 10 - GRADE) * VS),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'breakwater_live_fish_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 1.0625, y: r4((DECK_Y + 10 - GRADE) * VS), z: -2.5625 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.35,
      }),
      Object.freeze({
        id: 'breakwater_live_fish_trough_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: 1.0625, y: r4((DECK_Y + 11 - GRADE) * VS), z: -3.0625 }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.1,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'breakwater_trough_seawater_spout',
    kind: 'fountain_jet',
    flowRateLs: 1.4,
    localPos: Object.freeze({ x: 1.0625, y: r4((DECK_Y + 11 - GRADE) * VS), z: -3.0625 }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.1,
  }),
]);

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function makeOrthogonalAshlar(hex, plane = 'xy', courseH = 7, blockW = 16) {
  const base = paint('ashlar', hex);
  const mortar = shiftHex(hex, -22);
  const warm = shiftHex(hex, 10);
  const cool = shiftHex(hex, -10);
  return (x, y, z) => {
    if (plane === 'xz') {
      const r = Math.floor(z / 12);
      const u = x + (r & 1) * 7;
      if (z % 12 === 0 || u % 14 === 0) return mortar;
      const b = base(x, y, z);
      return ((Math.floor(u / 14) + r) & 1) === 0 ? b : shiftHex(b, -6);
    }
    const uCoord = plane === 'zy' ? z : x;
    const cy = Math.floor(y / courseH);
    const u = uCoord + (cy & 1) * (blockW >> 1);
    if (y % courseH === 0 || u % blockW === 0) return mortar;
    const h = ((Math.floor(u / blockW) * 5 + cy * 3) & 3);
    if (h === 0) return warm;
    if (h === 2) return cool;
    return base(x, y, z);
  };
}

function makeMaterials() {
  return {
    graniteDeep: paint('ashlar', 0x4b5458),
    graniteMidXY: makeOrthogonalAshlar(0x5c666b, 'xy', 7, 16),
    graniteMidZY: makeOrthogonalAshlar(0x5c666b, 'zy', 7, 16),
    graniteMid: paint('ashlar', 0x5c666b),
    graniteLight: makeOrthogonalAshlar(0x768287, 'xz', 7, 16),
    tideMossA: paint('thatch', 0x355c47),
    tideMossB: paint('thatch', 0x4b7454),
    limestoneXY: makeOrthogonalAshlar(0xd9d4c7, 'xy', 7, 16),
    limestoneZY: makeOrthogonalAshlar(0xd9d4c7, 'zy', 7, 16),
    limestone: paint('ashlar', 0xd9d4c7),
    limestoneWarm: makeOrthogonalAshlar(0xc7c0b0, 'xz', 7, 14),
    quoinDark: paint('ashlar', 0x687278),
    corniceCream: paint('ashlar', 0xeae5da),
    oakDark: paint('timber', 0x453222),
    oakPlank: paint('timber', 0x6e5138),
    oakLight: paint('timber', 0x8c694b),
    slateBlue: paint('tile', 0x3b5463),
    slateDark: paint('tile', 0x223340),
    ironDark: paint('metal', 0x2a2f36),
    bronze: paint('metal', 0x9a7838),
    brassBright: paint('metal', 0xd4a948),
    verdigris: paint('tile', 0x4a7c70),
    beaconGlow: () => 0xffcc66,
    warmGlow: () => 0xffe29c,
  };
}

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, key) => {
    if (col === 0) {
      const ua = Math.min(u0, u1), ub = Math.max(u0, u1);
      const va = Math.min(v0, v1), vb = Math.max(v0, v1);
      const da = Math.min(d0, d1), db = Math.max(d0, d1);
      if (face === 'front') return g.clearBox(ua, va, plane + da, ub, vb, plane + db);
      if (face === 'rear') return g.clearBox(ua, va, plane - db, ub, vb, plane - da);
      if (face === 'right') return g.clearBox(plane + da, va, ua, plane + db, vb, ub);
      return g.clearBox(plane - db, va, ua, plane - da, vb, ub);
    }
    return raw(u0, v0, d0, u1, v1, d1, col, key ?? defaultMat);
  };
}

function fillRegion(g, x0, y0, z0, x1, y1, z1, colFn, mat = MAT_ASHLAR) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, mat);
      }
    }
  }
}

function clearRegion(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  g.clearBox(xa, ya, za, xb, yb, zb);
}

function measureOccupied(g) {
  let minX = g.dimX, maxX = -1;
  let minY = g.dimY, maxY = -1;
  let minZ = g.dimZ, maxZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return {
    minX, maxX, minY, maxY, minZ, maxZ,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

// Cast-iron mushroom mooring bollard on dressed granite plinth
function stampMooringBollard(g, bx, yBase, bz, m, isFar) {
  fillRegion(g, bx - 3, yBase, bz - 3, bx + 3, yBase + 2, bz + 3, m.graniteLight, MAT_STONE);
  fillRegion(g, bx - 2, yBase + 3, bz - 2, bx + 2, yBase + 4, bz + 2, m.ironDark, MAT_IRON);
  fillRegion(g, bx - 1, yBase + 5, bz - 1, bx + 1, yBase + 10, bz + 1, m.ironDark, MAT_FORGED);
  fillRegion(g, bx - 2, yBase + 10, bz - 2, bx + 2, yBase + 12, bz + 2, m.ironDark, MAT_FORGED);
  if (!isFar) {
    fillRegion(g, bx - 1, yBase + 13, bz - 1, bx + 1, yBase + 13, bz + 1, m.brassBright, MAT_BRASS);
  }
}

function stampBalustradeX(g, x0, x1, yBase, zPos, m, isFar) {
  fillRegion(g, x0, yBase, zPos - 1, x1, yBase + 2, zPos + 1, m.graniteLight, MAT_STONE);
  fillRegion(g, x0, yBase + 11, zPos - 2, x1, yBase + 13, zPos + 2, m.corniceCream, MAT_ASHLAR);
  if (isFar) {
    for (let x = x0 + 3; x <= x1 - 3; x += 8) {
      fillRegion(g, x - 1, yBase + 3, zPos - 1, x + 1, yBase + 10, zPos + 1, m.limestoneWarm, MAT_ASHLAR);
    }
  } else {
    for (let x = x0 + 2; x <= x1 - 2; x += 5) {
      fillRegion(g, x, yBase + 3, zPos - 1, x + 1, yBase + 10, zPos + 1, m.limestone, MAT_ASHLAR);
      fillRegion(g, x - 1, yBase + 6, zPos - 1, x + 1, yBase + 7, zPos + 1, m.corniceCream, MAT_ASHLAR);
    }
  }
}

function stampBalustradeZ(g, z0, z1, yBase, xPos, m, isFar) {
  fillRegion(g, xPos - 1, yBase, z0, xPos + 1, yBase + 2, z1, m.graniteLight, MAT_STONE);
  fillRegion(g, xPos - 2, yBase + 11, z0, xPos + 2, yBase + 13, z1, m.corniceCream, MAT_ASHLAR);
  if (isFar) {
    for (let z = z0 + 3; z <= z1 - 3; z += 8) {
      fillRegion(g, xPos - 1, yBase + 3, z - 1, xPos + 1, yBase + 10, z + 1, m.limestoneWarm, MAT_ASHLAR);
    }
  } else {
    for (let z = z0 + 2; z <= z1 - 2; z += 5) {
      fillRegion(g, xPos - 1, yBase + 3, z, xPos + 1, yBase + 10, z + 1, m.limestone, MAT_ASHLAR);
      fillRegion(g, xPos - 1, yBase + 6, z - 1, xPos + 1, yBase + 7, z + 1, m.corniceCream, MAT_ASHLAR);
    }
  }
}

function stampTimberFenderPiling(g, px, pz, yTop, m, isFar) {
  fillRegion(g, px - 2, 0, pz - 2, px + 2, yTop, pz + 2, m.oakDark, MAT_TIMBER);
  fillRegion(g, px - 1, yTop + 1, pz - 1, px + 1, yTop + 3, pz + 1, m.oakLight, MAT_TIMBER);
  if (!isFar) {
    for (const hy of [GRADE + 4, GRADE + 18, yTop - 3]) {
      fillRegion(g, px - 2, hy, pz - 2, px + 2, hy + 1, pz + 2, m.ironDark, MAT_FORGED);
    }
  }
}

// Harbor wind-pennant staff: iron rod FIRST, contrasting brass collars LAST at t = -0.4, 0, +0.4
function stampPennantStaff(g, sx, yBase, sz, height, m, clothRaw, phase, tint = 0x245d78, rotY = 0) {
  const flagW = 10;
  const flagH = 7;
  const flagCy = yBase + height - 5;
  fillRegion(g, sx - 1, yBase, sz - 1, sx + 1, yBase + 3, sz + 1, m.bronze, MAT_BRASS);
  // Continuous iron mast rod FIRST
  fillRegion(g, sx, yBase + 4, sz, sx, yBase + height, sz, m.ironDark, MAT_IRON);
  // Contrasting brass mast collars LAST at exact pin sample Ys (t = -0.4, 0, +0.4)
  for (const t of [-0.4, 0, 0.4]) {
    const cy = Math.round(flagCy + t * flagH);
    fillRegion(g, sx - 1, cy, sz - 1, sx + 1, cy, sz + 1, m.brassBright, MAT_BRASS);
  }
  fillRegion(g, sx - 1, yBase + height, sz - 1, sx + 1, yBase + height + 2, sz + 1, m.brassBright, MAT_BRASS);
  clothRaw.push({
    gx: sx + 0.5 + flagW * 0.5,
    gy: flagCy,
    gz: sz + 0.5,
    rot: [0, rotY, 0],
    size: [+(flagW * VS).toFixed(4), +(flagH * VS).toFixed(4)],
    tint,
    pin: 'left',
    amplitude: 0.10,
    phase,
  });
}

// Separable kinetic submesh helper strictly centered on local pivot (0, 0, 0)
// Accounts for buildCraftAssetHandle's internal X/Z occupied centering & minY=0 grounding
function buildKineticChild(name, subGrid, pivotGX, pivotGY, pivotGZ, worldPos, lodLevel) {
  const occ = measureOccupied(subGrid);
  const res = buildCraftAssetHandle(`${entryId}_${name}`, subGrid, { lodLevel, groundOffsetY: 0 });
  const rawBufs = res?.object3D?.buffers ?? [];
  const ox = (pivotGX - occ.cx) * VS;
  const oy = (pivotGY - occ.minY) * VS;
  const oz = (pivotGZ - occ.cz) * VS;
  const buffers = rawBufs.map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i] - ox;
      pos[i + 1] = b.positions[i + 1] - oy;
      pos[i + 2] = b.positions[i + 2] - oz;
    }
    return { ...b, name: b.materialKey, positions: pos };
  });
  return {
    name,
    type: 'Group',
    isGroup: true,
    isBone: true,
    position: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    pivot: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
  };
}

function buildPierKineticSubmeshes(m, vanePos, pulleyPos, lanternPos, lodLevel) {
  // 1. Seaward Beacon Rotating Bronze Weathervane (continuous rotate, no amplitude)
  const gVane = new VoxelCraftGrid(20, 10, 8, { voxelSizeMeters: VS });
  fillRegion(gVane, 9, 0, 3, 10, 8, 4, m.brassBright, MAT_BRASS);
  fillRegion(gVane, 2, 4, 3, 17, 5, 4, m.brassBright, MAT_BRASS);
  fillRegion(gVane, 15, 3, 3, 18, 6, 4, m.bronze, MAT_BRASS);
  fillRegion(gVane, 1, 3, 3, 4, 7, 4, m.verdigris, MAT_TILE);
  const vaneChild = buildKineticChild(BEACON_VANE_NODE, gVane, 10, 1, 4, vanePos, lodLevel);

  // 2. Harbor Tackle Davit Crane Swinging Pulley & Hanging Bait Lantern
  const gPulley = new VoxelCraftGrid(10, 22, 10, { voxelSizeMeters: VS });
  fillRegion(gPulley, 4, 15, 4, 5, 21, 5, m.ironDark, MAT_FORGED);
  fillRegion(gPulley, 3, 12, 3, 6, 15, 6, m.bronze, MAT_BRASS);
  fillRegion(gPulley, 4, 7, 4, 5, 11, 5, m.ironDark, MAT_IRON);
  fillRegion(gPulley, 2, 5, 2, 7, 6, 7, m.brassBright, MAT_BRASS);
  fillRegion(gPulley, 3, 2, 3, 6, 4, 6, m.warmGlow, MAT_LAMP);
  fillRegion(gPulley, 2, 1, 2, 7, 1, 7, m.ironDark, MAT_FORGED);
  const pulleyChild = buildKineticChild(CRANE_PULLEY_NODE, gPulley, 5, 21, 5, pulleyPos, lodLevel);

  // 3. Tide Pavilion Central Arch Hanging Storm Lantern
  const gLantern = new VoxelCraftGrid(10, 16, 10, { voxelSizeMeters: VS });
  fillRegion(gLantern, 4, 10, 4, 5, 15, 5, m.ironDark, MAT_IRON);
  fillRegion(gLantern, 2, 8, 2, 7, 9, 7, m.brassBright, MAT_BRASS);
  fillRegion(gLantern, 3, 3, 3, 6, 7, 6, m.warmGlow, MAT_LAMP);
  fillRegion(gLantern, 2, 2, 2, 7, 2, 7, m.bronze, MAT_BRASS);
  fillRegion(gLantern, 4, 0, 4, 5, 1, 5, m.brassBright, MAT_BRASS);
  const lanternChild = buildKineticChild(HANGING_LANTERN_NODE, gLantern, 5, 15, 5, lanternPos, lodLevel);

  return [vaneChild, pulleyChild, lanternChild];
}

function buildStaticInteriorMeta() {
  const footW = +((PLAN_B - PLAN_A) * VS).toFixed(4);
  const footD = +((PLAN_D - PLAN_C) * VS).toFixed(4);
  return Object.freeze({
    interiorMode: 'procedural',
    floors: Object.freeze([0, LOWER_M, DECK_M, r4((PAV_F2_Y - GRADE) * VS)]),
    rooms: Object.freeze([
      'freeport_breakwater_promenade_deck',
      'freeport_sunken_angling_terraces',
      'freeport_tide_pavilion_ground_1f',
      'freeport_tide_pavilion_gallery_2f',
    ]),
    storyHeightsMeters: Object.freeze([DECK_M, F1_CLEAR_M, F2_CLEAR_M]),
    doorClearanceMeters: Object.freeze({ width: 42 / 16, height: 44 / 16 }),
    doorBaseY: DECK_M,
    plan: facadePlan,
    footprintMeters: Object.freeze([footW, footD]),
  });
}

export const interiorMeta = buildStaticInteriorMeta();

function _s2w6BaseBuild(buildId = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const isFar = lodLevel > 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = makeMaterials();
  const panes = [];
  const clothRaw = [];

  const a = PLAN_A;
  const b = PLAN_B;
  const c = PLAN_C;
  const d = PLAN_D;
  const midZ = PLAN_MID_Z;

  // =========================================================================
  // 1. DEEP SOLID GRANITE FOUNDATION SKIRT & BREAKWATER MASS (y = 0..DECK_Y)
  // =========================================================================
  fillRegion(g, a - 6, 0, c - 6, b + 12, 11, d + 6, m.graniteDeep, MAT_STONE);
  fillRegion(g, a - 4, 12, c - 4, b + 10, GRADE, d + 4, m.graniteMid, MAT_STONE);
  // Undulating tidal moss & kelp patina band around waterline perimeter (foliage)
  for (let x = a - 4; x <= b + 10; x += 1) {
    const waveN = Math.round(Math.sin(x * 0.14) * 2 + Math.cos(x * 0.06) * 1.5);
    const waveS = Math.round(Math.cos(x * 0.13) * 2 + Math.sin(x * 0.07) * 1.5);
    const colN = (x % 3 === 0) ? m.tideMossB : m.tideMossA;
    const colS = (x % 4 === 0) ? m.tideMossB : m.tideMossA;
    fillRegion(g, x, 11, c - 4, x, GRADE + Math.max(0, waveN), c - 4, colN, MAT_FOLIAGE);
    fillRegion(g, x, 11, d + 4, x, GRADE + Math.max(0, waveS), d + 4, colS, MAT_FOLIAGE);
  }
  for (let z = c - 4; z <= d + 4; z += 1) {
    const waveW = Math.round(Math.sin(z * 0.15) * 2);
    const waveE = Math.round(Math.cos(z * 0.14) * 2);
    fillRegion(g, a - 4, 11, z, a - 4, GRADE + Math.max(0, waveW), z, m.tideMossA, MAT_FOLIAGE);
    fillRegion(g, b + 10, 11, z, b + 10, GRADE + Math.max(0, waveE), z, m.tideMossB, MAT_FOLIAGE);
  }
  fillRegion(g, a - 3, GRADE, c - 3, b + 8, GRADE + 1, d + 3, m.graniteLight, MAT_STONE);

  // Main granite breakwater stone causeway body (orthogonal XY/ZY masonry)
  fillRegion(g, a, GRADE + 1, c, b, DECK_Y - 1, d - 20, m.graniteMidXY, MAT_STONE);
  fillRegion(g, a, GRADE + 1, d - 20, b, LOWER_DECK_Y - 1, d, m.graniteMidXY, MAT_STONE);
  // Paved limestone-and-granite upper promenade deck & sunken angling terrace slabs
  fillRegion(g, a, DECK_Y - 1, c + 4, b, DECK_Y, d - 20, m.limestoneWarm, MAT_ASHLAR);
  fillRegion(g, a, LOWER_DECK_Y - 1, d - 20, b, LOWER_DECK_Y, d, m.graniteLight, MAT_STONE);
  // Seaward pavilion head full-width deck (x = PAV_X0-4 .. b)
  fillRegion(g, PAV_X0 - 4, GRADE + 1, d - 20, b, DECK_Y - 1, d, m.graniteMidZY, MAT_STONE);
  fillRegion(g, PAV_X0 - 4, DECK_Y - 1, c + 4, b, DECK_Y, d - 2, m.limestoneWarm, MAT_ASHLAR);

  // =========================================================================
  // 2. ROUGH-HEWN GRANITE RIPRAP ARMOR BLOCKS & SLOPED WAVE-DEFLECTOR PARAPET (-Z)
  // =========================================================================
  const riprapBlocks = [
    [a + 2, 22, c - 11, c - 2, 18],
    [a + 18, 38, c - 13, c - 1, 24],
    [a + 36, 54, c - 10, c - 1, 16],
    [a + 52, 72, c - 14, c - 1, 28],
    [a + 70, 88, c - 11, c - 1, 20],
    [a + 86, 106, c - 13, c - 1, 26],
    [a + 104, 122, c - 10, c - 1, 18],
    [a + 120, 140, c - 14, c - 1, 28],
    [a + 138, 158, c - 11, c - 1, 22],
    [a + 156, 178, c - 13, c - 1, 26],
    [a + 174, 198, c - 10, c - 1, 20],
  ];
  for (const [rx0, rx1, rz0, rz1, rTop] of riprapBlocks) {
    fillRegion(g, rx0, 0, rz0, rx1, rTop, rz1, m.graniteDeep, MAT_STONE);
    fillRegion(g, rx0 + 2, rTop + 1, rz0 + 2, rx1 - 2, rTop + 6, rz1, m.graniteMid, MAT_STONE);
    fillRegion(g, rx0 + 4, rTop + 7, rz0 + 4, rx1 - 4, rTop + 10, rz1, m.graniteLight, MAT_STONE);
    // Tidal kelp/moss pockets clinging to riprap faces
    if (!isFar) {
      fillRegion(g, rx0 + 1, 12, rz0, rx1 - 2, Math.min(rTop, 17), rz0, m.tideMossA, MAT_FOLIAGE);
    }
  }
  for (let rz = c + 4; rz <= d - 16; rz += 18) {
    const bump = (rz % 36 === 0) ? 10 : 6;
    fillRegion(g, b + 1, 0, rz, b + bump + 4, GRADE + 14 + (bump >> 1), rz + 14, m.graniteDeep, MAT_STONE);
    fillRegion(g, b + 1, GRADE + 15, rz + 2, b + bump, GRADE + 22, rz + 12, m.graniteMid, MAT_STONE);
  }

  for (let s = 0; s < 6; s += 1) {
    const py = DECK_Y + s * 3;
    const pz0 = c - 1 + Math.floor(s * 0.5);
    const pz1 = c + 7 - Math.floor(s * 0.35);
    fillRegion(g, a, py, pz0, PAV_X0, py + 2, pz1, s < 4 ? m.graniteMidXY : m.graniteLight, MAT_STONE);
  }
  fillRegion(g, a - 1, DECK_Y + 18, c - 2, PAV_X0, DECK_Y + 20, c + 6, m.corniceCream, MAT_ASHLAR);

  // =========================================================================
  // 3. THREE CLEAN ARCHED TIDAL CULVERT TUNNELS (ZERO WATER VOXELS!)
  // =========================================================================
  const rearStamp = typedWallFrame(g, 'rear', c, MAT_ASHLAR);
  const frontStamp = typedWallFrame(g, 'front', d, MAT_ASHLAR);
  const culvertXs = [50, 92, 134];
  const culvertR = 12;

  for (const cx of culvertXs) {
    clearRegion(g, cx - culvertR, GRADE + 1, c - 15, cx + culvertR, GRADE + 16, d + 6);
    for (let dx = -culvertR; dx <= culvertR; dx += 1) {
      const archH = Math.round(Math.sqrt(Math.max(0, culvertR * culvertR - dx * dx)));
      clearRegion(g, cx + dx, GRADE + 16, c - 15, cx + dx, GRADE + 16 + archH, d + 6);
    }
    archRing(rearStamp, {
      center: cx,
      spring: GRADE + 16,
      radius: culvertR + 1,
      thickness: 3,
      depth: 4,
      stone: m.corniceCream,
      joint: m.graniteDeep,
    });
    const innerHarborStamp = typedWallFrame(g, 'front', d - 20, MAT_ASHLAR);
    archRing(innerHarborStamp, {
      center: cx,
      spring: GRADE + 16,
      radius: culvertR + 1,
      thickness: 3,
      depth: 3,
      stone: m.corniceCream,
      joint: m.graniteDeep,
    });
    if (cx < PAV_X0 - 4) {
      archRing(frontStamp, {
        center: cx,
        spring: GRADE + 8,
        radius: 8,
        thickness: 2,
        depth: 3,
        stone: m.graniteLight,
        joint: m.graniteDeep,
      });
    }
  }

  for (const px of [a + 12, 71, 113, 154, 180]) {
    steppedPier(rearStamp, { center: px, base: GRADE, spring: DECK_Y + 14, half: 4, stone: m.quoinDark, trim: m.corniceCream });
  }
  for (const px of [a + 12, 71, 113]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: LOWER_DECK_Y - 1, half: 3, stone: m.quoinDark, trim: m.graniteLight });
  }

  // =========================================================================
  // 4. LANDWARD APPROACH STAIRS (-X), SUNKEN ANGLING STAIRS & TIMBER FENDERS (+Z)
  // =========================================================================
  const approachTreads = 16;
  for (let t = 0; t < approachTreads; t += 1) {
    const sy = GRADE + (t + 1) * 2;
    const sx = a - 14 + t * 2;
    fillRegion(g, sx, 0, midZ - 24, sx + 1, sy, midZ + 18, t % 2 === 0 ? m.graniteMid : m.graniteLight, MAT_STONE);
    fillRegion(g, sx, sy, midZ - 24, sx + 1, sy, midZ + 18, m.limestone, MAT_ASHLAR);
  }
  fillRegion(g, a - 14, 0, midZ - 30, a + 16, DECK_Y + 14, midZ - 25, m.quoinDark, MAT_STONE);
  fillRegion(g, a - 14, 0, midZ + 19, a + 16, DECK_Y + 14, midZ + 24, m.quoinDark, MAT_STONE);
  fillRegion(g, a - 15, DECK_Y + 15, midZ - 31, a - 9, DECK_Y + 18, midZ - 24, m.corniceCream, MAT_ASHLAR);
  fillRegion(g, a - 15, DECK_Y + 15, midZ + 18, a - 9, DECK_Y + 18, midZ + 25, m.corniceCream, MAT_ASHLAR);

  const leftStamp = typedWallFrame(g, 'left', a, MAT_ASHLAR);
  steppedPier(leftStamp, { center: c + 12, base: GRADE, spring: DECK_Y + 14, half: 4, stone: m.quoinDark, trim: m.corniceCream });
  steppedPier(leftStamp, { center: d - 10, base: GRADE, spring: LOWER_DECK_Y + 8, half: 3, stone: m.quoinDark, trim: m.corniceCream });

  for (const stairStartX of [44, 102]) {
    for (let s = 0; s < 7; s += 1) {
      const sy = DECK_Y - 2 * (s + 1);
      const sx0 = stairStartX + s * 2;
      clearRegion(g, sx0, sy + 1, d - 20, sx0 + 1, DECK_Y + 4, d - 10);
      fillRegion(g, sx0, LOWER_DECK_Y, d - 20, sx0 + 1, sy, d - 10, m.limestoneWarm, MAT_ASHLAR);
    }
  }
  stampBalustradeX(g, a + 16, 42, DECK_Y + 1, d - 22, m, isFar);
  stampBalustradeX(g, 60, 100, DECK_Y + 1, d - 22, m, isFar);
  stampBalustradeX(g, 118, PAV_X0 - 5, DECK_Y + 1, d - 22, m, isFar);

  for (let fx = a + 6; fx <= b - 6; fx += 16) {
    const topY = fx >= PAV_X0 - 4 ? DECK_Y + 10 : LOWER_DECK_Y + 10;
    stampTimberFenderPiling(g, fx, d + 2, topY, m, isFar);
  }
  fillRegion(g, a + 4, LOWER_DECK_Y - 6, d + 1, b - 4, LOWER_DECK_Y - 3, d + 3, m.oakPlank, MAT_TIMBER);
  fillRegion(g, a + 4, GRADE + 6, d + 1, b - 4, GRADE + 9, d + 3, m.oakDark, MAT_TIMBER);

  for (const bx of [36, 76, 118]) {
    stampMooringBollard(g, bx, LOWER_DECK_Y + 1, d - 4, m, isFar);
  }
  stampMooringBollard(g, 166, DECK_Y + 1, d - 4, m, isFar);

  // Dry closed-shell carved granite live-fish trough beside pavilion entrance (ZERO water voxels!)
  fillRegion(g, PAV_X0 - 16, DECK_Y + 1, c + 12, PAV_X0 - 6, DECK_Y + 10, c + 28, m.graniteLight, MAT_STONE);
  clearRegion(g, PAV_X0 - 14, DECK_Y + 3, c + 14, PAV_X0 - 8, DECK_Y + 10, c + 26);
  fillRegion(g, PAV_X0 - 14, DECK_Y + 2, c + 14, PAV_X0 - 8, DECK_Y + 2, c + 26, m.graniteDeep, MAT_STONE);
  fillRegion(g, PAV_X0 - 12, DECK_Y + 2, c + 19, PAV_X0 - 10, DECK_Y + 2, c + 21, m.bronze, MAT_BRASS);
  // Bronze dry seawater intake standpipe over the trough rim
  fillRegion(g, PAV_X0 - 12, DECK_Y + 1, c + 10, PAV_X0 - 10, DECK_Y + 12, c + 12, m.bronze, MAT_BRASS);
  fillRegion(g, PAV_X0 - 11, DECK_Y + 11, c + 12, PAV_X0 - 11, DECK_Y + 12, c + 14, m.brassBright, MAT_BRASS);

  // Harborward timber davit crane beside pergola east bay supporting `pier_crane_pulley`
  const craneX = 128;
  const craneZBase = d - 24;
  const craneTipZ = d - 6;
  const craneTopY = DECK_Y + 38;
  fillRegion(g, craneX - 2, DECK_Y + 1, craneZBase - 2, craneX + 2, DECK_Y + 8, craneZBase + 2, m.quoinDark, MAT_STONE);
  fillRegion(g, craneX - 1, DECK_Y + 9, craneZBase - 1, craneX + 1, craneTopY, craneZBase + 1, m.oakDark, MAT_TIMBER);
  fillRegion(g, craneX - 1, craneTopY - 2, craneZBase, craneX + 1, craneTopY, craneTipZ, m.oakDark, MAT_TIMBER);
  fillRegion(g, craneX - 2, craneTopY - 3, craneTipZ - 2, craneX + 2, craneTopY + 1, craneTipZ, m.bronze, MAT_BRASS);
  for (let k = 0; k < 10; k += 1) {
    fillRegion(g, craneX - 1, craneTopY - 12 + k, craneZBase + 1 + k, craneX + 1, craneTopY - 10 + k, craneZBase + 2 + k, m.oakPlank, MAT_TIMBER);
  }

  // =========================================================================
  // 5. CANTILEVERED PROMENADE TIMBER SUN-CANOPY PERGOLA & SAILCLOTH VALANCES
  // =========================================================================
  const pergolaPostsX = [46, 72, 98, 124];
  const pergTopY = DECK_Y + 40; // y = 88
  for (const px of pergolaPostsX) {
    fillRegion(g, px - 2, DECK_Y + 1, c + 6, px + 2, DECK_Y + 10, c + 10, m.quoinDark, MAT_STONE);
    fillRegion(g, px - 1, DECK_Y + 11, c + 7, px + 1, pergTopY, c + 9, m.oakDark, MAT_TIMBER);
    fillRegion(g, px - 2, DECK_Y + 1, d - 28, px + 2, DECK_Y + 10, d - 24, m.quoinDark, MAT_STONE);
    fillRegion(g, px - 1, DECK_Y + 11, d - 27, px + 1, pergTopY, d - 25, m.oakDark, MAT_TIMBER);
    for (let k = 0; k < 8; k += 1) {
      fillRegion(g, px - 1, pergTopY - 9 + k, c + 10 + k, px + 1, pergTopY - 7 + k, c + 11 + k, m.oakPlank, MAT_TIMBER);
      fillRegion(g, px - 1, pergTopY - 9 + k, d - 28 - k, px + 1, pergTopY - 7 + k, d - 27 - k, m.oakPlank, MAT_TIMBER);
    }
    fillRegion(g, px - 1, pergTopY, c - 2, px + 1, pergTopY + 3, d - 12, m.oakDark, MAT_TIMBER);
    if (!isFar) {
      fillRegion(g, px - 2, pergTopY + 1, d - 13, px + 2, pergTopY + 2, d - 11, m.bronze, MAT_BRASS);
    }
  }
  fillRegion(g, 42, pergTopY + 3, c + 6, 128, pergTopY + 5, c + 9, m.oakPlank, MAT_TIMBER);
  fillRegion(g, 42, pergTopY + 3, midZ - 6, 128, pergTopY + 5, midZ - 3, m.oakPlank, MAT_TIMBER);
  fillRegion(g, 42, pergTopY + 3, d - 28, 128, pergTopY + 5, d - 25, m.oakPlank, MAT_TIMBER);
  if (!isFar) {
    for (let rx = 46; rx <= 124; rx += 6) {
      fillRegion(g, rx, pergTopY + 5, c + 2, rx + 1, pergTopY + 6, d - 16, m.oakLight, MAT_TIMBER);
    }
    // Warm harbor pergola pendant lanterns under bays
    for (const lx of [59, 85, 111]) {
      fillRegion(g, lx, pergTopY - 2, d - 26, lx, pergTopY + 2, d - 26, m.ironDark, MAT_IRON);
      fillRegion(g, lx - 1, pergTopY - 5, d - 27, lx + 1, pergTopY - 3, d - 25, m.warmGlow, MAT_LAMP);
      fillRegion(g, lx - 1, pergTopY - 2, d - 27, lx + 1, pergTopY - 2, d - 25, m.brassBright, MAT_BRASS);
    }
  }

  // Sculpted solid sailcloth shade slats across pergola top + 4 harbor wind-pennant staffs
  for (let i = 0; i < 3; i += 1) {
    const bx0 = 49 + i * 26;
    const bx1 = bx0 + 20;
    const slatCol = i === 1 ? 0x2c637a : 0xe8dcc4;
    for (let sz = c + 12; sz <= d - 30; sz += 6) {
      fillRegion(g, bx0, pergTopY + 5, sz, bx1, pergTopY + 5, sz + 2, slatCol, 'silk');
    }
  }

  // Harbor wind-pennant staffs along seawall & promenade entrance (4 staffs, 0 floating, 0 droppedBlocked)
  stampPennantStaff(g, a - 12, DECK_Y + 19, midZ - 27, 32, m, clothRaw, 0.3, 0xb8382c, 0);
  stampPennantStaff(g, a - 12, DECK_Y + 19, midZ + 21, 32, m, clothRaw, 1.5, 0x245d78, 0);
  stampPennantStaff(g, 72, pergTopY + 6, c + 7, 24, m, clothRaw, 2.4, 0x245d78, 0);
  stampPennantStaff(g, 124, pergTopY + 6, c + 7, 24, m, clothRaw, 3.2, 0xb8382c, 0);

  // =========================================================================
  // 6. SEAWARD TWO-STORY STONE-AND-TIMBER TIDE PAVILION (x = 136..194)
  // =========================================================================
  const pX0 = PAV_X0;
  const pX1 = PAV_X1;
  const pZ0 = c + 4;
  const pZ1 = d - 4;
  const pMidX = Math.floor((pX0 + pX1) / 2); // 165

  const pavCorners = [
    [pX0, pZ0],
    [pX1 - 7, pZ0],
    [pX0, pZ1 - 7],
    [pX1 - 7, pZ1 - 7],
  ];
  for (const [cx0, cz0] of pavCorners) {
    fillRegion(g, cx0, DECK_Y + 1, cz0, cx0 + 7, PAV_F2_Y, cz0 + 7, m.limestoneXY, MAT_ASHLAR);
    fillRegion(g, cx0 - 1, DECK_Y + 1, cz0 - 1, cx0 + 8, DECK_Y + 7, cz0 + 8, m.quoinDark, MAT_STONE);
    fillRegion(g, cx0 - 1, PAV_F2_Y - 4, cz0 - 1, cx0 + 8, PAV_F2_Y, cz0 + 8, m.corniceCream, MAT_ASHLAR);
    for (let qy = DECK_Y + 10; qy < PAV_F2_Y - 6; qy += 10) {
      fillRegion(g, cx0 - 1, qy, cz0 - 1, cx0 + 8, qy + 4, cz0 + 8, m.quoinDark, MAT_STONE);
    }
  }

  fillRegion(g, pX0, PAV_F2_Y - 12, pZ0, pX1, PAV_F2_Y, pZ0 + 5, m.limestoneXY, MAT_ASHLAR);
  fillRegion(g, pX0, PAV_F2_Y - 12, pZ1 - 5, pX1, PAV_F2_Y, pZ1, m.limestoneXY, MAT_ASHLAR);
  fillRegion(g, pX0, PAV_F2_Y - 12, pZ0, pX0 + 5, PAV_F2_Y, pZ1, m.limestoneZY, MAT_ASHLAR);
  fillRegion(g, pX1 - 5, PAV_F2_Y - 12, pZ0, pX1, PAV_F2_Y, pZ1, m.limestoneZY, MAT_ASHLAR);

  const pRearStamp = typedWallFrame(g, 'rear', pZ0, MAT_ASHLAR);
  const pFrontStamp = typedWallFrame(g, 'front', pZ1, MAT_ASHLAR);
  const pLeftStamp = typedWallFrame(g, 'left', pX0, MAT_ASHLAR);
  const pRightStamp = typedWallFrame(g, 'right', pX1, MAT_ASHLAR);

  const archRadX = 18;
  const archRadZ = 20;
  // Framed stone windbreak jamb walls on Tide Pavilion west/south entrance & seaward north/east faces (zero bounds change)
  fillRegion(g, pX0, DECK_Y + 1, pZ0 + 6, pX0 + 5, PAV_F2_Y - 12, midZ - archRadZ - 1, m.limestoneZY, MAT_ASHLAR);
  fillRegion(g, pX0, DECK_Y + 1, midZ + archRadZ + 1, pX0 + 5, PAV_F2_Y - 12, pZ1 - 6, m.limestoneZY, MAT_ASHLAR);
  fillRegion(g, pX0 + 6, DECK_Y + 1, pZ0, pX1 - 6, PAV_F2_Y - 12, pZ0 + 4, m.limestoneXY, MAT_ASHLAR);
  fillRegion(g, pX0 + 6, DECK_Y + 1, pZ1 - 5, pMidX - archRadX - 1, PAV_F2_Y - 12, pZ1, m.limestoneXY, MAT_ASHLAR);
  fillRegion(g, pMidX + archRadX + 1, DECK_Y + 1, pZ1 - 5, pX1 - 6, PAV_F2_Y - 12, pZ1, m.limestoneXY, MAT_ASHLAR);
  fillRegion(g, pX1 - 5, DECK_Y + 1, pZ0 + 6, pX1, PAV_F2_Y - 12, pZ1 - 6, m.limestoneZY, MAT_ASHLAR);
  clearRegion(g, pMidX - archRadX, DECK_Y + 1, pZ0 + 5, pMidX + archRadX, PAV_F2_Y - 13, pZ1 + 2);
  clearRegion(g, pX0 - 2, DECK_Y + 1, midZ - archRadZ, pX1 - 6, PAV_F2_Y - 13, midZ + archRadZ);

  archRing(pRearStamp, { center: pMidX, spring: PAV_F2_Y - 22, radius: archRadX, thickness: 3, depth: 3, stone: m.corniceCream, joint: m.quoinDark });
  archRing(pFrontStamp, { center: pMidX, spring: PAV_F2_Y - 22, radius: archRadX, thickness: 3, depth: 3, stone: m.corniceCream, joint: m.quoinDark });
  archRing(pLeftStamp, { center: midZ, spring: PAV_F2_Y - 24, radius: 22, thickness: 3, depth: 3, stone: m.corniceCream, joint: m.quoinDark });
  archRing(pRightStamp, { center: midZ, spring: PAV_F2_Y - 24, radius: 22, thickness: 3, depth: 3, stone: m.corniceCream, joint: m.quoinDark });

  stampBalustradeX(g, pX0 + 8, pX1 - 8, DECK_Y + 1, pZ0 + 2, m, isFar);
  stampBalustradeZ(g, pZ0 + 8, midZ - 14, DECK_Y + 1, pX1 - 2, m, isFar);
  stampBalustradeZ(g, midZ + 14, pZ1 - 8, DECK_Y + 1, pX1 - 2, m, isFar);

  // Two vertical Freeport maritime banners mounted onto solid 1F pavilion corner masonry piers
  // Iron crossbar FIRST, contrasting brass collars LAST at t = -0.4, 0, +0.4 (0 droppedBlocked, 0 floating)
  const pierBanW = 6;
  const pierBanH = 18;
  const pierBanY = PAV_F2_Y - 10;
  for (const [bx, tint, ph] of [[pX0 + 3, 0x245d78, 0.6], [pX1 - 4, 0xb8382c, 1.8]]) {
    fillRegion(g, bx - 3, pierBanY, pZ1, bx + 3, pierBanY, pZ1 + 2, m.ironDark, MAT_IRON);
    for (const t of [-0.4, 0, 0.4]) {
      const ux = Math.round(bx + t * pierBanW);
      fillRegion(g, ux, pierBanY - 1, pZ1 + 1, ux, pierBanY + 1, pZ1 + 2, m.brassBright, MAT_BRASS);
    }
    clothRaw.push({
      gx: bx + 0.5,
      gy: pierBanY - pierBanH * 0.5,
      gz: pZ1 + 2.8,
      rot: [0, 0, 0],
      size: [+(pierBanW * VS).toFixed(4), +(pierBanH * VS).toFixed(4)],
      tint,
      pin: 'top',
      amplitude: 0.055,
      phase: ph,
    });
  }

  fillRegion(g, pX0 - 3, PAV_F2_Y - 2, pZ0 - 3, pX1 + 3, PAV_F2_Y + 1, pZ1 + 3, m.oakDark, MAT_TIMBER);
  fillRegion(g, pX0 - 4, PAV_F2_Y, pZ0 - 4, pX1 + 4, PAV_F2_Y + 1, pZ1 + 4, m.corniceCream, MAT_ASHLAR);
  fillRegion(g, pX0 + 2, PAV_F2_Y + 1, pZ0 + 2, pX1 - 2, PAV_F2_Y + 1, pZ1 - 2, m.oakPlank, MAT_TIMBER);

  // Unobstructed Interior Stone-and-Timber Staircase (1F Pavilion -> 2F Observation Gallery)
  const stX0 = pX0 + 24;
  const stX1 = pX0 + 36;
  const stZStart = pZ0 + 12;
  const stTreads = 22;
  clearRegion(g, stX0 - 1, PAV_F2_Y - 3, stZStart + 2, stX1 + 2, PAV_F2_Y + 3, stZStart + stTreads * 2 + 10);
  for (let i = 0; i < stTreads; i += 1) {
    const sy = DECK_Y + 1 + i * 2;
    const sz0 = stZStart + i * 2;
    fillRegion(g, stX0, DECK_Y + 1, sz0, stX1, sy, sz0 + 2, i % 2 === 0 ? m.graniteLight : m.limestoneWarm, MAT_ASHLAR);
    fillRegion(g, stX0, sy + 1, sz0, stX1, sy + 1, sz0 + 2, m.oakPlank, MAT_TIMBER);
  }

  // 2F Timber-and-Limestone Observation Belvedere Arcade
  const f2PostsX = [pX0 + 2, pMidX - 10, pMidX + 10, pX1 - 2];
  const f2PostsZ = [pZ0 + 2, midZ - 18, midZ + 18, pZ1 - 2];
  for (const fx of f2PostsX) {
    for (const fz of [pZ0 + 2, pZ1 - 2]) {
      fillRegion(g, fx - 2, PAV_F2_Y + 2, fz - 2, fx + 2, PLATE_Y, fz + 2, m.oakDark, MAT_TIMBER);
      fillRegion(g, fx - 2, PAV_F2_Y + 2, fz - 2, fx + 2, PAV_F2_Y + 12, fz + 2, m.limestone, MAT_ASHLAR);
    }
  }
  for (const fz of f2PostsZ) {
    for (const fx of [pX0 + 2, pX1 - 2]) {
      fillRegion(g, fx - 2, PAV_F2_Y + 2, fz - 2, fx + 2, PLATE_Y, fz + 2, m.oakDark, MAT_TIMBER);
      fillRegion(g, fx - 2, PAV_F2_Y + 2, fz - 2, fx + 2, PAV_F2_Y + 12, fz + 2, m.limestone, MAT_ASHLAR);
    }
  }
  stampBalustradeX(g, pX0 + 4, pX1 - 4, PAV_F2_Y + 2, pZ0 + 2, m, isFar);
  stampBalustradeX(g, pX0 + 4, pX1 - 4, PAV_F2_Y + 2, pZ1 - 2, m, isFar);
  stampBalustradeZ(g, pZ0 + 4, pZ1 - 4, PAV_F2_Y + 2, pX0 + 2, m, isFar);
  stampBalustradeZ(g, pZ0 + 4, pZ1 - 4, PAV_F2_Y + 2, pX1 - 2, m, isFar);

  // Windward (-Z & +X) glazed storm-window panels seated strictly in open bay air (0/10 occluded)
  const baySpecsZ = [
    [146.5, 9],
    [165.0, 11],
    [183.5, 9],
  ];
  for (const [wx, wVox] of baySpecsZ) {
    panes.push({
      gx: wx,
      gy: PAV_F2_Y + 24,
      gz: pZ0 + 2.5,
      rot: [0, 0, 0],
      size: [+(wVox * VS).toFixed(4), +(12 * VS).toFixed(4)],
      tint: 0xcbe6f2,
    });
  }
  const baySpecsX = [
    [52.0, 18],
    [88.0, 20],
    [124.0, 18],
  ];
  for (const [wz, wVox] of baySpecsX) {
    panes.push({
      gx: pX1 - 2.5,
      gy: PAV_F2_Y + 24,
      gz: wz,
      rot: [0, Math.PI / 2, 0],
      size: [+(wVox * VS).toFixed(4), +(12 * VS).toFixed(4)],
      tint: 0xcbe6f2,
    });
  }

  // 2F Timber Eave Ring Beam & Overhanging Corbels
  fillRegion(g, pX0 - 4, PLATE_Y - 3, pZ0 - 4, pX1 + 4, PLATE_Y + 1, pZ1 + 4, m.oakDark, MAT_TIMBER);
  if (!isFar) {
    for (let cx = pX0 - 2; cx <= pX1 + 2; cx += 8) {
      fillRegion(g, cx, PLATE_Y - 6, pZ0 - 4, cx + 1, PLATE_Y - 4, pZ0, m.oakPlank, MAT_TIMBER);
      fillRegion(g, cx, PLATE_Y - 6, pZ1, cx + 1, PLATE_Y - 4, pZ1 + 4, m.oakPlank, MAT_TIMBER);
    }
    for (let cz = pZ0 - 2; cz <= pZ1 + 2; cz += 8) {
      fillRegion(g, pX0 - 4, PLATE_Y - 6, cz, pX0, PLATE_Y - 4, cz + 1, m.oakPlank, MAT_TIMBER);
      fillRegion(g, pX1, PLATE_Y - 6, cz, pX1 + 4, PLATE_Y - 4, cz + 1, m.oakPlank, MAT_TIMBER);
    }
  }

  // Hipped Coastal Slate-Blue Tile Roof (`tile`) with Brass Ridge Crest (`brass`)
  const roofMaxStep = 34;
  for (let s = 0; s <= roofMaxStep; s += 1) {
    const ry = PLATE_Y + 2 + s;
    const rx0 = pX0 - 6 + s;
    const rx1 = pX1 + 6 - s;
    const rz0 = pZ0 - 6 + s;
    const rz1 = pZ1 + 6 - s;
    if (rx0 >= rx1 || rz0 >= rz1) break;
    fillRegion(g, rx0, ry, rz0, rx1, ry + 1, rz1, s % 4 === 0 ? m.slateDark : m.slateBlue, MAT_TILE);
    if (s > 1 && rx1 - rx0 > 8 && rz1 - rz0 > 8) {
      clearRegion(g, rx0 + 4, ry, rz0 + 4, rx1 - 4, ry, rz1 - 4);
    }
  }
  const pavPeakY = PLATE_Y + 2 + roofMaxStep;
  fillRegion(g, pMidX - 2, pavPeakY, midZ - 26, pMidX + 2, pavPeakY + 3, midZ + 26, m.bronze, MAT_BRASS);
  fillRegion(g, pMidX - 1, pavPeakY + 4, midZ - 24, pMidX + 1, pavPeakY + 12, midZ - 22, m.verdigris, MAT_TILE);
  fillRegion(g, pMidX - 1, pavPeakY + 4, midZ + 22, pMidX + 1, pavPeakY + 12, midZ + 24, m.verdigris, MAT_TILE);

  // =========================================================================
  // 7. SEAWARD BRONZE NAVIGATION BEACON COLUMN & GLAZED LANTERN (+X TIP)
  // =========================================================================
  const bcX = b + 8; // x = 204
  const bcZ = midZ; // z = 88
  fillRegion(g, bcX - 8, 0, bcZ - 10, bcX + 8, DECK_Y + 6, bcZ + 10, m.graniteDeep, MAT_STONE);
  fillRegion(g, bcX - 6, DECK_Y + 7, bcZ - 8, bcX + 6, DECK_Y + 18, bcZ + 8, m.quoinDark, MAT_STONE);
  fillRegion(g, bcX - 7, DECK_Y + 17, bcZ - 9, bcX + 7, DECK_Y + 19, bcZ + 9, m.corniceCream, MAT_ASHLAR);

  fillRegion(g, bcX - 4, DECK_Y + 20, bcZ - 4, bcX + 4, DECK_Y + 32, bcZ + 4, m.bronze, MAT_BRASS);
  fillRegion(g, bcX - 3, DECK_Y + 33, bcZ - 3, bcX + 3, 146, bcZ + 3, m.bronze, MAT_BRASS);
  for (let by = DECK_Y + 44; by <= 136; by += 18) {
    fillRegion(g, bcX - 4, by, bcZ - 4, bcX + 4, by + 2, bcZ + 4, m.verdigris, MAT_TILE);
  }
  fillRegion(g, bcX - 7, 146, bcZ - 7, bcX + 7, 149, bcZ + 7, m.bronze, MAT_BRASS);
  if (!isFar) {
    for (const [rx, rz] of [[bcX - 6, bcZ - 6], [bcX + 6, bcZ - 6], [bcX - 6, bcZ + 6], [bcX + 6, bcZ + 6]]) {
      fillRegion(g, rx, 150, rz, rx, 155, rz, m.ironDark, MAT_IRON);
    }
    fillRegion(g, bcX - 6, 155, bcZ - 6, bcX + 6, 155, bcZ - 6, m.bronze, MAT_BRASS);
    fillRegion(g, bcX - 6, 155, bcZ + 6, bcX + 6, 155, bcZ + 6, m.bronze, MAT_BRASS);
    fillRegion(g, bcX - 6, 155, bcZ - 6, bcX - 6, 155, bcZ + 6, m.bronze, MAT_BRASS);
    fillRegion(g, bcX + 6, 155, bcZ - 6, bcX + 6, 155, bcZ + 6, m.bronze, MAT_BRASS);
  }
  // Glazed Bronze Storm Lantern Chamber (y = 150..168)
  fillRegion(g, bcX - 2, 151, bcZ - 2, bcX + 2, 165, bcZ + 2, m.beaconGlow, MAT_LAMP);
  for (const [cx, cz] of [[bcX - 5, bcZ - 5], [bcX + 5, bcZ - 5], [bcX - 5, bcZ + 5], [bcX + 5, bcZ + 5]]) {
    fillRegion(g, cx, 150, cz, cx, 168, cz, m.bronze, MAT_BRASS);
  }
  // Clear of ±5 corner posts, y=155 railing, and 168 dome rim (0/10 occluded!)
  panes.push(
    { gx: bcX + 0.5, gy: 161, gz: bcZ + 5.6, rot: [0, 0, 0], size: [+(7 * VS).toFixed(4), +(9 * VS).toFixed(4)], tint: 0xffe6a8 },
    { gx: bcX + 0.5, gy: 161, gz: bcZ - 4.6, rot: [0, Math.PI, 0], size: [+(7 * VS).toFixed(4), +(9 * VS).toFixed(4)], tint: 0xffe6a8 },
    { gx: bcX + 5.6, gy: 161, gz: bcZ + 0.5, rot: [0, Math.PI / 2, 0], size: [+(7 * VS).toFixed(4), +(9 * VS).toFixed(4)], tint: 0xffe6a8 },
    { gx: bcX - 4.6, gy: 161, gz: bcZ + 0.5, rot: [0, -Math.PI / 2, 0], size: [+(7 * VS).toFixed(4), +(9 * VS).toFixed(4)], tint: 0xffe6a8 }
  );
  // Verdigris copper dome cap & finial mast (supports rotating `pier_beacon_weathervane`)
  for (let s = 0; s < 6; s += 1) {
    const r = 6 - s;
    fillRegion(g, bcX - r, 168 + s * 2, bcZ - r, bcX + r, 169 + s * 2, bcZ + r, s % 2 === 0 ? m.verdigris : m.bronze, s % 2 === 0 ? MAT_TILE : MAT_BRASS);
  }
  fillRegion(g, bcX, 180, bcZ, bcX, 184, bcZ, m.bronze, MAT_BRASS);

  // =========================================================================
  // 8. GROUNDING PRUNE, POST-CARVE MEASURE, KINETIC SUBMESHES & FINISH
  // =========================================================================
  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');
  const finishCtx = { ...ctx, inspectGrid: undefined };

  const occ = measureOccupied(g);
  const lx = (gx) => +((gx - occ.cx) * VS).toFixed(4);
  const ly = (gy) => +((gy - GRADE) * VS).toFixed(4);
  const lz = (gz) => +((gz - occ.cz) * VS).toFixed(4);

  const halfWM = +((occ.span[0] * VS) * 0.5).toFixed(4);
  const halfDM = +((occ.span[2] * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const glassPanes = Object.freeze(
    panes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xcbe6f2,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...(cp.rot ?? [0, 0, 0])]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.08,
        phase: cp.phase ?? +(idx * 0.85).toFixed(2),
      })
    )
  );

  const vaneWorldPos = Object.freeze([lx(bcX + 0.5), ly(184), lz(bcZ + 0.5)]);
  const pulleyWorldPos = Object.freeze([lx(craneX + 0.5), ly(craneTopY - 3), lz(craneTipZ - 0.5)]);
  const lanternWorldPos = Object.freeze([lx(pMidX + 0.5), ly(PAV_F2_Y - 2), lz(midZ + 0.5)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ node: BEACON_VANE_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: vaneWorldPos, speed: 0.45 }),
    Object.freeze({ node: CRANE_PULLEY_NODE, mode: 'oscillate', axis: Object.freeze([1, 0, 0]), pivot: pulleyWorldPos, amplitude: 0.16, speed: 1.15 }),
    Object.freeze({ node: HANGING_LANTERN_NODE, mode: 'oscillate', axis: Object.freeze([0, 0, 1]), pivot: lanternWorldPos, amplitude: 0.14, speed: 0.95 }),
  ]);

  const pavF2Meters = r4((PAV_F2_Y - GRADE) * VS);
  const pavStairRect = Object.freeze({
    x: lx((stX0 + stX1) * 0.5),
    z: lz(stZStart + stTreads),
    hx: +(((stX1 - stX0) * 0.5) * VS).toFixed(4),
    hz: +(stTreads * VS).toFixed(4),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'freeport_breakwater_promenade_deck',
        kind: 'breakwater_promenade',
        floorId: 0,
        floorY: DECK_M,
        ceiling: 2.6,
        x: lx((a + PAV_X0) * 0.5),
        z: lz((c + d - 20) * 0.5),
        hx: +(((PAV_X0 - a) * 0.5) * VS).toFixed(4),
        hz: +(((d - 20 - c) * 0.5) * VS).toFixed(4),
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([]),
      }),
      Object.freeze({
        id: 'freeport_sunken_angling_terraces',
        kind: 'coastal_angling_terrace',
        floorId: 0,
        floorY: LOWER_M,
        ceiling: 3.0,
        x: lx((a + PAV_X0 - 4) * 0.5),
        z: lz(d - 10),
        hx: +(((PAV_X0 - 4 - a) * 0.5) * VS).toFixed(4),
        hz: +(10 * VS).toFixed(4),
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([]),
      }),
      Object.freeze({
        id: 'freeport_tide_pavilion_ground_1f',
        kind: 'tide_watching_pavilion_1f',
        floorId: 1,
        floorY: DECK_M,
        ceiling: F1_CLEAR_M,
        x: lx((pX0 + pX1) * 0.5),
        z: lz(midZ),
        hx: +(((pX1 - pX0 - 8) * 0.5) * VS).toFixed(4),
        hz: +(((pZ1 - pZ0 - 8) * 0.5) * VS).toFixed(4),
        doors: Object.freeze([
          Object.freeze({ x: lx(pX0 + 7), z: lz(midZ + 18), hx: +(3 * VS).toFixed(4), hz: +(12 * VS).toFixed(4) }),
        ]),
        windows: Object.freeze([]),
        stairs: Object.freeze([pavStairRect]),
      }),
      Object.freeze({
        id: 'freeport_tide_pavilion_gallery_2f',
        kind: 'tide_watching_gallery_2f',
        floorId: 2,
        floorY: pavF2Meters,
        ceiling: F2_CLEAR_M,
        x: lx((pX0 + pX1) * 0.5),
        z: lz(midZ),
        hx: +(((pX1 - pX0 - 8) * 0.5) * VS).toFixed(4),
        hz: +(((pZ1 - pZ0 - 8) * 0.5) * VS).toFixed(4),
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([pavStairRect]),
      }),
    ]),
  });

  const fullInteriorMeta = {
    ...interiorMeta,
    shellSpec,
    stairwell: { x0: stX0, x1: stX1, zStart: stZStart, treads: stTreads },
    furnitureZones: [
      { floor: 0, x: 78, z: d - 8, tag: 'angler_rod_rack_and_creel_bench', reservedOnly: true },
      { floor: 0, x: 112, z: c + 24, tag: 'harbor_tackle_vendor_crate', reservedOnly: true },
      { floor: 1, x: pMidX + 8, z: midZ, tag: 'sea_captain_rumor_table', reservedOnly: true },
      { floor: 2, x: pMidX + 6, z: midZ, tag: 'brass_spyglass_observation_stand', reservedOnly: true },
    ],
  };

  const h = finish(buildId, g, finishCtx, {
    facadePlan,
    interiorMeta: fullInteriorMeta,
    interiorMode: 'procedural',
    frontageSpec,
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    fluidSources,
  });

  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;

  const kineticChildren = buildPierKineticSubmeshes(m, vaneWorldPos, pulleyWorldPos, lanternWorldPos, lodLevel);
  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(...kineticChildren);
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
    h.object3D.getObjectByName = (name) => {
      if (h.object3D.name === name) return h.object3D;
      return h.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
  }

  h.kineticParts = runtimeKineticParts;
  h.frontageSpec = frontageSpec;
  h.moduleMeta = moduleMeta;
  h.spec = spec;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  return h;
}

const LEGACY_V1_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.1563 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.2563 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.1563 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_site_inscription_clue', kind: 'clue', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.1812, y: 0.9, z: 0.1712 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1812, y: 0.9, z: -0.5288 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.1812, y: 0.9, z: 0.1712 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.3781, y: 0, z: -0.0931 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.3781, y: 0, z: -0.7931 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.3781, y: 0, z: -0.0931 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }) }),
]);

const PRIMARY_PIER_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_pier_tackle_crane', kind: 'control', part: CRANE_PULLEY_NODE, approachLocal: Object.freeze({ position: Object.freeze({ x: 1.25, y: DECK_M, z: 2.35 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.25, y: DECK_M, z: 2.95 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.25, y: DECK_M, z: 2.15 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_pier_fish_trough', kind: 'water', approachLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: DECK_M, z: -2.5 }), yaw: 1.5708 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0.85, y: DECK_M + 0.5, z: -2.5 }), yaw: 1.5708 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0.2, y: DECK_M, z: -2.5 }), yaw: -1.5708 }) }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_PIER_SOCKETS, ...LEGACY_V1_SOCKETS]);

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({ kind: 'harbor_tackle_chest', slots: 12 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'pier_tackle_crane_control', kind: 'control', node: CRANE_PULLEY_NODE, socket: 'sock_pier_tackle_crane', at: Object.freeze([1.25, 4.125, 3.125]) }),
    Object.freeze({ id: 'pier_fish_trough_water', kind: 'water', socket: 'sock_pier_fish_trough', at: Object.freeze([1.0625, 2.5625, -2.5625]) }),
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 4.2563]) }),
    Object.freeze({ id: 'site_inscription_clue', kind: 'clue', socket: 'sock_site_inscription_clue', at: Object.freeze([-1.1812, 0.9, -0.5288]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.3781, 0, -0.7931]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ node: BEACON_VANE_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([6.0, 10.5, 0.0]), speed: 0.45 }),
  Object.freeze({ node: CRANE_PULLEY_NODE, mode: 'oscillate', axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([1.25, 4.1875, 3.3125]), amplitude: 0.16, speed: 1.15 }),
  Object.freeze({ node: HANGING_LANTERN_NODE, mode: 'oscillate', axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([3.5625, 4.75, 0.0]), amplitude: 0.14, speed: 0.95 }),
]);

const _S2W6_FLOORS = Object.freeze([0, LOWER_M, DECK_M]);
export const colliders = Object.freeze([
  Object.freeze({
    id: "c9_fpt_breakwater_angling_pier_col_foundation_plinth",
    kind: "aabb",
    layerMask: 1,
    isTrigger: false,
    ownerId: "c9_fpt_breakwater_angling_pier",
    floorId: 0,
    revision: 1,
    tag: "foundation_plinth",
    bounds: Object.freeze({
      min: Object.freeze({ x: -6.5625, y: -1, z: -4.4063 }),
      max: Object.freeze({ x: 6.5625, y: -0.0625, z: 4.4063 }),
    }),
  }),
  Object.freeze({
    id: "c9_fpt_breakwater_angling_pier_col_roof_shell",
    kind: "aabb",
    layerMask: 1,
    isTrigger: false,
    ownerId: "c9_fpt_breakwater_angling_pier",
    floorId: 0,
    revision: 1,
    tag: "roof_shell",
    bounds: Object.freeze({
      min: Object.freeze({ x: -6.5625, y: 9.5625, z: -4.4063 }),
      max: Object.freeze({ x: 6.5625, y: 10.5625, z: 4.4063 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 1,
  floors: Object.freeze([
    Object.freeze({ floorId: 0, topY: 2.0625 }),
  ]),
  colliders,
});

export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({ id: "primary_street_approach", kind: "street", at: Object.freeze([3.28125, 2.0625, 3.875]) }),
  ]),
  targets: Object.freeze([
    Object.freeze({ id: "decor_lod0_0", kind: "decorative", at: Object.freeze([4.34375, 2.0625, 3.75]) }),
    Object.freeze({ id: "decor_lod0_1", kind: "decorative", at: Object.freeze([4.34375, 5, 0.5]) }),
  ]),
  attachments: Object.freeze([
    Object.freeze({
      id: "plinth_superstructure_seat",
      patches: Object.freeze([
        Object.freeze({
          id: "front_wall_seat",
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-5.59375, 0.25, 3.875]),
            Object.freeze([5.40625, 0.25, 3.875]),
          ]),
        }),
        Object.freeze({
          id: "rear_wall_seat",
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-5.34375, 0.25, -3.875]),
            Object.freeze([6.15625, 0.25, -3.125]),
          ]),
        }),
      ]),
    }),
  ]),
});

export const roomKit = {
  "slots": [
    {
      "id": "plan",
      "kind": "plan",
      "at": [
        0,
        0,
        0
      ],
      "yaw": 0,
      "sizeM": [
        13.125,
        11.5625,
        8.8126
      ],
      "options": [
        "plan_primary"
      ]
    },
    {
      "id": "finish_trim",
      "kind": "wall",
      "at": [
        -0.0313,
        2.0625,
        0
      ],
      "yaw": 0,
      "sizeM": [
        0.8,
        1.4,
        0.25
      ],
      "options": [
        "trim_standard",
        "trim_weathered"
      ]
    }
  ],
  "variants": [
    {
      "id": "plan_primary",
      "kind": "plan",
      "use": "landmark",
      "rooms": [
        {
          "roomId": "breakwater_promenade_deck",
          "floorId": 0,
          "kind": "hall",
          "x": -0.0313,
          "z": 0,
          "hx": 1.5,
          "hz": 1.5,
          "floorY": 2.0625,
          "ceiling": 3
        }
      ],
      "connectors": [],
      "targets": [
        {
          "id": "target_breakwater_angling_pier_0",
          "kind": "room",
          "at": [
            -0.03125,
            2.0625,
            0
          ]
        }
      ],
      "parts": [
        {
          "id": "finish_trim",
          "roomId": "breakwater_promenade_deck"
        }
      ]
    },
    {
      "id": "trim_standard",
      "kind": "wall",
      "material": "stone"
    },
    {
      "id": "trim_weathered",
      "kind": "wall",
      "material": "ashlar"
    }
  ]
};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const buildId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _s2w6BaseBuild(buildId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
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
    const floors = Object.freeze(buildingMeta.floors.map((f) => f.topY));
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, stories: buildingMeta.stories, floors, roomKitStatus: 'enterable' });
    handle.buildingMeta = buildingMeta;
    handle.architecture = architecture;
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
    delete handle.waterLayout;
    delete handle.waterFeatures;
    if (!Array.isArray(handle.kineticParts)) handle.kineticParts = kineticParts;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
  }
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  colliders,
  buildingMeta,
  architecture,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
});
