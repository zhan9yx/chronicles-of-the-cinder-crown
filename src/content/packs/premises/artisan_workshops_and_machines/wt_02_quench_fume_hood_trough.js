/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/wt_02_quench_fume_hood_trough.js
 * Phase 1 Procedural Water Features (WT-02 Seat 2) Mastercraft furnishing module:
 * `c11_mch_quench_fume_hood_trough` (淬火导烟油槽 / Fume-Hooded Mineral Oil Quench Trough).
 *
 * Smithy mineral-oil quenching station:
 * - Four grounded basalt stone feet at y = 0 supporting a heavy riveted iron-and-firebrick
 *   quenching trough with a deep recessed dry-stone and iron basin cavity (zero baked
 *   static fluid voxels; live mineral-oil surface driven by runtime `waterFeatures` and
 *   recorded in `spec.waterBasin` and `interiorMeta.waterCavities`).
 * - Overhanging riveted copper-and-iron pyramidal fume hood with riveted corner seams,
 *   verdigris copper plates, damper lever, and a TRUE hollow unobstructed vertical exhaust
 *   flue straight through the top collar (`interiorMeta.flueChannels`).
 * - Side-mounted forged-iron quenching tongs rack, calibrated brass-capped oil-level
 *   dipstick, and cast-brass drain valve with spoked handwheel.
 */

import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mch_quench_fume_hood_trough';

const VOXEL_SIZE = 0.016; // <= 0.02m V3 furnishings_and_interiors standard
const DIM_X = 112; // 1.792m
const DIM_Y = 128; // 2.048m
const DIM_Z = 76; // 1.216m

export const facadePlan = Object.freeze({
  a: 12,
  b: 99,
  c: 12,
  d: 63,
  grade: 10,
  plate: 104,
});

const FLOOR_VY = 18; // 0.288m recessed iron trough bottom
const RIM_VY = 48; // 0.768m rolled iron trough rim
const WATER_VY = 43; // 0.688m live runtime mineral-oil surface
const FLUE_TOP_Y = 123; // 1.968m top exhaust collar

const r4 = (n) => Number(n.toFixed(4));

// Occupied bounds span x = 4..107 (cx = 56), z = 8..67 (cz = 38), y = 0..123
const NOMINAL_CX = 56;
const NOMINAL_CZ = 38;
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const WATER_BASIN = Object.freeze({
  id: 'mineral_oil_quench_cavity',
  kind: 'mineral_oil_quench_trough',
  floorY: r4(FLOOR_VY * VOXEL_SIZE),
  rimY: r4(RIM_VY * VOXEL_SIZE),
  waterY: r4(WATER_VY * VOXEL_SIZE),
  freeboard: r4((RIM_VY - WATER_VY) * VOXEL_SIZE),
  bedYMeters: r4(FLOOR_VY * VOXEL_SIZE),
  rimYMeters: r4(RIM_VY * VOXEL_SIZE),
  surfaceYMeters: r4(WATER_VY * VOXEL_SIZE),
  outlet: localPos(106, 20, 38),
  boundsVoxels: Object.freeze({ x0: 22, y0: FLOOR_VY, z0: 21, x1: 89, y1: RIM_VY, z1: 54 }),
  rimBoundsVoxels: Object.freeze({ x0: 14, y0: 10, z0: 14, x1: 97, y1: RIM_VY, z1: 61 }),
  liveShaderWater: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  waterCavities: Object.freeze([WATER_BASIN]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'quench_hood_exhaust_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 22, x1: 89, y0: 48, y1: 74, z0: 21, z1: 54 }),
      boundsVoxels: Object.freeze({ x0: 50, x1: 61, y0: 74, y1: FLUE_TOP_Y, z0: 32, z1: 43 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '淬火导烟油槽',
  nameZh: '淬火导烟油槽',
  nameEn: 'Fume-Hooded Mineral Oil Quench Trough',
  lore: '石脚铁箍耐火砖砌成深膛淬火油槽，上方铆接紫铜铁皮四坡导烟罩与贯通烟道，侧挂铁钳架、铜标油尺与手轮黄铜放油阀。',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  polityId: 'commonwealth_copperanvil',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  grade: facadePlan.grade,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: WATER_BASIN,
  tags: Object.freeze(['furnishing', 'smithy', 'quench_trough', 'water_feature', 'fume_hood']),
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

function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "mineral_oil_quench_cavity",
    closedShell: true,
    initialMass: 0,
    capacityL: 272,
    spillRimY: 0.768,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "mineral_oil_quench_cavity_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 0.768,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.2112,
      }),
      Object.freeze({
        id: "mineral_oil_quench_cavity_outlet",
        kind: "outlet",
        localPos: Object.freeze({
          x: 0.8,
          y: 0.32,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 0,
          z: 1,
        }),
        radiusM: 0.12,
      }),
    ]),
  }),
]);

