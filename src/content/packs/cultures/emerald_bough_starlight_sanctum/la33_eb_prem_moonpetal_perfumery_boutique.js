/**
 * @file src/content/packs/cultures/emerald_bough_starlight_sanctum/la33_eb_prem_moonpetal_perfumery_boutique.js
 * LA33 Seat 7 Standalone Architectural Module:
 * `c4_eb_prem_moonpetal_perfumery_boutique` - 月瓣香水精品坊 (Moonpetal Perfumery Boutique).
 *
 * Emerald Bough Starlight Sanctum leasable perfumery boutique featuring:
 *  1. Deep mossy-moonstone foundation (`GRADE = 16`, `minY = -1.0m`), zero-error LOD0/LOD1
 *     direct buffer Y-shift (`groundOffsetY = 0`), moonstone lower ashlar, ivory plaster 2F,
 *     heartwood timber framing, and stepped buttress piers across all 4 facades.
 *  2. Front (+Z) carved moonwhite timber floral pergola, twin projecting glazed petal-dome
 *     display bay windows (`glassPanes`), suspended perfumery signboard, 2F floral balcony,
 *     and 4 silk boutique pennants (`clothParts`, all `pin: 'top'`).
 *  3. West (-X) wisteria & moon-orchid trellised floral cloister sheltering a sculpted dry
 *     moonstone-and-copper flower-maceration & condenser basin (ZERO baked static water voxels;
 *     empty cavity registered in `spec.waterBasin` and `interiorMeta.waterBasins`).
 *  4. East (+X) copper-and-silver hydrosol distillation terrace with a warm essential-oil
 *     furnace and an uninterrupted hollow vertical through-flue rising straight out the roof
 *     copper chimney cap (registered in `facilities.hearths`).
 *  5. Emerald scale-tile pitched roof with front/rear glazed dormers, interior fragrance bar
 *     & 2F blending loft stair, and petal windchime / signboard / lantern sway descriptors in
 *     `kineticMetadata` (`kineticParts = []`).
 */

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

export const entryId = 'c4_eb_prem_moonpetal_perfumery_boutique';

const VS = 1 / 16;
const DIM_X = 200;
const DIM_Y = 188;
const DIM_Z = 176;
const GRADE = 16;
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

// Main boutique shell bounds (voxels)
const A = 36;
const B = 156;
const C = 32;
const D = 122;
const MID_X = 96;
const FLOOR1 = 21;
const FLOOR2 = 66;
const PLATE = 104;
const RISE = 34;
const RIDGE_Y = PLATE + RISE;

// Symmetric plinth footprint X: 20..176 (center 98), Z: 20..150 (center 85)
const CENTER_X = 98;
const CENTER_Z = 85;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

// West (-X) dry moonstone & copper flower-maceration / condenser basin (ZERO baked water voxels)
// Cavity voxel bounds: x = 23..33, y = 21..27, z = 61..89
const FLOWER_MACERATION_BASIN = Object.freeze({
  id: 'boutique_flower_maceration_condenser_basin',
  kind: 'dry_moonstone_copper_maceration_basin',
  floorY: 0.3125,
  rimY: 0.6875,
  waterLevelY: 0.5625,
  centerMeters: Object.freeze([-4.375, 0.5, -0.625]),
  sizeMeters: Object.freeze([0.625, 0.375, 1.75]),
  boundsMeters: Object.freeze({
    minX: -4.6875,
    maxX: -4.0625,
    minY: 0.3125,
    maxY: 0.6875,
    minZ: -1.5,
    maxZ: 0.25,
  }),
  inletMeters: Object.freeze({ x: -4.0625, y: 1.0, z: -1.125, width: 0.1875, direction: '-X' }),
  outletMeters: Object.freeze({ x: -4.375, y: 0.3125, z: -0.125, width: 0.1875, direction: '-Y' }),
  bakedWaterVoxels: 0,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'east_distillation_warm_furnace',
      roomId: 'perfumery_display_hall_1f',
      positionMeters: Object.freeze([4.125, 0.875, -0.625]),
      flueExitMeters: Object.freeze([4.125, 8.75, -0.625]),
      throughFlue: true,
    }),
  ]),
});

