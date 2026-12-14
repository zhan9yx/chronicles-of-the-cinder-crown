/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 01 (Carbon-06): Part 1 V3 Mastercraft resculpts for
 * pack_c8_warfront_and_calamity_setpieces (10 civic/warfront/relief structures + 2 frontline micro-props).
 *
 * Strict hygiene:
 * - Zero Unicode emoji, zero middle-dot characters, zero smooth Three.js primitives,
 *   zero external IP terms, and zero module-top-level Three.js / VoxelCraftGrid allocations.
 */

import {
  drape,
  finish,
  grid,
  lathe,
  lockRoof,
  paint,
  relief,
  strand,
  upgrade,
  windowBay,
} from '../../../../core/VoxelV3SurfaceCraft.js';

const BLDG_VS = 0.0625;
const PROP_VS = 0.0075;

const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_lamp';

// Quantized directional material painters (each produces a 17-step coherent material palette)
const graniteAshlar = paint('ashlar', 0x7e786e);
const darkBastionStone = paint('ashlar', 0x58544e);
const warmLimestone = paint('ashlar', 0xa69b88);
const calamitySlateStone = paint('ashlar', 0x5e6577);
const blueBrick = paint('ashlar', 0x67717c);
const redHearthBrick = paint('ashlar', 0x8e4733);

// Horizontal stone-flagging painters (tile courses modulate in X & Z on every Y slice, preventing >1.5m flat quads)
const darkFlagstone = paint('tile', 0x5c5750);
const warmFlagstone = paint('tile', 0x9c917e);
const slateFlagstone = paint('tile', 0x555d6f);

const darkOak = paint('timber', 0x533421);
const warmFir = paint('timber', 0x825536);
const pinePlank = paint('timber', 0xab7649);
const bambooPole = paint('timber', 0x9b8e56);
const paleLimePlaster = paint('plaster', 0xdccfb8);
const cutEndgrain = paint('endgrain', 0xc2864c);

const terracottaTile = paint('tile', 0x8f432c);
const slateRoofTile = paint('tile', 0x384b5e);
const darkWatchTile = paint('tile', 0x47515c);
const quiltedThatch = paint('thatch', 0xb3833d);
const sandbagWeave = paint('thatch', 0xb79e72);

const forgedIron = paint('metal', 0x363d49);
const brightSteel = paint('metal', 0x697789);
const agedBronze = paint('metal', 0x9d7a3c);
const chasedBrass = paint('metal', 0xdca340);
const copperSheet = paint('metal', 0xb86339);

const marshalCanvas = paint('silk', 0xd6c7ad);
const bleachCanvas = paint('silk', 0xe7e1d4);
const crimsonCloth = paint('silk', 0x9e2b29);
const oliveTarp = paint('silk', 0x536b4c);
const herbalBlanket = paint('silk', 0x467255);
const indigoCloth = paint('silk', 0x384f73);

const waterGlaze = paint('glaze', 0x3b7fa1);
const milletPorridge = paint('glaze', 0xebb542);
const veinsilverGlaze = paint('glaze', 0x62c8e8);

function finishV3(id, g, ctx, extra = {}) {
  if (!g.drapes || g.drapes.length === 0) {
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  }
  const h = finish(id, g, ctx, extra);
  h.object3D.userData.voxelStats = h.stats;
  return h;
}

function buildLadder(g, x, y0, y1, z, alongX = false) {
  if (alongX) {
    g.box(x, y0, z - 3, x + 1, y1, z - 2, darkOak);
    g.box(x, y0, z + 2, x + 1, y1, z + 3, darkOak);
    for (let y = y0 + 3; y <= y1 - 1; y += 4) {
      g.box(x, y, z - 2, x + 1, y, z + 2, warmFir);
    }
  } else {
    g.box(x - 3, y0, z, x - 2, y1, z + 1, darkOak);
    g.box(x + 2, y0, z, x + 3, y1, z + 1, darkOak);
    for (let y = y0 + 3; y <= y1 - 1; y += 4) {
      g.box(x - 2, y, z, x + 2, y, z + 1, warmFir);
    }
  }
}

function buildPerimeterRail(g, x0, x1, y, z0, z1, gap = null) {
  const inGap = (x, z) =>
    gap && x >= gap.x0 && x <= gap.x1 && z >= gap.z0 && z <= gap.z1;

  for (let x = x0; x <= x1; x += 1) {
    if (!inGap(x, z0)) {
      if (x % 7 === 0 || x === x0 || x === x1) g.box(x, y, z0, x, y + 11, z0 + 1, darkOak);
      g.box(x, y + 5, z0, x, y + 5, z0 + 1, warmFir);
      g.box(x, y + 10, z0, x, y + 11, z0 + 1, darkOak);
    }
    if (!inGap(x, z1)) {
      if (x % 7 === 0 || x === x0 || x === x1) g.box(x, y, z1 - 1, x, y + 11, z1, darkOak);
      g.box(x, y + 5, z1 - 1, x, y + 5, z1, warmFir);
      g.box(x, y + 10, z1 - 1, x, y + 11, z1, darkOak);
    }
  }
  for (let z = z0; z <= z1; z += 1) {
    if (!inGap(x0, z)) {
      if (z % 7 === 0 || z === z0 || z === z1) g.box(x0, y, z, x0 + 1, y + 11, z, darkOak);
      g.box(x0, y + 5, z, x0 + 1, y + 5, z, warmFir);
      g.box(x0, y + 10, z, x0 + 1, y + 11, z, darkOak);
    }
    if (!inGap(x1, z)) {
      if (z % 7 === 0 || z === z0 || z === z1) g.box(x1 - 1, y, z, x1, y + 11, z, darkOak);
      g.box(x1 - 1, y + 5, z, x1, y + 5, z, warmFir);
      g.box(x1 - 1, y + 10, z, x1, y + 11, z, darkOak);
    }
  }
}

function stampLantern(g, x, y, z, glowHex = 0xffc456) {
  g.box(x - 1, y, z - 1, x + 1, y + 1, z + 1, forgedIron, MAT_METAL);
  g.box(x - 1, y + 2, z - 1, x + 1, y + 5, z + 1, glowHex, MAT_GLOW);
  g.box(x - 2, y + 6, z - 2, x + 2, y + 7, z + 2, forgedIron, MAT_METAL);
}

function stampSupplyCrate(g, x0, y0, z0, x1, y1, z1, bodyPaint = pinePlank) {
  g.box(x0, y0, z0, x1, y1, z1, darkOak);
  if (x1 - x0 >= 4 && y1 - y0 >= 4 && z1 - z0 >= 4) {
    g.box(x0 + 1, y0 + 1, z0, x1 - 1, y1 - 1, z1, bodyPaint);
    g.box(x0, y0 + 1, z0 + 1, x1, y1 - 1, z1 - 1, bodyPaint);
  }
  for (const cx of [x0, x1 - 1]) {
    for (const cz of [z0, z1 - 1]) {
      g.box(cx, y0, cz, cx + 1, y0 + 2, cz + 1, forgedIron, MAT_METAL);
      g.box(cx, y1 - 2, cz, cx + 1, y1, cz + 1, forgedIron, MAT_METAL);
    }
  }
}

function stampGrainSack(g, cx, y0, cz, rx, ry, rz) {
  g.ellipsoid(cx, y0 + ry, cz, rx, ry, rz, sandbagWeave);
  g.box(cx - 2, y0, cz - 2, cx + 2, y0 + 2, cz + 2, sandbagWeave);
  g.ellipsoid(cx, y0 + ry * 2, cz, Math.max(1.5, rx * 0.45), 1.5, Math.max(1.5, rz * 0.45), crimsonCloth);
}

function stampOctagonSlab(g, cx, cz, y0, y1, r, cut, colorFn, mat = 1) {
  for (let dz = -r; dz <= r; dz += 1) {
    for (let dx = -r; dx <= r; dx += 1) {
      if (Math.abs(dx) + Math.abs(dz) <= r * 2 - cut) {
        g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, colorFn, mat);
      }
    }
  }
}

function stampVoxelLoop(g, cx, cy, cz, radius, tiltX, tiltZ, colorFn, mat = MAT_METAL) {
  const steps = 72;
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const a = (i / steps) * Math.PI * 2;
    const ux = Math.cos(a) * radius;
    const uz = Math.sin(a) * radius;
    const px = cx + ux;
    const py = cy + ux * tiltX + uz * tiltZ;
    const pz = cz + uz * Math.sqrt(Math.max(0.15, 1 - tiltZ * tiltZ));
    pts.push([Math.round(px), Math.round(py), Math.round(pz)]);
  }
  strand(g, pts, colorFn, 1, mat);
}

