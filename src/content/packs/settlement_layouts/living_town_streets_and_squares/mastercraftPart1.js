/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 01 (Carbon-04) — Part 1/2 Mastercraft Sculptures for
 * `pack_c8_living_town_streets_and_squares` (12 civic architectural structures + 2 small street props).
 *
 * Strict compliance:
 * - Zero top-level Three.js allocations, zero smooth primitives, zero emoji, zero spaced middle-dots
 * - Pure VoxelV3SurfaceCraft kernel (grid, paint, strand, drape, lathe, relief, windowBay, lockRoof, finish, upgrade)
 * - 12 unique civic architectural silhouettes (0.0625m pitch, >= 120x90x96, >= 24 tones, zero FLAT_PATCH > 1.5m)
 * - 2 fine micro-voxel street props (0.007m pitch, <= 1.20m max dimension, >= 16 tones, <= 3 DC)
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

const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_lamp';
const MAT_WATER = 'water_glaze';

const bluestone = paint('ashlar', 0x67727e);
const darkGranite = paint('ashlar', 0x48505a);
const paleAshlar = paint('ashlar', 0xc2b8a6);
const warmSandstone = paint('ashlar', 0xc9a87c);
const redBrick = paint('ashlar', 0x994d38);
const blueBrick = paint('ashlar', 0x566473);
const limePlaster = paint('plaster', 0xe3d8c2);
const ochrePlaster = paint('plaster', 0xd6b78a);

const darkOak = paint('timber', 0x4c301e);
const camphorWood = paint('timber', 0x7d4e2d);
const pinePlank = paint('timber', 0xb27d4b);
const weatheredPine = paint('timber', 0x86674a);
const cutEndgrain = paint('endgrain', 0xca965c);
const bambooWicker = paint('thatch', 0xc8a358);
const goldenHay = paint('thatch', 0xd9ae47);

const greyTile = paint('tile', 0x455463);
const copperTile = paint('tile', 0x327364);
const terracottaTile = paint('tile', 0xa85538);

const wroughtIron = paint('metal', 0x353a45);
const giltBronze = paint('metal', 0xdba23b);
const agedCopper = paint('metal', 0x457d6e);
const brightSteel = paint('metal', 0x8d99a8);

const crimsonSilk = paint('silk', 0x9f2f2c);
const indigoCloth = paint('silk', 0x304a74);
const saffronCloth = paint('silk', 0xd28d32);
const creamCanvas = paint('silk', 0xe6dac2);
const jadeCloth = paint('silk', 0x2e6e5a);

const springWater = paint('glaze', 0x35ab9f);
const canalWater = paint('glaze', 0x276e6c);
const crushedIce = paint('glaze', 0xccecf0);

const deepFoliage = paint('scale', 0x356134);
const midFoliage = paint('scale', 0x4e8343);
const brightFoliage = paint('scale', 0x70a34e);

function cobblePaver(stoneA, stoneB, mortar, cellX = 8, cellZ = 6) {
  return (x, y, z) => {
    const row = Math.floor(z / cellZ);
    const shift = (row & 1) * Math.floor(cellX / 2);
    const lx = ((x + shift) % cellX + cellX) % cellX;
    const lz = ((z % cellZ) + cellZ) % cellZ;
    if (lx === 0 || lz === 0) return mortar(x, y, z);
    const checker = (Math.floor((x + shift) / cellX) + row) & 1;
    return checker === 0 ? stoneA(x, y, z) : stoneB(x, y, z);
  };
}

const townCobble = cobblePaver(bluestone, paleAshlar, darkGranite, 9, 7);
const warmPlazaStone = cobblePaver(warmSandstone, paleAshlar, bluestone, 10, 8);
const paddockEarth = cobblePaver(weatheredPine, warmSandstone, darkGranite, 8, 8);

/**
 * Grounded stepped masonry plaza plinth with perimeter drainage gutter, iron grates,
 * staggered flagstone deck at `y = deckY`, and stone entry steps.
 */
function buildPavedPlinth(g, x0, z0, x1, z1, deckY = 5, paver = townCobble) {
  g.box(x0, 0, z0, x1, 2, z1, paver);
  g.box(x0 + 2, 3, z0 + 2, x1 - 2, deckY, z1 - 2, bluestone);
  g.box(x0 + 6, deckY, z0 + 6, x1 - 6, deckY, z1 - 6, paver);

  // Recessed wet perimeter drainage gutter along inside of outer kerb
  for (const z of [z0 + 4, z1 - 4]) {
    g.box(x0 + 5, deckY - 1, z, x1 - 5, deckY - 1, z + 1, canalWater, MAT_WATER);
    g.clearBox(x0 + 5, deckY, z, x1 - 5, deckY, z + 1);
    for (let x = x0 + 16; x <= x1 - 20; x += 26) {
      g.box(x, deckY, z, x + 5, deckY, z + 1, wroughtIron, MAT_METAL);
    }
  }
  // Corner carved stone bollards & central stepped stone entry ramps
  for (const cx of [x0 + 2, x1 - 4]) {
    for (const cz of [z0 + 2, z1 - 4]) {
      g.box(cx, 3, cz, cx + 2, deckY + 4, cz + 2, paleAshlar);
      g.box(cx, deckY + 5, cz, cx + 2, deckY + 5, cz + 2, giltBronze, MAT_METAL);
    }
  }
  const mx = Math.floor((x0 + x1) / 2);
  g.box(mx - 14, 3, z1 - 1, mx + 14, 3, z1, paleAshlar);
  g.box(mx - 14, 3, z0, mx + 14, 3, z0 + 1, paleAshlar);
  g.box(mx - 12, deckY, z1 - 5, mx + 12, deckY, z1 - 2, paleAshlar);
  g.box(mx - 12, deckY, z0 + 2, mx + 12, deckY, z0 + 5, paleAshlar);
}

/**
 * Timber column on a turned bluestone base with 4-way diagonal corbel braces.
 */
function stampTimberColumn(g, cx, cz, yBase, yPlate, wood = darkOak, braceSpan = 8) {
  lathe(g, cx, cz, [[yBase, 4], [yBase + 2, 4], [yBase + 4, 3], [yBase + 6, 2.5]], paleAshlar);
  g.box(cx - 2, yBase + 6, cz - 2, cx + 2, yPlate, cz + 2, wood);
  g.box(cx - 3, yPlate - 3, cz - 3, cx + 3, yPlate, cz + 3, camphorWood);
  if (braceSpan > 0) {
    for (const s of [-1, 1]) {
      strand(g, [[cx + s * 2, yPlate - braceSpan - 2, cz], [cx + s * (braceSpan + 1), yPlate - 2, cz]], camphorWood, 1);
      strand(g, [[cx, yPlate - braceSpan - 2, cz + s * 2], [cx, yPlate - 2, cz + s * (braceSpan + 1)]], camphorWood, 1);
    }
  }
}

/**
 * Full 4-sided eave ring-beam + rafters + locked pitched/hipped roof so open pavilions
 * have 100% 6-connected eaves and zero EAVE_GAP.
 */
function stampPavilionRoof(g, { x0, x1, z0, z1, plate, rise, hip = true, kick = 6, sag = 0, cover = greyTile, over = 7 }) {
  for (const z of [z0, z1 - 3]) {
    g.box(x0, plate - 5, z, x1, plate, z + 3, darkOak);
  }
  for (const x of [x0, x1 - 3]) {
    g.box(x, plate - 5, z0, x + 3, plate, z1, darkOak);
  }
  for (let x = x0 + 4; x <= x1 - 5; x += 12) {
    g.box(x, plate - 3, z0 - over + 2, x + 2, plate - 1, z1 + over - 2, camphorWood);
  }
  for (let z = z0 + 4; z <= z1 - 5; z += 12) {
    g.box(x0 - over + 2, plate - 3, z, x1 + over - 2, plate - 1, z + 2, camphorWood);
  }
  lockRoof(g, { x0, x1, z0, z1, plate, rise, hip, kick, sag, cover, wall: ochrePlaster, over });
  const cz = Math.round((z0 + z1) / 2);
  const ridgeY = plate + 2 + rise;
  if (!hip) {
    g.box(x0 - over, ridgeY, cz - 1, x1 + over, ridgeY + 2, cz + 1, darkGranite);
    for (const rx of [x0 - over + 1, x1 + over - 1]) {
      lathe(g, rx, cz, [[ridgeY + 2, 2], [ridgeY + 5, 1]], giltBronze, MAT_METAL);
    }
  } else {
    const spanX = x1 - x0;
    const spanZ = z1 - z0;
    if (spanX >= spanZ) {
      const half = Math.max(4, Math.round((spanX - spanZ) * 0.42));
      const cx = Math.round((x0 + x1) / 2);
      g.box(cx - half, ridgeY - 1, cz - 1, cx + half, ridgeY + 2, cz + 1, darkGranite);
      for (const rx of [cx - half, cx + half]) {
        lathe(g, rx, cz, [[ridgeY + 2, 2.5], [ridgeY + 6, 1]], giltBronze, MAT_METAL);
      }
    }
  }
}

/**
 * Forged-iron gooseneck streetlamp with scroll bracket and glowing glass cage.
 */
function stampGooseneckLamp(g, x, yBase, z, dirX = 0, dirZ = 1, height = 52) {
  lathe(g, x, z, [[yBase, 3.5], [yBase + 4, 3], [yBase + 8, 2]], darkGranite);
  g.box(x - 1, yBase + 8, z - 1, x + 1, yBase + height - 6, z + 1, wroughtIron, MAT_METAL);
  const tipX = x + dirX * 8;
  const tipZ = z + dirZ * 8;
  strand(
    g,
    [
      [x, yBase + height - 10, z],
      [x + dirX * 4, yBase + height, z + dirZ * 4],
      [tipX, yBase + height - 2, tipZ],
      [tipX, yBase + height - 6, tipZ],
    ],
    wroughtIron,
    1,
    MAT_METAL
  );
  strand(
    g,
    [
      [x, yBase + height - 16, z],
      [x + dirX * 4, yBase + height - 10, z + dirZ * 4],
    ],
    giltBronze,
    0,
    MAT_METAL
  );
  g.box(tipX - 2, yBase + height - 7, tipZ - 2, tipX + 2, yBase + height - 5, tipZ + 2, agedCopper, MAT_METAL);
  g.box(tipX - 2, yBase + height - 13, tipZ - 2, tipX + 2, yBase + height - 8, tipZ + 2, 0xffca68, MAT_GLOW);
  g.box(tipX - 2, yBase + height - 14, tipZ - 2, tipX + 2, yBase + height - 14, tipZ + 2, wroughtIron, MAT_METAL);
}

function stampBenchX(g, x0, yBase, z0, len = 20) {
  g.box(x0 + 2, yBase, z0, x0 + 4, yBase + 6, z0 + 6, paleAshlar);
  g.box(x0 + len - 4, yBase, z0, x0 + len - 2, yBase + 6, z0 + 6, paleAshlar);
  g.box(x0, yBase + 6, z0 - 1, x0 + len, yBase + 8, z0 + 7, pinePlank);
}

function stampPlanterBox(g, cx, yBase, cz, half = 8) {
  g.box(cx - half, yBase, cz - half, cx + half, yBase + 7, cz + half, redBrick);
  g.box(cx - half - 1, yBase + 7, cz - half - 1, cx + half + 1, yBase + 8, cz + half + 1, paleAshlar);
  g.box(cx - half + 2, yBase + 8, cz - half + 2, cx + half - 2, yBase + 9, cz + half - 2, darkOak);
  g.ellipsoid(cx, yBase + 13, cz, half - 1, 5, half - 1, midFoliage);
  for (const [dx, dz, col] of [[-3, -2, 0xe2583e], [3, 2, 0xf4c84b], [-2, 4, 0xf4c84b], [4, -3, 0xe2583e]]) {
    g.ellipsoid(cx + dx, yBase + 16, cz + dz, 2, 2, 2, col);
  }
}

