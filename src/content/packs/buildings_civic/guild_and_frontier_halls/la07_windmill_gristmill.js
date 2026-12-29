/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la07_windmill_gristmill.js
 * Skill 15 Mastercraft standalone building module for LA07 Guild and Frontier Halls:
 * c6_guild_stone_windmill_gristmill (风车磨坊 / Stone Windmill Gristmill).
 *
 * Architectural Program:
 * - Grounded stepped dressed-stone plinth (y = 0..11, 0.75m) with moss-weathered base courses.
 * - 3-story tapering octagonal stone-base and timber-framed gristmill tower (west-center):
 *   - Story 1 (y = 12..62): Flour-sack reception hall with clear arched portal (>= 2.5m x 3.2m),
 *     central upright oak drive shaft, flour barrels, linen sacks, and carved oak staircase.
 *   - Story 2 (y = 65..107): Carved millstone grinding chamber with octagonal oak tun, grooved
 *     granite bedstone and runner stone, suspended grain hopper, millstone jib crane, and stairs.
 *   - Story 3 (y = 110..148): Wooden gear-crown loft with horizontal windshaft, spoked brake wheel,
 *     horizontal wallower crown gear, sack-hoist drum, and cantilevered reefing gallery balcony.
 *   - Timber shingled ogee cap (y = 148..195) with rear tailpole assembly and front forged-iron
 *     windshaft hub carrying four dramatic 45-degree stepped timber-lattice wind sails fitted with
 *     woven sailcloth panels (clothParts).
 * - Flanking 2-story arched flour-loading stone annex (east) with covered front sack-delivery
 *   porch, east cart-loading canopy, lucarne sack-hoist gable, stone chimney flue, and leaded
 *   mullioned windows (glassPanes).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_guild_stone_windmill_gristmill';

const VOXEL = 1 / 16; // 0.0625m architectural precision
const DIM_X = 236;
const DIM_Y = 204;
const DIM_Z = 136;

const GRADE = 12; // 0.75m grounded stone plinth

// Main octagonal windmill tower center and radii
const TOWER_CX = 66;
const TOWER_CZ = 68;
const R_BASE = 44; // Story 1 outer half-width -> x = 22..110, z = 24..112
const R_MID_LO = 41; // Story 2 lower taper
const R_MID_HI = 38; // Story 2 upper taper
const R_TOP = 35; // Story 3 timber drum

// East flour-loading annex bounds
const ANNEX_X0 = 104;
const ANNEX_X1 = 206;
const ANNEX_Z0 = 28;
const ANNEX_Z1 = 94;

// Front covered sack-delivery porch & east cart dock
const PORCH_X0 = 118;
const PORCH_X1 = 204;
const PORCH_Z0 = 94;
const PORCH_Z1 = 118;

const DOCK_X0 = 206;
const DOCK_X1 = 228;
const DOCK_Z0 = 40;
const DOCK_Z1 = 84;

const PLATE_Y = 108;

// Windshaft hub on front of timber cap
const HUB_X = TOWER_CX;
const HUB_Y = 149;
const HUB_Z = 116;

const MAT_METAL = 'forged_metal';
const MAT_GLASS = 'glass';
const MAT_LAMP = 'emissive_rune';