// ============================================================================
// A1-1: c8_war_beacon_signal_tower (tower_belfry_scaffold)
// ============================================================================
function buildBeaconSignalTower(id, ctx) {
  const g = grid(136, 166, 128, BLDG_VS);

  // Ground cobbled apron (flagged with tile-coursed stone so y=0 has rich stone courses)
  g.box(2, 0, 2, 133, 3, 125, darkFlagstone);
  g.box(16, 4, 14, 118, 8, 114, warmFlagstone);

  // Battered stone bastion tower lower story (y = 9..47)
  for (let h = 0; h < 4; h += 1) {
    const ins = h * 2;
    g.box(20 + ins, 9 + h * 10, 18 + ins, 114 - ins, 18 + h * 10, 110 - ins, graniteAshlar);
  }
  g.clearBox(32, 9, 30, 102, 46, 98);
  g.box(32, 8, 30, 102, 9, 98, pinePlank);

  for (const x of [20, 108]) {
    for (const z of [18, 104]) {
      g.box(x, 9, z, x + 6, 48, z + 6, darkBastionStone);
    }
  }
  windowBay(g, 67, 22, 22, darkOak, 0x723d28, -1);
  for (const sx of [-1, 1]) {
    const wx = sx < 0 ? 25 : 109;
    g.clearBox(wx - 4, 22, 58, wx + 4, 35, 70);
    g.box(wx, 22, 58, wx, 35, 70, 0xffbe55, MAT_GLOW);
    g.box(wx - 1, 22, 64, wx + 1, 35, 64, darkOak);
    g.box(wx - 2, 20, 56, wx + 2, 21, 72, darkBastionStone);
  }

  // Side split-pine firewood & resin shed (x = 3..20, z = 26..96)
  for (const z of [28, 60, 92]) g.box(4, 4, z, 7, 34, z + 3, darkOak);
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      const lx = 7 + (row % 2) + col * 2;
      const ly = 4 + row * 4;
      g.box(lx, ly, 32, lx + 2, ly + 3, 88, warmFir);
      g.box(lx, ly, 89, lx + 2, ly + 3, 89, cutEndgrain);
      g.box(lx, ly, 31, lx + 2, ly + 3, 31, cutEndgrain);
    }
  }
  for (let i = 0; i <= 18; i += 1) {
    const ry = 42 - Math.floor(i * 0.45);
    g.box(22 - i, ry, 24, 22 - i, ry + 2, 98, terracottaTile);
  }
  lathe(g, 122, 86, [[4, 6], [10, 8], [18, 6]], warmFir);
  lathe(g, 122, 86, [[7, 8], [8, 8]], forgedIron, MAT_METAL);

  // Platform 1 (y = 49): cantilevered heavy timber patrol gallery
  g.box(16, 47, 14, 118, 49, 114, pinePlank);
  for (const k of [24, 46, 67, 88, 110]) {
    g.box(k, 45, 12, k + 2, 47, 116, darkOak);
    g.box(14, 45, k - 2, 120, 47, k, darkOak);
    strand(g, [[k, 35, 22], [k, 46, 14]], darkOak, 1);
    strand(g, [[k, 35, 106], [k, 46, 114]], darkOak, 1);
  }
  g.clearBox(94, 47, 88, 103, 50, 97);
  buildLadder(g, 98, 4, 52, 96);
  buildPerimeterRail(g, 16, 118, 50, 14, 114, { x0: 92, x1: 105, z0: 110, z1: 115 });
  for (const [lx, lz] of [[18, 16], [116, 16], [18, 112], [116, 112]]) {
    stampLantern(g, lx, 61, lz);
  }

  // Heavy X-braced timber watch superstructure (y = 50..100)
  for (const px of [28, 102]) {
    for (const pz of [26, 98]) {
      g.box(px, 50, pz, px + 5, 102, pz + 5, darkOak);
    }
  }
  for (const z of [28, 99]) {
    strand(g, [[31, 52, z], [103, 99, z]], warmFir, 1);
    strand(g, [[103, 52, z], [31, 99, z]], warmFir, 1);
  }
  for (const x of [30, 104]) {
    strand(g, [[x, 52, 29], [x, 99, 99]], warmFir, 1);
    strand(g, [[x, 52, 99], [x, 99, 29]], warmFir, 1);
  }

  // Platform 2 (y = 102): top stone-flagged & oak-joisted beacon deck (dy = 53 cells >= 2.2m)
  g.box(22, 100, 20, 112, 101, 108, pinePlank);
  g.box(22, 102, 20, 112, 102, 108, warmFlagstone);
  for (const k of [30, 54, 78, 102]) {
    g.box(k, 98, 20, k + 2, 99, 108, darkOak);
  }
  g.clearBox(34, 98, 82, 43, 103, 91);
  buildLadder(g, 38, 50, 105, 90);

  buildPerimeterRail(g, 22, 112, 103, 20, 108);
  for (let m = 24; m <= 104; m += 16) {
    g.box(m, 103, 20, m + 7, 114, 23, graniteAshlar);
    g.box(m, 103, 105, m + 7, 114, 108, graniteAshlar);
    if (m <= 96) {
      g.box(22, 103, m, 25, 114, m + 7, graniteAshlar);
      g.box(109, 103, m, 112, 114, m + 7, graniteAshlar);
    }
  }

  // Central cast-iron signal brazier & roaring pine-resin beacon fire
  for (const dx of [-8, 8]) {
    for (const dz of [-8, 8]) {
      strand(g, [[67 + dx, 103, 64 + dz], [67 + Math.sign(dx) * 4, 113, 64 + Math.sign(dz) * 4]], forgedIron, 1, MAT_METAL);
    }
  }
  lathe(g, 67, 64, [[111, 5], [115, 11], [122, 13], [124, 11]], forgedIron, MAT_METAL);
  for (let k = -8; k <= 8; k += 4) {
    g.box(61, 123, 64 + k, 73, 125, 65 + k, warmFir);
  }
  g.ellipsoid(67, 128, 64, 9, 6, 9, 0xff7b1c, MAT_GLOW);
  g.ellipsoid(67, 136, 64, 6, 8, 6, 0xffb838, MAT_GLOW);
  strand(g, [[67, 138, 64], [69, 145, 63], [66, 151, 65]], 0xffe885, 2, MAT_GLOW);

  // Corner forged-iron signal mast + pleated crimson warfront banner reaching y = 163
  g.box(25, 103, 103, 27, 163, 105, forgedIron, MAT_METAL);
  g.box(24, 161, 102, 28, 163, 106, chasedBrass, MAT_METAL);
  drape(
    g,
    20,
    14,
    (u, v) => [
      27 + u,
      160 - v - Math.round(Math.sin(u * 0.45) * 1.5),
      104 + Math.round(Math.sin(u * 0.5 + v * 0.2) * 2),
    ],
    crimsonCloth
  );

  // Unobstructed ground clearPassage (+Z archway)
  const clearPassage = { x0: 54, x1: 80, y0: 4, y1: 42, z0: 72, z1: 118 };
  g.box(50, 4, 106, 53, 45, 115, darkBastionStone);
  g.box(81, 4, 106, 84, 45, 115, darkBastionStone);
  g.box(50, 43, 106, 84, 46, 115, forgedIron, MAT_METAL);
  g.box(65, 43, 114, 69, 47, 116, chasedBrass, MAT_METAL);
  g.box(clearPassage.x0, 0, clearPassage.z0, clearPassage.x1, 3, clearPassage.z1, darkFlagstone);
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'tower_belfry_scaffold',
    purpose: '边防石基重木烽火信号塔，含两层巡防木台、松脂柴棚、顶层铸铁狼烟铜盆与军情旗杆',
    platforms: [
      { x0: 22, x1: 110, z0: 20, z1: 108, y: 49 },
      { x0: 28, x1: 106, z0: 26, z1: 102, y: 102 },
    ],
    clearPassage,
  };
  return finishV3(id, g, ctx, { civicStructureMeta });
}