/* ============================================================================
 * 1. c8_str_fountain_plaza — 石砌喷泉坪 (168x103x168 @ 0.0625m)
 * ========================================================================== */
function buildFountainPlaza(id, ctx) {
  const g = grid(172, 108, 172, 1 / 16);
  const deckY = 5;
  buildPavedPlinth(g, 2, 2, 169, 169, deckY, warmPlazaStone);

  // Radial bluestone inlay cross & concentric plaza ring bands
  const cx = 86;
  const cz = 86;
  g.box(cx - 7, deckY, 10, cx + 7, deckY, 161, townCobble);
  g.box(10, deckY, cz - 7, 161, deckY, cz + 7, townCobble);
  for (let i = -46; i <= 46; i += 1) {
    for (let j = -46; j <= 46; j += 1) {
      const d = Math.hypot(i, j);
      if (d >= 41 && d <= 45) g.set(cx + i, deckY, cz + j, bluestone(cx + i, deckY, cz + j));
    }
  }

  // Lower octagonal carved bluestone fountain pool (r = 30) & shimmering spring water
  for (let i = -31; i <= 31; i += 1) {
    for (let j = -31; j <= 31; j += 1) {
      const oct = Math.max(Math.abs(i), Math.abs(j), Math.round((Math.abs(i) + Math.abs(j)) * 0.72));
      if (oct > 30) continue;
      if (oct >= 26) {
        g.box(cx + i, deckY + 1, cz + j, cx + i, deckY + 11, cz + j, paleAshlar);
        if (oct >= 28) g.set(cx + i, deckY + 12, cz + j, warmSandstone(cx + i, deckY + 12, cz + j));
      } else {
        g.box(cx + i, deckY + 1, cz + j, cx + i, deckY + 4, cz + j, darkGranite);
        g.box(cx + i, deckY + 5, cz + j, cx + i, deckY + 9, cz + j, springWater, MAT_WATER);
      }
    }
  }

  // Central sculpted 3-tier fountain pedestal, middle scalloped basin, upper bronze chalice & spire
  lathe(
    g,
    cx,
    cz,
    [
      [deckY + 5, 13],
      [deckY + 12, 11],
      [deckY + 20, 8],
      [deckY + 30, 9],
      [deckY + 34, 17],
      [deckY + 39, 18],
      [deckY + 41, 14],
      [deckY + 48, 6],
      [deckY + 60, 5],
      [deckY + 64, 11],
      [deckY + 68, 12],
      [deckY + 70, 8],
      [deckY + 82, 4],
      [deckY + 91, 2.5],
    ],
    paleAshlar
  );
  lathe(g, cx, cz, [[deckY + 37, 15], [deckY + 39, 15]], springWater, MAT_WATER);
  lathe(g, cx, cz, [[deckY + 66, 9.5], [deckY + 68, 9.5]], springWater, MAT_WATER);
  lathe(g, cx, cz, [[deckY + 91, 3.5], [deckY + 95, 2], [deckY + 99, 1]], giltBronze, MAT_METAL);

  // 4 cardinal bronze lion-head spouts & arching cascading water streams
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    g.box(cx + dx * 10 - 2, deckY + 22, cz + dz * 10 - 2, cx + dx * 10 + 2, deckY + 26, cz + dz * 10 + 2, giltBronze, MAT_METAL);
    strand(
      g,
      [
        [cx + dx * 11, deckY + 23, cz + dz * 11],
        [cx + dx * 18, deckY + 20, cz + dz * 18],
        [cx + dx * 22, deckY + 10, cz + dz * 22],
      ],
      springWater,
      1,
      MAT_WATER
    );
    strand(
      g,
      [
        [cx + dx * 11, deckY + 67, cz + dz * 11],
        [cx + dx * 14, deckY + 55, cz + dz * 14],
        [cx + dx * 14, deckY + 38, cz + dz * 14],
      ],
      springWater,
      0,
      MAT_WATER
    );
  }
  // Bronze armillary water rings at fountain crown
  for (let k = 0; k < 16; k += 1) {
    const a0 = (k / 16) * Math.PI * 2;
    const a1 = ((k + 1) / 16) * Math.PI * 2;
    strand(
      g,
      [
        [cx + Math.cos(a0) * 6, deckY + 86 + Math.sin(a0) * 6, cz],
        [cx + Math.cos(a1) * 6, deckY + 86 + Math.sin(a1) * 6, cz],
      ],
      giltBronze,
      0,
      MAT_METAL
    );
  }

  // 4 corner flower planters, 4 gooseneck streetlamps, benches (leaving SE clearPassage [120..145, 118..143] 100% clear!)
  for (const [px, pz] of [[22, 22], [150, 22], [22, 150], [156, 156]]) {
    stampPlanterBox(g, px, deckY + 1, pz, 8);
  }
  stampGooseneckLamp(g, 34, deckY + 1, 34, 1, 1, 56);
  stampGooseneckLamp(g, 138, deckY + 1, 34, -1, 1, 56);
  stampGooseneckLamp(g, 34, deckY + 1, 138, 1, -1, 56);
  stampGooseneckLamp(g, 154, deckY + 1, 108, -1, 0, 56);

  stampBenchX(g, 52, deckY + 1, 20, 24);
  stampBenchX(g, 96, deckY + 1, 20, 24);
  stampBenchX(g, 46, deckY + 1, 144, 24);

  // Water-carrier's cypress buckets & bamboo shoulder pole on SW flagstones
  for (const bx of [44, 58]) {
    lathe(g, bx, 126, [[deckY + 1, 3.5], [deckY + 8, 4.5], [deckY + 9, 4.5]], camphorWood);
    lathe(g, bx, 126, [[deckY + 8, 3.2], [deckY + 9, 3.2]], springWater, MAT_WATER);
  }
  strand(g, [[42, deckY + 10, 126], [51, deckY + 11, 126], [60, deckY + 10, 126]], bambooWicker, 1);

  return finish(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Town center octagonal carved stone fountain square with radial drainage gutters, planters, benches, and streetlamps',
      deck: { x0: 14, x1: 157, z0: 14, z1: 157, y: deckY },
      clearPassage: { x0: 120, x1: 145, y0: deckY + 1, y1: deckY + 40, z0: 118, z1: 143 },
      focalBox: { x0: 66, x1: 106, y0: deckY + 1, y1: deckY + 98, z0: 66, z1: 106 },
    },
  });
}

/* ============================================================================
 * 2. c8_str_gate_bulletin_kiosk — 镇口布告亭 (156x118x124 @ 0.0625m)
 * ========================================================================== */
function buildGateBulletinKiosk(id, ctx) {
  const g = grid(160, 122, 128, 1 / 16);
  const deckY = 6;
  buildPavedPlinth(g, 4, 6, 155, 121, deckY, townCobble);

  // 8-column municipal timber kiosk frame
  const colsX = [24, 60, 99, 135];
  const colsZ = [26, 94];
  for (const cx of colsX) {
    for (const cz of colsZ) {
      stampTimberColumn(g, cx, cz, deckY + 1, 64, darkOak, 8);
    }
  }
  // Low carved wooden perimeter benches between outer side columns
  g.box(22, deckY + 1, 28, 26, deckY + 8, 92, pinePlank);
  g.box(133, deckY + 1, 28, 137, deckY + 8, 92, pinePlank);

  // Twin double-sided proclamation notice walls (leaving wide central walkway x = 66..93 completely open!)
  for (const [wx0, wx1] of [[30, 62], [97, 129]]) {
    g.box(wx0, deckY + 1, 56, wx1, deckY + 11, 63, bluestone);
    g.box(wx0 + 1, deckY + 12, 58, wx1 - 1, 56, 61, darkOak);
    // Double-sided layered parchment edicts, crimson tax banners & wax seals
    for (const zFace of [57, 62]) {
      g.box(wx0 + 4, deckY + 17, zFace, wx0 + 15, 50, zFace, creamCanvas);
      g.box(wx0 + 18, deckY + 20, zFace, wx1 - 4, 48, zFace, ochrePlaster);
      g.box(wx0 + 5, 47, zFace, wx0 + 14, 50, zFace, crimsonSilk);
      g.box(wx0 + 12, deckY + 20, zFace, wx0 + 14, deckY + 22, zFace, crimsonSilk);
      relief(g, wx0 + 3, deckY + 15, zFace, 26, 36, camphorWood);
    }
    g.box(wx0 - 1, 55, 56, wx1 + 1, 58, 63, camphorWood);
  }

  // Scribe's desk & stool in NW bay, hanging bronze notice bell & carrier-pigeon coop stand in NE bay
  g.box(34, deckY + 1, 34, 54, deckY + 13, 45, camphorWood);
  g.box(32, deckY + 13, 32, 56, deckY + 15, 47, pinePlank);
  g.box(37, deckY + 16, 36, 47, deckY + 16, 43, creamCanvas);
  lathe(g, 51, 38, [[deckY + 16, 2], [deckY + 20, 1.2], [deckY + 23, 2.5]], 0xffca68, MAT_GLOW);

  // Suspended bronze town-gate bell under East front tie-beam
  g.box(114, 52, 93, 116, 60, 95, wroughtIron, MAT_METAL);
  lathe(g, 115, 94, [[43, 6], [46, 4.5], [51, 3.5], [53, 2]], giltBronze, MAT_METAL);

  // Carrier-pigeon wooden coop stand on East apron
  g.box(141, deckY + 1, 36, 145, deckY + 26, 40, darkOak);
  g.box(136, deckY + 26, 31, 150, deckY + 40, 45, pinePlank);
  g.clearBox(139, deckY + 29, 44, 141, deckY + 34, 46);
  g.clearBox(145, deckY + 29, 44, 147, deckY + 34, 46);
  g.box(134, deckY + 40, 29, 152, deckY + 43, 47, copperTile);

  // Corner eave hanging lanterns
  for (const lx of [24, 135]) {
    g.box(lx - 1, 52, 98, lx + 1, 58, 100, wroughtIron, MAT_METAL);
    g.box(lx - 2, 46, 97, lx + 2, 51, 101, 0xffc966, MAT_GLOW);
  }

  // Sweeping verdigris-copper hip-and-gable pavilion roof
  stampPavilionRoof(g, {
    x0: 20,
    x1: 139,
    z0: 22,
    z1: 98,
    plate: 64,
    rise: 46,
    hip: true,
    kick: 7,
    cover: copperTile,
    over: 9,
  });

  return finish(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Town-gate flying-eave copper-tiled municipal proclamation kiosk with twin edict boards, scribe desk, bell, and pigeon coop',
      deck: { x0: 16, x1: 143, z0: 18, z1: 111, y: deckY },
      clearPassage: { x0: 66, x1: 93, y0: deckY + 1, y1: deckY + 42, z0: 66, z1: 106 },
      canopyY: 62,
      focalBox: { x0: 30, x1: 62, y0: deckY + 1, y1: 62, z0: 56, z1: 63 },
    },
  });
}

/* ============================================================================
 * 3. c8_str_open_timber_stage — 露天木戏台 (184x132x148 @ 0.0625m)
 * ========================================================================== */
