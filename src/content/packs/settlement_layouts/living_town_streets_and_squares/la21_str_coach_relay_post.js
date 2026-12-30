/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/la21_str_coach_relay_post.js
 * Unified Single Gold Version (Batch L2-Arch #50) - Street-Corner Coach Relay Waiting Post:
 * `c8_str_coach_relay_post` (街区驿站马车接驳亭 / Street-Corner Coach Relay Waiting Post).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero non-canonical material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `thatch`, `iron`, `forged_metal`, `brass`,
 *   `fabric`, `silk`, `emissive_lamp`).
 * - Replaced ALL legacy 6-arg `g.clear(...)` calls with `g.clearBox(...)` (unsealing ticket office,
 *   waiting colonnade, rear baggage alcove, true hollow through-flue stove chimney, tack barn,
 *   all 14 windows, and the dry stone horse watering trough) and replaced `lockRoof()` with
 *   explicit semantic slate-tile roof loops and grounded cupola soffit collars.
 * - Watertight dry closed-shell stone horse watering trough (`closedShell: true`, `initialMass: 0`,
 *   `0` static water voxels) with carved stone water spout pillar, co-exported `fluidContainers[]`
 *   and `fluidSources[]` aligned to exact post-sculpt coordinates.
 * - Orthogonal face-tangent painters (`plane: 'xy' | 'zy' | 'xz'`) on all structural boxes >= 16 x 8,
 *   8-arg `semanticWallFrame`, zero occluded glass across all 14 windows (`+0.5 + sign * (-3.0)`),
 *   zero floating/dropped/shifted/declipped cloth across 3 canopy valances (`kind: 'awning'`) and
 *   1 rear relay banner (`kind: 'bunting'`) with `1x1x1` brass collars and RGB <= 0xf0.
 * - Three separable compact `VoxelCraftGrid` kinetic submeshes (`relay_station_door_leaf` actuator,
 *   `coach_route_signboard` oscillate, `relay_roof_weathervane` rotate without `amplitude`), full
 *   7-socket / 7-port `p4s2` parity + `storageProfile` (`slots: 20`), `roomKit`, and frozen 10-field
 *   `frontageSpec` on all 5 required sites (never attached onto `atomicSpec`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero `three`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  archRing,
  steppedPier,
  wallFrame,
} from '../../../../core/ArchitecturalRelief.js';

export const id = 'c8_str_coach_relay_post';
export const entryId = id;

const VS = 1 / 16; // 0.0625m architectural craft grain
const DIM_X = 212;
const DIM_Y = 176;
const DIM_Z = 180;
const GRADE = 14;
const ORIGIN_Y = 0;

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_THATCH = 'thatch';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_FABRIC = 'fabric';
const MAT_SILK = 'silk';
const MAT_LAMP = 'emissive_lamp';

const DOOR_NODE = 'relay_station_door_leaf';
const SIGN_NODE = 'coach_route_signboard';
const VANE_NODE = 'relay_roof_weathervane';

const A = 26;
const B = 166;
const C = 28;
const D = 104;
const MID_X = 96;
const PLATE = 88;
const RISE = 34;
const RIDGE_Y = PLATE + RISE;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Nominal occupied bounds: x = 14..196 (183 vox -> cx = 105.5), y = 0..161 (162 vox), z = 18..160 (143 vox -> cz = 89.5)
const NOM_CX = 105.5;
const NOM_CZ = 89.5;
const nomX = (gx) => r4((gx - NOM_CX) * VS);
const nomY = (gy) => r4(gy * VS);
const nomZ = (gz) => r4((gz - NOM_CZ) * VS);

const PAL = Object.freeze({
  stoneDeep: 0x4f555f,
  plinth: 0x646b76,
  bluestone: 0x6f7784,
  quoin: 0x89929f,
  chimneyStone: 0x676d75,
  cobble: 0x727479,
  wheelTrack: 0x999da3,
  wall: 0xded3be,
  timber: 0x4f3523,
  timberDark: 0x392416,
  plank: 0xa67448,
  plankDark: 0x835834,
  slate: 0x455867,
  slateDark: 0x33434f,
  shutter: 0x34586c,
  iron: 0x333943,
  bronze: 0xc99642,
  hay: 0xd6ab48,
  parchment: 0xe2d4b0,
  bannerBlue: 0x305372, // RGB <= 0xf0
  creamCloth: 0xd9cbb0, // RGB <= 0xf0
  emberGlow: 0xff7e2e,
  lanternGlow: 0xffd27a,
});

function orthoPaint(kind, base, { plane = 'xy', step = 2, variance = 0.085, courseH = 8, blockW = 16 } = {}) {
  const fn = paint(kind, base, { plane, variance, courseH, blockW });
  if (plane === 'xy') {
    return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, z & ~3);
  }
  if (plane === 'zy') {
    return (x, y, z) => fn(x & ~3, Math.floor(y / step) * step, Math.floor(z / step) * step);
  }
  return (x, y, z) => fn(Math.floor(x / step) * step, y & ~3, Math.floor(z / step) * step);
}

function makePainters() {
  return {
    stoneDeepXZ: orthoPaint('ashlar', PAL.stoneDeep, { plane: 'xz', step: 2, variance: 0.08, courseH: 8, blockW: 14 }),
    plinthXY: orthoPaint('ashlar', PAL.plinth, { plane: 'xy', step: 2, variance: 0.085, courseH: 6, blockW: 16 }),
    plinthZY: orthoPaint('ashlar', PAL.plinth, { plane: 'zy', step: 2, variance: 0.085, courseH: 6, blockW: 16 }),
    plinthXZ: orthoPaint('ashlar', PAL.plinth, { plane: 'xz', step: 2, variance: 0.08, courseH: 8, blockW: 14 }),
    bluestoneXY: orthoPaint('ashlar', PAL.bluestone, { plane: 'xy', step: 2, variance: 0.09, courseH: 6, blockW: 16 }),
    bluestoneZY: orthoPaint('ashlar', PAL.bluestone, { plane: 'zy', step: 2, variance: 0.09, courseH: 6, blockW: 16 }),
    quoinXY: orthoPaint('ashlar', PAL.quoin, { plane: 'xy', step: 2, variance: 0.075, courseH: 6, blockW: 12 }),
    quoinZY: orthoPaint('ashlar', PAL.quoin, { plane: 'zy', step: 2, variance: 0.075, courseH: 6, blockW: 12 }),
    quoinXZ: orthoPaint('ashlar', PAL.quoin, { plane: 'xz', step: 2, variance: 0.075, courseH: 8, blockW: 12 }),
    chimneyXY: orthoPaint('ashlar', PAL.chimneyStone, { plane: 'xy', step: 2, variance: 0.09, courseH: 6, blockW: 14 }),
    chimneyZY: orthoPaint('ashlar', PAL.chimneyStone, { plane: 'zy', step: 2, variance: 0.09, courseH: 6, blockW: 14 }),
    cobbleXZ: orthoPaint('ashlar', PAL.cobble, { plane: 'xz', step: 2, variance: 0.095, courseH: 6, blockW: 10 }),
    wheelTrackXZ: orthoPaint('ashlar', PAL.wheelTrack, { plane: 'xz', step: 2, variance: 0.075, courseH: 8, blockW: 14 }),
    wallXY: orthoPaint('plaster', PAL.wall, { plane: 'xy', step: 2, variance: 0.08, courseH: 10, blockW: 18 }),
    wallZY: orthoPaint('plaster', PAL.wall, { plane: 'zy', step: 2, variance: 0.08, courseH: 10, blockW: 18 }),
    timberXY: orthoPaint('timber', PAL.timber, { plane: 'xy', step: 2, variance: 0.08, courseH: 6, blockW: 14 }),
    timberZY: orthoPaint('timber', PAL.timber, { plane: 'zy', step: 2, variance: 0.08, courseH: 6, blockW: 14 }),
    timberDarkXY: orthoPaint('timber', PAL.timberDark, { plane: 'xy', step: 2, variance: 0.075, courseH: 6, blockW: 14 }),
    timberDarkZY: orthoPaint('timber', PAL.timberDark, { plane: 'zy', step: 2, variance: 0.075, courseH: 6, blockW: 14 }),
    plankXY: orthoPaint('timber', PAL.plank, { plane: 'xy', step: 2, variance: 0.085, courseH: 6, blockW: 14 }),
    plankDarkXY: orthoPaint('timber', PAL.plankDark, { plane: 'xy', step: 2, variance: 0.085, courseH: 6, blockW: 14 }),
    plankDarkZY: orthoPaint('timber', PAL.plankDark, { plane: 'zy', step: 2, variance: 0.085, courseH: 6, blockW: 14 }),
    slateXZ: orthoPaint('tile', PAL.slate, { plane: 'xz', step: 2, variance: 0.085, courseH: 6, blockW: 10 }),
    slateDarkXZ: orthoPaint('tile', PAL.slateDark, { plane: 'xz', step: 2, variance: 0.085, courseH: 6, blockW: 10 }),
    shutterXY: orthoPaint('timber', PAL.shutter, { plane: 'xy', step: 2, variance: 0.075, courseH: 6, blockW: 10 }),
    ironMetal: orthoPaint('metal', PAL.iron, { plane: 'xy', step: 2, variance: 0.075 }),
    bronzeMetal: orthoPaint('metal', PAL.bronze, { plane: 'xy', step: 2, variance: 0.08 }),
    hayThatch: orthoPaint('thatch', PAL.hay, { plane: 'xz', step: 2, variance: 0.095, courseH: 6, blockW: 10 }),
    parchmentSilk: orthoPaint('silk', PAL.parchment, { plane: 'xy', step: 2, variance: 0.06 }),
    bannerBlueCloth: orthoPaint('silk', PAL.bannerBlue, { plane: 'xy', step: 2, variance: 0.06 }),
  };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = MAT_STONE) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  if (color === 0) {
    g.clearBox(ax, ay, az, bx, by, bz);
    return;
  }
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => {
    raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
  };
}

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return {
    minVX,
    minVY,
    minVZ,
    maxVX,
    maxVY,
    maxVZ,
    cx: (minVX + maxVX + 1) * 0.5,
    cz: (minVZ + maxVZ + 1) * 0.5,
    span: [maxVX - minVX + 1, maxVY - minVY + 1, maxVZ - minVZ + 1],
  };
}