export const facadePlan = Object.freeze({
  a: 22,
  b: 206,
  c: 24,
  d: 112,
  grade: GRADE,
  plate: PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([3.1875, 2.6875, 2.4375]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_flour_hall',
      name: 'Ground Flour-Sack Reception Hall',
      story: 1,
      floorY: 0.75,
      ceilingY: 3.9375,
      boundsVoxels: Object.freeze({ x0: 28, x1: 104, y0: 12, y1: 62, z0: 30, z1: 106 }),
    }),
    Object.freeze({
      id: 'annex_loading_hall',
      name: 'East Arched Flour-Loading Annex Hall',
      story: 1,
      floorY: 0.75,
      ceilingY: 3.9375,
      boundsVoxels: Object.freeze({ x0: 105, x1: 200, y0: 12, y1: 62, z0: 34, z1: 88 }),
    }),
    Object.freeze({
      id: 'millstone_grinding_chamber',
      name: 'Second-Floor Carved Millstone Chamber',
      story: 2,
      floorY: 4.0625,
      ceilingY: 6.75,
      boundsVoxels: Object.freeze({ x0: 31, x1: 101, y0: 65, y1: 107, z0: 33, z1: 103 }),
    }),
    Object.freeze({
      id: 'annex_grain_hopper_loft',
      name: 'Second-Floor Annex Grain and Hoist Loft',
      story: 2,
      floorY: 4.0625,
      ceilingY: 6.3125,
      boundsVoxels: Object.freeze({ x0: 105, x1: 200, y0: 65, y1: 100, z0: 34, z1: 88 }),
    }),
    Object.freeze({
      id: 'gear_crown_loft',
      name: 'Third-Floor Wooden Gear-Crown Loft',
      story: 3,
      floorY: 6.875,
      ceilingY: 9.3125,
      boundsVoxels: Object.freeze({ x0: 37, x1: 95, y0: 110, y1: 148, z0: 39, z1: 97 }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'mill_stair_story1_to_2',
      kind: 'straight_flight',
      fromStory: 1,
      toStory: 2,
      boundsVoxels: Object.freeze({ x0: 36, x1: 50, y0: 12, y1: 65, z0: 38, z1: 72 }),
    }),
    Object.freeze({
      id: 'mill_stair_story2_to_3',
      kind: 'straight_flight',
      fromStory: 2,
      toStory: 3,
      boundsVoxels: Object.freeze({ x0: 78, x1: 92, y0: 65, y1: 110, z0: 40, z1: 70 }),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'mill_front_arched_portal',
      face: 'front',
      story: 1,
      clearWidthMeters: 2.625,
      clearHeightMeters: 3.3125,
      boundsVoxels: Object.freeze({ x0: 45, x1: 86, y0: 12, y1: 64, z0: 105, z1: 114 }),
    }),
    Object.freeze({
      id: 'annex_front_loading_arch',
      face: 'front',
      story: 1,
      clearWidthMeters: 2.625,
      clearHeightMeters: 2.75,
      boundsVoxels: Object.freeze({ x0: 138, x1: 179, y0: 12, y1: 55, z0: 88, z1: 97 }),
    }),
    Object.freeze({
      id: 'annex_east_cart_arch',
      face: 'right',
      story: 1,
      clearWidthMeters: 2.5,
      clearHeightMeters: 2.6875,
      boundsVoxels: Object.freeze({ x0: 200, x1: 209, y0: 12, y1: 54, z0: 42, z1: 81 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '风车磨坊',
  nameEn: 'Stone Windmill Gristmill',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'windmill_gristmill',
  polityId: 'concord_emerald_bough',
  stories: 3,
  footprintW: 14.5,
  footprintD: 8.0,
  heightM: 12.25,
  doorClearWidthM: 2.625,
  doorClearHeightM: 3.3125,
  voxelSizeMeters: VOXEL,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
});

function inOctagon(dx, dz, r) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= r && az <= r && ax + az <= Math.round(r * 1.42);
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function safeBox(g, x0, y0, z0, x1, y1, z1, col, mat) {
  const ax = clamp(Math.min(x0, x1), 0, g.dimX - 1);
  const bx = clamp(Math.max(x0, x1), 0, g.dimX - 1);
  const ay = clamp(Math.min(y0, y1), 0, g.dimY - 1);
  const by = clamp(Math.max(y0, y1), 0, g.dimY - 1);
  const az = clamp(Math.min(z0, z1), 0, g.dimZ - 1);
  const bz = clamp(Math.max(z0, z1), 0, g.dimZ - 1);
  g.box(ax, ay, az, bx, by, bz, col, mat);
}

function makePainters() {
  return {
    plinthDark: paint('ashlar', 0x484d47, { courseH: 16, blockW: 36, mortar: false, variance: 0.015 }),
    plinthMid: 0x5c615b,
    plinthCap: 0x737870,
    mossPlinth: 0x547049,
    mossDark: 0x3b5734,
    stoneAshlar: paint('ashlar', 0xd6cfc0, { courseH: 18, blockW: 40, mortar: false, variance: 0.015 }),
    stoneFlat: 0xd6cfc0,
    stoneWarm: 0xe6e0d0,
    stoneShadow: 0xbcb5a4,
    plaster: paint('plaster', 0xe6e0d0, { variance: 0.015 }),
    plasterMid: 0xc9c2b0,
    quoin: 0x8b9188,
    quoinDark: 0x6f756d,
    cornice: 0x9ea39b,
    millstoneLight: 0x949990,
    millstoneDark: 0x656b63,
    timber: paint('timber', 0x5e442e, { plankW: 10, plankLen: 44, variance: 0.02 }),
    timberFlat: 0x5e442e,
    timberDark: 0x453120,
    timberLight: 0x7d5d3f,
    plankA: 0xbfa37c,
    plankB: 0x997f5c,
    floorStoneA: 0x8c8a80,
    floorStoneB: 0x73756c,
    shingle: paint('tile', 0x5c4738, { courseH: 14, blockW: 28, mortar: false, variance: 0.015 }),
    shingleAlt: 0x705745,
    roofRidge: 0x8f7258,
    shutter: 0x466b53,
    shutterDark: 0x324f3c,
    awningGreen: 0x4a7556,
    awningCream: 0xf0ead8,
    sailCanvas: 0xefe7d4,
    sailHem: 0xd9ceb6,
    sackLinen: 0xf2ece0,
    sackShadow: 0xd4cab8,
    grainBarrel: 0xd9b36c,
    wheatGold: 0xe3be66,
    foliage: 0x4f8547,
    foliageDark: 0x345c2e,
    iron: 0x30332f,
    ironBright: 0x4d524c,
    brass: paint('metal', 0xb3914d),
    brassFlat: 0xb3914d,
    glass: 0x93c4d1,
    glassWarm: 0xffd07a,
    lamp: 0xffc754,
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
        if (g.get(x, y, z) !== 0) {
          if (x < minVX) minVX = x;
          if (y < minVY) minVY = y;
          if (z < minVZ) minVZ = z;
          if (x > maxVX) maxVX = x;
          if (y > maxVY) maxVY = y;
          if (z > maxVZ) maxVZ = z;
        }
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function buildGroundedPlinth(g, P) {
  // 1. Octagonal tower plinth (y = 0..11) with stepped batter
  for (let y = 0; y < GRADE; y += 1) {
    const r = y < 4 ? R_BASE + 6 : y < 9 ? R_BASE + 4 : R_BASE + 2;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (!inOctagon(dx, dz, r)) continue;
        const x = TOWER_CX + dx;
        const z = TOWER_CZ + dz;
        const outer = !inOctagon(dx, dz, r - 2);
        const col =
          y === GRADE - 1
            ? P.plinthCap
            : outer && y < 4 && (x + z) % 7 === 0
              ? P.mossPlinth
              : outer
                ? P.plinthDark
                : P.plinthMid;
        g.set(x, y, z, typeof col === 'function' ? col(x, y, z) : col);
      }
    }
  }

  // 2. West millstone display plinth & buttress footing reaching x = 6
  safeBox(g, 6, 0, 52, 22, 4, 84, P.plinthDark);
  safeBox(g, 8, 5, 54, 22, 10, 82, P.plinthMid);
  safeBox(g, 8, 11, 54, 22, 11, 82, P.plinthCap);

  // 3. East annex & covered front porch grounded foundation (y = 0..11)
  safeBox(g, ANNEX_X0 - 4, 0, ANNEX_Z0 - 4, ANNEX_X1 + 4, 4, ANNEX_Z1 + 4, P.plinthDark);
  safeBox(g, ANNEX_X0 - 2, 5, ANNEX_Z0 - 2, ANNEX_X1 + 2, 10, ANNEX_Z1 + 2, P.plinthMid);
  safeBox(g, ANNEX_X0 - 2, 11, ANNEX_Z0 - 2, ANNEX_X1 + 2, 11, ANNEX_Z1 + 2, P.plinthCap);

  // Covered front delivery porch deck (z = 94..120)
  safeBox(g, PORCH_X0 - 2, 0, PORCH_Z0, PORCH_X1 + 2, 4, PORCH_Z1 + 2, P.plinthDark);
  safeBox(g, PORCH_X0, 5, PORCH_Z0, PORCH_X1, 10, PORCH_Z1, P.plinthMid);
  safeBox(g, PORCH_X0, 11, PORCH_Z0, PORCH_X1, 11, PORCH_Z1, P.plinthCap);

  // Front porch wide stone approach steps (z = 119..128)
  for (let s = 0; s < 4; s += 1) {
    const z0 = PORCH_Z1 + 1 + s * 2;
    const h = GRADE - 1 - s * 3;
    safeBox(g, 134, 0, z0, 186, Math.max(1, h), z0 + 1, s === 0 ? P.plinthCap : P.plinthMid);
  }

  // Front tower portal approach steps (z = 113..126)
  for (let s = 0; s < 4; s += 1) {
    const z0 = 115 + s * 3;
    const h = GRADE - 1 - s * 3;
    safeBox(g, 42, 0, z0, 90, Math.max(1, h), z0 + 2, s === 0 ? P.plinthCap : P.plinthMid);
  }

  // East cart-loading dock plinth (x = 206..230)
  safeBox(g, DOCK_X0, 0, DOCK_Z0 - 2, DOCK_X1 + 2, 4, DOCK_Z1 + 2, P.plinthDark);
  safeBox(g, DOCK_X0, 5, DOCK_Z0, DOCK_X1, 10, DOCK_Z1, P.plinthMid);
  safeBox(g, DOCK_X0, 11, DOCK_Z0, DOCK_X1, 11, DOCK_Z1, P.plinthCap);

  // East dock stepped ramp down to grade y = 0 at x = 229..232
  safeBox(g, 229, 0, 50, 230, 7, 74, P.plinthMid);
  safeBox(g, 231, 0, 50, 232, 3, 74, P.plinthDark);

  // Rear moss-weathered stone drain curb & buttress pads (z = 12..24)
  for (const bx of [52, 80, 124, 156, 188]) {
    safeBox(g, bx - 4, 0, 16, bx + 4, 5, 26, P.plinthDark);
    safeBox(g, bx - 3, 6, 18, bx + 3, 11, 26, P.plinthCap);
  }

  // Ground-floor checkered stone floor inside tower & annex (y = 11)
  for (let z = 30; z <= 106; z += 1) {
    for (let x = 28; x <= 104; x += 1) {
      if (!inOctagon(x - TOWER_CX, z - TOWER_CZ, R_BASE - 5)) continue;
      const checker = ((Math.floor(x / 6) + Math.floor(z / 6)) & 1) === 0;
      g.set(x, 11, z, checker ? P.floorStoneA : P.floorStoneB);
    }
  }
  for (let z = ANNEX_Z0 + 5; z <= ANNEX_Z1 - 5; z += 1) {
    for (let x = ANNEX_X0; x <= ANNEX_X1 - 5; x += 1) {
      const checker = ((Math.floor(x / 6) + Math.floor(z / 6)) & 1) === 0;
      g.set(x, 11, z, checker ? P.floorStoneA : P.floorStoneB);
    }
  }
}

function stampOctagonShell(g, y0, y1, rOuter, wallThick, colFn, edgeColFn) {
  const rInner = rOuter - wallThick;
  for (let y = y0; y <= y1; y += 1) {
    for (let dz = -rOuter; dz <= rOuter; dz += 1) {
      for (let dx = -rOuter; dx <= rOuter; dx += 1) {
        if (!inOctagon(dx, dz, rOuter)) continue;
        if (inOctagon(dx, dz, rInner)) continue;
        const x = TOWER_CX + dx;
        const z = TOWER_CZ + dz;
        const isBevelEdge =
          Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1 ||
          Math.abs(dx) + Math.abs(dz) >= Math.round(rOuter * 1.42) - 1;
        const c = isBevelEdge && edgeColFn ? edgeColFn : colFn;
        g.set(x, y, z, typeof c === 'function' ? c(x, y, z) : c);
      }
    }
  }
}

function stampOctagonFloor(g, y0, y1, r, colA, colB) {
  for (let y = y0; y <= y1; y += 1) {
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (!inOctagon(dx, dz, r)) continue;
        const x = TOWER_CX + dx;
        const z = TOWER_CZ + dz;
        const plank = (Math.floor(x / 4) & 1) === 0;
        g.set(x, y, z, plank ? colA : colB);
      }
    }
  }
}

function stampOctagonRing(g, y0, y1, rOuter, rInner, col) {
  for (let y = y0; y <= y1; y += 1) {
    for (let dz = -rOuter; dz <= rOuter; dz += 1) {
      for (let dx = -rOuter; dx <= rOuter; dx += 1) {
        if (!inOctagon(dx, dz, rOuter)) continue;
        if (rInner > 0 && inOctagon(dx, dz, rInner)) continue;
        const x = TOWER_CX + dx;
        const z = TOWER_CZ + dz;
        g.set(x, y, z, typeof col === 'function' ? col(x, y, z) : col);
      }
    }
  }
}

function stampMullionedWindow(g, face, plane, uCenter, vBottom, halfW, height, P, glassSpecs, withShutters = true) {
  const wf = wallFrame(g, face, plane);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;

  // Clear opening through wall
  for (let u = uCenter - halfW; u <= uCenter + halfW; u += 1) {
    const du = u - uCenter;
    const archExtra = Math.round(Math.sqrt(Math.max(0, halfW * halfW - du * du)) * 0.35);
    const vTop = vBottom + height + archExtra;
    for (let v = vBottom; v <= vTop; v += 1) {
      for (let d = -7; d <= 2; d += 1) {
        const x = side ? plane + sign * d : u;
        const z = side ? u : plane + sign * d;
        if (x >= 0 && x < g.dimX && v >= 0 && v < g.dimY && z >= 0 && z < g.dimZ) {
          g.clear(x, v, z);
        }
      }
    }
  }

  // Stone surround jambs & projecting sill (3 voxels out)
  wf(uCenter - halfW - 3, vBottom - 3, -2, uCenter + halfW + 3, vBottom - 1, 3, P.cornice);
  wf(uCenter - halfW - 2, vBottom - 5, 0, uCenter - halfW, vBottom - 4, 2, P.quoin);
  wf(uCenter + halfW, vBottom - 5, 0, uCenter + halfW + 2, vBottom - 4, 2, P.quoin);
  wf(uCenter - halfW - 2, vBottom, -2, uCenter - halfW - 1, vBottom + height + 1, 2, P.quoin);
  wf(uCenter + halfW + 1, vBottom, -2, uCenter + halfW + 2, vBottom + height + 1, 2, P.quoin);

  // Hood mold / relieving arch above
  for (let du = -halfW - 2; du <= halfW + 2; du += 1) {
    const archY = vBottom + height + Math.round(Math.sqrt(Math.max(0, (halfW + 2) ** 2 - du * du)) * 0.35);
    const isKey = Math.abs(du) <= 1;
    wf(uCenter + du, archY + 1, -1, uCenter + du, archY + (isKey ? 4 : 2), isKey ? 3 : 2, isKey ? P.cornice : P.quoin);
  }

  // Recessed emissive leaded glass + timber mullions
  wf(uCenter - halfW, vBottom, -3, uCenter + halfW, vBottom + height, -3, P.glassWarm, MAT_GLASS);
  wf(uCenter, vBottom, -2, uCenter, vBottom + height + 2, -1, P.timberDark);
  const midV = vBottom + Math.round(height * 0.52);
  wf(uCenter - halfW, midV, -2, uCenter + halfW, midV + 1, -1, P.timberDark);

  // Emerald Bough timber shutters flanking the window
  if (withShutters) {
    const sw = Math.min(5, Math.max(4, Math.floor(halfW * 0.7)));
    for (const s of [-1, 1]) {
      const su0 = s < 0 ? uCenter - halfW - 2 - sw : uCenter + halfW + 3;
      const su1 = s < 0 ? uCenter - halfW - 3 : uCenter + halfW + 2 + sw;
      wf(su0, vBottom, 1, su1, vBottom + height - 1, 2, P.shutter);
      wf(su0, vBottom + 2, 3, su1, vBottom + 3, 3, P.timberDark);
      wf(su0, vBottom + height - 4, 3, su1, vBottom + height - 3, 3, P.timberDark);
      // Forged iron strap hinges
      wf(s < 0 ? su1 - 2 : su0, vBottom + 3, 3, s < 0 ? su1 + 1 : su0 + 2, vBottom + 3, 3, P.iron, MAT_METAL);
    }
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBottom + height * 0.5,
    d: -2.5,
    size: [+(halfW * 2 * VOXEL).toFixed(3), +(height * VOXEL).toFixed(3)],
    tint: P.glass,
  });
}

function buildTowerShaft(g, P, glassSpecs) {
  // Story 1: Solid dressed-ashlar octagonal stone base (y = 12..62, R = 44)
  stampOctagonShell(g, 12, 62, R_BASE, 6, P.stoneAshlar, P.quoin);

  // Projecting stone water-table & stringcourse bands at y = 26..28, y = 44..45, and y = 61..64
  stampOctagonRing(g, 26, 27, R_BASE + 2, R_BASE - 1, P.quoin);
  stampOctagonRing(g, 44, 45, R_BASE + 2, R_BASE - 1, P.quoin);
  stampOctagonRing(g, 61, 64, R_BASE + 3, R_BASE - 5, P.cornice);

  // Story 2: Tapering octagonal stone-and-plaster millstone drum (y = 65..107)
  // Lower taper (y = 65..86, R = 41)
  stampOctagonShell(g, 65, 86, R_MID_LO, 6, P.plaster, P.quoin);
  stampOctagonRing(g, 85, 87, R_MID_LO + 2, R_MID_LO - 1, P.cornice);
  // Upper taper (y = 88..107, R = 38)
  stampOctagonShell(g, 88, 107, R_MID_HI, 6, P.plaster, P.timberDark);

  // Timber framing vertical ribs and diagonal braces on Story 2 cardinal & bevel corners
  for (let y = 65; y <= 107; y += 1) {
    const r = y <= 86 ? R_MID_LO : R_MID_HI;
    for (const s of [-1, 1]) {
      const edge = Math.round(r * 0.42);
      // Cardinal framing posts protruding 2 voxels
      safeBox(g, TOWER_CX + s * edge - 1, y, TOWER_CZ + r, TOWER_CX + s * edge + 1, y, TOWER_CZ + r + 2, P.timberDark);
      safeBox(g, TOWER_CX + s * edge - 1, y, TOWER_CZ - r - 2, TOWER_CX + s * edge + 1, y, TOWER_CZ - r, P.timberDark);
      safeBox(g, TOWER_CX - r - 2, y, TOWER_CZ + s * edge - 1, TOWER_CX - r, y, TOWER_CZ + s * edge + 1, P.timberDark);
      safeBox(g, TOWER_CX + r, y, TOWER_CZ + s * edge - 1, TOWER_CX + r + 2, y, TOWER_CZ + s * edge + 1, P.timberDark);
    }
  }

  // Octagonal corner stone quoins on Story 1 (protruding 2 voxels in alternating long-and-short courses)
  for (let y = 12; y <= 60; y += 1) {
    const longCourse = (Math.floor((y - 12) / 5) & 1) === 0;
    const span = longCourse ? 5 : 3;
    const cornerOff = Math.round(R_BASE * 0.42);
    for (const s of [-1, 1]) {
      // Front & rear corners
      safeBox(g, TOWER_CX + s * cornerOff - span, y, TOWER_CZ + R_BASE, TOWER_CX + s * cornerOff + span, y, TOWER_CZ + R_BASE + 2, P.quoin);
      safeBox(g, TOWER_CX + s * cornerOff - span, y, TOWER_CZ - R_BASE - 2, TOWER_CX + s * cornerOff + span, y, TOWER_CZ - R_BASE, P.quoin);
      // West corners
      safeBox(g, TOWER_CX - R_BASE - 2, y, TOWER_CZ + s * cornerOff - span, TOWER_CX - R_BASE, y, TOWER_CZ + s * cornerOff + span, P.quoin);
    }
  }

  // Story 2 floor (y = 63..64) and Story 3 floor (y = 108..109)
  stampOctagonFloor(g, 63, 64, R_BASE - 5, P.plankA, P.plankB);
  stampOctagonFloor(g, 108, 109, R_MID_HI - 5, P.plankA, P.plankB);

  // Story 3: Timber-framed gear-crown drum (y = 110..148, R = 35)
  stampOctagonShell(g, 110, 148, R_TOP, 5, P.timber, P.timberDark);
  // Horizontal timber belt & vertical battens around Story 3 drum
  stampOctagonRing(g, 128, 130, R_TOP + 2, R_TOP - 1, P.timberDark);
  stampOctagonRing(g, 146, 150, R_TOP + 3, R_TOP - 3, P.timberDark);

  // Cantilevered Reefing Gallery Balcony at y = 108..111 (R = 45) with knee braces and timber balustrade
  stampOctagonRing(g, 108, 110, R_TOP + 9, R_TOP - 2, P.timberFlat);
  // Balustrade posts & top rail (y = 111..121)
  const rRail = R_TOP + 8;
  stampOctagonRing(g, 119, 121, rRail, rRail - 2, P.timberDark);
  stampOctagonRing(g, 111, 112, rRail, rRail - 2, P.timberLight);
  for (let deg = 0; deg < 360; deg += 15) {
    const rad = (deg * Math.PI) / 180;
    const cosA = Math.cos(rad);
    const sinA = Math.sin(rad);
    // Project onto octagon perimeter
    const scale = Math.min(rRail / Math.max(0.01, Math.abs(cosA)), rRail / Math.max(0.01, Math.abs(sinA)), (rRail * 1.41) / (Math.abs(cosA) + Math.abs(sinA)));
    const px = Math.round(TOWER_CX + cosA * (scale - 1));
    const pz = Math.round(TOWER_CZ + sinA * (scale - 1));
    safeBox(g, px - 1, 111, pz - 1, px + 1, 122, pz + 1, P.timberDark);
    // Angled knee brace supporting gallery down to y = 98
    for (let step = 0; step <= 8; step += 1) {
      const t = step / 8;
      const bx = Math.round(TOWER_CX + cosA * (scale - 1 - t * 7));
      const bz = Math.round(TOWER_CZ + sinA * (scale - 1 - t * 7));
      const by = 107 - step;
      safeBox(g, bx - 1, by, bz - 1, bx + 1, by, bz + 1, P.timberDark);
    }
  }

  // Front Main Arched Entrance Portal (clear >= 2.5m x 3.2m -> x = 45..86, y = 12..64)
  // Clear arch opening through front tower wall (z = 105..114)
  const doorCX = TOWER_CX;
  const doorSpring = 46;
  const doorRadius = 21; // width = 42 voxels = 2.625m, crown = 46 + 21 = 67 -> clear y = 12..64
  for (let x = doorCX - doorRadius; x <= doorCX + doorRadius; x += 1) {
    const dx = x - doorCX;
    const archTop = doorSpring + Math.floor(Math.sqrt(Math.max(0, doorRadius * doorRadius - dx * dx)) * 0.86);
    g.clearBox(x, GRADE, 105, x, Math.min(64, archTop), 116);
  }
  // Recessed oak double-door leaves pinned open inside the jambs so passage is completely unobstructed
  safeBox(g, doorCX - doorRadius, GRADE, 106, doorCX - doorRadius + 2, 54, 111, P.timberDark);
  safeBox(g, doorCX + doorRadius - 2, GRADE, 106, doorCX + doorRadius, 54, 111, P.timberDark);

  // Sculpted masonry stepped piers & multi-course archRing on front portal
  const frontWF = wallFrame(g, 'front', TOWER_CZ + R_BASE);
  steppedPier(frontWF, {
    center: doorCX - doorRadius - 3,
    base: GRADE,
    spring: doorSpring + 2,
    half: 3,
    stone: P.quoin,
    trim: P.cornice,
  });
  steppedPier(frontWF, {
    center: doorCX + doorRadius + 3,
    base: GRADE,
    spring: doorSpring + 2,
    half: 3,
    stone: P.quoin,
    trim: P.cornice,
  });
  archRing(frontWF, {
    center: doorCX,
    spring: doorSpring,
    radius: doorRadius,
    thickness: 5,
    depth: 5,
    stone: P.stoneWarm,
    joint: P.quoinDark,
    key: P.cornice,
  });

  // Forged-iron lanterns flanking front portal
  for (const lx of [doorCX - doorRadius - 5, doorCX + doorRadius + 5]) {
    safeBox(g, lx - 1, 44, 114, lx + 1, 46, 119, P.iron, MAT_METAL);
    safeBox(g, lx - 2, 38, 117, lx + 2, 43, 121, P.iron, MAT_METAL);
    safeBox(g, lx - 1, 39, 118, lx + 1, 42, 120, P.lamp, MAT_LAMP);
  }

  // Front Story 2 twin mullioned windows on tower
  stampMullionedWindow(g, 'front', TOWER_CZ + R_MID_LO, TOWER_CX - 11, 70, 5, 13, P, glassSpecs, true);
  stampMullionedWindow(g, 'front', TOWER_CZ + R_MID_LO, TOWER_CX + 11, 70, 5, 13, P, glassSpecs, true);
  // Front Story 2 upper oculus/arched louver
  stampMullionedWindow(g, 'front', TOWER_CZ + R_MID_HI, TOWER_CX, 91, 6, 11, P, glassSpecs, false);

  // West (Left) tower facade relief: stepped buttresses, mullioned windows, and carved millstone display
  const westWF = wallFrame(g, 'left', TOWER_CX - R_BASE);
  steppedPier(westWF, {
    center: TOWER_CZ - 16,
    base: GRADE,
    spring: 60,
    half: 3,
    stone: P.quoin,
    trim: P.cornice,
  });
  steppedPier(westWF, {
    center: TOWER_CZ + 16,
    base: GRADE,
    spring: 60,
    half: 3,
    stone: P.quoin,
    trim: P.cornice,
  });
  // West Story 1 & Story 2 mullioned windows
  stampMullionedWindow(g, 'left', TOWER_CX - R_BASE, TOWER_CZ, 28, 7, 18, P, glassSpecs, true);
  stampMullionedWindow(g, 'left', TOWER_CX - R_MID_LO, TOWER_CZ - 10, 70, 5, 13, P, glassSpecs, true);
  stampMullionedWindow(g, 'left', TOWER_CX - R_MID_LO, TOWER_CZ + 10, 70, 5, 13, P, glassSpecs, true);
  stampMullionedWindow(g, 'left', TOWER_CX - R_MID_HI, TOWER_CZ, 91, 6, 11, P, glassSpecs, false);

  // Leaning spare carved granite millstone on west plinth (x = 10..18, z = 62..74, y = 12..30)
  for (let dy = -9; dy <= 9; dy += 1) {
    for (let dz = -9; dz <= 9; dz += 1) {
      const dist = Math.hypot(dy, dz);
      if (dist > 9 || dist < 2.2) continue;
      const x = 14 + Math.round(dy * 0.15);
      const col = Math.abs(dy) % 3 === 0 || Math.abs(dz) % 3 === 0 ? P.millstoneDark : P.millstoneLight;
      safeBox(g, x - 1, 21 + dy, TOWER_CZ + dz, x + 1, 21 + dy, TOWER_CZ + dz, col);
    }
  }
  // Timber A-frame rack bracing the spare millstone to the west wall
  safeBox(g, 12, 12, TOWER_CZ - 10, 21, 14, TOWER_CZ - 8, P.timberDark);
  safeBox(g, 12, 12, TOWER_CZ + 8, 21, 14, TOWER_CZ + 10, P.timberDark);

  // Rear (-Z) tower facade relief: stepped piers & mullioned windows
  const rearTowerWF = wallFrame(g, 'rear', TOWER_CZ - R_BASE);
  steppedPier(rearTowerWF, {
    center: TOWER_CX - 16,
    base: GRADE,
    spring: 60,
    half: 3,
    stone: P.quoin,
    trim: P.cornice,
  });
  steppedPier(rearTowerWF, {
    center: TOWER_CX + 16,
    base: GRADE,
    spring: 60,
    half: 3,
    stone: P.quoin,
    trim: P.cornice,
  });
  stampMullionedWindow(g, 'rear', TOWER_CZ - R_BASE, TOWER_CX, 28, 7, 18, P, glassSpecs, true);
  stampMullionedWindow(g, 'rear', TOWER_CZ - R_MID_LO, TOWER_CX - 10, 70, 5, 13, P, glassSpecs, true);
  stampMullionedWindow(g, 'rear', TOWER_CZ - R_MID_LO, TOWER_CX + 10, 70, 5, 13, P, glassSpecs, true);
  stampMullionedWindow(g, 'rear', TOWER_CZ - R_MID_HI, TOWER_CX, 91, 6, 11, P, glassSpecs, false);

  // Story 3 small arched windows around the timber drum
  stampMullionedWindow(g, 'left', TOWER_CX - R_TOP, TOWER_CZ, 124, 5, 12, P, glassSpecs, false);
  stampMullionedWindow(g, 'right', TOWER_CX + R_TOP, TOWER_CZ, 124, 5, 12, P, glassSpecs, false);
  // Story 3 rear door onto reefing gallery
  g.clearBox(TOWER_CX - 6, 110, TOWER_CZ - R_TOP - 2, TOWER_CX + 6, 134, TOWER_CZ - R_TOP + 6);
  safeBox(g, TOWER_CX - 7, 110, TOWER_CZ - R_TOP - 1, TOWER_CX - 6, 135, TOWER_CZ - R_TOP + 2, P.timberDark);
  safeBox(g, TOWER_CX + 6, 110, TOWER_CZ - R_TOP - 1, TOWER_CX + 7, 135, TOWER_CZ - R_TOP + 2, P.timberDark);
  safeBox(g, TOWER_CX - 7, 135, TOWER_CZ - R_TOP - 2, TOWER_CX + 7, 137, TOWER_CZ - R_TOP + 2, P.timberDark);
}

function buildEastAnnexAndPorch(g, P, glassSpecs, clothSpecs) {
  // 1. Ground Floor Stone Masonry Shell (y = 12..62)
  // Front wall (z = ANNEX_Z1 - 5 .. ANNEX_Z1), Rear wall (z = ANNEX_Z0 .. ANNEX_Z0 + 5), East wall (x = ANNEX_X1 - 5 .. ANNEX_X1)
  safeBox(g, ANNEX_X0, GRADE, ANNEX_Z0, ANNEX_X1, 62, ANNEX_Z0 + 5, P.stoneAshlar);
  safeBox(g, ANNEX_X0, GRADE, ANNEX_Z1 - 5, ANNEX_X1, 62, ANNEX_Z1, P.stoneAshlar);
  safeBox(g, ANNEX_X1 - 5, GRADE, ANNEX_Z0, ANNEX_X1, 62, ANNEX_Z1, P.stoneAshlar);

  // Interior clearance inside annex Story 1 & Story 2
  g.clearBox(ANNEX_X0 + 2, GRADE, ANNEX_Z0 + 6, ANNEX_X1 - 6, 62, ANNEX_Z1 - 6);

  // Wide interior stone archway connecting Tower Story 1 to Annex Story 1 (x = 96..114, z = 48..76, y = 12..54)
  for (let z = 48; z <= 76; z += 1) {
    const dz = z - 62;
    const archTop = 42 + Math.floor(Math.sqrt(Math.max(0, 14 * 14 - dz * dz)) * 0.85);
    g.clearBox(94, GRADE, z, 116, archTop, z);
  }
  // Interior arch stone trim
  safeBox(g, 102, GRADE, 46, 107, 44, 48, P.quoin);
  safeBox(g, 102, GRADE, 76, 107, 44, 78, P.quoin);

  // Projecting stone stringcourses on Annex Story 1
  safeBox(g, ANNEX_X0, 26, ANNEX_Z0 - 2, ANNEX_X1 + 2, 27, ANNEX_Z0, P.quoin);
  safeBox(g, ANNEX_X0, 44, ANNEX_Z0 - 2, ANNEX_X1 + 2, 45, ANNEX_Z0, P.quoin);
  safeBox(g, ANNEX_X0, 61, ANNEX_Z0 - 3, ANNEX_X1 + 3, 64, ANNEX_Z1 + 3, P.cornice);
  // Re-clear interior floor opening at y = 61..62
  g.clearBox(ANNEX_X0 + 2, 61, ANNEX_Z0 + 6, ANNEX_X1 - 6, 62, ANNEX_Z1 - 6);

  // Annex Story 2 oak plank floor (y = 63..64)
  for (let z = ANNEX_Z0 + 5; z <= ANNEX_Z1 - 5; z += 1) {
    for (let x = ANNEX_X0; x <= ANNEX_X1 - 5; x += 1) {
      const plank = (Math.floor(z / 4) & 1) === 0;
      safeBox(g, x, 63, z, x, 64, z, plank ? P.plankA : P.plankB);
    }
  }

  // 2. Annex Story 2 Half-Timbered Grain & Hoist Loft (y = 65..100, jettied out 2 voxels on timber corbels)
  const A2_Z0 = ANNEX_Z0 - 2;
  const A2_Z1 = ANNEX_Z1 + 2;
  const A2_X1 = ANNEX_X1 + 2;
  safeBox(g, ANNEX_X0, 65, A2_Z0, A2_X1, 100, A2_Z0 + 4, P.plaster);
  safeBox(g, ANNEX_X0, 65, A2_Z1 - 4, A2_X1, 100, A2_Z1, P.plaster);
  safeBox(g, A2_X1 - 4, 65, A2_Z0, A2_X1, 100, A2_Z1, P.plaster);
  g.clearBox(ANNEX_X0 + 2, 65, A2_Z0 + 5, A2_X1 - 5, 100, A2_Z1 - 5);

  // Interior doorway connecting Tower Story 2 Millstone Chamber to Annex Grain Loft
  g.clearBox(92, 65, 52, 114, 94, 72);

  // Exposed half-timbered frame posts, rails, and diagonal braces (protruding 2 voxels for crisp relief!)
  for (const fx of [118, 134, 150, 166, 182, 198, A2_X1]) {
    safeBox(g, fx - 1, 65, A2_Z0 - 2, fx + 1, 100, A2_Z0, P.timberDark);
    safeBox(g, fx - 1, 65, A2_Z1, fx + 1, 100, A2_Z1 + 2, P.timberDark);
    // Corbel brackets under Story 2 jetty
    safeBox(g, fx - 1, 57, ANNEX_Z0 - 2, fx + 1, 63, ANNEX_Z0, P.timberDark);
    safeBox(g, fx - 1, 57, ANNEX_Z1, fx + 1, 63, ANNEX_Z1 + 2, P.timberDark);
  }
  for (const fz of [A2_Z0, 40, 54, 68, 82, A2_Z1]) {
    safeBox(g, A2_X1, 65, fz - 1, A2_X1 + 2, 100, fz + 1, P.timberDark);
    safeBox(g, ANNEX_X1, 57, fz - 1, ANNEX_X1 + 2, 63, fz + 1, P.timberDark);
  }
  // Horizontal timber rails at y = 65..67, 82..84, 98..100
  for (const ry of [65, 82, 98]) {
    safeBox(g, ANNEX_X0, ry, A2_Z0 - 2, A2_X1 + 2, ry + 2, A2_Z0, P.timberDark);
    safeBox(g, ANNEX_X0, ry, A2_Z1, A2_X1 + 2, ry + 2, A2_Z1 + 2, P.timberDark);
    safeBox(g, A2_X1, ry, A2_Z0 - 2, A2_X1 + 2, ry + 2, A2_Z1 + 2, P.timberDark);
  }
  // Diagonal St. Andrew timber braces in Story 2 bays
  for (const bx of [126, 190]) {
    for (let i = 0; i < 14; i += 1) {
      safeBox(g, bx - 7 + i, 67 + i, A2_Z0 - 2, bx - 6 + i, 68 + i, A2_Z0, P.timberFlat);
      safeBox(g, bx + 7 - i, 67 + i, A2_Z0 - 2, bx + 6 - i, 68 + i, A2_Z0, P.timberFlat);
      safeBox(g, bx - 7 + i, 67 + i, A2_Z1, bx - 6 + i, 68 + i, A2_Z1 + 2, P.timberFlat);
      safeBox(g, bx + 7 - i, 67 + i, A2_Z1, bx + 6 - i, 68 + i, A2_Z1 + 2, P.timberFlat);
    }
  }

  // 3. Annex Front Arched Loading Bay (z = ANNEX_Z1 = 94)
  const loadCX = 158;
  const loadRad = 20;
  const loadSpring = 38;
  for (let x = loadCX - loadRad; x <= loadCX + loadRad; x += 1) {
    const dx = x - loadCX;
    const top = loadSpring + Math.floor(Math.sqrt(Math.max(0, loadRad * loadRad - dx * dx)) * 0.85);
    g.clearBox(x, GRADE, ANNEX_Z1 - 6, x, top, ANNEX_Z1 + 2);
  }
  const annexFrontWF = wallFrame(g, 'front', ANNEX_Z1);
  steppedPier(annexFrontWF, {
    center: loadCX - loadRad - 3,
    base: GRADE,
    spring: loadSpring + 2,
    half: 3,
    stone: P.quoin,
    trim: P.cornice,
  });
  steppedPier(annexFrontWF, {
    center: loadCX + loadRad + 3,
    base: GRADE,
    spring: loadSpring + 2,
    half: 3,
    stone: P.quoin,
    trim: P.cornice,
  });
  archRing(annexFrontWF, {
    center: loadCX,
    spring: loadSpring,
    radius: loadRad,
    thickness: 5,
    depth: 5,
    stone: P.stoneWarm,
    joint: P.quoinDark,
    key: P.cornice,
  });

  // Annex Front Story 2 Hoist Lucarne Doors & Projecting Pulley Beam
  g.clearBox(loadCX - 10, 68, A2_Z1 - 6, loadCX + 10, 95, A2_Z1 + 3);
  // Open plank hoist doors swung to the sides
  safeBox(g, loadCX - 18, 68, A2_Z1 + 1, loadCX - 11, 94, A2_Z1 + 3, P.shutter);
  safeBox(g, loadCX + 11, 68, A2_Z1 + 1, loadCX + 18, 94, A2_Z1 + 3, P.shutter);
  safeBox(g, loadCX - 12, 95, A2_Z1 - 1, loadCX + 12, 98, A2_Z1 + 3, P.timberDark);
  // Projecting oak hoist beam & forged-iron pulley wheel
  safeBox(g, loadCX - 2, 102, A2_Z1 - 12, loadCX + 2, 106, A2_Z1 + 18, P.timberDark);
  safeBox(g, loadCX - 1, 96, A2_Z1 + 12, loadCX + 1, 102, A2_Z1 + 16, P.iron, MAT_METAL);
  // Hanging hemp hoist rope down toward the delivery porch
  safeBox(g, loadCX, 64, A2_Z1 + 14, loadCX, 96, A2_Z1 + 14, P.grainBarrel);

  // 4. Annex Rear (-Z) Relief: 3 Stepped Buttresses, 3 Arched Windows, Stone Chimney Flue
  const annexRearWF = wallFrame(g, 'rear', ANNEX_Z0);
  for (const bx of [124, 156, 188]) {
    steppedPier(annexRearWF, {
      center: bx,
      base: GRADE,
      spring: 60,
      half: 3,
      stone: P.quoin,
      trim: P.cornice,
    });
  }
  stampMullionedWindow(g, 'rear', ANNEX_Z0, 140, 28, 7, 18, P, glassSpecs, true);
  stampMullionedWindow(g, 'rear', ANNEX_Z0, 172, 28, 7, 18, P, glassSpecs, true);
  stampMullionedWindow(g, 'rear', A2_Z0, 140, 71, 6, 14, P, glassSpecs, true);
  stampMullionedWindow(g, 'rear', A2_Z0, 172, 71, 6, 14, P, glassSpecs, true);

  // Rear stone kiln/hearth chimney flue at x = 196..206, z = 20..28 rising to y = 138
  safeBox(g, 194, GRADE, 20, 206, 64, 28, P.stoneAshlar);
  safeBox(g, 195, 65, 21, 205, 118, 27, P.quoin);
  safeBox(g, 196, 119, 22, 204, 134, 26, P.stoneShadow);
  safeBox(g, 194, 135, 20, 206, 137, 28, P.cornice);
  safeBox(g, 197, 138, 23, 203, 140, 25, P.quoinDark);

  // 5. Annex East (+X) Relief: Stepped Piers, Arched Cart Receiving Door, Flanking Windows, Hoist Gable
  const eastCX = 61;
  const eastRad = 18;
  const eastSpring = 36;
  for (let z = eastCX - eastRad; z <= eastCX + eastRad; z += 1) {
    const dz = z - eastCX;
    const top = eastSpring + Math.floor(Math.sqrt(Math.max(0, eastRad * eastRad - dz * dz)) * 0.85);
    g.clearBox(ANNEX_X1 - 6, GRADE, z, ANNEX_X1 + 2, top, z);
  }
  const annexEastWF = wallFrame(g, 'right', ANNEX_X1);
  steppedPier(annexEastWF, {
    center: eastCX - eastRad - 3,
    base: GRADE,
    spring: eastSpring + 2,
    half: 3,
    stone: P.quoin,
    trim: P.cornice,
  });
  steppedPier(annexEastWF, {
    center: eastCX + eastRad + 3,
    base: GRADE,
    spring: eastSpring + 2,
    half: 3,
    stone: P.quoin,
    trim: P.cornice,
  });
  archRing(annexEastWF, {
    center: eastCX,
    spring: eastSpring,
    radius: eastRad,
    thickness: 5,
    depth: 5,
    stone: P.stoneWarm,
    joint: P.quoinDark,
    key: P.cornice,
  });
  stampMullionedWindow(g, 'right', A2_X1, 46, 71, 6, 14, P, glassSpecs, true);
  stampMullionedWindow(g, 'right', A2_X1, 76, 71, 6, 14, P, glassSpecs, true);

  // 6. Covered Front Sack-Delivery Porch Colonnade & Sloped Shingle Roof (x = 118..204, z = 94..120)
  for (const px of [122, 142, 174, 198]) {
    // Stone plinth pier base
    safeBox(g, px - 3, GRADE, PORCH_Z1 - 4, px + 3, 21, PORCH_Z1 + 1, P.quoin);
    safeBox(g, px - 4, 21, PORCH_Z1 - 5, px + 4, 22, PORCH_Z1 + 2, P.cornice);
    // Heavy oak post
    safeBox(g, px - 2, 23, PORCH_Z1 - 3, px + 2, 54, PORCH_Z1, P.timberDark);
    // Curved timber knee braces left/right/back
    for (let k = 0; k < 6; k += 1) {
      safeBox(g, px - 3 - k, 48 + k, PORCH_Z1 - 2, px - 2 - k, 50 + k, PORCH_Z1 - 1, P.timberFlat);
      safeBox(g, px + 2 + k, 48 + k, PORCH_Z1 - 2, px + 3 + k, 50 + k, PORCH_Z1 - 1, P.timberFlat);
    }
  }
  // Porch timber header beam & emerald-and-cream valence awning
  safeBox(g, PORCH_X0 - 2, 54, PORCH_Z1 - 4, PORCH_X1 + 2, 58, PORCH_Z1 + 1, P.timberDark);
  // Sloped shingled porch roof (z = 94..122, y = 66 sloping down to 55)
  for (let z = ANNEX_Z1; z <= PORCH_Z1 + 4; z += 1) {
    const t = (z - ANNEX_Z1) / (PORCH_Z1 + 4 - ANNEX_Z1);
    const ry = Math.round(65 - t * 10);
    const ridgeBand = (z % 4) === 0;
    safeBox(g, PORCH_X0 - 3, ry - 2, z, PORCH_X1 + 3, ry + (ridgeBand ? 1 : 0), z, P.shingle);
  }
  // Striped emerald-and-cream porch cloth valance (clothParts)
  clothSpecs.push({
    pos: [158, 53, PORCH_Z1 + 2],
    size: [+(76 * VOXEL).toFixed(3), +(8 * VOXEL).toFixed(3)],
    tint: P.awningGreen,
    pin: 'top',
    amplitude: 0.035,
  });

  // 7. East Covered Cart-Loading Canopy (x = 206..228, z = 40..84)
  for (const pz of [44, 78]) {
    safeBox(g, DOCK_X1 - 3, GRADE, pz - 3, DOCK_X1 + 1, 20, pz + 3, P.quoin);
    safeBox(g, DOCK_X1 - 2, 21, pz - 2, DOCK_X1, 52, pz + 2, P.timberDark);
    for (let k = 0; k < 5; k += 1) {
      safeBox(g, DOCK_X1 - 2, 46 + k, pz - 3 - k, DOCK_X1, 48 + k, pz - 2 - k, P.timberFlat);
      safeBox(g, DOCK_X1 - 2, 46 + k, pz + 2 + k, DOCK_X1, 48 + k, pz + 3 + k, P.timberFlat);
    }
  }
  safeBox(g, DOCK_X1 - 3, 52, DOCK_Z0 - 2, DOCK_X1 + 1, 55, DOCK_Z1 + 2, P.timberDark);
  for (let x = ANNEX_X1; x <= DOCK_X1 + 4; x += 1) {
    const t = (x - ANNEX_X1) / (DOCK_X1 + 4 - ANNEX_X1);
    const ry = Math.round(63 - t * 9);
    safeBox(g, x, ry - 2, DOCK_Z0 - 3, x, ry + (x % 4 === 0 ? 1 : 0), DOCK_Z1 + 3, P.shingle);
  }

  // 8. Annex Pitched Gable-and-Hip Shingled Roof (y = 100..136) tying into Tower Story 3
  const roofZMid = Math.round((A2_Z0 + A2_Z1) * 0.5); // 61
  const roofHalfZ = Math.round((A2_Z1 - A2_Z0) * 0.5) + 5; // 40
  for (let x = ANNEX_X0 - 6; x <= A2_X1 + 6; x += 1) {
    const eastHip = Math.max(0, x - (A2_X1 - 14)) / 20;
    for (let z = A2_Z0 - 5; z <= A2_Z1 + 5; z += 1) {
      const vz = Math.abs(z - roofZMid) / roofHalfZ;
      const t = Math.max(vz, eastHip);
      if (t > 1.02) continue;
      const h = 100 + Math.round(35 * Math.max(0, 1 - t));
      const isRidge = Math.abs(z - roofZMid) <= 2 && eastHip < 0.1;
      const col = isRidge ? P.roofRidge : (Math.abs(z - roofZMid) % 5 === 0 ? P.shingleAlt : P.shingle);
      safeBox(g, x, h - 3, z, x, h, z, col);
    }
  }
  // Front Lucarne Dormer Roof Hood above hoist beam (x = 144..172, z = 82..106, y = 104..122)
  for (let z = 82; z <= 106; z += 1) {
    for (let dx = -14; dx <= 14; dx += 1) {
      const h = 122 - Math.round(Math.abs(dx) * 0.85);
      safeBox(g, loadCX + dx, h - 2, z, loadCX + dx, h, z, Math.abs(dx) <= 1 ? P.roofRidge : P.shingle);
      if (z === 96 && Math.abs(dx) <= 12) {
        safeBox(g, loadCX + dx, 100, z, loadCX + dx, h - 2, z, P.plaster);
      }
    }
  }
}

function buildWindmillCapAndSails(g, P, clothSpecs) {
  // 1. Heavy Oak Rotating Curb Ring (y = 148..151, R = 37)
  stampOctagonRing(g, 148, 151, R_TOP + 2, R_TOP - 4, P.timberDark);

  // 2. Boat-Shaped / Octagonal Shingled Timber Cap (y = 152..190)
  for (let y = 152; y <= 188; y += 1) {
    const t = (y - 152) / 36;
    // Ogee / bell profile curving smoothly to the ridge
    const r = Math.max(4, Math.round(36 * Math.cos(t * Math.PI * 0.48) + 2 * Math.sin(t * Math.PI)));
    const isRidgeCourse = y >= 186;
    const isShingleBand = (y % 5) === 0;
    const col = isRidgeCourse ? P.roofRidge : isShingleBand ? P.shingleAlt : P.shingle;
    // Slightly elongated along Z to house the windshaft comfortably
    const rz = r + Math.round(4 * (1 - t));
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const ax = Math.abs(dx) / r;
        const az = Math.abs(dz) / rz;
        if (ax > 1 || az > 1 || ax + az > 1.42) continue;
        // Hollow interior cavity for upper brake wheel up to y = 176
        if (y < 176 && ax < 0.78 && az < 0.78 && ax + az < 1.12) continue;
        const x = TOWER_CX + dx;
        const z = TOWER_CZ + dz;
        g.set(x, y, z, typeof col === 'function' ? col(x, y, z) : col);
      }
    }
  }
  // Summit ridge cap & forged-iron weathervane finial (y = 188..196 -> 12.25m)
  safeBox(g, TOWER_CX - 3, 188, TOWER_CZ - 10, TOWER_CX + 3, 190, TOWER_CZ + 10, P.roofRidge);
  safeBox(g, TOWER_CX - 1, 191, TOWER_CZ - 1, TOWER_CX + 1, 196, TOWER_CZ + 1, P.iron, MAT_METAL);
  safeBox(g, TOWER_CX - 5, 194, TOWER_CZ, TOWER_CX + 5, 194, TOWER_CZ, P.brassFlat, MAT_METAL);
  safeBox(g, TOWER_CX, 194, TOWER_CZ - 5, TOWER_CX, 194, TOWER_CZ + 5, P.brassFlat, MAT_METAL);

  // 3. Rear Timber Tailpole & Cap-Turning Wheel Assembly (z = 16..34, y = 108..164)
  // Two diagonal oak tail-braces from cap rear down to the tailpole beam
  for (let i = 0; i <= 26; i += 1) {
    const t = i / 26;
    const ty = Math.round(162 - t * 44);
    const tz = Math.round(34 - t * 16);
    safeBox(g, TOWER_CX - 2, ty - 1, tz - 1, TOWER_CX + 2, ty + 1, tz + 1, P.timberDark);
    const sideOff = Math.round(16 * (1 - t * 0.7));
    safeBox(g, TOWER_CX - sideOff - 1, ty, tz, TOWER_CX - sideOff + 1, ty + 1, tz + 1, P.timberFlat);
    safeBox(g, TOWER_CX + sideOff - 1, ty, tz, TOWER_CX + sideOff + 1, ty + 1, tz + 1, P.timberFlat);
  }
  // Tailpole winding wheel at (TOWER_CX, 118, 17)
  for (let deg = 0; deg < 360; deg += 15) {
    const rad = (deg * Math.PI) / 180;
    const wx = Math.round(TOWER_CX + Math.cos(rad) * 6);
    const wy = Math.round(118 + Math.sin(rad) * 6);
    safeBox(g, wx, wy, 16, wx, wy, 18, P.timberLight);
  }
  safeBox(g, TOWER_CX - 6, 118, 17, TOWER_CX + 6, 118, 17, P.iron, MAT_METAL);
  safeBox(g, TOWER_CX, 112, 17, TOWER_CX, 124, 17, P.iron, MAT_METAL);

  // 4. Heavy Oak & Forged-Iron Windshaft + Canister Poll-End Hub
  // Runs solidly from rear bearing inside cap (z = 48) all the way through front collar to hub (z = 122)
  safeBox(g, HUB_X - 3, HUB_Y - 3, 48, HUB_X + 3, HUB_Y + 3, HUB_Z + 4, P.timberDark);
  // Reinforced oak & iron front breast-beam collar on cap front
  safeBox(g, HUB_X - 8, HUB_Y - 8, 102, HUB_X + 8, HUB_Y + 8, 110, P.timberFlat);
  safeBox(g, HUB_X - 5, HUB_Y - 5, 111, HUB_X + 5, HUB_Y + 5, HUB_Z + 6, P.iron, MAT_METAL);
  safeBox(g, HUB_X - 3, HUB_Y - 3, HUB_Z + 7, HUB_X + 3, HUB_Y + 3, HUB_Z + 8, P.brassFlat, MAT_METAL);

  // 5. Four Dramatic Stepped Timber-Lattice Wind Sails (45-deg X-pose, radius = 64 voxels = 4.0m each)
  const sailLen = 58;
  const sailAngles = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
  const sailZ = HUB_Z + 3; // z = 119, solidly embedded in the forged-iron hub (z = 111..122)

  for (let sIdx = 0; sIdx < 4; sIdx += 1) {
    const ang = sailAngles[sIdx];
    const ux = Math.cos(ang);
    const uy = Math.sin(ang);
    // Trailing perpendicular vector for the stepped lattice frame
    const px = -uy;
    const py = ux;

    // Main oak stock / whip spar from hub center (r = 0) out to sail tip (r = sailLen)
    for (let r = 0; r <= sailLen; r += 1) {
      const sx = Math.round(HUB_X + ux * r);
      const sy = Math.round(HUB_Y + uy * r);
      const halfThick = r < 14 ? 2 : 1;
      const col = r < 10 ? P.iron : P.timberDark;
      const mat = r < 10 ? MAT_METAL : undefined;
      safeBox(g, sx - halfThick, sy - halfThick, sailZ - 1, sx + halfThick, sy + halfThick, sailZ + 1, col, mat);
    }

    // Stepped timber lattice bars (transverse hemlaths) from r = 14 to sailLen every 6 voxels
    const latticeW = 14;
    for (let r = 14; r <= sailLen; r += 6) {
      // Slight stepped taper near tip for authentic silhouette
      const barW = r > sailLen - 10 ? 11 : latticeW;
      for (let w = -2; w <= barW; w += 1) {
        const bx = Math.round(HUB_X + ux * r + px * w);
        const by = Math.round(HUB_Y + uy * r + py * w);
        safeBox(g, bx, by, sailZ, bx, by, sailZ + 1, P.timberLight);
      }
    }

    // Longitudinal uplong stringers (leading edge at w = -2, mid at w = 6, outer hemlath at w = 13)
    for (const wOff of [-2, 6, 13]) {
      for (let r = 14; r <= sailLen; r += 1) {
        const w = wOff === 13 && r > sailLen - 10 ? 11 : wOff;
        const bx = Math.round(HUB_X + ux * r + px * w);
        const by = Math.round(HUB_Y + uy * r + py * w);
        safeBox(g, bx, by, sailZ + 1, bx, by, sailZ + 1, P.timberFlat);
      }
    }

    // Woven cream-linen sailcloth panels laced across the lattice bays (r = 16..sailLen-2, w = 1..11)
    for (let r = 16; r <= sailLen - 2; r += 1) {
      const maxW = r > sailLen - 10 ? 9 : 11;
      const isSeam = (r - 14) % 6 === 0;
      for (let w = 1; w <= maxW; w += 1) {
        if (isSeam) continue;
        const bx = Math.round(HUB_X + ux * r + px * w);
        const by = Math.round(HUB_Y + uy * r + py * w);
        const col = w === 1 || w === maxW ? P.sailHem : P.sailCanvas;
        g.set(clamp(bx, 0, g.dimX - 1), clamp(by, 0, g.dimY - 1), sailZ + 2, col);
      }
    }

    // Register animated clothPart panel for this sail wing
    const midR = 36;
    const midW = 6;
    clothSpecs.push({
      pos: [
        HUB_X + ux * midR + px * midW,
        HUB_Y + uy * midR + py * midW,
        sailZ + 2.6,
      ],
      size: [+(42 * VOXEL).toFixed(3), +(11 * VOXEL).toFixed(3)],
      tint: P.sailCanvas,
      pin: 'top',
      amplitude: 0.045,
      rotation: [0, 0, ang],
    });
  }
}