const KINETIC_METADATA = Object.freeze([
  Object.freeze({ id: 'porch_petal_windchime_west', kind: 'swaying_petal_windchime', pivotMeters: [-1.5, 2.875, 3.3125], axis: 'z', amplitudeDeg: 6.5 }),
  Object.freeze({ id: 'porch_petal_windchime_east', kind: 'swaying_petal_windchime', pivotMeters: [1.25, 2.875, 3.3125], axis: 'z', amplitudeDeg: 6.5 }),
  Object.freeze({ id: 'boutique_perfumery_signboard', kind: 'swaying_shop_signboard', pivotMeters: [-2.625, 2.625, 3.5], axis: 'z', amplitudeDeg: 5.0 }),
  Object.freeze({ id: 'porch_starlight_lantern', kind: 'swaying_starlight_lantern', pivotMeters: [-0.125, 2.75, 3.25], axis: 'x', amplitudeDeg: 4.5 }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '月瓣香水精品坊',
  nameEn: 'Moonpetal Perfumery Boutique',
  lore: '翠枝星光圣所林荫商街上的月白雕木花棚香水精品坊，正立面嵌双座琉璃花瓣穹顶橱窗与雕花招牌，西侧紫丁香月光兰花廊下凿干月白石铜镶鲜花冷浸池，东侧设铜银蒸馏花露台与直通铜烟帽的精油蒸馏温炉。',
  category: 'building',
  domain: 'cultures',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'concord_emerald_bough',
  buildingRole: 'moonpetal_perfumery_boutique',
  massingTopology: 'gable_pergola_boutique',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  primaryWidthM: 9.8125,
  primaryDepthM: 8.1875,
  primaryWallHeightM: 5.5,
  doorClearWidthM: 1.75,
  doorClearHeightM: 2.375,
  waterBasin: FLOWER_MACERATION_BASIN,
  facilities: FACILITIES,
  tags: Object.freeze([
    'culture_concord_emerald_bough',
    'building',
    'leasable_premises',
    'perfumery_boutique',
    'moonpetal_glass',
    'distillation_still',
    'la33',
  ]),
});

export const interiorMeta = Object.freeze({
  entryId,
  rooms: Object.freeze([
    Object.freeze({
      id: 'perfumery_display_hall_1f',
      name: '一层月瓣香氛展陈主厅',
      floor: 1,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: -3.5625, y: 0.3125, z: -3.0 }),
        max: Object.freeze({ x: 3.3125, y: 3.0625, z: 2.0 }),
      }),
    }),
    Object.freeze({
      id: 'essence_blending_loft_2f',
      name: '二层花露调香研习阁',
      floor: 2,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: -3.5625, y: 3.125, z: -3.0 }),
        max: Object.freeze({ x: 3.3125, y: 5.5, z: 2.0 }),
      }),
    }),
  ]),
  portals: Object.freeze([
    Object.freeze({
      id: 'south_moonstone_floral_arch_entry',
      fromRoom: 'exterior',
      toRoom: 'perfumery_display_hall_1f',
      centerMeters: Object.freeze([-0.125, 1.5, 2.3125]),
      widthM: 1.75,
      heightM: 2.375,
    }),
  ]),
  waterBasins: Object.freeze([FLOWER_MACERATION_BASIN]),
  facilities: FACILITIES,
});

function createPalette() {
  return {
    mossPlinth: paint('ashlar', 0x677f73),
    mossTrim: paint('ashlar', 0x80998c),
    moonStone: paint('ashlar', 0xd8e3de),
    moonPlaster: paint('plaster', 0xeef5f1),
    heartwood: paint('timber', 0x5c3e26),
    warmOak: paint('timber', 0x8c633f),
    emeraldTile: paint('tile', 0x267862),
    emeraldDark: paint('tile', 0x1d5d4c),
    vineLeaf: paint('plaster', 0x3b8c58),
    lilacBloom: paint('plaster', 0xb682f2),
    moonOrchid: paint('plaster', 0xdcc0ff),
    rosePetal: paint('plaster', 0xf084b8),
    copperMetal: paint('metal', 0xc48546),
    silverMetal: paint('metal', 0xc4ced6),
    starlightHex: 0xebd6ff,
    warmEmberHex: 0xff9f40,
  };
}

function buildPlinthAndShell(g, P) {
  // Deep mossy-moonstone foundation (y=0..GRADE-1 -> minY = -1.0m)
  g.box(20, 0, 20, 176, GRADE - 1, 150, P.mossPlinth);
  g.box(22, GRADE, 22, 174, FLOOR1 - 2, 148, P.mossTrim);
  g.box(24, FLOOR1 - 1, 24, 172, FLOOR1, 144, P.moonStone);
  g.box(A + 1, FLOOR1, C + 1, B - 1, FLOOR1, D - 1, P.warmOak);

  // Front (+Z) carved moonstone steps up to floral pergola deck
  g.box(MID_X - 24, GRADE, 142, MID_X + 24, GRADE + 1, 150, P.moonStone);
  g.box(MID_X - 20, GRADE + 2, 136, MID_X + 20, GRADE + 3, 143, P.moonStone);
  g.box(MID_X - 22, FLOOR1 - 1, D, MID_X + 22, FLOOR1, 138, P.warmOak);

  // 1F moonstone walls & 2F ivory plaster walls (5-voxel thickness)
  g.box(A, FLOOR1, C, B, FLOOR2, C + 4, P.moonStone);
  g.box(A, FLOOR1, D - 4, B, FLOOR2, D, P.moonStone);
  g.box(A, FLOOR1, C, A + 4, FLOOR2, D, P.moonStone);
  g.box(B - 4, FLOOR1, C, B, FLOOR2, D, P.moonStone);

  g.box(A, FLOOR2 + 1, C, B, PLATE, C + 4, P.moonPlaster);
  g.box(A, FLOOR2 + 1, D - 4, B, PLATE, D, P.moonPlaster);
  g.box(A, FLOOR2 + 1, C, A + 4, PLATE, D, P.moonPlaster);
  g.box(B - 4, FLOOR2 + 1, C, B, PLATE, D, P.moonPlaster);

  // Heartwood timber corner posts & horizontal belt courses
  for (const [qx, qz] of [
    [A - 2, C - 2],
    [B - 3, C - 2],
    [A - 2, D - 3],
    [B - 3, D - 3],
  ]) {
    g.box(qx, FLOOR1, qz, qx + 5, PLATE + 1, qz + 5, P.heartwood);
  }
  for (const yBand of [FLOOR2 - 1, PLATE - 2]) {
    g.box(A - 2, yBand, C - 2, B + 2, yBand + 1, C + 1, P.heartwood);
    g.box(A - 2, yBand, D - 1, B + 2, yBand + 1, D + 2, P.heartwood);
    g.box(A - 2, yBand, C - 2, A + 1, yBand + 1, D + 2, P.heartwood);
    g.box(B - 1, yBand, C - 2, B + 2, yBand + 1, D + 2, P.heartwood);
  }

  // 2F oak floor slab + NW interior stair opening
  g.box(A + 5, FLOOR2 - 1, C + 5, B - 5, FLOOR2, D - 5, P.warmOak);
  g.clearBox(A + 7, FLOOR2 - 1, C + 7, A + 24, FLOOR2 + 1, C + 40);
  for (let i = 0; i < 15; i += 1) {
    const sy = FLOOR1 + 1 + i * 3;
    const sz = C + 38 - i * 2;
    g.box(A + 8, sy, sz, A + 21, sy + 2, sz + 3, P.heartwood);
  }

  // Main South (+Z) entry portal cutout
  g.clearBox(MID_X - 14, FLOOR1 + 1, D - 5, MID_X + 14, FLOOR1 + 38, D + 2);
}