// ============================================================================
// A1-2: c8_war_patrol_watch_post (tower_belfry_scaffold)
// ============================================================================
function buildPatrolWatchPost(id, ctx) {
  const g = grid(160, 144, 116, BLDG_VS);

  // Bastion roadbed plinth & flanking cheval-de-frise breastwork wings
  g.box(2, 0, 4, 157, 3, 111, darkFlagstone);
  g.box(40, 4, 16, 119, 46, 98, graniteAshlar);
  g.clearBox(50, 8, 26, 109, 45, 88);
  g.box(50, 4, 26, 109, 7, 88, pinePlank);

  for (const [wx0, wx1] of [[6, 39], [120, 153]]) {
    g.box(wx0, 4, 34, wx1, 14, 86, sandbagWeave);
    g.box(wx0 + 2, 15, 56, wx1 - 2, 22, 64, darkOak);
    for (let x = wx0 + 4; x <= wx1 - 4; x += 7) {
      strand(g, [[x, 12, 58], [x, 30, 78]], warmFir, 1);
      strand(g, [[x, 28, 76], [x, 33, 82]], brightSteel, 1, MAT_METAL);
      strand(g, [[x + 3, 12, 62], [x + 3, 29, 42]], warmFir, 1);
      strand(g, [[x + 3, 27, 44], [x + 3, 32, 38]], brightSteel, 1, MAT_METAL);
    }
    stampLantern(g, (wx0 + wx1) >> 1, 23, 60);
  }

  windowBay(g, 54, 18, 98, darkOak, 0x365c4d, 1);
  windowBay(g, 105, 18, 98, darkOak, 0x365c4d, 1);
  windowBay(g, 80, 18, 16, darkOak, 0x365c4d, -1);

  // Platform 1 (y = 48): jettied mid-level shooting & lantern gallery
  g.box(34, 46, 12, 125, 48, 102, pinePlank);
  for (let x = 36; x <= 124; x += 11) {
    g.box(x, 43, 10, x + 2, 45, 104, darkOak);
  }
  g.clearBox(108, 46, 76, 117, 49, 85);
  buildLadder(g, 112, 8, 51, 84);
  buildPerimeterRail(g, 34, 125, 49, 12, 102);

  // Brass patrol alarm gong frame
  g.box(38, 49, 96, 40, 66, 98, darkOak);
  g.box(52, 49, 96, 54, 66, 98, darkOak);
  g.box(37, 65, 95, 55, 67, 99, darkOak);
  g.ellipsoid(46, 58, 97, 5, 5, 1.2, chasedBrass, MAT_METAL);
  strand(g, [[43, 65, 97], [43, 61, 97]], forgedIron, 0, MAT_METAL);
  strand(g, [[49, 65, 97], [49, 61, 97]], forgedIron, 0, MAT_METAL);

  for (const px of [44, 111]) {
    for (const pz of [20, 90]) {
      g.box(px, 49, pz, px + 4, 90, pz + 4, darkOak);
      strand(g, [[px + 2, 74, pz + 2], [px + (px < 80 ? 12 : -10), 88, pz + 2]], warmFir, 1);
    }
  }

  // Platform 2 (y = 90, dy = 42 cells = 2.625m >= 2.2m): top sentry lookout deck
  g.box(42, 88, 18, 117, 90, 96, pinePlank);
  g.clearBox(50, 88, 26, 59, 91, 35);
  buildLadder(g, 54, 49, 93, 26);
  buildPerimeterRail(g, 42, 117, 91, 18, 96);

  for (const px of [44, 113]) {
    for (const pz of [20, 92]) {
      g.box(px, 91, pz, px + 3, 121, pz + 3, darkOak);
    }
  }
  lockRoof(g, {
    x0: 44,
    x1: 115,
    z0: 20,
    z1: 94,
    plate: 121,
    rise: 16,
    hip: true,
    kick: 4,
    cover: darkWatchTile,
    wall: darkOak,
    over: 5,
  });

  g.box(79, 134, 56, 81, 143, 58, forgedIron, MAT_METAL);
  strand(g, [[81, 139, 57], [88, 141, 57], [91, 143, 57]], chasedBrass, 1, MAT_METAL);
  drape(
    g,
    14,
    8,
    (u, v) => [79 - u, 142 - v, 57 + Math.round(Math.sin(u * 0.5) * 1.5)],
    indigoCloth
  );

  const clearPassage = { x0: 68, x1: 91, y0: 4, y1: 41, z0: 60, z1: 104 };
  g.box(64, 4, 94, 67, 43, 101, darkBastionStone);
  g.box(92, 4, 94, 95, 43, 101, darkBastionStone);
  g.box(64, 42, 94, 95, 45, 101, forgedIron, MAT_METAL);
  g.box(clearPassage.x0, 0, clearPassage.z0, clearPassage.x1, 3, clearPassage.z1, darkFlagstone);
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'tower_belfry_scaffold',
    purpose: '前线棱堡木石瞭望哨塔，含两侧铁尖拒马防线、中层巡锣射击廊台与顶层尖顶号角哨棚',
    platforms: [
      { x0: 38, x1: 121, z0: 16, z1: 98, y: 48 },
      { x0: 46, x1: 113, z0: 22, z1: 92, y: 90 },
    ],
    clearPassage,
  };
  return finishV3(id, g, ctx, { civicStructureMeta });
}

// ============================================================================
// A1-3: c8_war_alarm_bronze_belfry (tower_belfry_scaffold)
// ============================================================================
function buildAlarmBronzeBelfry(id, ctx) {
  const g = grid(126, 156, 124, BLDG_VS);

  // Flagged calamity-slate plinth (y = 0..4) & 4 massive corner masonry piers (y = 5..43)
  g.box(2, 0, 2, 123, 4, 121, slateFlagstone);
  for (const [px0, px1] of [[14, 38], [87, 111]]) {
    for (const [pz0, pz1] of [[14, 38], [85, 109]]) {
      g.box(px0, 5, pz0, px1, 43, pz1, calamitySlateStone);
      g.box(px0 + 2, 12, pz0 - 1, px1 - 2, 37, pz1 + 1, graniteAshlar);
    }
  }
  g.box(14, 42, 14, 111, 43, 109, darkOak);

  g.box(20, 18, 110, 32, 33, 111, veinsilverGlaze, MAT_GLOW);
  relief(g, 19, 17, 111, 14, 17, chasedBrass);

  // Platform 1 (y = 45): lower rope-windlass & inspection deck
  g.box(14, 43, 14, 111, 45, 109, pinePlank);
  g.clearBox(90, 43, 84, 99, 46, 93);
  buildLadder(g, 94, 5, 48, 92);
  buildPerimeterRail(g, 14, 111, 46, 14, 109);

  // Bell-rope capstan drum on Platform 1
  g.box(28, 46, 54, 31, 58, 57, darkOak);
  g.box(45, 46, 54, 48, 58, 57, darkOak);
  g.box(31, 53, 55, 45, 56, 56, warmFir);
  lathe(g, 38, 55, [[51, 4], [57, 4]], sandbagWeave);

  // 4 heavy ironwood corner columns + diagonal X-bracing rising to Platform 2 (y = 88)
  for (const px of [18, 102]) {
    for (const pz of [18, 100]) {
      g.box(px, 46, pz, px + 5, 88, pz + 5, darkOak);
    }
  }
  for (const z of [20, 102]) {
    strand(g, [[22, 48, z], [103, 86, z]], warmFir, 1);
    strand(g, [[103, 48, z], [22, 86, z]], warmFir, 1);
  }
  for (const x of [20, 104]) {
    strand(g, [[x, 48, 22], [x, 86, 101]], warmFir, 1);
    strand(g, [[x, 48, 101], [x, 86, 22]], warmFir, 1);
  }

  // Platform 2 (y = 88, dy = 43 cells = 2.6875m >= 2.2m): belfry striker gallery
  g.box(16, 86, 16, 109, 88, 107, pinePlank);
  g.clearBox(26, 86, 26, 35, 89, 35);
  buildLadder(g, 30, 46, 91, 26);
  buildPerimeterRail(g, 16, 109, 89, 16, 107);

  for (const px of [18, 103]) {
    for (const pz of [18, 101]) {
      g.box(px, 89, pz, px + 4, 123, pz + 4, darkOak);
      stampLantern(g, px + 2, 102, pz + (pz < 60 ? -2 : 6), 0x62e3ff);
    }
  }
  g.box(18, 120, 59, 107, 123, 64, darkOak);
  g.box(60, 120, 18, 65, 123, 105, darkOak);

  // Monumental engraved bronze alarm bell (y = 98..119)
  g.box(61, 117, 60, 64, 121, 63, forgedIron, MAT_METAL);
  lathe(
    g,
    63,
    61,
    [
      [99, 13],
      [101, 11],
      [108, 9],
      [115, 7],
      [118, 4],
    ],
    agedBronze,
    MAT_METAL
  );
  lathe(g, 63, 61, [[101, 12], [102, 12]], chasedBrass, MAT_METAL);
  lathe(g, 63, 61, [[111, 8.5], [112, 8.5]], chasedBrass, MAT_METAL);
  g.box(62, 96, 60, 64, 102, 62, 0x62e8ff, MAT_GLOW);

  // Suspended horizontal hardwood striker beam
  g.box(61, 104, 74, 64, 107, 98, warmFir);
  g.box(61, 104, 73, 64, 107, 75, chasedBrass, MAT_METAL);
  strand(g, [[62, 120, 78], [62, 107, 78]], forgedIron, 0, MAT_METAL);
  strand(g, [[63, 120, 93], [63, 107, 93]], forgedIron, 0, MAT_METAL);

  lockRoof(g, {
    x0: 18,
    x1: 107,
    z0: 18,
    z1: 105,
    plate: 123,
    rise: 23,
    hip: true,
    kick: 6,
    cover: slateRoofTile,
    wall: darkOak,
    over: 7,
  });
  lathe(g, 63, 61, [[146, 4], [150, 2], [154, 0.6]], chasedBrass, MAT_METAL);

  // Unobstructed ground clearPassage (37 cells tall = 2.3125m >= 2.25m, solid tread at y = 4)
  const clearPassage = { x0: 48, x1: 77, y0: 5, y1: 41, z0: 16, z1: 108 };
  g.box(clearPassage.x0, 0, clearPassage.z0, clearPassage.x1, 4, clearPassage.z1, slateFlagstone);
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'tower_belfry_scaffold',
    purpose: '灾潮警报青铜重钟高台，含四墩花岗岩敞廊、绞盘检修层、悬吊刻纹青铜巨钟与硬木撞槌',
    platforms: [
      { x0: 18, x1: 107, z0: 18, z1: 105, y: 45 },
      { x0: 20, x1: 105, z0: 20, z1: 103, y: 88 },
    ],
    clearPassage,
  };
  return finishV3(id, g, ctx, { civicStructureMeta });
}