function addCorniceBand(g, x0, x1, z0, z1, y, proj, P) {
  clampBox(g, x0 - proj, y, z0 - proj, x1 + proj, y + 1, z0, P.timberXY, MAT_TIMBER);
  clampBox(g, x0 - proj, y, z1, x1 + proj, y + 1, z1 + proj, P.timberXY, MAT_TIMBER);
  clampBox(g, x0 - proj, y, z0, x0, y + 1, z1, P.timberZY, MAT_TIMBER);
  clampBox(g, x1, y, z0, x1 + proj, y + 1, z1, P.timberZY, MAT_TIMBER);
}

function addQuoinColumn(g, cx, cz, y0, y1, dx, dz, P) {
  for (let y = y0; y <= y1; y += 6) {
    const longX = ((y - y0) / 6) % 2 === 0;
    const wx = longX ? 5 : 3;
    const wz = longX ? 3 : 5;
    const x0 = dx < 0 ? cx - 1 : cx - wx + 1;
    const x1 = dx < 0 ? cx + wx - 1 : cx + 1;
    const z0 = dz < 0 ? cz - 1 : cz - wz + 1;
    const z1 = dz < 0 ? cz + wz - 1 : cz + 1;
    clampBox(g, x0, y, z0, x1, Math.min(y + 4, y1), z1, P.quoinXY, MAT_ASHLAR);
  }
}

function addLantern(g, cx, cy, cz, P, topReachY = cy + 10) {
  clampBox(g, cx, cy + 5, cz, cx, Math.max(cy + 8, topReachY), cz, P.ironMetal, MAT_IRON);
  clampBox(g, cx - 2, cy + 4, cz - 2, cx + 2, cy + 5, cz + 2, P.ironMetal, MAT_FORGED);
  clampBox(g, cx - 1, cy + 1, cz - 1, cx + 1, cy + 3, cz + 1, PAL.lanternGlow, MAT_LAMP);
  clampBox(g, cx - 2, cy, cz - 2, cx + 2, cy, cz + 2, P.ironMetal, MAT_FORGED);
}

function addRelayWindowZ(g, x0, x1, y0, y1, wallZ, outDir, P, glassSpecs) {
  const face = outDir > 0 ? 'front' : 'rear';
  const zBack = wallZ - outDir * 5;
  const zOut = wallZ + outDir * 2;
  g.clearBox(x0 + 1, y0 + 1, Math.min(zBack, zOut), x1 - 1, y1 - 1, Math.max(zBack, zOut));

  // Outer timber casing & sill extended inward to d = -5 (so backing sits 6-connected on sill)
  const sillZ0 = Math.min(wallZ - outDir * 5, wallZ + outDir * 3);
  const sillZ1 = Math.max(wallZ - outDir * 5, wallZ + outDir * 3);
  clampBox(g, x0 - 2, y0 - 1, sillZ0, x1 + 2, y0, sillZ1, P.quoinXZ, MAT_ASHLAR);
  clampBox(g, x0 - 2, y1 + 1, Math.min(wallZ - outDir, wallZ + outDir * 3), x1 + 2, y1 + 3, Math.max(wallZ - outDir, wallZ + outDir * 3), P.quoinXY, MAT_ASHLAR);

  const frameZ0 = Math.min(wallZ - outDir * 4, wallZ + outDir);
  const frameZ1 = Math.max(wallZ - outDir * 4, wallZ + outDir);
  clampBox(g, x0, y0, frameZ0, x0 + 1, y1, frameZ1, P.timberXY, MAT_TIMBER);
  clampBox(g, x1 - 1, y0, frameZ0, x1, y1, frameZ1, P.timberXY, MAT_TIMBER);
  clampBox(g, x0, y1 - 1, frameZ0, x1, y1, frameZ1, P.timberXY, MAT_TIMBER);

  // Louvered painted shutters flanking window
  const shZ0 = outDir > 0 ? wallZ : wallZ - 2;
  const shZ1 = outDir > 0 ? wallZ + 2 : wallZ;
  clampBox(g, x0 - 4, y0 + 1, shZ0, x0 - 1, y1 - 1, shZ1, P.shutterXY, MAT_TIMBER);
  clampBox(g, x1 + 1, y0 + 1, shZ0, x1 + 4, y1 - 1, shZ1, P.shutterXY, MAT_TIMBER);

  // Sill-seated warm interior emissive backing at d = -5
  clampBox(g, x0 + 2, y0 + 1, zBack, x1 - 2, y1 - 2, zBack, PAL.lanternGlow, MAT_LAMP);

  // Exterior timber mullions at d = -1..0
  const mullZ = wallZ - outDir;
  const midU = Math.floor((x0 + x1) * 0.5);
  const midY = Math.floor((y0 + y1) * 0.5);
  clampBox(g, midU, y0 + 1, mullZ, midU, y1 - 1, mullZ, P.timberDarkXY, MAT_TIMBER);
  clampBox(g, x0 + 2, midY, mullZ, x1 - 2, midY, mullZ, P.timberDarkXY, MAT_TIMBER);

  glassSpecs.push({
    face,
    plane: wallZ,
    u: (x0 + x1) * 0.5 + 0.5,
    v: (y0 + y1) * 0.5,
    d: -3.0,
    size: [r4((x1 - x0 - 4) * VS), r4((y1 - y0 - 4) * VS)],
    tint: 0xa6cfe0,
  });
}

function addRelayWindowX(g, z0, z1, y0, y1, wallX, outDir, P, glassSpecs) {
  const face = outDir > 0 ? 'right' : 'left';
  const xBack = wallX - outDir * 5;
  const xOut = wallX + outDir * 2;
  g.clearBox(Math.min(xBack, xOut), y0 + 1, z0 + 1, Math.max(xBack, xOut), y1 - 1, z1 - 1);

  const sillX0 = Math.min(wallX - outDir * 5, wallX + outDir * 3);
  const sillX1 = Math.max(wallX - outDir * 5, wallX + outDir * 3);
  clampBox(g, sillX0, y0 - 1, z0 - 2, sillX1, y0, z1 + 2, P.quoinXZ, MAT_ASHLAR);
  clampBox(g, Math.min(wallX - outDir, wallX + outDir * 3), y1 + 1, z0 - 2, Math.max(wallX - outDir, wallX + outDir * 3), y1 + 3, z1 + 2, P.quoinZY, MAT_ASHLAR);

  const frameX0 = Math.min(wallX - outDir * 4, wallX + outDir);
  const frameX1 = Math.max(wallX - outDir * 4, wallX + outDir);
  clampBox(g, frameX0, y0, z0, frameX1, y1, z0 + 1, P.timberZY, MAT_TIMBER);
  clampBox(g, frameX0, y0, z1 - 1, frameX1, y1, z1, P.timberZY, MAT_TIMBER);
  clampBox(g, frameX0, y1 - 1, z0, frameX1, y1, z1, P.timberZY, MAT_TIMBER);

  const shX0 = outDir > 0 ? wallX : wallX - 2;
  const shX1 = outDir > 0 ? wallX + 2 : wallX;
  clampBox(g, shX0, y0 + 1, z0 - 4, shX1, y1 - 1, z0 - 1, P.shutterXY, MAT_TIMBER);
  clampBox(g, shX0, y0 + 1, z1 + 1, shX1, y1 - 1, z1 + 4, P.shutterXY, MAT_TIMBER);

  clampBox(g, xBack, y0 + 1, z0 + 2, xBack, y1 - 2, z1 - 2, PAL.lanternGlow, MAT_LAMP);

  const mullX = wallX - outDir;
  const midU = Math.floor((z0 + z1) * 0.5);
  const midY = Math.floor((y0 + y1) * 0.5);
  clampBox(g, mullX, y0 + 1, midU, mullX, y1 - 1, midU, P.timberDarkZY, MAT_TIMBER);
  clampBox(g, mullX, midY, z0 + 2, mullX, midY, z1 - 2, P.timberDarkZY, MAT_TIMBER);

  glassSpecs.push({
    face,
    plane: wallX,
    u: (z0 + z1) * 0.5 + 0.5,
    v: (y0 + y1) * 0.5,
    d: -3.0,
    size: [r4((z1 - z0 - 4) * VS), r4((y1 - y0 - 4) * VS)],
    tint: 0xa6cfe0,
  });
}