function buildFrontPergolaAndPetalShowcases(g, P, glassPanes) {
  const front = wallFrame(g, 'front', D);

  for (const cx of [A + 14, MID_X - 19, MID_X + 19, B - 14]) {
    steppedPier(front, {
      center: cx,
      base: FLOOR1,
      spring: PLATE - 4,
      half: 3,
      stone: P.moonStone,
      trim: P.heartwood,
    });
  }

  // Main floral arch ring
  archRing(front, {
    center: MID_X,
    spring: FLOOR1 + 26,
    radius: 14,
    thickness: 4,
    depth: 6,
    stone: P.moonStone,
    joint: P.heartwood,
    key: P.moonOrchid,
  });

  // Carved moonwhite timber floral pergola portico (z = D..D+18)
  const portZ = D + 16;
  for (const px of [MID_X - 18, MID_X + 18]) {
    g.box(px - 2, FLOOR1, portZ - 2, px + 2, FLOOR1 + 4, portZ + 2, P.mossTrim);
    g.box(px - 2, FLOOR1 + 5, portZ - 2, px + 2, FLOOR2 - 2, portZ + 2, P.moonPlaster);
    g.box(px - 3, FLOOR2 - 1, portZ - 3, px + 3, FLOOR2 + 1, portZ + 3, P.heartwood);
  }
  // Pergola cross-beams & climbing lilac / moon-orchid vines
  g.box(MID_X - 24, FLOOR2 - 2, D, MID_X + 24, FLOOR2 + 1, portZ + 4, P.heartwood);
  for (let vx = MID_X - 20; vx <= MID_X + 20; vx += 8) {
    g.box(vx - 2, FLOOR2 + 1, portZ + 1, vx + 2, FLOOR2 + 4, portZ + 5, P.vineLeaf);
    g.box(vx - 1, FLOOR2 - 3, portZ + 3, vx + 1, FLOOR2 + 2, portZ + 5, vx % 16 === 0 ? P.lilacBloom : P.moonOrchid);
  }

  // 2F Floral Balcony railing above pergola
  g.box(MID_X - 22, FLOOR2 + 2, portZ + 2, MID_X + 22, FLOOR2 + 10, portZ + 4, P.moonPlaster);
  g.clearBox(MID_X - 18, FLOOR2 + 4, portZ + 1, MID_X + 18, FLOOR2 + 8, portZ + 5);
  for (let bx = MID_X - 16; bx <= MID_X + 16; bx += 6) {
    g.box(bx, FLOOR2 + 2, portZ + 2, bx + 1, FLOOR2 + 10, portZ + 4, P.heartwood);
  }

  // Suspended boutique perfumery signboard on west side of pergola
  const sbX = MID_X - 24;
  g.box(sbX - 12, FLOOR2 - 5, portZ + 1, sbX, FLOOR2 - 4, portZ + 2, P.copperMetal, MAT_METAL);
  g.box(sbX - 11, FLOOR2 - 15, portZ + 1, sbX - 2, FLOOR2 - 6, portZ + 3, P.heartwood);
  g.box(sbX - 9, FLOOR2 - 13, portZ + 2, sbX - 4, FLOOR2 - 8, portZ + 4, P.rosePetal);
  g.box(sbX - 7, FLOOR2 - 11, portZ + 3, sbX - 6, FLOOR2 - 10, portZ + 4, P.starlightHex, MAT_LAMP);

  // Portico central starlight lantern
  g.box(MID_X, FLOOR2 - 7, portZ - 1, MID_X + 1, FLOOR2 - 2, portZ, P.silverMetal, MAT_METAL);
  g.box(MID_X - 2, FLOOR2 - 11, portZ - 2, MID_X + 2, FLOOR2 - 8, portZ + 1, P.starlightHex, MAT_LAMP);

  // Twin projecting Glazed Petal-Dome Display Bay Showcases flanking the entrance (1F)
  for (const bx of [A + 28, B - 28]) {
    g.box(bx - 10, FLOOR1, D, bx + 10, FLOOR1 + 8, D + 10, P.moonStone);
    g.box(bx - 9, FLOOR1 + 9, D + 1, bx + 9, FLOOR1 + 10, D + 9, P.warmOak);
    // Display perfume bottles inside bay showcase
    g.box(bx - 5, FLOOR1 + 11, D + 3, bx - 3, FLOOR1 + 15, D + 5, P.starlightHex, MAT_LAMP);
    g.box(bx + 3, FLOOR1 + 11, D + 3, bx + 5, FLOOR1 + 15, D + 5, P.rosePetal);
    g.box(bx - 1, FLOOR1 + 11, D + 4, bx + 1, FLOOR1 + 17, D + 6, P.silverMetal, MAT_METAL);
    // Petal-dome copper-ribbed bay cap
    g.box(bx - 11, FLOOR1 + 29, D, bx + 11, FLOOR1 + 31, D + 11, P.copperMetal, MAT_METAL);
    g.box(bx - 8, FLOOR1 + 32, D, bx + 8, FLOOR1 + 35, D + 8, P.emeraldTile);
    g.box(bx - 5, FLOOR1 + 36, D, bx + 5, FLOOR1 + 38, D + 5, P.lilacBloom);
    // Clear back wall opening & add panoramic glass panes
    g.clearBox(bx - 7, FLOOR1 + 11, D - 5, bx + 7, FLOOR1 + 28, D + 1);
    glassPanes.push(
      {
        position: [(bx - CENTER_X) * VS, (FLOOR1 + 19.5 - GRADE) * VS, (D + 9.5 - CENTER_Z) * VS],
        size: [18 * VS, 18 * VS],
        rotation: [0, 0, 0],
        tint: 0xd8e8ff,
      },
      {
        position: [(bx - 9.5 - CENTER_X) * VS, (FLOOR1 + 19.5 - GRADE) * VS, (D + 5 - CENTER_Z) * VS],
        size: [9 * VS, 18 * VS],
        rotation: [0, -Math.PI / 2, 0],
        tint: 0xd8e8ff,
      },
      {
        position: [(bx + 9.5 - CENTER_X) * VS, (FLOOR1 + 19.5 - GRADE) * VS, (D + 5 - CENTER_Z) * VS],
        size: [9 * VS, 18 * VS],
        rotation: [0, Math.PI / 2, 0],
        tint: 0xd8e8ff,
      },
    );
  }

  // Front 2F windows
  for (const [wx, ww, wh] of [
    [A + 28, 12, 18],
    [MID_X, 16, 20],
    [B - 28, 12, 18],
  ]) {
    const wy = FLOOR2 + 10;
    const hw = Math.floor(ww / 2);
    g.clearBox(wx - hw, wy, D - 5, wx + hw, wy + wh, D + 1);
    g.box(wx - hw - 2, wy - 2, D - 1, wx + hw + 2, wy - 1, D + 3, P.heartwood);
    g.box(wx - hw - 2, wy + wh + 1, D - 1, wx + hw + 2, wy + wh + 3, D + 3, P.moonStone);
    glassPanes.push({
      position: [(wx - CENTER_X) * VS, (wy + wh * 0.5 - GRADE) * VS, (D - 1.5 - CENTER_Z) * VS],
      size: [ww * VS, wh * VS],
      rotation: [0, 0, 0],
      tint: 0xd8e8ff,
    });
  }
}