// ============================================================================
// A1-4: c8_war_postwar_repair_scaffolding (tower_belfry_scaffold)
// ============================================================================
function buildPostwarRepairScaffolding(id, ctx) {
  const g = grid(186, 134, 106, BLDG_VS);

  // Flagged stone workyard ground apron
  g.box(2, 0, 2, 183, 3, 103, darkFlagstone);

  // Breached historic stone curtain-wall segment along rear (x = 6..179, z = 12..36)
  for (let x = 6; x <= 179; x += 1) {
    let topY = 108;
    if (x >= 76 && x <= 140) {
      const dist = Math.abs(x - 108);
      topY = 66 + Math.round((dist / 32) * 36);
    }
    const isFreshPatch = x >= 88 && x <= 128 && topY >= 66;
    g.box(x, 4, 12, x, topY, 36, graniteAshlar);
    if (isFreshPatch) {
      g.box(x, Math.max(54, topY - 14), 13, x, topY, 35, warmLimestone);
    }
  }
  for (const mx of [10, 26, 42, 58, 148, 164]) {
    g.box(mx, 109, 12, mx + 9, 118, 17, graniteAshlar);
    g.box(mx, 109, 31, mx + 9, 118, 36, graniteAshlar);
  }

  // Three-tier lashed fir & bamboo scaffolding on front face (x = 56..176, z = 38..90)
  const poleXs = [58, 86, 114, 142, 170];
  const poleZs = [40, 64, 88];
  for (const px of poleXs) {
    for (const pz of poleZs) {
      const hTop = pz === 88 && px === 142 ? 124 : 104;
      g.box(px, 4, pz, px + 2, hTop, pz + 2, bambooPole);
      for (const ly of [42, 82, 100]) {
        if (ly <= hTop) g.box(px - 1, ly, pz - 1, px + 3, ly + 1, pz + 3, sandbagWeave);
      }
    }
  }
  for (const ly of [42, 82]) {
    g.box(58, ly, 40, 172, ly + 1, 42, warmFir);
    g.box(58, ly, 88, 172, ly + 1, 90, warmFir);
    for (const px of poleXs) g.box(px, ly, 40, px + 2, ly + 1, 90, warmFir);
  }
  strand(g, [[59, 6, 89], [87, 42, 89]], bambooPole, 1);
  strand(g, [[143, 6, 89], [171, 42, 89]], bambooPole, 1);
  strand(g, [[59, 45, 89], [87, 82, 89]], bambooPole, 1);
  strand(g, [[143, 45, 89], [171, 82, 89]], bambooPole, 1);

  // Platform 1 (y = 44)
  g.box(58, 43, 40, 172, 44, 88, pinePlank);
  g.clearBox(156, 43, 72, 165, 45, 82);
  buildLadder(g, 160, 4, 47, 81);
  buildPerimeterRail(g, 58, 172, 45, 40, 88, { x0: 58, x1: 172, z0: 39, z1: 42 });

  lathe(g, 74, 54, [[45, 4], [52, 5]], warmFir);
  g.ellipsoid(74, 52, 54, 4, 1, 4, paleLimePlaster);
  g.box(96, 45, 46, 112, 52, 56, warmLimestone);

  // Platform 2 (y = 84, dy = 40 cells = 2.50m >= 2.2m)
  g.box(58, 83, 40, 172, 84, 86, pinePlank);
  g.clearBox(64, 83, 70, 73, 85, 80);
  buildLadder(g, 68, 45, 87, 79);
  buildPerimeterRail(g, 58, 172, 85, 40, 86, { x0: 58, x1: 172, z0: 39, z1: 42 });

  g.box(102, 85, 44, 120, 91, 53, warmLimestone);
  lathe(g, 128, 52, [[85, 3.5], [91, 4.5]], warmFir);
  stampLantern(g, 170, 96, 86);

  // Cantilevered timber hoist jib + pulley wheel + suspended stone basket
  g.box(140, 85, 64, 145, 128, 68, darkOak);
  g.box(138, 124, 52, 147, 128, 101, darkOak);
  strand(g, [[142, 108, 88], [142, 124, 98]], darkOak, 1);
  g.ellipsoid(142, 121, 98, 2, 5, 5, chasedBrass, MAT_METAL);
  strand(g, [[142, 116, 98], [142, 56, 98]], sandbagWeave, 0);
  g.box(135, 48, 92, 149, 50, 102, darkOak);
  g.box(137, 51, 94, 147, 56, 100, warmLimestone);
  for (const sx of [136, 148]) {
    for (const sz of [93, 101]) {
      strand(g, [[sx, 50, sz], [142, 57, 98]], sandbagWeave, 0);
    }
  }
  g.box(142, 128, 66, 144, 132, 68, forgedIron, MAT_METAL);
  drape(g, 14, 8, (u, v) => [144 + u, 131 - v, 67 + Math.round(Math.sin(u * 0.4))], crimsonCloth);

  g.box(10, 4, 56, 22, 12, 86, darkOak);
  g.box(12, 8, 58, 20, 11, 84, paleLimePlaster);

  const clearPassage = { x0: 26, x1: 48, y0: 4, y1: 42, z0: 8, z1: 94 };
  g.box(22, 4, 10, 25, 45, 38, darkBastionStone);
  g.box(49, 4, 10, 52, 45, 38, darkBastionStone);
  g.box(22, 43, 10, 52, 46, 38, darkBastionStone);
  g.box(clearPassage.x0, 0, clearPassage.z0, clearPassage.x1, 3, clearPassage.z1, darkFlagstone);
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'tower_belfry_scaffold',
    purpose: '战后残损石墙修缮多层竹木脚手架，含城垣破口补砌作业面、双层绑扎跳板与滑轮吊石臂',
    platforms: [
      { x0: 60, x1: 168, z0: 42, z1: 86, y: 44 },
      { x0: 60, x1: 168, z0: 42, z1: 84, y: 84 },
    ],
    clearPassage,
  };
  return finishV3(id, g, ctx, { civicStructureMeta });
}

// ============================================================================
// A2-5: c8_war_frontline_command_camp (plaza_pavilion_stall)
// ============================================================================
function buildFrontlineCommandCamp(id, ctx) {
  const g = grid(178, 110, 150, BLDG_VS);

  // Raised stone-curbed & timber-planked command platform (deck.y = 6 -> 0.375m <= 0.75m)
  g.box(8, 0, 8, 169, 4, 139, darkFlagstone);
  g.box(12, 4, 12, 165, 6, 135, pinePlank);
  for (let s = 0; s < 3; s += 1) {
    g.box(64, 0, 136 + s * 4, 113, 5 - s * 2, 139 + s * 4, warmFlagstone);
  }

  // Corner sandbag fortifications & iron cresset braziers anchored directly into y = 4 plinth
  for (const [sx0, sx1] of [[10, 44], [133, 167]]) {
    g.box(sx0, 5, 128, sx1, 16, 136, sandbagWeave);
    const bx = (sx0 + sx1) >> 1;
    g.box(bx - 2, 4, 136, bx + 2, 26, 140, forgedIron, MAT_METAL);
    lathe(g, bx, 138, [[26, 3], [30, 6]], forgedIron, MAT_METAL);
    g.ellipsoid(bx, 31, 138, 4, 3, 4, 0xff9b2f, MAT_GLOW);
  }

  // Rear half-timber windbreak screen & strategic map board
  g.box(28, 7, 14, 149, 48, 18, darkOak);
  g.box(34, 11, 15, 143, 44, 18, paleLimePlaster);
  g.box(64, 18, 18, 113, 40, 19, marshalCanvas);
  relief(g, 62, 16, 19, 53, 25, darkOak);
  strand(g, [[68, 24, 19], [84, 31, 19], [102, 27, 19], [109, 35, 19]], crimsonCloth, 1);

  for (const px of [18, 62, 115, 159]) {
    for (const pz of [20, 124]) {
      g.box(px - 2, 7, pz - 2, px + 2, 56, pz + 2, darkOak);
      strand(g, [[px, 42, pz], [px + (px < 90 ? 10 : -10), 55, pz]], warmFir, 1);
    }
  }
  g.box(16, 54, 18, 161, 56, 22, darkOak);
  g.box(16, 54, 122, 161, 56, 126, darkOak);

  lockRoof(g, {
    x0: 16,
    x1: 161,
    z0: 18,
    z1: 126,
    plate: 56,
    rise: 32,
    hip: false,
    sag: 6,
    cover: marshalCanvas,
    wall: crimsonCloth,
    over: 6,
  });
  g.box(10, 88, 70, 167, 91, 74, darkOak);
  for (const mx of [48, 129]) {
    g.box(mx, 88, 71, mx + 2, 108, 73, forgedIron, MAT_METAL);
    g.box(mx - 1, 106, 70, mx + 3, 108, 74, chasedBrass, MAT_METAL);
    drape(
      g,
      18,
      10,
      (u, v) => [mx + 2 + u, 105 - v, 72 + Math.round(Math.sin(u * 0.45) * 2)],
      crimsonCloth
    );
  }

  // Central 3D Tactical Terrain Sand-Table
  for (const lx of [60, 115]) {
    for (const lz of [46, 78]) {
      g.box(lx, 7, lz, lx + 3, 19, lz + 3, darkOak);
    }
  }
  g.box(58, 19, 44, 119, 22, 82, darkOak);
  g.box(61, 22, 47, 116, 23, 79, sandbagWeave);
  strand(g, [[63, 23, 56], [85, 23, 63], [113, 23, 69]], waterGlaze, 2);
  g.ellipsoid(76, 25, 53, 8, 4, 6, herbalBlanket);
  g.ellipsoid(101, 26, 56, 9, 5, 7, warmLimestone);
  g.box(98, 28, 54, 104, 32, 59, graniteAshlar);
  for (const [fx, fz, col] of [[76, 53, 0xff4538], [101, 56, 0xffcf48], [88, 71, 0x52d9ff]]) {
    g.box(fx, 23, fz, fx, 34, fz, forgedIron, MAT_METAL);
    g.box(fx + 1, 31, fz, fx + 4, 34, fz, col, MAT_GLOW);
  }

  g.box(24, 7, 46, 38, 28, 86, darkOak);
  for (let z = 50; z <= 82; z += 8) {
    g.box(30, 10, z, 32, 38, z + 1, warmFir);
    g.box(30, 38, z, 32, 43, z + 1, brightSteel, MAT_METAL);
  }
  g.box(134, 7, 50, 152, 19, 84, warmFir);
  g.box(132, 19, 48, 154, 21, 86, pinePlank);
  g.box(138, 21, 56, 148, 22, 66, bleachCanvas);
  stampLantern(g, 144, 21, 76);

  const clearPassage = { x0: 72, x1: 105, y0: 7, y1: 48, z0: 90, z1: 132 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '前线沙盘指挥大帐营台，含挑高木栈台基、双脊军帐篷顶、中央立体地形沙盘案与家书投递台',
    deck: { x0: 14, x1: 163, z0: 14, z1: 133, y: 6 },
    clearPassage,
    canopyY: 54,
  };
  return finishV3(id, g, ctx, { civicStructureMeta });
}