function buildOpenTimberStage(id, ctx) {
  const g = grid(188, 136, 152, 1 / 16);
  const deckY = 5;
  buildPavedPlinth(g, 4, 6, 183, 145, deckY, warmPlazaStone);

  // Raised 3-foot camphor-wood opera stage plinth (z = 16..88, y = 6..19) with storage cubbies underneath
  g.box(18, deckY + 1, 16, 169, 16, 86, blueBrick);
  for (const cx of [38, 76, 112, 148]) {
    g.clearBox(cx - 8, deckY + 2, 83, cx + 8, 13, 87);
    g.box(cx - 7, deckY + 2, 82, cx + 7, 12, 84, camphorWood);
    g.box(cx - 1, 8, 85, cx + 1, 10, 85, giltBronze, MAT_METAL);
  }
  // Overhanging stage timber deck & front carved bluestone steps
  g.box(15, 17, 14, 172, 19, 89, pinePlank);
  for (let z = 18; z <= 86; z += 10) {
    g.box(15, 16, z, 172, 16, z + 2, darkOak);
  }
  for (let s = 0; s < 4; s += 1) {
    g.box(76, deckY + 1, 89, 111, deckY + 3 + s * 3, 93 + (3 - s) * 4, paleAshlar);
  }

  // Carved perimeter stage balustrades (West, East, and front wings flanking stairs)
  const stampRailingX = (rx0, rx1, rz) => {
    g.box(rx0, 28, rz, rx1, 30, rz + 1, camphorWood);
    for (let x = rx0; x <= rx1; x += 6) {
      g.box(x, 20, rz, x + 1, 28, rz + 1, darkOak);
    }
  };
  stampRailingX(17, 73, 87);
  stampRailingX(114, 170, 87);
  for (const rx of [17, 169]) {
    g.box(rx, 28, 16, rx + 1, 30, 88, camphorWood);
    for (let z = 18; z <= 86; z += 7) g.box(rx, 20, z, rx + 1, 28, z + 1, darkOak);
  }

  // 6 grand stage columns + backstage dressing wall & painted opera folding screen (z = 34..37)
  for (const cx of [22, 94, 165]) {
    stampTimberColumn(g, cx, 20, 20, 82, darkOak, 9);
  }
  for (const cx of [22, 165]) {
    stampTimberColumn(g, cx, 83, 20, 82, darkOak, 10);
  }
  // Rear wall with lattice windows + internal painted backdrop screen with twin actor entry doors ("出将/入相")
  g.box(20, 20, 18, 167, 81, 22, limePlaster);
  windowBay(g, 58, 40, 18, darkOak, 0x8b3128, -1);
  windowBay(g, 130, 40, 18, darkOak, 0x8b3128, -1);

  g.box(30, 20, 35, 157, 74, 38, camphorWood);
  // Carve left & right stage entry portals with draped silk curtains
  for (const dx of [46, 141]) {
    g.clearBox(dx - 9, 20, 34, dx + 9, 57, 39);
    g.box(dx - 9, 58, 35, dx + 9, 59, 39, darkOak);
    drape(
      g,
      16,
      18,
      (u, v) => [dx - 8 + u, 58 - Math.round(v * 0.75), 38 + (v > 2 ? 1 : 0)],
      crimsonSilk
    );
  }
  // Central painted mountain-and-cloud mural panel framed in gilt bronze
  g.box(62, 26, 38, 125, 68, 39, saffronCloth);
  g.box(70, 32, 39, 117, 56, 39, jadeCloth);
  relief(g, 63, 27, 38, 60, 39, giltBronze);

  // Embroidered front proscenium valance drape under front tie-beam
  drape(
    g,
    60,
    8,
    (u, v) => [26 + Math.round((u / 60) * 135), 79 - v, 84 + Math.round(Math.sin((u / 10) * Math.PI) * 1)],
    crimsonSilk
  );

  // Opera drum stand, bronze gong rack & front palace lanterns on stage
  g.box(30, 20, 56, 38, 32, 64, darkOak);
  lathe(g, 34, 60, [[32, 6], [37, 7], [41, 6]], crimsonSilk);
  lathe(g, 34, 60, [[41, 5.2], [42, 5.2]], creamCanvas);
  g.box(148, 20, 56, 150, 46, 68, darkOak);
  g.ellipsoid(149, 34, 62, 1.2, 6, 6, giltBronze, MAT_METAL);

  for (const lx of [28, 159]) {
    g.box(lx - 1, 68, 86, lx + 1, 76, 88, wroughtIron, MAT_METAL);
    lathe(g, lx, 87, [[58, 3], [62, 5], [66, 5], [68, 3]], 0xff5a36, MAT_GLOW);
  }

  // Spectator benches & tea snack tables on East/West forecourt flanks (keeping central clearPassage [74..113, 102..132] open!)
  for (const fx of [22, 142]) {
    stampBenchX(g, fx, deckY + 1, 106, 22);
    stampBenchX(g, fx, deckY + 1, 124, 22);
  }

  // Grand upturned flying-eave opera stage roof with coffered ceiling
  stampPavilionRoof(g, {
    x0: 18,
    x1: 169,
    z0: 16,
    z1: 88,
    plate: 82,
    rise: 44,
    hip: true,
    kick: 10,
    cover: greyTile,
    over: 8,
  });

  return finish(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Elevated camphor-wood open folk-opera stage with painted screen wall, silk valances, drum and gong racks, and spectator forecourt',
      deck: { x0: 16, x1: 171, z0: 16, z1: 137, y: deckY },
      clearPassage: { x0: 74, x1: 113, y0: deckY + 1, y1: deckY + 42, z0: 108, z1: 135 },
      canopyY: 80,
      focalBox: { x0: 20, x1: 167, y0: deckY + 1, y1: 120, z0: 18, z1: 86 },
    },
  });
}

/* ============================================================================
 * 4. c8_str_bell_drum_platform — 钟鼓报时台 (148x154x136 @ 0.0625m)
 * ========================================================================== */
function buildBellDrumPlatform(id, ctx) {
  const g = grid(152, 158, 140, 1 / 16);
  const deckY = 5;
  buildPavedPlinth(g, 4, 4, 147, 135, deckY, townCobble);

  // Sumiru battered blue-brick fortress terrace (x = 18..125, z = 14..94, y = 6..56)
  for (let y = 6; y <= 56; y += 1) {
    const batter = Math.floor((y - 6) / 14);
    const isWaist = (y >= 12 && y <= 14) || (y >= 52 && y <= 55);
    const mat = isWaist ? paleAshlar : blueBrick;
    const pad = isWaist ? Math.max(0, batter - 1) : batter;
    g.box(18 + pad, y, 14 + pad, 125 - pad, y, 94 - pad, mat);
  }

  // Corner rusticated ashlar buttress piers
  for (const bx of [17, 120]) {
    for (const bz of [13, 88]) {
      g.box(bx, 6, bz, bx + 6, 56, bz + 6, bluestone);
    }
  }

  // Vaulted North-South central archway tunnel through terrace base (clearPassage!)
  for (let x = 58; x <= 85; x += 1) {
    const dx = Math.abs(x - 71.5);
    const archTop = 36 + Math.round(Math.sqrt(Math.max(0, 196 - dx * dx)) * 0.75);
    g.clearBox(x, 6, 12, x, archTop, 96);
    if (dx >= 12) {
      g.box(x, 6, 13, x, archTop + 2, 16, paleAshlar);
      g.box(x, 6, 91, x, archTop + 2, 94, paleAshlar);
    }
  }
  g.box(57, 45, 92, 86, 49, 95, paleAshlar);

  // Exterior East stone staircase ascending from South forecourt (y=6, z=96) to upper platform (y=56, z=28)
  for (let step = 0; step < 17; step += 1) {
    const sy = 6 + step * 3;
    const sz1 = 96 - step * 4;
    const sz0 = Math.max(20, sz1 - 5);
    g.box(124, 6, sz0, 141, sy, sz1, paleAshlar);
    g.box(140, sy + 1, sz0, 142, sy + 12, sz1, bluestone);
  }
  g.box(124, 6, 18, 141, 56, 30, blueBrick);
  g.box(124, 55, 18, 141, 56, 32, townCobble);

  // Upper Sumiru terrace pavement & carved stone perimeter balustrade (leaving East stair entry open)
  g.box(22, 56, 18, 121, 56, 90, warmPlazaStone);
  for (const z of [18, 90]) {
    g.box(22, 66, z, 121, 68, z + 1, paleAshlar);
    for (let x = 22; x <= 120; x += 7) g.box(x, 57, z, x + 2, 66, z + 1, bluestone);
  }
  g.box(22, 66, 18, 23, 68, 90, paleAshlar);
  for (let z = 18; z <= 90; z += 7) g.box(22, 57, z, 23, 66, z + 2, bluestone);
  g.box(120, 66, 40, 121, 68, 90, paleAshlar);
  for (let z = 40; z <= 90; z += 7) g.box(120, 57, z, 121, 66, z + 2, bluestone);

  // Upper double-eave belfry pavilion pillars (positioned on North half z = 22..56 so South terrace p1 [26..118, 58..88] has 100% open 1.8m+ headroom!)
  for (const cx of [28, 72, 116]) {
    for (const cz of [24, 54]) {
      stampTimberColumn(g, cx, cz, 57, 114, darkOak, 7);
    }
  }
  // Decorative lower waist-eave skirt at y = 92..98
  g.box(24, 92, 20, 120, 95, 58, darkOak);
  for (let i = 0; i < 6; i += 1) {
    g.box(22 - i, 95 - Math.floor(i / 2), 18 - i, 122 + i, 96 - Math.floor(i / 2), 60 + i, copperTile);
  }

  // West bay: heavy timber bell-yoke & cast-bronze Morning Bell + suspended wooden striking log
  g.box(34, 102, 37, 66, 106, 41, darkOak);
  lathe(
    g,
    50,
    39,
    [
      [78, 11],
      [81, 9.5],
      [89, 8],
      [96, 7],
      [99, 4],
      [102, 2.5],
    ],
    giltBronze,
    MAT_METAL
  );
  g.box(58, 84, 38, 70, 86, 40, camphorWood);
  strand(g, [[61, 86, 39], [61, 102, 39]], bambooWicker, 0);
  strand(g, [[67, 86, 39], [67, 102, 39]], bambooWicker, 0);

  // East bay: carved cradle & crimson-lacquered Oxhide Dusk Drum
  for (const sx of [86, 102]) {
    g.box(sx, 57, 32, sx + 2, 74, 46, darkOak);
  }
  for (let z = 32; z <= 46; z += 1) {
    const t = Math.abs(z - 39) / 7;
    const rad = Math.round(10 - t * 1.8);
    g.ellipsoid(95, 78, z, rad, rad, 1, z === 32 || z === 46 ? creamCanvas : crimsonSilk);
  }
  g.box(93, 89, 36, 97, 91, 42, giltBronze, MAT_METAL);

  // Upper hip-and-gable copper belfry roof
  stampPavilionRoof(g, {
    x0: 26,
    x1: 118,
    z0: 22,
    z1: 56,
    plate: 114,
    rise: 34,
    hip: true,
    kick: 2,
    cover: copperTile,
    over: 6,
  });

  // Twin forecourt watch lanterns
  stampGooseneckLamp(g, 26, deckY + 1, 116, 1, 0, 48);
  stampGooseneckLamp(g, 116, deckY + 1, 116, -1, 0, 48);

  return finish(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'tower_belfry_scaffold',
      purpose: 'Two-level blue-brick Sumiru timekeeping terrace with vaulted street archway, exterior stair, bronze morning bell, and oxhide dusk drum',
      platforms: [
        { x0: 20, x1: 122, z0: 98, z1: 130, y: deckY },
        { x0: 26, x1: 116, z0: 57, z1: 89, y: 56 },
      ],
      clearPassage: { x0: 60, x1: 83, y0: deckY + 1, y1: 42, z0: 20, z1: 90 },
    },
  });
}

/* ============================================================================
 * 5. c8_str_locust_shade_court — 老槐纳凉坪 (174x140x158 @ 0.0625m)
 * ========================================================================== */