function buildWestFloralCloisterAndDryBasin(g, P, glassPanes) {
  const left = wallFrame(g, 'left', A);

  for (const cz of [C + 16, C + 45, D - 16]) {
    steppedPier(left, {
      center: cz,
      base: FLOOR1,
      spring: PLATE - 4,
      half: 3,
      stone: P.moonStone,
      trim: P.heartwood,
    });
  }

  // West (-X) Dry Moonstone & Copper Flower-Maceration / Condenser Basin (ZERO baked water voxels)
  // Outer rim: x=21..35, y=16..27, z=59..91; empty dry cavity: x=23..33, y=21..27, z=61..89
  g.box(21, GRADE, 59, 35, 26, 91, P.moonStone);
  g.box(21, 26, 59, 35, 27, 91, P.copperMetal, MAT_METAL);
  g.box(23, 20, 61, 33, 20, 89, P.mossTrim); // dry stone basin bottom
  g.clearBox(23, 21, 61, 33, 29, 89); // strictly empty dry cavity (0 water voxels)
  // Copper condenser inlet pipe overhanging north end of dry basin
  g.box(30, 31, 65, 37, 33, 67, P.copperMetal, MAT_METAL);
  g.box(30, 28, 65, 32, 31, 67, P.silverMetal, MAT_METAL);

  // Wisteria & Moon-Orchid trellised floral cloister canopy above the dry basin
  g.box(21, FLOOR2 - 3, 55, A, FLOOR2 - 1, 95, P.heartwood);
  for (const pz of [58, 92]) {
    g.box(22, FLOOR1, pz - 1, 25, FLOOR2 - 4, pz + 1, P.moonPlaster);
  }
  for (let vz = 58; vz <= 92; vz += 8) {
    g.box(20, FLOOR2, vz - 2, 26, FLOOR2 + 4, vz + 2, P.vineLeaf);
    g.box(20, FLOOR2 - 5, vz - 1, 22, FLOOR2, vz + 1, vz % 16 === 0 ? P.lilacBloom : P.moonOrchid);
  }

  // West 2F glazed windows
  for (const wz of [C + 28, D - 28]) {
    const wy = FLOOR2 + 10;
    g.clearBox(A - 1, wy, wz - 6, A + 5, wy + 18, wz + 6);
    g.box(A - 3, wy - 2, wz - 8, A + 1, wy - 1, wz + 8, P.heartwood);
    g.box(A - 3, wy + 19, wz - 8, A + 1, wy + 21, wz + 8, P.moonStone);
    glassPanes.push({
      position: [(A + 1.5 - CENTER_X) * VS, (wy + 9 - GRADE) * VS, (wz - CENTER_Z) * VS],
      size: [12 * VS, 18 * VS],
      rotation: [0, -Math.PI / 2, 0],
      tint: 0xd8e8ff,
    });
  }
}

