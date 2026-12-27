/**
 * @file src/content/packs/buildings_rural/regional_mining_logging_and_quarry_works/wrk_sunspire_saltpan_windscoop_tower.js
 * Sunspire Saltpan Windscoop Tower (`amber_canyon_badlands`, `sunspire_sultanate`).
 *
 * Sculpted at VS = 0.05m (6.80m W x 7.20m H x 5.20m D -> 136 x 144 x 104 vox occupied):
 * - Sun-baked adobe and cedar badgir wind-catcher evaporation tower with horseshoe archway portal
 * - Protruding cedar scaffold poles (`timber` + `endgrain`), cobalt/turquoise glazed frieze & solar finial
 * - Three stepped DRY terraced crystalline white-salt drying basins (`dryShell: true`, `forbidStaticWater: true`)
 * - Shimmering conical white crystalline salt mounds (`glaze` + `plaster` + `sand`, ZERO static water!)
 * - Sloped woven striped shade awning sheltering weighing bench, brass scale & stacked burlap salt sacks
 * - Wooden salt-scraping rakes, dry bund weir notches & glowing amber pierced-brass desert lanterns
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawBollardLantern,
  drawHangingLantern,
  fillBox,
  fillEllipsoid,
  finishWorksiteHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './worksite_helpers.js';

export const entryId = 'wrk_sunspire_saltpan_windscoop_tower';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'amber_canyon_badlands';
export const CANONICAL_SUB_BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'sunspire_sultanate';
export const DOOR_CLEAR_WIDTH_M = 1.05; // 21+ vox wide unobstructed horseshoe archway portal

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'glaze',
  'sand',
  'timber',
  'endgrain',
  'tile',
  'fabric',
  'brass',
  'iron',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'basin_saltpan_upper_settling',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 0.15, y: 0.85, z: 1.05 }),
    rimY: 1.2,
    capacityLiters: 920,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
  Object.freeze({
    id: 'basin_saltpan_middle_brine_dry',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 2.1, y: 0.65, z: 0.85 }),
    rimY: 0.9,
    capacityLiters: 1120,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
  Object.freeze({
    id: 'basin_saltpan_lower_harvest',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 1.35, y: 0.45, z: -1.25 }),
    rimY: 0.7,
    capacityLiters: 1640,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

function drawSaltMound(g, cx, baseY, cz, rx, ry, rz, crystalFn, cakeFn, skirtFn) {
  for (let dy = 0; dy <= ry; dy += 1) {
    const t = dy / Math.max(1, ry);
    const scale = Math.max(0.14, 1 - t * 0.88);
    const curRx = Math.ceil(rx * scale);
    const curRz = Math.ceil(rz * scale);
    for (let dz = -curRz; dz <= curRz; dz += 1) {
      for (let dx = -curRx; dx <= curRx; dx += 1) {
        const d2 = (dx * dx) / Math.max(1, (rx * scale) ** 2) + (dz * dz) / Math.max(1, (rz * scale) ** 2);
        const facet = (hash2(cx + dx, cz + dz, 809) - 0.5) * 0.18;
        if (d2 > 1.0 + facet) continue;
        const px = cx + dx;
        const py = baseY + dy;
        const pz = cz + dz;
        if (!g.inBounds(px, py, pz)) continue;
        if (dy === 0 && d2 > 0.72) {
          g.set(px, py, pz, skirtFn(px, py, pz), 'sand');
        } else if (dy >= ry - 4 || hash3(px, py, pz, 811) > 0.44) {
          g.set(px, py, pz, crystalFn(px, py, pz), 'glaze');
        } else {
          g.set(px, py, pz, cakeFn(px, py, pz), 'plaster');
        }
      }
    }
  }
}

function drawSaltSack(g, cx, baseY, cz, burlapFn, cordFn) {
  // Plump tied burlap sack (no floating twine!)
  fillEllipsoid(g, cx, baseY + 3, cz, 3.6, 3.5, 3.2, burlapFn, 'fabric');
  fillBox(g, cx - 2, baseY, cz - 2, cx + 2, baseY + 1, cz + 2, burlapFn, 'fabric');
  fillBox(g, cx - 1, baseY + 6, cz - 1, cx + 1, baseY + 7, cz + 1, cordFn, 'fabric');
  fillBox(g, cx - 2, baseY + 8, cz - 2, cx + 2, baseY + 9, cz + 2, burlapFn, 'fabric');
}

function buildGrid() {
  // Occupied target bounds: X = 4..139 (136 = 6.80m), Y = 0..143 (144 = 7.20m), Z = 4..107 (104 = 5.20m)
  const g = new VoxelCraftGrid(144, 150, 112, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 139;
  const zMin = 4;
  const zMax = 107;
  const cx = 72;
  const cz = 56;

  // Cause-driven sunspire adobe, cobalt glaze, white crystalline salt & desert painters
  const mesaStone = (x, y, z) => {
    const s = Math.sin(y * 0.25 + x * 0.05) * 0.5 + 0.5;
    return shadeColorHex(lerpColorHex(0x8d4f33, 0xb86e46, s), 0.9 + hash3(x >> 1, y >> 1, z >> 1, 821) * 0.14);
  };
  const sandstoneXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xd19a62,
    plane: 'xy',
    courseH: 5,
    blockW: 9,
    mortarHex: 0x966838,
    variation: 0.07,
    seed: 823,
  });
  const sandstoneXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xd6a168,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x9a6d3e,
    variation: 0.07,
    seed: 827,
  });
  const adobePlaster = paint('plaster', 0xe2be8c, { plane: 'xy', variance: 0.06 });
  const drySaltCake = paint('plaster', 0xeef2f5, { plane: 'xz', variance: 0.04 });
  const saltCrystal = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 829);
    return h > 0.68 ? 0xf5f9fc : h > 0.32 ? 0xe0ecf5 : 0xcfe2f0;
  };
  const cobaltGlaze = (x, y, z) => {
    const p = Math.abs((x + z) % 8 - 4) + Math.abs(y % 8 - 4);
    if (p <= 1) return 0x184878;
    if (p === 2) return 0x248299;
    if (p === 3) return 0x45b8c2;
    return lerpColorHex(0x1f628c, 0x359ab0, hash3(x >> 1, y >> 1, z >> 1, 839));
  };
  const sandFn = (x, y, z) => {
    const ripple = Math.sin((x * 0.16 + z * 0.24)) * 0.5 + 0.5;
    return lerpColorHex(0xc99c62, 0xe3bf86, ripple);
  };
  const saltSkirt = (x, y, z) => lerpColorHex(0xd4cbb8, 0xe8e2d4, hash2(x >> 1, z >> 1, 853));
  const cedarFn = paint('timber', 0x623b24, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 });
  const cedarEnd = paint('endgrain', 0x9b6d41, { variance: 0.08 });
  const terracottaTile = paint('tile', 0xb85e38, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.08 });
  const awningFabric = (x, y, z) => {
    const stripe = Math.floor(x / 5) % 3;
    if (stripe === 0) return paint('silk', 0xc97b28, x, y, z, { variance: 0.05 });
    if (stripe === 1) return paint('silk', 0xeadbc0, x, y, z, { variance: 0.04 });
    return paint('silk', 0x8f3728, x, y, z, { variance: 0.05 });
  };
  const burlapFn = paint('silk', 0xbfa072, { plane: 'xy', variance: 0.07 });
  const cordFn = paint('silk', 0x6e4e2a, { variance: 0.05 });
  const brassFn = (x, y, z) => lerpColorHex(0xbd8d2c, 0xf2d16b, Math.sin(x * 0.28 + y * 0.3 + z * 0.28) * 0.5 + 0.5);
  const ironFn = paint('metal', 0x383c42, { variance: 0.06 });
  const glowFn = (x, y, z) => {
    const p = Math.sin(x * 0.35 + y * 0.35 + z * 0.35) * 0.5 + 0.5;
    return p > 0.62 ? 0xfff1b0 : p > 0.3 ? 0xffbf4f : 0xe07a1e;
  };

  // ---------------------------------------------------------------------------
  // 1. Red-Mesa Sandstone Terrace Plinth & Wind-Rippled Sand Drifts (y = 0..7)
  // ---------------------------------------------------------------------------
  fillBox(g, 8, 0, 8, 136, 5, 104, mesaStone, 'stone');
  fillBox(g, 10, 6, 10, 134, 7, 102, sandstoneXZ, 'ashlar');
  // Grounded cardinal footprint pads feathered inside exact X=4..139, Z=4..107 bounds
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, mesaStone, 'stone');
  fillBox(g, xMin, 0, cz - 8, 11, 3, cz + 7, sandFn, 'sand');
  fillEllipsoid(g, xMin + 5, 2, cz, 5, 3, 7, sandFn, 'sand');
  fillBox(g, 133, 0, cz - 8, xMax, 3, cz + 7, sandFn, 'sand');
  fillEllipsoid(g, xMax - 5, 2, cz, 5, 3, 7, sandFn, 'sand');
  fillBox(g, cx - 10, 0, zMin, cx + 9, 3, 11, sandstoneXZ, 'ashlar');
  fillBox(g, cx - 10, 0, 101, cx + 9, 3, zMax, sandFn, 'sand');
  fillEllipsoid(g, cx, 2, zMax - 5, 9, 3, 5, sandFn, 'sand');
  fillEllipsoid(g, 14, 2, 100, 9, 4, 6, sandFn, 'sand');
  fillEllipsoid(g, 128, 2, 100, 9, 4, 6, sandFn, 'sand');
  fillEllipsoid(g, 14, 2, 12, 7, 3, 6, sandFn, 'sand');
  // Stepped masonry terrace buttress ribs along all perimeter plinth walls for crisp AO
  for (let x = 14; x <= 130; x += 12) {
    fillBox(g, x, 1, 7, x + 3, 6, 8, sandstoneXY, 'ashlar');
    fillBox(g, x, 1, 103, x + 3, 6, 105, sandstoneXY, 'ashlar');
  }
  for (let z = 14; z <= 96; z += 12) {
    fillBox(g, 7, 1, z, 8, 6, z + 3, sandstoneXY, 'ashlar');
    fillBox(g, 135, 1, z, 137, 6, z + 3, sandstoneXY, 'ashlar');
  }

  // ---------------------------------------------------------------------------
  // 2. Adobe & Cedar Badgir Wind-Catcher Evaporation Tower (y = 8..143)
  // ---------------------------------------------------------------------------
  const tx0 = 14;
  const tx1 = 54;
  const tz0 = 44;
  const tz1 = 94;
  const tcx = 34;
  const tcz = 69;

  // Battered sandstone plinth base
  fillBox(g, tx0 - 2, 8, tz0 - 2, tx1 + 2, 22, tz1 + 2, sandstoneXY, 'ashlar');
  // Main adobe tower body (thick walls, hollow cool sorting chamber inside!)
  fillBox(g, tx0, 23, tz0, tx1, 84, tz1, adobePlaster, 'plaster');
  g.clearBox(tx0 + 5, 8, tz0 + 5, tx1 - 5, 76, tz1 - 5);
  // Floor inside tower sorting room
  fillBox(g, tx0 + 3, 8, tz0 + 3, tx1 - 3, 9, tz1 - 3, sandstoneXZ, 'ashlar');

  // Wide unobstructed pointed Sunspire horseshoe archway facing South (22 vox wide!)
  g.clearBox(23, 10, tz0 - 3, 45, 36, tz0 + 6);
  for (let i = -11; i <= 11; i += 1) {
    const h = Math.round(Math.sqrt(Math.max(0, 121 - i * i)) * 0.72);
    g.clearBox(tcx + i, 36, tz0 - 3, tcx + i, 36 + h, tz0 + 6);
  }
  // Terracotta horseshoe arch molding ring framing doorway
  for (let i = -13; i <= 13; i += 1) {
    const outer = Math.round(Math.sqrt(Math.max(0, 169 - i * i)) * 0.74);
    fillBox(g, tcx + i, 35 + outer, tz0 - 2, tcx + i, 37 + outer, tz0 - 1, terracottaTile, 'tile');
  }
  fillBox(g, 20, 10, tz0 - 2, 22, 37, tz0 - 1, cobaltGlaze, 'glaze');
  fillBox(g, 46, 10, tz0 - 2, 48, 37, tz0 - 1, cobaltGlaze, 'glaze');

  // Stepped corner pilasters framing adobe wind-catcher shaft
  for (const [px, pz] of [[tx0 - 1, tz0 - 1], [tx1 - 2, tz0 - 1], [tx0 - 1, tz1 - 2], [tx1 - 2, tz1 - 2]]) {
    fillBox(g, px, 23, pz, px + 3, 79, pz + 3, sandstoneXY, 'ashlar');
  }
  // Carved mid-shaft terracotta stringcourse molding breaking up vertical adobe slabs
  fillBox(g, tx0 - 1, 51, tz0 - 1, tx1 + 1, 53, tz1 + 1, terracottaTile, 'tile');
  g.clearBox(tx0 + 5, 51, tz0 + 5, tx1 - 5, 53, tz1 - 5);

  // Recessed blind decorative arches carved FIRST (before scaffold poles!) across East, West & North walls
  for (const bz of [54, 70]) {
    fillBox(g, tx1 - 1, 28, bz, tx1 + 1, 48, bz + 8, sandstoneXY, 'ashlar');
    g.clearBox(tx1, 30, bz + 2, tx1 + 1, 45, bz + 6);
    fillBox(g, tx1 - 1, 30, bz + 3, tx1 - 1, 45, bz + 5, cedarFn, 'timber');
    fillBox(g, tx0 - 1, 28, bz, tx0 + 1, 48, bz + 8, sandstoneXY, 'ashlar');
    g.clearBox(tx0 - 1, 30, bz + 2, tx0, 45, bz + 6);
    fillBox(g, tx0 + 1, 30, bz + 3, tx0 + 1, 45, bz + 5, cedarFn, 'timber');
  }
  for (const bx of [20, 36]) {
    fillBox(g, bx, 28, tz1 - 1, bx + 10, 48, tz1 + 1, sandstoneXY, 'ashlar');
    g.clearBox(bx + 2, 30, tz1, bx + 8, 45, tz1 + 1);
    fillBox(g, bx + 4, 30, tz1 - 1, bx + 6, 45, tz1 - 1, cedarFn, 'timber');
    // Upper recessed arched mashrabiya lattice panels
    fillBox(g, bx + 1, 56, tz1 - 1, bx + 9, 73, tz1 + 1, sandstoneXY, 'ashlar');
    g.clearBox(bx + 3, 58, tz1, bx + 7, 70, tz1 + 1);
    for (let ly = 60; ly <= 68; ly += 4) {
      fillBox(g, bx + 3, ly, tz1, bx + 7, ly + 1, tz1, cedarFn, 'timber');
    }
  }
  // Upper East/West recessed terracotta blind medallions for 360-degree texture richness
  for (const bz of [56, 72]) {
    fillBox(g, tx0 - 1, 57, bz, tx0 + 1, 72, bz + 8, sandstoneXY, 'ashlar');
    g.clearBox(tx0 - 1, 59, bz + 2, tx0, 69, bz + 6);
    fillBox(g, tx1 - 1, 57, bz, tx1 + 1, 72, bz + 8, sandstoneXY, 'ashlar');
    g.clearBox(tx1, 59, bz + 2, tx1 + 1, 69, bz + 6);
  }

  // Authentic protruding cedar scaffold pole rows embedded solidly into adobe shaft
  // (Skip South wall poles inside open horseshoe archway x=22..47, y<48 so portal stays 100% clear!)
  for (const py of [25, 38, 55, 76]) {
    for (const px of [18, 30, 44]) {
      const inSouthArch = py < 48 && px >= 22 && px <= 46;
      if (!inSouthArch) {
        fillBox(g, px, py, tz0 - 4, px + 2, py + 2, tz0 + 1, cedarFn, 'timber');
        fillBox(g, px, py, tz0 - 4, px + 2, py + 2, tz0 - 4, cedarEnd, 'endgrain');
      }
      fillBox(g, px, py, tz1 - 1, px + 2, py + 2, tz1 + 4, cedarFn, 'timber');
      fillBox(g, px, py, tz1 + 4, px + 2, py + 2, tz1 + 4, cedarEnd, 'endgrain');
    }
    for (const pz of [50, 66, 82]) {
      fillBox(g, tx0 - 4, py, pz, tx0 + 1, py + 2, pz + 2, cedarFn, 'timber');
      fillBox(g, tx0 - 4, py, pz, tx0 - 4, py + 2, pz + 2, cedarEnd, 'endgrain');
      fillBox(g, tx1 - 1, py, pz, tx1 + 4, py + 2, pz + 2, cedarFn, 'timber');
      fillBox(g, tx1 + 4, py, pz, tx1 + 4, py + 2, pz + 2, cedarEnd, 'endgrain');
    }
  }

  // Cobalt & turquoise glazed ceramic frieze band wrapping mid-tower cornice
  fillBox(g, tx0 - 1, 80, tz0 - 1, tx1 + 1, 85, tz1 + 1, cobaltGlaze, 'glaze');
  fillBox(g, tx0 - 2, 86, tz0 - 2, tx1 + 2, 88, tz1 + 2, terracottaTile, 'tile');
  g.clearBox(tx0 + 6, 80, tz0 + 6, tx1 - 6, 88, tz1 - 6);

  // Upper 4-way Windscoop (Badgir) Intake Louver Shaft (y = 89..129)
  const wx0 = 18;
  const wx1 = 50;
  const wz0 = 49;
  const wz1 = 89;
  // Thick corner piers
  for (const [px, pz] of [[wx0, wz0], [wx1 - 5, wz0], [wx0, wz1 - 5], [wx1 - 5, wz1 - 5]]) {
    fillBox(g, px, 89, pz, px + 5, 128, pz + 5, adobePlaster, 'plaster');
  }
  // Internal intersecting cross-baffles channeling desert breezes downward
  fillBox(g, tcx - 2, 89, wz0 + 3, tcx + 2, 128, wz1 - 3, adobePlaster, 'plaster');
  fillBox(g, wx0 + 3, 89, tcz - 2, wx1 - 3, 128, tcz + 2, adobePlaster, 'plaster');
  // Outer vertical wind-catcher intake louvers (leaving deep shadowed vertical air channels!)
  for (const lx of [26, 30, 38, 42]) {
    fillBox(g, lx, 91, wz0, lx + 1, 126, wz0 + 2, cedarFn, 'timber');
    fillBox(g, lx, 91, wz1 - 2, lx + 1, 126, wz1, cedarFn, 'timber');
  }
  for (const lz of [57, 62, 74, 79]) {
    fillBox(g, wx0, 91, lz, wx0 + 2, 126, lz + 1, cedarFn, 'timber');
    fillBox(g, wx1 - 2, 91, lz, wx1, 126, lz + 1, cedarFn, 'timber');
  }
  // Crenellated terracotta-trimmed windscoop roof & stepped merlons
  fillBox(g, wx0 - 2, 127, wz0 - 2, wx1 + 2, 131, wz1 + 2, adobePlaster, 'plaster');
  fillBox(g, wx0 - 3, 130, wz0 - 3, wx1 + 3, 132, wz1 + 3, terracottaTile, 'tile');
  for (let mx = wx0 - 2; mx <= wx1; mx += 8) {
    fillBox(g, mx, 133, wz0 - 2, mx + 3, 136, wz0 + 1, adobePlaster, 'plaster');
    fillBox(g, mx, 133, wz1 - 1, mx + 3, 136, wz1 + 2, adobePlaster, 'plaster');
  }
  for (let mz = wz0 + 6; mz <= wz1 - 8; mz += 8) {
    fillBox(g, wx0 - 2, 133, mz, wx0 + 1, 136, mz + 3, adobePlaster, 'plaster');
    fillBox(g, wx1 - 1, 133, mz, wx1 + 2, 136, mz + 3, adobePlaster, 'plaster');
  }
  // Glazed azure crown cap & brass solar crescent finial hitting y = 143 (7.20m even-odd aligned!)
  fillBox(g, tcx - 5, 133, tcz - 5, tcx + 5, 136, tcz + 5, cobaltGlaze, 'glaze');
  fillBox(g, tcx - 2, 137, tcz - 2, tcx + 1, 143, tcz + 1, brassFn, 'brass');
  fillBox(g, tcx - 5, 140, tcz - 1, tcx + 4, 141, tcz + 1, brassFn, 'brass');

  // ---------------------------------------------------------------------------
  // 3. Three Stepped DRY Terraced Crystalline White-Salt Drying Basins (ZERO WATER!)
  // ---------------------------------------------------------------------------
  const paintDryBasin = (x0, z0, x1, z1, floorY, rimY) => {
    fillBox(g, x0, 8, z0, x1, rimY, z1, sandstoneXY, 'ashlar');
    g.clearBox(x0 + 3, floorY + 1, z0 + 3, x1 - 3, rimY + 2, z1 - 3);
    // Dry chalky white salt-cake crust bed
    fillBox(g, x0 + 3, floorY, z0 + 3, x1 - 3, floorY, z1 - 3, drySaltCake, 'plaster');
    // Sparkling crystalline white salt crust ridge hugging basin interior perimeter
    fillBox(g, x0 + 3, floorY + 1, z0 + 3, x1 - 3, floorY + 1, z0 + 4, saltCrystal, 'glaze');
    fillBox(g, x0 + 3, floorY + 1, z1 - 4, x1 - 3, floorY + 1, z1 - 3, saltCrystal, 'glaze');
    fillBox(g, x0 + 3, floorY + 1, z0 + 5, x0 + 4, floorY + 1, z1 - 5, saltCrystal, 'glaze');
    fillBox(g, x1 - 4, floorY + 1, z0 + 5, x1 - 3, floorY + 1, z1 - 5, saltCrystal, 'glaze');
    // Terracotta coping tile along bund dike top
    fillBox(g, x0, rimY, z0, x1, rimY, z0 + 2, terracottaTile, 'tile');
    fillBox(g, x0, rimY, z1 - 2, x1, rimY, z1, terracottaTile, 'tile');
    fillBox(g, x0, rimY, z0 + 3, x0 + 2, rimY, z1 - 3, terracottaTile, 'tile');
    fillBox(g, x1 - 2, rimY, z0 + 3, x1, rimY, z1 - 3, terracottaTile, 'tile');
  };

  // Upper settling pan (adjacent to tower East wall)
  paintDryBasin(56, 58, 92, 96, 16, 24);
  drawSaltMound(g, 74, 17, 77, 8, 8, 9, saltCrystal, drySaltCake, saltSkirt);
  // Middle concentration pan
  paintDryBasin(92, 50, 134, 96, 11, 18);
  drawSaltMound(g, 114, 12, 72, 11, 14, 12, saltCrystal, drySaltCake, saltSkirt);
  // Lower harvest pan spanning South-East yard
  paintDryBasin(62, 14, 132, 48, 8, 14);
  drawSaltMound(g, 98, 9, 30, 13, 16, 10, saltCrystal, drySaltCake, saltSkirt);
  // Secondary small salt heap staged for sacking
  drawSaltMound(g, 76, 9, 28, 6, 8, 6, saltCrystal, drySaltCake, saltSkirt);

  // Dry carved sandstone weir notches linking upper -> middle -> lower basins + iron sluice wheels
  g.clearBox(91, 19, 72, 95, 25, 78);
  g.clearBox(108, 12, 46, 114, 19, 52);
  fillBox(g, 91, 18, 68, 94, 28, 70, ironFn, 'iron');
  fillBox(g, 90, 26, 66, 95, 28, 71, brassFn, 'brass');
  fillBox(g, 116, 14, 46, 118, 24, 48, ironFn, 'iron');
  fillBox(g, 115, 22, 45, 119, 24, 49, brassFn, 'brass');

  // Wooden broad-blade salt-scraping rakes leaning firmly against lower bund dike
  drawBeam6(g, 68, 9, 18, 68, 30, 15, cedarFn, 'timber', 1, 0, 1);
  fillBox(g, 64, 9, 17, 73, 11, 19, cedarFn, 'timber');
  drawBeam6(g, 82, 9, 44, 82, 28, 46, cedarFn, 'timber', 1, 0, 1);
  fillBox(g, 78, 9, 42, 87, 11, 44, cedarFn, 'timber');
  // Stepped cedar salt-harvester access stairs beside bund wall & boardwalk slats
  for (let x = 76; x <= 122; x += 6) {
    fillBox(g, x, 14, 48, x + 3, 15, 51, cedarFn, 'timber');
  }
  for (let s = 0; s < 3; s += 1) {
    fillBox(g, 56 + s * 2, 8 + s * 2, 48, 61, 9 + s * 2, 57, sandstoneXZ, 'ashlar');
  }

  // ---------------------------------------------------------------------------
  // 4. Woven Shade Awning, Weighing Bench & Stacked Burlap Salt Sacks
  // ---------------------------------------------------------------------------
  // Cedar awning posts anchored down to terrace floor
  for (const [px, pz] of [[14, 16], [52, 16], [14, 40], [52, 40]]) {
    fillBox(g, px, 8, pz, px + 2, pz < 25 ? 38 : 48, pz + 2, cedarFn, 'timber');
  }
  // Sloped striped saffron-ivory-terracotta woven fabric awning
  for (let z = 14; z <= 42; z += 1) {
    const ay = 38 + Math.round((z - 14) * 0.36);
    fillBox(g, 12, ay, z, 55, ay + 1, z, awningFabric, 'fabric');
  }
  // Support rafters beneath woven awning
  for (const rx of [16, 34, 52]) {
    drawBeam6(g, rx, 37, 16, rx, 47, 40, cedarFn, 'timber', 1, 1, 1);
  }
  // Cedar salt-weighing bench & brass balance scale with solid hanger chains
  fillBox(g, 20, 8, 28, 38, 18, 36, cedarFn, 'timber');
  fillBox(g, 28, 19, 31, 30, 30, 33, brassFn, 'brass');
  fillBox(g, 23, 29, 31, 35, 30, 33, brassFn, 'brass');
  fillBox(g, 23, 25, 31, 24, 29, 32, brassFn, 'brass');
  fillBox(g, 33, 25, 31, 34, 29, 32, brassFn, 'brass');
  fillBox(g, 22, 24, 30, 26, 26, 34, brassFn, 'brass');
  fillBox(g, 32, 24, 30, 36, 26, 34, brassFn, 'brass');
  // Small cedar cross-beam tying awning rafters to hold hanging brass lantern cleanly
  fillBox(g, 16, 40, 20, 52, 42, 22, cedarFn, 'timber');

  // Stacked plump burlap salt sacks on wooden pallets under awning & beside harvest pan
  fillBox(g, 40, 8, 20, 52, 10, 34, cedarFn, 'timber');
  drawSaltSack(g, 43, 11, 24, burlapFn, cordFn);
  drawSaltSack(g, 49, 11, 24, burlapFn, cordFn);
  drawSaltSack(g, 45, 11, 30, burlapFn, cordFn);
  drawSaltSack(g, 46, 19, 26, burlapFn, cordFn);

  fillBox(g, 62, 14, 14, 72, 16, 22, cedarFn, 'timber');
  drawSaltSack(g, 66, 17, 17, burlapFn, cordFn);

  // Pierced brass desert lanterns casting warm amber light
  drawHangingLantern(g, 33, 41, 21, 3, ironFn, 'iron', brassFn, glowFn);
  drawBollardLantern(g, 58, 8, 12, 22, sandstoneXY, 'ashlar', ironFn, brassFn, glowFn);

  // Warm interior shrine-lamp illuminating the windscoop tower archway
  fillBox(g, 32, 10, 62, 36, 17, 66, sandstoneXY, 'ashlar');
  fillBox(g, 33, 18, 63, 35, 22, 65, glowFn, 'emissive_rune');
  fillBox(g, 32, 23, 62, 36, 24, 66, brassFn, 'brass');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_courtyard_terrace`,
      minX: -3.0,
      maxX: 3.0,
      minZ: -2.25,
      maxZ: 2.25,
      topY: 0.4,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_upper_saltpan_dry`,
      minX: -0.65,
      maxX: 0.85,
      minZ: 0.25,
      maxZ: 1.85,
      topY: 0.85,
      bottomY: 0.4,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'plaster',
    }),
    Object.freeze({
      id: `span_${entryId}_middle_saltpan_dry`,
      minX: 1.15,
      maxX: 2.95,
      minZ: -0.15,
      maxZ: 1.85,
      topY: 0.6,
      bottomY: 0.4,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'plaster',
    }),
    Object.freeze({
      id: `span_${entryId}_lower_saltpan_dry`,
      minX: -0.35,
      maxX: 2.85,
      minZ: -1.95,
      maxZ: -0.55,
      topY: 0.45,
      bottomY: 0.4,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'plaster',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishWorksiteHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.1,
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '曜塔盐田捕风塔',
  nameEn: 'Sunspire Saltpan Windscoop Tower',
  biomeId: BIOME_ID,
  canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  fluidContainers,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