function buildLocustShadeCourt(id, ctx) {
  const g = grid(178, 144, 162, 1 / 16);
  const deckY = 5;
  buildPavedPlinth(g, 4, 4, 173, 157, deckY, townCobble);

  // Openwork blue-brick garden half-walls with grey-tile coping along North & East perimeter
  g.box(12, deckY + 1, 12, 165, deckY + 22, 16, blueBrick);
  g.box(161, deckY + 1, 12, 165, deckY + 22, 142, blueBrick);
  for (let x = 26; x <= 148; x += 22) {
    g.clearBox(x, deckY + 8, 11, x + 10, deckY + 17, 17);
    g.box(x + 4, deckY + 8, 14, x + 5, deckY + 17, 14, terracottaTile);
  }
  for (let z = 30; z <= 126; z += 24) {
    g.clearBox(160, deckY + 8, z, 166, deckY + 17, z + 10);
    g.box(163, deckY + 8, z + 4, 163, deckY + 17, z + 5, terracottaTile);
  }
  g.box(10, deckY + 22, 10, 167, deckY + 25, 18, greyTile);
  g.box(159, deckY + 22, 10, 167, deckY + 25, 144, greyTile);

  // West bamboo-and-tile open tea-peddler pergola (x = 14..58, z = 22..126)
  for (const cx of [18, 54]) {
    for (const cz of [26, 74, 122]) {
      stampTimberColumn(g, cx, cz, deckY + 1, 56, camphorWood, 6);
    }
  }
  stampPavilionRoof(g, {
    x0: 16,
    x1: 56,
    z0: 24,
    z1: 124,
    plate: 56,
    rise: 24,
    hip: false,
    kick: 4,
    cover: greyTile,
    over: 6,
  });
  // Tea counter, clay charcoal stove, copper kettle & celadon tea jars inside pergola
  g.box(22, deckY + 1, 36, 48, deckY + 14, 52, camphorWood);
  g.box(20, deckY + 14, 34, 50, deckY + 16, 54, pinePlank);
  lathe(g, 32, 92, [[deckY + 1, 7], [deckY + 8, 8], [deckY + 13, 6]], terracottaTile);
  g.box(30, deckY + 4, 98, 34, deckY + 8, 100, 0xff6e24, MAT_GLOW);
  lathe(g, 32, 92, [[deckY + 13, 5], [deckY + 18, 6], [deckY + 21, 3]], agedCopper, MAT_METAL);
  for (const jx of [26, 36, 44]) {
    lathe(g, jx, 44, [[deckY + 17, 2.5], [deckY + 22, 3.2], [deckY + 24, 1.8]], jadeCloth);
  }

  // Century-old gnarled locust tree at (114, 58) with buttress roots, twisted boughs & billowing canopy!
  const tx = 114;
  const tz = 58;
  g.box(tx - 16, deckY + 1, tz - 16, tx + 16, deckY + 5, tz + 16, bluestone);
  g.box(tx - 13, deckY + 5, tz - 13, tx + 13, deckY + 6, tz + 13, darkOak);
  for (const [rx, rz] of [[-12, -8], [13, -7], [-10, 12], [12, 11], [2, -13]]) {
    strand(g, [[tx + rx, deckY + 6, tz + rz], [tx + Math.round(rx * 0.4), deckY + 18, tz + Math.round(rz * 0.4)]], darkOak, 3);
  }
  strand(
    g,
    [
      [tx, deckY + 6, tz],
      [tx - 3, 28, tz + 2],
      [tx + 2, 48, tz - 2],
      [tx - 2, 68, tz + 1],
    ],
    darkOak,
    6
  );

  // 7 sweeping primary locust boughs arching high over the courtyard (y >= 64 so full headroom below!)
  const boughs = [
    [[tx - 2, 64, tz + 1], [92, 82, 44], [72, 96, 32], [18, 11, 16]],
    [[tx - 2, 66, tz + 1], [86, 86, 74], [68, 100, 96], [20, 11, 18]],
    [[tx + 1, 65, tz - 1], [132, 84, 36], [150, 98, 26], [18, 11, 16]],
    [[tx + 2, 67, tz + 2], [136, 86, 78], [152, 98, 106], [19, 11, 18]],
    [[tx, 68, tz + 2], [112, 92, 92], [108, 104, 122], [20, 11, 18]],
    [[tx - 1, 68, tz - 2], [108, 96, 36], [104, 112, 22], [18, 11, 16]],
    [[tx, 68, tz], [112, 104, 58], [114, 124, 62], [24, 13, 24]],
  ];
  for (const [idx, [p0, p1, p2, radii]] of boughs.entries()) {
    strand(g, [p0, p1], darkOak, 3);
    strand(g, [p1, p2], camphorWood, 2);
    g.ellipsoid(p1[0], p1[1] + 5, p1[2], radii[0] - 3, radii[1] - 2, radii[2] - 3, deepFoliage);
    g.ellipsoid(p2[0], p2[1] + 4, p2[2], radii[0], radii[1], radii[2], idx % 2 === 0 ? midFoliage : brightFoliage);
    // Fragrant cream locust flower clusters hanging at canopy rim
    g.ellipsoid(p2[0] + (idx % 2 ? 6 : -6), p2[1], p2[2] + 5, 4, 3, 4, creamCanvas);
  }
  // Hanging amber lantern on South locust bough
  strand(g, [[86, 84, 74], [86, 72, 74]], wroughtIron, 0, MAT_METAL);
  g.box(84, 66, 72, 88, 71, 76, 0xffca66, MAT_GLOW);

  // Two carved bluestone chess tables & drum stools under locust shade (x = 112..148, z = 96..136, keeping central clearPassage [64..94, 106..140] completely open!)
  for (const [cxT, czT] of [[126, 108], [126, 134]]) {
    lathe(g, cxT, czT, [[deckY + 1, 5], [deckY + 10, 3.5], [deckY + 13, 10], [deckY + 15, 10]], paleAshlar);
    g.box(cxT - 5, deckY + 15, czT - 5, cxT + 5, deckY + 15, czT + 5, warmSandstone);
    g.set(cxT - 2, deckY + 16, czT - 1, 0x22252a);
    g.set(cxT + 1, deckY + 16, czT + 2, 0xf5f5f0);
    g.set(cxT + 2, deckY + 16, czT - 2, 0x22252a);
    for (const [sx, sz] of [[-14, 0], [14, 0], [0, -13]]) {
      lathe(g, cxT + sx, czT + sz, [[deckY + 1, 3.2], [deckY + 5, 4], [deckY + 9, 3.2]], bluestone);
    }
  }

  return finish(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Brick-walled neighborhood shade court with century-old gnarled locust tree canopy, open tea pergola, and carved stone chess tables',
      deck: { x0: 14, x1: 163, z0: 14, z1: 147, y: deckY },
      clearPassage: { x0: 64, x1: 94, y0: deckY + 1, y1: deckY + 42, z0: 106, z1: 140 },
      canopyY: 54,
      focalBox: { x0: 96, x1: 134, y0: deckY + 1, y1: 134, z0: 40, z1: 78 },
    },
  });
}

/* ============================================================================
 * 6. c8_str_nightwatch_booth — 巡夜更夫亭 (132x115x122 @ 0.0625m)
 * ========================================================================== */
function buildNightwatchBooth(id, ctx) {
  const g = grid(136, 118, 126, 1 / 16);
  const deckY = 5;
  buildPavedPlinth(g, 4, 4, 131, 121, deckY, townCobble);

  // Back windbreak L-shaped stone & half-timber shelter walls (North z = 18..22, West x = 18..22)
  g.box(18, deckY + 1, 18, 106, deckY + 18, 22, bluestone);
  g.box(18, deckY + 19, 18, 106, 58, 22, limePlaster);
  g.box(18, deckY + 1, 18, 22, deckY + 18, 96, bluestone);
  g.box(18, deckY + 19, 18, 22, 58, 96, limePlaster);
  windowBay(g, 64, 28, 18, darkOak, 0x38576e, -1);
  windowBay(g, 18, 28, 58, darkOak, 0x38576e, -1);

  // Open South & East crossroad columns + low wind-guard balustrade on NE/SW corners
  stampTimberColumn(g, 104, 20, deckY + 1, 58, darkOak, 7);
  stampTimberColumn(g, 20, 94, deckY + 1, 58, darkOak, 7);
  stampTimberColumn(g, 104, 94, deckY + 1, 58, darkOak, 8);
  stampTimberColumn(g, 62, 94, deckY + 1, 58, darkOak, 6);

  // NW interior corner red-brick foot-warming stove + glowing coal hearth + brick chimney piercing roof!
  g.box(23, deckY + 1, 23, 44, 34, 40, redBrick);
  g.clearBox(28, deckY + 3, 35, 39, 18, 41);
  g.box(29, deckY + 3, 33, 38, deckY + 6, 38, 0xff6a1f, MAT_GLOW);
  g.box(22, 34, 22, 45, 36, 41, paleAshlar);
  // Drying rack with pair of watchman's leather boots & resting bench
  g.box(25, deckY + 1, 48, 37, deckY + 10, 82, pinePlank);
  g.box(46, deckY + 1, 26, 52, deckY + 9, 32, darkOak);
  g.box(47, deckY + 9, 27, 49, deckY + 14, 30, camphorWood);
  g.box(50, deckY + 9, 27, 52, deckY + 14, 30, camphorWood);

  // Timber gong-and-bamboo-clapper rack at East shelter column
  g.box(94, deckY + 1, 30, 96, 46, 32, darkOak);
  g.box(94, deckY + 1, 48, 96, 46, 50, darkOak);
  g.box(94, 44, 28, 96, 47, 52, camphorWood);
  g.ellipsoid(95, 34, 38, 1.2, 6, 6, giltBronze, MAT_METAL);
  g.box(94, 30, 46, 96, 40, 47, bambooWicker);

  // Stepped hipped slate roof + brick chimney flue + wrought-iron weathervane spire
  stampPavilionRoof(g, {
    x0: 18,
    x1: 106,
    z0: 18,
    z1: 96,
    plate: 58,
    rise: 40,
    hip: true,
    kick: 6,
    cover: greyTile,
    over: 8,
  });
  g.box(27, 36, 26, 37, 108, 36, redBrick);
  g.box(25, 108, 24, 39, 110, 38, paleAshlar);
  lathe(g, 62, 57, [[98, 3], [106, 1.5], [114, 1]], giltBronze, MAT_METAL);
  g.box(58, 110, 57, 68, 113, 57, wroughtIron, MAT_METAL);

  // Tall crossroad storm-lantern beacon post on SE apron
  stampGooseneckLamp(g, 116, deckY + 1, 106, -1, 0, 62);

  return finish(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Street-corner half-timbered night-watchman shelter booth with foot-warming brick stove, brass watch-gong rack, and crossroad beacon post',
      deck: { x0: 14, x1: 121, z0: 14, z1: 111, y: deckY },
      clearPassage: { x0: 66, x1: 96, y0: deckY + 1, y1: deckY + 42, z0: 56, z1: 90 },
      canopyY: 56,
      focalBox: { x0: 23, x1: 44, y0: deckY + 1, y1: 110, z0: 23, z1: 40 },
    },
  });
}

/* ============================================================================
 * 7. c8_str_open_smithy_shed — 铁匠露天棚 (164x124x132 @ 0.0625m)
 * ========================================================================== */
