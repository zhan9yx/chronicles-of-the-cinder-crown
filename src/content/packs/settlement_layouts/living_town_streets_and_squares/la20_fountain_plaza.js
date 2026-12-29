/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/la20_fountain_plaza.js
 * Skill 15 Mastercraft standalone architecture module for LA20 Living Town Streets and Squares:
 * `c8_str_fountain_plaza` (石砌喷泉坪 / Flagstone Fountain Plaza Square).
 *
 * Civic flagstone town square architecture:
 * - Raised travertine and bluestone flagstone plaza grounded at y = 0 with four broad
 *   cardinal granite entrance stairways and recessed bluestone perimeter drainage channels.
 * - Multi-tiered carved stone pedestal fountain spire rising to 7.125m with scalloped
 *   stone catch-bowls, bronze spout bosses, and gilt-bronze civic armillary finial.
 * - Octagonal carved stone basin rim enclosing a clean dry-stone recessed cavity recorded
 *   in `spec.waterBasin` and `interiorMeta.waterCavities` (zero baked painted water planes).
 * - Four corner arched limestone lamp-piers with stepped piers, arch-ring niches,
 *   wrought-iron lanterns (`glassPanes`), and ceremonial banners (`clothParts`).
 * - Continuous carved stone balustrades, intermediate newel posts, and stone planter
 *   benches with layered foliage and seasonal blooms around the square perimeter.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_str_fountain_plaza';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 216; // 13.5m
const DIM_Y = 120; // 7.5m
const DIM_Z = 216; // 13.5m

export const facadePlan = Object.freeze({
  a: 8,
  b: 207,
  c: 8,
  d: 207,
  grade: 8,
  plate: 96,
});

const CX = 108;
const CZ = 108;
const DECK_Y = facadePlan.grade; // 8 -> 0.5m raised civic square
const BASIN_BED_Y = 10; // 0.625m dry-stone mosaic floor inside basin
const BASIN_RIM_Y = 22; // 1.375m carved stone basin coping
const PIER_CAP_Y = 96; // 6.0m corner lamp-pier crown
const SPIRE_TOP_Y = 114; // 7.125m central fountain spire finial

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Occupied footprint spans x = 4..211 (cx = 108), z = 4..211 (cz = 108), y = 0..114
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const FOUNTAIN_BASIN = Object.freeze({
  id: 'central_octagonal_fountain_basin',
  kind: 'octagonal_fountain_basin',
  bedY: r4(BASIN_BED_Y * VOXEL_SIZE),
  lipY: r4(BASIN_RIM_Y * VOXEL_SIZE),
  surfaceY: r4(19.5 * VOXEL_SIZE),
  bedYMeters: r4(BASIN_BED_Y * VOXEL_SIZE),
  rimYMeters: r4(BASIN_RIM_Y * VOXEL_SIZE),
  surfaceYMeters: r4(19.5 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({
    x0: CX - 31,
    y0: BASIN_BED_Y,
    z0: CZ - 31,
    x1: CX + 31,
    y1: BASIN_RIM_Y,
    z1: CZ + 31,
  }),
  rimBoundsVoxels: Object.freeze({
    x0: CX - 38,
    y0: DECK_Y,
    z0: CZ - 38,
    x1: CX + 38,
    y1: BASIN_RIM_Y + 2,
    z1: CZ + 38,
  }),
  min: localPos(CX - 31, BASIN_BED_Y, CZ - 31),
  max: localPos(CX + 32, BASIN_RIM_Y, CZ + 32),
  liveShaderWater: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PIER_CAP_Y - DECK_Y) * VOXEL_SIZE)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'civic_flagstone_plaza_court',
      name: '石砌喷泉坪广场主坪',
      floor: 1,
      floorYMeters: r3(DECK_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 14, x1: 201, y0: DECK_Y + 1, y1: PIER_CAP_Y, z0: 14, z1: 201 }),
      walkable: true,
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_plaza_entry',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(36 * VOXEL_SIZE),
      clearHeightMeters: r3((PIER_CAP_Y - DECK_Y) * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: CX - 18, x1: CX + 17, y0: DECK_Y + 1, y1: PIER_CAP_Y, z0: 201, z1: 211 }),
    }),
    Object.freeze({
      id: 'north_plaza_entry',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(36 * VOXEL_SIZE),
      clearHeightMeters: r3((PIER_CAP_Y - DECK_Y) * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: CX - 18, x1: CX + 17, y0: DECK_Y + 1, y1: PIER_CAP_Y, z0: 4, z1: 14 }),
    }),
    Object.freeze({
      id: 'west_plaza_entry',
      face: 'left',
      floor: 1,
      clearWidthMeters: r3(36 * VOXEL_SIZE),
      clearHeightMeters: r3((PIER_CAP_Y - DECK_Y) * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 4, x1: 14, y0: DECK_Y + 1, y1: PIER_CAP_Y, z0: CZ - 18, z1: CZ + 17 }),
    }),
    Object.freeze({
      id: 'east_plaza_entry',
      face: 'right',
      floor: 1,
      clearWidthMeters: r3(36 * VOXEL_SIZE),
      clearHeightMeters: r3((PIER_CAP_Y - DECK_Y) * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 201, x1: 211, y0: DECK_Y + 1, y1: PIER_CAP_Y, z0: CZ - 18, z1: CZ + 17 }),
    }),
  ]),
  waterCavities: Object.freeze([FOUNTAIN_BASIN]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '石砌喷泉坪',
  nameZh: '石砌喷泉坪',
  nameEn: 'Flagstone Fountain Plaza Square',
  lore: '青石排水明沟环绕八角涌泉水池，清晨挑水妇人常倚着池畔石栏闲话家常，水声掩去半条街的喧闹。',
  category: 'building',
  archetype: 'SettlementLayoutPlannerBase',
  baseClass: 'SettlementLayoutPlannerBase',
  polityId: 'kingdom_greyharbor_south',
  stories: 1,
  footprintW: r3(208 * VOXEL_SIZE),
  footprintD: r3(208 * VOXEL_SIZE),
  wallHeightM: r3(PIER_CAP_Y * VOXEL_SIZE),
  totalHeightM: r3(SPIRE_TOP_Y * VOXEL_SIZE),
  roofStyle: 'open_civic_plaza_spire',
  massingTopology: 'octagonal_fountain_courtyard',
  signatureFeature: 'multi_tiered_stone_fountain_spire_and_corner_lamp_piers',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: FOUNTAIN_BASIN,
  tags: Object.freeze(['plaza', 'fountain', 'civic_square', 'flagstone', 'water_basin']),
});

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
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