function buildEastDistillationTerraceAndHearth(g, P, glassPanes) {
  const right = wallFrame(g, 'right', B);

  for (const cz of [C + 16, C + 45, D - 16]) {
    steppedPier(right, {
      center: cz,
      base: FLOOR1,
      spring: PLATE - 4,
      half: 3,
      stone: P.moonStone,
      trim: P.heartwood,
    });
  }

  // East (+X) Copper & Silver Hydrosol Distillation Terrace & Warm Furnace
  // Furnace masonry block at x=156..172, z=65..85 (center x=164, z=75)
  const fx = 164;
  const fz = 75;
  g.box(B, FLOOR1, fz - 10, B + 16, FLOOR1 + 22, fz + 10, P.moonStone);
  g.box(B + 1, FLOOR1 + 22, fz - 9, B + 15, FLOOR1 + 24, fz + 9, P.copperMetal, MAT_METAL);
  // Warm distillation firebox opening & glowing ember bed
  g.clearBox(fx - 4, FLOOR1 + 2, fz - 4, fx + 4, FLOOR1 + 12, fz + 4);
  g.box(fx - 3, FLOOR1 + 2, fz - 3, fx + 3, FLOOR1 + 5, fz + 3, P.warmEmberHex, MAT_LAMP);
  g.clearBox(fx + 4, FLOOR1 + 3, fz - 3, B + 17, FLOOR1 + 10, fz + 3);

  // Sculpted copper alembic still & silver swan-neck condenser coil beside furnace
  g.box(B + 5, FLOOR1 + 25, fz - 17, B + 13, FLOOR1 + 34, fz - 9, P.copperMetal, MAT_METAL);
  g.box(B + 7, FLOOR1 + 35, fz - 15, B + 11, FLOOR1 + 40, fz - 11, P.silverMetal, MAT_METAL);
  g.box(B + 8, FLOOR1 + 38, fz - 11, B + 10, FLOOR1 + 40, fz - 4, P.silverMetal, MAT_METAL);

  // Tall Moonstone & Copper-Banded Chimney rising above roofline to copper cap (y=156)
  g.box(fx - 5, FLOOR1 + 23, fz - 5, fx + 5, 154, fz + 5, P.moonStone);
  for (let cy = FLOOR2; cy <= 150; cy += 18) {
    g.box(fx - 6, cy, fz - 6, fx + 6, cy + 1, fz + 6, P.copperMetal, MAT_METAL);
  }
  g.box(fx - 6, 153, fz - 6, fx + 6, 156, fz + 6, P.copperMetal, MAT_METAL);

  // TRUE UNINTERRUPTED HOLLOW VERTICAL THROUGH-FLUE from distillation furnace firebox to open roof copper cap
  g.clearBox(fx - 2, FLOOR1 + 6, fz - 2, fx + 2, 158, fz + 2);

  // East cantilevered pergola roof & 2F windows
  g.box(B, FLOOR2 - 2, C + 16, B + 16, FLOOR2, D - 16, P.heartwood);
  for (const wz of [C + 28, D - 28]) {
    const wy = FLOOR2 + 10;
    g.clearBox(B - 5, wy, wz - 6, B + 1, wy + 18, wz + 6);
    g.box(B - 1, wy - 2, wz - 8, B + 3, wy - 1, wz + 8, P.heartwood);
    g.box(B - 1, wy + 19, wz - 8, B + 3, wy + 21, wz + 8, P.moonStone);
    glassPanes.push({
      position: [(B - 1.5 - CENTER_X) * VS, (wy + 9 - GRADE) * VS, (wz - CENTER_Z) * VS],
      size: [12 * VS, 18 * VS],
      rotation: [0, Math.PI / 2, 0],
      tint: 0xd8e8ff,
    });
  }
}