function buildOpenSmithyShed(id, ctx) {
  const g = grid(168, 128, 136, 1 / 16);
  const deckY = 5;
  buildPavedPlinth(g, 4, 4, 163, 131, deckY, townCobble);

  // Heavy mortised oak smithy veranda columns & rear tool-store half-wall
  for (const cx of [20, 84, 148]) {
    stampTimberColumn(g, cx, 20, deckY + 1, 58, darkOak, 8);
    stampTimberColumn(g, cx, 98, deckY + 1, 58, darkOak, 8);
  }
  g.box(18, deckY + 1, 18, 102, 57, 22, bluestone);
  windowBay(g, 52, 28, 18, darkOak, 0x5c3c28, -1);

  // Farm-tool display & repair rack along rear stone wall (sickles, hoes, tongs, horseshoes)
  g.box(26, 36, 23, 78, 38, 24, darkOak);
  for (let tx = 30; tx <= 74; tx += 9) {
    g.box(tx, 20, 23, tx + 1, 36, 24, pinePlank);
    g.box(tx - 2, 18, 23, tx + 3, 21, 25, brightSteel, MAT_METAL);
  }

  // Massive NE red-brick & ashlar blacksmith forge hearth + glowing coal bed + tall corbelled chimney!
  g.box(104, deckY + 1, 22, 144, 32, 56, redBrick);
  g.box(102, 30, 20, 146, 34, 58, paleAshlar);
  g.clearBox(112, 16, 32, 136, 30, 58);
  g.box(114, 16, 34, 134, 19, 52, 0xff6418, MAT_GLOW);
  for (const ex of [118, 124, 130]) {
    g.ellipsoid(ex, 20, 44, 3, 2, 3, 0xffbe3b, MAT_GLOW);
  }
  // Brick hood & tall chimney piercing the roof up to y = 124
  for (let y = 35; y <= 62; y += 1) {
    const shrink = Math.floor((y - 35) / 4);
    g.box(108 + shrink, y, 24, 140 - shrink, y, 52 - shrink, redBrick);
  }
  g.box(115, 62, 24, 133, 122, 42, redBrick);
  g.box(113, 114, 22, 135, 116, 44, paleAshlar);
  g.box(112, 121, 21, 136, 124, 45, darkGranite);
  g.clearBox(119, 116, 28, 129, 125, 38);

  // Twin-chambered wooden & leather bellows rig piped into west side of forge
  g.box(82, deckY + 1, 30, 100, 18, 46, darkOak);
  for (let x = 84; x <= 99; x += 1) {
    const h = 22 + Math.round(((x - 84) / 15) * 8);
    g.box(x, 19, 32, x, h, 44, saffronCloth);
  }
  g.box(82, 28, 31, 101, 30, 45, camphorWood);
  g.box(99, 21, 37, 105, 24, 40, wroughtIron, MAT_METAL);

  // Forged-iron horned anvil on an iron-bound oak stump + steaming oak slack-tub + coal bin
  lathe(g, 114, 78, [[deckY + 1, 7], [deckY + 13, 6.5]], cutEndgrain);
  g.box(107, deckY + 9, 71, 121, deckY + 10, 85, wroughtIron, MAT_METAL);
  g.box(109, deckY + 14, 74, 119, deckY + 18, 82, wroughtIron, MAT_METAL);
  g.box(104, deckY + 19, 73, 122, deckY + 23, 83, brightSteel, MAT_METAL);
  strand(g, [[122, deckY + 21, 78], [129, deckY + 21, 78]], brightSteel, 2, MAT_METAL);

  lathe(g, 138, 84, [[deckY + 1, 7], [deckY + 15, 8], [deckY + 16, 8]], camphorWood);
  lathe(g, 138, 84, [[deckY + 14, 6.2], [deckY + 15, 6.2]], springWater, MAT_WATER);

  g.box(24, deckY + 1, 40, 42, deckY + 12, 58, weatheredPine);
  g.box(26, deckY + 12, 42, 40, deckY + 14, 56, darkGranite);

  // Open gable smithy roof (pierced cleanly by the tall brick forge stack)
  stampPavilionRoof(g, {
    x0: 18,
    x1: 150,
    z0: 18,
    z1: 100,
    plate: 58,
    rise: 36,
    hip: false,
    kick: 4,
    cover: greyTile,
    over: 8,
  });

  return finish(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Open-veranda neighborhood blacksmith forge shed with tall brick chimney, bellows, horned anvil, slack tub, and agricultural tool rack',
      deck: { x0: 14, x1: 153, z0: 14, z1: 121, y: deckY },
      clearPassage: { x0: 48, x1: 78, y0: deckY + 1, y1: deckY + 42, z0: 64, z1: 108 },
      canopyY: 56,
      focalBox: { x0: 104, x1: 144, y0: deckY + 1, y1: 124, z0: 22, z1: 56 },
    },
  });
}

/* ============================================================================
 * 8. c8_str_fishmarket_boardwalk — 鱼市木栈桥 (180x106x118 @ 0.0625m)
 * ========================================================================== */
function buildFishmarketBoardwalk(id, ctx) {
  const g = grid(184, 110, 122, 1 / 16);
  const deckY = 35;

  // Canal stone bed & dark-jade flowing water sheet (y = 0..5) connecting quay & timber piles
  g.box(2, 0, 2, 181, 2, 119, townCobble);
  g.box(4, 3, 30, 179, 5, 117, canalWater, MAT_WATER);

  // North dressed-ashlar canal embankment quay wall (z = 4..29, y = 3..35) with stone stairs & mooring rings
  g.box(4, 3, 4, 179, 34, 29, bluestone);
  g.box(4, 34, 4, 179, 35, 30, townCobble);
  g.box(4, 10, 28, 179, 13, 30, deepFoliage);
  for (const mx of [36, 92, 148]) {
    g.box(mx - 2, 16, 29, mx + 2, 22, 31, paleAshlar);
    g.box(mx - 1, 17, 31, mx + 1, 20, 32, wroughtIron, MAT_METAL);
  }
  // Sluice drainage arch in embankment
  g.clearBox(86, 6, 24, 98, 20, 30);
  for (let x = 87; x <= 97; x += 3) g.box(x, 6, 28, x, 19, 28, wroughtIron, MAT_METAL);

  // 4 heavy timber pile bents supporting cantilevered pine boardwalk over open canal waterway!
  for (const px of [12, 64, 118, 170]) {
    for (const pz of [36, 72, 106]) {
      g.box(px, 3, pz, px + 4, 33, pz + 4, darkOak);
    }
    g.box(px - 1, 29, 30, px + 5, 33, 111, darkOak);
    strand(g, [[px + 2, 10, 38], [px + 2, 30, 70]], camphorWood, 1);
    strand(g, [[px + 2, 10, 106], [px + 2, 30, 74]], camphorWood, 1);
  }

  // Heavy grooved pine boardwalk deck (z = 31..111, y = 33..35) — deck promenade [16..167, 32..61] kept 100% unobstructed up to y = 74!
  g.box(8, 33, 31, 175, 35, 111, pinePlank);
  for (let x = 12; x <= 172; x += 9) {
    g.box(x, 35, 31, x, 35, 111, weatheredPine);
  }
  // Canal-side timber guard railing & rope hawser along South edge (z = 110..111)
  g.box(8, 46, 110, 175, 48, 111, camphorWood);
  for (let x = 10; x <= 174; x += 14) {
    g.box(x, 36, 110, x + 2, 48, 111, darkOak);
  }

  // High-clearance fishmarket timber canopy & indigo/cream striped sun-awnings over South stall zone (z = 64..110, y = 76..106)
  for (const cx of [14, 66, 118, 170]) {
    stampTimberColumn(g, cx, 66, 36, 78, darkOak, 6);
    stampTimberColumn(g, cx, 106, 36, 74, darkOak, 6);
  }
  stampPavilionRoof(g, {
    x0: 12,
    x1: 172,
    z0: 64,
    z1: 108,
    plate: 78,
    rise: 24,
    hip: false,
    kick: 5,
    cover: copperTile,
    over: 6,
  });
  drape(
    g,
    48,
    8,
    (u, v) => [16 + Math.round((u / 48) * 150), 75 - v, 62 - Math.round(v * 0.4)],
    (x) => (Math.floor(x / 10) % 2 === 0 ? indigoCloth(x, 70, 60) : creamCanvas(x, 70, 60))
  );

  // Crushed-ice wooden fish troughs stocked with silver & salmon catch, live fish tubs, steelyard scale & drying rack (all in z = 68..104!)
  for (const [tx0, tx1] of [[22, 58], [74, 110]]) {
    g.box(tx0, 36, 74, tx1, 47, 94, camphorWood);
    g.box(tx0 + 2, 47, 76, tx1 - 2, 49, 92, crushedIce, MAT_WATER);
    for (let fx = tx0 + 6; fx <= tx1 - 6; fx += 7) {
      g.ellipsoid(fx, 50, 84, 2, 1.5, 5, fx % 2 === 0 ? brightSteel : 0xe07a5f, MAT_METAL);
    }
  }
  // Hooped live-fish tubs & filleting block + hanging brass scale + salted-fish drying rack in East bay
  lathe(g, 132, 82, [[36, 7], [45, 8], [46, 8]], pinePlank);
  lathe(g, 132, 82, [[44, 6.2], [45, 6.2]], springWater, MAT_WATER);
  g.box(146, 36, 76, 164, 48, 92, cutEndgrain);
  g.box(150, 49, 80, 158, 50, 88, crimsonSilk);

  // Hanging brass steelyard balance & storm lantern
  strand(g, [[66, 76, 65], [66, 62, 65]], wroughtIron, 0, MAT_METAL);
  g.box(60, 61, 65, 72, 62, 65, giltBronze, MAT_METAL);
  lathe(g, 62, 65, [[55, 3], [56, 3]], giltBronze, MAT_METAL);
  stampGooseneckLamp(g, 16, 36, 18, 0, 1, 46);
  stampGooseneckLamp(g, 168, 36, 18, 0, 1, 46);

  return finish(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'bridge_aqueduct',
      purpose: 'Canal-side dressed stone embankment and pile-supported pine fishmarket boardwalk with open waterway under-clearance and iced fish stalls',
      archRiseCells: 4,
      deck: { x0: 16, x1: 167, z0: 32, z1: 61, y: deckY },
      underVoid: { x0: 20, x1: 114, y0: 7, y1: 31, z0: 38, z1: 102 },
    },
  });
}

/* ============================================================================
 * 9. c8_str_coach_relay_post — 马车换乘驿 (192x128x142 @ 0.0625m)
 * ========================================================================== */
function buildCoachRelayPost(id, ctx) {
  const g = grid(196, 132, 146, 1 / 16);
  const deckY = 5;
  buildPavedPlinth(g, 4, 4, 191, 141, deckY, townCobble);

  // Granite carriage wheel-rut guide kerbs across forecourt lane
  for (const rz of [96, 122]) {
    g.box(16, deckY, rz, 179, deckY, rz + 2, paleAshlar);
  }

  // North waiting hall & waybill veranda colonnade (x = 18..177, z = 16..80)
  g.box(18, deckY + 1, 16, 177, 64, 21, bluestone);
  g.box(18, 22, 16, 177, 64, 21, limePlaster);
  for (const wx of [48, 98, 148]) {
    windowBay(g, wx, 28, 16, darkOak, 0x35586e, -1);
  }
  for (const cx of [22, 68, 127, 173]) {
    stampTimberColumn(g, cx, 78, deckY + 1, 64, darkOak, 9);
    stampTimberColumn(g, cx, 20, deckY + 1, 64, darkOak, 6);
  }

  // Waybill clerk counter, stacked leather travel trunks, passenger waiting benches & route timetable board
  g.box(28, deckY + 1, 32, 64, deckY + 16, 46, camphorWood);
  g.box(26, deckY + 16, 30, 66, deckY + 18, 48, pinePlank);
  g.box(34, deckY + 19, 36, 48, deckY + 20, 43, creamCanvas);
  lathe(g, 58, 38, [[deckY + 19, 2], [deckY + 24, 2.5]], 0xffca68, MAT_GLOW);

  stampBenchX(g, 80, deckY + 1, 28, 34);
  stampBenchX(g, 132, deckY + 1, 28, 32);
  // Luggage trunks & bound mail sacks
  g.box(138, deckY + 1, 50, 156, deckY + 11, 62, camphorWood);
  g.box(141, deckY + 12, 52, 153, deckY + 19, 60, saffronCloth);
  g.box(138, deckY + 5, 50, 156, deckY + 6, 62, giltBronze, MAT_METAL);

  // Main waiting colonnade roof + upper hay-storage loft gable dormer with hoisting beam!
  stampPavilionRoof(g, {
    x0: 18,
    x1: 177,
    z0: 16,
    z1: 80,
    plate: 64,
    rise: 48,
    hip: true,
    kick: 7,
    cover: greyTile,
    over: 8,
  });
  // Central hay-loft dormer (x = 78..117, z = 44..78, y = 66..126)
  g.box(78, 66, 44, 117, 102, 76, ochrePlaster);
  g.clearBox(89, 70, 72, 106, 94, 78);
  g.box(89, 70, 72, 106, 82, 74, goldenHay);
  g.box(96, 98, 66, 99, 100, 86, darkOak);
  stampPavilionRoof(g, {
    x0: 76,
    x1: 119,
    z0: 42,
    z1: 78,
    plate: 102,
    rise: 22,
    hip: false,
    kick: 4,
    cover: greyTile,
    over: 5,
  });

  // Projecting South high-clearance Porte-Cochere carriage canopy (x = 64..131, z = 80..120, keeping clearPassage [72..123, 6..52, 82..122] 100% open!)
  stampTimberColumn(g, 66, 118, deckY + 1, 58, darkOak, 7);
  stampTimberColumn(g, 129, 118, deckY + 1, 58, darkOak, 7);
  stampPavilionRoof(g, {
    x0: 64,
    x1: 131,
    z0: 78,
    z1: 120,
    plate: 58,
    rise: 24,
    hip: false,
    kick: 5,
    cover: copperTile,
    over: 6,
  });

  // West forecourt: carved bluestone horse-watering trough + iron hitching rail
  g.box(18, deckY + 1, 98, 50, deckY + 11, 114, paleAshlar);
  g.box(21, deckY + 7, 101, 47, deckY + 10, 111, springWater, MAT_WATER);
  g.box(20, deckY + 1, 122, 22, deckY + 18, 124, darkOak);
  g.box(48, deckY + 1, 122, 50, deckY + 18, 124, darkOak);
  g.box(19, deckY + 15, 122, 51, deckY + 17, 124, wroughtIron, MAT_METAL);

  // East forecourt: 3-step cut-stone carriage mounting block (上马石) & distance signpost lantern
  g.box(144, deckY + 1, 100, 168, deckY + 5, 116, bluestone);
  g.box(150, deckY + 6, 100, 168, deckY + 10, 116, paleAshlar);
  g.box(156, deckY + 11, 100, 168, deckY + 15, 116, warmSandstone);
  stampGooseneckLamp(g, 176, deckY + 1, 120, -1, 0, 56);

  return finish(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Town-gate coach relay waiting colonnade and high-clearance porte-cochere with hay-loft dormer, horse trough, and stone mounting block',
      deck: { x0: 16, x1: 179, z0: 16, z1: 129, y: deckY },
      clearPassage: { x0: 74, x1: 121, y0: deckY + 1, y1: 52, z0: 82, z1: 116 },
      canopyY: 56,
      focalBox: { x0: 76, x1: 119, y0: deckY + 1, y1: 126, z0: 42, z1: 78 },
    },
  });
}

