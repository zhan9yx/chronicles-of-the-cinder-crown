/**
 * @file src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/wt_03_magma_spillway_trough.js
 * Phase 1 Procedural Water Features (WT-03 Seat 1) Mastercraft biome_wonder module:
 * `c8_dwb_mech_magma_spillway_trough` (熔流导火槽 / Magma Spillway Conduit Trough).
 *
 * Volcanic boss-arena magma spillway architecture:
 * - Grounded volcanic obsidian-and-basalt stepped foundation at y = 0 supporting battered
 *   stepped basalt chute walls, twin west intake pylons, and a tiered east discharge apron.
 * - Clean recessed dry-stone obsidian spillway channel cavity with ZERO baked static lava
 *   or fluid plane voxels; live magma surface and intake/discharge cascades are driven by
 *   runtime `waterFeatures` and recorded in `spec.waterBasin` and `interiorMeta.waterCavities`.
 * - Heavy overhanging riveted bronze heat-shield baffles (`forged_metal`) mounted along both
 *   stepped chute walls plus a bronze heat-deflector arch lintel at the intake weir.
 * - Dual forged-iron slag-skimming grates (`forged_metal`) spanning across the spillway channel
 *   with winch brackets and vertical skimmer tines above the live magma surface.
 * - Recessed glowing ember rune-stone side vents (`emissive_glass`) embedded into the outer
 *   basalt buttresses and intake pylons.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_dwb_mech_magma_spillway_trough';

const VOXEL_SIZE = 0.04; // <= 0.05m V3 flora_and_landforms standard
const DIM_X = 144; // 5.76m
const DIM_Y = 76; // 3.04m
const DIM_Z = 96; // 3.84m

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
const FLOOR_VY = 10; // 0.40m dry-stone obsidian spillway floor
const RIM_VY = 36; // 1.44m stepped basalt spillway rim
const WATER_VY = 27.5; // 1.10m live runtime magma surface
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
  id: 'magma_spillway_conduit_channel',
  kind: 'volcanic_magma_spillway_trough',
  fluidKind: 'magma',
  floorY: r4(FLOOR_VY * VOXEL_SIZE),
  rimY: r4(RIM_VY * VOXEL_SIZE),
  waterY: r4(WATER_VY * VOXEL_SIZE),
  freeboard: r4((RIM_VY - WATER_VY) * VOXEL_SIZE),
  bedYMeters: r4(FLOOR_VY * VOXEL_SIZE),
  rimYMeters: r4(RIM_VY * VOXEL_SIZE),
  surfaceYMeters: r4(WATER_VY * VOXEL_SIZE),
  outlet: localPos(132, OUTLET_LIP_VY, CZ),
  boundsVoxels: Object.freeze({
    x0: 25,
    y0: FLOOR_VY,
    z0: 33,
    x1: 125,
    y1: RIM_VY,
    z1: 63,
  }),
  rimBoundsVoxels: Object.freeze({
    x0: 10,
    y0: 6,
    z0: 14,
    x1: 136,
    y1: RIM_VY + 2,
    z1: 82,
  }),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  waterCavities: Object.freeze([SPILLWAY_BASIN_META]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '熔流导火槽',
  nameZh: '熔流导火槽',
  nameEn: 'Magma Spillway Conduit Trough',
  lore: '深井熔岩试炼场以黑曜石与阶梯玄武岩筑就导火巨槽，厚重青铜隔热挡板与锻铁撇渣栅横跨槽面，外侧扶壁嵌满灼热余烬符文气孔以泄地脉烈焰。',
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

function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "magma_spillway_conduit_channel",
    closedShell: true,
    initialMass: 0,
    capacityL: 4992,
    spillRimY: 1.44,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "magma_spillway_conduit_channel_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 1.44,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.48,
      }),
      Object.freeze({
        id: "magma_spillway_conduit_channel_outlet",
        kind: "outlet",
        localPos: Object.freeze({
          x: 2.4,
          y: 1.04,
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
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "magma_spillway_conduit_channel_source",
    kind: "channel_inlet",
    fluidKind: "lava",
    targetContainerId: "magma_spillway_conduit_channel",
    position: Object.freeze([0, 1.69, 0]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.76,
    aeratedCore: true,
    flowVelocityMps: 1.38,
    causticDepthAbsorption: 0.56,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0.6, 0.45, 0]), radiusM: 0.48 }),
    ]),
    flowRateLs: 18,
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  // Volcanic stone, bronze baffle, forged iron, and ember rune palettes
  const pBasaltDark = coarsePaint('ashlar', 0x26242a, 4);
  const pBasaltMid = coarsePaint('ashlar', 0x35323a, 4);
  const pBasaltLight = coarsePaint('ashlar', 0x47434d, 4);
  const pObsidian = coarsePaint('ashlar', 0x18171e, 4);
  const pObsidianGloss = coarsePaint('ashlar', 0x22202c, 4);
  const pScorchStone = coarsePaint('plaster', 0x3b2a26, 4);
  const pAshCrust = coarsePaint('plaster', 0x524846, 4);
  const pBronzeMain = coarsePaint('metal', 0x8f6639, 4);
  const pBronzeDark = coarsePaint('metal', 0x624424, 4);
  const pBronzeTrim = coarsePaint('metal', 0xb8894c, 4);
  const pBronzePatina = coarsePaint('metal', 0x4f685a, 4);
  const pIronDark = coarsePaint('metal', 0x24262b, 4);
  const pIronEdge = coarsePaint('metal', 0x3d4149, 4);

  const emberColor = (x, y, z) => {
    const h = ((x * 7 + y * 13 + z * 5) & 7);
    if (h <= 2) return 0xff5a14;
    if (h <= 5) return 0xff8c24;
    return 0xffc84a;
  };

  // 1. Grounded volcanic basalt and obsidian stepped foundation plinth (y = 0..10)
  g.box(4, 0, 4, 139, 2, 91, pBasaltDark);
  g.box(6, 3, 6, 137, 5, 89, pBasaltMid);
  g.box(8, 6, 8, 135, 9, 87, pObsidian);

  // Chamfered plinth corners for hexagonal volcanic masonry silhouette
  for (const [cx0, cx1] of [[4, 9], [134, 139]]) {
    for (const [cz0, cz1] of [[4, 9], [86, 91]]) {
      g.box(cx0, 0, cz0, cx1, 5, cz1, 0);
    }
  }
  // Re-ground corner diagonal steps cleanly at y = 0..2
  g.box(6, 0, 6, 11, 2, 11, pBasaltDark);
  g.box(132, 0, 6, 137, 2, 11, pBasaltDark);
  g.box(6, 0, 84, 11, 2, 89, pBasaltDark);
  g.box(132, 0, 84, 137, 2, 89, pBasaltDark);

  // 2. Main spillway chute body: stepped north & south basalt walls + dry-stone obsidian channel
  // Solid lower conduit cradle up to FLOOR_VY = 10
  g.box(10, 6, 14, 128, FLOOR_VY, 81, pObsidian);

  // North wall (z = 14..32) and South wall (z = 64..81), stepped inward as they rise to RIM_VY = 36
  for (const [zOut, zIn] of [[14, 32], [64, 81]]) {
    const isNorth = zOut === 14;
    // Tier 1: y = 11..20 (full width)
    g.box(10, 11, zOut, 127, 20, zIn, pBasaltDark);
    // Tier 2: y = 21..29 (stepped inward 3 voxels on outer face)
    const z2a = isNorth ? zOut + 3 : zOut;
    const z2b = isNorth ? zIn : zIn - 3;
    g.box(12, 21, z2a, 126, 29, z2b, pBasaltMid);
    // Tier 3: y = 30..35 (stepped inward another 3 voxels)
    const z3a = isNorth ? zOut + 6 : zOut;
    const z3b = isNorth ? zIn : zIn - 6;
    g.box(14, 30, z3a, 126, 35, z3b, pBasaltLight);
    // Heavy overhanging obsidian coping rim at y = 36..37
    const zCa = isNorth ? zOut + 5 : zOut - 1;
    const zCb = isNorth ? zIn + 1 : zIn - 5;
    g.box(14, 36, zCa, 126, 37, zCb, pObsidianGloss);
  }

  // Inner channel refractory scorch-stone lining along north/south walls
  g.box(24, 11, 32, 125, 34, 32, pScorchStone);
  g.box(24, 11, 64, 125, 34, 64, pScorchStone);

  // Longitudinal obsidian flow ribs on the dry-stone spillway floor (y = 10..11)
  for (let z = 36; z <= 60; z += 6) {
    g.box(26, FLOOR_VY, z, 123, FLOOR_VY + 1, z + 1, pObsidianGloss);
  }
  // Ash-crust shoulder shelves along the lower inner wall base
  g.box(25, FLOOR_VY + 1, 33, 124, FLOOR_VY + 2, 34, pAshCrust);
  g.box(25, FLOOR_VY + 1, 62, 124, FLOOR_VY + 2, 63, pAshCrust);

  // 3. West elevated magma intake headwall, weir sill, and twin boss-arena pylons
  // Raised west intake block under the weir sill (x = 8..24, y = 10..INTAKE_SILL_VY)
  g.box(8, 10, 26, 24, INTAKE_SILL_VY - 1, 69, pObsidian);
  // Sloped obsidian weir crest chute throat (x = 12..24, z = 35..60, carved down to y = 44)
  g.box(12, INTAKE_SILL_VY, 35, 25, 58, 60, 0);
  // Stepped weir sill lip at x = 23..25, y = 42..44
  g.box(22, INTAKE_SILL_VY - 2, 35, 24, INTAKE_SILL_VY - 1, 60, pScorchStone);
  // Back containment wall behind intake throat
  g.box(8, 10, 33, 11, 56, 62, pBasaltDark);
  g.box(7, 57, 31, 13, 59, 64, pObsidianGloss);

  // Twin monumental west intake pylons (North: z = 10..34, South: z = 61..85)
  for (const [pz0, pz1] of [[10, 34], [61, 85]]) {
    g.box(8, 10, pz0, 26, 38, pz1, pBasaltDark);
    g.box(9, 39, pz0 + 2, 25, 56, pz1 - 2, pBasaltMid);
    g.box(10, 57, pz0 + 4, 24, 67, pz1 - 4, pObsidian);
    // Stepped pylon crowns up to y = 71
    g.box(9, 68, pz0 + 3, 25, 69, pz1 - 3, pBasaltLight);
    g.box(11, 70, pz0 + 5, 23, 71, pz1 - 5, pBronzeMain, 'forged_metal');
    // Bronze corner bands around pylons
    g.box(8, 38, pz0, 26, 39, pz1, pBronzeDark, 'forged_metal');
    g.box(9, 56, pz0 + 2, 25, 57, pz1 - 2, pBronzeTrim, 'forged_metal');
  }

  // Bronze heat-deflector arch lintel bridging the twin west intake pylons (y = 56..63)
  g.box(12, 57, 33, 22, 62, 62, pBronzeDark, 'forged_metal');
  g.box(11, 61, 31, 23, 63, 64, pBronzeMain, 'forged_metal');
  g.box(13, 55, 34, 21, 56, 39, pBronzeTrim, 'forged_metal');
  g.box(13, 55, 56, 21, 56, 61, pBronzeTrim, 'forged_metal');
  // Central bronze keystone emblem over the intake mouth
  g.box(14, 54, 44, 23, 64, 51, pBronzeTrim, 'forged_metal');
  g.box(23, 56, 46, 24, 62, 49, emberColor, 'emissive_glass');

  // 4. East stepped discharge spillway lip and recessed dry-stone drop apron
  // East weir dam block at x = 124..131, rising to OUTLET_LIP_VY = 26
  g.box(124, 10, 33, 130, OUTLET_LIP_VY - 1, 63, pObsidian);
  g.box(129, OUTLET_LIP_VY - 2, 35, 131, OUTLET_LIP_VY - 1, 60, pScorchStone);
  // Flanking east discharge cheek walls
  g.box(126, 10, 24, 135, 34, 34, pBasaltMid);
  g.box(126, 10, 61, 135, 34, 71, pBasaltMid);
  g.box(126, 35, 23, 136, 36, 35, pObsidianGloss);
  g.box(126, 35, 60, 136, 36, 72, pObsidianGloss);
  // Dry-stone lower splash apron below the east discharge cascade (x = 131..138, y = 6..9)
  g.box(131, 6, 31, 138, 9, 64, pBasaltDark);
  g.box(132, 10, 33, 138, 25, 62, 0);
  // Low curb lip at far east edge of splash basin
  g.box(136, 10, 32, 138, 13, 63, pObsidian);

  // 5. Outer stepped basalt buttresses + recessed glowing ember rune-stone side vents
  const buttressXs = [36, 62, 88, 114];
  for (const bx of buttressXs) {
    // North buttress (z = 8..17)
    g.box(bx - 5, 6, 8, bx + 5, 18, 16, pBasaltDark);
    g.box(bx - 4, 19, 10, bx + 4, 29, 18, pBasaltMid);
    g.box(bx - 3, 30, 12, bx + 3, 36, 20, pBasaltLight);
    g.box(bx - 4, 36, 11, bx + 4, 37, 20, pBronzeDark, 'forged_metal');

    // South buttress (z = 79..87)
    g.box(bx - 5, 6, 79, bx + 5, 18, 87, pBasaltDark);
    g.box(bx - 4, 19, 77, bx + 4, 29, 85, pBasaltMid);
    g.box(bx - 3, 30, 75, bx + 3, 36, 83, pBasaltLight);
    g.box(bx - 4, 36, 75, bx + 4, 37, 84, pBronzeDark, 'forged_metal');

    // Recessed glowing ember rune-stone vents on outer faces of both buttresses
    // North vent alcove
    g.box(bx - 2, 13, 8, bx + 2, 23, 10, 0);
    g.box(bx - 2, 14, 10, bx + 2, 22, 11, emberColor, 'emissive_glass');
    // Forged-iron vent frame & horizontal louver bars
    g.box(bx - 3, 12, 8, bx + 3, 13, 10, pIronDark, 'forged_metal');
    g.box(bx - 3, 23, 8, bx + 3, 24, 10, pIronDark, 'forged_metal');
    g.box(bx - 2, 16, 8, bx + 2, 16, 9, pIronEdge, 'forged_metal');
    g.box(bx - 2, 20, 8, bx + 2, 20, 9, pIronEdge, 'forged_metal');

    // South vent alcove
    g.box(bx - 2, 13, 85, bx + 2, 23, 87, 0);
    g.box(bx - 2, 14, 84, bx + 2, 22, 85, emberColor, 'emissive_glass');
    g.box(bx - 3, 12, 85, bx + 3, 13, 87, pIronDark, 'forged_metal');
    g.box(bx - 3, 23, 85, bx + 3, 24, 87, pIronDark, 'forged_metal');
    g.box(bx - 2, 16, 86, bx + 2, 16, 87, pIronEdge, 'forged_metal');
    g.box(bx - 2, 20, 86, bx + 2, 20, 87, pIronEdge, 'forged_metal');
  }

  // Tall vertical ember rune-stone slit vents on the outer north/south faces of the west pylons
  for (const [vzCore, vzFace] of [[12, 10], [83, 85]]) {
    const zMin = Math.min(vzCore, vzFace);
    const zMax = Math.max(vzCore, vzFace);
    g.box(15, 16, zMin, 19, 34, zMax, 0);
    g.box(15, 17, vzCore, 19, 33, vzCore, emberColor, 'emissive_glass');
    g.box(14, 15, vzFace, 20, 16, vzFace, pIronDark, 'forged_metal');
    g.box(14, 34, vzFace, 20, 35, vzFace, pIronDark, 'forged_metal');
    g.box(15, 22, vzFace, 19, 22, vzFace, pIronEdge, 'forged_metal');
    g.box(15, 28, vzFace, 19, 28, vzFace, pIronEdge, 'forged_metal');
  }

  // 6. Heavy riveted bronze heat-shield baffles cantilevered over both sides of the spillway
  const baffleSpans = [
    [33, 44],
    [60, 74],
    [88, 102],
  ];
  for (const [bx0, bx1] of baffleSpans) {
    // North bronze heat-shield baffle angling inward toward the channel
    for (let step = 0; step < 14; step += 1) {
      const y = 38 + step;
      const zShift = Math.floor(step * 0.45);
      const zPlate = 24 + zShift;
      g.box(bx0, y, zPlate, bx1, y, zPlate + 2, pBronzeMain, 'forged_metal');
      // End vertical stiffening ribs
      g.box(bx0, y, zPlate - 1, bx0 + 1, y, zPlate + 3, pBronzeDark, 'forged_metal');
      g.box(bx1 - 1, y, zPlate - 1, bx1, y, zPlate + 3, pBronzeDark, 'forged_metal');
    }
    // Top bronze trim cap and patina strip
    g.box(bx0 - 1, 52, 29, bx1 + 1, 53, 33, pBronzeTrim, 'forged_metal');
    g.box(bx0 + 2, 53, 30, bx1 - 2, 53, 31, pBronzePatina, 'forged_metal');
    // Rear anchor struts down to the wall coping
    g.box(bx0 + 1, 38, 21, bx0 + 2, 46, 25, pIronDark, 'forged_metal');
    g.box(bx1 - 2, 38, 21, bx1 - 1, 46, 25, pIronDark, 'forged_metal');

    // South bronze heat-shield baffle angling inward toward the channel
    for (let step = 0; step < 14; step += 1) {
      const y = 38 + step;
      const zShift = Math.floor(step * 0.45);
      const zPlate = 71 - zShift;
      g.box(bx0, y, zPlate - 2, bx1, y, zPlate, pBronzeMain, 'forged_metal');
      g.box(bx0, y, zPlate - 3, bx0 + 1, y, zPlate + 1, pBronzeDark, 'forged_metal');
      g.box(bx1 - 1, y, zPlate - 3, bx1, y, zPlate + 1, pBronzeDark, 'forged_metal');
    }
    g.box(bx0 - 1, 52, 62, bx1 + 1, 53, 66, pBronzeTrim, 'forged_metal');
    g.box(bx0 + 2, 53, 64, bx1 - 2, 53, 65, pBronzePatina, 'forged_metal');
    g.box(bx0 + 1, 38, 70, bx0 + 2, 46, 74, pIronDark, 'forged_metal');
    g.box(bx1 - 2, 38, 70, bx1 - 1, 46, 74, pIronDark, 'forged_metal');
  }

  // 7. Forged-iron slag-skimming grates spanning across the spillway channel
  const grateXs = [51, 80, 109];
  for (const gx of grateXs) {
    // Heavy forged-iron overhead crossbeam spanning wall-to-wall
    g.box(gx - 1, 38, 26, gx + 1, 40, 69, pIronDark, 'forged_metal');
    g.box(gx, 41, 28, gx, 41, 67, pIronEdge, 'forged_metal');
    // Side winch/ratchet mounting brackets anchored to the coping walls
    g.box(gx - 2, 36, 22, gx + 2, 44, 27, pIronDark, 'forged_metal');
    g.box(gx - 2, 36, 68, gx + 2, 44, 73, pIronDark, 'forged_metal');
    g.box(gx - 1, 43, 21, gx + 1, 45, 25, pBronzeTrim, 'forged_metal');
    g.box(gx - 1, 43, 70, gx + 1, 45, 74, pBronzeTrim, 'forged_metal');
    // Vertical iron slag-skimming tines descending to y = 29 (just above live magma surface)
    for (let tz = 35; tz <= 61; tz += 4) {
      g.box(gx, 29, tz, gx, 37, tz + 1, pIronEdge, 'forged_metal');
    }
    // Lower horizontal skimmer tie-bar at y = 31
    g.box(gx - 1, 31, 33, gx + 1, 32, 63, pIronDark, 'forged_metal');
  }

  // 8. Final safety carve: guarantee the main spillway channel cavity is 100% dry air
  //    below the skimmer tines (y = 12..28, z = 33..63, x = 25..123) — ZERO baked magma voxels!
  g.box(25, FLOOR_VY + 2, 33, 123, 28, 63, 0);

  const bounds = measureOccupiedBounds(g);
  const cx = (bounds.minVX + bounds.maxVX + 1) * 0.5;
  const cz = (bounds.minVZ + bounds.maxVZ + 1) * 0.5;
  const local = (x, y, z) => [
    r4((x - cx) * VOXEL_SIZE),
    r4((y - bounds.minVY) * VOXEL_SIZE),
    r4((z - cz) * VOXEL_SIZE),
  ];

  

  const handle = finish(entryId, g, ctx, {
    kineticParts: [],
    groundOffsetY: 0,
  });

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.kineticParts = [];
  handle.groundOffsetY = 0;

  return handle;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_wt03_magma_trough_water',
    kind: 'water',
    label: 'Inspect the dry basalt spillway channel along the outer wall',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 1.8 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 1.1 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 2.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_wt03_magma_trough_clue',
    kind: 'clue',
    label: 'Inspect scorched obsidian channel and ember rune baffles',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.3, y: 1.0, z: 1.3 }), yaw: Math.PI * 1.25 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.8, y: 1.2, z: 0.6 }), yaw: Math.PI * 1.25 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 1.0, z: 1.5 }), yaw: Math.PI * 0.25 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'wt03_magma_trough_water_port',
      kind: 'water',
      socket: 'sock_wt03_magma_trough_water',
      at: Object.freeze([0, 0.9, 1.1]),
    }),
    Object.freeze({
      id: 'wt03_magma_rune_clue',
      kind: 'clue',
      socket: 'sock_wt03_magma_trough_clue',
      at: Object.freeze([0.8, 1.2, 0.6]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.016,
  mistLayerHeightM: 0.9,
  sprayIntensity: 0.14,
  windDriftMps: 1.5,
  ambientWarmth: 0.76,
});

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyId: 'wt03_magma_spillway_surge',
  label: 'Event-gated magma conduit surge and ember rune activation',
  emitterLocal: Object.freeze({ x: 0, y: 1.69, z: 0 }),
  radiusM: 3.8,
});

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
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