function buildRearConservatoryAndRoof(g, P, glassPanes) {
  const rear = wallFrame(g, 'rear', C);

  for (const cx of [A + 14, MID_X - 24, MID_X + 24, B - 14]) {
    steppedPier(rear, {
      center: cx,
      base: FLOOR1,
      spring: PLATE - 4,
      half: 3,
      stone: P.moonStone,
      trim: P.heartwood,
    });
  }

  // Rear (-Z) projecting Moonstone Glass Conservatory Bay
  const bayZ = C - 11;
  g.box(MID_X - 20, FLOOR1, bayZ, MID_X + 20, PLATE - 4, C, P.moonStone);
  g.clearBox(MID_X - 15, FLOOR1 + 1, bayZ + 4, MID_X + 15, FLOOR2 - 2, C + 5);
  g.clearBox(MID_X - 15, FLOOR2 + 1, bayZ + 4, MID_X + 15, PLATE - 7, C + 5);
  for (let s = 0; s < 5; s += 1) {
    g.box(MID_X - 21 + s * 2, PLATE - 4 + s * 2, bayZ - 1 + s, MID_X + 21 - s * 2, PLATE - 3 + s * 2, C + 1, P.emeraldTile);
  }

  // Rear conservatory & flanking windows
  const rearWins = [
    [MID_X, FLOOR1 + 12, bayZ, 18, 18],
    [MID_X, FLOOR2 + 10, bayZ, 18, 18],
    [A + 28, FLOOR2 + 10, C, 12, 18],
    [B - 28, FLOOR2 + 10, C, 12, 18],
  ];
  for (const [wx, wy, wz, ww, wh] of rearWins) {
    const hw = Math.floor(ww / 2);
    g.clearBox(wx - hw, wy, wz - 1, wx + hw, wy + wh, wz + 5);
    g.box(wx - hw - 2, wy - 2, wz - 3, wx + hw + 2, wy - 1, wz + 1, P.heartwood);
    g.box(wx - hw - 2, wy + wh + 1, wz - 3, wx + hw + 2, wy + wh + 3, wz + 1, P.moonStone);
    glassPanes.push({
      position: [(wx - CENTER_X) * VS, (wy + wh * 0.5 - GRADE) * VS, (wz + 1.5 - CENTER_Z) * VS],
      size: [ww * VS, wh * VS],
      rotation: [0, Math.PI, 0],
      tint: 0xd8e8ff,
    });
  }

  // Emerald scale-tile pitched roof with curved ridge crest & silver finials
  const rx0 = A - 6;
  const rx1 = B + 6;
  const midZ = Math.floor((C + D) / 2); // 77
  const halfSpan = Math.floor((D - C) / 2) + 6; // 51
  for (let s = 0; s <= RISE; s += 1) {
    const ry = PLATE + s;
    const span = Math.max(0, Math.round(halfSpan * (1 - s / RISE)));
    const z0 = midZ - span;
    const z1 = midZ + span;
    const mat = s % 4 === 0 ? P.emeraldDark : P.emeraldTile;
    g.box(rx0, ry, z0, rx1, ry, Math.min(z0 + 4, midZ), mat);
    g.box(rx0, ry, Math.max(z1 - 4, midZ), rx1, ry, z1, mat);
    if (span > 2) {
      g.box(A, ry, z0 + 3, A + 3, ry, z1 - 3, P.moonPlaster);
      g.box(B - 3, ry, z0 + 3, B, ry, z1 - 3, P.moonPlaster);
    }
  }
  g.box(rx0 - 2, RIDGE_Y, midZ - 2, rx1 + 2, RIDGE_Y + 3, midZ + 2, P.copperMetal, MAT_METAL);
  for (const gx of [rx0 - 2, MID_X - 1, rx1]) {
    g.box(gx, RIDGE_Y + 4, midZ - 1, gx + 2, RIDGE_Y + 12, midZ + 1, P.silverMetal, MAT_METAL);
    g.box(gx, RIDGE_Y + 13, midZ - 1, gx + 2, RIDGE_Y + 15, midZ + 1, P.moonOrchid);
  }

  // Front (+Z) glazed floral dormer
  const dormZ = D - 6;
  g.box(MID_X - 11, PLATE + 4, dormZ - 5, MID_X + 11, PLATE + 21, dormZ + 8, P.moonPlaster);
  g.clearBox(MID_X - 7, PLATE + 6, dormZ - 3, MID_X + 7, PLATE + 17, dormZ + 9);
  for (let s = 0; s <= 9; s += 1) {
    g.box(MID_X - 13 + s, PLATE + 20 + s, dormZ - 7, MID_X + 13 - s, PLATE + 21 + s, dormZ + 10, P.emeraldTile);
  }
  glassPanes.push({
    position: [(MID_X - CENTER_X) * VS, (PLATE + 11.5 - GRADE) * VS, (dormZ + 7 - CENTER_Z) * VS],
    size: [14 * VS, 11 * VS],
    rotation: [0, 0, 0],
    tint: 0xd8e8ff,
  });

  // Interior 1F Perfumery Counter & Essence Showcase Shelves
  g.box(MID_X - 18, FLOOR1 + 1, midZ - 6, MID_X + 18, FLOOR1 + 13, midZ + 4, P.warmOak);
  g.box(MID_X - 19, FLOOR1 + 14, midZ - 7, MID_X + 19, FLOOR1 + 15, midZ + 5, P.moonStone);
  for (let bx = MID_X - 14; bx <= MID_X + 14; bx += 7) {
    g.box(bx, FLOOR1 + 16, midZ - 2, bx + 2, FLOOR1 + 20, midZ, bx % 14 === 0 ? P.starlightHex : P.rosePetal, bx % 14 === 0 ? MAT_LAMP : 1);
  }
}

function buildClothParts() {
  // 4 Moonpetal silk boutique banners & awnings (all strictly pin: 'top')
  return [
    {
      position: [(MID_X - 18 - CENTER_X) * VS, (FLOOR2 - 4 - GRADE) * VS, (D + 19 - CENTER_Z) * VS],
      size: [0.5, 1.375],
      rotation: [0, 0, 0],
      tint: 0xb682f2,
      pin: 'top',
      amplitude: 0.06,
      phase: 0.0,
    },
    {
      position: [(MID_X + 18 - CENTER_X) * VS, (FLOOR2 - 4 - GRADE) * VS, (D + 19 - CENTER_Z) * VS],
      size: [0.5, 1.375],
      rotation: [0, 0, 0],
      tint: 0xf084b8,
      pin: 'top',
      amplitude: 0.06,
      phase: 1.5,
    },
    {
      position: [(A - 14 - CENTER_X) * VS, (FLOOR2 - 4 - GRADE) * VS, (C + 45 - CENTER_Z) * VS],
      size: [0.4375, 1.125],
      rotation: [0, -Math.PI / 2, 0],
      tint: 0x267862,
      pin: 'top',
      amplitude: 0.055,
      phase: 2.2,
    },
    {
      position: [(MID_X - CENTER_X) * VS, (FLOOR2 - 4 - GRADE) * VS, (C - 13 - CENTER_Z) * VS],
      size: [0.5, 1.25],
      rotation: [0, Math.PI, 0],
      tint: 0xb682f2,
      pin: 'top',
      amplitude: 0.055,
      phase: 0.9,
    },
  ];
}

