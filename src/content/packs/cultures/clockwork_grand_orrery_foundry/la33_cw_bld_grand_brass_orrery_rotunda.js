/**
 * @file src/content/packs/cultures/clockwork_grand_orrery_foundry/la33_cw_bld_grand_brass_orrery_rotunda.js
 * LA33 Seat 2 Standalone Architectural Module:
 * `c4_cw_bld_grand_brass_orrery_rotunda` - 大黄铜太阳仪穹顶圆厅 (Clockwork Grand Brass Orrery Rotunda).
 *
 * Clockwork Grand Orrery Foundry flagship observatory rotunda featuring:
 *  1. Deep octagonal granite foundation (`GRADE = 16`, `minY = -1.0m`), zero-error LOD0/LOD1
 *     direct buffer Y-shift (`groundOffsetY = 0`), warm red-brick & riveted dark-iron lower
 *     octagonal drum, dressed ashlar upper gallery, and stepped piers on all 4 cardinal faces.
 *  2. Stepped octagonal verdigris-copper & brass-ribbed astronomical grand dome crowned by a
 *     glazed lantern cupola and meridian finial (`glassPanes`), flooding the central hall with light.
 *  3. Giant suspended brass gear & planetary-orbit orrery spanning the double-height central well,
 *     encircled by a 2F walnut-and-brass annular observation gallery reached via an interior stair.
 *  4. North (-Z) steam-drive boiler annex with glowing furnace firebox and an uninterrupted hollow
 *     vertical through-flue rising straight out the iron-banded brick chimney crown (registered in
 *     `facilities.hearths`).
 *  5. West (-X) dry-masonry granite & brass hydraulic-lubricant cooling trough (ZERO baked static
 *     water voxels; empty cavity registered in `spec.waterBasin` and `interiorMeta.waterBasins`).
 *  6. 4 foundry guild banners (`clothParts`, all `pin: 'top'`) and 4 planetary ring / dome gear /
 *     chronometer hand descriptors stored in `kineticMetadata` (`kineticParts = []`).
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

export const entryId = 'c4_cw_bld_grand_brass_orrery_rotunda';

const VS = 1 / 16;
const DIM_X = 200;
const DIM_Y = 206;
const DIM_Z = 200;
const GRADE = 16;
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_rune';

// Octagonal rotunda shell bounds (voxels)
const A = 40;
const B = 160;
const C = 40;
const D = 160;
const MID_X = 100;
const MID_Z = 100;
const CHAMFER = 22;
const FLOOR1 = 21;
const FLOOR2 = 66;
const PLATE = 106;

// Symmetric plinth footprint X: 24..176 (center 100), Z: 24..176 (center 100)
const CENTER_X = 100;
const CENTER_Z = 100;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

// West (-X) dry-masonry hydraulic lubricant cooling trough (ZERO baked static water voxels)
// Cavity voxel bounds: x = 27..37, y = 21..27, z = 87..113
const HYDRAULIC_COOLING_BASIN = Object.freeze({
  id: 'rotunda_hydraulic_cooling_trough',
  kind: 'dry_masonry_hydraulic_cooling_trough',
  floorY: 0.3125,
  rimY: 0.6875,
  waterLevelY: 0.5625,
  centerMeters: Object.freeze([-4.25, 0.5, 0.0]),
  sizeMeters: Object.freeze([0.625, 0.375, 1.625]),
  boundsMeters: Object.freeze({
    minX: -4.5625,
    maxX: -3.9375,
    minY: 0.3125,
    maxY: 0.6875,
    minZ: -0.8125,
    maxZ: 0.8125,
  }),
  inletMeters: Object.freeze({ x: -3.9375, y: 1.0, z: -0.5, width: 0.1875, direction: '-X' }),
  outletMeters: Object.freeze({ x: -4.25, y: 0.3125, z: 0.5, width: 0.1875, direction: '-Y' }),
  bakedWaterVoxels: 0,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'north_steam_drive_boiler_furnace',
      roomId: 'orrery_rotunda_main_hall_1f',
      positionMeters: Object.freeze([0.0, 0.875, -4.3125]),
      flueExitMeters: Object.freeze([0.0, 10.25, -4.3125]),
      throughFlue: true,
    }),
  ]),
});

const KINETIC_METADATA = Object.freeze([
  Object.freeze({ id: 'orrery_inner_planet_ring', kind: 'rotating_planetary_orbit', pivotMeters: [0.0, 4.125, 0.0], axis: 'y', amplitudeDeg: 360.0 }),
  Object.freeze({ id: 'orrery_outer_planet_ring', kind: 'rotating_planetary_orbit', pivotMeters: [0.0, 5.125, 0.0], axis: 'y', amplitudeDeg: 360.0 }),
  Object.freeze({ id: 'dome_crown_gear_drive', kind: 'rotating_crown_gear', pivotMeters: [0.0, 8.75, 0.0], axis: 'y', amplitudeDeg: 360.0 }),
  Object.freeze({ id: 'portico_chronometer_hand', kind: 'rotating_clock_hand', pivotMeters: [0.0, 3.6875, 4.75], axis: 'z', amplitudeDeg: 360.0 }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '大黄铜太阳仪穹顶圆厅',
  nameEn: 'Clockwork Grand Brass Orrery Rotunda',
  lore: '发条大太阳仪铸造厂核心天文圆厅，八角花岗岩基座承托红砖深铁铆接鼓座与氧化铜绿黄铜肋条天文大穹顶，厅心悬吊巨型黄铜齿轮行星太阳仪，二层设环形观测廊台，北侧配直通烟囱的驱动蒸汽锅炉，西侧筑干砌液压冷却水槽。',
  category: 'building',
  domain: 'cultures',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'clockwork_grand_orrery_foundry',
  buildingRole: 'grand_brass_orrery_rotunda',
  massingTopology: 'octagonal_dome_rotunda',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  primaryWidthM: 9.5625,
  primaryDepthM: 9.5625,
  primaryWallHeightM: 5.625,
  doorClearWidthM: 1.875,
  doorClearHeightM: 2.5,
  waterBasin: HYDRAULIC_COOLING_BASIN,
  facilities: FACILITIES,
  tags: Object.freeze([
    'culture_clockwork_grand_orrery_foundry',
    'building',
    'octagonal_dome_rotunda',
    'grand_orrery',
    'brass_dome',
    'steam_boiler',
    'la33',
  ]),
});

export const interiorMeta = Object.freeze({
  entryId,
  rooms: Object.freeze([
    Object.freeze({
      id: 'orrery_rotunda_main_hall_1f',
      name: '一层大太阳仪圆厅主殿',
      floor: 1,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: -3.375, y: 0.3125, z: -3.375 }),
        max: Object.freeze({ x: 3.375, y: 3.0625, z: 3.375 }),
      }),
    }),
    Object.freeze({
      id: 'annular_observation_gallery_2f',
      name: '二层环形天文观测廊台',
      floor: 2,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: -3.375, y: 3.125, z: -3.375 }),
        max: Object.freeze({ x: 3.375, y: 5.625, z: 3.375 }),
      }),
    }),
  ]),
  portals: Object.freeze([
    Object.freeze({
      id: 'south_brass_gear_arch_entry',
      fromRoom: 'exterior',
      toRoom: 'orrery_rotunda_main_hall_1f',
      centerMeters: Object.freeze([0.0, 1.5625, 3.75]),
      widthM: 1.875,
      heightM: 2.5,
    }),
  ]),
  waterBasins: Object.freeze([HYDRAULIC_COOLING_BASIN]),
  facilities: FACILITIES,
});

function createPalette() {
  return {
    graniteDark: paint('ashlar', 0x3f424a),
    graniteTrim: paint('ashlar', 0x62606b),
    redBrick: paint('plaster', 0x8f4938),
    ashlarCream: paint('plaster', 0xd6cbc0),
    walnutFloor: paint('timber', 0x5c3e26),
    walnutDark: paint('timber', 0x3e2918),
    verdigris: paint('plaster', 0x457c70),
    verdigrisDark: paint('plaster', 0x336058),
    darkIron: paint('metal', 0x32353d),
    agedBrass: paint('metal', 0xc99a42),
    brightBrass: paint('metal', 0xe6be5c),
    copperPipe: paint('metal', 0xb66336),
    sunGlowHex: 0xffe07a,
    furnaceHex: 0xff8e2b,
    cyanLampHex: 0x74dff0,
  };
}

function buildPlinthAndOctagonalShell(g, P) {
  // Deep solid plinth (minY = -1.0m) using clean axis-aligned boxes + octagonal drum
  g.box(24, 0, 74, 176, GRADE - 1, 126, P.graniteDark);
  g.box(74, 0, 24, 126, GRADE - 1, 176, P.graniteDark);
  g.box(A - 3, 0, C - 3, B + 3, FLOOR1 - 1, D + 3, P.graniteDark);
  g.box(A - 3, GRADE, C - 3, B + 3, FLOOR1 - 1, D + 3, P.graniteTrim);
  // Chamfer plinth corners cleanly in 4 large steps
  for (let i = 0; i < 4; i += 1) {
    const cut = 18 - i * 4;
    g.clearBox(A - 4, 0, C - 4, A - 4 + cut, FLOOR1, C - 4 + 4 * (i + 1));
    g.clearBox(B + 4 - cut, 0, C - 4, B + 4, FLOOR1, C - 4 + 4 * (i + 1));
    g.clearBox(A - 4, 0, D + 4 - 4 * (i + 1), A - 4 + cut, FLOOR1, D + 4);
    g.clearBox(B + 4 - cut, 0, D + 4 - 4 * (i + 1), B + 4, FLOOR1, D + 4);
  }
  g.box(A + 4, FLOOR1, C + 4, B - 4, FLOOR1, D - 4, P.walnutFloor);

  // Main octagonal drum walls: 1F warm red brick (FLOOR1..FLOOR2), 2F dressed cream ashlar (FLOOR2+1..PLATE)
  // Step chamfered edges by 2-voxel blocks to dramatically reduce greedy-mesh fragmentation
  for (let z = C; z <= D; z += 1) {
    const dz = Math.min(z - C, D - z);
    const dzQ = Math.floor(dz / 2) * 2;
    for (let x = A; x <= B; x += 1) {
      const dx = Math.min(x - A, B - x);
      const dxQ = Math.floor(dx / 2) * 2;
      const sum = dxQ + dzQ;
      if (sum < CHAMFER) continue;
      const isOuter = dx < 5 || dz < 5 || sum <= CHAMFER + 4;
      if (!isOuter) continue;

      const isQuoin =
        (dx < 4 && Math.abs(dzQ - CHAMFER) <= 2) ||
        (dz < 4 && Math.abs(dxQ - CHAMFER) <= 2);

      const fn1 = isQuoin ? P.darkIron : P.redBrick;
      const fn2 = isQuoin ? P.darkIron : P.ashlarCream;
      const mat = isQuoin ? MAT_METAL : 1;
      for (let y = FLOOR1; y <= FLOOR2; y += 1) {
        g.set(x, y, z, fn1(x, y, z), mat);
      }
      for (let y = FLOOR2 + 1; y <= PLATE; y += 1) {
        g.set(x, y, z, fn2(x, y, z), mat);
      }
    }
  }

  // Horizontal riveted iron & brass cornice belts on the 4 cardinal faces
  for (const yBand of [FLOOR2 - 1, PLATE - 2]) {
    g.box(A + CHAMFER - 2, yBand, C - 2, B - CHAMFER + 2, yBand + 1, C + 1, P.darkIron, MAT_METAL);
    g.box(A + CHAMFER - 2, yBand, D - 1, B - CHAMFER + 2, yBand + 1, D + 2, P.darkIron, MAT_METAL);
    g.box(A - 2, yBand, C + CHAMFER - 2, A + 1, yBand + 1, D - CHAMFER + 2, P.darkIron, MAT_METAL);
    g.box(B - 1, yBand, C + CHAMFER - 2, B + 2, yBand + 1, D - CHAMFER + 2, P.darkIron, MAT_METAL);
  }

  // 2F Annular Observation Gallery slab with large square-chamfered central well (x/z: MID +/- 30)
  g.box(A + 5, FLOOR2 - 1, C + 5, B - 5, FLOOR2, D - 5, P.walnutFloor);
  // Clear chamfered corners outside the octagon
  for (let z = C; z <= D; z += 1) {
    const dzQ = Math.floor(Math.min(z - C, D - z) / 2) * 2;
    for (let x = A; x <= B; x += 1) {
      const dxQ = Math.floor(Math.min(x - A, B - x) / 2) * 2;
      if (dxQ + dzQ < CHAMFER) {
        g.clear(x, FLOOR2 - 1, z);
        g.clear(x, FLOOR2, z);
      }
    }
  }
  // Open central gallery well overlooking the suspended orrery
  g.clearBox(MID_X - 30, FLOOR2 - 1, MID_Z - 30, MID_X + 30, FLOOR2 + 1, MID_Z + 30);
  // Brass handrail around central well
  g.box(MID_X - 31, FLOOR2 + 9, MID_Z - 31, MID_X + 31, FLOOR2 + 10, MID_Z - 30, P.brightBrass, MAT_METAL);
  g.box(MID_X - 31, FLOOR2 + 9, MID_Z + 30, MID_X + 31, FLOOR2 + 10, MID_Z + 31, P.brightBrass, MAT_METAL);
  g.box(MID_X - 31, FLOOR2 + 9, MID_Z - 31, MID_X - 30, FLOOR2 + 10, MID_Z + 31, P.brightBrass, MAT_METAL);
  g.box(MID_X + 30, FLOOR2 + 9, MID_Z - 31, MID_X + 31, FLOOR2 + 10, MID_Z + 31, P.brightBrass, MAT_METAL);
  for (let p = -30; p <= 30; p += 15) {
    g.box(MID_X + p, FLOOR2 + 1, MID_Z - 31, MID_X + p + 1, FLOOR2 + 9, MID_Z - 30, P.darkIron, MAT_METAL);
    g.box(MID_X + p, FLOOR2 + 1, MID_Z + 30, MID_X + p + 1, FLOOR2 + 9, MID_Z + 31, P.darkIron, MAT_METAL);
    g.box(MID_X - 31, FLOOR2 + 1, MID_Z + p, MID_X - 30, FLOOR2 + 9, MID_Z + p + 1, P.darkIron, MAT_METAL);
    g.box(MID_X + 30, FLOOR2 + 1, MID_Z + p, MID_X + 31, FLOOR2 + 9, MID_Z + p + 1, P.darkIron, MAT_METAL);
  }

  // Interior walnut staircase in SE gallery wing
  g.clearBox(MID_X + 32, FLOOR2 - 1, MID_Z + 4, MID_X + 48, FLOOR2 + 2, MID_Z + 32);
  for (let i = 0; i < 15; i += 1) {
    const sy = FLOOR1 + 1 + i * 3;
    const sz = MID_Z + 30 - i * 2;
    g.box(MID_X + 34, sy, sz, MID_X + 46, sy + 2, sz + 3, P.walnutDark);
  }

  // Main South (+Z) entry portal cutout
  g.clearBox(MID_X - 15, FLOOR1 + 1, D - 6, MID_X + 15, FLOOR1 + 40, D + 4);
}

function buildFrontPortico(g, P, glassPanes) {
  const front = wallFrame(g, 'front', D);

  for (const cx of [A + 28, MID_X - 20, MID_X + 20, B - 28]) {
    steppedPier(front, {
      center: cx,
      base: FLOOR1,
      spring: PLATE - 4,
      half: 3,
      stone: P.graniteTrim,
      trim: P.darkIron,
    });
  }

  // Ceremonial South steps & projecting iron-and-brass portico
  g.box(MID_X - 24, GRADE, D + 10, MID_X + 24, GRADE + 1, D + 16, P.graniteTrim);
  g.box(MID_X - 21, GRADE + 2, D + 5, MID_X + 21, GRADE + 3, D + 11, P.graniteTrim);
  g.box(MID_X - 20, FLOOR1 - 1, D, MID_X + 20, FLOOR1, D + 12, P.graniteDark);

  const portZ = D + 12;
  for (const px of [MID_X - 18, MID_X + 18]) {
    g.box(px - 3, FLOOR1, portZ - 3, px + 3, FLOOR1 + 5, portZ + 3, P.graniteDark);
    g.box(px - 2, FLOOR1 + 6, portZ - 2, px + 2, FLOOR2 - 2, portZ + 2, P.agedBrass, MAT_METAL);
    g.box(px - 3, FLOOR2 - 1, portZ - 3, px + 3, FLOOR2 + 2, portZ + 3, P.darkIron, MAT_METAL);
  }

  archRing(front, {
    center: MID_X,
    spring: FLOOR1 + 26,
    radius: 15,
    thickness: 4,
    depth: 6,
    stone: P.agedBrass,
    joint: P.darkIron,
    key: P.brightBrass,
  });

  // Portico balcony & grand brass chronometer gear dial emblem above entrance
  g.box(MID_X - 24, FLOOR2 - 2, D, MID_X + 24, FLOOR2 + 1, portZ + 4, P.darkIron, MAT_METAL);
  g.box(MID_X - 22, FLOOR2 + 2, portZ + 2, MID_X + 22, FLOOR2 + 10, portZ + 4, P.agedBrass, MAT_METAL);
  g.clearBox(MID_X - 18, FLOOR2 + 4, portZ + 1, MID_X + 18, FLOOR2 + 8, portZ + 5);

  const dialY = FLOOR2 + 9;
  g.box(MID_X - 8, dialY - 6, portZ + 3, MID_X + 8, dialY + 6, portZ + 5, P.darkIron, MAT_METAL);
  g.box(MID_X - 6, dialY - 4, portZ + 4, MID_X + 6, dialY + 4, portZ + 6, P.agedBrass, MAT_METAL);
  g.box(MID_X - 2, dialY - 2, portZ + 5, MID_X + 2, dialY + 2, portZ + 6, P.cyanLampHex, MAT_LAMP);

  // Portico lanterns
  for (const lx of [MID_X - 13, MID_X + 13]) {
    g.box(lx, FLOOR2 - 7, portZ - 1, lx + 1, FLOOR2 - 2, portZ, P.darkIron, MAT_METAL);
    g.box(lx - 1, FLOOR2 - 11, portZ - 2, lx + 2, FLOOR2 - 8, portZ + 1, P.sunGlowHex, MAT_LAMP);
  }

  // 2F South arched observatory windows
  const frontWins = [
    [MID_X - 24, FLOOR2 + 10, 10, 18],
    [MID_X, FLOOR2 + 12, 16, 20],
    [MID_X + 24, FLOOR2 + 10, 10, 18],
  ];
  for (const [wx, wy, ww, wh] of frontWins) {
    const hw = Math.floor(ww / 2);
    g.clearBox(wx - hw, wy, D - 5, wx + hw, wy + wh, D + 1);
    g.box(wx - hw - 2, wy - 2, D - 1, wx + hw + 2, wy - 1, D + 3, P.agedBrass, MAT_METAL);
    g.box(wx - hw - 2, wy + wh + 1, D - 1, wx + hw + 2, wy + wh + 3, D + 3, P.darkIron, MAT_METAL);
    g.box(wx, wy, D - 2, wx, wy + wh, D - 1, P.darkIron, MAT_METAL);
    glassPanes.push({
      position: [(wx - CENTER_X) * VS, (wy + wh * 0.5 - GRADE) * VS, (D - 1.5 - CENTER_Z) * VS],
      size: [ww * VS, wh * VS],
      rotation: [0, 0, 0],
      tint: 0x76d6ee,
    });
  }
}

function buildRearSteamBoilerAndChimney(g, P, glassPanes) {
  const rear = wallFrame(g, 'rear', C);

  for (const cx of [A + 28, MID_X - 20, MID_X + 20, B - 28]) {
    steppedPier(rear, {
      center: cx,
      base: FLOOR1,
      spring: PLATE - 4,
      half: 3,
      stone: P.graniteTrim,
      trim: P.darkIron,
    });
  }

  // North (-Z) Steam-Drive Boiler Furnace Annex & Iron-Banded Brick Chimney
  // Boiler housing: x=86..114, y=FLOOR1..FLOOR2+4, z=24..40
  g.box(MID_X - 14, FLOOR1, 24, MID_X + 14, FLOOR2 + 4, C + 1, P.redBrick);
  g.box(MID_X - 15, FLOOR2 + 4, 23, MID_X + 15, FLOOR2 + 7, C + 2, P.darkIron, MAT_METAL);
  for (const px of [MID_X - 11, MID_X + 11]) {
    g.box(px - 1, FLOOR2 + 7, 30, px + 1, FLOOR2 + 22, 32, P.copperPipe, MAT_METAL);
    g.box(px - 1, FLOOR2 + 20, 30, px + 1, FLOOR2 + 22, C + 1, P.copperPipe, MAT_METAL);
  }

  // Furnace firebox opening & glowing coal bed at (MID_X=100, z=31)
  g.clearBox(MID_X - 5, FLOOR1 + 2, 27, MID_X + 5, FLOOR1 + 14, 35);
  g.box(MID_X - 4, FLOOR1 + 2, 28, MID_X + 4, FLOOR1 + 5, 34, P.furnaceHex, MAT_LAMP);
  g.clearBox(MID_X - 4, FLOOR1 + 3, 23, MID_X + 4, FLOOR1 + 11, 27);
  for (let gx = MID_X - 3; gx <= MID_X + 3; gx += 2) {
    g.box(gx, FLOOR1 + 3, 24, gx, FLOOR1 + 11, 24, P.darkIron, MAT_METAL);
  }

  // Tall iron-banded brick chimney stack rising to y=178
  g.box(MID_X - 6, FLOOR2 + 5, 25, MID_X + 6, 178, 37, P.redBrick);
  for (let by = FLOOR2 + 12; by <= 174; by += 16) {
    g.box(MID_X - 7, by, 24, MID_X + 7, by + 1, 38, P.darkIron, MAT_METAL);
  }
  g.box(MID_X - 7, 176, 24, MID_X + 7, 179, 38, P.agedBrass, MAT_METAL);

  // TRUE UNINTERRUPTED HOLLOW VERTICAL THROUGH-FLUE from firebox straight out chimney crown
  g.clearBox(MID_X - 2, FLOOR1 + 6, 29, MID_X + 2, 182, 33);

  // Rear 2F flanking observatory windows
  for (const wx of [MID_X - 24, MID_X + 24]) {
    const wy = FLOOR2 + 10;
    g.clearBox(wx - 5, wy, C - 1, wx + 5, wy + 18, C + 5);
    g.box(wx - 7, wy - 2, C - 3, wx + 7, wy - 1, C + 1, P.agedBrass, MAT_METAL);
    g.box(wx - 7, wy + 19, C - 3, wx + 7, wy + 21, C + 1, P.darkIron, MAT_METAL);
    glassPanes.push({
      position: [(wx - CENTER_X) * VS, (wy + 9 - GRADE) * VS, (C + 1.5 - CENTER_Z) * VS],
      size: [10 * VS, 18 * VS],
      rotation: [0, Math.PI, 0],
      tint: 0x76d6ee,
    });
  }
}

function buildWestCoolingTroughAndEastBay(g, P, glassPanes) {
  const left = wallFrame(g, 'left', A);
  for (const cz of [C + 28, MID_Z - 18, MID_Z + 18, D - 28]) {
    steppedPier(left, {
      center: cz,
      base: FLOOR1,
      spring: PLATE - 4,
      half: 3,
      stone: P.graniteTrim,
      trim: P.darkIron,
    });
  }

  // Dry-masonry hydraulic cooling trough at x=25..39, y=16..27, z=85..115 (ZERO baked water voxels)
  g.box(25, GRADE, 85, 39, 26, 115, P.graniteDark);
  g.box(25, 26, 85, 39, 27, 115, P.agedBrass, MAT_METAL);
  g.box(27, 20, 87, 37, 20, 113, P.graniteTrim); // dry stone floor
  g.clearBox(27, 21, 87, 37, 29, 113); // strictly empty dry cavity (0 water voxels)
  g.box(34, 31, 91, 41, 33, 93, P.copperPipe, MAT_METAL);
  g.box(34, 28, 91, 36, 31, 93, P.agedBrass, MAT_METAL);

  // West cantilevered riveted iron awning over cooling trough
  g.box(26, FLOOR2 - 3, 82, A, FLOOR2 - 1, 118, P.darkIron, MAT_METAL);
  g.box(24, FLOOR2, 80, A, FLOOR2 + 3, 120, P.verdigris);

  // West 2F glazed windows
  for (const [wz, wy, wh] of [
    [MID_Z - 24, FLOOR2 + 10, 18],
    [MID_Z, FLOOR2 + 12, 20],
    [MID_Z + 24, FLOOR2 + 10, 18],
  ]) {
    g.clearBox(A - 1, wy, wz - 5, A + 5, wy + wh, wz + 5);
    g.box(A - 3, wy - 2, wz - 7, A + 1, wy - 1, wz + 7, P.agedBrass, MAT_METAL);
    g.box(A - 3, wy + wh + 1, wz - 7, A + 1, wy + wh + 3, wz + 7, P.darkIron, MAT_METAL);
    glassPanes.push({
      position: [(A + 1.5 - CENTER_X) * VS, (wy + wh * 0.5 - GRADE) * VS, (wz - CENTER_Z) * VS],
      size: [10 * VS, wh * VS],
      rotation: [0, -Math.PI / 2, 0],
      tint: 0x76d6ee,
    });
  }

  // East (+X) projecting Brass Quadrant Bay & Gear Transmission Housing
  const right = wallFrame(g, 'right', B);
  for (const cz of [C + 28, MID_Z - 20, MID_Z + 20, D - 28]) {
    steppedPier(right, {
      center: cz,
      base: FLOOR1,
      spring: PLATE - 4,
      half: 3,
      stone: P.graniteTrim,
      trim: P.darkIron,
    });
  }

  g.box(B, FLOOR1, MID_Z - 18, B + 14, PLATE - 4, MID_Z + 18, P.redBrick);
  g.box(B, FLOOR2 + 1, MID_Z - 18, B + 14, PLATE - 4, MID_Z + 18, P.ashlarCream);
  g.clearBox(B - 5, FLOOR1 + 1, MID_Z - 13, B + 10, FLOOR2 - 2, MID_Z + 13);
  g.clearBox(B - 5, FLOOR2 + 1, MID_Z - 13, B + 10, PLATE - 7, MID_Z + 13);
  for (let s = 0; s < 4; s += 1) {
    g.box(B, PLATE - 4 + s * 2, MID_Z - 19 + s * 2, B + 15 - s * 2, PLATE - 3 + s * 2, MID_Z + 19 - s * 2, P.verdigris);
  }
  g.box(B + 14, FLOOR1 + 10, MID_Z - 8, B + 16, FLOOR1 + 26, MID_Z + 8, P.agedBrass, MAT_METAL);
  g.clearBox(B + 14, FLOOR1 + 14, MID_Z - 4, B + 17, FLOOR1 + 22, MID_Z + 4);
  g.box(B + 14, FLOOR1 + 17, MID_Z - 1, B + 17, FLOOR1 + 19, MID_Z + 1, P.darkIron, MAT_METAL);

  for (const [wx, wz, wy, ww, wh] of [
    [B + 14, MID_Z, FLOOR2 + 10, 14, 18],
    [B, MID_Z - 24, FLOOR2 + 10, 10, 18],
    [B, MID_Z + 24, FLOOR2 + 10, 10, 18],
  ]) {
    const hw = Math.floor(ww / 2);
    g.clearBox(wx - 5, wy, wz - hw, wx + 2, wy + wh, wz + hw);
    g.box(wx - 1, wy - 2, wz - hw - 2, wx + 3, wy - 1, wz + hw + 2, P.agedBrass, MAT_METAL);
    g.box(wx - 1, wy + wh + 1, wz - hw - 2, wx + 3, wy + wh + 3, wz + hw + 2, P.darkIron, MAT_METAL);
    glassPanes.push({
      position: [(wx - 1.5 - CENTER_X) * VS, (wy + wh * 0.5 - GRADE) * VS, (wz - CENTER_Z) * VS],
      size: [ww * VS, wh * VS],
      rotation: [0, Math.PI / 2, 0],
      tint: 0x76d6ee,
    });
  }
}

function buildGrandDomeAndOrrery(g, P, glassPanes) {
  // Stepped octagonal Verdigris-Copper & Brass-Ribbed Astronomical Grand Dome (8 crisp architectural tiers)
  const tiers = [
    { rad: 58, h: 8, skylight: false },
    { rad: 54, h: 8, skylight: true },
    { rad: 48, h: 8, skylight: true },
    { rad: 42, h: 8, skylight: true },
    { rad: 36, h: 8, skylight: false },
    { rad: 28, h: 8, skylight: false },
    { rad: 20, h: 8, skylight: false },
    { rad: 14, h: 8, skylight: false },
  ];

  let curY = PLATE;
  for (let t = 0; t < tiers.length; t += 1) {
    const { rad, h, skylight } = tiers[t];
    const innerRad = Math.max(8, rad - 4);
    const ch = Math.floor((rad * 0.4) / 2) * 2;
    const innerCh = Math.floor((innerRad * 0.4) / 2) * 2;
    const baseFn = t % 2 === 0 ? P.verdigris : P.verdigrisDark;

    for (let z = MID_Z - rad; z <= MID_Z + rad; z += 1) {
      const dz = Math.abs(z - MID_Z);
      const dzQ = Math.floor(dz / 2) * 2;
      for (let x = MID_X - rad; x <= MID_X + rad; x += 1) {
        const dx = Math.abs(x - MID_X);
        const dxQ = Math.floor(dx / 2) * 2;
        if (dxQ + dzQ > rad * 2 - ch) continue;
        if (dx < innerRad && dz < innerRad && dxQ + dzQ <= innerRad * 2 - innerCh) continue;

        const isBrassRib = dx <= 2 || dz <= 2;
        const inGlass =
          skylight &&
          ((dx >= 5 && dx <= 15 && dz >= innerRad) || (dz >= 5 && dz <= 15 && dx >= innerRad));
        if (inGlass) continue;

        const fn = isBrassRib ? P.agedBrass : baseFn;
        const mat = isBrassRib ? MAT_METAL : 1;
        for (let y = curY; y < curY + h; y += 1) {
          g.set(x, y, z, fn(x, y, z), mat);
        }
      }
    }
    curY += h;
  }

  // Glazed dome skylight panes on 4 cardinal faces
  const skyY = (PLATE + 20 - GRADE) * VS;
  const skyR = 46 * VS;
  glassPanes.push(
    { position: [0, skyY, skyR], size: [1.5, 1.5], rotation: [-0.32, 0, 0], tint: 0x8be8ff },
    { position: [0, skyY, -skyR], size: [1.5, 1.5], rotation: [0.32, Math.PI, 0], tint: 0x8be8ff },
    { position: [skyR, skyY, 0], size: [1.5, 1.5], rotation: [0, Math.PI / 2, -0.32], tint: 0x8be8ff },
    { position: [-skyR, skyY, 0], size: [1.5, 1.5], rotation: [0, -Math.PI / 2, 0.32], tint: 0x8be8ff },
  );

  // Crown Astronomical Lantern Cupola & Brass Armillary Finial (y = 170..202)
  const cupY = curY; // 170
  g.box(MID_X - 13, cupY, MID_Z - 13, MID_X + 13, cupY + 3, MID_Z + 13, P.darkIron, MAT_METAL);
  for (const [cx, cz] of [
    [MID_X - 10, MID_Z - 10],
    [MID_X + 8, MID_Z - 10],
    [MID_X - 10, MID_Z + 8],
    [MID_X + 8, MID_Z + 8],
  ]) {
    g.box(cx, cupY + 4, cz, cx + 2, cupY + 15, cz + 2, P.agedBrass, MAT_METAL);
  }
  const cupMidY = (cupY + 9.5 - GRADE) * VS;
  glassPanes.push(
    { position: [0, cupMidY, 9.5 * VS], size: [14 * VS, 11 * VS], rotation: [0, 0, 0], tint: 0xfff0b0 },
    { position: [0, cupMidY, -9.5 * VS], size: [14 * VS, 11 * VS], rotation: [0, Math.PI, 0], tint: 0xfff0b0 },
    { position: [9.5 * VS, cupMidY, 0], size: [14 * VS, 11 * VS], rotation: [0, Math.PI / 2, 0], tint: 0xfff0b0 },
    { position: [-9.5 * VS, cupMidY, 0], size: [14 * VS, 11 * VS], rotation: [0, -Math.PI / 2, 0], tint: 0xfff0b0 },
  );
  g.box(MID_X - 12, cupY + 16, MID_Z - 12, MID_X + 12, cupY + 18, MID_Z + 12, P.verdigris);
  g.box(MID_X - 7, cupY + 19, MID_Z - 7, MID_X + 7, cupY + 21, MID_Z + 7, P.agedBrass, MAT_METAL);
  g.box(MID_X - 1, cupY + 22, MID_Z - 1, MID_X + 1, cupY + 32, MID_Z + 1, P.brightBrass, MAT_METAL);

  // Giant Central Suspended Brass Gear & Planetary-Orbit Orrery
  g.box(MID_X - 12, FLOOR1 + 1, MID_Z - 12, MID_X + 12, FLOOR1 + 4, MID_Z + 12, P.graniteDark);
  g.box(MID_X - 9, FLOOR1 + 5, MID_Z - 9, MID_X + 9, FLOOR1 + 9, MID_Z + 9, P.agedBrass, MAT_METAL);
  g.box(MID_X - 2, FLOOR1 + 10, MID_Z - 2, MID_X + 2, cupY, MID_Z + 2, P.darkIron, MAT_METAL);
  g.box(MID_X - 5, 76, MID_Z - 5, MID_X + 5, 86, MID_Z + 5, P.sunGlowHex, MAT_LAMP);
  g.box(MID_X - 6, 80, MID_Z - 6, MID_X + 6, 82, MID_Z + 6, P.brightBrass, MAT_METAL);

  for (const [ringR, ringY, planetDx, planetDz, pHex] of [
    [15, 70, 15, 0, P.cyanLampHex],
    [22, 82, -16, 15, P.sunGlowHex],
    [27, 96, 0, -27, P.cyanLampHex],
  ]) {
    g.box(MID_X - ringR, ringY, MID_Z - 1, MID_X + ringR, ringY + 1, MID_Z + 1, P.agedBrass, MAT_METAL);
    g.box(MID_X - 1, ringY, MID_Z - ringR, MID_X + 1, ringY + 1, MID_Z + ringR, P.agedBrass, MAT_METAL);
    g.box(MID_X - ringR, ringY, MID_Z - ringR, MID_X + ringR, ringY + 1, MID_Z - ringR + 1, P.brightBrass, MAT_METAL);
    g.box(MID_X - ringR, ringY, MID_Z + ringR - 1, MID_X + ringR, ringY + 1, MID_Z + ringR, P.brightBrass, MAT_METAL);
    g.box(MID_X - ringR, ringY, MID_Z - ringR, MID_X - ringR + 1, ringY + 1, MID_Z + ringR, P.brightBrass, MAT_METAL);
    g.box(MID_X + ringR - 1, ringY, MID_Z - ringR, MID_X + ringR, ringY + 1, MID_Z + ringR, P.brightBrass, MAT_METAL);
    const px = MID_X + planetDx;
    const pz = MID_Z + planetDz;
    g.box(px - 2, ringY + 2, pz - 2, px + 2, ringY + 6, pz + 2, pHex, MAT_LAMP);
  }
}

function buildClothParts() {
  // 4 Foundry Guild celestial banners (all strictly pin: 'top')
  return [
    {
      position: [(MID_X - 18 - CENTER_X) * VS, (FLOOR2 - 4 - GRADE) * VS, (D + 16 - CENTER_Z) * VS],
      size: [0.5, 1.375],
      rotation: [0, 0, 0],
      tint: 0x264463,
      pin: 'top',
      amplitude: 0.055,
      phase: 0.0,
    },
    {
      position: [(MID_X + 18 - CENTER_X) * VS, (FLOOR2 - 4 - GRADE) * VS, (D + 16 - CENTER_Z) * VS],
      size: [0.5, 1.375],
      rotation: [0, 0, 0],
      tint: 0x8b2e32,
      pin: 'top',
      amplitude: 0.055,
      phase: 1.5,
    },
    {
      position: [(A - 10 - CENTER_X) * VS, (FLOOR2 - 4 - GRADE) * VS, (MID_Z - CENTER_Z) * VS],
      size: [0.4375, 1.125],
      rotation: [0, -Math.PI / 2, 0],
      tint: 0x264463,
      pin: 'top',
      amplitude: 0.05,
      phase: 2.4,
    },
    {
      position: [(B + 16 - CENTER_X) * VS, (FLOOR2 - 4 - GRADE) * VS, (MID_Z - CENTER_Z) * VS],
      size: [0.4375, 1.125],
      rotation: [0, Math.PI / 2, 0],
      tint: 0x8b2e32,
      pin: 'top',
      amplitude: 0.05,
      phase: 0.8,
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

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = createPalette();
  g.materialKeys[0] = 'ashlar';
  g._matIndexByKey.clear();
  g._matIndexByKey.set('ashlar', 1);
  const semMatByFn = new Map([
    [P.graniteDark, 'stone'],
    [P.graniteTrim, 'ashlar'],
    [P.redBrick, 'ashlar'],
    [P.ashlarCream, 'ashlar'],
    [P.walnutFloor, 'timber'],
    [P.walnutDark, 'timber'],
    [P.verdigris, 'brass'],
    [P.verdigrisDark, 'brass'],
    [P.darkIron, 'iron'],
    [P.agedBrass, 'brass'],
    [P.brightBrass, 'brass'],
    [P.copperPipe, 'brass'],
  ]);
  const semMatByHex = new Map([
    [P.sunGlowHex, 'emissive_rune'],
    [P.furnaceHex, 'emissive_rune'],
    [P.cyanLampHex, 'emissive_rune'],
  ]);
  const resolveSemMat = (c, m) => (m !== undefined && m !== null && m !== 1) ? m : (typeof c === 'function' ? (semMatByFn.get(c) || 'ashlar') : (semMatByHex.get(c) || 'ashlar'));
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  g.set = (x, y, z, c, m) => origSet(x, y, z, c, resolveSemMat(c, m));
  g.box = (x0, y0, z0, x1, y1, z1, c, m) => origBox(x0, y0, z0, x1, y1, z1, c, resolveSemMat(c, m));
  const glassPanes = [];

  buildPlinthAndOctagonalShell(g, P);
  buildFrontPortico(g, P, glassPanes);
  buildRearSteamBoilerAndChimney(g, P, glassPanes);
  buildWestCoolingTroughAndEastBay(g, P, glassPanes);
  buildGrandDomeAndOrrery(g, P, glassPanes);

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

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.625},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.725},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.625},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0106,"y":0,"z":0.0188},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0106,"y":0,"z":-0.7312},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0106,"y":0,"z":0.0188},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.0106,"y":0,"z":1.1888},"yaw":3.1416},"contactLocal":{"position":{"x":1.0106,"y":0,"z":0.4388},"yaw":3.1416},"exitLocal":{"position":{"x":1.0106,"y":0,"z":1.1888},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0106,"y":0,"z":-0.1775},"yaw":3.1416},"contactLocal":{"position":{"x":1.0106,"y":0,"z":-0.8775},"yaw":3.1416},"exitLocal":{"position":{"x":1.0106,"y":0,"z":-0.1775},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":4.525},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":3.675},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":4.525},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.725]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0106,0,-0.7312],"domain":"alchemy"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.0106,0,0.4388]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0106,0,-0.8775],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,3.675]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.425,13.4875,10.55],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.0482,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_lab_hall","floorId":0,"kind":"hall","x":-1.7556,"z":0,"hx":1.9019,"hz":3.705,"floorY":0,"ceiling":3.25},{"roomId":"f0_reagent_vault","floorId":0,"kind":"storage","x":1.9419,"z":0,"hx":1.7156,"hz":3.705,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_lab_hall","to":"f0_reagent_vault","points":[[-0.8047,0,0],[1.0841,0,0]]}],"targets":[{"id":"target_f0_lab_hall","kind":"room","at":[-1.7556,0,0]},{"id":"target_f0_reagent_vault","kind":"room","at":[1.9419,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_lab_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_lab_hall","floorId":0,"kind":"hall","x":-2.0482,"z":0,"hx":1.6093,"hz":3.705,"floorY":0,"ceiling":3.25},{"roomId":"f0_reagent_vault","floorId":0,"kind":"storage","x":1.6493,"z":0,"hx":2.0082,"hz":3.705,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_lab_hall","to":"f0_reagent_vault","points":[[-1.2435,0,0],[0.6452,0,0]]}],"targets":[{"id":"target_f0_lab_hall","kind":"room","at":[-2.0482,0,0]},{"id":"target_f0_reagent_vault","kind":"room","at":[1.6493,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_lab_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c4_cw_bld_grand_brass_orrery_rotunda_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c4_cw_bld_grand_brass_orrery_rotunda_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;