// Coarse-quantized painter keeps rich stone variation while allowing greedy meshing
function coarsePaint(kind, base, step = 6) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

// Octagonal distance metric: max(|dx|, |dz|, (|dx| + |dz|) * 0.7071)
function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.7071);
}

// Fill or clear an octagonal layer ring between rInner and rOuter
function fillOctRing(g, cx, cz, y0, y1, rInner, rOuter, color, mat = 1) {
  const rad = Math.ceil(rOuter);
  for (let dz = -rad; dz <= rad; dz += 1) {
    for (let dx = -rad; dx <= rad; dx += 1) {
      const d = octDist(dx, dz);
      if (d <= rOuter && d >= rInner) {
        clampBox(g, cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, color, mat);
      }
    }
  }
}

// Wrought-iron civic lantern suspended from a bracket or crowning a bollard
function addCivicLantern(g, cx, topY, cz, P, glassSpecs, face) {
  clampBox(g, cx - 1, topY - 1, cz - 1, cx + 1, topY + 1, cz + 1, P.ironDark, 'forged_metal');
  clampBox(g, cx - 3, topY - 3, cz - 3, cx + 3, topY - 2, cz + 3, P.ironMid, 'forged_metal');
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 4, cz + 2, P.lanternGlow, 'emissive_glass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 9, cz + dz, cx + dx, topY - 4, cz + dz, P.ironDark, 'forged_metal');
    }
  }
  clampBox(g, cx - 3, topY - 10, cz - 3, cx + 3, topY - 10, cz + 3, P.bronzeMid, 'forged_metal');
  clampBox(g, cx - 1, topY - 12, cz - 1, cx + 1, topY - 11, cz + 1, P.ironDark, 'forged_metal');

  const side = face === 'left' || face === 'right';
  glassSpecs.push({
    face,
    plane: side ? cx : cz,
    u: side ? cz : cx,
    v: topY - 6.5,
    d: 0,
    size: [r3(5 * VOXEL_SIZE), r3(6 * VOXEL_SIZE)],
    tint: 0xffe29a,
  });
}

// Carved stone planter bench with oak seat slats and flowering boxwood shrub
function addPlanterBench(g, x0, z0, x1, z1, yBase, P) {
  const wideX = x1 - x0 >= z1 - z0;
  // Carved limestone planter & bench plinth
  clampBox(g, x0, yBase, z0, x1, yBase + 6, z1, P.limestoneLight);
  clampBox(g, x0 - 1, yBase + 6, z0 - 1, x1 + 1, yBase + 7, z1 + 1, P.limestoneCap);

  if (wideX) {
    // Central oak bench seat flanked by twin raised stone planter boxes
    clampBox(g, x0 + 10, yBase + 7, z0 + 1, x1 - 10, yBase + 8, z1 - 1, P.oakPlank);
    for (const px0 of [x0, x1 - 9]) {
      const px1 = px0 + 9;
      clampBox(g, px0, yBase + 7, z0, px1, yBase + 13, z1, P.terracottaTrim);
      clampBox(g, px0 - 1, yBase + 13, z0 - 1, px1 + 1, yBase + 14, z1 + 1, P.limestoneCap);
      clampBox(g, px0 + 1, yBase + 14, z0 + 1, px1 - 1, yBase + 14, z1 - 1, P.soilDark);
      const pcx = Math.round((px0 + px1) * 0.5);
      const pcz = Math.round((z0 + z1) * 0.5);
      g.ellipsoid(pcx, yBase + 18, pcz, 4.5, 4.5, 4.5, P.foliageDark);
      g.ellipsoid(pcx, yBase + 20, pcz, 3.2, 3.2, 3.2, P.foliageLight);
      clampBox(g, pcx - 2, yBase + 20, pcz - 1, pcx - 1, yBase + 21, pcz, P.bloomCrimson);
      clampBox(g, pcx + 1, yBase + 21, pcz + 1, pcx + 2, yBase + 22, pcz + 2, P.bloomGold);
    }
  } else {
    clampBox(g, x0 + 1, yBase + 7, z0 + 10, x1 - 1, yBase + 8, z1 - 10, P.oakPlank);
    for (const pz0 of [z0, z1 - 9]) {
      const pz1 = pz0 + 9;
      clampBox(g, x0, yBase + 7, pz0, x1, yBase + 13, pz1, P.terracottaTrim);
      clampBox(g, x0 - 1, yBase + 13, pz0 - 1, x1 + 1, yBase + 14, pz1 + 1, P.limestoneCap);
      clampBox(g, x0 + 1, yBase + 14, pz0 + 1, x1 - 1, yBase + 14, pz1 - 1, P.soilDark);
      const pcx = Math.round((x0 + x1) * 0.5);
      const pcz = Math.round((pz0 + pz1) * 0.5);
      g.ellipsoid(pcx, yBase + 18, pcz, 4.5, 4.5, 4.5, P.foliageDark);
      g.ellipsoid(pcx, yBase + 20, pcz, 3.2, 3.2, 3.2, P.foliageLight);
      clampBox(g, pcx - 1, yBase + 20, pcz - 2, pcx, yBase + 21, pcz - 1, P.bloomCrimson);
      clampBox(g, pcx + 1, yBase + 21, pcz + 1, pcx + 2, yBase + 22, pcz + 2, P.bloomGold);
    }
  }
}