function buildWalkableInteriorsAndProps(g, P) {
  // 1. Central Vertical Oak Upright Drive Shaft (Story 1 -> Story 3, y = 12..142)
  safeBox(g, TOWER_CX - 3, GRADE, TOWER_CZ - 3, TOWER_CX + 3, 18, TOWER_CZ + 3, P.quoinDark);
  safeBox(g, TOWER_CX - 2, 19, TOWER_CZ - 2, TOWER_CX + 2, 142, TOWER_CZ + 2, P.timberDark);
  // Iron shaft collar bands
  for (const by of [28, 60, 105, 132]) {
    safeBox(g, TOWER_CX - 3, by, TOWER_CZ - 3, TOWER_CX + 3, by + 1, TOWER_CZ + 3, P.iron, MAT_METAL);
  }

  // 2. Story 1 Carved Oak Staircase (y = 12..65, x = 36..48, z = 40..72)
  // Cut stairwell opening in Story 2 floor
  g.clearBox(36, 63, 40, 49, 64, 68);
  const steps1 = 26;
  for (let s = 0; s < steps1; s += 1) {
    const sy = GRADE + s * 2;
    const sz = 70 - Math.round((s / steps1) * 28);
    safeBox(g, 37, sy, sz - 1, 47, sy + 1, sz + 1, P.plankB);
    // Stringer beam & handrail
    safeBox(g, 48, sy, sz - 1, 49, sy + 10, sz, P.timberDark);
  }

  // 3. Story 2 Carved Millstone Grinding Chamber (y = 65..107)
  // Octagonal timber-and-iron Millstone Tun (Vat) around central shaft
  for (let y = 65; y <= 78; y += 1) {
    for (let dz = -15; dz <= 15; dz += 1) {
      for (let dx = -15; dx <= 15; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist > 15 || dist < 13) continue;
        const isIronHoop = y === 67 || y === 76;
        g.set(
          TOWER_CX + dx,
          y,
          TOWER_CZ + dz,
          isIronHoop ? P.iron : P.timberFlat,
          isIronHoop ? MAT_METAL : 1
        );
      }
    }
  }
  // Carved Granite Bedstone (y = 67..71) and Grooved Runner Millstone (y = 72..76)
  for (let y = 67; y <= 76; y += 1) {
    for (let dz = -12; dz <= 12; dz += 1) {
      for (let dx = -12; dx <= 12; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist > 12 || dist < 3) continue;
        const furrow = y === 76 && (Math.abs(dx) === Math.abs(dz) || dx === 0 || dz === 0);
        const col = furrow ? P.millstoneDark : y <= 71 ? P.quoinDark : P.millstoneLight;
        g.set(TOWER_CX + dx, y, TOWER_CZ + dz, col);
      }
    }
  }
  // Timber Horse Frame & Suspended Grain Hopper above the millstones (y = 79..92)
  for (const sx of [-10, 10]) {
    for (const sz of [-10, 10]) {
      safeBox(g, TOWER_CX + sx - 1, 78, TOWER_CZ + sz - 1, TOWER_CX + sx + 1, 90, TOWER_CZ + sz + 1, P.timberDark);
    }
  }
  for (let y = 82; y <= 92; y += 1) {
    const r = 4 + Math.round(((y - 82) / 10) * 6);
    safeBox(g, TOWER_CX - r, y, TOWER_CZ - r, TOWER_CX + r, y, TOWER_CZ + r, y === 92 ? P.wheatGold : P.timberLight);
    if (y < 92) {
      g.clearBox(TOWER_CX - r + 2, y, TOWER_CZ - r + 2, TOWER_CX + r - 2, y, TOWER_CZ + r - 2);
    }
  }
  // Timber Millstone Dressing Jib Crane beside the tun
  safeBox(g, TOWER_CX - 22, 65, TOWER_CZ + 14, TOWER_CX - 20, 98, TOWER_CZ + 16, P.timberDark);
  safeBox(g, TOWER_CX - 21, 94, TOWER_CZ + 4, TOWER_CX - 19, 96, TOWER_CZ + 16, P.timberFlat);
  safeBox(g, TOWER_CX - 20, 82, TOWER_CZ + 5, TOWER_CX - 20, 94, TOWER_CZ + 5, P.iron, MAT_METAL);

  // Story 2 -> Story 3 Carved Oak Staircase (x = 78..90, z = 42..68)
  g.clearBox(78, 108, 42, 91, 109, 68);
  const steps2 = 22;
  for (let s = 0; s < steps2; s += 1) {
    const sy = 65 + s * 2;
    const sz = 66 - Math.round((s / steps2) * 24);
    safeBox(g, 79, sy, sz - 1, 89, sy + 1, sz + 1, P.plankB);
    safeBox(g, 77, sy, sz - 1, 78, sy + 10, sz, P.timberDark);
  }

  // 4. Story 3 Wooden Gear-Crown Loft Mechanism (y = 110..154)
  // Horizontal Wallower Crown Gear on the vertical upright shaft (y = 136..140, radius 12)
  for (let dz = -12; dz <= 12; dz += 1) {
    for (let dx = -12; dx <= 12; dx += 1) {
      const dist = Math.hypot(dx, dz);
      if (dist > 12 || dist < 3) continue;
      const isTooth = dist >= 10 && ((dx + dz) & 1) === 0;
      const col = dist < 9 ? P.timberFlat : isTooth ? P.timberLight : P.timberDark;
      safeBox(g, TOWER_CX + dx, 136, TOWER_CZ + dz, TOWER_CX + dx, isTooth ? 140 : 139, TOWER_CZ + dz, col);
    }
  }
  // Massive Vertical Spoked Brake Wheel on the horizontal windshaft (z = 80..84, center y = 152, radius 16)
  for (let dy = -16; dy <= 16; dy += 1) {
    for (let dx = -16; dx <= 16; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist > 16) continue;
      const onRim = dist >= 12;
      const onSpoke = Math.abs(dx) <= 1 || Math.abs(dy) <= 1;
      if (!onRim && !onSpoke) continue;
      const col = onRim && ((dx + dy) & 1) === 0 ? P.timberLight : P.timberDark;
      safeBox(g, TOWER_CX + dx, HUB_Y + dy, 80, TOWER_CX + dx, HUB_Y + dy, 83, col);
    }
  }
  // Interior loft lantern sconce
  safeBox(g, TOWER_CX - 18, 126, TOWER_CZ, TOWER_CX - 16, 130, TOWER_CZ + 2, P.lamp, MAT_LAMP);

  // 5. Flour Sacks, White-Flour Barrels, and Grain Crates (Porch, Annex, & Ground Hall)
  const barrelSpots = [
    [126, GRADE, 102],
    [134, GRADE, 104],
    [186, GRADE, 102],
    [194, GRADE, 105],
    [118, GRADE, 44],
    [126, GRADE, 44],
    [188, GRADE, 44],
    [214, GRADE, 52],
    [214, GRADE, 72],
    [92, GRADE, 86],
  ];
  for (const [bx, by, bz] of barrelSpots) {
    safeBox(g, bx - 3, by, bz - 3, bx + 3, by + 11, bz + 3, P.grainBarrel);
    safeBox(g, bx - 3, by + 2, bz - 3, bx + 3, by + 3, bz + 3, P.iron, MAT_METAL);
    safeBox(g, bx - 3, by + 8, bz - 3, bx + 3, by + 9, bz + 3, P.iron, MAT_METAL);
    safeBox(g, bx - 2, by + 12, bz - 2, bx + 2, by + 12, bz + 2, P.sackLinen);
  }

  const sackStacks = [
    [130, GRADE, 110],
    [188, GRADE, 110],
    [146, GRADE, 42],
    [156, GRADE, 42],
    [168, GRADE, 42],
    [132, 65, 44],
    [144, 65, 44],
    [176, 65, 44],
    [216, GRADE, 62],
    [88, GRADE, 94],
  ];
  for (const [sx, sy, sz] of sackStacks) {
    safeBox(g, sx - 4, sy, sz - 3, sx + 4, sy + 5, sz + 3, P.sackLinen);
    safeBox(g, sx - 3, sy + 6, sz - 2, sx + 3, sy + 10, sz + 2, P.sackShadow);
    safeBox(g, sx - 1, sy + 11, sz - 1, sx + 1, sy + 12, sz + 1, P.grainBarrel);
  }

  // Porch & Annex hanging warm lanterns
  for (const [lx, ly, lz] of [
    [158, 48, 114],
    [158, 48, 62],
    [220, 46, 62],
  ]) {
    safeBox(g, lx, ly + 4, lz, lx, ly + 7, lz, P.iron, MAT_METAL);
    safeBox(g, lx - 1, ly, lz - 1, lx + 1, ly + 3, lz + 1, P.lamp, MAT_LAMP);
  }

  // Emerald Bough ivy & stone flower-box planters along plinth edges
  for (const [px, pz] of [
    [122, 120],
    [198, 120],
    [140, 22],
    [172, 22],
  ]) {
    safeBox(g, px - 5, GRADE, pz - 2, px + 5, GRADE + 4, pz + 2, P.quoin);
    safeBox(g, px - 4, GRADE + 5, pz - 1, px + 4, GRADE + 8, pz + 1, P.foliage);
    safeBox(g, px - 2, GRADE + 9, pz, px + 2, GRADE + 10, pz, P.foliageDark);
  }
}