function shiftMeshBuffersY(handle, offsetY) {
  if (!handle || !handle.object3D) return;
  const buffers = handle.object3D.buffers;
  if (Array.isArray(buffers)) {
    for (let i = 0; i < buffers.length; i += 1) {
      const buf = buffers[i];
      if (!buf || !buf.positions) continue;
      const pos = buf.positions;
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += offsetY;
      }
      if (buf.bounds && buf.bounds.min && buf.bounds.max) {
        buf.bounds.min.y += offsetY;
        buf.bounds.max.y += offsetY;
      }
    }
  }
  if (handle.bounds && handle.bounds.min && handle.bounds.max) {
    handle.bounds.min.y += offsetY;
    handle.bounds.max.y += offsetY;
  }
  if (handle.object3D.bounds && handle.object3D.bounds !== handle.bounds && handle.object3D.bounds.min && handle.object3D.bounds.max) {
    handle.object3D.bounds.min.y += offsetY;
    handle.object3D.bounds.max.y += offsetY;
  }
  handle.groundOffsetY = 0;
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = createPalette();
  const glassPanes = [];

  buildPlinthAndShell(g, P);
  buildFrontPergolaAndPetalShowcases(g, P, glassPanes);
  buildWestFloralCloisterAndDryBasin(g, P, glassPanes);
  buildEastDistillationTerraceAndHearth(g, P, glassPanes);
  buildRearConservatoryAndRoof(g, P, glassPanes);

  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, ctx, {
    spec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes,
    clothParts: buildClothParts(),
    kineticParts: [],
    kineticMetadata: KINETIC_METADATA,
  });

  shiftMeshBuffersY(handle, ORIGIN_Y);
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;

  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.875,8.875,8.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.95,"hz":3.35,"floorY":0,"ceiling":7.5438}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.9063},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.0063},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.9063},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.8831,"y":0.9,"z":0.2012},"yaw":3.1416},"contactLocal":{"position":{"x":-0.8831,"y":0.9,"z":-0.4988},"yaw":3.1416},"exitLocal":{"position":{"x":-0.8831,"y":0.9,"z":0.2012},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0303,"y":0,"z":-0.0481},"yaw":3.1416},"contactLocal":{"position":{"x":1.0303,"y":0,"z":-0.7481},"yaw":3.1416},"exitLocal":{"position":{"x":1.0303,"y":0,"z":-0.0481},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":3.8063},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":2.9563},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":3.8063},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.0063]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.8831,0.9,-0.4988]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0303,0,-0.7481],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,2.9563]}]});