/* ============================================================================
 * 10. c8_str_spice_driedfruit_arcade — 香料干果廊 (170x110x128 @ 0.0625m)
 * ========================================================================== */
function buildSpiceDriedfruitArcade(id, ctx) {
  const g = grid(174, 114, 132, 1 / 16);
  const deckY = 5;
  buildPavedPlinth(g, 4, 4, 169, 127, deckY, warmPlazaStone);

  // 3-Bay Carved Sandstone Vaulted Bazaar Arcade (x = 16..157, North arches z = 20..26, South arches z = 98..104)
  const pierXs = [16, 62, 110, 156];
  for (const zWall of [20, 98]) {
    g.box(16, 48, zWall, 158, 62, zWall + 5, warmSandstone);
    for (const px of pierXs) {
      g.box(px, deckY + 1, zWall - 1, px + 6, 62, zWall + 6, paleAshlar);
      g.box(px - 1, deckY + 1, zWall - 2, px + 7, deckY + 6, zWall + 7, bluestone);
    }
    // Semicircular voussoir stone arch cutouts between piers
    for (const [ax0, ax1] of [[23, 61], [69, 109], [117, 155]]) {
      const mid = (ax0 + ax1) / 2;
      const rad = (ax1 - ax0) / 2;
      for (let x = ax0; x <= ax1; x += 1) {
        const dx = Math.abs(x - mid);
        const rise = Math.round(Math.sqrt(Math.max(0, rad * rad - dx * dx)) * 0.72);
        const archY = 36 + rise;
        g.box(x, Math.min(48, archY), zWall, x, 48, zWall + 5, warmSandstone);
        g.clearBox(x, deckY + 1, zWall - 1, x, archY - 1, zWall + 6);
        g.box(x, archY, zWall - 1, x, archY + 2, zWall + 6, paleAshlar);
      }
    }
  }
  // Transverse stone tie-arches across East & West ends leaving wide central bazaar walkway [z = 48..77] open!
  for (const xEnd of [16, 154]) {
    g.box(xEnd, 48, 20, xEnd + 5, 62, 103, warmSandstone);
  }

  // Striped saffron-and-crimson fabric sun-awnings projecting from South & North arches
  drape(
    g,
    64,
    12,
    (u, v) => [20 + Math.round((u / 64) * 134), 54 - v, 104 + Math.round(v * 1.1)],
    (x) => (Math.floor(x / 9) % 2 === 0 ? saffronCloth(x, 50, 108) : crimsonSilk(x, 50, 108))
  );

  // Terracotta-tiled bazaar roof with carved stone parapet & rooftop spice-drying trays
  stampPavilionRoof(g, {
    x0: 16,
    x1: 158,
    z0: 20,
    z1: 103,
    plate: 62,
    rise: 42,
    hip: true,
    kick: 6,
    cover: terracottaTile,
    over: 8,
  });

  // North & South stepped cedar spice & dried-fruit display stalls (leaving central promenade z = 48..76 completely clear!)
  const spiceColors = [saffronCloth, crimsonSilk, brightFoliage, goldenHay, indigoCloth, jadeCloth];
  for (let bay = 0; bay < 6; bay += 1) {
    const bx0 = 26 + bay * 21;
    const bx1 = bx0 + 16;
    // North stall bins (z = 27..44)
    g.box(bx0, deckY + 1, 28, bx1, deckY + 12, 43, camphorWood);
    g.box(bx0 + 2, deckY + 12, 30, bx1 - 2, deckY + 15, 36, spiceColors[bay]);
    g.box(bx0 + 2, deckY + 11, 37, bx1 - 2, deckY + 13, 42, spiceColors[(bay + 2) % 6]);
    // South burlap sacks & ceramic oil amphorae (z = 80..95)
    if (bay % 2 === 0) {
      lathe(g, bx0 + 5, 87, [[deckY + 1, 4], [deckY + 8, 5.5], [deckY + 13, 4.5], [deckY + 15, 5]], creamCanvas);
      lathe(g, bx0 + 5, 87, [[deckY + 15, 3.8], [deckY + 16, 3.8]], spiceColors[(bay + 1) % 6]);
      lathe(g, bx0 + 13, 88, [[deckY + 1, 3], [deckY + 7, 4.5], [deckY + 12, 2], [deckY + 14, 3]], terracottaTile);
    } else {
      g.box(bx0, deckY + 1, 81, bx1, deckY + 11, 94, pinePlank);
      g.box(bx0 + 2, deckY + 11, 83, bx1 - 2, deckY + 14, 92, spiceColors[bay]);
      g.box(bx0 + 6, deckY + 14, 86, bx0 + 10, deckY + 16, 89, giltBronze, MAT_METAL);
    }
  }

  // Braided red-chili & white-garlic garlands hanging beside the stone piers + brass bazaar lanterns
  for (const gx of [24, 60, 108, 154]) {
    strand(g, [[gx, 48, 27], [gx, 28, 27]], gx % 8 === 0 ? crimsonSilk : creamCanvas, 1);
    strand(g, [[gx, 48, 97], [gx, 28, 97]], gx % 8 === 0 ? creamCanvas : crimsonSilk, 1);
  }
  for (const lx of [42, 89, 136]) {
    g.box(lx, 54, 61, lx + 1, 62, 62, wroughtIron, MAT_METAL);
    lathe(g, lx, 61, [[48, 2.5], [51, 3.5], [54, 2]], 0xffc864, MAT_GLOW);
  }

  return finish(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Three-bay vaulted sandstone spice and dried-fruit bazaar arcade with striped sun-awnings, stepped spice bins, amphorae, and chili garlands',
      deck: { x0: 14, x1: 159, z0: 16, z1: 115, y: deckY },
      clearPassage: { x0: 28, x1: 145, y0: deckY + 1, y1: 46, z0: 48, z1: 76 },
      canopyY: 60,
      focalBox: { x0: 16, x1: 158, y0: deckY + 1, y1: 106, z0: 20, z1: 103 },
    },
  });
}

/* ============================================================================
 * 11. c8_str_livestock_trade_pen — 牲口交易栏 (188x100x152 @ 0.0625m)
 * ========================================================================== */
function buildLivestockTradePen(id, ctx) {
  const g = grid(192, 104, 156, 1 / 16);
  const deckY = 5;
  buildPavedPlinth(g, 4, 4, 187, 151, deckY, paddockEarth);

  // Central cobbled buyer inspection lane running North-South (x = 76..115)
  g.box(76, deckY, 18, 115, deckY, 145, townCobble);

  // Rear outer town-wall masonry backdrop (z = 8..17, y = 6..78) with crenellated parapet
  g.box(12, deckY + 1, 8, 179, 68, 16, bluestone);
  g.box(11, 66, 7, 180, 69, 17, paleAshlar);
  for (let mx = 14; mx <= 172; mx += 18) {
    g.box(mx, 70, 8, mx + 10, 77, 16, bluestone);
    g.box(mx - 1, 77, 7, mx + 11, 78, 17, paleAshlar);
  }

  // Broad half-timbered Broker & Fodder Shed leaning forward from town wall (x = 16..175, z = 17..76)
  for (const cx of [20, 72, 119, 171]) {
    stampTimberColumn(g, cx, 74, deckY + 1, 52, darkOak, 8);
    stampTimberColumn(g, cx, 20, deckY + 1, 56, darkOak, 6);
  }
  stampPavilionRoof(g, {
    x0: 16,
    x1: 175,
    z0: 17,
    z1: 76,
    plate: 54,
    rise: 40,
    hip: false,
    kick: 4,
    sag: 3,
    cover: bambooWicker,
    over: 8,
  });

  // Broker tally desk, hanging forged-iron livestock brand plaques & stacked golden hay bales under shed (leaving central x = 76..115 clear!)
  g.box(24, deckY + 1, 24, 66, deckY + 22, 48, goldenHay);
  g.box(28, deckY + 23, 28, 60, deckY + 36, 44, goldenHay);
  g.box(24, deckY + 11, 24, 66, deckY + 12, 48, camphorWood);

  g.box(126, deckY + 1, 28, 162, deckY + 15, 44, camphorWood);
  g.box(124, deckY + 15, 26, 164, deckY + 17, 46, pinePlank);
  // Hanging branding-iron tally plaques & leather horse harnesses
  g.box(126, 42, 74, 166, 44, 75, darkOak);
  for (let px = 130; px <= 162; px += 8) {
    g.box(px, 32, 74, px + 4, 41, 75, wroughtIron, MAT_METAL);
    g.set(px + 2, 36, 75, giltBronze(px, 36, 75), MAT_METAL);
  }

  // East & West double-rail heavy oak livestock corrals in forecourt (z = 78..142, keeping central buyer lane x = 76..115 100% open!)
  const buildCorral = (cx0, cx1, gateSide) => {
    for (let x = cx0; x <= cx1; x += 17) {
      g.box(x, deckY + 1, 78, x + 3, deckY + 22, 81, darkOak);
      g.box(x, deckY + 1, 139, x + 3, deckY + 22, 142, darkOak);
    }
    for (let z = 78; z <= 140; z += 15) {
      g.box(cx0, deckY + 1, z, cx0 + 3, deckY + 22, z + 3, darkOak);
      g.box(cx1 - 2, deckY + 1, z, cx1 + 1, deckY + 22, z + 3, darkOak);
    }
    for (const ry of [deckY + 9, deckY + 17]) {
      g.box(cx0, ry, 79, cx1, ry + 2, 80, weatheredPine);
      g.box(cx0, ry, 140, cx1, ry + 2, 141, weatheredPine);
      g.box(cx0 + 1, ry, 79, cx0 + 2, ry + 2, 141, weatheredPine);
      g.box(cx1 - 1, ry, 79, cx1, ry + 2, 141, weatheredPine);
    }
    // Open gate swing into central trading lane
    const gx = gateSide < 0 ? cx1 - 2 : cx0;
    g.clearBox(gx - 1, deckY + 1, 98, gx + 3, deckY + 23, 120);
  };
  buildCorral(16, 71, -1);
  buildCorral(120, 175, 1);

  // V-slatted timber hay manger in West corral & carved bluestone horse-drinking trough in East corral
  g.box(28, deckY + 1, 96, 58, deckY + 14, 110, camphorWood);
  g.box(30, deckY + 12, 98, 56, deckY + 18, 108, goldenHay);

  g.box(132, deckY + 1, 100, 164, deckY + 11, 116, paleAshlar);
  g.box(135, deckY + 8, 103, 161, deckY + 10, 113, springWater, MAT_WATER);
  // Iron-ringed stone hitching bollards & market lamps
  for (const hx of [73, 118]) {
    lathe(g, hx, 136, [[deckY + 1, 3.5], [deckY + 18, 2.5], [deckY + 22, 3.5]], paleAshlar);
    g.box(hx - 1, deckY + 15, 139, hx + 1, deckY + 18, 140, wroughtIron, MAT_METAL);
  }
  stampGooseneckLamp(g, 74, deckY + 1, 82, 1, 0, 50);

  return finish(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Town-wall livestock trading paddock with thatched fodder and broker shed, twin heavy-timber corrals, hay manger, and watering trough',
      deck: { x0: 14, x1: 177, z0: 16, z1: 141, y: deckY },
      clearPassage: { x0: 78, x1: 113, y0: deckY + 1, y1: 46, z0: 86, z1: 138 },
      canopyY: 52,
      focalBox: { x0: 16, x1: 175, y0: deckY + 1, y1: 96, z0: 17, z1: 76 },
    },
  });
}

