/**
 * @file src/content/packs/cultures/pelagic_eight_isles/la32_pi_bld_obsidian_coral_navigator_shrine.js
 * LA32 Seat 6 Standalone Architectural Module:
 * `c3_pi_bld_obsidian_coral_navigator_shrine` - 黑曜珊瑚航海者神龛 (Pelagic Obsidian-Coral Navigator Shrine).
 *
 * Pelagic Eight Isles coastal navigator sanctuary featuring:
 *  1. Deep columnar volcanic-obsidian & reef-coral wave-breaker plinth (`GRADE = 16`, `minY = -1.0m`),
 *     zero-error LOD0/LOD1 direct buffer Y-shift (`groundOffsetY = 0`), banded obsidian & white-coral
 *     ashlar lower walls, coral-pink carved pillars, and driftwood ship-rib eaves across all 4 facades.
 *  2. Front (+Z) twin coral-pink pillar arched portico crowned by a sculpted starfish & mother-of-pearl
 *     navigator emblem, 2F sea-watch timber balcony, and 4 pelagic prayer pennants (`clothParts`, all
 *     `pin: 'top'`).
 *  3. Interior Starfish & Shell Astrolabe Altar on 1F with eight-point compass floor inlay, driftwood
 *     stairs rising to the 2F star-chart gallery, and rear (-Z) projecting semicircular star-gazing apse.
 *  4. Towering East (+X) Night-Navigation Beacon Turret with coral-pink ribbed shafts, glazed mother-of-pearl
 *     lantern chamber (`glassPanes`), and top-floor Eternal Navigator Incense Brazier with a true
 *     uninterrupted hollow vertical through-flue rising straight out the open chimney crown (registered
 *     in `facilities.hearths`).
 *  5. Southwest forecourt Dry Obsidian-Coral Tidal Purification Basin (ZERO baked static water voxels;
 *     sculpted dry cavity registered in `spec.waterBasin` and `interiorMeta.waterBasins`).
 *  6. Shell windchimes, rotating astrolabe ring, and beacon weathervane descriptors recorded in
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

export const entryId = 'c3_pi_bld_obsidian_coral_navigator_shrine';

const VS = 1 / 16;
const DIM_X = 204;
const DIM_Y = 212;
const DIM_Z = 172;
const GRADE = 16;
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

// Main sanctuary shell bounds (voxels)
const A = 32;
const B = 148;
const C = 32;
const D = 122;
const MID_X = 90;
const FLOOR1 = 21;
const FLOOR2 = 66;
const PLATE = 104;
const RISE = 34;
const RIDGE_Y = PLATE + RISE;

// East beacon turret bounds
const TUR_X0 = 144;
const TUR_X1 = 182;
const TUR_Z0 = 44;
const TUR_Z1 = 96;
const TUR_CX = 163;
const TUR_CZ = 70;
const TUR_FLOOR = 144;
const TUR_EAVE = 174;

// Footprint center used for world coordinate conversion:
// Occupied plinth spans X: 16..188 (center 102), Z: 20..150 (center 85)
const CENTER_X = 102;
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

// Dry obsidian & coral tidal purification basin in SW forecourt (ZERO baked water voxels)
// Cavity voxel bounds: x = 23..37, y = 21..27, z = 127..141
const TIDAL_PURIFICATION_BASIN = Object.freeze({
  id: 'shrine_tidal_purification_basin',
  kind: 'dry_obsidian_coral_tidal_basin',
  floorY: 0.3125,
  rimY: 0.6875,
  waterLevelY: 0.5625,
  centerMeters: Object.freeze([-4.5, 0.5, 3.0625]),
  sizeMeters: Object.freeze([0.875, 0.375, 0.875]),
  boundsMeters: Object.freeze({
    minX: -4.9375,
    maxX: -4.0625,
    minY: 0.3125,
    maxY: 0.6875,
    minZ: 2.625,
    maxZ: 3.5,
  }),
  inletMeters: Object.freeze({ x: -4.9375, y: 0.9375, z: 3.0625, width: 0.1875, direction: '+X' }),
  outletMeters: Object.freeze({ x: -4.5, y: 0.3125, z: 3.0625, width: 0.1875, direction: '-Y' }),
  bakedWaterVoxels: 0,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'beacon_tower_eternal_incense_brazier',
      roomId: 'beacon_lantern_chamber_3f',
      positionMeters: Object.freeze([3.8125, 8.375, -0.9375]),
      flueExitMeters: Object.freeze([3.8125, 11.375, -0.9375]),
      throughFlue: true,
    }),
  ]),
});

const KINETIC_METADATA = Object.freeze([
  Object.freeze({ id: 'porch_shell_windchime_west', kind: 'swaying_shell_windchime', pivotMeters: [-1.875, 2.875, 3.125], axis: 'z', amplitudeDeg: 7.0 }),
  Object.freeze({ id: 'porch_shell_windchime_east', kind: 'swaying_shell_windchime', pivotMeters: [0.375, 2.875, 3.125], axis: 'z', amplitudeDeg: 7.0 }),
  Object.freeze({ id: 'altar_rotating_astrolabe', kind: 'rotating_shell_astrolabe', pivotMeters: [-0.75, 1.375, -0.5], axis: 'y', amplitudeDeg: 360.0 }),
  Object.freeze({ id: 'beacon_navigator_vane', kind: 'rotating_sea_weathervane', pivotMeters: [3.8125, 11.625, -0.9375], axis: 'y', amplitudeDeg: 45.0 }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '黑曜珊瑚航海者神龛',
  nameEn: 'Pelagic Obsidian-Coral Navigator Shrine',
  lore: '八岛远洋群岛海岬观星测浪圣祠，柱状火山黑曜石抗浪基座托起白珊瑚条石主殿与红粉珊瑚雕柱门楼，殿内设海星贝壳星盘祭坛，前庭凿干砌潮汐净手海盆，东侧拔起高耸夜航信标灯塔与直通排烟顶冠的长明香火炉。',
  category: 'building',
  domain: 'cultures',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'pelagic_eight_isles',
  buildingRole: 'obsidian_coral_navigator_shrine',
  massingTopology: 'turret_gable',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  primaryWidthM: 10.8125,
  primaryDepthM: 8.1875,
  primaryWallHeightM: 5.5,
  doorClearWidthM: 1.75,
  doorClearHeightM: 2.375,
  waterBasin: TIDAL_PURIFICATION_BASIN,
  facilities: FACILITIES,
  tags: Object.freeze([
    'culture_pelagic_eight_isles',
    'building',
    'turret_gable',
    'navigator_shrine',
    'obsidian_coral',
    'beacon_turret',
    'astrolabe_altar',
    'la32',
  ]),
});

export const interiorMeta = Object.freeze({
  entryId,
  rooms: Object.freeze([
    Object.freeze({
      id: 'astrolabe_altar_sanctuary_1f',
      name: '海星贝壳星盘主祭厅',
      floor: 1,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: -4.0625, y: 0.3125, z: -3.0 }),
        max: Object.freeze({ x: 2.5625, y: 3.0625, z: 2.0 }),
      }),
    }),
    Object.freeze({
      id: 'star_chart_gallery_2f',
      name: '二层观星海图廊厅',
      floor: 2,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: -4.0625, y: 3.125, z: -3.0 }),
        max: Object.freeze({ x: 2.5625, y: 5.5, z: 2.0 }),
      }),
    }),
    Object.freeze({
      id: 'beacon_lantern_chamber_3f',
      name: '东塔夜航长明香火灯室',
      floor: 3,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: 2.875, y: 8.0, z: -2.25 }),
        max: Object.freeze({ x: 4.75, y: 9.875, z: 0.375 }),
      }),
    }),
  ]),
  portals: Object.freeze([
    Object.freeze({
      id: 'south_coral_arch_entry',
      fromRoom: 'exterior',
      toRoom: 'astrolabe_altar_sanctuary_1f',
      centerMeters: Object.freeze([-0.75, 1.5, 2.3125]),
      widthM: 1.75,
      heightM: 2.375,
    }),
    Object.freeze({
      id: 'east_beacon_tower_arch',
      fromRoom: 'astrolabe_altar_sanctuary_1f',
      toRoom: 'beacon_lantern_chamber_3f',
      centerMeters: Object.freeze([2.875, 1.5, -0.9375]),
      widthM: 1.125,
      heightM: 2.125,
    }),
  ]),
  waterBasins: Object.freeze([TIDAL_PURIFICATION_BASIN]),
  facilities: FACILITIES,
});

function createPalette() {
  return {
    obsidianDark: paint('ashlar', 0x22252e),
    obsidianMid: paint('ashlar', 0x2f3440),
    obsidianTrim: paint('ashlar', 0x3d4352),
    coralWhite: paint('ashlar', 0xe2dad0),
    coralCream: paint('plaster', 0xeee6da),
    coralPink: paint('ashlar', 0xd66c66),
    coralRose: paint('ashlar', 0xe58a80),
    coralDeep: paint('ashlar', 0xb34c48),
    lagoonJade: paint('tile', 0x1c847c),
    seaTeal: paint('tile', 0x286e74),
    pearlNacre: paint('plaster', 0xc8ece6),
    driftTeak: paint('timber', 0x5c3e28),
    koaPlank: paint('timber', 0x825532),
    koaDark: paint('timber', 0x462d1c),
    thatchRoof: paint('tile', 0x7a5730),
    thatchShade: paint('tile', 0x624424),
    bronzeMetal: paint('metal', 0x9e7c3e),
    goldTrim: paint('metal', 0xd6b04c),
    bannerTeal: paint('silk', 0x1e6f72),
    bannerCoral: paint('silk', 0xc9544e),
    emberHex: 0xffa638,
    beaconGlowHex: 0xffe49e,
    starGlowHex: 0x56f0e4,
  };
}

function buildPlinthAndDeck(g, P) {
  // Deep columnar volcanic obsidian wave-breaker foundation from y=0..GRADE (minY = -1.0m)
  g.box(16, 0, 20, 188, GRADE - 1, 150, P.obsidianDark);
  g.box(18, GRADE, 22, 186, FLOOR1 - 2, 148, P.obsidianMid);

  // Columnar hexagonal-feel basalt ribs around plinth perimeter
  for (let x = 16; x <= 188; x += 6) {
    const h = GRADE + ((x * 5) % 3);
    g.box(x, 0, 19, x + 3, h, 21, P.obsidianTrim);
    g.box(x, 0, 149, x + 3, h, 151, P.obsidianTrim);
  }
  for (let z = 20; z <= 150; z += 6) {
    const h = GRADE + ((z * 3) % 3);
    g.box(15, 0, z, 17, h, z + 3, P.obsidianTrim);
    g.box(187, 0, z, 189, h, z + 3, P.obsidianTrim);
  }

  // White reef-coral coping slab & warm koa driftwood sanctuary deck
  g.box(22, FLOOR1 - 1, 24, 184, FLOOR1, 144, P.coralWhite);
  g.box(A + 1, FLOOR1, C + 1, B - 1, FLOOR1, D - 1, P.koaPlank);

  // Front (+Z) ceremonial wide reef-coral steps leading up to the portico
  g.box(MID_X - 24, GRADE, 142, MID_X + 24, GRADE + 1, 150, P.coralWhite);
  g.box(MID_X - 20, GRADE + 2, 136, MID_X + 20, GRADE + 3, 143, P.coralWhite);
  g.box(MID_X - 18, FLOOR1 - 1, 122, MID_X + 18, FLOOR1, 137, P.koaPlank);

  // Stepping border curbs in coral pink flanking the front stair
  g.box(MID_X - 26, GRADE, 136, MID_X - 21, FLOOR1 + 4, 150, P.coralPink);
  g.box(MID_X + 21, GRADE, 136, MID_X + 26, FLOOR1 + 4, 150, P.coralPink);
  g.box(MID_X - 25, FLOOR1 + 5, 145, MID_X - 22, FLOOR1 + 7, 148, P.pearlNacre);
  g.box(MID_X + 22, FLOOR1 + 5, 145, MID_X + 25, FLOOR1 + 7, 148, P.pearlNacre);
}

function buildMainSanctuaryShell(g, P) {
  // 1F banded obsidian & white coral-stone walls (5-voxel thickness)
  for (let y = FLOOR1; y <= FLOOR2; y += 1) {
    const isObsidianBand = ((y - FLOOR1) % 9) < 3;
    const mat = isObsidianBand ? P.obsidianMid : P.coralWhite;
    g.box(A, y, C, B, y, C + 4, mat);
    g.box(A, y, D - 4, B, y, D, mat);
    g.box(A, y, C, A + 4, y, D, mat);
    g.box(B - 4, y, C, B, y, D, mat);
  }

  // 2F coral-cream upper walls with lagoon-jade frieze bands
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + 4, P.coralCream);
  g.box(A, FLOOR2 + 1, D - 4, B, PLATE, D, P.coralCream);
  g.box(A, FLOOR2 + 1, C, A + 4, PLATE, D, P.coralCream);
  g.box(B - 4, FLOOR2 + 1, C, B, PLATE, D, P.coralCream);

  // Horizontal string courses & lagoon-jade inlay frieze
  for (const yBand of [FLOOR2 - 1, PLATE - 3]) {
    g.box(A - 2, yBand, C - 2, B + 2, yBand + 1, C + 1, P.driftTeak);
    g.box(A - 2, yBand, D - 1, B + 2, yBand + 1, D + 2, P.driftTeak);
    g.box(A - 2, yBand, C - 2, A + 1, yBand + 1, D + 2, P.driftTeak);
    g.box(B - 1, yBand, C - 2, B + 2, yBand + 1, D + 2, P.driftTeak);
  }
  g.box(A - 1, FLOOR2 + 2, C - 1, B + 1, FLOOR2 + 3, C, P.lagoonJade);
  g.box(A - 1, FLOOR2 + 2, D, B + 1, FLOOR2 + 3, D + 1, P.lagoonJade);
  g.box(A - 1, FLOOR2 + 2, C - 1, A, FLOOR2 + 3, D + 1, P.lagoonJade);
  g.box(B, FLOOR2 + 2, C - 1, B + 1, FLOOR2 + 3, D + 1, P.lagoonJade);

  // Heavy columnar obsidian corner quoins + coral-pink fluted pilasters
  const corners = [
    [A - 2, C - 2],
    [B - 3, C - 2],
    [A - 2, D - 3],
    [B - 3, D - 3],
  ];
  for (const [qx, qz] of corners) {
    g.box(qx, FLOOR1, qz, qx + 5, PLATE + 1, qz + 5, P.obsidianDark);
    for (let y = FLOOR1 + 4; y <= PLATE - 4; y += 8) {
      g.box(qx - 1, y, qz - 1, qx + 6, y + 2, qz + 6, P.coralPink);
    }
  }

  // 2F timber floor slab with stair opening in NW corner
  g.box(A + 5, FLOOR2 - 1, C + 5, B - 5, FLOOR2, D - 5, P.koaPlank);
  g.clearBox(A + 7, FLOOR2 - 1, C + 7, A + 26, FLOOR2 + 1, C + 42);

  // Interior driftwood staircase from 1F to 2F along West wall
  for (let i = 0; i < 15; i += 1) {
    const sy = FLOOR1 + 1 + i * 3;
    const sz = C + 42 - i * 2;
    g.box(A + 7, sy, sz, A + 21, sy + 2, sz + 3, P.driftTeak);
    g.box(A + 21, sy + 1, sz, A + 22, sy + 7, sz + 1, P.koaDark);
  }

  // Main front (+Z) ceremonial portal cutout
  g.clearBox(MID_X - 14, FLOOR1 + 1, D - 5, MID_X + 14, FLOOR1 + 38, D + 2);
  // East passage into beacon tower base
  g.clearBox(B - 5, FLOOR1 + 1, TUR_CZ - 9, TUR_X0 + 6, FLOOR1 + 34, TUR_CZ + 9);
}

function buildFrontPorticoAndBalcony(g, P, glassPanes) {
  const front = wallFrame(g, 'front', D);

  // Stepped coral-pink & obsidian piers flanking main arch and bay windows
  for (const cx of [A + 16, MID_X - 19, MID_X + 19, B - 16]) {
    steppedPier(front, {
      center: cx,
      base: FLOOR1,
      spring: PLATE - 4,
      half: 3,
      stone: P.coralPink,
      trim: P.obsidianTrim,
    });
  }

  // Projecting front portico canopy supported by sculpted twin coral-pink columns
  const portZ = D + 16;
  for (const px of [MID_X - 18, MID_X + 18]) {
    g.box(px - 3, FLOOR1, portZ - 3, px + 3, FLOOR1 + 5, portZ + 3, P.obsidianDark);
    g.box(px - 2, FLOOR1 + 6, portZ - 2, px + 2, FLOOR2 - 2, portZ + 2, P.coralPink);
    g.box(px - 3, FLOOR2 - 1, portZ - 3, px + 3, FLOOR2 + 2, portZ + 3, P.coralWhite);
    // Coral-rose spiral ribs on columns
    for (let y = FLOOR1 + 10; y <= FLOOR2 - 6; y += 7) {
      g.box(px - 3, y, portZ - 1, px + 3, y + 1, portZ + 1, P.coralRose);
      g.box(px - 1, y + 3, portZ - 3, px + 1, y + 4, portZ + 3, P.coralRose);
    }
  }

  // Arched portal ring on main front wall & portico lintel
  archRing(front, {
    center: MID_X,
    spring: FLOOR1 + 26,
    radius: 14,
    thickness: 4,
    depth: 6,
    stone: P.coralPink,
    joint: P.obsidianDark,
    key: P.pearlNacre,
  });

  // Portico beam & 2F sea-watch cantilevered balcony deck
  g.box(MID_X - 24, FLOOR2 - 2, D, MID_X + 24, FLOOR2 + 1, portZ + 4, P.driftTeak);
  g.box(MID_X - 22, FLOOR2 + 2, portZ + 2, MID_X + 22, FLOOR2 + 11, portZ + 4, P.koaPlank);
  g.clearBox(MID_X - 18, FLOOR2 + 4, portZ + 1, MID_X + 18, FLOOR2 + 9, portZ + 5);
  for (let bx = MID_X - 16; bx <= MID_X + 16; bx += 6) {
    g.box(bx, FLOOR2 + 2, portZ + 2, bx + 1, FLOOR2 + 11, portZ + 4, P.coralRose);
  }
  g.box(MID_X - 22, FLOOR2 + 10, portZ + 1, MID_X + 22, FLOOR2 + 11, portZ + 5, P.driftTeak);

  // Sculpted Starfish & Mother-of-Pearl Navigator Totem over portico lintel
  const emY = FLOOR2 + 7;
  g.box(MID_X - 8, emY - 5, portZ + 4, MID_X + 8, emY + 5, portZ + 6, P.obsidianDark);
  g.box(MID_X - 6, emY - 3, portZ + 5, MID_X + 6, emY + 3, portZ + 7, P.coralRose);
  g.box(MID_X - 2, emY - 6, portZ + 6, MID_X + 2, emY + 6, portZ + 8, P.pearlNacre);
  g.box(MID_X - 7, emY - 1, portZ + 6, MID_X + 7, emY + 1, portZ + 8, P.pearlNacre);
  g.box(MID_X - 1, emY - 1, portZ + 7, MID_X + 1, emY + 1, portZ + 8, P.starGlowHex, MAT_LAMP);

  // Portico hanging shell lanterns (emissive core)
  for (const lx of [MID_X - 14, MID_X + 14]) {
    g.box(lx, FLOOR2 - 7, portZ - 1, lx + 1, FLOOR2 - 2, portZ, P.bronzeMetal, MAT_METAL);
    g.box(lx - 1, FLOOR2 - 11, portZ - 2, lx + 2, FLOOR2 - 8, portZ + 1, P.beaconGlowHex, MAT_LAMP);
    g.box(lx - 1, FLOOR2 - 12, portZ - 2, lx + 2, FLOOR2 - 12, portZ + 1, P.coralPink);
  }

  // Front 1F & 2F recessed glazed windows with coral frames
  const winPositions = [
    [A + 28, FLOOR1 + 12, 12, 18],
    [B - 28, FLOOR1 + 12, 12, 18],
    [A + 28, FLOOR2 + 10, 12, 18],
    [MID_X, FLOOR2 + 12, 16, 20],
    [B - 28, FLOOR2 + 10, 12, 18],
  ];
  for (const [wx, wy, ww, wh] of winPositions) {
    const hw = Math.floor(ww / 2);
    g.clearBox(wx - hw, wy, D - 5, wx + hw, wy + wh, D + 1);
    g.box(wx - hw - 2, wy - 2, D - 1, wx + hw + 2, wy - 1, D + 3, P.coralPink);
    g.box(wx - hw - 2, wy + wh + 1, D - 1, wx + hw + 2, wy + wh + 3, D + 3, P.obsidianTrim);
    g.box(wx, wy, D - 2, wx, wy + wh, D - 1, P.driftTeak);
    g.box(wx - hw, wy + Math.floor(wh / 2), D - 2, wx + hw, wy + Math.floor(wh / 2), D - 1, P.driftTeak);
    glassPanes.push({
      position: [(wx - CENTER_X) * VS, (wy + wh * 0.5 - GRADE) * VS, (D - 1.5 - CENTER_Z) * VS],
      size: [ww * VS, wh * VS],
      rotation: [0, 0, 0],
      tint: 0x62d8dc,
    });
  }
}

function buildRearStarGazingApse(g, P, glassPanes) {
  const rear = wallFrame(g, 'rear', C);

  // Projecting semicircular-stepped star-gazing apse at rear (-Z)
  const apseZ = C - 12;
  g.box(MID_X - 24, FLOOR1, apseZ + 4, MID_X + 24, PLATE - 2, C, P.coralWhite);
  g.box(MID_X - 18, FLOOR1, apseZ, MID_X + 18, PLATE - 2, apseZ + 5, P.obsidianMid);
  g.clearBox(MID_X - 16, FLOOR1 + 1, apseZ + 4, MID_X + 16, FLOOR2 - 2, C + 5);
  g.clearBox(MID_X - 16, FLOOR2 + 1, apseZ + 4, MID_X + 16, PLATE - 5, C + 5);
  // Conical-stepped apse roof cap
  for (let s = 0; s < 10; s += 1) {
    const inset = s * 2;
    g.box(
      MID_X - 25 + inset,
      PLATE - 2 + s,
      apseZ - 1 + Math.floor(s * 0.9),
      MID_X + 25 - inset,
      PLATE - 1 + s,
      C + 2,
      s % 2 === 0 ? P.lagoonJade : P.seaTeal,
    );
  }

  // Rear stepped coral-pink buttress piers
  for (const cx of [A + 16, MID_X - 27, MID_X + 27, B - 16]) {
    steppedPier(rear, {
      center: cx,
      base: FLOOR1,
      spring: PLATE - 4,
      half: 3,
      stone: P.coralPink,
      trim: P.obsidianTrim,
    });
  }

  // Rear apse tall lancet star-gazing windows + flanking bays
  const rearWins = [
    [MID_X - 10, FLOOR1 + 14, C - 12, 8, 20],
    [MID_X + 10, FLOOR1 + 14, C - 12, 8, 20],
    [MID_X, FLOOR2 + 10, C - 12, 12, 20],
    [A + 26, FLOOR2 + 10, C, 10, 18],
    [B - 26, FLOOR2 + 10, C, 10, 18],
  ];
  for (const [wx, wy, wz, ww, wh] of rearWins) {
    const hw = Math.floor(ww / 2);
    g.clearBox(wx - hw, wy, wz - 1, wx + hw, wy + wh, wz + 5);
    g.box(wx - hw - 2, wy - 2, wz - 3, wx + hw + 2, wy - 1, wz + 1, P.coralPink);
    g.box(wx - hw - 2, wy + wh + 1, wz - 3, wx + hw + 2, wy + wh + 3, wz + 1, P.obsidianTrim);
    g.box(wx, wy, wz + 1, wx, wy + wh, wz + 2, P.driftTeak);
    glassPanes.push({
      position: [(wx - CENTER_X) * VS, (wy + wh * 0.5 - GRADE) * VS, (wz + 1.5 - CENTER_Z) * VS],
      size: [ww * VS, wh * VS],
      rotation: [0, Math.PI, 0],
      tint: 0x72e6e0,
    });
  }
}

function buildWestFacadeAndTidalBasin(g, P, glassPanes) {
  const left = wallFrame(g, 'left', A);

  // West stepped coral-pink buttresses for strong relief
  for (const cz of [C + 18, C + 45, D - 18]) {
    steppedPier(left, {
      center: cz,
      base: FLOOR1,
      spring: PLATE - 4,
      half: 3,
      stone: P.coralPink,
      trim: P.obsidianTrim,
    });
  }

  // West cantilevered driftwood side awning & shrine offering shelf
  g.box(A - 12, FLOOR2 - 3, C + 22, A, FLOOR2 - 1, D - 22, P.driftTeak);
  g.box(A - 14, FLOOR2, C + 20, A, FLOOR2 + 3, D - 20, P.lagoonJade);
  for (const pz of [C + 26, D - 26]) {
    g.box(A - 10, FLOOR1, pz - 1, A - 7, FLOOR2 - 4, pz + 1, P.coralPink);
    g.box(A - 11, FLOOR1, pz - 2, A - 6, FLOOR1 + 3, pz + 2, P.obsidianDark);
  }

  // West 1F & 2F glazed windows
  const westWins = [
    [C + 32, FLOOR1 + 12, 12, 16],
    [C + 60, FLOOR1 + 12, 12, 16],
    [C + 32, FLOOR2 + 10, 12, 18],
    [C + 60, FLOOR2 + 10, 12, 18],
  ];
  for (const [wz, wy, ww, wh] of westWins) {
    const hw = Math.floor(ww / 2);
    g.clearBox(A - 1, wy, wz - hw, A + 5, wy + wh, wz + hw);
    g.box(A - 3, wy - 2, wz - hw - 2, A + 1, wy - 1, wz + hw + 2, P.coralPink);
    g.box(A - 3, wy + wh + 1, wz - hw - 2, A + 1, wy + wh + 3, wz + hw + 2, P.obsidianTrim);
    g.box(A + 1, wy, wz, A + 2, wy + wh, wz, P.driftTeak);
    glassPanes.push({
      position: [(A + 1.5 - CENTER_X) * VS, (wy + wh * 0.5 - GRADE) * VS, (wz - CENTER_Z) * VS],
      size: [ww * VS, wh * VS],
      rotation: [0, -Math.PI / 2, 0],
      tint: 0x62d8dc,
    });
  }

  // SW Forecourt Dry Obsidian-Coral Tidal Purification Basin (ZERO baked water voxels)
  // Outer rim: x=20..40, y=16..27, z=124..144; dry cavity: x=23..37, y=21..27, z=127..141
  g.box(20, GRADE, 124, 40, 26, 144, P.obsidianDark);
  g.box(21, 25, 125, 39, 27, 143, P.coralPink);
  g.box(22, 20, 126, 38, 20, 142, P.coralWhite); // dry carved reef-stone basin floor
  g.clearBox(23, 21, 127, 37, 29, 141); // strictly empty dry cavity (0 water voxels)

  // Sculpted coral-shell spout pillar on west rim of the dry basin
  g.box(19, GRADE, 131, 22, 34, 137, P.obsidianMid);
  g.box(20, 31, 132, 24, 33, 136, P.coralRose);
  g.box(21, 34, 133, 22, 36, 135, P.pearlNacre);
}

function buildEastBeaconTurretAndHearth(g, P, glassPanes) {
  // East (+X) towering Night-Navigation Beacon Turret (x=144..182, z=44..96)
  // Solid lower shaft up to lantern floor (y=144) with hollow interior stairwell
  for (let y = FLOOR1; y <= TUR_FLOOR; y += 1) {
    const band = ((y - FLOOR1) % 10) < 4;
    const wall = band ? P.obsidianMid : P.coralWhite;
    g.box(TUR_X0, y, TUR_Z0, TUR_X1, y, TUR_Z0 + 4, wall);
    g.box(TUR_X0, y, TUR_Z1 - 4, TUR_X1, y, TUR_Z1, wall);
    g.box(TUR_X0, y, TUR_Z0, TUR_X0 + 4, y, TUR_Z1, wall);
    g.box(TUR_X1 - 4, y, TUR_Z0, TUR_X1, y, TUR_Z1, wall);
  }

  // Chamfered coral-pink vertical ribs along all 4 corners of the beacon turret
  const turCorners = [
    [TUR_X0 - 1, TUR_Z0 - 1],
    [TUR_X1 - 4, TUR_Z0 - 1],
    [TUR_X0 - 1, TUR_Z1 - 4],
    [TUR_X1 - 4, TUR_Z1 - 4],
  ];
  for (const [cx, cz] of turCorners) {
    g.box(cx, FLOOR1, cz, cx + 5, TUR_EAVE, cz + 5, P.obsidianDark);
    for (let y = FLOOR1 + 6; y <= TUR_EAVE - 4; y += 12) {
      g.box(cx - 1, y, cz - 1, cx + 6, y + 2, cz + 6, P.coralPink);
    }
  }

  // East face stepped buttress piers & lookout balcony at 2F level
  const right = wallFrame(g, 'right', TUR_X1);
  for (const cz of [TUR_Z0 + 10, TUR_Z1 - 10]) {
    steppedPier(right, {
      center: cz,
      base: FLOOR1,
      spring: TUR_FLOOR - 6,
      half: 3,
      stone: P.coralPink,
      trim: P.obsidianTrim,
    });
  }

  // East turret 1F & 2F arrow-slit/navigator windows
  for (const wy of [FLOOR1 + 16, FLOOR2 + 14, PLATE + 8]) {
    g.clearBox(TUR_X1 - 5, wy, TUR_CZ - 5, TUR_X1 + 1, wy + 14, TUR_CZ + 5);
    g.box(TUR_X1 - 1, wy - 2, TUR_CZ - 7, TUR_X1 + 3, wy - 1, TUR_CZ + 7, P.coralPink);
    g.box(TUR_X1 - 1, wy + 15, TUR_CZ - 7, TUR_X1 + 3, wy + 16, TUR_CZ + 7, P.obsidianTrim);
    glassPanes.push({
      position: [(TUR_X1 - 1.5 - CENTER_X) * VS, (wy + 7 - GRADE) * VS, (TUR_CZ - CENTER_Z) * VS],
      size: [10 * VS, 14 * VS],
      rotation: [0, Math.PI / 2, 0],
      tint: 0x72e6e0,
    });
  }

  // Corbeled stone walkway gallery around beacon lantern chamber (y=142..150)
  g.box(TUR_X0 - 4, TUR_FLOOR - 2, TUR_Z0 - 4, TUR_X1 + 4, TUR_FLOOR, TUR_Z1 + 4, P.obsidianDark);
  g.box(TUR_X0 - 5, TUR_FLOOR + 1, TUR_Z0 - 5, TUR_X1 + 5, TUR_FLOOR + 7, TUR_Z1 + 5, P.coralPink);
  g.clearBox(TUR_X0 - 2, TUR_FLOOR + 1, TUR_Z0 - 2, TUR_X1 + 2, TUR_FLOOR + 8, TUR_Z1 + 2);
  // Corner coral finials on gallery parapet
  for (const [fx, fz] of [
    [TUR_X0 - 5, TUR_Z0 - 5],
    [TUR_X1 + 3, TUR_Z0 - 5],
    [TUR_X0 - 5, TUR_Z1 + 3],
    [TUR_X1 + 3, TUR_Z1 + 3],
  ]) {
    g.box(fx, TUR_FLOOR + 8, fz, fx + 2, TUR_FLOOR + 11, fz + 2, P.pearlNacre);
  }

  // Lantern Chamber (y=145..174): 4 coral-pink corner columns + large panoramic glazed bays
  g.box(TUR_X0 + 3, TUR_FLOOR, TUR_Z0 + 3, TUR_X1 - 3, TUR_FLOOR, TUR_Z1 - 3, P.obsidianMid);
  const lanCorners = [
    [TUR_X0 + 3, TUR_Z0 + 3],
    [TUR_X1 - 7, TUR_Z0 + 3],
    [TUR_X0 + 3, TUR_Z1 - 7],
    [TUR_X1 - 7, TUR_Z1 - 7],
  ];
  for (const [lx, lz] of lanCorners) {
    g.box(lx, TUR_FLOOR + 1, lz, lx + 4, TUR_EAVE, lz + 4, P.coralPink);
  }
  // Panoramic glazed lantern panes on all 4 sides of the beacon chamber
  const lanH = 22;
  const lanY = TUR_FLOOR + 5 + lanH * 0.5;
  glassPanes.push(
    {
      position: [(TUR_CX - CENTER_X) * VS, (lanY - GRADE) * VS, (TUR_Z1 - 4.5 - CENTER_Z) * VS],
      size: [22 * VS, lanH * VS],
      rotation: [0, 0, 0],
      tint: 0xfff0b0,
    },
    {
      position: [(TUR_CX - CENTER_X) * VS, (lanY - GRADE) * VS, (TUR_Z0 + 4.5 - CENTER_Z) * VS],
      size: [22 * VS, lanH * VS],
      rotation: [0, Math.PI, 0],
      tint: 0xfff0b0,
    },
    {
      position: [(TUR_X1 - 4.5 - CENTER_X) * VS, (lanY - GRADE) * VS, (TUR_CZ - CENTER_Z) * VS],
      size: [30 * VS, lanH * VS],
      rotation: [0, Math.PI / 2, 0],
      tint: 0xfff0b0,
    },
    {
      position: [(TUR_X0 + 4.5 - CENTER_X) * VS, (lanY - GRADE) * VS, (TUR_CZ - CENTER_Z) * VS],
      size: [30 * VS, lanH * VS],
      rotation: [0, -Math.PI / 2, 0],
      tint: 0xfff0b0,
    },
  );

  // Top-floor Eternal Navigator Incense Brazier Hearth at (TUR_CX=163, TUR_CZ=70)
  // Pedestal base & obsidian fire bowl
  g.box(TUR_CX - 6, TUR_FLOOR + 1, TUR_CZ - 6, TUR_CX + 6, TUR_FLOOR + 4, TUR_CZ + 6, P.obsidianDark);
  g.box(TUR_CX - 5, TUR_FLOOR + 5, TUR_CZ - 5, TUR_CX + 5, TUR_FLOOR + 9, TUR_CZ + 5, P.bronzeMetal, MAT_METAL);
  g.clearBox(TUR_CX - 3, TUR_FLOOR + 6, TUR_CZ - 3, TUR_CX + 3, TUR_FLOOR + 10, TUR_CZ + 3);
  // Glowing sacred beacon embers inside the brazier bowl
  g.box(TUR_CX - 3, TUR_FLOOR + 6, TUR_CZ - 3, TUR_CX + 3, TUR_FLOOR + 8, TUR_CZ + 3, P.emberHex, MAT_LAMP);
  g.box(TUR_CX - 2, TUR_FLOOR + 9, TUR_CZ - 2, TUR_CX + 2, TUR_FLOOR + 10, TUR_CZ + 2, P.beaconGlowHex, MAT_LAMP);

  // Stepped pyramidal lagoon-jade beacon roof (y=174..194) with central open chimney flue crown
  for (let s = 0; s < 18; s += 1) {
    const ry = TUR_EAVE + s;
    const rx0 = TUR_X0 - 2 + Math.min(s, 14);
    const rx1 = TUR_X1 + 2 - Math.min(s, 14);
    const rz0 = TUR_Z0 - 2 + Math.min(Math.floor(s * 1.35), 21);
    const rz1 = TUR_Z1 + 2 - Math.min(Math.floor(s * 1.35), 21);
    g.box(rx0, ry, rz0, rx1, ry, rz1, s % 3 === 0 ? P.coralPink : P.lagoonJade);
  }
  // Open sculpted obsidian & bronze chimney crown (y=192..198)
  g.box(TUR_CX - 5, 192, TUR_CZ - 5, TUR_CX + 5, 198, TUR_CZ + 5, P.obsidianDark);
  g.box(TUR_CX - 6, 197, TUR_CZ - 6, TUR_CX + 6, 198, TUR_CZ + 6, P.coralPink);

  // TRUE UNINTERRUPTED HOLLOW VERTICAL THROUGH-FLUE from above brazier embers straight out the top crown
  g.clearBox(TUR_CX - 2, TUR_FLOOR + 11, TUR_CZ - 2, TUR_CX + 2, 200, TUR_CZ + 2);

  // Navigator weathervane mast mounted on the east rim of the chimney crown (never blocking the flue!)
  g.box(TUR_CX + 5, 198, TUR_CZ, TUR_CX + 5, 207, TUR_CZ, P.bronzeMetal, MAT_METAL);
  g.box(TUR_CX + 2, 204, TUR_CZ, TUR_CX + 8, 205, TUR_CZ, P.goldTrim, MAT_METAL);
}

function buildSanctuaryRoofAndInteriorAltar(g, P, glassPanes) {
  // Main sanctuary steep gable roof (ship-rib driftwood beams & coconut-palm thatch / teal ridge)
  const overX = 6;
  const overZ = 6;
  const rx0 = A - overX;
  const rx1 = B + overX;
  const halfSpan = Math.floor((D - C) / 2) + overZ; // 51
  const midZ = Math.floor((C + D) / 2); // 77

  for (let s = 0; s <= RISE; s += 1) {
    const ry = PLATE + s;
    const span = Math.max(0, Math.round(halfSpan * (1 - s / RISE)));
    const z0 = midZ - span;
    const z1 = midZ + span;
    const isRib = s % 6 === 0;
    const mat = isRib ? P.driftTeak : s % 2 === 0 ? P.thatchRoof : P.thatchShade;
    // South & North roof slopes
    g.box(rx0, ry, z0, rx1, ry, Math.min(z0 + 4, midZ), mat);
    g.box(rx0, ry, Math.max(z1 - 4, midZ), rx1, ry, z1, mat);
    // Gable end fill walls (West A and East B)
    if (span > 2) {
      g.box(A, ry, z0 + 3, A + 3, ry, z1 - 3, P.coralCream);
      g.box(B - 3, ry, z0 + 3, B, ry, z1 - 3, P.coralCream);
    }
  }

  // Sculpted coral-pink & lagoon-jade ridge crest + curved ship-prow finials at gable ends
  g.box(rx0 - 2, RIDGE_Y, midZ - 2, rx1 + 2, RIDGE_Y + 3, midZ + 2, P.coralPink);
  g.box(rx0 - 2, RIDGE_Y + 4, midZ - 1, rx1 + 2, RIDGE_Y + 5, midZ + 1, P.lagoonJade);
  for (const gx of [rx0 - 3, rx1 + 1]) {
    g.box(gx, RIDGE_Y + 2, midZ - 2, gx + 2, RIDGE_Y + 11, midZ + 2, P.coralRose);
    g.box(gx, RIDGE_Y + 12, midZ - 1, gx + 2, RIDGE_Y + 14, midZ + 1, P.pearlNacre);
  }

  // Front (+Z) roof dormer for sky-chart light & strong front upper relief
  const dormZ = D - 6;
  g.box(MID_X - 12, PLATE + 4, dormZ - 6, MID_X + 12, PLATE + 22, dormZ + 8, P.coralCream);
  g.clearBox(MID_X - 8, PLATE + 6, dormZ - 4, MID_X + 8, PLATE + 18, dormZ + 9);
  for (let s = 0; s <= 10; s += 1) {
    g.box(MID_X - 14 + s, PLATE + 21 + s, dormZ - 8, MID_X + 14 - s, PLATE + 22 + s, dormZ + 10, P.lagoonJade);
  }
  glassPanes.push({
    position: [(MID_X - CENTER_X) * VS, (PLATE + 12 - GRADE) * VS, (dormZ + 7 - CENTER_Z) * VS],
    size: [14 * VS, 11 * VS],
    rotation: [0, 0, 0],
    tint: 0x72e6e0,
  });

  // Interior 1F Starfish & Shell Astrolabe Altar (centered at MID_X=90, midZ=77)
  // Eight-point inlaid compass rose on 1F floor
  g.box(MID_X - 18, FLOOR1, midZ - 2, MID_X + 18, FLOOR1, midZ + 2, P.pearlNacre);
  g.box(MID_X - 2, FLOOR1, midZ - 18, MID_X + 2, FLOOR1, midZ + 18, P.pearlNacre);
  g.box(MID_X - 12, FLOOR1, midZ - 12, MID_X + 12, FLOOR1, midZ + 12, P.lagoonJade);
  g.box(MID_X - 9, FLOOR1, midZ - 9, MID_X + 9, FLOOR1, midZ + 9, P.obsidianMid);

  // Raised coral-pink & obsidian astrolabe altar pedestal
  g.box(MID_X - 8, FLOOR1 + 1, midZ - 8, MID_X + 8, FLOOR1 + 4, midZ + 8, P.obsidianDark);
  g.box(MID_X - 6, FLOOR1 + 5, midZ - 6, MID_X + 6, FLOOR1 + 12, midZ + 6, P.coralPink);
  g.box(MID_X - 7, FLOOR1 + 13, midZ - 7, MID_X + 7, FLOOR1 + 14, midZ + 7, P.pearlNacre);
  // Bronze & luminous star-cyan astrolabe rings atop the altar
  g.box(MID_X - 4, FLOOR1 + 15, midZ - 1, MID_X + 4, FLOOR1 + 21, midZ + 1, P.bronzeMetal, MAT_METAL);
  g.box(MID_X - 1, FLOOR1 + 15, midZ - 4, MID_X + 1, FLOOR1 + 21, midZ + 4, P.bronzeMetal, MAT_METAL);
  g.clearBox(MID_X - 2, FLOOR1 + 16, midZ - 2, MID_X + 2, FLOOR1 + 20, midZ + 2);
  g.box(MID_X - 1, FLOOR1 + 17, midZ - 1, MID_X + 1, FLOOR1 + 19, midZ + 1, P.starGlowHex, MAT_LAMP);

  // 2F star-chart drafting desk & shell relics
  g.box(MID_X - 14, FLOOR2 + 1, C + 14, MID_X + 14, FLOOR2 + 9, C + 24, P.driftTeak);
  g.box(MID_X - 11, FLOOR2 + 10, C + 16, MID_X + 11, FLOOR2 + 10, C + 22, P.pearlNacre);
  g.box(MID_X - 2, FLOOR2 + 11, C + 18, MID_X + 2, FLOOR2 + 13, C + 20, P.starGlowHex, MAT_LAMP);
}

function buildClothParts() {
  // 4 pelagic navigation prayer pennants (all strictly pin: 'top')
  return [
    {
      position: [(MID_X - 18 - CENTER_X) * VS, (FLOOR2 - 4 - GRADE) * VS, (D + 19 - CENTER_Z) * VS],
      size: [0.5, 1.375],
      rotation: [0, 0, 0],
      tint: 0x1e6f72,
      pin: 'top',
      amplitude: 0.06,
      phase: 0.0,
    },
    {
      position: [(MID_X + 18 - CENTER_X) * VS, (FLOOR2 - 4 - GRADE) * VS, (D + 19 - CENTER_Z) * VS],
      size: [0.5, 1.375],
      rotation: [0, 0, 0],
      tint: 0xc9544e,
      pin: 'top',
      amplitude: 0.06,
      phase: 1.4,
    },
    {
      position: [(A - 12 - CENTER_X) * VS, (FLOOR2 - 4 - GRADE) * VS, (C + 34 - CENTER_Z) * VS],
      size: [0.4375, 1.125],
      rotation: [0, -Math.PI / 2, 0],
      tint: 0x1e6f72,
      pin: 'top',
      amplitude: 0.055,
      phase: 2.3,
    },
    {
      position: [(TUR_X1 + 5 - CENTER_X) * VS, (TUR_FLOOR - 2 - GRADE) * VS, (TUR_CZ - CENTER_Z) * VS],
      size: [0.5625, 1.625],
      rotation: [0, Math.PI / 2, 0],
      tint: 0xc9544e,
      pin: 'top',
      amplitude: 0.07,
      phase: 0.7,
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
  g.materialKeys = ['ashlar'];
  g._matIndexByKey = new Map([['ashlar', 1]]);
  const fnMat = new Map([
    [P.obsidianDark, 'ashlar'],
    [P.obsidianMid, 'ashlar'],
    [P.obsidianTrim, 'ashlar'],
    [P.coralWhite, 'ashlar'],
    [P.coralCream, 'plaster'],
    [P.coralPink, 'ashlar'],
    [P.coralRose, 'ashlar'],
    [P.coralDeep, 'ashlar'],
    [P.lagoonJade, 'tile'],
    [P.seaTeal, 'tile'],
    [P.pearlNacre, 'glaze'],
    [P.driftTeak, 'timber'],
    [P.koaPlank, 'timber'],
    [P.koaDark, 'timber'],
    [P.thatchRoof, 'thatch'],
    [P.thatchShade, 'thatch'],
    [P.bronzeMetal, 'brass'],
    [P.goldTrim, 'brass'],
    [P.bannerTeal, 'silk'],
    [P.bannerCoral, 'silk'],
  ]);
  const hexMat = new Map([
    [P.emberHex, 'emissive_rune'],
    [P.beaconGlowHex, 'emissive_rune'],
    [P.starGlowHex, 'emissive_rune'],
  ]);
  const resolveMat = (col, m) => {
    if (typeof m === 'string' && m.length > 0) return m === 'emissive_lamp' ? 'emissive_rune' : m;
    if (typeof col === 'function' && fnMat.has(col)) return fnMat.get(col);
    if (typeof col === 'number' && hexMat.has(col)) return hexMat.get(col);
    return 'ashlar';
  };
  const origBox = g.box.bind(g);
  const origSet = g.set.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, col, m = 1) => origBox(x0, y0, z0, x1, y1, z1, col, resolveMat(col, m));
  g.set = (x, y, z, col, m = 1) => origSet(x, y, z, col, resolveMat(col, m));
  const glassPanes = [];

  buildPlinthAndDeck(g, P);
  buildMainSanctuaryShell(g, P);
  buildFrontPorticoAndBalcony(g, P, glassPanes);
  buildRearStarGazingApse(g, P, glassPanes);
  buildWestFacadeAndTidalBasin(g, P, glassPanes);
  buildEastBeaconTurretAndHearth(g, P, glassPanes);
  buildSanctuaryRoofAndInteriorAltar(g, P, glassPanes);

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
  handle.furnishingMeta = furnishingMeta;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.fluidContainers = fluidContainers;
  handle.roomKit = roomKit;

  return handle;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_shrine_astrolabe_altar',
    role: 'consult_astrolabe',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.375, z: 1.25 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.375, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.375, z: 2.0 }) }),
  }),
  Object.freeze({
    id: 'sock_shrine_tidal_basin',
    role: 'draw_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -4.5, y: 0.3125, z: 3.9 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -4.5, y: 0.3125, z: 3.0625 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -4.5, y: 0.3125, z: 4.3 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([10.0, 8.0]),
  heightM: 12.0,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'shrine_altar_station',
      kind: 'station',
      domain: 'gathering',
      socket: 'sock_shrine_astrolabe_altar',
      at: Object.freeze([0, 0.375, 0]),
    }),
    Object.freeze({
      id: 'shrine_tidal_water',
      kind: 'water',
      socket: 'sock_shrine_tidal_basin',
      at: Object.freeze([-4.5, 0.3125, 3.0625]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: TIDAL_PURIFICATION_BASIN.id,
    kind: TIDAL_PURIFICATION_BASIN.kind,
    closedShell: true,
    initialMass: 0,
    floorY: TIDAL_PURIFICATION_BASIN.floorY,
    rimY: TIDAL_PURIFICATION_BASIN.rimY,
    maxLevelY: TIDAL_PURIFICATION_BASIN.waterLevelY,
    bounds: TIDAL_PURIFICATION_BASIN.boundsMeters,
    inlet: TIDAL_PURIFICATION_BASIN.inletMeters,
    outlet: TIDAL_PURIFICATION_BASIN.outletMeters,
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10,12,8],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0.375,2.75],"yaw":0,"sizeM":[1.75,2.5,0.5],"options":["coral_portal"]},{"id":"stair_1_2","kind":"stair","at":[0,0.375,0],"yaw":0,"sizeM":[2,5,4.5],"options":["shrine_stair_1_2"]},{"id":"stair_2_3","kind":"stair","at":[0,5,0],"yaw":0,"sizeM":[2,5,4],"options":["shrine_stair_2_3"]},{"id":"finish_trim","kind":"wall","at":[0,0.375,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"astrolabe_altar_sanctuary_1f","floorId":0,"kind":"sanctuary","x":0,"z":0,"hx":3.5,"hz":2.75,"floorY":0.375,"ceiling":4.5},{"roomId":"star_chart_gallery_2f","floorId":1,"kind":"gallery","x":0,"z":0,"hx":3,"hz":2.5,"floorY":5,"ceiling":3.5},{"roomId":"beacon_lantern_chamber_3f","floorId":2,"kind":"chamber","x":0,"z":0,"hx":2.25,"hz":2,"floorY":8.625,"ceiling":2.5}],"connectors":[{"id":"stair_1_2","kind":"stair","from":"astrolabe_altar_sanctuary_1f","to":"star_chart_gallery_2f"},{"id":"stair_2_3","kind":"stair","from":"star_chart_gallery_2f","to":"beacon_lantern_chamber_3f"}],"targets":[{"id":"sanctuary_target","kind":"room","at":[0,0.375,0]},{"id":"gallery_target","kind":"room","at":[0,5,0]},{"id":"beacon_target","kind":"room","at":[0,8.625,0]}],"parts":[{"id":"entry_door","roomId":"astrolabe_altar_sanctuary_1f"},{"id":"finish_trim","roomId":"astrolabe_altar_sanctuary_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"astrolabe_altar_sanctuary_1f","floorId":0,"kind":"sanctuary","x":0,"z":0,"hx":3.375,"hz":2.75,"floorY":0.375,"ceiling":4.5},{"roomId":"star_chart_gallery_2f","floorId":1,"kind":"gallery","x":0,"z":0,"hx":3,"hz":2.5,"floorY":5,"ceiling":3.5},{"roomId":"beacon_lantern_chamber_3f","floorId":2,"kind":"chamber","x":0,"z":0,"hx":2.25,"hz":2,"floorY":8.625,"ceiling":2.5}],"connectors":[{"id":"stair_1_2","kind":"stair","from":"astrolabe_altar_sanctuary_1f","to":"star_chart_gallery_2f"},{"id":"stair_2_3","kind":"stair","from":"star_chart_gallery_2f","to":"beacon_lantern_chamber_3f"}],"targets":[{"id":"sanctuary_target","kind":"room","at":[0.25,0.375,0]},{"id":"gallery_target","kind":"room","at":[0,5,0]},{"id":"beacon_target","kind":"room","at":[0,8.625,0]}],"parts":[{"id":"entry_door","roomId":"astrolabe_altar_sanctuary_1f"},{"id":"finish_trim","roomId":"astrolabe_altar_sanctuary_1f"}]},{"id":"coral_portal","kind":"door","frame":"obsidian_arch","sizeM":[1.75,2.5,0.5]},{"id":"shrine_stair_1_2","kind":"stair","widthM":1,"points":[[0,0,1.5],[0,4.625,-1.5]]},{"id":"shrine_stair_2_3","kind":"stair","widthM":0.9,"points":[[0,0,-1],[0,3.625,1]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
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