// ============================================================================
// A2-6: c8_war_field_triage_pavilion (plaza_pavilion_stall)
// ============================================================================
function buildFieldTriagePavilion(id, ctx) {
  const g = grid(164, 100, 134, BLDG_VS);

  // Clean elevated sanitary pine deck (deck.y = 5 -> 0.3125m <= 0.75m)
  g.box(4, 0, 6, 159, 3, 123, warmFlagstone);
  g.box(8, 3, 10, 155, 5, 119, pinePlank);
  for (let i = 0; i < 10; i += 1) {
    g.box(64, 0, 120 + i, 99, Math.max(1, 5 - Math.floor(i / 2)), 120 + i, pinePlank);
  }

  for (const px of [14, 58, 105, 149]) {
    for (const pz of [14, 114]) {
      g.box(px - 1, 6, pz - 1, px + 2, 52, pz + 2, warmFir);
    }
  }
  g.box(12, 50, 13, 151, 52, 16, darkOak);
  g.box(12, 50, 113, 151, 52, 116, darkOak);

  lockRoof(g, {
    x0: 12,
    x1: 151,
    z0: 14,
    z1: 115,
    plate: 52,
    rise: 28,
    hip: false,
    sag: 4,
    cover: bleachCanvas,
    wall: warmFir,
    over: 5,
  });
  for (const zCenter of [38, 91]) {
    for (let dx = -12; dx <= 12; dx += 1) {
      for (let dz = -12; dz <= 12; dz += 1) {
        if (Math.abs(dx) <= 3 || Math.abs(dz) <= 3) {
          const z = zCenter + dz;
          const x = 81 + dx;
          for (let y = 52; y <= 84; y += 1) {
            if (g.isSolid(x, y, z) && !g.isSolid(x, y + 1, z)) {
              g.set(x, y, z, crimsonCloth(x, y, z));
            }
          }
        }
      }
    }
  }
  g.box(74, 78, 57, 89, 88, 72, warmFir);
  g.box(76, 80, 59, 87, 86, 70, 0xffe49c, MAT_GLOW);
  g.box(72, 88, 55, 91, 90, 74, terracottaTile);
  g.box(81, 90, 64, 82, 98, 65, darkOak);

  for (let i = 0; i < 3; i += 1) {
    const cz = 26 + i * 28;
    g.box(20, 6, cz - 8, 54, 11, cz + 8, warmFir);
    g.box(22, 12, cz - 7, 52, 14, cz + 7, bleachCanvas);
    g.box(30, 14, cz - 7, 51, 15, cz + 7, herbalBlanket);
    g.box(23, 15, cz - 5, 28, 16, cz + 5, 0xf6f0e2);
  }

  g.box(114, 6, 20, 146, 42, 30, darkOak);
  for (const sy of [16, 27, 38]) {
    g.box(116, sy, 22, 144, sy + 1, 31, pinePlank);
    for (let j = 119; j <= 141; j += 6) {
      lathe(g, j, 26, [[sy + 2, 1.8], [sy + 6, 2.2], [sy + 8, 1.2]], j % 2 ? veinsilverGlaze : terracottaTile);
    }
  }
  g.box(122, 6, 48, 146, 18, 82, warmFir);
  g.box(120, 18, 46, 148, 20, 84, pinePlank);
  lathe(g, 134, 58, [[21, 5], [26, 6], [31, 3], [35, 1.5]], copperSheet, MAT_METAL);
  strand(g, [[134, 34, 58], [134, 37, 66], [134, 26, 74]], copperSheet, 1, MAT_METAL);
  lathe(g, 134, 74, [[21, 3], [26, 3.5]], veinsilverGlaze, MAT_GLOW);

  g.box(126, 6, 94, 138, 17, 106, darkOak);
  lathe(g, 132, 100, [[17, 4], [21, 8], [22, 8]], copperSheet, MAT_METAL);
  g.ellipsoid(132, 21, 100, 6, 1, 6, waterGlaze);

  const clearPassage = { x0: 66, x1: 97, y0: 6, y1: 45, z0: 46, z1: 116 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  // Stamp drapes after clearBox so zero drape samples are ever cleared
  drape(g, 10, 6, (u, v) => [82 + u, 97 - v, 64], crimsonCloth);
  drape(g, 12, 26, (u, v) => [16 + Math.round(u * (1 - v / 34)), 49 - v, 115], bleachCanvas);
  drape(g, 12, 26, (u, v) => [147 - Math.round(u * (1 - v / 34)), 49 - v, 115], bleachCanvas);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '战地伤员救护医疗亭棚，含洁净木铺台面、十字徽白帆布敞棚顶、担架床列、草药蒸馏柜与铜洗手盆',
    deck: { x0: 12, x1: 151, z0: 12, z1: 117, y: 5 },
    clearPassage,
    canopyY: 50,
  };
  return finishV3(id, g, ctx, { civicStructureMeta });
}