function buildSemanticGableRoof(g, { x0, x1, z0, z1, plate, rise, over, P }) {
  const halfZ = (z1 - z0) * 0.5;
  const midZ = (z0 + z1) * 0.5;
  // Grounded timber gable end pediments at x0 and x1
  for (let z = z0; z <= z1; z += 1) {
    const t = Math.min(1, Math.abs(z - midZ) / halfZ);
    const yTop = plate + Math.round(rise * (1 - t));
    if (yTop > plate) {
      clampBox(g, x0, plate + 1, z, x0 + 3, yTop - 1, z, P.wallZY, MAT_PLASTER);
      clampBox(g, x1 - 3, plate + 1, z, x1, yTop - 1, z, P.wallZY, MAT_PLASTER);
    }
  }
  // Sloped slate roof shells (4 vox thick) + bargeboards + ridge beam
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    const t = Math.abs(z - midZ) / (halfZ + over);
    const ry = plate - 2 + Math.round((rise + 2) * Math.max(0, 1 - t));
    const isCourse = Math.abs(z - Math.round(midZ)) % 4 === 0;
    const tileCol = isCourse ? P.slateDarkXZ : P.slateXZ;
    clampBox(g, x0 - over, ry - 1, z, x1 + over, ry - 1, z, P.timberDarkXY, MAT_TIMBER);
    clampBox(g, x0 - over, ry, z, x1 + over, ry + 1, z, tileCol, MAT_TILE);
    // Carved bargeboard ends
    clampBox(g, x0 - over, ry - 1, z, x0 - over + 1, ry + 2, z, P.timberDarkZY, MAT_TIMBER);
    clampBox(g, x1 + over - 1, ry - 1, z, x1 + over, ry + 2, z, P.timberDarkZY, MAT_TIMBER);
  }
  // Solid ridge cap beam
  const rz = Math.round(midZ);
  clampBox(g, x0 - over, plate + rise, rz - 2, x1 + over, plate + rise + 2, rz + 2, P.slateDarkXZ, MAT_TILE);
}

function buildSemanticHipRoof(g, { x0, x1, z0, z1, plate, rise, over, P }) {
  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;
  const hx = (x1 - x0) * 0.5 + over;
  const hz = (z1 - z0) * 0.5 + over;
  // Solid timber soffit collar grounding cupola roof cleanly onto cupola walls
  clampBox(g, x0 - 1, plate - 1, z0 - 1, x1 + 1, plate + 1, z1 + 1, P.timberDarkXY, MAT_TIMBER);
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      const t = Math.max(Math.abs(x - cx) / hx, Math.abs(z - cz) / hz);
      if (t > 1.02) continue;
      const ry = plate + Math.round(rise * Math.max(0, 1 - t));
      const col = (Math.floor(x / 3) + Math.floor(z / 3)) % 2 === 0 ? P.slateDarkXZ : P.slateXZ;
      clampBox(g, x, Math.max(plate, ry - 2), z, x, ry, z, col, MAT_TILE);
    }
  }
  // Thicken peak so spire stays 6-connected grounded
  clampBox(g, Math.round(cx) - 2, plate + rise - 3, Math.round(cz) - 2, Math.round(cx) + 2, plate + rise + 1, Math.round(cz) + 2, P.slateDarkXZ, MAT_TILE);
}

function buildDoorLeafGrid(P) {
  // Compact 18 x 30 x 3 oak-and-iron ticket office door leaf hinged on West jamb
  const sg = new VoxelCraftGrid(18, 30, 3, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 17, 29, 2, P.plankDarkXY, MAT_TIMBER);
  sg.box(0, 0, 0, 2, 29, 2, P.timberDarkXY, MAT_TIMBER);
  sg.box(15, 0, 0, 17, 29, 2, P.timberDarkXY, MAT_TIMBER);
  sg.box(0, 27, 0, 17, 29, 2, P.timberDarkXY, MAT_TIMBER);
  sg.box(1, 5, 0, 16, 6, 2, P.ironMetal, MAT_IRON);
  sg.box(1, 22, 0, 16, 23, 2, P.ironMetal, MAT_IRON);
  sg.box(13, 13, 0, 15, 16, 2, P.bronzeMetal, MAT_BRASS);
  return sg;
}

function buildCoachSignboardGrid(P) {
  // Forged-iron & brass wheel-and-horn hanging signboard (15 x 14 x 4)
  const sg = new VoxelCraftGrid(15, 14, 4, { voxelSizeMeters: VS });
  sg.box(3, 11, 1, 3, 13, 2, P.ironMetal, MAT_IRON);
  sg.box(11, 11, 1, 11, 13, 2, P.ironMetal, MAT_IRON);
  sg.box(0, 0, 1, 14, 11, 2, P.bronzeMetal, MAT_BRASS);
  sg.clearBox(2, 2, 1, 12, 9, 2);
  sg.box(6, 2, 1, 8, 9, 2, P.ironMetal, MAT_FORGED);
  sg.box(2, 5, 1, 12, 6, 2, P.ironMetal, MAT_FORGED);
  sg.box(5, 4, 0, 9, 7, 3, P.bronzeMetal, MAT_BRASS);
  return sg;
}

function buildWeathervaneGrid(P) {
  // Compact rooftop brass & iron coach-horn weathervane (13 x 11 x 5)
  const sg = new VoxelCraftGrid(13, 11, 5, { voxelSizeMeters: VS });
  sg.box(6, 0, 2, 6, 10, 2, P.bronzeMetal, MAT_BRASS);
  sg.box(1, 6, 2, 11, 7, 2, P.ironMetal, MAT_FORGED);
  sg.box(0, 5, 2, 2, 8, 2, P.bronzeMetal, MAT_BRASS);
  sg.box(10, 4, 2, 12, 9, 2, P.bronzeMetal, MAT_BRASS);
  sg.box(5, 2, 0, 7, 3, 4, P.ironMetal, MAT_IRON);
  return sg;
}

function buildKineticSubmesh(nodeName, subGrid, voxelOffset, pivotGX, pivotGY, pivotGZ, occ, lodLevel, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupiedBounds(subGrid);
  const subHandle = buildCraftAssetHandle(nodeName, subGrid, {
    lodLevel,
    groundOffsetY: 0,
  });
  const dx = (voxelOffset[0] + subOcc.cx - pivotGX) * VS;
  const dy = (voxelOffset[1] + subOcc.minVY - pivotGY) * VS;
  const dz = (voxelOffset[2] + subOcc.cz - pivotGZ) * VS;
  const buffers = (subHandle.object3D?.buffers || []).map((buf) => {
    const pos = new Float32Array(buf.positions);
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
    return { ...buf, positions: pos };
  });
  const pivotWorld = Object.freeze([
    r4((pivotGX - occ.cx) * VS),
    r4((pivotGY - occ.minVY) * VS),
    r4((pivotGZ - occ.cz) * VS),
  ]);
  return {
    pivotWorld,
    node: {
      name: nodeName,
      position: [...pivotWorld],
      rotation: [0, 0, 0],
      buffers,
      children: [],
    },
  };
}

// Dry closed-shell stone horse watering trough coordinates (x = 136..176, y = 17..29, z = 118..134)
// Inner dry basin: x = 140..172 (2.0m), y = 21..28 (0.4375m), z = 122..130 (0.50m)
const TROUGH_CX = nomX(156.5);
const TROUGH_CZ = nomZ(126.5);
const TROUGH_FLOOR_Y = nomY(21);
const TROUGH_RIM_Y = nomY(29);
const TROUGH_FILL_Y = nomY(27.5);