// Carved perimeter stone balustrade segment with turned balusters & intermediate newel post
function addBalustradeRun(g, axis, fixedCoord, u0, u1, yBase, P) {
  const isX = axis === 'x';
  const put = (uA, yA, dA, uB, yB, dB, col, mat = 1) => {
    if (isX) {
      clampBox(g, uA, yA, fixedCoord + dA, uB, yB, fixedCoord + dB, col, mat);
    } else {
      clampBox(g, fixedCoord + dA, yA, uA, fixedCoord + dB, yB, uB, col, mat);
    }
  };
  // Continuous stepped curb plinth & upper moulded handrail coping
  put(u0, yBase, -2, u1, yBase + 3, 2, P.bluestoneMid);
  put(u0, yBase + 4, -2, u1, yBase + 5, 2, P.limestoneLight);
  put(u0, yBase + 15, -3, u1, yBase + 16, 3, P.limestoneCap);
  // Turned carved balusters every 5 voxels
  for (let u = u0 + 3; u <= u1 - 3; u += 5) {
    put(u - 1, yBase + 6, -1, u + 1, yBase + 7, 1, P.limestoneLight);
    put(u, yBase + 8, -1, u, yBase + 13, 1, P.travertineMid);
    put(u - 1, yBase + 14, -1, u + 1, yBase + 14, 1, P.limestoneLight);
  }
  // Central stone newel pier breaking the run with bronze finial orb
  const um = Math.round((u0 + u1) * 0.5);
  put(um - 3, yBase, -3, um + 3, yBase + 18, 3, P.limestoneLight);
  put(um - 4, yBase + 17, -4, um + 4, yBase + 18, 4, P.limestoneCap);
  put(um - 2, yBase + 19, -2, um + 2, yBase + 21, 2, P.terracottaTrim);
  put(um - 1, yBase + 22, -1, um + 1, yBase + 23, 1, P.bronzeBright, 'forged_metal');
}

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    plinthDark: coarsePaint('ashlar', 0x5c6068, 6),
    bluestoneMid: coarsePaint('ashlar', 0x6f7782, 6),
    bluestoneLight: 0x868f9a,
    flagstoneWarm: coarsePaint('ashlar', 0xc9bfa9, 8),
    flagstoneAlt: coarsePaint('ashlar', 0xb6ab96, 8),
    travertineMid: coarsePaint('ashlar', 0xd9cfba, 6),
    limestoneLight: 0xe4dcc9,
    limestoneCap: 0xefe9da,
    basinDryBed: coarsePaint('ashlar', 0x8a867c, 6),
    basinDryStone: coarsePaint('ashlar', 0x9c9689, 6),
    mortarJoint: 0x6b655a,
    terracottaTrim: 0xb85e42,
    oakPlank: coarsePaint('timber', 0x7c5737, 4),
    soilDark: 0x4b3828,
    foliageDark: 0x3b6e3c,
    foliageLight: 0x5d9452,
    bloomCrimson: 0xd94e5a,
    bloomGold: 0xf2c144,
    ironDark: 0x2c3238,
    ironMid: 0x444c54,
    bronzeDark: 0x7a592b,
    bronzeMid: 0xb6863c,
    bronzeBright: 0xdcb054,
    verdigris: 0x52857a,
    lanternGlow: 0xffd97d,
    bannerBlue: 0x285680,
    bannerGold: 0xd9a844,
  };

  const _fnMats = new WeakMap([
    [P.plinthDark, 'ashlar'],
    [P.bluestoneMid, 'ashlar'],
    [P.flagstoneWarm, 'ashlar'],
    [P.flagstoneAlt, 'ashlar'],
    [P.travertineMid, 'ashlar'],
    [P.basinDryBed, 'ashlar'],
    [P.basinDryStone, 'ashlar'],
    [P.oakPlank, 'timber'],
  ]);
  const _hexMats = new Map([
    [P.bluestoneLight, 'ashlar'],
    [P.limestoneLight, 'ashlar'],
    [P.limestoneCap, 'ashlar'],
    [P.mortarJoint, 'ashlar'],
    [P.terracottaTrim, 'plaster'],
    [P.soilDark, 'soil'],
    [P.foliageDark, 'foliage'],
    [P.foliageLight, 'foliage'],
    [P.bloomCrimson, 'foliage'],
    [P.bloomGold, 'foliage'],
    [P.ironDark, 'forged_metal'],
    [P.ironMid, 'forged_metal'],
    [P.bronzeDark, 'metal'],
    [P.bronzeMid, 'brass'],
    [P.bronzeBright, 'brass'],
    [P.verdigris, 'metal'],
    [P.bannerBlue, 'fabric'],
    [P.bannerGold, 'fabric'],
  ]);
  const _resolveMat = (color, mat) => {
    if (mat !== undefined && mat !== 1 && mat !== 'matte' && mat !== 'matte_voxel') return mat;
    if (typeof color === 'function') return _fnMats.get(color) ?? 'ashlar';
    return _hexMats.get(color) ?? 'ashlar';
  };
  const _origSet = g.set.bind(g);
  const _origBox = g.box.bind(g);
  const _origEll = g.ellipsoid.bind(g);
  g.set = (x, y, z, color, mat) => _origSet(x, y, z, color, _resolveMat(color, mat));
  g.box = (x0, y0, z0, x1, y1, z1, color, mat) => _origBox(x0, y0, z0, x1, y1, z1, color, _resolveMat(color, mat));
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, color, mat) => _origEll(cx, cy, cz, rx, ry, rz, color, _resolveMat(color, mat));

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED CIVIC FLAGSTONE PLAZA DECK & FOUR CARDINAL STAIRWAYS (y = 0..8)
  // =========================================================================
  // Solid grounded stone foundation plinth across x = 8..207, z = 8..207, y = 0..8
  clampBox(g, 8, 0, 8, 207, 4, 207, P.plinthDark);
  clampBox(g, 10, 5, 10, 205, DECK_Y, 205, P.flagstoneWarm);

  // Outer perimeter stone skirt & bluestone coping edge (y = 0..8)
  clampBox(g, 8, 5, 8, 207, DECK_Y, 13, P.bluestoneMid);
  clampBox(g, 8, 5, 202, 207, DECK_Y, 207, P.bluestoneMid);
  clampBox(g, 8, 5, 8, 13, DECK_Y, 207, P.bluestoneMid);
  clampBox(g, 202, 5, 8, 207, DECK_Y, 207, P.bluestoneMid);

  // Checkerboard travertine & warm flagstone paving pattern across the courtyard
  for (let z = 14; z <= 198; z += 16) {
    for (let x = 14; x <= 198; x += 16) {
      if (((Math.floor(x / 16) + Math.floor(z / 16)) % 2) === 0) {
        clampBox(g, x, DECK_Y, z, Math.min(201, x + 15), DECK_Y, Math.min(201, z + 15), P.flagstoneAlt);
      }
    }
  }

  // Cardinal bluestone ceremonial walkways meeting at the central fountain
  clampBox(g, CX - 14, DECK_Y, 10, CX + 14, DECK_Y, 205, P.bluestoneMid);
  clampBox(g, 10, DECK_Y, CZ - 14, 205, DECK_Y, CZ + 14, P.bluestoneMid);
  clampBox(g, CX - 10, DECK_Y, 10, CX + 10, DECK_Y, 205, P.travertineMid);
  clampBox(g, 10, DECK_Y, CZ - 10, 205, DECK_Y, CZ + 10, P.travertineMid);

  // Concentric octagonal flagstone apron & recessed dry-stone drainage gutter around fountain
  fillOctRing(g, CX, CZ, DECK_Y, DECK_Y, 44, 52, P.bluestoneLight);
  fillOctRing(g, CX, CZ, DECK_Y, DECK_Y, 40, 42, P.plinthDark);
  // Carve 1-voxel deep recessed bluestone drainage gutter ring (r = 41..42, y = DECK_Y)
  for (let dz = -43; dz <= 43; dz += 1) {
    for (let dx = -43; dx <= 43; dx += 1) {
      const d = octDist(dx, dz);
      if (d >= 40.5 && d <= 42.2) {
        g.set(CX + dx, DECK_Y, CZ + dz, 0);
      }
    }
  }

  // Four broad cardinal granite entrance stairways grounded cleanly to y = 0 (reaching x/z = 4 & 211)
  for (let step = 0; step < 4; step += 1) {
    const sy = 2 + step * 2;
    const off = 4 + step;
    // North entry steps (z = 4..7)
    clampBox(g, CX - 18, 0, off, CX + 18, sy, off + 1, P.limestoneLight);
    // South entry steps (z = 208..211)
    clampBox(g, CX - 18, 0, 215 - off - 1, CX + 18, sy, 215 - off, P.limestoneLight);
    // West entry steps (x = 4..7)
    clampBox(g, off, 0, CZ - 18, off + 1, sy, CZ + 18, P.limestoneLight);
    // East entry steps (x = 208..211)
    clampBox(g, 215 - off - 1, 0, CZ - 18, 215 - off, sy, CZ + 18, P.limestoneLight);
  }

  // Low stepped granite entry cheek bollards flanking all 4 stairways
  const entryBollards = [
    [CX - 20, 10], [CX + 20, 10],
    [CX - 20, 205], [CX + 20, 205],
    [10, CZ - 20], [10, CZ + 20],
    [205, CZ - 20], [205, CZ + 20],
  ];
  for (const [bx, bz] of entryBollards) {
    clampBox(g, bx - 4, 0, bz - 4, bx + 4, DECK_Y + 20, bz + 4, P.limestoneLight);
    clampBox(g, bx - 5, DECK_Y + 18, bz - 5, bx + 5, DECK_Y + 20, bz + 5, P.limestoneCap);
    clampBox(g, bx - 3, DECK_Y + 21, bz - 3, bx + 3, DECK_Y + 23, bz + 3, P.terracottaTrim);
    // Wrought-iron entrance lantern pedestal on each cardinal bollard
    clampBox(g, bx - 1, DECK_Y + 24, bz - 1, bx + 1, DECK_Y + 36, bz + 1, P.ironDark, 'forged_metal');
    clampBox(g, bx - 2, DECK_Y + 37, bz - 2, bx + 2, DECK_Y + 41, bz + 2, P.lanternGlow, 'emissive_glass');
    clampBox(g, bx - 3, DECK_Y + 42, bz - 3, bx + 3, DECK_Y + 43, bz + 3, P.ironMid, 'forged_metal');
    clampBox(g, bx, DECK_Y + 44, bz, bx, DECK_Y + 46, bz, P.bronzeBright, 'forged_metal');
  }

  // =========================================================================
  // 2. OCTAGONAL CARVED STONE BASIN (DRY-STONE CAVITY ONLY - ZERO WATER!)
  // =========================================================================
  // Stepped octagonal base seat around the outer basin wall (y = 8..13)
  fillOctRing(g, CX, CZ, DECK_Y + 1, DECK_Y + 4, 34, 38, P.bluestoneMid);
  // Solid dry-stone mosaic floor inside the basin (y = 8..9, cavity begins at BASIN_BED_Y = 10)
  fillOctRing(g, CX, CZ, DECK_Y, BASIN_BED_Y - 1, 0, 34, P.basinDryBed);
  // Subtle dry-stone concentric inlay stone ring on the dry basin floor (y = 9)
  fillOctRing(g, CX, CZ, BASIN_BED_Y - 1, BASIN_BED_Y - 1, 16, 19, P.basinDryStone);

  // Carved octagonal stone basin rim wall (r = 31..35, y = 10..21)
  fillOctRing(g, CX, CZ, BASIN_BED_Y, BASIN_RIM_Y - 1, 31, 35, P.travertineMid);
  // Projecting bevelled limestone coping cap around the basin lip (y = 21..22)
  fillOctRing(g, CX, CZ, BASIN_RIM_Y - 1, BASIN_RIM_Y, 30, 37, P.limestoneCap);
  // Terracotta & bronze civic trim medallions around the 8 octagonal rim piers
  const octAngles = [0, 45, 90, 135, 180, 225, 270, 315];
  for (const deg of octAngles) {
    const rad = (deg * Math.PI) / 180;
    const rx = Math.round(CX + Math.cos(rad) * 35);
    const rz = Math.round(CZ + Math.sin(rad) * 35);
    clampBox(g, rx - 3, DECK_Y + 1, rz - 3, rx + 3, BASIN_RIM_Y + 1, rz + 3, P.limestoneLight);
    clampBox(g, rx - 2, BASIN_RIM_Y + 2, rz - 2, rx + 2, BASIN_RIM_Y + 3, rz + 2, P.bronzeMid, 'forged_metal');
    clampBox(g, rx - 1, BASIN_RIM_Y + 4, rz - 1, rx + 1, BASIN_RIM_Y + 5, rz + 1, P.bronzeBright, 'forged_metal');
  }

  // =========================================================================
  // 3. MULTI-TIERED CARVED STONE PEDESTAL FOUNTAIN SPIRE (y = 10..114)
  // =========================================================================
  // Tier 0: Heavy octagonal sculpted stone base plinth inside the dry basin (y = 10..28)
  fillOctRing(g, CX, CZ, BASIN_BED_Y, 16, 0, 14, P.bluestoneMid);
  fillOctRing(g, CX, CZ, 17, 26, 0, 11, P.travertineMid);
  fillOctRing(g, CX, CZ, 27, 29, 0, 13, P.limestoneCap);
  // Four cardinal bronze water-spout escutcheons & dry carved spout pipes on Tier 0
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    clampBox(g, CX + dx * 12 - 2, 19, CZ + dz * 12 - 2, CX + dx * 12 + 2, 24, CZ + dz * 12 + 2, P.bronzeDark, 'forged_metal');
    clampBox(g, CX + dx * 15 - 1, 21, CZ + dz * 15 - 1, CX + dx * 15 + 1, 22, CZ + dz * 15 + 1, P.bronzeBright, 'forged_metal');
  }

  // Tier 1: Fluted central column & wide sculpted lower stone catch-bowl (y = 30..53)
  fillOctRing(g, CX, CZ, 30, 41, 0, 7, P.limestoneLight);
  // Carved radial stone acanthus corbel ribs supporting the lower bowl
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    for (let s = 0; s < 5; s += 1) {
      const dist = 7 + s * 2;
      const sx = Math.round(CX + dx * dist * (dx && dz ? 0.7 : 1));
      const sz = Math.round(CZ + dz * dist * (dx && dz ? 0.7 : 1));
      clampBox(g, sx - 1, 36 + s * 2, sz - 1, sx + 1, 38 + s * 2, sz + 1, P.limestoneCap);
    }
  }
  // Wide scalloped lower catch-bowl (y = 44..52, radius 18, hollowed dry inside!)
  fillOctRing(g, CX, CZ, 44, 46, 0, 14, P.travertineMid);
  fillOctRing(g, CX, CZ, 47, 48, 0, 18, P.limestoneLight);
  fillOctRing(g, CX, CZ, 49, 52, 15, 19, P.limestoneCap);
  fillOctRing(g, CX, CZ, 51, 52, 18, 20, P.terracottaTrim);
  // Bronze overflow spouts around the lower bowl rim
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    clampBox(g, CX + dx * 20 - 1, 49, CZ + dz * 20 - 1, CX + dx * 20 + 1, 50, CZ + dz * 20 + 1, P.bronzeBright, 'forged_metal');
  }

  // Tier 2: Middle carved baluster column & upper stone catch-bowl (y = 49..80)
  fillOctRing(g, CX, CZ, 49, 68, 0, 5, P.limestoneLight);
  fillOctRing(g, CX, CZ, 56, 58, 0, 6.5, P.bronzeMid, 'forged_metal');
  fillOctRing(g, CX, CZ, 69, 71, 0, 9, P.travertineMid);
  fillOctRing(g, CX, CZ, 72, 74, 0, 12.5, P.limestoneLight);
  fillOctRing(g, CX, CZ, 75, 78, 9.5, 13.5, P.limestoneCap);
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    clampBox(g, CX + dx * 14 - 1, 75, CZ + dz * 14 - 1, CX + dx * 14 + 1, 76, CZ + dz * 14 + 1, P.verdigris, 'forged_metal');
  }

  // Tier 3: Upper carved civic spire pedestal & openwork gilt-bronze finial (y = 75..114)
  fillOctRing(g, CX, CZ, 75, 86, 0, 4, P.limestoneLight);
  fillOctRing(g, CX, CZ, 87, 92, 0, 5.5, P.limestoneCap);
  fillOctRing(g, CX, CZ, 93, 98, 0, 3.2, P.bronzeDark, 'forged_metal');
  // Openwork gilt-bronze civic armillary ring & spire pinnacle (y = 99..114)
  clampBox(g, CX - 1, 99, CZ - 1, CX + 1, 110, CZ + 1, P.bronzeMid, 'forged_metal');
  clampBox(g, CX - 5, 103, CZ - 1, CX + 5, 105, CZ + 1, P.bronzeBright, 'forged_metal');
  clampBox(g, CX - 1, 103, CZ - 5, CX + 1, 105, CZ + 5, P.bronzeBright, 'forged_metal');
  clampBox(g, CX - 3, 107, CZ - 3, CX + 3, 108, CZ + 3, P.verdigris, 'forged_metal');
  clampBox(g, CX, 111, CZ, CX, SPIRE_TOP_Y, CZ, P.bronzeBright, 'forged_metal');

  // =========================================================================
  // 4. FOUR CORNER ARCHED LAMP-PIERS WITH WROUGHT-IRON LANTERNS (y = 0..104)
  // =========================================================================
  const cornerPiers = [
    { id: 'nw', x0: 10, x1: 34, z0: 10, z1: 34, inX: 1, inZ: 1 },
    { id: 'ne', x0: 181, x1: 205, z0: 10, z1: 34, inX: -1, inZ: 1 },
    { id: 'sw', x0: 10, x1: 34, z0: 181, z1: 205, inX: 1, inZ: -1 },
    { id: 'se', x0: 181, x1: 205, z0: 181, z1: 205, inX: -1, inZ: -1 },
  ];

  for (const [idx, p] of cornerPiers.entries()) {
    const px = Math.round((p.x0 + p.x1) * 0.5);
    const pz = Math.round((p.z0 + p.z1) * 0.5);

    // Rusticated bluestone base plinth grounded at y = 0..26
    clampBox(g, p.x0 - 2, 0, p.z0 - 2, p.x1 + 2, 16, p.z1 + 2, P.plinthDark);
    clampBox(g, p.x0 - 1, 16, p.z0 - 1, p.x1 + 1, 26, p.z1 + 1, P.bluestoneMid);
    clampBox(g, p.x0 - 2, 25, p.z0 - 2, p.x1 + 2, 27, p.z1 + 2, P.limestoneCap);

    // Main carved travertine lamp-pier tower shaft (y = 28..86)
    clampBox(g, p.x0, 28, p.z0, p.x1, 86, p.z1, P.travertineMid);

    // Mid terracotta & limestone belt stringcourse (y = 54..58)
    clampBox(g, p.x0 - 2, 54, p.z0 - 2, p.x1 + 2, 55, p.z1 + 2, P.limestoneCap);
    clampBox(g, p.x0 - 2, 56, p.z0 - 2, p.x1 + 2, 57, p.z1 + 2, P.terracottaTrim);

    // Stepped corner pilasters on all 4 vertical faces of each corner lamp-pier
    const fRear = wallFrame(g, 'rear', p.z0);
    const fFront = wallFrame(g, 'front', p.z1);
    const fLeft = wallFrame(g, 'left', p.x0);
    const fRight = wallFrame(g, 'right', p.x1);
    for (const ux of [p.x0 + 3, p.x1 - 3]) {
      steppedPier(fRear, { center: ux, base: 28, spring: 84, half: 2, stone: P.limestoneLight, trim: P.terracottaTrim });
      steppedPier(fFront, { center: ux, base: 28, spring: 84, half: 2, stone: P.limestoneLight, trim: P.terracottaTrim });
    }
    for (const uz of [p.z0 + 3, p.z1 - 3]) {
      steppedPier(fLeft, { center: uz, base: 28, spring: 84, half: 2, stone: P.limestoneLight, trim: P.terracottaTrim });
      steppedPier(fRight, { center: uz, base: 28, spring: 84, half: 2, stone: P.limestoneLight, trim: P.terracottaTrim });
    }

    // Recessed arched lamp-niches carved on all 4 upper shaft faces (y = 60..80) + archRing crowns
    g.clearBox(px - 5, 60, p.z0 - 1, px + 5, 76, p.z1 + 1);
    g.clearBox(p.x0 - 1, 60, pz - 5, p.x1 + 1, 76, pz + 5);
    // Warm glowing lantern core suspended inside the open arched belfry-style lamp chamber!
    clampBox(g, px - 3, 64, pz - 3, px + 3, 73, pz + 3, P.lanternGlow, 'emissive_glass');
    for (const dx of [-3, 3]) {
      for (const dz of [-3, 3]) {
        clampBox(g, px + dx, 63, pz + dz, px + dx, 74, pz + dz, P.ironDark, 'forged_metal');
      }
    }
    clampBox(g, px - 4, 62, pz - 4, px + 4, 63, pz + 4, P.bronzeMid, 'forged_metal');
    clampBox(g, px - 4, 74, pz - 4, px + 4, 75, pz + 4, P.bronzeMid, 'forged_metal');

    for (const [stamp, uc] of [[fRear, px], [fFront, px], [fLeft, pz], [fRight, pz]]) {
      archRing(stamp, {
        center: uc,
        spring: 72,
        radius: 5,
        thickness: 3,
        depth: 3,
        stone: P.limestoneCap,
        joint: P.mortarJoint,
        key: P.terracottaTrim,
      });
      // Lower recessed carved stone relief panel (y = 32..50)
      stamp(uc - 5, 32, 1, uc + 5, 33, 2, P.limestoneCap);
      stamp(uc - 5, 49, 1, uc + 5, 50, 2, P.limestoneCap);
      stamp(uc - 5, 32, 1, uc - 4, 50, 2, P.limestoneLight);
      stamp(uc + 4, 32, 1, uc + 5, 50, 2, P.limestoneLight);
      stamp(uc - 2, 37, 1, uc + 2, 45, 2, P.bronzeMid, 'forged_metal');
    }

    // Corbelled limestone cornice & stepped pyramidal stone pavilion cap (y = 86..96)
    clampBox(g, p.x0 - 2, 86, p.z0 - 2, p.x1 + 2, 88, p.z1 + 2, P.limestoneCap);
    clampBox(g, p.x0 - 3, 89, p.z0 - 3, p.x1 + 3, 91, p.z1 + 3, P.terracottaTrim);
    clampBox(g, p.x0, 92, p.z0, p.x1, 93, p.z1, P.limestoneLight);
    clampBox(g, px - 7, 94, pz - 7, px + 7, 95, pz + 7, P.terracottaTrim);
    clampBox(g, px - 4, 96, pz - 4, px + 4, 97, pz + 4, P.limestoneCap);
    // Wrought-iron & gilt-bronze crown finial (y = 98..104)
    clampBox(g, px - 2, 98, pz - 2, px + 2, 100, pz + 2, P.bronzeDark, 'forged_metal');
    clampBox(g, px - 1, 101, pz - 1, px + 1, 102, pz + 1, P.bronzeBright, 'forged_metal');
    clampBox(g, px, 103, pz, px, 104, pz, P.ironDark, 'forged_metal');

    // Wrought-iron scroll bracket & hanging civic lantern projecting inward toward the square
    const lx = px + p.inX * 15;
    const lz = pz + p.inZ * 15;
    clampBox(g, Math.min(px, lx), 56, pz, Math.max(px, lx), 57, pz, P.ironDark, 'forged_metal');
    clampBox(g, px, 56, Math.min(pz, lz), px, 57, Math.max(pz, lz), P.ironDark, 'forged_metal');
    addCivicLantern(g, lx, 55, pz, P, glassSpecs, p.inX > 0 ? 'right' : 'left');
    addCivicLantern(g, px, 55, lz, P, glassSpecs, p.inZ > 0 ? 'front' : 'rear');

    // Ceremonial civic banners (`clothParts`) hanging from iron arms on outer faces of each pier
    const outZ = p.inZ > 0 ? p.z0 - 3.5 : p.z1 + 3.5;
    const outX = p.inX > 0 ? p.x0 - 3.5 : p.x1 + 3.5;
    clampBox(g, px - 4, 83, Math.min(pz, Math.round(outZ)), px + 4, 84, Math.max(pz, Math.round(outZ)), P.ironDark, 'forged_metal');
    clampBox(g, Math.min(px, Math.round(outX)), 83, pz - 4, Math.max(px, Math.round(outX)), 84, pz + 4, P.ironDark, 'forged_metal');
    clothSpecs.push({
      pos: [px, 72, outZ],
      size: [0.62, 1.48],
      tint: idx % 2 === 0 ? P.bannerBlue : P.bannerGold,
      pin: 'top',
      amplitude: 0.045,
    });
    clothSpecs.push({
      pos: [outX, 72, pz],
      size: [0.62, 1.48],
      rotation: [0, Math.PI * 0.5, 0],
      tint: idx % 2 === 0 ? P.bannerGold : P.bannerBlue,
      pin: 'top',
      amplitude: 0.045,
    });
  }

  // =========================================================================
  // 5. CARVED PERIMETER BALUSTRADES & STONE PLANTER BENCHES
  // =========================================================================
  // Eight carved balustrade runs enclosing the 4 sides while leaving cardinal entries open
  // North & South runs (z = 12 and z = 203, x = 35..87 and x = 129..180)
  for (const bz of [12, 203]) {
    addBalustradeRun(g, 'x', bz, 35, 86, DECK_Y + 1, P);
    addBalustradeRun(g, 'x', bz, 129, 180, DECK_Y + 1, P);
  }
  // West & East runs (x = 12 and x = 203, z = 35..86 and z = 129..180)
  for (const bx of [12, 203]) {
    addBalustradeRun(g, 'z', bx, 35, 86, DECK_Y + 1, P);
    addBalustradeRun(g, 'z', bx, 129, 180, DECK_Y + 1, P);
  }

  // Eight carved stone planter benches arranged symmetrically inside the balustrades
  addPlanterBench(g, 42, 19, 80, 27, DECK_Y + 1, P);
  addPlanterBench(g, 135, 19, 173, 27, DECK_Y + 1, P);
  addPlanterBench(g, 42, 188, 80, 196, DECK_Y + 1, P);
  addPlanterBench(g, 135, 188, 173, 196, DECK_Y + 1, P);
  addPlanterBench(g, 19, 42, 27, 80, DECK_Y + 1, P);
  addPlanterBench(g, 19, 135, 27, 173, DECK_Y + 1, P);
  addPlanterBench(g, 188, 42, 196, 80, DECK_Y + 1, P);
  addPlanterBench(g, 188, 135, 196, 173, DECK_Y + 1, P);

  // =========================================================================
  // 6. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
  // =========================================================================
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - cx) * VOXEL_SIZE),
      r4((y - minVY) * VOXEL_SIZE),
      r4((z - cz) * VOXEL_SIZE),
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
        pane.rotation = Object.freeze([0, r4(Math.PI * 0.5), 0]);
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
        phase: r3(idx * 0.77),
      };
      if (cs.rotation) {
        part.rotation = Object.freeze(cs.rotation.map((v) => r4(v)));
      }
      return Object.freeze(part);
    })
  );

  const h = finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
  h.kineticParts = kineticParts;
  h.fluidContainers = fluidContainers;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}