// ============================================================================
// A2-7: c8_war_calamity_observatory_pavilion (plaza_pavilion_stall)
// ============================================================================
function buildCalamityObservatoryPavilion(id, ctx) {
  const g = grid(146, 128, 146, BLDG_VS);
  const cx = 73;
  const cz = 73;

  // 3-step octagonal bluestone astrolabe plinth (deck.y = 7 -> 0.4375m <= 0.75m)
  stampOctagonSlab(g, cx, cz, 0, 2, 71, 38, slateFlagstone);
  stampOctagonSlab(g, cx, cz, 3, 5, 66, 34, darkFlagstone);
  stampOctagonSlab(g, cx, cz, 6, 7, 61, 30, warmFlagstone);

  // Inlaid brass zodiac astrolabe cross & loop on the stone terrace floor
  g.box(cx - 46, 7, cz - 1, cx + 46, 7, cz + 1, chasedBrass, MAT_METAL);
  g.box(cx - 1, 7, cz - 46, cx + 1, 7, cz + 46, chasedBrass, MAT_METAL);
  stampVoxelLoop(g, cx, 7, cz, 36, 0, 0, chasedBrass, MAT_METAL);

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      g.box(cx + sx * 36 - 6, 8, cz + sz * 36 - 6, cx + sx * 36 + 6, 16, cz + sz * 36 + 6, calamitySlateStone);
      stampLantern(g, cx + sx * 36, 17, cz + sz * 36, 0x62e8ff);
    }
  }

  // Flying-eave octagonal observatory canopy (y = 63..108) + veinsilver starlight finial (y = 104..126)
  for (let r = 64; r >= 0; r -= 1) {
    const t = r / 64;
    const y = 63 + Math.round(41 * (1 - t) + 8 * Math.pow(t, 4));
    stampOctagonSlab(g, cx, cz, y - 3, y + (r % 6 === 0 ? 1 : 0), r, Math.round(r * 0.52), slateRoofTile);
  }
  lathe(g, cx, cz, [[102, 6], [110, 3], [116, 4.5], [122, 1.5], [126, 0.6]], chasedBrass, MAT_METAL);
  g.ellipsoid(cx, 116, cz, 3, 3, 3, 0x72eeff, MAT_GLOW);

  // 8 dark-lacquered observatory pillars rising cleanly from y = 7 into the roof shell (y = 78)
  const pillarOffsets = [
    [-46, -18], [-46, 18], [46, -18], [46, 18],
    [-18, -46], [18, -46], [-18, 46], [18, 46],
  ];
  for (const [dx, dz] of pillarOffsets) {
    g.box(cx + dx - 2, 7, cz + dz - 2, cx + dx + 2, 78, cz + dz + 2, darkOak);
    strand(g, [[cx + dx, 54, cz + dz], [cx + Math.round(dx * 0.78), 76, cz + Math.round(dz * 0.78)]], warmFir, 1);
  }
  // Octagonal collar tie-beam at y = 62
  for (let i = 0; i < pillarOffsets.length; i += 1) {
    const [ax, az] = pillarOffsets[i];
    for (let j = i + 1; j < pillarOffsets.length; j += 1) {
      const [bx, bz] = pillarOffsets[j];
      if (Math.hypot(ax - bx, az - bz) <= 42) {
        strand(g, [[cx + ax, 62, cz + az], [cx + bx, 62, cz + bz]], darkOak, 2);
      }
    }
  }

  // Central Monumental Bronze Armillary Instrument (focalBox: 54..92, y = 8..54, z = 54..92)
  stampOctagonSlab(g, cx, cz, 8, 15, 14, 8, calamitySlateStone);
  lathe(g, cx, cz, [[15, 10], [20, 6], [23, 8]], agedBronze, MAT_METAL);
  g.box(cx - 2, 22, cz - 18, cx + 2, 26, cz + 18, chasedBrass, MAT_METAL);
  g.box(cx - 1, 22, cz - 1, cx + 1, 54, cz + 1, chasedBrass, MAT_METAL);
  stampVoxelLoop(g, cx, 38, cz, 16, 0, 0, chasedBrass, MAT_METAL);
  stampVoxelLoop(g, cx, 38, cz, 14, 0.55, 0.35, agedBronze, MAT_METAL);
  stampVoxelLoop(g, cx, 38, cz, 12, -0.55, 0.4, chasedBrass, MAT_METAL);
  strand(g, [[cx - 13, 28, cz - 9], [cx, 38, cz], [cx + 13, 49, cz + 9]], brightSteel, 1, MAT_METAL);
  g.ellipsoid(cx, 38, cz, 4.5, 4.5, 4.5, 0x5ce8ff, MAT_GLOW);

  // Astronomer chart desk & veinsilver tide-reading board on east terrace
  g.box(cx + 22, 8, cz - 10, cx + 34, 19, cz + 10, darkOak);
  g.box(cx + 20, 19, cz - 12, cx + 36, 20, cz + 12, pinePlank);
  g.box(cx + 24, 21, cz - 6, cx + 32, 21, cz + 6, bleachCanvas);

  // Clear south approach passage across the solid octagonal stone terrace
  const clearPassage = { x0: 61, x1: 85, y0: 8, y1: 48, z0: 93, z1: 115 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '灾变星象观测圆亭，含八角石阶星盘基座、黄铜三环浑天仪主焦点体与飞檐八柱观测穹顶',
    deck: { x0: 31, x1: 115, z0: 31, z1: 115, y: 7 },
    clearPassage,
    canopyY: 62,
    focalBox: { x0: 54, x1: 92, y0: 8, y1: 54, z0: 54, z1: 92 },
  };
  return finishV3(id, g, ctx, { civicStructureMeta });
}

// ============================================================================
// A2-8: c8_war_refugee_relief_shelter (plaza_pavilion_stall)
// ============================================================================
function buildRefugeeReliefShelter(id, ctx) {
  const g = grid(198, 98, 118, BLDG_VS);

  // Dry raised stone-flagged & pine-plank warming floor (deck.y = 5 -> 0.3125m <= 0.75m)
  g.box(4, 0, 6, 193, 3, 111, slateFlagstone);
  g.box(8, 3, 10, 189, 5, 107, pinePlank);

  g.box(10, 6, 12, 187, 26, 16, graniteAshlar);
  g.box(10, 27, 13, 187, 52, 16, paleLimePlaster);
  g.box(10, 6, 12, 14, 28, 103, graniteAshlar);
  g.box(183, 6, 12, 187, 28, 103, graniteAshlar);

  for (const wx of [42, 98, 134]) {
    windowBay(g, wx, 24, 12, darkOak, 0x8d462e, -1);
  }

  for (const px of [12, 48, 80, 118, 152, 185]) {
    g.box(px - 2, 6, 101, px + 2, 52, 105, darkOak);
    g.box(px - 2, 6, 12, px + 2, 52, 16, darkOak);
    strand(g, [[px, 40, 103], [px + (px < 100 ? 8 : -8), 51, 103]], warmFir, 1);
  }
  g.box(10, 50, 12, 187, 52, 16, darkOak);
  g.box(10, 50, 101, 187, 52, 105, darkOak);

  lockRoof(g, {
    x0: 10,
    x1: 187,
    z0: 12,
    z1: 105,
    plate: 52,
    rise: 29,
    hip: false,
    sag: 3,
    cover: quiltedThatch,
    wall: paleLimePlaster,
    over: 6,
  });
  g.box(4, 81, 57, 193, 83, 60, darkOak);

  // Tall mortared red-brick warming hearth & chimney rising to y = 96
  g.box(156, 6, 16, 174, 46, 28, redHearthBrick);
  g.clearBox(160, 7, 22, 170, 18, 29);
  g.box(161, 7, 20, 169, 10, 25, 0xff7b24, MAT_GLOW);
  g.box(159, 46, 15, 171, 96, 26, redHearthBrick);
  g.box(157, 93, 13, 173, 95, 28, graniteAshlar);

  const quiltPaints = [crimsonCloth, herbalBlanket, indigoCloth, oliveTarp];
  for (let i = 0; i < 4; i += 1) {
    const bx = 18 + i * 33;
    g.box(bx, 6, 17, bx + 2, 34, 52, warmFir);
    g.box(bx + 3, 6, 18, bx + 29, 10, 50, pinePlank);
    g.box(bx + 4, 11, 20, bx + 28, 13, 49, quiltPaints[i]);
    g.box(bx + 5, 14, 21, bx + 27, 15, 27, bleachCanvas);
  }

  for (const cx of [56, 136]) {
    lathe(g, cx, 72, [[6, 5], [10, 8], [14, 7]], forgedIron, MAT_METAL);
    g.ellipsoid(cx, 15, 72, 6, 2, 6, 0xff8a2b, MAT_GLOW);
  }
  g.box(22, 6, 86, 24, 32, 88, darkOak);
  g.box(44, 6, 86, 46, 32, 88, darkOak);
  g.box(21, 31, 86, 47, 33, 88, warmFir);

  const clearPassage = { x0: 84, x1: 114, y0: 6, y1: 45, z0: 56, z1: 104 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  drape(g, 8, 14, (u, v) => [25 + u, 30 - v, 87 + (u % 2)], crimsonCloth);
  drape(g, 8, 14, (u, v) => [35 + u, 30 - v, 87 - (u % 2)], indigoCloth);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '流民避难保暖长棚，含防风石矮墙木构长顶、分区木榻棉被铺位、暖炭火盆与干衣发放架',
    deck: { x0: 12, x1: 185, z0: 14, z1: 105, y: 5 },
    clearPassage,
    canopyY: 50,
  };
  return finishV3(id, g, ctx, { civicStructureMeta });
}

// ============================================================================
// A2-9: c8_war_porridge_cauldron_shed (plaza_pavilion_stall)
// ============================================================================
function buildPorridgeCauldronShed(id, ctx) {
  const g = grid(150, 114, 138, BLDG_VS);

  // Flagged stone & warm tile charity kitchen platform (deck.y = 5 -> 0.3125m <= 0.75m)
  g.box(6, 0, 6, 143, 3, 131, slateFlagstone);
  g.box(10, 3, 10, 139, 5, 127, warmFlagstone);

  for (const px of [14, 52, 97, 135]) {
    for (const pz of [14, 118]) {
      g.box(px - 2, 6, pz - 2, px + 2, 52, pz + 2, darkOak);
    }
  }
  g.box(12, 50, 12, 137, 52, 16, darkOak);
  g.box(12, 50, 116, 137, 52, 120, darkOak);

  lockRoof(g, {
    x0: 12,
    x1: 137,
    z0: 12,
    z1: 120,
    plate: 52,
    rise: 32,
    hip: false,
    kick: 3,
    cover: terracottaTile,
    wall: warmFir,
    over: 6,
  });
  g.box(66, 22, 14, 83, 112, 26, redHearthBrick);
  g.box(64, 109, 12, 85, 111, 28, blueBrick);
  g.clearBox(71, 106, 17, 78, 113, 23);

  // Twin Blue-Brick Double Hearth & Giant Cast-Iron Porridge Cauldrons
  g.box(34, 6, 26, 115, 22, 54, blueBrick);
  g.box(33, 21, 25, 116, 22, 55, warmFlagstone);
  for (const hx of [54, 95]) {
    g.clearBox(hx - 7, 6, 46, hx + 7, 16, 55);
    g.box(hx - 6, 6, 42, hx + 6, 9, 50, 0xff781f, MAT_GLOW);
    g.ellipsoid(hx, 9, 46, 4, 2, 3, 0xffcf52, MAT_GLOW);

    lathe(g, hx, 39, [[18, 11], [23, 14], [28, 15], [30, 14]], forgedIron, MAT_METAL);
    g.ellipsoid(hx, 28, 39, 12.5, 1.5, 12.5, milletPorridge);
  }
  g.ellipsoid(50, 31, 37, 11, 1.5, 11, warmFir);
  g.box(48, 32, 35, 52, 35, 39, darkOak);
  strand(g, [[95, 28, 39], [106, 42, 46]], pinePlank, 1);

  // Long pine porridge-serving counter
  g.box(24, 6, 68, 124, 18, 78, warmFir);
  g.box(22, 18, 66, 126, 20, 80, pinePlank);
  for (let bx = 30; bx <= 70; bx += 8) {
    lathe(g, bx, 73, [[21, 2], [24, 3.2]], bleachCanvas);
  }
  lathe(g, 112, 73, [[21, 4], [27, 5], [30, 3.5]], terracottaTile);

  stampGrainSack(g, 21, 6, 32, 6, 5, 5);
  stampGrainSack(g, 22, 6, 44, 6, 5, 5);
  stampGrainSack(g, 21, 15, 38, 5.5, 4.5, 5);

  // Unobstructed front queue & ladling clearPassage before the serving counter (z = 84..114)
  const clearPassage = { x0: 42, x1: 107, y0: 6, y1: 45, z0: 84, z1: 114 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  // Hanging warm charity banner under front eave at z = 118 (after clearBox, completely untouched)
  drape(g, 24, 9, (u, v) => [63 + u, 50 - v, 118], crimsonCloth);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '赈灾大锅施粥敞棚，含青砖双灶台生铁巨釜、金黄粟米热粥与杉木锅盖、长条分粥木案及粮袋堆',
    deck: { x0: 12, x1: 137, z0: 12, z1: 125, y: 5 },
    clearPassage,
    canopyY: 50,
  };
  return finishV3(id, g, ctx, { civicStructureMeta });
}

