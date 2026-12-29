/**
 * @file src/content/packs/cultures/copperanvil_deepforge_railworks/wt_02_basalt_quenching_trough.js
 * Phase 1 Procedural Water Features standalone furnishing module (WT-02 Seat 4):
 * `c4_ca_furn_basalt_quenching_oil_trough` (玄武岩黄铜箍淬火油槽架 / Brass-Hooped Basalt Quenching Oil Trough and Ingot Rack).
 *
 * Dwarven Copperanvil industrial forge furnishing grounded at y = 0:
 * - Monolithic carved dark-basalt rectangular quenching trough on a stepped basalt plinth,
 *   bound with riveted brass tension hoops, forged-iron turnbuckles, geometric corner lugs,
 *   and a front brass drain spigot with valve wheel over a basalt drip catch-bowl.
 * - Deep recessed hollow dry-stone basalt oil cavity (ZERO baked flat fluid voxels) paired
 *   with exact `spec.waterBasin`, `interiorMeta.waterCavities`, and Blueprint 402B dry-shell
 *   `fluidContainers` metadata for runtime 3D fluid filling.
 * - East-side wrought-iron ingot and tongs cooling rack holding stacked cast copper ingots,
 *   forged steel bars, glowing hot billets, and hanging quenching tongs.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_ca_furn_basalt_quenching_oil_trough';

const VOXEL_SIZE = 0.016; // 1.6cm furnishings_and_interiors V3 standard (<= 0.02m)
const DIM_X = 116; // 1.856m
const DIM_Y = 76; // 1.216m
const DIM_Z = 72; // 1.152m

const FLOOR_VY = 16; // 0.256m recessed basalt basin bed
const RIM_VY = 46; // 0.736m basalt trough rim crest

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const facadePlan = Object.freeze({
  a: 8,
  b: 110,
  c: 12,
  d: 60,
  grade: 8,
  plate: RIM_VY,
});

const WATER_BASIN = Object.freeze({
  id: 'basalt_quenching_oil_cavity',
  kind: 'quenching_oil_trough',
  floorY: r4(FLOOR_VY * VOXEL_SIZE),
  rimY: r4(RIM_VY * VOXEL_SIZE),
  outlet: Object.freeze([r4(-34 * VOXEL_SIZE), r4(20 * VOXEL_SIZE), r4(31 * VOXEL_SIZE)]),
  boundsVoxels: Object.freeze({ x0: 14, x1: 74, y0: FLOOR_VY, y1: RIM_VY, z0: 18, z1: 54 }),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'basalt_quenching_oil_cavity',
    closedShell: true,
    initialMass: 0,
    capacityL: 277.3,
    spillRimY: r4(RIM_VY * VOXEL_SIZE),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: -0.232, y: r4(RIM_VY * VOXEL_SIZE), z: -0.056 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.296,
      }),
      Object.freeze({
        id: 'brass_drain_spigot',
        kind: 'outlet',
        localPos: Object.freeze({ x: -0.552, y: 0.288, z: 0.456 }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.024,
      }),
    ]),
  }),
  Object.freeze({
    id: 'basalt_drip_catch_bowl',
    closedShell: true,
    initialMass: 0,
    capacityL: 0.57,
    spillRimY: r4(7 * VOXEL_SIZE),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'catch_bowl_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: -0.552, y: r4(7 * VOXEL_SIZE), z: 0.432 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.032,
      }),
    ]),
  }),
]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  fluidContainers,
  waterCavities: Object.freeze([
    Object.freeze({
      id: WATER_BASIN.id,
      kind: WATER_BASIN.kind,
      bedYMeters: WATER_BASIN.floorY,
      rimYMeters: WATER_BASIN.rimY,
      outlet: WATER_BASIN.outlet,
      boundsVoxels: WATER_BASIN.boundsVoxels,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'quenching_trough_water',
      kind: 'water',
      socket: 'sock_c4_ca_furn_basalt_quenching_oil_trough_front',
      at: Object.freeze([-0.232, r4(RIM_VY * VOXEL_SIZE), -0.056]),
    }),
    Object.freeze({
      id: 'quenching_ingot_rack_storage',
      kind: 'storage',
      socket: 'sock_c4_ca_furn_basalt_quenching_oil_trough_front',
      slots: 14,
      accepts: Object.freeze(['smith_hammer', 'tongs', 'crafting_tool', 'mithril', 'copperanvil']),
      at: Object.freeze([0.52, 0.48, 0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '玄武岩黄铜箍淬火油槽架',
  nameZh: '玄武岩黄铜箍淬火油槽架',
  nameEn: 'Brass-Hooped Basalt Quenching Oil Trough and Ingot Rack',
  lore: '深邃玄武岩整雕矩形淬火槽，外束铆钉黄铜拉箍与几何护角，前端装黄铜放油龙头，右侧锻铁架层叠红铜锭、精钢坯与火钳。',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  polityId: 'kingdom_copperanvil_deepforge',
  grade: 8,
  footprintW: r3(106 * VOXEL_SIZE),
  footprintD: r3(60 * VOXEL_SIZE),
  wallHeightM: r3(72 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  waterBasin: WATER_BASIN,
  fluidContainers,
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

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 'ashlar') {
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

// Cast trapezoidal metal ingot prop
function addIngot(g, cx, yBase, cz, bodyCol, topCol, mat = 'forged_metal') {
  clampBox(g, cx - 5, yBase, cz - 2, cx + 5, yBase + 1, cz + 2, bodyCol, mat);
  clampBox(g, cx - 4, yBase + 2, cz - 1, cx + 4, yBase + 3, cz + 1, topCol, mat);
}

export function build(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    basaltDeep: coarsePaint('ashlar', 0x2a2d33, 5),
    basaltBody: coarsePaint('ashlar', 0x434852, 4),
    basaltTrim: 0x525761,
    basaltInner: 0x25272b,
    basaltFloor: coarsePaint('ashlar', 0x30333a, 5),
    brassBright: 0xd4a442,
    brassMid: 0xb3842e,
    brassDark: 0x825d1d,
    ironDark: 0x2c3138,
    ironMid: 0x454c57,
    ironHighlight: 0x626b78,
    steelBar: 0x7b8594,
    steelBright: 0x9aa4b3,
    copperBody: 0xb85d2e,
    copperBright: 0xd97d48,
    hotGlowCore: 0xff7824,
    hotGlowEdge: 0xd93c14,
    timberHandle: 0x694528,
    timberGrip: 0x8f5e36,
    verdigrisPatina: 0x4c7a6b,
    slagAmber: 0x995826,
  };

  // =========================================================================
  // 1. GROUNDED STEPPED BASALT PLINTH & FLOOR SKIDS (y = 0..8)
  // =========================================================================
  clampBox(g, 5, 0, 8, 111, 3, 64, P.basaltDeep);
  clampBox(g, 7, 4, 10, 109, 8, 62, P.basaltBody);
  // Recessed dwarven geometric footing slots along front & rear plinth
  for (const sx of [20, 44, 68, 94]) {
    g.clearBox(sx - 4, 1, 7, sx + 4, 4, 10);
    g.clearBox(sx - 4, 1, 62, sx + 4, 4, 65);
  }
  // Forged-iron floor anchor bolts at all 4 plinth corners
  for (const bx of [8, 108]) {
    for (const bz of [11, 61]) {
      clampBox(g, bx - 1, 8, bz - 1, bx + 1, 10, bz + 1, P.ironHighlight, 'forged_metal');
    }
  }

  // =========================================================================
  // 2. MONOLITHIC CARVED BASALT QUENCHING TROUGH & HOLLOW CAVITY (x = 8..80)
  //    Strictly hollow dry-stone cavity (ZERO baked flat fluid voxels!)
  // =========================================================================
  clampBox(g, 8, 8, 12, 80, RIM_VY - 2, 60, P.basaltBody);
  // Chamfered projecting basalt rim lip (y = 44..46)
  clampBox(g, 7, RIM_VY - 2, 11, 81, RIM_VY - 1, 61, P.basaltTrim);
  clampBox(g, 8, RIM_VY, 12, 80, RIM_VY, 60, P.basaltBody);

  // Carve deep recessed hollow basalt quenching oil cavity (x = 14..74, z = 18..54, y = 16..46)
  g.clearBox(14, FLOOR_VY, 18, 74, RIM_VY + 2, 54);
  // Inner basalt basin floor & dark oil-stained lower stone liner
  clampBox(g, 14, FLOOR_VY - 2, 18, 74, FLOOR_VY - 1, 54, P.basaltFloor);
  // Carved dwarven geometric relief recesses along front & rear outer basalt panels (y = 24..32)
  for (const rx of [22, 44, 66]) {
    g.clearBox(rx - 6, 24, 59, rx + 6, 32, 61);
    clampBox(g, rx - 4, 26, 58, rx + 4, 30, 59, P.basaltTrim);
    g.clearBox(rx - 6, 24, 11, rx + 6, 32, 13);
    clampBox(g, rx - 4, 26, 13, rx + 4, 30, 14, P.basaltTrim);
  }
  // West end geometric basalt panel recess
  g.clearBox(7, 24, 26, 9, 32, 46);
  clampBox(g, 9, 26, 28, 10, 30, 44, P.basaltTrim);

  // =========================================================================
  // 3. RIVETED BRASS TENSION HOOPS, CORNER LUGS & DRAIN SPIGOT
  // =========================================================================
  // Two riveted brass tension hoops wrapping the entire basalt trough (y = 18..21 and y = 35..38)
  for (const hy of [18, 35]) {
    clampBox(g, 7, hy, 11, 81, hy + 3, 12, P.brassMid, 'forged_metal');
    clampBox(g, 7, hy, 60, 81, hy + 3, 61, P.brassMid, 'forged_metal');
    clampBox(g, 7, hy, 11, 8, hy + 3, 61, P.brassMid, 'forged_metal');
    clampBox(g, 80, hy, 11, 81, hy + 3, 61, P.brassMid, 'forged_metal');
    // Raised brass rivets along hoops
    for (let x = 14; x <= 74; x += 10) {
      clampBox(g, x, hy + 1, 10, x + 1, hy + 2, 10, P.brassBright, 'forged_metal');
      clampBox(g, x, hy + 1, 62, x + 1, hy + 2, 62, P.brassBright, 'forged_metal');
    }
    for (let z = 18; z <= 54; z += 12) {
      clampBox(g, 6, hy + 1, z, 6, hy + 2, z + 1, P.brassBright, 'forged_metal');
      clampBox(g, 82, hy + 1, z, 82, hy + 2, z + 1, P.brassBright, 'forged_metal');
    }
  }
  // Stepped geometric brass corner lugs anchoring all 4 corners of the trough (y = 10..44)
  for (const [cx, dx] of [[7, 1], [81, -1]]) {
    for (const [cz, dz] of [[11, 1], [61, -1]]) {
      clampBox(g, cx, 10, cz, cx + dx * 4, 44, cz + dz * 4, P.brassDark, 'forged_metal');
      clampBox(g, cx, 16, cz, cx + dx * 5, 22, cz + dz * 5, P.brassBright, 'forged_metal');
      clampBox(g, cx, 34, cz, cx + dx * 5, 40, cz + dz * 5, P.brassBright, 'forged_metal');
    }
  }

  // Front Brass Drain Spigot & Cross-Spoke Valve Wheel (x = 24, y = 19..22, z = 60..69)
  clampBox(g, 21, 17, 60, 27, 23, 62, P.brassDark, 'forged_metal');
  clampBox(g, 20, 16, 61, 22, 17, 61, P.verdigrisPatina, 'brass');
  clampBox(g, 26, 16, 61, 28, 17, 61, P.slagAmber, 'metal');
  clampBox(g, 23, 19, 62, 25, 21, 68, P.brassBright, 'forged_metal');
  clampBox(g, 23, 17, 67, 25, 19, 68, P.brassMid, 'forged_metal');
  // Valve stem & red-bronze wheel atop spigot
  clampBox(g, 24, 22, 65, 24, 25, 65, P.ironMid, 'forged_metal');
  clampBox(g, 21, 25, 63, 27, 26, 67, P.brassBright, 'forged_metal');
  // Small carved basalt oil-drip catch bowl directly underneath spigot (y = 0..7, z = 63..70)
  clampBox(g, 19, 0, 63, 29, 7, 70, P.basaltBody, 'ashlar');
  g.clearBox(21, 3, 65, 27, 8, 68);

  // =========================================================================
  // 4. SIDE WROUGHT-IRON INGOT & TONGS COOLING RACK (x = 83..109, y = 8..72)
  // =========================================================================
  // Four heavy corner wrought-iron upright posts (y = 8..70)
  for (const px of [84, 108]) {
    for (const pz of [13, 59]) {
      clampBox(g, px - 1, 8, pz - 1, px + 1, 70, pz + 1, P.ironDark, 'forged_metal');
      clampBox(g, px - 2, 8, pz - 2, px + 2, 11, pz + 2, P.ironMid, 'forged_metal');
      clampBox(g, px - 2, 69, pz - 2, px + 2, 71, pz + 2, P.brassMid, 'forged_metal');
    }
  }
  // Horizontal iron rack rails & slatted cooling shelves at y = 24 and y = 44
  for (const sy of [24, 44]) {
    clampBox(g, 83, sy, 12, 109, sy + 2, 14, P.ironMid, 'forged_metal');
    clampBox(g, 83, sy, 58, 109, sy + 2, 60, P.ironMid, 'forged_metal');
    clampBox(g, 83, sy, 12, 85, sy + 2, 60, P.ironMid, 'forged_metal');
    clampBox(g, 107, sy, 12, 109, sy + 2, 60, P.ironMid, 'forged_metal');
    // Slatted iron cooling grate bars
    for (let z = 18; z <= 54; z += 6) {
      clampBox(g, 85, sy + 1, z, 107, sy + 2, z + 1, P.ironHighlight, 'forged_metal');
    }
  }
  // Overhead wrought-iron tool crossbar & arched top rail (y = 66..71)
  clampBox(g, 84, 66, 35, 108, 68, 37, P.ironDark, 'forged_metal');
  clampBox(g, 84, 67, 13, 86, 69, 59, P.ironMid, 'forged_metal');
  clampBox(g, 106, 67, 13, 108, 69, 59, P.ironMid, 'forged_metal');

  // Stacked Cast Copper Ingots & Forged Steel Ingots on lower shelf (y = 27)
  addIngot(g, 96, 27, 22, P.copperBody, P.copperBright);
  addIngot(g, 96, 27, 30, P.copperBody, P.copperBright);
  addIngot(g, 96, 31, 26, P.copperBody, P.copperBright);
  addIngot(g, 96, 27, 42, P.steelBar, P.steelBright);
  addIngot(g, 96, 27, 50, P.steelBar, P.steelBright);
  addIngot(g, 96, 31, 46, P.steelBar, P.steelBright);

  // Freshly forged glowing hot steel billets cooling on upper grate (y = 47)
  addIngot(g, 96, 47, 24, P.hotGlowEdge, P.hotGlowCore, 'emissive_glass');
  addIngot(g, 96, 47, 48, P.copperBody, P.copperBright);

  // Hanging blacksmith quenching tongs & sledgehammer suspended from overhead crossbar (y = 50..67)
  for (const tx of [90, 98]) {
    clampBox(g, tx, 64, 34, tx + 1, 68, 38, P.brassBright, 'forged_metal');
    clampBox(g, tx, 50, 35, tx, 64, 35, P.ironHighlight, 'forged_metal');
    clampBox(g, tx + 1, 50, 37, tx + 1, 64, 37, P.ironHighlight, 'forged_metal');
    clampBox(g, tx, 49, 34, tx + 1, 51, 38, P.ironDark, 'forged_metal');
  }
  // Hanging heavy forging hammer at x = 104
  clampBox(g, 104, 54, 36, 104, 63, 36, P.timberHandle, 'timber');
  clampBox(g, 104, 64, 36, 104, 67, 36, P.timberGrip, 'timber');
  clampBox(g, 102, 51, 33, 106, 55, 39, P.ironDark, 'forged_metal');

  // =========================================================================
  // 5. DRY-SHELL FLUID CONTAINER HANDLE FINALIZATION (ZERO BAKED FLUID)
  // =========================================================================
  return finish(entryId, g, ctx, {
    spec,
    facadePlan,
    interiorMeta,
    fluidContainers,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  fluidContainers,
  build,
});