export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: FOUNTAIN_BASIN.id,
    kind: FOUNTAIN_BASIN.kind,
    closedShell: true,
    initialMass: 0,
    floorY: FOUNTAIN_BASIN.bedY,
    rimY: FOUNTAIN_BASIN.lipY,
    maxFillY: FOUNTAIN_BASIN.surfaceY,
    bounds: Object.freeze({
      min: Object.freeze({ x: FOUNTAIN_BASIN.min[0], y: FOUNTAIN_BASIN.min[1], z: FOUNTAIN_BASIN.min[2] }),
      max: Object.freeze({ x: FOUNTAIN_BASIN.max[0], y: FOUNTAIN_BASIN.max[1], z: FOUNTAIN_BASIN.max[2] }),
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'fountain_plaza_south_edge',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 7.1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 7.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'fountain_plaza',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'fountain_plaza_station',
      kind: 'station',
      domain: 'landmark',
      socket: 'fountain_plaza_south_edge',
      at: Object.freeze([0, 0, 5.5]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13,7.19,13],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"civic_flagstone_plaza_court","floorId":0,"floorY":0,"ceiling":4,"kind":"plaza","x":0,"z":0,"hx":5,"hz":5}],"connectors":[],"targets":[{"id":"target_fountain_plaza","kind":"landmark","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"civic_flagstone_plaza_court"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"civic_flagstone_plaza_court","floorId":0,"floorY":0,"ceiling":4,"kind":"plaza","x":-2.2625,"z":0,"hx":2.7375,"hz":5},{"roomId":"civic_flagstone_plaza_court_alcove","floorId":0,"floorY":0,"ceiling":4,"kind":"alcove","x":2.8625,"z":0,"hx":2.1375,"hz":5}],"connectors":[{"id":"door_alt_civic_flagstone_plaza_court_alcove","kind":"doorway","from":"civic_flagstone_plaza_court","to":"civic_flagstone_plaza_court_alcove","points":[[-0.62,0,0],[1.58,0,0]]}],"targets":[{"id":"target_fountain_plaza","kind":"landmark","at":[-2.2625,0,0]},{"id":"civic_flagstone_plaza_court_alcove_target","kind":"room","at":[2.8625,0,0]}],"parts":[{"id":"finish_trim","roomId":"civic_flagstone_plaza_court"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  kineticParts,
  fluidContainers,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  roomKit,
  build,
});

const _ROOMKIT_FLOORS = Object.freeze([0]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