function _buildDryRaw(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    basaltFoot: coarsePaint('ashlar', 0x3b3f47, 4),
    basaltTrim: 0x5c626e,
    brickWarm: coarsePaint('tile', 0x914434, 4),
    brickDark: 0x6e3124,
    ironDark: 0x252a30,
    ironMid: 0x3b424c,
    ironHighlight: 0x56606d,
    ironLiner: 0x2c3036,
    copperMid: coarsePaint('metal', 0xb3643b, 4),
    copperDark: 0x8a4a29,
    copperBright: 0xd48354,
    verdigris: 0x4b7f74,
    brassMid: 0xc9963c,
    brassBright: 0xe8be5a,
    oakHandle: 0x6e4a2c,
  };

  // =========================================================================
  // 1. GROUNDED BASALT STONE FEET & RIVETED IRON-AND-BRICK QUENCH TROUGH (y = 0..48)
  //    (STRICTLY DRY RECESSED CAVITY - ZERO BAKED FLUID PLANES!)
  // =========================================================================
  // Four carved basalt corner feet grounded solidly at y = 0..10
  for (const [fx0, fx1] of [[12, 26], [85, 99]]) {
    for (const [fz0, fz1] of [[12, 24], [51, 63]]) {
      clampBox(g, fx0, 0, fz0, fx1, 7, fz1, P.basaltFoot);
      clampBox(g, fx0 + 1, 8, fz0 + 1, fx1 - 1, 10, fz1 - 1, P.basaltTrim);
    }
  }
  // Longitudinal basalt plinth tie-beams between front/rear feet (y = 4..10)
  clampBox(g, 26, 4, 15, 85, 10, 21, P.basaltFoot);
  clampBox(g, 26, 4, 54, 85, 10, 60, P.basaltFoot);

  // Main refractory red-brick quenching trough body (x = 14..97, z = 14..61, y = 11..46)
  clampBox(g, 14, 11, 14, 97, RIM_VY - 2, 61, P.brickWarm);

  // Heavy forged-iron corner angle brackets & horizontal tension bands with brass rivets
  for (const [bx0, bx1] of [[13, 18], [93, 98]]) {
    for (const [bz0, bz1] of [[13, 18], [57, 62]]) {
      clampBox(g, bx0, 11, bz0, bx1, RIM_VY, bz1, P.ironDark, 'forged_metal');
    }
  }
  for (const bandY of [13, 28, 43]) {
    clampBox(g, 13, bandY, 13, 98, bandY + 2, 15, P.ironMid, 'forged_metal');
    clampBox(g, 13, bandY, 60, 98, bandY + 2, 62, P.ironMid, 'forged_metal');
    clampBox(g, 13, bandY, 13, 15, bandY + 2, 62, P.ironMid, 'forged_metal');
    clampBox(g, 96, bandY, 13, 98, bandY + 2, 62, P.ironMid, 'forged_metal');
    for (let rx = 20; rx <= 91; rx += 10) {
      clampBox(g, rx, bandY + 1, 12, rx + 1, bandY + 1, 12, P.brassMid, 'forged_metal');
      clampBox(g, rx, bandY + 1, 63, rx + 1, bandY + 1, 63, P.brassMid, 'forged_metal');
    }
  }
  // Rolled forged-iron trough lip coping (y = 46..48)
  clampBox(g, 13, RIM_VY - 2, 13, 98, RIM_VY, 62, P.ironDark, 'forged_metal');

  // Carve deep recessed iron-lined dry quench cavity (x = 22..89, z = 21..54, y = 18..48)
  g.clearBox(22, FLOOR_VY, 21, 89, RIM_VY + 2, 54);
  // Darkened iron basin liner bottom plate & perforated quench basket rails (y = 16..17)
  clampBox(g, 22, FLOOR_VY - 2, 21, 89, FLOOR_VY - 1, 54, P.ironLiner, 'forged_metal');
  for (let gx = 28; gx <= 84; gx += 14) {
    clampBox(g, gx, FLOOR_VY, 22, gx + 1, FLOOR_VY, 53, P.ironMid, 'forged_metal');
  }
  // Re-ensure open space above bottom grate bars
  g.clearBox(22, FLOOR_VY + 1, 21, 89, RIM_VY + 2, 54);

  // =========================================================================
  // 2. IRON TONGS RACK, OIL-LEVEL DIPSTICK & BRASS DRAIN VALVE
  // =========================================================================
  // Left-side forged-iron quenching tongs rack (x = 5..13, z = 20..56)
  clampBox(g, 6, 40, 20, 13, 42, 22, P.ironDark, 'forged_metal');
  clampBox(g, 6, 40, 53, 13, 42, 55, P.ironDark, 'forged_metal');
  clampBox(g, 6, 40, 19, 8, 42, 56, P.ironHighlight, 'forged_metal');
  // Three hanging blacksmith quenching tongs suspended vertically along the rack
  for (const tz of [27, 38, 49]) {
    // Tongs jaws clasping the rack bar (y = 40..47)
    clampBox(g, 5, 41, tz - 2, 9, 46, tz + 2, P.ironMid, 'forged_metal');
    clampBox(g, 6, 42, tz - 1, 8, 43, tz + 1, P.brassMid, 'forged_metal');
    // Twin hanging forged-iron tongs reins descending to y = 18
    clampBox(g, 5, 18, tz - 1, 6, 40, tz - 1, P.ironDark, 'forged_metal');
    clampBox(g, 5, 18, tz + 1, 6, 40, tz + 1, P.ironDark, 'forged_metal');
  }

  // Calibrated brass-capped oil-level dipstick clipped to front-left rim (x = 24, z = 59)
  clampBox(g, 23, 44, 58, 25, 55, 60, P.ironHighlight, 'forged_metal');
  clampBox(g, 22, 55, 57, 26, 58, 61, P.brassBright, 'forged_metal');
  clampBox(g, 23, 59, 58, 25, 60, 60, P.oakHandle);

  // Right-side cast-brass drain valve & spoked handwheel (x = 98..107, y = 16..26, z = 34..42)
  clampBox(g, 97, 18, 36, 105, 22, 40, P.brassDark ?? P.brassMid, 'forged_metal');
  clampBox(g, 98, 17, 35, 100, 23, 41, P.brassBright, 'forged_metal');
  // Downward-turned brass drain spout nozzle
  clampBox(g, 104, 14, 36, 107, 21, 40, P.brassMid, 'forged_metal');
  // Vertical brass valve stem & spoked handwheel on top
  clampBox(g, 101, 22, 37, 102, 28, 39, P.brassBright, 'forged_metal');
  clampBox(g, 98, 28, 34, 105, 29, 42, P.ironDark, 'forged_metal');
  g.clearBox(100, 28, 36, 103, 29, 40);
  clampBox(g, 101, 28, 34, 102, 29, 42, P.brassMid, 'forged_metal');
  clampBox(g, 98, 28, 37, 105, 29, 39, P.brassMid, 'forged_metal');

  // =========================================================================
  // 3. OVERHANGING RIVETED COPPER-AND-IRON PYRAMIDAL FUME HOOD & HOLLOW FLUE
  // =========================================================================
  // Four riveted iron corner stanchion posts rising from trough corners to hood base (y = 48..75)
  for (const [px, pz] of [[15, 15], [96, 15], [15, 60], [96, 60]]) {
    clampBox(g, px - 2, RIM_VY, pz - 2, px + 2, 75, pz + 2, P.ironDark, 'forged_metal');
    clampBox(g, px - 1, RIM_VY + 4, pz - 1, px + 1, 72, pz + 1, P.ironMid, 'forged_metal');
    // Diagonal forged-iron knee-brace struts stiffening the hood support
    const inX = px < 56 ? 1 : -1;
    strand(g, [[px, 64, pz], [px + inX * 10, 74, pz]], P.ironDark, 1, 'forged_metal');
  }

  // Overhanging riveted copper-and-iron pyramidal fume hood (y = 74..102)
  // Tapers smoothly from x = 9..102, z = 9..66 at y = 74 up to flue collar x = 47..64, z = 29..46 at y = 102
  for (let y = 74; y <= 102; y += 1) {
    const t = (y - 74) / 28; // 0..1
    const hx0 = Math.round(9 + t * (47 - 9));
    const hx1 = Math.round(102 - t * (102 - 64));
    const hz0 = Math.round(9 + t * (29 - 9));
    const hz1 = Math.round(66 - t * (66 - 46));
    const shellCol = y === 74 || y === 75 || y === 101 || y === 102
      ? P.ironDark
      : (y % 9 === 0 ? P.verdigris : P.copperMid);
    // Outer shell perimeter wall (thickness 3 voxels)
    clampBox(g, hx0, y, hz0, hx1, y, hz0 + 2, shellCol, 'forged_metal');
    clampBox(g, hx0, y, hz1 - 2, hx1, y, hz1, shellCol, 'forged_metal');
    clampBox(g, hx0, y, hz0, hx0 + 2, y, hz1, shellCol, 'forged_metal');
    clampBox(g, hx1 - 2, y, hz0, hx1, y, hz1, shellCol, 'forged_metal');
    // Riveted dark-iron corner seam ribs along all 4 hip edges of the pyramid
    clampBox(g, hx0, y, hz0, hx0 + 2, y, hz0 + 2, P.ironDark, 'forged_metal');
    clampBox(g, hx1 - 2, y, hz0, hx1, y, hz0 + 2, P.ironDark, 'forged_metal');
    clampBox(g, hx0, y, hz1 - 2, hx0 + 2, y, hz1, P.ironDark, 'forged_metal');
    clampBox(g, hx1 - 2, y, hz1 - 2, hx1, y, hz1, P.ironDark, 'forged_metal');
  }
  // Riveted bronze guild badge & brass rivets along front fume-hood skirt (y = 75..81)
  clampBox(g, 48, 76, 65, 63, 81, 67, P.brassMid, 'forged_metal');
  clampBox(g, 50, 77, 67, 61, 80, 67, P.copperBright, 'forged_metal');
  for (let rx = 14; rx <= 98; rx += 8) {
    clampBox(g, rx, 75, 67, rx + 1, 75, 67, P.brassBright, 'forged_metal');
    clampBox(g, rx, 75, 8, rx + 1, 75, 8, P.brassBright, 'forged_metal');
  }

  // Vertical riveted copper-and-iron exhaust flue stack rising from y = 102 to y = 123
  clampBox(g, 47, 102, 29, 64, FLUE_TOP_Y, 46, P.copperDark, 'forged_metal');
  // Riveted iron flange rings at base, mid-stack, and top exhaust collar
  for (const fy of [103, 112, FLUE_TOP_Y - 2]) {
    clampBox(g, 45, fy, 27, 66, fy + 2, 48, P.ironDark, 'forged_metal');
  }
  // Exterior iron flue damper-control lever handle projecting east at y = 113
  clampBox(g, 66, 113, 37, 74, 114, 38, P.ironHighlight, 'forged_metal');
  clampBox(g, 73, 110, 36, 75, 116, 39, P.brassBright, 'forged_metal');

  // Re-assert TRUE HOLLOW UNOBSTRUCTED VERTICAL EXHAUST FLUE (x = 50..61, z = 32..43, y = 74..127)
  g.clearBox(50, 74, 32, 61, DIM_Y - 1, 43);

  // =========================================================================
  // 4. LIVE PROCEDURAL MINERAL-OIL SURFACE (`waterFeatures`)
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

  

  const kineticParts = Object.freeze([]);

  return finish(entryId, g, ctx, {
    spec,
    facadePlan,
    interiorMeta,
    kineticParts,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  build,
});

export function build(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}