const HORSE_TROUGH_BASIN = Object.freeze({
  id: 'coach_horse_trough',
  kind: 'dry_masonry_horse_trough',
  centerMeters: Object.freeze([TROUGH_CX, r4((TROUGH_FLOOR_Y + TROUGH_RIM_Y) * 0.5), TROUGH_CZ]),
  sizeMeters: Object.freeze([2.0, 0.5, 0.5]),
  floorY: TROUGH_FLOOR_Y,
  rimY: TROUGH_RIM_Y,
  waterSurfaceY: TROUGH_FILL_Y,
  bakedWaterVoxels: 0,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'coach_horse_trough',
    kind: 'horse_watering_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: 500,
    floorY: TROUGH_FLOOR_Y,
    rimY: TROUGH_RIM_Y,
    spillRimY: TROUGH_RIM_Y,
    maxFillY: TROUGH_FILL_Y,
    allowedKinds: Object.freeze(['water']),
    bounds: Object.freeze({
      min: Object.freeze({ x: nomX(140), y: TROUGH_FLOOR_Y, z: nomZ(122) }),
      max: Object.freeze({ x: nomX(172), y: TROUGH_RIM_Y, z: nomZ(130) }),
    }),
    ports: Object.freeze([
      Object.freeze({
        id: 'coach_horse_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: TROUGH_CX, y: TROUGH_RIM_Y, z: TROUGH_CZ }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.25,
      }),
      Object.freeze({
        id: 'coach_horse_trough_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: TROUGH_CX, y: r4(TROUGH_RIM_Y + 0.15), z: nomZ(123) }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.12,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'coach_horse_trough_source',
    kind: 'spout_inlet',
    flowRateLs: 1.5,
    localPos: Object.freeze({ x: TROUGH_CX, y: r4(TROUGH_RIM_Y + 0.22), z: nomZ(123) }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.12,
  }),
]);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DOOR_NODE,
    node: DOOR_NODE,
    label: '驿厅橡木门扉',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([nomX(A + 20), nomY(GRADE + 5), nomZ(D - 1)]),
    minAngle: 0,
    maxAngle: 1.55,
    speed: 2.2,
    phase: 0,
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    label: '铁艺驿站马车招牌',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([nomX(A + 2), nomY(PLATE - 14), nomZ(D + 45)]),
    amplitude: 0.14,
    speed: 1.45,
    phase: 0.5,
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    label: '屋脊铜号风向标',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([nomX(MID_X + 0.5), nomY(RIDGE_Y + 30), nomZ(66.5)]),
    speed: 0.55,
    phase: 1.1,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'relay_door_operate',
    kind: 'door',
    label: '开关驿厅木门',
    facing: '+Z',
    part: DOOR_NODE,
    position: Object.freeze([nomX(A + 29), nomY(GRADE + 5), nomZ(D + 1)]),
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(A + 29), y: nomY(GRADE + 4), z: nomZ(D + 16) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(A + 29), y: nomY(GRADE + 5), z: nomZ(D + 2) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(A + 29), y: nomY(GRADE + 4), z: nomZ(D + 16) }) }),
  }),
  Object.freeze({
    id: 'waybill_dispatch_desk',
    kind: 'counter',
    label: '核对路引登记',
    facing: '+Z',
    position: Object.freeze([nomX(A + 42), nomY(GRADE + 12), nomZ(C + 20)]),
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(A + 42), y: nomY(GRADE + 5), z: nomZ(C + 34) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(A + 42), y: nomY(GRADE + 12), z: nomZ(C + 22) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(A + 42), y: nomY(GRADE + 5), z: nomZ(C + 34) }) }),
  }),
  Object.freeze({
    id: 'waybill_strongbox',
    kind: 'storage',
    label: '开启行囊路引铁柜',
    facing: '-X',
    position: Object.freeze([nomX(A + 52), nomY(GRADE + 12), nomZ(C + 22)]),
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(A + 40), y: nomY(GRADE + 5), z: nomZ(C + 22) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(A + 52), y: nomY(GRADE + 12), z: nomZ(C + 22) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(A + 40), y: nomY(GRADE + 5), z: nomZ(C + 22) }) }),
  }),
  Object.freeze({
    id: 'veranda_west_bench',
    kind: 'seat',
    label: '候车廊西条凳歇脚',
    facing: '+Z',
    position: Object.freeze([nomX(A + 82), nomY(GRADE + 11), nomZ(C + 16)]),
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(A + 82), y: nomY(GRADE + 5), z: nomZ(C + 28) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(A + 82), y: nomY(GRADE + 11), z: nomZ(C + 16) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(A + 82), y: nomY(GRADE + 5), z: nomZ(C + 28) }) }),
  }),
  Object.freeze({
    id: 'veranda_east_bench',
    kind: 'seat',
    label: '候车廊东条凳歇脚',
    facing: '+Z',
    position: Object.freeze([nomX(B - 30), nomY(GRADE + 11), nomZ(C + 16)]),
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(B - 30), y: nomY(GRADE + 5), z: nomZ(C + 28) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(B - 30), y: nomY(GRADE + 11), z: nomZ(C + 16) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(B - 30), y: nomY(GRADE + 5), z: nomZ(C + 28) }) }),
  }),
  Object.freeze({
    id: 'forecourt_horse_trough',
    kind: 'water',
    label: '饮马石槽取水饮马',
    facing: '+Z',
    position: Object.freeze([TROUGH_CX, TROUGH_RIM_Y, TROUGH_CZ]),
    approachLocal: Object.freeze({ position: Object.freeze({ x: TROUGH_CX, y: nomY(GRADE + 3), z: r4(TROUGH_CZ + 0.85) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: TROUGH_CX, y: TROUGH_RIM_Y, z: TROUGH_CZ }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: TROUGH_CX, y: nomY(GRADE + 3), z: r4(TROUGH_CZ + 0.85) }) }),
  }),
  Object.freeze({
    id: 'route_timetable_board',
    kind: 'text',
    label: '查阅驿路车次牌',
    facing: '+Z',
    position: Object.freeze([nomX(A + 60), nomY(GRADE + 27), nomZ(D + 5)]),
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(A + 60), y: nomY(GRADE + 4), z: nomZ(D + 16) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(A + 60), y: nomY(GRADE + 27), z: nomZ(D + 6) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(A + 60), y: nomY(GRADE + 4), z: nomZ(D + 16) }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  style: 'street_coach_relay_post',
  storageProfile: Object.freeze({
    id: 'waybill_strongbox',
    kind: 'iron_bound_waybill_strongbox',
    slots: 20,
    tags: Object.freeze(['waybills', 'travel_passes', 'luggage', 'coach_parcels']),
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'relay_door_operate',
      kind: 'door',
      socket: 'relay_door_operate',
      node: DOOR_NODE,
      at: Object.freeze([nomX(A + 29), nomY(GRADE + 5), nomZ(D + 2)]),
    }),
    Object.freeze({
      id: 'waybill_dispatch_desk',
      kind: 'counter',
      socket: 'waybill_dispatch_desk',
      at: Object.freeze([nomX(A + 42), nomY(GRADE + 12), nomZ(C + 22)]),
    }),
    Object.freeze({
      id: 'waybill_strongbox',
      kind: 'storage',
      socket: 'waybill_strongbox',
      slots: 20,
      accepts: Object.freeze(['waybills', 'travel_passes', 'luggage', 'coach_parcels']),
      at: Object.freeze([nomX(A + 52), nomY(GRADE + 12), nomZ(C + 22)]),
    }),
    Object.freeze({
      id: 'veranda_west_bench',
      kind: 'seat',
      socket: 'veranda_west_bench',
      at: Object.freeze([nomX(A + 82), nomY(GRADE + 11), nomZ(C + 16)]),
    }),
    Object.freeze({
      id: 'veranda_east_bench',
      kind: 'seat',
      socket: 'veranda_east_bench',
      at: Object.freeze([nomX(B - 30), nomY(GRADE + 11), nomZ(C + 16)]),
    }),
    Object.freeze({
      id: 'forecourt_horse_trough',
      kind: 'water',
      socket: 'forecourt_horse_trough',
      at: Object.freeze([TROUGH_CX, TROUGH_RIM_Y, TROUGH_CZ]),
    }),
    Object.freeze({
      id: 'route_timetable_board',
      kind: 'text',
      socket: 'route_timetable_board',
      at: Object.freeze([nomX(A + 60), nomY(GRADE + 27), nomZ(D + 6)]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  frontageWidthM: 11.4375,
  depthM: 8.9375,
  storeyHeightsM: Object.freeze([4.25]),
  streetNormal: Object.freeze([0, 0, 1]),
  joinEdges: Object.freeze([
    Object.freeze({ side: 'left', kind: 'open_street_corner', flushOffsetM: -5.7188 }),
    Object.freeze({ side: 'right', kind: 'open_street_corner', flushOffsetM: 5.7188 }),
    Object.freeze({ side: 'rear', kind: 'service_alley', flushOffsetM: -4.4688 }),
  ]),
  entranceSockets: Object.freeze(['relay_door_operate']),
  foundationFootprint: Object.freeze([
    Object.freeze([-5.7188, -4.4688]),
    Object.freeze([5.7188, -4.4688]),
    Object.freeze([5.7188, 4.4688]),
    Object.freeze([-5.7188, 4.4688]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'plinth_cobble', materialKey: MAT_STONE, surfaceKit: 'bluestone_cobble_driveway' }),
    Object.freeze({ zone: 'lower_dado', materialKey: MAT_ASHLAR, surfaceKit: 'bluestone_ashlar_coursed' }),
    Object.freeze({ zone: 'upper_facade', materialKey: MAT_PLASTER, surfaceKit: 'warm_lime_plaster_half_timber' }),
    Object.freeze({ zone: 'pitched_roof', materialKey: MAT_TILE, surfaceKit: 'slate_shingle_courses' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_canopy_lantern_w', kind: 'lantern', at: Object.freeze([nomX(A + 36), nomY(PLATE - 16), nomZ(D + 36)]) }),
    Object.freeze({ id: 'fix_canopy_lantern_c', kind: 'lantern', at: Object.freeze([nomX(MID_X + 2), nomY(PLATE - 16), nomZ(D + 36)]) }),
    Object.freeze({ id: 'fix_canopy_lantern_e', kind: 'lantern', at: Object.freeze([nomX(B - 28), nomY(PLATE - 16), nomZ(D + 36)]) }),
    Object.freeze({ id: 'fix_horse_trough_spout', kind: 'water_spout', at: Object.freeze([TROUGH_CX, r4(TROUGH_RIM_Y + 0.22), nomZ(123)]) }),
  ]),
  awningClearanceM: 3.375,
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 812,
  name: '街区驿站马车接驳亭',
  nameZh: '街区驿站马车接驳亭',
  nameEn: 'Street-Corner Coach Relay Waiting Post',
  lore: '街口青瓦石木售票候车亭配高挑马车停靠雨棚与垫脚上车石，檐角悬挑驿站时刻表与锻铁马车牌，西翼值班室设贯通烟道取暖小炉，东翼连建干草鞍具库并置干砌石质饮马槽，往来车夫与行客在此歇脚换乘。',
  category: 'building',
  archetype: 'ArchitecturalBuildingBase',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'street_coach_relay_post',
  stories: 1,
  doorClearWidthM: 2.5,
  voxelSize: VS,
  voxelSizeMeters: VS,
  tags: Object.freeze(['town_street', 'caravan_gate', 'coach_stop', 'horse_trough']),
  waterBasin: HORSE_TROUGH_BASIN,
  frontageSpec,
  scene: Object.freeze({
    districtRole: 'caravan_gate',
    peakHours: '06:30-18:30',
    ambientNpcRoles: Object.freeze(['coachman', 'wayfarer', 'baggage_lad']),
    acousticMoodTag: 'horse_snort_harness_jingle',
  }),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0]),
  storyHeightsMeters: Object.freeze([4.25]),
  doorBaseY: 0,
  doorClearanceMeters: Object.freeze({ width: 2.5, height: 2.5 }),
  waterBasins: Object.freeze([HORSE_TROUGH_BASIN]),
  plan: Object.freeze({
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID_X,
    grade: GRADE,
    floor: GRADE + 4,
    plate: PLATE,
    rise: RISE,
    doorHalf: 20,
    doorH: 40,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'relay_ticket_office_1f',
      name: '西翼售票值班室与取暖炉间',
      floor: 1,
      boundsMeters: Object.freeze({ minX: -4.6875, maxX: -1.375, minY: 0.25, maxY: 4.25, minZ: -3.5625, maxZ: 0.5625 }),
      features: Object.freeze(['西墙贯通烟道取暖小炉', '售票窗口与账本木柜', '行客路引核验台']),
    }),
    Object.freeze({
      id: 'relay_waiting_colonnade_1f',
      name: '敞口候车长廊与时刻表厅',
      floor: 1,
      boundsMeters: Object.freeze({ minX: -1.375, maxX: 3.4375, minY: 0.25, maxY: 4.25, minZ: -3.5625, maxZ: 0.875 }),
      features: Object.freeze(['橡木候车长凳', '驿站班次时刻表木牌', '高挑马车停靠雨棚接驳口']),
    }),
    Object.freeze({
      id: 'hay_harness_tack_room_1f',
      name: '东翼干草与鞍具库',
      floor: 1,
      boundsMeters: Object.freeze({ minX: 3.75, maxX: 5.4375, minY: 0.25, maxY: 3.25, minZ: -3.0, maxZ: 0.375 }),
      features: Object.freeze(['金黄干草垛', '木质马鞍架与挽具钩', '临街干砌石质饮马槽']),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.4375,10.125,8.9375],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,1.125,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"relay_waiting_colonnade_1f","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.2,"hz":3.2,"floorY":1.125,"ceiling":4.25}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,1.125,0]}],"parts":[{"id":"finish_trim","roomId":"relay_waiting_colonnade_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"relay_waiting_colonnade_1f","floorId":0,"kind":"hall","x":-1.6,"z":0,"hx":2.4,"hz":3.2,"floorY":1.125,"ceiling":4.25},{"roomId":"relay_ticket_office_1f","floorId":0,"kind":"office","x":2.1,"z":0,"hx":1.9,"hz":3.2,"floorY":1.125,"ceiling":4.25}],"connectors":[{"id":"door_relay_office","kind":"doorway","from":"relay_waiting_colonnade_1f","to":"relay_ticket_office_1f","points":[[0,1.125,0],[1.2,1.125,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.6,1.125,0]},{"id":"ticket_office_focus","kind":"room","at":[2.1,1.125,0]}],"parts":[{"id":"finish_trim","roomId":"relay_waiting_colonnade_1f"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = makePainters();
  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. SOLID COBBLESTONE PLINTH, COACH WHEEL TRACKS & MOUNTING STONE
  // =========================================================================
  clampBox(g, A - 12, 0, C - 10, B + 30, GRADE - 1, D + 56, P.stoneDeepXZ, MAT_STONE);
  clampBox(g, A - 10, GRADE, C - 8, B + 28, GRADE + 2, D + 54, P.cobbleXZ, MAT_ASHLAR);
  clampBox(g, A - 2, GRADE + 3, C, B + 2, GRADE + 4, D + 6, P.plinthXZ, MAT_STONE);
  clampBox(g, A, GRADE + 4, C + 2, B, GRADE + 4, D + 4, P.quoinXZ, MAT_ASHLAR);

  for (const rz of [D + 22, D + 42]) {
    clampBox(g, A - 8, GRADE + 2, rz, B + 26, GRADE + 2, rz + 3, P.wheelTrackXZ, MAT_ASHLAR);
  }
  // Stepped stone passenger mounting block
  clampBox(g, MID_X + 6, GRADE + 3, D + 7, MID_X + 24, GRADE + 7, D + 14, P.quoinXY, MAT_ASHLAR);
  clampBox(g, MID_X + 12, GRADE + 8, D + 7, MID_X + 24, GRADE + 11, D + 12, P.wheelTrackXZ, MAT_ASHLAR);

  // =========================================================================
  // 2. MAIN TICKET OFFICE & OPEN-FRONT WAITING COLONNADE SHELL
  // =========================================================================
  clampBox(g, A, GRADE + 5, C, B, GRADE + 24, D, P.bluestoneXY, MAT_STONE);
  clampBox(g, A, GRADE + 25, C, B, PLATE, D, P.wallXY, MAT_PLASTER);
  // Side face-tangent masonry/plaster overwrites
  clampBox(g, A, GRADE + 5, C + 1, A + 3, GRADE + 24, D - 1, P.bluestoneZY, MAT_STONE);
  clampBox(g, B - 3, GRADE + 5, C + 1, B, GRADE + 24, D - 1, P.bluestoneZY, MAT_STONE);
  clampBox(g, A, GRADE + 25, C + 1, A + 3, PLATE, D - 1, P.wallZY, MAT_PLASTER);
  clampBox(g, B - 3, GRADE + 25, C + 1, B, PLATE, D - 1, P.wallZY, MAT_PLASTER);
  addCorniceBand(g, A, B, C, D, GRADE + 24, 2, P);
  addCorniceBand(g, A, B, C, D, PLATE - 2, 2, P);

  // Carve hollow interior: West Ticket Office & East Waiting Colonnade (using clearBox!)
  g.clearBox(A + 5, GRADE + 5, C + 5, A + 55, PLATE - 2, D - 5);
  g.clearBox(A + 59, GRADE + 5, C + 5, B - 5, PLATE - 2, D + 2);
  // Partition wall between Ticket Office & Waiting Colonnade with passable door & ticket window
  clampBox(g, A + 56, GRADE + 5, C + 5, A + 58, PLATE - 2, D - 5, P.wallZY, MAT_PLASTER);
  g.clearBox(A + 55, GRADE + 5, C + 12, A + 59, GRADE + 40, C + 32);
  g.clearBox(A + 55, GRADE + 20, D - 34, A + 59, GRADE + 38, D - 14);
  clampBox(g, A + 55, GRADE + 18, D - 36, A + 60, GRADE + 20, D - 12, P.plankXY, MAT_TIMBER);

  // Open-front arched waiting colonnade piers along z = D
  g.clearBox(A + 58, GRADE + 5, D - 4, B - 5, PLATE - 10, D + 2);
  const frontStamp = semanticWallFrame(g, 'front', D, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', B, MAT_ASHLAR);

  for (const px of [A + 58, A + 98, B - 4]) {
    clampBox(g, px - 3, GRADE + 5, D - 4, px + 3, GRADE + 16, D + 1, P.plinthXY, MAT_STONE);
    clampBox(g, px - 2, GRADE + 17, D - 3, px + 2, PLATE - 2, D, P.timberXY, MAT_TIMBER);
  }
  archRing(frontStamp, { center: A + 78, spring: GRADE + 42, radius: 17, thickness: 3, depth: 3, stone: P.quoinXY, joint: P.plinthXY, key: P.bronzeMetal });
  archRing(frontStamp, { center: A + 118, spring: GRADE + 42, radius: 17, thickness: 3, depth: 3, stone: P.quoinXY, joint: P.plinthXY, key: P.bronzeMetal });

  // Ticket office front doorway (x = A+19..A+39), recessed under porch (door leaf is separable kinetic submesh)
  g.clearBox(A + 18, GRADE + 5, D - 7, A + 40, GRADE + 41, D + 3);
  archRing(frontStamp, { center: A + 29, spring: GRADE + 30, radius: 11, thickness: 3, depth: 3, stone: P.quoinXY, joint: P.plinthXY, key: P.bronzeMetal });
  g.clearBox(A + 19, GRADE + 5, D - 7, A + 39, GRADE + 30, D + 3);
  for (let dx = -10; dx <= 10; dx += 1) {
    const h = Math.round(Math.sqrt(Math.max(0, 100 - dx * dx)));
    g.clearBox(A + 29 + dx, GRADE + 30, D - 7, A + 29 + dx, GRADE + 30 + h, D + 3);
  }

  // =========================================================================
  // 3. CORNER QUOINS, STEPPED BUTTRESSES & HALF-TIMBER FRAMING (4 FACADES)
  // =========================================================================
  addQuoinColumn(g, A, C, GRADE + 5, PLATE - 4, -1, -1, P);
  addQuoinColumn(g, B, C, GRADE + 5, PLATE - 4, 1, -1, P);
  addQuoinColumn(g, A, D, GRADE + 5, PLATE - 4, -1, 1, P);
  addQuoinColumn(g, B, D, GRADE + 5, PLATE - 4, 1, 1, P);

  for (const bx of [A + 6, A + 48, MID_X, B - 44, B - 6]) {
    steppedPier(rearStamp, { center: bx, base: GRADE + 3, spring: PLATE - 6, half: 3, stone: P.plinthXY, trim: P.quoinXY });
  }
  for (const bx of [A + 6, A + 56, B - 6]) {
    steppedPier(frontStamp, { center: bx, base: GRADE + 3, spring: PLATE - 6, half: 3, stone: P.plinthXY, trim: P.quoinXY });
  }
  for (const bz of [C + 8, D - 8]) {
    steppedPier(leftStamp, { center: bz, base: GRADE + 3, spring: PLATE - 6, half: 3, stone: P.plinthZY, trim: P.quoinZY });
    steppedPier(rightStamp, { center: bz, base: GRADE + 3, spring: PLATE - 6, half: 3, stone: P.plinthZY, trim: P.quoinZY });
  }

  for (const tx of [A + 2, A + 32, A + 64, MID_X, B - 32, B - 2]) {
    clampBox(g, tx - 1, GRADE + 25, C - 2, tx + 1, PLATE, C, P.timberXY, MAT_TIMBER);
  }
  clampBox(g, A, GRADE + 48, C - 2, B, GRADE + 50, C, P.timberXY, MAT_TIMBER);
  for (const tz of [C + 2, C + 34, D - 34, D - 2]) {
    clampBox(g, A - 2, GRADE + 25, tz - 1, A, PLATE, tz + 1, P.timberZY, MAT_TIMBER);
    clampBox(g, B, GRADE + 25, tz - 1, B + 2, PLATE, tz + 1, P.timberZY, MAT_TIMBER);
  }

  // Rear (-Z) baggage loading alcove, recessed dado niches, parcel benches & slate awning hood
  g.clearBox(MID_X - 8, GRADE + 5, C, MID_X + 8, GRADE + 32, C + 2);
  clampBox(g, MID_X - 8, GRADE + 5, C + 2, MID_X + 8, GRADE + 32, C + 3, P.plankDarkXY, MAT_TIMBER);
  clampBox(g, MID_X - 1, GRADE + 5, C + 1, MID_X + 1, GRADE + 32, C + 2, P.timberDarkXY, MAT_TIMBER);
  clampBox(g, MID_X - 4, GRADE + 18, C + 1, MID_X + 4, GRADE + 19, C + 1, P.ironMetal, MAT_IRON);
  archRing(rearStamp, { center: MID_X, spring: GRADE + 26, radius: 10, thickness: 3, depth: 3, stone: P.quoinXY, joint: P.plinthXY, key: P.bronzeMetal });
  for (let dz = 0; dz <= 10; dz += 1) {
    const cy = GRADE + 44 - Math.floor((dz * 6) / 10);
    clampBox(g, MID_X - 16, cy, C - dz, MID_X + 16, cy + 2, C - dz, dz % 3 === 0 ? P.slateDarkXZ : P.slateXZ, MAT_TILE);
  }
  for (const bx of [MID_X - 14, MID_X + 14]) {
    for (let k = 0; k < 7; k += 1) {
      clampBox(g, bx - 1, GRADE + 32 + k, C - 1 - k, bx + 1, GRADE + 33 + k, C - k, P.timberDarkZY, MAT_TIMBER);
    }
  }
  for (const [nx0, nx1] of [[A + 12, A + 36], [B - 36, B - 12]]) {
    g.clearBox(nx0, GRADE + 8, C, nx1, GRADE + 20, C + 1);
    clampBox(g, nx0 - 1, GRADE + 20, C - 2, nx1 + 1, GRADE + 21, C, P.quoinXY, MAT_ASHLAR);
    clampBox(g, nx0 + 2, GRADE + 3, C - 8, nx1 - 2, GRADE + 9, C - 2, P.plankDarkXY, MAT_TIMBER);
    clampBox(g, nx0 + 4, GRADE + 10, C - 7, nx0 + 12, GRADE + 16, C - 2, P.plankXY, MAT_TIMBER);
    clampBox(g, nx0 + 4, GRADE + 12, C - 8, nx0 + 12, GRADE + 13, C - 7, P.ironMetal, MAT_IRON);
  }
  for (const sx of [A + 10, A + 38, MID_X - 24, MID_X + 24, B - 38, B - 10]) {
    for (let k = 0; k < 8; k += 1) {
      clampBox(g, sx + k - 4, GRADE + 54 + k * 2, C - 2, sx + k - 3, GRADE + 55 + k * 2, C, P.timberDarkXY, MAT_TIMBER);
    }
  }
  // Wall brackets grounding rear lanterns
  clampBox(g, A + 48, GRADE + 52, C - 5, A + 48, GRADE + 53, C, P.ironMetal, MAT_IRON);
  clampBox(g, B - 44, GRADE + 52, C - 5, B - 44, GRADE + 53, C, P.ironMetal, MAT_IRON);
  addLantern(g, A + 48, GRADE + 44, C - 5, P, GRADE + 52);
  addLantern(g, B - 44, GRADE + 44, C - 5, P, GRADE + 52);

  // =========================================================================
  // 4. HIGH-CLEARANCE COACH DRIVE-THROUGH CANOPY, TIMETABLE & SIGN BRACKET
  // =========================================================================
  for (const px of [A + 14, A + 58, MID_X + 20, B - 12]) {
    clampBox(g, px - 3, GRADE + 2, D + 42, px + 3, GRADE + 14, D + 48, P.plinthXY, MAT_STONE);
    clampBox(g, px - 2, GRADE + 15, D + 43, px + 2, PLATE - 10, D + 47, P.timberXY, MAT_TIMBER);
    for (let k = 0; k < 8; k += 1) {
      clampBox(g, px - 1, PLATE - 18 + k, D + 43 - k, px + 1, PLATE - 17 + k, D + 44 - k, P.timberDarkZY, MAT_TIMBER);
    }
  }
  clampBox(g, A + 10, PLATE - 12, D + 42, B - 8, PLATE - 8, D + 48, P.timberDarkXY, MAT_TIMBER);
  for (let dz = 0; dz <= 48; dz += 1) {
    const cy = PLATE + 1 - Math.floor((dz * 11) / 48);
    clampBox(g, A + 8, cy, D + dz, B - 6, cy + 2, D + dz, dz % 4 === 0 ? P.slateDarkXZ : P.slateXZ, MAT_TILE);
  }
  clampBox(g, A + 8, PLATE - 11, D + 48, B - 6, PLATE - 9, D + 50, P.timberDarkXY, MAT_TIMBER);

  // Hanging brass storm lanterns grounded into canopy roof
  addLantern(g, A + 36, PLATE - 18, D + 36, P, PLATE - 7);
  addLantern(g, MID_X + 2, PLATE - 18, D + 36, P, PLATE - 7);
  addLantern(g, B - 28, PLATE - 18, D + 36, P, PLATE - 7);

  // Cantilevered wrought-iron signboard arm on front-west canopy corner (signboard itself is separable kinetic submesh)
  clampBox(g, A - 8, PLATE - 14, D + 44, A + 12, PLATE - 12, D + 46, P.ironMetal, MAT_FORGED);

  // Sheltered Coach Timetable & Route Board mounted on waiting hall colonnade pier
  clampBox(g, A + 52, GRADE + 16, D + 1, A + 68, GRADE + 38, D + 4, P.timberDarkXY, MAT_TIMBER);
  clampBox(g, A + 54, GRADE + 18, D + 4, A + 66, GRADE + 36, D + 5, P.parchmentSilk, MAT_SILK);
  for (let ty = GRADE + 21; ty <= GRADE + 33; ty += 4) {
    clampBox(g, A + 56, ty, D + 5, A + 64, ty, D + 5, P.timberDarkXY, MAT_TIMBER);
  }

  // Striped Station Canopy Valances (`kind: 'awning'`) with exact 1x1x1 brass collars at t = -0.4, 0, +0.4
  // Valance width = 35 * VS = 2.1875m -> t = ±0.4 lands at exact integer ±14 vox from cx!
  const valW = 35 * VS;
  const valH = 7 * VS; // 0.4375m crisp valance
  const valRodY = PLATE - 11;
  const valOuterZ = D + 50;
  for (const [cx, tint, ph] of [
    [A + 36, PAL.bannerBlue, 0.2],
    [MID_X - 2, PAL.creamCloth, 0.8],
    [B - 30, PAL.bannerBlue, 1.4],
  ]) {
    clampBox(g, cx - 16, valRodY, D + 49, cx + 16, valRodY + 1, valOuterZ, P.ironMetal, MAT_IRON);
    for (const du of [-14, 0, 14]) {
      g.set(cx + du, valRodY, valOuterZ, PAL.bronze, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [cx + 0.5, valRodY - (valH * 0.5) / VS, valOuterZ + 1.05],
      rotation: [0, 0, 0],
      size: [r4(valW), r4(valH)],
      tint,
      pin: 'top',
      kind: 'awning',
      amplitude: 0.08,
      phase: ph,
    });
  }

  // Rear relay pennant on iron crossbar mounted cleanly on solid central rear pier (width = 10 * VS -> exact ±4 vox)
  const rearBanW = 10 * VS;
  const rearBanH = 22 * VS;
  const rearRodY = PLATE - 11;
  const rearBarOuterZ = C - 5;
  clampBox(g, MID_X - 5, rearRodY, rearBarOuterZ, MID_X + 5, rearRodY + 1, C - 4, P.ironMetal, MAT_IRON);
  clampBox(g, MID_X - 4, rearRodY, rearBarOuterZ, MID_X - 4, rearRodY + 1, C, P.ironMetal, MAT_IRON);
  clampBox(g, MID_X + 4, rearRodY, rearBarOuterZ, MID_X + 4, rearRodY + 1, C, P.ironMetal, MAT_IRON);
  for (const du of [-4, 0, 4]) {
    g.set(MID_X + du, rearRodY, rearBarOuterZ, PAL.bronze, MAT_BRASS);
  }
  clothSpecs.push({
    pos: [MID_X + 0.5, rearRodY - (rearBanH * 0.5) / VS, rearBarOuterZ + 0.05],
    rotation: [0, Math.PI, 0],
    size: [r4(rearBanW), r4(rearBanH)],
    tint: PAL.bannerBlue,
    pin: 'top',
    kind: 'bunting',
    amplitude: 0.09,
    phase: 1.9,
  });

  // =========================================================================
  // 5. WEST (-X) DUTY-OFFICE WARMING STOVE, TRUE HOLLOW FLUE, WOODSHED & MAIL BAY
  // =========================================================================
  clampBox(g, A - 10, GRADE + 4, 54, A + 8, PLATE - 6, 76, P.chimneyZY, MAT_STONE);
  clampBox(g, A - 8, PLATE - 5, 57, A + 4, 138, 73, P.chimneyZY, MAT_STONE);
  for (const cy of [GRADE + 24, GRADE + 48, PLATE - 8]) {
    clampBox(g, A - 11, cy, 53, A - 9, cy + 2, 77, P.quoinZY, MAT_ASHLAR);
  }
  clampBox(g, A - 10, 138, 55, A + 6, 141, 75, P.quoinXY, MAT_ASHLAR);
  clampBox(g, A - 8, 142, 57, A + 4, 144, 73, P.ironMetal, MAT_FORGED);
  // Carve open warming-stove firebox & TRUE HOLLOW FLUE straight to sky via clearBox!
  g.clearBox(A - 4, GRADE + 8, 60, A + 9, GRADE + 24, 70);
  g.clearBox(A - 5, GRADE + 16, 62, A + 1, 146, 68);
  clampBox(g, A - 3, GRADE + 6, 62, A + 3, GRADE + 9, 68, PAL.emberGlow, MAT_LAMP);
  clampBox(g, A + 4, GRADE + 25, 58, A + 10, GRADE + 27, 72, P.ironMetal, MAT_FORGED);

  // North-West covered firewood rack shed
  clampBox(g, A - 10, GRADE + 3, C + 4, A - 8, GRADE + 24, C + 6, P.timberDarkZY, MAT_TIMBER);
  clampBox(g, A - 10, GRADE + 3, 49, A - 8, GRADE + 24, 51, P.timberDarkZY, MAT_TIMBER);
  clampBox(g, A - 9, GRADE + 4, C + 7, A - 2, GRADE + 18, 48, P.plankDarkZY, MAT_TIMBER);
  for (let fy = GRADE + 6; fy <= GRADE + 16; fy += 4) {
    clampBox(g, A - 10, fy, C + 8, A - 9, fy + 1, 47, P.plankXY, MAT_TIMBER);
  }
  for (let dx = 0; dx <= 10; dx += 1) {
    const cy = GRADE + 26 - Math.floor((dx * 4) / 10);
    clampBox(g, A - dx, cy, C + 3, A - dx, cy + 1, 52, dx % 3 === 0 ? P.slateDarkXZ : P.slateXZ, MAT_TILE);
  }

  // South-West sheltered mail dispatch box, parcel bench & wall lantern
  clampBox(g, A - 8, GRADE + 3, 79, A - 1, GRADE + 14, 92, P.timberDarkZY, MAT_TIMBER);
  clampBox(g, A - 9, GRADE + 15, 78, A - 1, GRADE + 16, 93, P.plankXY, MAT_TIMBER);
  clampBox(g, A - 7, GRADE + 17, 81, A - 2, GRADE + 23, 89, P.bannerBlueCloth, MAT_FABRIC);
  clampBox(g, A - 8, GRADE + 20, 83, A - 7, GRADE + 21, 87, P.bronzeMetal, MAT_BRASS);
  for (let dx = 0; dx <= 9; dx += 1) {
    const cy = GRADE + 26 - Math.floor((dx * 3) / 9);
    clampBox(g, A - dx, cy, 77, A - dx, cy + 1, 95, dx % 3 === 0 ? P.slateDarkXZ : P.slateXZ, MAT_TILE);
  }
  clampBox(g, A - 6, GRADE + 54, 86, A, GRADE + 55, 86, P.ironMetal, MAT_IRON);
  addLantern(g, A - 6, GRADE + 46, 86, P, GRADE + 54);
  for (let tz = C + 6; tz <= D - 6; tz += 10) {
    clampBox(g, A - 4, PLATE - 3, tz - 1, A - 1, PLATE - 1, tz + 1, P.timberDarkZY, MAT_TIMBER);
  }

  // =========================================================================
  // 6. EAST (+X) HAY & HARNESS TACK BARN + DRY WATERTIGHT HORSE WATERING TROUGH
  // =========================================================================
  clampBox(g, B + 1, GRADE + 3, 40, B + 28, GRADE + 4, 98, P.plinthXZ, MAT_STONE);
  clampBox(g, B + 1, GRADE + 5, 40, B + 26, GRADE + 44, 98, P.plankDarkZY, MAT_TIMBER);
  g.clearBox(B + 1, GRADE + 5, 44, B + 22, GRADE + 40, 94);
  g.clearBox(B + 6, GRADE + 5, 92, B + 20, GRADE + 34, 100);
  g.clearBox(B - 5, GRADE + 5, 58, B + 4, GRADE + 36, 78);
  for (let dx = 0; dx <= 28; dx += 1) {
    const cy = GRADE + 54 - Math.floor((dx * 12) / 28);
    clampBox(g, B + dx, cy, 38, B + dx, cy + 2, 100, dx % 4 === 0 ? P.slateDarkXZ : P.slateXZ, MAT_TILE);
  }
  clampBox(g, B + 4, GRADE + 5, 46, B + 18, GRADE + 16, 60, P.hayThatch, MAT_THATCH);
  clampBox(g, B + 6, GRADE + 17, 48, B + 16, GRADE + 24, 58, P.hayThatch, MAT_THATCH);
  clampBox(g, B + 14, GRADE + 5, 74, B + 20, GRADE + 18, 86, P.timberZY, MAT_TIMBER);
  addRelayWindowX(g, 60, 76, GRADE + 18, GRADE + 34, B + 26, 1, P, glassSpecs);

  // DRY-MASONRY CLOSED-SHELL STONE HORSE WATERING TROUGH (ZERO STATIC WATER VOXELS!)
  // Outer stone shell: x = 136..176, z = 118..134, y = 17..28; coping rim at y = 28..29
  clampBox(g, B - 30, GRADE + 3, D + 14, B + 10, GRADE + 14, D + 30, P.bluestoneXY, MAT_STONE);
  clampBox(g, B - 31, GRADE + 14, D + 13, B + 11, GRADE + 15, D + 31, P.quoinXZ, MAT_ASHLAR);
  // Watertight dry inner cavity via clearBox (solid 4-vox bottom y = 17..20, 4-vox walls, dry air y = 21..29)
  g.clearBox(B - 26, GRADE + 7, D + 18, B + 6, GRADE + 16, D + 26);
  // Carved stone water spout pillar & bronze faucet feeding trough from North rim (x = 154..158, z = 114..119)
  clampBox(g, B - 12, GRADE + 3, D + 10, B - 8, GRADE + 21, D + 14, P.quoinXY, MAT_ASHLAR);
  clampBox(g, B - 11, GRADE + 18, D + 14, B - 9, GRADE + 19, D + 19, P.bronzeMetal, MAT_BRASS);
  // Wrought-iron hitching ring post beside horse trough
  clampBox(g, B + 14, GRADE + 3, D + 20, B + 16, GRADE + 20, D + 22, P.timberDarkXY, MAT_TIMBER);
  clampBox(g, B + 13, GRADE + 16, D + 19, B + 17, GRADE + 19, D + 23, P.ironMetal, MAT_IRON);

  // =========================================================================
  // 7. SEMANTIC PITCHED SLATE GABLE ROOF & ROOFTOP CLOCK / VENTILATION CUPOLA
  // =========================================================================
  buildSemanticGableRoof(g, { x0: A, x1: B, z0: C, z1: D, plate: PLATE, rise: RISE, over: 6, P });
  for (let rx = A - 2; rx <= B + 2; rx += 8) {
    clampBox(g, rx - 1, PLATE - 3, C - 5, rx + 1, PLATE - 1, C - 1, P.timberDarkXY, MAT_TIMBER);
  }
  clampBox(g, A - 1, PLATE + 12, C + 12, A, PLATE + 14, D - 12, P.timberZY, MAT_TIMBER);
  clampBox(g, B, PLATE + 12, C + 12, B + 1, PLATE + 14, D - 12, P.timberZY, MAT_TIMBER);

  // Rooftop Ventilated Station Clock Cupola (weathervane is separable kinetic submesh)
  const CUP_X0 = MID_X - 14;
  const CUP_X1 = MID_X + 14;
  const CUP_Z0 = 54;
  const CUP_Z1 = 78;
  const CUP_Y0 = RIDGE_Y - 4;
  const CUP_Y1 = RIDGE_Y + 18;
  clampBox(g, CUP_X0, CUP_Y0, CUP_Z0, CUP_X1, CUP_Y1, CUP_Z1, P.timberXY, MAT_TIMBER);
  g.clearBox(CUP_X0 + 3, CUP_Y0 + 3, CUP_Z0 + 3, CUP_X1 - 3, CUP_Y1 - 2, CUP_Z1 - 3);
  addRelayWindowZ(g, MID_X - 7, MID_X + 7, CUP_Y0 + 5, CUP_Y1 - 3, CUP_Z1, 1, P, glassSpecs);
  addRelayWindowZ(g, MID_X - 7, MID_X + 7, CUP_Y0 + 5, CUP_Y1 - 3, CUP_Z0, -1, P, glassSpecs);
  buildSemanticHipRoof(g, { x0: CUP_X0, x1: CUP_X1, z0: CUP_Z0, z1: CUP_Z1, plate: CUP_Y1, rise: 12, over: 4, P });
  // Base pedestal for separable rooftop weathervane
  clampBox(g, MID_X - 1, CUP_Y1 + 11, 65, MID_X + 1, CUP_Y1 + 14, 67, P.bronzeMetal, MAT_BRASS);

  // =========================================================================
  // 8. RECESSED GLAZED WINDOWS ON ALL 4 FACADES (14 glassPanes) & INTERIOR PROPS
  // =========================================================================
  addRelayWindowZ(g, A + 12, A + 26, GRADE + 26, GRADE + 48, C, -1, P, glassSpecs);
  addRelayWindowZ(g, MID_X - 24, MID_X - 10, GRADE + 26, GRADE + 48, C, -1, P, glassSpecs);
  addRelayWindowZ(g, MID_X + 10, MID_X + 24, GRADE + 26, GRADE + 48, C, -1, P, glassSpecs);
  addRelayWindowZ(g, B - 26, B - 12, GRADE + 26, GRADE + 48, C, -1, P, glassSpecs);
  addRelayWindowZ(g, A + 12, A + 26, GRADE + 50, GRADE + 66, D, 1, P, glassSpecs);
  addRelayWindowZ(g, B - 26, B - 12, GRADE + 50, GRADE + 66, D, 1, P, glassSpecs);
  addRelayWindowX(g, C + 8, C + 22, GRADE + 28, GRADE + 48, A, -1, P, glassSpecs);
  addRelayWindowX(g, D - 22, D - 8, GRADE + 28, GRADE + 48, A, -1, P, glassSpecs);
  addRelayWindowX(g, C + 10, C + 22, GRADE + 54, GRADE + 68, A, -1, P, glassSpecs);
  addRelayWindowX(g, D - 22, D - 10, GRADE + 54, GRADE + 68, A, -1, P, glassSpecs);
  addRelayWindowX(g, 58, 74, GRADE + 56, GRADE + 70, B, 1, P, glassSpecs);

  // Interior Waiting Colonnade Oak Benches, Waybill Counter & Iron-Bound Strongbox (20 slots)
  clampBox(g, A + 68, GRADE + 5, C + 10, B - 16, GRADE + 11, C + 18, P.plankDarkXY, MAT_TIMBER);
  clampBox(g, A + 68, GRADE + 12, C + 10, B - 16, GRADE + 18, C + 12, P.timberXY, MAT_TIMBER);
  clampBox(g, A + 34, GRADE + 5, C + 12, A + 50, GRADE + 17, C + 26, P.timberXY, MAT_TIMBER);
  clampBox(g, A + 33, GRADE + 18, C + 11, A + 51, GRADE + 19, C + 27, P.plankXY, MAT_TIMBER);
  // Iron-bound waybill strongbox inside ticket office
  clampBox(g, A + 46, GRADE + 5, C + 28, A + 54, GRADE + 15, C + 38, P.timberDarkZY, MAT_TIMBER);
  clampBox(g, A + 46, GRADE + 9, C + 28, A + 54, GRADE + 10, C + 38, P.ironMetal, MAT_IRON);
  clampBox(g, A + 45, GRADE + 10, C + 32, A + 46, GRADE + 12, C + 34, P.bronzeMetal, MAT_BRASS);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupiedBounds(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - occ.minVY) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY = gs.face === 'front' ? 0 : gs.face === 'rear' ? Math.PI : gs.face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;
      return Object.freeze({
        position: Object.freeze([lx(vx), ly(gs.v), lz(vz)]),
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze([...gs.size]),
        tint: gs.tint,
      });
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs) =>
      Object.freeze({
        position: Object.freeze([lx(cs.pos[0]), ly(cs.pos[1]), lz(cs.pos[2])]),
        rotation: Object.freeze(cs.rotation.map(r4)),
        size: Object.freeze([...cs.size]),
        tint: cs.tint,
        pin: cs.pin,
        kind: cs.kind,
        amplitude: cs.amplitude,
        phase: cs.phase,
      })
    )
  );

  // Separable kinetic submeshes
  const doorBuilt = buildKineticSubmesh(
    DOOR_NODE,
    buildDoorLeafGrid(P),
    [A + 20, GRADE + 5, D - 2],
    A + 20,
    GRADE + 5,
    D - 1,
    occ,
    lodLevel,
    ctx
  );
  const signBuilt = buildKineticSubmesh(
    SIGN_NODE,
    buildCoachSignboardGrid(P),
    [A - 5, PLATE - 27, D + 43],
    A + 2.5,
    PLATE - 14,
    D + 45,
    occ,
    lodLevel,
    ctx
  );
  const vaneBuilt = buildKineticSubmesh(
    VANE_NODE,
    buildWeathervaneGrid(P),
    [MID_X - 6, CUP_Y1 + 14, 64],
    MID_X + 0.5,
    CUP_Y1 + 14,
    66.5,
    occ,
    lodLevel,
    ctx
  );

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: doorBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[1], pivot: signBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[2], pivot: vaneBuilt.pivotWorld }),
  ]);

  const effectiveCtx = { ...ctx, lodLevel, inspectGrid: undefined };
  const h = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    fluidSources,
  });

  // Expand handle.bounds.max.y to include rooftop kinetic weathervane peak (Skill 24 v2.15)
  const vaneTopWorldY = r4((CUP_Y1 + 25 - occ.minVY) * VS);
  if (h.bounds?.max && vaneTopWorldY > h.bounds.max.y) {
    const expanded = {
      min: { ...h.bounds.min },
      max: { ...h.bounds.max, y: vaneTopWorldY },
    };
    h.bounds = expanded;
    if (h.object3D) h.object3D.bounds = expanded;
  }

  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(doorBuilt.node, signBuilt.node, vaneBuilt.node);
    h.object3D.getObjectByName = (name) => {
      if (!name) return null;
      if (h.object3D.name === name) return h.object3D;
      return h.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  h.groundOffsetY = 0;
  h.entryId = entryId;
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = runtimeKineticParts;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  h.paletteAccentHex = shadeColorHex(PAL.slate, 0.96);
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = 'enterable';
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0]))
    ? args[0]
    : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    handle.roomKit = roomKit;
    handle.spec = spec;
    handle.moduleMeta = moduleMeta;
    handle.frontageSpec = frontageSpec;
    handle.atomicSpec = atomicSpec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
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