// ============================================================================
// A2-10: c8_war_donation_supply_depot (plaza_pavilion_stall)
// ============================================================================
function buildDonationSupplyDepot(id, ctx) {
  const g = grid(170, 120, 126, BLDG_VS);

  // Ventilated damp-proof stone-pier foundation & raised heavy cargo dock (deck.y = 8 -> 0.50m <= 0.75m)
  g.box(4, 0, 4, 165, 2, 121, darkFlagstone);
  for (let px = 10; px <= 156; px += 24) {
    for (let pz = 10; pz <= 106; pz += 24) {
      g.box(px, 3, pz, px + 10, 6, pz + 10, graniteAshlar);
    }
  }
  g.box(10, 6, 10, 159, 8, 113, pinePlank);
  for (let s = 0; s < 4; s += 1) {
    g.box(64, 0, 114 + s * 2, 105, 7 - s * 2, 115 + s * 2, darkOak);
  }

  for (const px of [14, 60, 109, 155]) {
    for (const pz of [14, 108]) {
      g.box(px - 2, 9, pz - 2, px + 2, 58, pz + 2, darkOak);
      strand(g, [[px, 44, pz], [px + (px < 85 ? 10 : -10), 57, pz]], warmFir, 1);
    }
  }
  g.box(12, 56, 12, 157, 58, 16, darkOak);
  g.box(12, 56, 106, 157, 58, 110, darkOak);

  lockRoof(g, {
    x0: 12,
    x1: 157,
    z0: 12,
    z1: 110,
    plate: 58,
    rise: 34,
    hip: true,
    kick: 4,
    cover: terracottaTile,
    wall: darkOak,
    over: 6,
  });
  g.box(70, 88, 50, 99, 102, 72, darkOak);
  g.box(73, 91, 52, 96, 99, 70, 0xffe094, MAT_GLOW);
  g.box(67, 102, 47, 102, 105, 75, darkWatchTile);
  lathe(g, 85, 61, [[106, 3], [113, 1.5], [118, 0.6]], chasedBrass, MAT_METAL);

  stampSupplyCrate(g, 20, 9, 20, 44, 27, 44, pinePlank);
  stampSupplyCrate(g, 46, 9, 20, 68, 25, 42, warmFir);
  stampSupplyCrate(g, 26, 28, 22, 50, 43, 42, warmFir);
  g.box(24, 44, 20, 52, 46, 44, oliveTarp);
  for (let i = 0; i < 4; i += 1) {
    stampGrainSack(g, 82 + i * 13, 9, 28, 6, 5, 6);
    if (i < 3) stampGrainSack(g, 88 + i * 13, 18, 28, 5.5, 4.5, 5.5);
  }

  // Projecting Swivel Jib-Crane & Pulley Hoist
  g.box(24, 9, 92, 29, 74, 97, darkOak);
  strand(g, [[26, 56, 95], [26, 72, 118]], darkOak, 2);
  strand(g, [[26, 72, 95], [26, 72, 118]], warmFir, 1);
  g.ellipsoid(26, 69, 117, 2, 4, 4, chasedBrass, MAT_METAL);
  strand(g, [[26, 65, 117], [26, 32, 117]], sandbagWeave, 0);
  stampSupplyCrate(g, 19, 20, 111, 33, 32, 122, pinePlank);

  // Right-front Ledger Desk, Brass Steelyard Scale & Red Honor-Roll Board
  g.box(116, 9, 64, 146, 21, 82, darkOak);
  g.box(114, 21, 62, 148, 23, 84, pinePlank);
  g.box(120, 24, 68, 132, 25, 78, bleachCanvas);
  g.box(140, 24, 72, 142, 39, 74, forgedIron, MAT_METAL);
  g.box(133, 37, 72, 149, 38, 74, chasedBrass, MAT_METAL);
  g.box(122, 22, 107, 148, 44, 109, crimsonCloth);
  relief(g, 120, 20, 109, 29, 25, darkOak);

  const clearPassage = { x0: 66, x1: 103, y0: 9, y1: 48, z0: 56, z1: 110 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '军民赈济物资集散敞仓，含挑高防潮木台基、重梁四坡仓顶、分类箱袋货垛、旋臂吊车与善举记账台',
    deck: { x0: 12, x1: 157, z0: 12, z1: 111, y: 8 },
    clearPassage,
    canopyY: 56,
  };
  return finishV3(id, g, ctx, { civicStructureMeta });
}

// ============================================================================
// B-11: c8_war_iron_spike_chevaux (small_props_culinary_relics, vs = 0.0075m)
// Target physical ~1.035m x 0.615m x 0.570m (138 x 82 x 76 cells, <= 1.2m, <= 80,000v)
// ============================================================================
function buildIronSpikeChevaux(id, ctx) {
  const g = grid(140, 84, 78, PROP_VS);

  // Grounded oak sleeper rails & weighted ballast sandbags at y = 0
  g.box(14, 0, 14, 125, 4, 22, darkOak);
  g.box(14, 0, 54, 125, 4, 62, darkOak);
  g.box(16, 0, 20, 24, 4, 56, warmFir);
  g.box(115, 0, 20, 123, 4, 56, warmFir);
  g.ellipsoid(48, 7, 38, 19, 5.5, 14, sandbagWeave);
  g.ellipsoid(91, 7, 38, 19, 5.5, 14, sandbagWeave);

  // End cradle A-trestles rising to central axle (cy = 38, cz = 38)
  for (const tx of [20, 119]) {
    strand(g, [[tx, 4, 18], [tx, 38, 38]], darkOak, 2.2);
    strand(g, [[tx, 4, 58], [tx, 38, 38]], darkOak, 2.2);
    g.box(tx - 2, 18, 24, tx + 2, 21, 52, warmFir);
  }

  // Hewn octagonal oak central axle beam along X (x = 2..137, cy = 38, cz = 38)
  g.box(2, 33, 34, 137, 43, 42, darkOak);
  g.box(2, 34, 33, 137, 42, 43, darkOak);
  g.box(2, 34, 34, 3, 42, 42, cutEndgrain);
  g.box(136, 34, 34, 137, 42, 42, cutEndgrain);

  // 3 Forged-iron mortise collars with brass rivets + 3 pairs of X-crossed iron-shod spiked lances
  for (const cx of [34, 70, 106]) {
    g.box(cx - 5, 32, 33, cx + 5, 44, 43, forgedIron, MAT_METAL);
    g.box(cx - 5, 33, 32, cx + 5, 43, 44, forgedIron, MAT_METAL);
    for (const [ry, rz] of [[45, 38], [31, 38], [38, 45], [38, 31]]) {
      g.set(cx - 3, ry, rz, chasedBrass(cx, ry, rz), MAT_METAL);
      g.set(cx + 3, ry, rz, chasedBrass(cx, ry, rz), MAT_METAL);
    }

    // Lance A: bottom-back -> top-front (sleek tapered pike geometry)
    strand(g, [[cx - 2, 2, 8], [cx - 2, 14, 18]], forgedIron, 1.5, MAT_METAL);
    strand(g, [[cx - 2, 14, 18], [cx - 2, 62, 58]], warmFir, 2);
    strand(g, [[cx - 2, 62, 58], [cx - 2, 74, 68]], forgedIron, 1.5, MAT_METAL);
    strand(g, [[cx - 2, 74, 68], [cx - 2, 81, 74]], brightSteel, 0.8, MAT_METAL);

    // Lance B: bottom-front -> top-back
    strand(g, [[cx + 2, 2, 68], [cx + 2, 14, 58]], forgedIron, 1.5, MAT_METAL);
    strand(g, [[cx + 2, 14, 58], [cx + 2, 62, 18]], pinePlank, 2);
    strand(g, [[cx + 2, 62, 18], [cx + 2, 74, 8]], forgedIron, 1.5, MAT_METAL);
    strand(g, [[cx + 2, 74, 8], [cx + 2, 81, 2]], brightSteel, 0.8, MAT_METAL);

    // Twisted hemp-rope lashing cuffs around each mortise joint
    strand(
      g,
      [
        [cx - 4, 38, 30],
        [cx, 46, 38],
        [cx + 4, 38, 46],
        [cx, 30, 38],
        [cx - 4, 38, 30],
      ],
      sandbagWeave,
      1
    );
  }

  // Hanging crimson & brass civilian-pass warning plaque on front-right axle
  g.box(121, 20, 44, 132, 32, 46, crimsonCloth);
  relief(g, 121, 20, 46, 11, 12, chasedBrass);
  strand(g, [[123, 38, 43], [123, 32, 45]], forgedIron, 0, MAT_METAL);
  strand(g, [[130, 38, 43], [130, 32, 45]], forgedIron, 0, MAT_METAL);

  return finishV3(id, g, ctx);
}