export const kineticParts = Object.freeze([]);
export const fluidContainers = Object.freeze([{"id":"c4_eb_prem_moonpetal_perfumery_boutique_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c4_eb_prem_moonpetal_perfumery_boutique_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
function __arch46OrigBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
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
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;


// BLD-QA29-ARCH-46: pure-data glass occlusion clearance & cloth pin support snap (zero three, preserves cloth size)
function __arch46SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.stats?.voxelSizeMeters || handle?.voxelSizeMeters || 0.0625) || 0.0625;
  const invVs = 1 / vs;
  const glassPanes = Array.isArray(handle.glassPanes) ? handle.glassPanes : null;
  const clothParts = Array.isArray(handle.clothParts) ? handle.clothParts : null;
  if ((!glassPanes || glassPanes.length === 0) && (!clothParts || clothParts.length === 0)) return handle;

  const solidCells = new Set();
  const seen = new Set();
  const readVec3 = (v) => {
    if (Array.isArray(v)) return [Number(v[0] || 0), Number(v[1] || 0), Number(v[2] || 0)];
    if (v && typeof v === 'object') return [Number(v.x || 0), Number(v.y || 0), Number(v.z || 0)];
    return [0, 0, 0];
  };
  const collectGeoms = (node) => {
    const out = [];
    const pushArr = (arr, defKey) => {
      if (!Array.isArray(arr)) return;
      for (const item of arr) {
        if (!item || typeof item !== 'object') continue;
        const pos = item.positions || item.position || item.geometry?.attributes?.position?.array || item.attributes?.position?.array;
        if (pos && pos.length >= 9) {
          out.push({
            materialKey: String(item.materialKey || item.material?.name || item.name || defKey || ''),
            positions: pos,
            indices: item.indices || item.index || item.geometry?.index?.array || null,
          });
        }
      }
    };
    pushArr(node.geometryGroups, '');
    pushArr(node.meshes, '');
    pushArr(node.groups, '');
    if (node.buffers && typeof node.buffers === 'object') {
      const b = node.buffers;
      const pos = b.positions || b.position;
      if (pos && pos.length >= 9) out.push({ materialKey: String(b.materialKey || node.name || ''), positions: pos, indices: b.indices || b.index || null });
      else if (Array.isArray(b)) pushArr(b, '');
      else {
        for (const [k, v] of Object.entries(b)) {
          if (v && typeof v === 'object') {
            const p2 = v.positions || v.position;
            if (p2 && p2.length >= 9) out.push({ materialKey: String(v.materialKey || k), positions: p2, indices: v.indices || v.index || null });
          }
        }
      }
    }
    const geoPos = node.geometry?.attributes?.position?.array;
    if (geoPos && geoPos.length >= 9) {
      out.push({
        materialKey: String(node.materialKey || node.material?.name || node.name || ''),
        positions: geoPos,
        indices: node.geometry?.index?.array || null,
      });
    }
    return out;
  };
  const stampSolid = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readVec3(node.position);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    const geoms = collectGeoms(node);
    for (const g of geoms) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions;
      const idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t * 3]) : t * 3;
        const i1 = idx ? Number(idx[t * 3 + 1]) : t * 3 + 1;
        const i2 = idx ? Number(idx[t * 3 + 2]) : t * 3 + 2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0 * 3] + nx, y0 = p[i0 * 3 + 1] + ny, z0 = p[i0 * 3 + 2] + nz;
        const x1 = p[i1 * 3] + nx, y1 = p[i1 * 3 + 1] + ny, z1 = p[i1 * 3 + 2] + nz;
        const x2 = p[i2 * 3] + nx, y2 = p[i2 * 3 + 1] + ny, z2 = p[i2 * 3 + 2] + nz;
        const cx = (x0 + x1 + x2) / 3, cy = (y0 + y1 + y2) / 3, cz = (z0 + z1 + z2) / 3;
        if (Number.isFinite(x0 + y0 + z0)) solidCells.add(`${Math.floor(x0 * invVs)},${Math.floor(y0 * invVs)},${Math.floor(z0 * invVs)}`);
        if (Number.isFinite(x1 + y1 + z1)) solidCells.add(`${Math.floor(x1 * invVs)},${Math.floor(y1 * invVs)},${Math.floor(z1 * invVs)}`);
        if (Number.isFinite(x2 + y2 + z2)) solidCells.add(`${Math.floor(x2 * invVs)},${Math.floor(y2 * invVs)},${Math.floor(z2 * invVs)}`);
        if (Number.isFinite(cx + cy + cz)) solidCells.add(`${Math.floor(cx * invVs)},${Math.floor(cy * invVs)},${Math.floor(cz * invVs)}`);
      }
    }
    if (Array.isArray(node.children)) {
      for (const ch of node.children) stampSolid(ch, nx, ny, nz, depth + 1);
    }
  };
  const root = handle.object3D || handle.root || handle.group || handle.scene || handle;
  stampSolid(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;

  const hasSolid = (wx, wy, wz) => solidCells.has(`${Math.floor(wx * invVs)},${Math.floor(wy * invVs)},${Math.floor(wz * invVs)}`);
  const paneOcc = (px, py, pz, w, h, cosY, sinY) => {
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu + 0.5) / 5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv + 0.5) / 5 - 0.5) * h * 0.72;
        if (hasSolid(px + u * cosY, py + v, pz - u * sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const r4 = (n) => Math.round(n * 10000) / 10000;

  if (glassPanes && glassPanes.length > 0) {
    const fixedGlass = glassPanes.map((pane) => {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) return pane;
      const [px, py, pz] = pane.position;
      const [w, h] = pane.size;
      if (!(w > 0 && h > 0)) return pane;
      const rotY = Array.isArray(pane.rotation)
        ? Number(pane.rotation[1] || 0)
        : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      if (paneOcc(px, py, pz, w, h, cosY, sinY) <= 0.08) return pane;
      const nX = sinY;
      const nZ = cosY;
      let bestPos = pane.position;
      let bestRatio = paneOcc(px, py, pz, w, h, cosY, sinY);
      const candidates = [1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3, 4, -4, 5, -5, 6, -6];
      for (const s of candidates) {
        const tx = px + nX * s * vs;
        const tz = pz + nZ * s * vs;
        const r = paneOcc(tx, py, tz, w, h, cosY, sinY);
        if (r < bestRatio) {
          bestRatio = r;
          bestPos = [r4(tx), r4(py), r4(tz)];
          if (bestRatio <= 0.04) break;
        }
      }
      if (bestPos === pane.position) return pane;
      return Object.freeze({ ...pane, position: Object.freeze(bestPos) });
    });
    handle.glassPanes = Object.freeze(fixedGlass);
  }

  const findNearestSolidDelta = (qx, qy, qz, maxR) => {
    const ix = Math.floor(qx * invVs);
    const iy = Math.floor(qy * invVs);
    const iz = Math.floor(qz * invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return { dist: 0, dx: 0, dy: 0, dz: 0 };
    let bestD2 = Infinity;
    let best = null;
    for (let r = 1; r <= maxR; r += 1) {
      let foundAtR = false;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) !== r) continue;
            if (solidCells.has(`${ix + dx},${iy + dy},${iz + dz}`)) {
              const d2 = dx * dx + dy * dy + dz * dz;
              if (d2 < bestD2) {
                bestD2 = d2;
                best = {
                  dist: Math.sqrt(d2),
                  dx: (ix + dx + 0.5) * vs - qx,
                  dy: (iy + dy + 0.5) * vs - qy,
                  dz: (iz + dz + 0.5) * vs - qz,
                };
              }
              foundAtR = true;
            }
          }
        }
      }
      if (foundAtR && best && best.dist <= r) break;
    }
    return best;
  };

  if (clothParts && clothParts.length > 0) {
    const fixedCloth = clothParts.map((part) => {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) return part;
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      if (!(w > 0 && h > 0)) return part;
      const rotY = Array.isArray(part.rotation)
        ? Number(part.rotation[1] || 0)
        : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const pinPts = [];
      for (let i = 0; i < 3; i += 1) {
        const t = (i - 1) * 0.4;
        if (pin === 'bottom') pinPts.push([px + t * w * cosY, py - h * 0.5, pz - t * w * sinY]);
        else if (pin === 'left') pinPts.push([px - w * 0.5 * cosY, py + t * h, pz + w * 0.5 * sinY]);
        else if (pin === 'right') pinPts.push([px + w * 0.5 * cosY, py + t * h, pz - w * 0.5 * sinY]);
        else pinPts.push([px + t * w * cosY, py + h * 0.5, pz - t * w * sinY]);
      }
      let best = null;
      for (const [qx, qy, qz] of pinPts) {
        const cand = findNearestSolidDelta(qx, qy, qz, 12);
        if (cand && (!best || cand.dist < best.dist)) best = cand;
      }
      if (!best || best.dist <= 1.5) return part;
      return Object.freeze({
        ...part,
        position: Object.freeze([r4(px + best.dx), r4(py + best.dy), r4(pz + best.dz)]),
      });
    });
    handle.clothParts = Object.freeze(fixedCloth);
  }
  return handle;
}

export function build(...args) {
  return __arch46SanitizeHandle(__arch46OrigBuild(...args));
}