/* ============================================================================
 * 12. c8_str_stone_arch_skybridge — 石拱过街楼 (198x146x114 @ 0.0625m)
 * ========================================================================== */
function buildStoneArchSkybridge(id, ctx) {
  const g = grid(202, 150, 118, 1 / 16);
  const deckY = 54;

  // Continuous cobbled alleyway roadbed & drainage kerbs (y = 0..4) connecting West & East piers
  g.box(2, 0, 4, 199, 2, 113, townCobble);
  g.box(4, 3, 6, 197, 4, 111, townCobble);
  for (const xKerb of [48, 153]) {
    g.box(xKerb - 1, 5, 8, xKerb + 1, 6, 109, paleAshlar);
    g.box(xKerb + (xKerb < 100 ? 2 : -2), 4, 8, xKerb + (xKerb < 100 ? 3 : -3), 4, 109, canalWater, MAT_WATER);
  }

  // West (x = 6..47) & East (x = 154..195) 2-story flanking masonry gatehouse piers
  for (const [px0, px1, sideSign] of [[6, 47, -1], [154, 195, 1]]) {
    g.box(px0, 5, 16, px1, 54, 101, bluestone);
    g.box(px0, 55, 18, px1, 94, 99, limePlaster);
    // Rusticated corner ashlar quoins
    for (let y = 5; y <= 52; y += 8) {
      g.box(px0 - 1, y, 15, px0 + 4, y + 4, 20, paleAshlar);
      g.box(px1 - 4, y, 15, px1 + 1, y + 4, 20, paleAshlar);
      g.box(px0 - 1, y, 97, px0 + 4, y + 4, 102, paleAshlar);
      g.box(px1 - 4, y, 97, px1 + 1, y + 4, 102, paleAshlar);
    }
    // Hollow upper stair lobby opening directly onto the skybridge deck at y = 55!
    g.clearBox(px0 + 6, 55, 40, px1 - 6, 90, 77);
    const outerX = sideSign < 0 ? px0 : px1;
    windowBay(g, Math.round((px0 + px1) / 2), 24, 101, darkOak, 0x36576e, 1);
    windowBay(g, Math.round((px0 + px1) / 2), 24, 16, darkOak, 0x36576e, -1);
    g.clearBox(outerX - 2, 66, 50, outerX + 2, 82, 67);
    g.box(outerX, 66, 50, outerX, 82, 67, 0xffcc75, MAT_GLOW);
  }

  // Spanning Ribbed Cut-Stone Barrel Vault (x = 48..153, z = 22..95) supporting skybridge deck at y = 54!
  const archMid = 100.5;
  const archHalf = 53;
  for (let x = 48; x <= 153; x += 1) {
    const u = Math.abs(x - archMid) / archHalf;
    const archCurve = Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 31);
    const intradosY = 19 + archCurve;
    // Solid spandrel masonry above arch curve up to deck level y = 53
    g.box(x, intradosY, 22, x, 53, 95, bluestone);
    // Molded pale-ashlar arch ribs on outer faces & transverse vault ribs
    g.box(x, Math.max(5, intradosY - 2), 21, x, intradosY + 1, 24, paleAshlar);
    g.box(x, Math.max(5, intradosY - 2), 93, x, intradosY + 1, 96, paleAshlar);
    if (x % 18 === 0) {
      g.box(x, Math.max(5, intradosY - 1), 22, x + 2, intradosY, 95, paleAshlar);
    }
  }
  // Keystone relief & storm lantern suspended above y = 43 (keeping underVoid y = 6..42 completely clear!)
  g.box(98, 48, 20, 103, 55, 24, warmSandstone);
  g.box(98, 48, 93, 103, 55, 97, warmSandstone);
  g.box(100, 48, 58, 101, 51, 59, wroughtIron, MAT_METAL);
  g.box(99, 44, 57, 102, 47, 60, 0xffcb68, MAT_GLOW);

  // Continuous Walkable Skybridge Deck (x = 12..189, z = 24..93, y = 54)
  // Central walkway [36..165, 42..75] is 100% unobstructed from y = 55..93 (2.43m > 2.0m headroom)!
  g.box(12, 53, 23, 189, 54, 94, warmPlazaStone);
  g.box(34, 54, 42, 167, 54, 75, pinePlank);

  // Flanking carved stone balustrades, half-timbered arched gallery colonnades & flowerboxes (z = 23..40 & z = 77..94)
  for (const zSide of [24, 91]) {
    const outSign = zSide > 58 ? 1 : -1;
    g.box(46, 55, zSide, 155, 67, zSide + 2, paleAshlar);
    for (let x = 50; x <= 150; x += 8) {
      g.clearBox(x, 58, zSide - 1, x + 4, 64, zSide + 3);
    }
    for (const cx of [48, 74, 101, 127, 153]) {
      stampTimberColumn(g, cx, zSide + 1, 55, 94, darkOak, 6);
    }
    // Window flowerboxes hanging outside gallery balustrades
    for (const fx of [61, 114, 140]) {
      const fz = zSide + outSign * 3;
      g.box(fx - 5, 63, fz, fx + 5, 66, fz + 2, camphorWood);
      g.box(fx - 4, 67, fz, fx + 4, 68, fz + 2, midFoliage);
      g.set(fx - 2, 69, fz + 1, 0xe35b40);
      g.set(fx + 2, 69, fz + 1, 0xf2c94c);
    }
  }

  // Overhanging pitched blue-slate skybridge & pier roofs + central watch-cupola ridge gable
  stampPavilionRoof(g, {
    x0: 6,
    x1: 195,
    z0: 18,
    z1: 99,
    plate: 94,
    rise: 44,
    hip: true,
    kick: 7,
    cover: greyTile,
    over: 6,
  });
  // Central ridge watch-lantern cupola crowning the skybridge (y = 126..147)
  g.box(90, 124, 48, 111, 136, 69, darkOak);
  g.box(93, 128, 51, 108, 134, 66, 0xffca68, MAT_GLOW);
  stampPavilionRoof(g, {
    x0: 88,
    x1: 113,
    z0: 46,
    z1: 71,
    plate: 136,
    rise: 10,
    hip: true,
    kick: 3,
    cover: copperTile,
    over: 3,
  });

  // Ground-level flanking streetlamps beside West & East piers
  stampGooseneckLamp(g, 38, 5, 105, 0, 1, 44);
  stampGooseneckLamp(g, 163, 5, 105, 0, 1, 44);

  return finish(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'bridge_aqueduct',
      purpose: 'Vaulted cut-stone single-arch alley skybridge with flanking two-story gatehouse piers, covered timber gallery, and clear carriage underpass',
      archRiseCells: 4,
      deck: { x0: 36, x1: 165, z0: 42, z1: 75, y: deckY },
      underVoid: { x0: 56, x1: 145, y0: 6, y1: 42, z0: 20, z1: 97 },
    },
  });
}

/* ============================================================================
 * 13. c8_str_sundial_shadow_altar — 石晷日影坛 (Small Prop @ 0.007m <= 0.008m)
 * ========================================================================== */
function buildSundialShadowAltar(id, ctx) {
  const g = grid(98, 104, 98, 0.008);
  const cx = 49;
  const cz = 49;

  // Stepped octagonal bluestone base terrace (y = 0..16, diameter ~90 cells = 0.72m <= 1.2m)
  for (let i = -45; i <= 45; i += 1) {
    for (let j = -45; j <= 45; j += 1) {
      const oct = Math.max(Math.abs(i), Math.abs(j), Math.round((Math.abs(i) + Math.abs(j)) * 0.71));
      if (oct <= 44) g.box(cx + i, 0, cz + j, cx + i, 5, cz + j, darkGranite);
      if (oct <= 37) g.box(cx + i, 6, cz + j, cx + i, 10, cz + j, bluestone);
      if (oct <= 30) g.box(cx + i, 11, cz + j, cx + i, 15, cz + j, paleAshlar);
    }
  }
  relief(g, cx - 10, 6, cz + 36, 20, 4, giltBronze);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      lathe(g, cx + sx * 25, cz + sz * 25, [[10, 3], [16, 2.2], [20, 3.2], [23, 1.2]], giltBronze, MAT_METAL);
    }
  }

  // Turned waisted granite & bronze sundial pedestal column (y = 16..50)
  lathe(
    g,
    cx,
    cz,
    [
      [16, 19],
      [20, 15],
      [25, 10],
      [35, 9],
      [43, 12],
      [47, 18],
      [50, 25],
    ],
    paleAshlar
  );
  lathe(g, cx, cz, [[24, 11.5], [26, 11.5]], giltBronze, MAT_METAL);
  lathe(g, cx, cz, [[42, 13.5], [44, 13.5]], agedCopper, MAT_METAL);

  // Carved octagonal pale-ashlar & jade-inlaid sundial table (y = 51..59, r = 34)
  for (let i = -35; i <= 35; i += 1) {
    for (let j = -35; j <= 35; j += 1) {
      const oct = Math.max(Math.abs(i), Math.abs(j), Math.round((Math.abs(i) + Math.abs(j)) * 0.71));
      if (oct > 34) continue;
      g.box(cx + i, 51, cz + j, cx + i, 57, cz + j, oct >= 31 ? bluestone : warmSandstone);
      const d = Math.hypot(i, j);
      if (oct <= 31) {
        const ring = (d >= 25 && d <= 27) || (d >= 14 && d <= 15.5);
        g.set(
          cx + i,
          58,
          cz + j,
          ring ? giltBronze(cx + i, 58, cz + j) : paleAshlar(cx + i, 58, cz + j),
          ring ? MAT_METAL : 1
        );
      } else {
        g.box(cx + i, 58, cz + j, cx + i, 59, cz + j, agedCopper, MAT_METAL);
      }
    }
  }

  // 12 radial two-hour (十二时辰) bronze dial lines & cardinal cinnabar/jade compass pips
  for (let h = 0; h < 12; h += 1) {
    const ang = (h / 12) * Math.PI * 2;
    const isCard = h % 3 === 0;
    strand(
      g,
      [
        [cx + Math.cos(ang) * 8, 59, cz + Math.sin(ang) * 8],
        [cx + Math.cos(ang) * 26, 59, cz + Math.sin(ang) * 26],
      ],
      isCard ? crimsonSilk : giltBronze,
      0,
      isCard ? 1 : MAT_METAL
    );
    g.ellipsoid(
      Math.round(cx + Math.cos(ang) * 28),
      59,
      Math.round(cz + Math.sin(ang) * 28),
      1.4,
      1,
      1.4,
      isCard ? jadeCloth : giltBronze
    );
  }

  // Central bronze gnomon mount, inclined gilt-bronze gnomon fin & armillary meridian ring (y = 59..98)
  lathe(g, cx, cz, [[59, 7.5], [62, 6], [65, 4]], wroughtIron, MAT_METAL);
  for (let s = 0; s <= 32; s += 1) {
    const gy = 63 + s;
    const gzNorth = cz - Math.round(s * 0.62);
    const gzBack = Math.min(cz + 8, gzNorth + Math.max(3, 14 - Math.floor(s * 0.35)));
    g.box(cx - 1, gy, gzNorth, cx + 1, gy, gzBack, s % 6 === 0 ? agedCopper : giltBronze, MAT_METAL);
  }
  strand(g, [[cx, 59, cz + 14], [cx, 74, cz + 11], [cx, 86, cz - 10]], giltBronze, 1, MAT_METAL);
  for (let k = 0; k < 20; k += 1) {
    const a0 = (k / 20) * Math.PI * 2;
    const a1 = ((k + 1) / 20) * Math.PI * 2;
    strand(
      g,
      [
        [cx, 77 + Math.sin(a0) * 18, cz + Math.cos(a0) * 18],
        [cx, 77 + Math.sin(a1) * 18, cz + Math.cos(a1) * 18],
      ],
      wroughtIron,
      1,
      MAT_METAL
    );
  }
  g.ellipsoid(cx, 96, cz - 20, 2, 2, 2, 0xffd166, MAT_GLOW);

  return finish(id, g, ctx);
}