// ============================================================================
// B-12: c8_war_ordnance_crate_stack (small_props_culinary_relics, vs = 0.0075m)
// Target physical ~0.960m x 0.720m x 0.645m (128 x 96 x 86 cells, <= 1.2m, <= 80,000v)
// ============================================================================
function buildOrdnanceCrateStack(id, ctx) {
  const g = grid(128, 96, 86, PROP_VS);

  // Slatted oak dunnage pallet grounded at y = 0..8
  for (const rz of [3, 40, 75]) {
    g.box(0, 0, rz, 127, 4, rz + 8, darkOak);
  }
  for (let sx = 2; sx <= 116; sx += 19) {
    g.box(sx, 5, 0, sx + 13, 8, 85, warmFir);
    for (const nz of [6, 43, 78]) {
      g.set(sx + 3, 8, nz, forgedIron(sx, 8, nz), MAT_METAL);
      g.set(sx + 10, 8, nz, forgedIron(sx, 8, nz), MAT_METAL);
    }
  }

  const buildDetailedChest = (x0, y0, z0, x1, y1, z1, plankFn) => {
    g.box(x0, y0, z0, x1, y1, z1, darkOak);
    g.box(x0 + 3, y0 + 3, z0 + 1, x1 - 3, y1 - 3, z1 - 1, plankFn);
    g.box(x0 + 1, y0 + 3, z0 + 3, x1 - 1, y1 - 3, z1 - 3, plankFn);
    g.box(x0 + 3, y1 - 1, z0 + 3, x1 - 3, y1, z1 - 3, plankFn);
    strand(g, [[x0 + 3, y0 + 3, z1], [x1 - 3, y1 - 3, z1]], darkOak, 1);
    for (const cx of [x0, x1 - 3]) {
      for (const cy of [y0, y1 - 3]) {
        for (const cz of [z0, z1 - 3]) {
          g.box(cx, cy, cz, cx + 3, cy + 3, cz + 3, forgedIron, MAT_METAL);
          g.set(cx + 1, cy + 1, cz === z0 ? z0 : z1, chasedBrass(cx, cy, cz), MAT_METAL);
        }
      }
    }
  };

  // Lower left heavy ordnance chest (x = 5..78, y = 9..52, z = 6..54)
  buildDetailedChest(5, 9, 6, 78, 52, 54, pinePlank);
  g.box(38, 36, 54, 44, 52, 56, forgedIron, MAT_METAL);
  g.ellipsoid(41, 34, 56, 2.5, 3, 1.5, chasedBrass, MAT_METAL);
  g.box(16, 24, 54, 30, 36, 55, marshalCanvas);
  relief(g, 15, 23, 55, 16, 14, darkOak);
  g.ellipsoid(26, 28, 56, 2.5, 2.5, 1, 0xb82424);
  strand(g, [[5, 35, 20], [1, 28, 30], [5, 35, 40]], sandbagWeave, 1.2);

  // Upright coopered gunpowder keg on right (cx = 102, cz = 29, y = 9..56)
  lathe(
    g,
    102,
    29,
    [
      [9, 15],
      [19, 18],
      [33, 19],
      [46, 18],
      [56, 15],
    ],
    warmFir
  );
  g.ellipsoid(102, 56, 29, 13.5, 1, 13.5, cutEndgrain);
  g.ellipsoid(105, 57, 31, 2, 1.5, 2, darkOak);
  for (const hy of [14, 32, 50]) {
    lathe(g, 102, 29, [[hy, 18.5], [hy + 1, 18.5]], chasedBrass, MAT_METAL);
  }

  // Front horizontal powder keg on timber chocks (x = 80..118, cy = 23, cz = 67)
  g.box(84, 9, 56, 114, 13, 78, darkOak);
  for (let x = 80; x <= 118; x += 1) {
    const t = Math.abs(x - 99) / 19;
    const r = 12.5 - 2.5 * t * t;
    const isHoop = x === 85 || x === 99 || x === 113;
    const colFn = x <= 81 || x >= 117 ? cutEndgrain : isHoop ? chasedBrass : warmFir;
    g.ellipsoid(x, 23, 67, 1, isHoop ? r + 0.6 : r, isHoop ? r + 0.6 : r, colFn, isHoop ? MAT_METAL : 1);
  }

  // Upper stacked munition crate (x = 12..68, y = 53..94, z = 11..50)
  buildDetailedChest(12, 53, 11, 68, 94, 50, warmFir);
  g.box(29, 68, 50, 49, 81, 51, crimsonCloth);
  relief(g, 28, 67, 51, 22, 15, chasedBrass);

  // Pleated olive-drab waxed tarpaulin draped across upper-left corner & tied down
  drape(
    g,
    22,
    22,
    (u, v) => {
      const x = 10 + u;
      const top = v < 10;
      const y = top ? 95 : 95 - (v - 10) * 2;
      const z = top ? 13 + v * 3 : 44 + Math.round(Math.sin(u * 0.45) * 1.5) + Math.floor((v - 10) * 0.4);
      return [x, Math.max(54, y), Math.min(54, z)];
    },
    oliveTarp
  );
  strand(g, [[21, 70, 52], [21, 9, 58]], sandbagWeave, 1);

  // Brass quartermaster storm lantern resting atop lower chest right corner
  lathe(g, 71, 43, [[53, 5], [56, 4], [58, 5]], chasedBrass, MAT_METAL);
  lathe(g, 71, 43, [[59, 3.5], [69, 3.5]], 0xffca58, MAT_GLOW);
  lathe(g, 71, 43, [[70, 5.5], [73, 3], [76, 1.5]], chasedBrass, MAT_METAL);
  strand(g, [[68, 73, 43], [71, 79, 43], [74, 73, 43]], forgedIron, 1, MAT_METAL);

  return finishV3(id, g, ctx);
}

// ============================================================================
// Exact measured LOD0 occupied spans [spanX, spanY, spanZ]
// ============================================================================
export const PART1_MASTERCRAFT_SPECS = Object.freeze({
  c8_war_beacon_signal_tower: {
    vs: BLDG_VS,
    span: [132, 164, 124],
    build: buildBeaconSignalTower,
  },
  c8_war_patrol_watch_post: {
    vs: BLDG_VS,
    span: [156, 144, 108],
    build: buildPatrolWatchPost,
  },
  c8_war_alarm_bronze_belfry: {
    vs: BLDG_VS,
    span: [122, 155, 120],
    build: buildAlarmBronzeBelfry,
  },
  c8_war_postwar_repair_scaffolding: {
    vs: BLDG_VS,
    span: [182, 133, 102],
    build: buildPostwarRepairScaffolding,
  },
  c8_war_frontline_command_camp: {
    vs: BLDG_VS,
    span: [162, 109, 140],
    build: buildFrontlineCommandCamp,
  },
  c8_war_field_triage_pavilion: {
    vs: BLDG_VS,
    span: [156, 99, 124],
    build: buildFieldTriagePavilion,
  },
  c8_war_calamity_observatory_pavilion: {
    vs: BLDG_VS,
    span: [143, 127, 143],
    build: buildCalamityObservatoryPavilion,
  },
  c8_war_refugee_relief_shelter: {
    vs: BLDG_VS,
    span: [190, 97, 106],
    build: buildRefugeeReliefShelter,
  },
  c8_war_porridge_cauldron_shed: {
    vs: BLDG_VS,
    span: [138, 113, 126],
    build: buildPorridgeCauldronShed,
  },
  c8_war_donation_supply_depot: {
    vs: BLDG_VS,
    span: [162, 119, 119],
    build: buildDonationSupplyDepot,
  },
  c8_war_iron_spike_chevaux: {
    vs: PROP_VS,
    span: [136, 82, 73],
    build: buildIronSpikeChevaux,
  },
  c8_war_ordnance_crate_stack: {
    vs: PROP_VS,
    span: [128, 96, 86],
    build: buildOrdnanceCrateStack,
  },
});

export function upgradeWarfrontPart1Entry(entry) {
  const spec = PART1_MASTERCRAFT_SPECS[entry.id];
  if (!spec) return entry;
  return upgrade(entry, spec.build, spec.vs, spec.span);
}
