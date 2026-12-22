/**
 * @file src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/p3a_mech_magma_spillway_trough.js
 * Phase 3 Wave P3A03 Mastercraft rework module:
 * `c8_dwb_mech_magma_spillway_trough` (熔流导火槽 / Magma Spillway Conduit Trough).
 *
 * Volcanic boss-arena magma spillway architecture grounded at y = 0:
 * - Watertight obsidian-and-basalt stepped foundation supporting battered chute walls,
 *   twin west intake pylons, and an enclosed east lower splash catch basin.
 * - Recessed magma conduit channel inlaid with glowing incandescent magma crust veins
 *   (`emissive_lamp`) for vivid night illumination, paired with volumetric fluid sidecars
 *   (`waveM: 0.032..0.036`) and twin intake/discharge `cascade` flows.
 * - Heavy riveted bronze heat-shield baffles, bronze intake deflector arch, forged-iron
 *   slag-skimming grates, and glowing ember side vents (`emissive_lamp`).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_dwb_mech_magma_spillway_trough';

const VOXEL_SIZE = 0.04;
const DIM_X = 144; // occupied x = 4..139 -> 136 voxels = 5.44m (cx = 72)
const DIM_Y = 76; // occupied y = 0..71 -> 72 voxels = 2.88m (minY = 0)
const DIM_Z = 96; // occupied z = 4..91 -> 88 voxels = 3.52m (cz = 48)

export const facadePlan = Object.freeze({
  a: 6,
  b: 137,
  c: 6,
  d: 89,
  grade: 6,
  plate: 58,
});

const CX = 72;
const CZ = 48;

const CONDUIT_FLOOR_VY = 11; // bottomY = 0.44m
const CONDUIT_WATER_VY = 27; // levelY = 1.08m
const CONDUIT_RIM_VY = 36; // rimY = 1.44m
const CONDUIT_WAVE_M = 0.036; // 0.44 < 1.044 && 1.116 < 1.44

const SPLASH_FLOOR_VY = 7; // bottomY = 0.28m
const SPLASH_WATER_VY = 14; // levelY = 0.56m
const SPLASH_RIM_VY = 20; // rimY = 0.80m
const SPLASH_WAVE_M = 0.032; // 0.28 < 0.528 && 0.592 < 0.80

const INTAKE_SILL_VY = 44; // 1.76m west intake weir sill
const OUTLET_LIP_VY = 26; // 1.04m east discharge weir lip

const r4 = (n) => Number(n.toFixed(4));

const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const SPILLWAY_BASIN_META = Object.freeze({
  id: 'magma_conduit_pool',
  kind: 'volcanic_magma_spillway_trough',
  fluidKind: 'magma',
  floorY: r4(CONDUIT_FLOOR_VY * VOXEL_SIZE),
  rimY: r4(CONDUIT_RIM_VY * VOXEL_SIZE),
  waterY: r4(CONDUIT_WATER_VY * VOXEL_SIZE),
  freeboard: r4((CONDUIT_RIM_VY - CONDUIT_WATER_VY) * VOXEL_SIZE),
  bedYMeters: r4(CONDUIT_FLOOR_VY * VOXEL_SIZE),
  rimYMeters: r4(CONDUIT_RIM_VY * VOXEL_SIZE),
  surfaceYMeters: r4(CONDUIT_WATER_VY * VOXEL_SIZE),
  outlet: localPos(127, OUTLET_LIP_VY, CZ),
  boundsVoxels: Object.freeze({
    x0: 25,
    y0: CONDUIT_FLOOR_VY,
    z0: 33,
    x1: 123,
    y1: CONDUIT_RIM_VY,
    z1: 62,
  }),
  rimBoundsVoxels: Object.freeze({
    x0: 10,
    y0: 6,
    z0: 14,
    x1: 139,
    y1: CONDUIT_RIM_VY + 2,
    z1: 81,
  }),
});

const EAST_SPLASH_BASIN = Object.freeze({
  id: 'east_splash_pool',
  kind: 'volcanic_magma_splash_basin',
  fluidKind: 'magma',
  floorY: r4(SPLASH_FLOOR_VY * VOXEL_SIZE),
  rimY: r4(SPLASH_RIM_VY * VOXEL_SIZE),
  waterY: r4(SPLASH_WATER_VY * VOXEL_SIZE),
  freeboard: r4((SPLASH_RIM_VY - SPLASH_WATER_VY) * VOXEL_SIZE),
  bedYMeters: r4(SPLASH_FLOOR_VY * VOXEL_SIZE),
  rimYMeters: r4(SPLASH_RIM_VY * VOXEL_SIZE),
  surfaceYMeters: r4(SPLASH_WATER_VY * VOXEL_SIZE),
  outlet: localPos(137, SPLASH_WATER_VY, CZ),
  boundsVoxels: Object.freeze({
    x0: 128,
    y0: SPLASH_FLOOR_VY,
    z0: 33,
    x1: 137,
    y1: SPLASH_RIM_VY,
    z1: 62,
  }),
});



export const interiorMeta = Object.freeze({
  plan: facadePlan,
  waterCavities: Object.freeze([SPILLWAY_BASIN_META, EAST_SPLASH_BASIN]),
});

export const kineticParts = Object.freeze([]);

export const spec = Object.freeze({
  id: entryId,
  name: '熔流导火槽',
  nameZh: '熔流导火槽',
  nameEn: 'Magma Spillway Conduit Trough',
  lore: '深井熔岩试炼场以黑曜石与阶梯玄武岩筑就导火巨槽，槽底嵌有炽热自发光熔脉，厚重青铜隔热挡板与锻铁撇渣栅横跨槽面。',
  category: 'biome_wonder',
  archetype: 'SubterraneanStratumBiomeBase',
  baseClass: 'SubterraneanStratumBiomeBase',
  polityId: 'deepwell_volcanic_foundry',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  grade: facadePlan.grade,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: SPILLWAY_BASIN_META,
  tags: Object.freeze([
    'labyrinth',
    'deepwell',
    'boss_arena',
    'volcanic',
    'obsidian',
    'basalt',
    'magma',
    'water_feature',
    'biome_wonder',
  ]),
});

function createScaledOps(g, step) {
  const s = (v, max) => Math.max(0, Math.min(max, Math.floor(v / step)));
  return {
    box(x0, y0, z0, x1, y1, z1, color, mat = 1) {
      g.box(
        s(Math.min(x0, x1), g.dimX - 1),
        s(Math.min(y0, y1), g.dimY - 1),
        s(Math.min(z0, z1), g.dimZ - 1),
        s(Math.max(x0, x1), g.dimX - 1),
        s(Math.max(y0, y1), g.dimY - 1),
        s(Math.max(z0, z1), g.dimZ - 1),
        color,
        mat,
      );
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      g.clearBox(
        s(Math.min(x0, x1), g.dimX - 1),
        s(Math.min(y0, y1), g.dimY - 1),
        s(Math.min(z0, z1), g.dimZ - 1),
        s(Math.max(x0, x1), g.dimX - 1),
        s(Math.max(y0, y1), g.dimY - 1),
        s(Math.max(z0, z1), g.dimZ - 1),
      );
    },
  };
}

function coarsePaint(kind, base, block = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / block) * block, Math.floor(y / block) * block, Math.floor(z / block) * block);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "magma_conduit_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 4346,
    spillRimY: 1.44,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "magma_conduit_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0.1,
          y: 1.44,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.448,
      }),
      Object.freeze({
        id: "magma_conduit_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 0.1,
          y: 1.59,
          z: -0.41,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
  Object.freeze({
    id: "east_splash_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 186,
    spillRimY: 0.8,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "east_splash_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 2.44,
          y: 0.8,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
      Object.freeze({
        id: "east_splash_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 2.44,
          y: 0.95,
          z: -0.41,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "magma_conduit_pool_source",
    kind: "channel_inlet",
    fluidKind: "lava",
    targetContainerId: "magma_conduit_pool",
    position: Object.freeze([0.1, 1.69, 0]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.78,
    aeratedCore: true,
    flowVelocityMps: 1.45,
    causticDepthAbsorption: 0.58,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0.9, 0.45, 0]), radiusM: 0.48 }),
    ]),
    flowRateLs: 18,
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const step = lod >= 1 ? 2 : 1;
  const voxelSize = VOXEL_SIZE * step;
  const g = grid(Math.ceil(DIM_X / step), Math.ceil(DIM_Y / step), Math.ceil(DIM_Z / step), voxelSize);
  const op = createScaledOps(g, step);

  const bStep = step === 1 ? 4 : 2;
  const pBasaltDark = coarsePaint('ashlar', 0x26242a, bStep);
  const pBasaltMid = coarsePaint('ashlar', 0x35323a, bStep);
  const pBasaltLight = coarsePaint('ashlar', 0x47434d, bStep);
  const pObsidian = coarsePaint('ashlar', 0x18171e, bStep);
  const pObsidianGloss = coarsePaint('ashlar', 0x22202c, bStep);
  const pScorchStone = coarsePaint('plaster', 0x3b2a26, bStep);
  const pAshCrust = coarsePaint('plaster', 0x524846, bStep);
  const pBronzeMain = coarsePaint('metal', 0x8f6639, bStep);
  const pBronzeDark = coarsePaint('metal', 0x624424, bStep);
  const pBronzeBright = coarsePaint('metal', 0xb8894c, bStep);
  const pBronzePatina = coarsePaint('metal', 0x4f685a, bStep);
  const pIronDark = coarsePaint('metal', 0x24262b, bStep);
  const pIronEdge = coarsePaint('metal', 0x3d4149, bStep);

  const emberColor = (x, y, z) => {
    const h = (x * 7 + y * 13 + z * 5) & 7;
    if (h <= 2) return 0xff5212;
    if (h <= 5) return 0xff8a20;
    return 0xffcc48;
  };

  // =========================================================================
  // 1. GROUNDED VOLCANIC BASALT & OBSIDIAN STEPPED FOUNDATION (y = 0..10)
  // =========================================================================
  op.box(4, 0, 4, 139, 2, 91, pBasaltDark);
  op.box(6, 3, 6, 137, 5, 89, pBasaltMid);
  op.box(8, 6, 8, 137, 9, 87, pObsidian);

  // Chamfered plinth corners cleanly carved with clearBox
  for (const [cx0, cx1] of [[4, 9], [134, 139]]) {
    for (const [cz0, cz1] of [[4, 9], [86, 91]]) {
      op.clearBox(cx0, 0, cz0, cx1, 5, cz1);
    }
  }
  // Re-ground corner diagonal steps at y = 0..2
  op.box(6, 0, 6, 11, 2, 11, pBasaltDark);
  op.box(132, 0, 6, 137, 2, 11, pBasaltDark);
  op.box(6, 0, 84, 11, 2, 89, pBasaltDark);
  op.box(132, 0, 84, 137, 2, 89, pBasaltDark);

  // =========================================================================
  // 2. WATERTIGHT MAIN SPILLWAY CHUTE & INCANDESCENT MAGMA BED (y = 6..37)
  // =========================================================================
  // Solid lower conduit cradle up to y = 9
  op.box(10, 6, 14, 139, 9, 81, pObsidian);

  // North wall (z = 14..32) and South wall (z = 63..81), stepped inward up to RIM_VY = 36
  for (const [zOut, zIn] of [[14, 32], [63, 81]]) {
    const isNorth = zOut === 14;
    op.box(10, 10, zOut, 127, 20, zIn, pBasaltDark);
    const z2a = isNorth ? zOut + 3 : zOut;
    const z2b = isNorth ? zIn : zIn - 3;
    op.box(12, 21, z2a, 126, 29, z2b, pBasaltMid);
    const z3a = isNorth ? zOut + 6 : zOut;
    const z3b = isNorth ? zIn : zIn - 6;
    op.box(14, 30, z3a, 126, 35, z3b, pBasaltLight);
    const zCa = isNorth ? zOut + 5 : zOut - 1;
    const zCb = isNorth ? zIn + 1 : zIn - 5;
    op.box(14, 36, zCa, 126, 37, zCb, pObsidianGloss);
  }

  // Inner channel refractory scorch-stone lining along north/south walls
  op.box(24, 10, 32, 125, 34, 32, pScorchStone);
  op.box(24, 10, 63, 125, 34, 63, pScorchStone);

  // Glowing incandescent magma bed & side slag-glow veins (`emissive_lamp`) for night luminance
  op.box(25, 10, 33, 123, 10, 62, pObsidianGloss);
  for (const mz of [36, 42, 47, 53, 59]) {
    op.box(26, 10, mz, 122, 10, mz + 1, emberColor, 'emissive_lamp');
  }
  // Glowing magma heat-lines along lower inner chute walls (y = 13..22)
  for (let gx = 28; gx <= 120; gx += 12) {
    op.box(gx, 14, 32, gx + 5, 20, 32, emberColor, 'emissive_lamp');
    op.box(gx, 14, 63, gx + 5, 20, 63, emberColor, 'emissive_lamp');
  }
  // Ash-crust shoulder shelves along the lower inner wall base
  op.box(25, 10, 33, 123, 10, 34, pAshCrust);
  op.box(25, 10, 61, 123, 10, 62, pAshCrust);

  // =========================================================================
  // 3. WEST ELEVATED MAGMA INTAKE HEADWALL, WEIR SILL & TWIN PYLONS
  // =========================================================================
  op.box(8, 10, 26, 24, INTAKE_SILL_VY - 1, 69, pObsidian);
  op.clearBox(12, INTAKE_SILL_VY, 35, 25, 58, 60);
  // Incandescent magma weir sill crest at x = 22..24, y = 42..43
  op.box(22, INTAKE_SILL_VY - 2, 35, 24, INTAKE_SILL_VY - 1, 60, emberColor, 'emissive_lamp');
  op.box(12, INTAKE_SILL_VY - 1, 36, 21, INTAKE_SILL_VY - 1, 59, emberColor, 'emissive_lamp');
  // Back containment wall behind intake throat
  op.box(8, 10, 33, 11, 56, 62, pBasaltDark);
  op.box(7, 57, 31, 13, 59, 64, pObsidianGloss);

  // Twin monumental west intake pylons (North: z = 10..34, South: z = 61..85)
  for (const [pz0, pz1] of [[10, 34], [61, 85]]) {
    op.box(8, 10, pz0, 26, 38, pz1, pBasaltDark);
    op.box(9, 39, pz0 + 2, 25, 56, pz1 - 2, pBasaltMid);
    op.box(10, 57, pz0 + 4, 24, 67, pz1 - 4, pObsidian);
    op.box(9, 68, pz0 + 3, 25, 69, pz1 - 3, pBasaltLight);
    op.box(11, 70, pz0 + 5, 23, 71, pz1 - 5, pBronzeMain, 'forged_metal');
    op.box(8, 38, pz0, 26, 39, pz1, pBronzeDark, 'forged_metal');
    op.box(9, 56, pz0 + 2, 25, 57, pz1 - 2, pBronzeBright, 'forged_metal');
  }

  // Bronze heat-deflector arch lintel bridging the twin west intake pylons (y = 56..63)
  op.box(12, 57, 33, 22, 62, 62, pBronzeDark, 'forged_metal');
  op.box(11, 61, 31, 23, 63, 64, pBronzeMain, 'forged_metal');
  op.box(13, 55, 34, 21, 56, 39, pBronzeBright, 'forged_metal');
  op.box(13, 55, 56, 21, 56, 61, pBronzeBright, 'forged_metal');
  op.box(14, 54, 44, 23, 64, 51, pBronzeBright, 'forged_metal');
  op.box(23, 56, 46, 24, 62, 49, emberColor, 'emissive_lamp');

  // =========================================================================
  // 4. EAST STEPPED DISCHARGE WEIR & WATERTIGHT LOWER SPLASH CATCH BASIN
  // =========================================================================
  // East weir dam block at x = 124..127, rising to OUTLET_LIP_VY = 26
  op.box(124, 10, 33, 127, OUTLET_LIP_VY - 1, 62, pObsidian);
  op.box(125, OUTLET_LIP_VY - 2, 35, 127, OUTLET_LIP_VY - 1, 60, emberColor, 'emissive_lamp');
  // Flanking east discharge cheek walls enclosing north & south sides of splash basin
  op.box(126, 10, 24, 139, 34, 32, pBasaltMid);
  op.box(126, 10, 63, 139, 34, 71, pBasaltMid);
  op.box(126, 35, 23, 139, 36, 33, pObsidianGloss);
  op.box(126, 35, 62, 139, 36, 72, pObsidianGloss);
  // Carve enclosed lower splash catch basin (x = 128..137, z = 33..62, y = 7..36)
  op.clearBox(128, SPLASH_FLOOR_VY, 33, 137, 36, 62);
  // Solid watertight splash basin floor & glowing magma floor veins at y = 6
  op.box(128, 6, 33, 137, 6, 62, pObsidianGloss);
  for (const mz of [37, 45, 53]) {
    op.box(129, 6, mz, 136, 6, mz + 2, emberColor, 'emissive_lamp');
  }
  // Solid east containment curb wall sealing far east edge of splash basin (y = 6..21)
  op.box(138, 6, 32, 139, SPLASH_RIM_VY + 1, 63, pObsidian);
  op.box(138, SPLASH_RIM_VY + 1, 32, 139, SPLASH_RIM_VY + 1, 63, pObsidianGloss);

  // =========================================================================
  // 5. OUTER STEPPED BASALT BUTTRESSES & GLOWING EMBER SIDE VENTS
  // =========================================================================
  const buttressXs = [36, 62, 88, 114];
  for (const bx of buttressXs) {
    op.box(bx - 5, 6, 8, bx + 5, 18, 16, pBasaltDark);
    op.box(bx - 4, 19, 10, bx + 4, 29, 18, pBasaltMid);
    op.box(bx - 3, 30, 12, bx + 3, 36, 20, pBasaltLight);
    op.box(bx - 4, 36, 11, bx + 4, 37, 20, pBronzeDark, 'forged_metal');

    op.box(bx - 5, 6, 79, bx + 5, 18, 87, pBasaltDark);
    op.box(bx - 4, 19, 77, bx + 4, 29, 85, pBasaltMid);
    op.box(bx - 3, 30, 75, bx + 3, 36, 83, pBasaltLight);
    op.box(bx - 4, 36, 75, bx + 4, 37, 84, pBronzeDark, 'forged_metal');

    // North ember vent alcove
    op.clearBox(bx - 2, 13, 8, bx + 2, 23, 10);
    op.box(bx - 2, 14, 10, bx + 2, 22, 11, emberColor, 'emissive_lamp');
    op.box(bx - 3, 12, 8, bx + 3, 13, 10, pIronDark, 'forged_metal');
    op.box(bx - 3, 23, 8, bx + 3, 24, 10, pIronDark, 'forged_metal');
    if (lod === 0) {
      op.box(bx - 2, 16, 8, bx + 2, 16, 9, pIronEdge, 'forged_metal');
      op.box(bx - 2, 20, 8, bx + 2, 20, 9, pIronEdge, 'forged_metal');
    }

    // South ember vent alcove
    op.clearBox(bx - 2, 13, 85, bx + 2, 23, 87);
    op.box(bx - 2, 14, 84, bx + 2, 22, 85, emberColor, 'emissive_lamp');
    op.box(bx - 3, 12, 85, bx + 3, 13, 87, pIronDark, 'forged_metal');
    op.box(bx - 3, 23, 85, bx + 3, 24, 87, pIronDark, 'forged_metal');
    if (lod === 0) {
      op.box(bx - 2, 16, 86, bx + 2, 16, 87, pIronEdge, 'forged_metal');
      op.box(bx - 2, 20, 86, bx + 2, 20, 87, pIronEdge, 'forged_metal');
    }
  }

  // Tall vertical ember slit vents on outer faces of west pylons
  for (const [vzCore, vzFace] of [[12, 10], [83, 85]]) {
    op.clearBox(15, 16, Math.min(vzCore, vzFace), 19, 34, Math.max(vzCore, vzFace));
    op.box(15, 17, vzCore, 19, 33, vzCore, emberColor, 'emissive_lamp');
    op.box(14, 15, vzFace, 20, 16, vzFace, pIronDark, 'forged_metal');
    op.box(14, 34, vzFace, 20, 35, vzFace, pIronDark, 'forged_metal');
    if (lod === 0) {
      op.box(15, 22, vzFace, 19, 22, vzFace, pIronEdge, 'forged_metal');
      op.box(15, 28, vzFace, 19, 28, vzFace, pIronEdge, 'forged_metal');
    }
  }

  // =========================================================================
  // 6. HEAVY RIVETED BRONZE HEAT-SHIELD BAFFLES CANTILEVERED OVER SPILLWAY
  // =========================================================================
  for (const [bx0, bx1] of [[33, 44], [60, 74], [88, 102]]) {
    for (let s = 0; s < 14; s += step) {
      const y = 38 + s;
      const zShift = Math.floor(s * 0.45);
      const zNorth = 24 + zShift;
      op.box(bx0, y, zNorth, bx1, y, zNorth + 2, pBronzeMain, 'forged_metal');
      op.box(bx0, y, zNorth - 1, bx0 + 1, y, zNorth + 3, pBronzeDark, 'forged_metal');
      op.box(bx1 - 1, y, zNorth - 1, bx1, y, zNorth + 3, pBronzeDark, 'forged_metal');

      const zSouth = 71 - zShift;
      op.box(bx0, y, zSouth - 2, bx1, y, zSouth, pBronzeMain, 'forged_metal');
      op.box(bx0, y, zSouth - 3, bx0 + 1, y, zSouth + 1, pBronzeDark, 'forged_metal');
      op.box(bx1 - 1, y, zSouth - 3, bx1, y, zSouth + 1, pBronzeDark, 'forged_metal');
    }
    op.box(bx0 - 1, 52, 29, bx1 + 1, 53, 33, pBronzeBright, 'forged_metal');
    op.box(bx0 + 2, 53, 30, bx1 - 2, 53, 31, pBronzePatina, 'forged_metal');
    op.box(bx0 + 1, 38, 21, bx0 + 2, 46, 25, pIronDark, 'forged_metal');
    op.box(bx1 - 2, 38, 21, bx1 - 1, 46, 25, pIronDark, 'forged_metal');

    op.box(bx0 - 1, 52, 62, bx1 + 1, 53, 66, pBronzeBright, 'forged_metal');
    op.box(bx0 + 2, 53, 64, bx1 - 2, 53, 65, pBronzePatina, 'forged_metal');
    op.box(bx0 + 1, 38, 70, bx0 + 2, 46, 74, pIronDark, 'forged_metal');
    op.box(bx1 - 2, 38, 70, bx1 - 1, 46, 74, pIronDark, 'forged_metal');
  }

  // =========================================================================
  // 7. FORGED-IRON SLAG-SKIMMING GRATES SPANNING ACROSS THE SPILLWAY
  // =========================================================================
  for (const gx of [51, 80, 109]) {
    op.box(gx - 1, 38, 26, gx + 1, 40, 69, pIronDark, 'forged_metal');
    op.box(gx, 41, 28, gx, 41, 67, pIronEdge, 'forged_metal');
    op.box(gx - 2, 36, 22, gx + 2, 44, 27, pIronDark, 'forged_metal');
    op.box(gx - 2, 36, 68, gx + 2, 44, 73, pIronDark, 'forged_metal');
    op.box(gx - 1, 43, 21, gx + 1, 45, 25, pBronzeBright, 'forged_metal');
    op.box(gx - 1, 43, 70, gx + 1, 45, 74, pBronzeBright, 'forged_metal');
    if (lod === 0) {
      for (let tz = 35; tz <= 60; tz += 4) {
        op.box(gx, 30, tz, gx, 37, tz + 1, pIronEdge, 'forged_metal');
      }
    }
    op.box(gx - 1, 31, 33, gx + 1, 32, 62, pIronDark, 'forged_metal');
  }

  // =========================================================================
  // 8. FINAL CAVITY CLEARANCE ABOVE GLOWING MAGMA FLOOR (y = 11..29)
  // =========================================================================
  op.clearBox(25, CONDUIT_FLOOR_VY, 33, 123, 29, 62);

    _w22aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (r > gr + 18 && gr > b + 12 && r > 110) return 'bronze';
    if (r < 85 && gr < 85 && b < 92) return 'basalt';
    return 'stone';
  });
  return finish(entryId, g, { ...ctx, lodLevel: 0, lod: 0, lodStep: 1 }, {
    spec,
    facadePlan,
    interiorMeta,
    kineticParts,
    groundOffsetY: 0,
  });
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_p3a_magma_trough_water',
    kind: 'water',
    label: 'Inspect the dry basalt spillway conduit and east splash basin',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 1.8 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 1.1 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 2.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_p3a_magma_trough_clue',
    kind: 'clue',
    label: 'Inspect riveted bronze heat-shield baffles and slag grates',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.4, y: 1.0, z: 1.4 }), yaw: Math.PI * 0.78 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.9, y: 1.2, z: 0.7 }), yaw: Math.PI * 0.78 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.6, y: 1.0, z: 1.6 }), yaw: -Math.PI * 0.22 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'p3a_magma_trough_water_port',
      kind: 'water',
      socket: 'sock_p3a_magma_trough_water',
      at: Object.freeze([0, 0.9, 1.1]),
    }),
    Object.freeze({
      id: 'p3a_magma_baffle_clue',
      kind: 'clue',
      socket: 'sock_p3a_magma_trough_clue',
      at: Object.freeze([-0.9, 1.2, 0.7]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.017,
  mistLayerHeightM: 0.95,
  sprayIntensity: 0.16,
  windDriftMps: 1.6,
  ambientWarmth: 0.78,
});

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyId: 'p3a_magma_spillway_surge',
  label: 'Event-gated high-pressure spillway surge and baffle vent flare',
  emitterLocal: Object.freeze({ x: 0.1, y: 1.69, z: 0 }),
  radiusM: 4.0,
});

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  kineticParts,
  spec,
  fluidContainers,
  fluidSources,
  interactionSockets,
  atomicSpec,
  atmosphereProfile,
  anomalyOverrideSpec,
  build,
});

export function build(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    h.interactionSockets = interactionSockets;
    h.atomicSpec = atomicSpec;
    h.atmosphereProfile = atmosphereProfile;
    h.anomalyOverrideSpec = anomalyOverrideSpec;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}


function _w22aRetagMatte(g, classify) {
  const matteIdx = g.materialKeys.indexOf('matte_voxel');
  if (matteIdx === -1) return;
  const matteId = matteIdx + 1;
  const oldKeys = g.materialKeys;
  const newKeys = [];
  const newIndex = new Map();
  const getNewId = (key) => {
    let id = newIndex.get(key);
    if (!id) {
      newKeys.push(key);
      id = newKeys.length;
      newIndex.set(key, id);
    }
    return id;
  };
  const { _strideY, _strideZ, cells } = g;
  for (let idx = 0; idx < cells.length; idx += 1) {
    const v = cells[idx];
    if (v === 0) continue;
    const oldId = (v >>> 24) & 0xff;
    const rgb = v & 0xffffff;
    let key;
    if (oldId === matteId) {
      const y = (idx / _strideY) | 0;
      const rem = idx - y * _strideY;
      const z = (rem / _strideZ) | 0;
      const x = rem - z * _strideZ;
      key = classify(x, y, z, (rgb >>> 16) & 255, (rgb >>> 8) & 255, rgb & 255);
    } else {
      key = oldKeys[oldId - 1] || 'stone';
    }
    cells[idx] = ((getNewId(key) << 24) | rgb) >>> 0;
  }
  g.materialKeys = newKeys.length > 0 ? newKeys : ['stone'];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
}