/* ============================================================================
 * 14. c8_str_guild_crest_pillar — 行会徽章柱 (Small Prop @ 0.007m, height <= 1.13m <= 1.2m)
 * ========================================================================== */
function buildGuildCrestPillar(id, ctx) {
  const g = grid(108, 160, 108, 0.007);
  const cx = 54;
  const cz = 54;

  // 3-tier granite milestone plinth with rain-drainage grooves & corner bronze rivets (y = 0..24)
  g.box(cx - 38, 0, cz - 38, cx + 38, 7, cz + 38, darkGranite);
  g.box(cx - 31, 8, cz - 31, cx + 31, 15, cz + 31, bluestone);
  g.box(cx - 25, 16, cz - 25, cx + 25, 23, cz + 25, paleAshlar);
  // Rain-runoff channels carved on 4 faces of lower step
  g.clearBox(cx - 3, 6, cz - 38, cx + 3, 7, cz - 32);
  g.clearBox(cx - 3, 6, cz + 32, cx + 3, 7, cz + 38);
  g.clearBox(cx - 38, 6, cz - 3, cx - 32, 7, cz + 3);
  g.clearBox(cx + 32, 6, cz - 3, cx + 38, 7, cz + 3);
  for (const sx of [-34, 32]) {
    for (const sz of [-34, 32]) {
      g.box(cx + sx, 7, cz + sz, cx + sx + 2, 10, cz + sz + 2, giltBronze, MAT_METAL);
    }
  }
  relief(g, cx - 16, 9, cz + 31, 32, 5, warmSandstone);

  // Sculpted lotus-petal stone collar (y = 24..37)
  lathe(g, cx, cz, [[24, 22], [28, 18], [33, 21], [37, 16]], warmSandstone);
  for (let p = 0; p < 8; p += 1) {
    const ang = (p / 8) * Math.PI * 2;
    g.ellipsoid(
      Math.round(cx + Math.cos(ang) * 19),
      31,
      Math.round(cz + Math.sin(ang) * 19),
      3.5,
      4.5,
      3.5,
      paleAshlar
    );
  }

  // Tapered fluted granite obelisk shaft (y = 38..122) with chased bronze collar bands
  for (let y = 38; y <= 122; y += 1) {
    const half = 15 - Math.floor(((y - 38) / 84) * 4);
    g.box(cx - half, y, cz - half + 2, cx + half, y, cz + half - 2, paleAshlar);
    g.box(cx - half + 2, y, cz - half, cx + half - 2, y, cz + half, warmSandstone);
    // Vertical center flutes
    g.box(cx - 2, y, cz - half, cx + 2, y, cz + half, bluestone);
    g.box(cx - half, y, cz - 2, cx + half, y, cz + 2, bluestone);
  }
  for (const by of [44, 72, 114]) {
    const bh = 16 - Math.floor(((by - 38) / 84) * 4);
    g.box(cx - bh, by, cz - bh, cx + bh, by + 2, cz + bh, giltBronze, MAT_METAL);
  }

  // 4 directional forged-iron scroll arms (y = 104..114) suspending 4 distinct guild heraldic shields (y = 78..102)
  const arms = [
    [0, 1, crimsonSilk, giltBronze],   // +Z South: Blacksmith hammer & anvil on crimson
    [0, -1, indigoCloth, goldenHay],   // -Z North: Baker/farmer wheat-sheaf on indigo
    [1, 0, jadeCloth, giltBronze],     // +X East: Merchant balance-scale on jade
    [-1, 0, saffronCloth, agedCopper], // -X West: Weaver shuttle on saffron
  ];
  for (const [dx, dz, fieldMat, emblemMat] of arms) {
    const armOut = 44;
    strand(
      g,
      [
        [cx + dx * 12, 108, cz + dz * 12],
        [cx + dx * 28, 112, cz + dz * 28],
        [cx + dx * armOut, 108, cz + dz * armOut],
      ],
      wroughtIron,
      1.5,
      MAT_METAL
    );
    strand(
      g,
      [
        [cx + dx * 13, 98, cz + dz * 13],
        [cx + dx * 26, 108, cz + dz * 26],
      ],
      wroughtIron,
      1,
      MAT_METAL
    );
    // Suspension chains & carved shield at radius 32
    const sx = cx + dx * 32;
    const sz = cz + dz * 32;
    strand(g, [[sx, 109, sz], [sx, 101, sz]], giltBronze, 1, MAT_METAL);
    for (let sy = 78; sy <= 101; sy += 1) {
      const taper = sy < 86 ? Math.max(2, sy - 76) : 10;
      if (dx === 0) {
        g.box(sx - taper, sy, sz - 1, sx + taper, sy, sz + 1, fieldMat);
        if (sy === 101 || Math.abs(taper) <= 3) {
          g.box(sx - taper, sy, sz - 1, sx + taper, sy, sz + 1, giltBronze, MAT_METAL);
        }
      } else {
        g.box(sx - 1, sy, sz - taper, sx + 1, sy, sz + taper, fieldMat);
        if (sy === 101 || Math.abs(taper) <= 3) {
          g.box(sx - 1, sy, sz - taper, sx + 1, sy, sz + taper, giltBronze, MAT_METAL);
        }
      }
    }
    // Raised guild emblem icon in center of shield
    if (dx === 0) {
      g.box(sx - 1, 84, sz - 2, sx + 1, 96, sz + 2, emblemMat, MAT_METAL);
      g.box(sx - 5, 93, sz - 2, sx + 5, 96, sz + 2, emblemMat, MAT_METAL);
    } else {
      g.box(sx - 2, 84, sz - 1, sx + 2, 96, sz + 1, emblemMat, MAT_METAL);
      g.box(sx - 2, 93, sz - 5, sx + 2, 96, sz + 5, emblemMat, MAT_METAL);
    }
  }

  // Corbelled capital, verdigris-copper pyramidal cap, wrought-iron beacon lantern & bronze finial (y = 123..157 -> 158 * 0.007 = 1.106m <= 1.20m!)
  g.box(cx - 16, 123, cz - 16, cx + 16, 126, cz + 16, bluestone);
  for (let s = 0; s < 7; s += 1) {
    const r = 18 - s * 2;
    g.box(cx - r, 127 + s, cz - r, cx + r, 127 + s, cz + r, copperTile);
  }
  g.box(cx - 7, 134, cz - 7, cx + 7, 146, cz + 7, wroughtIron, MAT_METAL);
  g.box(cx - 5, 136, cz - 5, cx + 5, 144, cz + 5, 0xffca66, MAT_GLOW);
  for (let s = 0; s < 5; s += 1) {
    const r = 9 - s * 2;
    g.box(cx - r, 147 + s, cz - r, cx + r, 147 + s, cz + r, agedCopper, MAT_METAL);
  }
  lathe(g, cx, cz, [[152, 2.5], [155, 1.5], [157, 0.8]], giltBronze, MAT_METAL);

  return finish(id, g, ctx);
}

/* ============================================================================
 * Descriptor Registry & Tight-Span Upgrade Map for Wave 01 Carbon-04 (14 IDs)
 * ========================================================================== */

const PART1_MASTERCRAFT_SPECS = Object.freeze({
  c8_str_fountain_plaza: { build: buildFountainPlaza, vs: 1 / 16, span: [168, 105, 168] },
  c8_str_gate_bulletin_kiosk: { build: buildGateBulletinKiosk, vs: 1 / 16, span: [152, 119, 116] },
  c8_str_open_timber_stage: { build: buildOpenTimberStage, vs: 1 / 16, span: [180, 135, 140] },
  c8_str_bell_drum_platform: { build: buildBellDrumPlatform, vs: 1 / 16, span: [144, 157, 132] },
  c8_str_locust_shade_court: { build: buildLocustShadeCourt, vs: 1 / 16, span: [170, 142, 154] },
  c8_str_nightwatch_booth: { build: buildNightwatchBooth, vs: 1 / 16, span: [131, 115, 118] },
  c8_str_open_smithy_shed: { build: buildOpenSmithyShed, vs: 1 / 16, span: [160, 125, 128] },
  c8_str_fishmarket_boardwalk: { build: buildFishmarketBoardwalk, vs: 1 / 16, span: [180, 110, 118] },
  c8_str_coach_relay_post: { build: buildCoachRelayPost, vs: 1 / 16, span: [188, 132, 138] },
  c8_str_spice_driedfruit_arcade: { build: buildSpiceDriedfruitArcade, vs: 1 / 16, span: [166, 113, 124] },
  c8_str_livestock_trade_pen: { build: buildLivestockTradePen, vs: 1 / 16, span: [184, 102, 148] },
  c8_str_stone_arch_skybridge: { build: buildStoneArchSkybridge, vs: 1 / 16, span: [202, 150, 112] },
  c8_str_sundial_shadow_altar: { build: buildSundialShadowAltar, vs: 0.008, span: [89, 99, 89] },
  c8_str_guild_crest_pillar: { build: buildGuildCrestPillar, vs: 0.007, span: [91, 158, 91] },
});

export function upgradeStreetPart1Entry(entry) {
  const cfg = PART1_MASTERCRAFT_SPECS[entry.id];
  if (!cfg) return entry;

  const [w, h, d] = cfg.span.map((n) => +(n * cfg.vs).toFixed(5));
  const overrides = {
    streetSceneMeta: Object.freeze({
      ...entry.streetSceneMeta,
      footprintMeters: Object.freeze([+w.toFixed(4), +d.toFixed(4)]),
    }),
  };

  if (entry.buildingMeta) {
    const baseFloor = entry.buildingMeta.floors[0];
    overrides.buildingMeta = Object.freeze({
      ...entry.buildingMeta,
      doorClearWidthM: Math.max(1.75, entry.buildingMeta.doorClearWidthM),
      doorClearHeightM: Math.max(2.35, entry.buildingMeta.doorClearHeightM),
      floors: Object.freeze([
        Object.freeze({
          ...baseFloor,
          bottomY: 0,
          topY: +(5 * cfg.vs).toFixed(4),
          y: +(5 * cfg.vs).toFixed(4),
          minX: +(-w * 0.45).toFixed(4),
          maxX: +(w * 0.45).toFixed(4),
          minZ: +(-d * 0.45).toFixed(4),
          maxZ: +(d * 0.45).toFixed(4),
        }),
      ]),
    });
  }

  return upgrade(entry, cfg.build, cfg.vs, cfg.span, overrides);
}