function _s2w6BaseBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL);
  const P = makePainters();
  g.materialKeys[0] = 'ashlar';
  g._matIndexByKey.clear();
  g._matIndexByKey.set('ashlar', 1);
  const semMatByFn = new Map([
    [P.plinthDark, 'stone'],
    [P.stoneAshlar, 'ashlar'],
    [P.plaster, 'plaster'],
    [P.timber, 'timber'],
    [P.shingle, 'tile'],
    [P.brass, 'brass'],
  ]);
  const semMatByHex = new Map([
    [P.plinthMid, 'stone'],
    [P.plinthCap, 'stone'],
    [P.mossPlinth, 'foliage'],
    [P.mossDark, 'foliage'],
    [P.stoneFlat, 'ashlar'],
    [P.stoneWarm, 'ashlar'],
    [P.stoneShadow, 'ashlar'],
    [P.plasterMid, 'plaster'],
    [P.quoin, 'ashlar'],
    [P.quoinDark, 'ashlar'],
    [P.cornice, 'ashlar'],
    [P.millstoneLight, 'stone'],
    [P.millstoneDark, 'stone'],
    [P.timberFlat, 'timber'],
    [P.timberDark, 'timber'],
    [P.timberLight, 'timber'],
    [P.plankA, 'timber'],
    [P.plankB, 'timber'],
    [P.floorStoneA, 'ashlar'],
    [P.floorStoneB, 'ashlar'],
    [P.shingleAlt, 'tile'],
    [P.roofRidge, 'tile'],
    [P.shutter, 'timber'],
    [P.shutterDark, 'timber'],
    [P.awningGreen, 'fabric'],
    [P.awningCream, 'fabric'],
    [P.sailCanvas, 'fabric'],
    [P.sailHem, 'fabric'],
    [P.sackLinen, 'fabric'],
    [P.sackShadow, 'fabric'],
    [P.grainBarrel, 'timber'],
    [P.wheatGold, 'thatch'],
    [P.foliage, 'foliage'],
    [P.foliageDark, 'foliage'],
    [P.iron, 'iron'],
    [P.ironBright, 'forged_metal'],
    [P.brassFlat, 'brass'],
    [P.glass, 'glass'],
    [P.glassWarm, 'emissive_rune'],
    [P.lamp, 'emissive_rune'],
  ]);
  const resolveSemMat = (c, m) => (m !== undefined && m !== null && m !== 1) ? m : (typeof c === 'function' ? (semMatByFn.get(c) || 'ashlar') : (semMatByHex.get(c) || 'ashlar'));
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  g.set = (x, y, z, c, m) => origSet(x, y, z, c, resolveSemMat(c, m));
  g.box = (x0, y0, z0, x1, y1, z1, c, m) => origBox(x0, y0, z0, x1, y1, z1, c, resolveSemMat(c, m));
  const glassSpecs = [];
  const clothSpecs = [];

  buildGroundedPlinth(g, P);
  buildTowerShaft(g, P, glassSpecs);
  buildEastAnnexAndPorch(g, P, glassSpecs, clothSpecs);
  buildWindmillCapAndSails(g, P, clothSpecs);
  buildWalkableInteriorsAndProps(g, P);

  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      +((x - cx) * VOXEL).toFixed(4),
      +((y - minVY) * VOXEL).toFixed(4),
      +((z - cz) * VOXEL).toFixed(4),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + sign * gs.d;
      const pane = {
        position: local(vx, gs.v, vz),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      };
      if (side) {
        pane.rotation = Object.freeze([0, +(Math.PI * 0.5).toFixed(4), 0]);
      }
      return Object.freeze(pane);
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) => {
      const part = {
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: +(idx * 0.785).toFixed(3),
      };
      if (cs.rotation) {
        part.rotation = Object.freeze(cs.rotation.map((v) => +v.toFixed(4)));
      }
      return Object.freeze(part);
    })
  );

  return finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.75,"z":4.2188},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.75,"z":3.3188},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.75,"z":4.2188},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.4897,"y":0.75,"z":0.2297},"yaw":3.1416},"contactLocal":{"position":{"x":-1.4897,"y":0.75,"z":-0.5203},"yaw":3.1416},"exitLocal":{"position":{"x":-1.4897,"y":0.75,"z":0.2297},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.4897,"y":0.75,"z":1.0622},"yaw":3.1416},"contactLocal":{"position":{"x":1.4897,"y":0.75,"z":0.3122},"yaw":3.1416},"exitLocal":{"position":{"x":1.4897,"y":0.75,"z":1.0622},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.4897,"y":0.75,"z":0.0756},"yaw":3.1416},"contactLocal":{"position":{"x":1.4897,"y":0.75,"z":-0.6244},"yaw":3.1416},"exitLocal":{"position":{"x":1.4897,"y":0.75,"z":0.0756},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":2.15,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":2.15,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":2.15,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.75,3.3188]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.4897,0.75,-0.5203],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.4897,0.75,0.3122]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.4897,0.75,-0.6244],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,2.15,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.9876,13.2375,7.7376],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.0192,0.75,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.5878,0.75,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.0192,0.75,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.5878,"z":0,"hx":2.8035,"hz":2.6363,"floorY":0.75,"ceiling":3.1},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.8435,"z":0,"hx":2.5478,"hz":2.6363,"floorY":0.75,"ceiling":3.1},{"roomId":"f1_guest_gallery","floorId":1,"kind":"storage","x":-2.5878,"z":0,"hx":2.8035,"hz":2.6363,"floorY":4,"ceiling":3.25},{"roomId":"f1_keeper_quarters","floorId":1,"kind":"bedroom","x":2.8435,"z":0,"hx":2.5478,"hz":2.6363,"floorY":4,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.186,0.75,0],[1.5696,0.75,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_guest_gallery","to":"f1_keeper_quarters","points":[[-1.186,4,0],[1.5696,4,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_common_room","to":"f1_guest_gallery"}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.5878,0.75,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.8435,0.75,0]},{"id":"target_f1_guest_gallery","kind":"room","at":[-2.5878,4,0]},{"id":"target_f1_keeper_quarters","kind":"room","at":[2.8435,4,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-3.0192,"z":0,"hx":2.3722,"hz":2.6363,"floorY":0.75,"ceiling":3.1},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.4122,"z":0,"hx":2.9792,"hz":2.6363,"floorY":0.75,"ceiling":3.1},{"roomId":"f1_guest_gallery","floorId":1,"kind":"storage","x":-3.0192,"z":0,"hx":2.3722,"hz":2.6363,"floorY":4,"ceiling":3.25},{"roomId":"f1_keeper_quarters","floorId":1,"kind":"bedroom","x":2.4122,"z":0,"hx":2.9792,"hz":2.6363,"floorY":4,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.8331,0.75,0],[0.9226,0.75,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_guest_gallery","to":"f1_keeper_quarters","points":[[-1.8331,4,0],[0.9226,4,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_common_room","to":"f1_guest_gallery"}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-3.0192,0.75,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.4122,0.75,0]},{"id":"target_f1_guest_gallery","kind":"room","at":[-3.0192,4,0]},{"id":"target_f1_keeper_quarters","kind":"room","at":[2.4122,4,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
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
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : (Array.isArray(gp.center) ? gp.center : (Array.isArray(gp.origin) ? gp.origin : (Number.isFinite(gp.cx) && Number.isFinite(gp.cy) && Number.isFinite(gp.cz) ? [gp.cx, gp.cy, gp.cz] : (Number.isFinite(gp.x) && Number.isFinite(gp.y) && Number.isFinite(gp.z) ? [gp.x, gp.y, gp.z] : [0, 1.5, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const nrm = Array.isArray(gp.normal) && gp.normal.length >= 3 ? gp.normal : null;
        const s3 = Array.isArray(gp.size) && gp.size.length === 3 ? gp.size : null;
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : (gp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7]);
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : (Array.isArray(cp.center) ? cp.center : (Array.isArray(cp.origin) ? cp.origin : (Number.isFinite(cp.cx) && Number.isFinite(cp.cy) && Number.isFinite(cp.cz) ? [cp.cx, cp.cy, cp.cz] : (Number.isFinite(cp.x) && Number.isFinite(cp.y) && Number.isFinite(cp.z) ? [cp.x, cp.y, cp.z] : [0, 2.0, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const nrm = Array.isArray(cp.normal) && cp.normal.length >= 3 ? cp.normal : null;
        const s3 = Array.isArray(cp.size) && cp.size.length === 3 ? cp.size : null;
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : (cp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1]);
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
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
