/**
 * @file src/content/packs/buildings_rural/rural_artisan_cottages_and_mills/art_silverwoods_weavers_loom_cottage.js
 * Silverwoods Weaver's Loom-Porch Cottage (`whispering_forest`, `concord_emerald_bough`).
 *
 * Sculpted at VS = 0.05m (6.40m W x 5.50m H x 5.20m D -> 128 x 110 x 104 occupied vox):
 * - Pale silver-birch timber & warm ivory plaster woodland cottage on moss-kissed plinth
 * - Steep olive-slate cedar-shingled pitched roof blanketed in sculpted emerald moss cushions
 * - Covered wrap-around dye-porch draping 6-connected pleated bolts of emerald, indigo, and
 *   saffron dyed silk cloth (`silk`) straight from overhead eave drying poles
 * - Wide unobstructed leaf-arch doorway (`1.40m` clear >= `1.30m`) revealing a hero upright
 *   wooden tapestry loom with cream warp threads & half-woven colored band
 * - Three hollowed dry carved stone dye-tubs (`dryShell: true, initialMass: 0`) with pigment
 *   rim tints, rolled silk bolt rack, stirring paddles, hanging brass woodland lanterns & ferns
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
  drawDryStaveVat,
  drawHangingLantern,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishArtisanHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './artisan_helpers.js';

export const entryId = 'art_silverwoods_weavers_loom_cottage';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'whispering_forest';
export const CANONICAL_SUB_BIOME_ID = 'ancient_dense_pinewood';
export const ATLAS_BELT_ID = 'silverwoods';
export const POLITY_ID = 'concord_emerald_bough';
export const DOOR_CLEAR_WIDTH_M = 1.4; // 28 vox unobstructed leaf-arch doorway!

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'silk',
  'foliage',
  'iron',
  'brass',
  'soil',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'tub_weaver_dye_emerald',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 1.4, y: 0.45, z: 0.85 }),
    rimY: 0.75,
    capacityLiters: 110,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
  Object.freeze({
    id: 'tub_weaver_dye_indigo',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 2.25, y: 0.45, z: 0.85 }),
    rimY: 0.75,
    capacityLiters: 110,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
  Object.freeze({
    id: 'tub_weaver_dye_saffron',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 1.85, y: 0.45, z: 1.65 }),
    rimY: 0.75,
    capacityLiters: 110,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

/**
 * Draw a pleated 2-vox thick dyed silk cloth bolt hanging straight down from an overhead
 * timber pole (6-connected right into pole beam so zero voxels float at LOD0 or LOD1!).
 */
function drawHangingSilkBolt(g, x0, x1, yTopPole, zPole, dropLen, silkFn, fringeFn, poleFn) {
  // Wrap top fold around horizontal drying pole
  fillBox(g, x0 - 1, yTopPole, zPole - 1, x1 + 1, yTopPole + 2, zPole + 2, poleFn, 'timber');
  fillBox(g, x0, yTopPole + 1, zPole - 1, x1, yTopPole + 2, zPole + 2, silkFn, 'silk');
  // Cascading pleated vertical silk curtain with gentle wave undulation
  for (let dy = 0; dy <= dropLen; dy += 1) {
    const y = yTopPole - dy;
    const isFringe = dy >= dropLen - 2;
    for (let x = x0; x <= x1; x += 1) {
      const pleat = Math.round(Math.sin((x - x0) * 0.95 + dy * 0.1) * 0.7);
      const zOff = zPole + pleat;
      if (isFringe && ((x - x0) % 2 === 1)) continue; // Delicate woven tassel fringe!
      fillBox(g, x, y, zOff, x, y, zOff + 1, isFringe ? fringeFn : silkFn, 'silk');
    }
  }
}

/**
 * Draw a hero upright wooden tapestry loom visible through the wide open cottage doorway.
 */
function drawUprightLoom(g, cx, baseY, cz, birchFn, endFn, emeraldFn, indigoFn, saffronFn, warpFn) {
  const x0 = cx - 9;
  const x1 = cx + 9;
  // Two sturdy grounded upright loom posts with wide foot sleds
  for (const lx of [x0, x1 - 1]) {
    fillBox(g, lx, baseY, cz - 4, lx + 1, baseY + 2, cz + 4, birchFn, 'timber');
    fillBox(g, lx, baseY, cz - 1, lx + 1, baseY + 30, cz + 1, birchFn, 'timber');
  }
  // Top warp roller beam, beater bar & lower cloth roller
  fillBox(g, x0 - 1, baseY + 28, cz - 1, x1 + 1, baseY + 30, cz + 1, endFn, 'endgrain');
  fillBox(g, x0, baseY + 18, cz - 1, x1, baseY + 20, cz + 2, birchFn, 'timber');
  fillBox(g, x0, baseY + 7, cz - 1, x1, baseY + 9, cz + 1, endFn, 'endgrain');
  // Taut vertical cream warp strands (upper section)
  for (let x = x0 + 2; x <= x1 - 2; x += 2) {
    fillBox(g, x, baseY + 19, cz, x, baseY + 28, cz + 1, warpFn, 'silk');
  }
  // Half-woven jewel striped tapestry band (`emerald`, `saffron`, `indigo`!)
  fillBox(g, x0 + 2, baseY + 9, cz, x1 - 2, baseY + 12, cz + 1, emeraldFn, 'silk');
  fillBox(g, x0 + 2, baseY + 13, cz, x1 - 2, baseY + 15, cz + 1, saffronFn, 'silk');
  fillBox(g, x0 + 2, baseY + 16, cz, x1 - 2, baseY + 18, cz + 1, indigoFn, 'silk');
  // Wooden bench stool seated squarely before the loom
  fillBox(g, cx - 5, baseY, cz + 6, cx + 5, baseY + 2, cz + 9, birchFn, 'timber');
  fillBox(g, cx - 6, baseY + 3, cz + 5, cx + 6, baseY + 5, cz + 10, endFn, 'timber');
}

function buildGrid() {
  // Occupied target bounds: X = 4..131 (128 = 6.40m), Y = 0..109 (110 = 5.50m), Z = 4..107 (104 = 5.20m)
  const g = new VoxelCraftGrid(136, 116, 112, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 131;
  const zMin = 4;
  const zMax = 107;
  const cx = 68;
  const cz = 56;

  // Cause-driven Silverwoods pale birch, mossy slate cedar shingles, cream plaster & rich silks
  const forestStone = (x, y, z) => shadeColorHex(dressedBlockColor(x, y, z, {
    baseHex: 0x767c76,
    plane: 'xy',
    courseH: 4,
    blockW: 7,
    mortarHex: 0x454a44,
    variation: 0.13,
    seed: 3701,
  }), y <= 6 ? 0.88 : 1.0);
  const ashlarPath = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x9ca195,
    plane: 'xz',
    blockW: 7,
    blockD: 7,
    mortarHex: 0x5c6257,
    variation: 0.1,
    seed: 3709,
  });
  const ivoryPlaster = paint('plaster', 0xe8e4d5, { plane: 'xy', variance: 0.06 });
  const ivoryPlasterZY = paint('plaster', 0xdfd9c8, { plane: 'zy', variance: 0.06 });
  const paleBirch = paint('timber', 0xa89274, { plane: 'xy', plankW: 3, plankLen: 15, variance: 0.08 });
  const paleBirchZY = paint('timber', 0x9c8568, { plane: 'zy', plankW: 3, plankLen: 15, variance: 0.08 });
  const deckTimber = paint('timber', 0x8a6d4f, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.08 });
  const endgrainFn = paint('endgrain', 0xd8be94, { variance: 0.08 });
  const cedarShingle = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x4b5c49,
    plane: 'xz',
    blockW: 5,
    blockD: 4,
    mortarHex: 0x2c372b,
    variation: 0.12,
    seed: 3719,
  });
  const mossLeaf = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 3727);
    return h > 0.65 ? 0x6ba64c : h > 0.3 ? 0x437c34 : 0x2c5a24;
  };
  const forestSoil = (x, y, z) => lerpColorHex(0x473828, 0x5e4c36, hash3(x >> 2, y >> 1, z >> 2, 3733));
  const silkEmerald = paint('silk', 0x1f8e68, { variance: 0.08 });
  const silkIndigo = paint('silk', 0x2c4b9e, { variance: 0.08 });
  const silkSaffron = paint('silk', 0xdc9d24, { variance: 0.08 });
  const silkCream = paint('silk', 0xe6ddc3, { variance: 0.06 });
  const ironFn = paint('metal', 0x2b3036, { variance: 0.06 });
  const brassFn = (x, y, z) => lerpColorHex(0xb88628, 0xf2ce6a, Math.sin(x * 0.3 + y * 0.3 + z * 0.3) * 0.5 + 0.5);
  const lanternGlow = (x, y, z) => {
    const p = Math.sin(x * 0.36 + y * 0.4 + z * 0.34) * 0.5 + 0.5;
    return p > 0.64 ? 0xfff0b2 : p > 0.3 ? 0xffb242 : 0xd96e1c;
  };

  // ---------------------------------------------------------------------------
  // 1. Woodland Moss Clearing, Forest Floor & Flagstone Entry Path (y = 0..2)
  // ---------------------------------------------------------------------------
  fillBox(g, xMin, 0, zMin, xMax, 1, zMax, forestSoil, 'soil');
  // Soft mossy patches carpeting woodland clearing (kept cleanly within x = 4..131!)
  for (const [mx, mz, rx, rz] of [
    [18, 16, 13, 11], [118, 16, 13, 11], [18, 96, 13, 10],
    [116, 98, 14, 9], [68, 12, 22, 8], [122, 54, 9, 18],
  ]) {
    fillEllipsoid(g, mx, 1, mz, rx, 1.8, rz, mossLeaf, 'foliage');
  }
  fillBox(g, 12, 0, 16, 124, 2, 96, ashlarPath, 'stone');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, ashlarPath, 'stone');
  // Stepping stones leading straight to leaf-arch doorway (+Z)
  for (let z = 96; z <= 107; z += 1) {
    fillBox(g, 36, 0, z, 59, 1, z, ashlarPath, 'ashlar');
  }
  // Lush woodland fern clumps around base corners
  for (const [fx, fz] of [[12, 94], [24, 101], [74, 101], [122, 94], [12, 24], [122, 22]]) {
    fillEllipsoid(g, fx, 3, fz, 4.0, 3.2, 3.8, mossLeaf, 'foliage');
  }

  // ---------------------------------------------------------------------------
  // 2. Pale Birch & Ivory-Plaster Weaver's Cottage (`x = 16..80, z = 20..74`)
  // ---------------------------------------------------------------------------
  const wx0 = 16;
  const wx1 = 80;
  const wz0 = 20;
  const wz1 = 74;
  // Moss-kissed stone plinth
  fillBox(g, wx0 - 1, 2, wz0 - 1, wx1 + 1, 11, wz1 + 1, forestStone, 'stone');
  // Soft cream-ivory plaster walls (y = 12..47)
  fillBox(g, wx0, 12, wz0, wx1, 47, wz1, (x, y, z) => (
    x <= wx0 + 2 || x >= wx1 - 2 ? ivoryPlasterZY(x, y, z) : ivoryPlaster(x, y, z)
  ), 'plaster');
  // Hollow cozy loom room interior
  g.clearBox(wx0 + 5, 5, wz0 + 5, wx1 - 5, 44, wz1 - 5);
  fillBox(g, wx0 + 4, 2, wz0 + 4, wx1 - 4, 4, wz1 - 4, deckTimber, 'timber');
  // Wrap-around timber deck extending front (`z=74..96`) and east dye-porch (`x=80..122, z=28..92`)
  fillBox(g, wx0, 2, wz1 - 2, 122, 4, 94, deckTimber, 'timber');
  fillBox(g, wx1 - 2, 2, 28, 122, 4, 94, ashlarPath, 'stone');
  fillBox(g, wx0 - 1, 2, 94, 123, 3, 95, ashlarPath, 'ashlar');

  // Pale birch timber frame posts, rails & diagonal braces
  for (const px of [wx0, 32, 62, wx1 - 2]) {
    fillBox(g, px - 1, 11, wz0 - 1, px + 2, 48, wz0 + 1, paleBirch, 'timber');
    fillBox(g, px - 1, 11, wz1 - 1, px + 2, 48, wz1 + 1, paleBirch, 'timber');
  }
  for (const ry of [11, 29, 46]) {
    fillBox(g, wx0 - 1, ry, wz0 - 1, wx1 + 1, ry + 2, wz0 + 1, paleBirch, 'timber');
    fillBox(g, wx0 - 1, ry, wz1 - 1, wx1 + 1, ry + 2, wz1 + 1, paleBirch, 'timber');
    fillBox(g, wx0 - 1, ry, wz0 - 1, wx0 + 1, ry + 2, wz1 + 1, paleBirchZY, 'timber');
    fillBox(g, wx1 - 1, ry, wz0 - 1, wx1 + 1, ry + 2, wz1 + 1, paleBirchZY, 'timber');
  }
  drawBeam6(g, wx0 + 2, 31, wz0, wx0 + 14, 46, wz0, paleBirch, 'timber', 1, 1, 1);
  drawBeam6(g, wx1 - 3, 31, wz0, wx1 - 14, 46, wz0, paleBirch, 'timber', 1, 1, 1);

  // Unobstructed Woodland Leaf-Arch Front Doorway (`x = 34..61` -> EXACT 28 vox = 1.40m!)
  const doorCX = 47.5;
  for (let y = 5; y <= 43; y += 1) {
    for (let x = 33; x <= 62; x += 1) {
      const ax = Math.abs(x - doorCX);
      const inside = y <= 31 ? ax <= 14.5 : ax <= 14.5 * Math.pow(Math.max(0, 1 - (y - 31) / 12.5), 0.72);
      if (inside) g.clearBox(x, y, wz1 - 7, x, y, wz1 + 3);
    }
  }
  // Carved pale-birch pointed leaf-arch surround framing wide doorway (outside x = 34..61!)
  for (let y = 5; y <= 44; y += 1) {
    for (const s of [-1, 1]) {
      const half = y <= 31 ? 15.5 : 15.5 * Math.pow(Math.max(0, 1 - (y - 31) / 13.5), 0.72);
      const vx = Math.round(doorCX + s * half);
      fillBox(g, vx - (s < 0 ? 1 : 0), y, wz1 - 1, vx + (s > 0 ? 1 : 0), y, wz1 + 2, paleBirch, 'timber');
    }
  }
  // Small emerald moss garland accent crowning leaf arch apex
  fillEllipsoid(g, 47, 46, wz1 + 2, 5, 2.2, 2.2, mossLeaf, 'foliage');

  // Side & rear mullioned glowing cottage windows (clear outer frame layer wx0-3 / wz0-3!)
  for (const [winZ0, winZ1] of [[28, 42], [50, 64]]) {
    fillBox(g, wx0 - 2, 18, winZ0 - 2, wx0 + 2, 34, winZ1 + 2, paleBirchZY, 'timber');
    g.clearBox(wx0 - 3, 20, winZ0, wx0 + 5, 32, winZ1);
    fillBox(g, wx0 + 2, 20, winZ0, wx0 + 3, 32, winZ1, lanternGlow, 'emissive_rune');
    fillBox(g, wx0, 20, Math.round((winZ0 + winZ1) * 0.5), wx0 + 1, 32, Math.round((winZ0 + winZ1) * 0.5) + 1, paleBirchZY, 'timber');
    fillBox(g, wx0, 26, winZ0, wx0 + 1, 27, winZ1, paleBirchZY, 'timber');
  }
  // Rear glowing window (clear straight through wz0-3!)
  fillBox(g, 38, 18, wz0 - 2, 58, 34, wz0 + 2, paleBirch, 'timber');
  g.clearBox(40, 20, wz0 - 3, 56, 32, wz0 + 5);
  fillBox(g, 40, 20, wz0 + 2, 56, 32, wz0 + 3, lanternGlow, 'emissive_rune');
  fillBox(g, 47, 20, wz0, 49, 32, wz0 + 1, paleBirch, 'timber');
  fillBox(g, 40, 26, wz0, 56, 27, wz0 + 1, paleBirch, 'timber');

  // Hero Upright Timber Tapestry Loom standing clearly in view through open doorway!
  drawUprightLoom(g, 48, 5, 42, paleBirch, endgrainFn, silkEmerald, silkIndigo, silkSaffron, silkCream);
  // Warm woodland lantern hanging inside loom room ceiling
  drawHangingLantern(g, 47, 44, 58, 4, ironFn, 'iron', brassFn, lanternGlow);

  // ---------------------------------------------------------------------------
  // 3. Steep Moss-Shingled Pitched Roof & Carved Chimney (`y = 44..109`)
  // ---------------------------------------------------------------------------
  const ridgeZ = 47;
  const roofBaseY = 44;
  const roofPeakY = 82;
  // Solid triangular plaster gable end walls
  for (let y = roofBaseY; y <= roofPeakY; y += 1) {
    const t = (y - roofBaseY) / (roofPeakY - roofBaseY);
    const halfSpan = Math.max(0, Math.round(30 * (1 - t)));
    if (halfSpan >= 2) {
      fillBox(g, wx0, y, ridgeZ - halfSpan, wx0 + 3, y, ridgeZ + halfSpan, ivoryPlasterZY, 'plaster');
      fillBox(g, wx1 - 3, y, ridgeZ - halfSpan, wx1, y, ridgeZ + halfSpan, ivoryPlasterZY, 'plaster');
    }
  }
  // Exposed pale-birch rafter tails
  for (let rx = 12; rx <= 84; rx += 11) {
    drawBeam6(g, rx, roofBaseY - 2, 13, rx, roofPeakY - 1, ridgeZ - 1, paleBirch, 'timber', 1, 1, 1);
    drawBeam6(g, rx, roofBaseY - 2, 81, rx, roofPeakY - 1, ridgeZ + 1, paleBirch, 'timber', 1, 1, 1);
  }
  // Main steep cedar-shingled pitched roof richly blanketed with velvet emerald moss cushions!
  for (let dz = 0; dz <= 36; dz += 1) {
    const t = dz / 36;
    const ry = Math.round(roofPeakY - t * 38);
    fillBox(g, 10, ry - 1, ridgeZ - dz, 86, ry + 1, ridgeZ - dz, cedarShingle, 'tile');
    fillBox(g, 10, ry - 1, ridgeZ + dz, 86, ry + 1, ridgeZ + dz, cedarShingle, 'tile');
    // Organic clustered velvet moss cushions hugging ridge saddle and damp lower eaves (zero diagonal stripes!)
    for (let x = 12; x <= 84; x += 2) {
      const mNorth = hash3(x >> 3, 1, dz >> 2, 3793) * 0.65 + hash3(x >> 2, 2, dz >> 1, 3797) * 0.35;
      if (dz <= 3 || (dz >= 27 && mNorth > 0.42) || mNorth > 0.62) {
        fillBox(g, x, ry + 2, ridgeZ - dz, Math.min(84, x + 1), ry + 3, ridgeZ - dz, mossLeaf, 'foliage');
      }
      const mSouth = hash3(x >> 3, 3, dz >> 2, 3803) * 0.65 + hash3(x >> 2, 4, dz >> 1, 3821) * 0.35;
      if (dz <= 2 || (dz >= 29 && mSouth > 0.5) || mSouth > 0.72) {
        fillBox(g, x, ry + 2, ridgeZ + dz, Math.min(84, x + 1), ry + 3, ridgeZ + dz, mossLeaf, 'foliage');
      }
    }
  }
  // Graceful carved pale-timber ridge beam with moss crest & wooden shuttle finial
  fillBox(g, 9, roofPeakY, ridgeZ - 2, 87, roofPeakY + 3, ridgeZ + 2, paleBirch, 'timber');
  fillBox(g, 11, roofPeakY + 4, ridgeZ - 1, 85, roofPeakY + 5, ridgeZ + 1, mossLeaf, 'foliage');
  fillBox(g, 83, roofPeakY + 4, ridgeZ - 1, 86, roofPeakY + 9, ridgeZ + 1, brassFn, 'brass');

  // Cozy tall stone cottage chimney rising on rear-west gable up to `y = 108..109` (`5.50m`)!
  const chX0 = 18;
  const chX1 = 33;
  const chZ0 = 20;
  const chZ1 = 35;
  fillBox(g, chX0, 20, chZ0, chX1, 95, chZ1, forestStone, 'stone');
  for (let y = 52; y <= 92; y += 7) {
    fillBox(g, chX0 - 1, y, chZ0 - 1, chX1 + 1, y + 2, chZ1 + 1, ashlarPath, 'ashlar');
  }
  fillBox(g, chX0 - 2, 95, chZ0 - 2, chX1 + 2, 98, chZ1 + 2, ashlarPath, 'ashlar');
  fillBox(g, chX0 + 3, 99, chZ0 + 3, chX1 - 3, 103, chZ1 - 3, cedarShingle, 'tile');
  fillBox(g, chX0 + 5, 99, chZ0 + 5, chX1 - 5, 102, chZ1 - 5, lanternGlow, 'emissive_rune');
  // Grounded moss cushion + iron/brass chimney cowl pinned cleanly at `y = 108..109`!
  fillBox(g, chX0 - 1, 99, chZ0 - 1, chX0 + 2, 101, chZ0 + 2, mossLeaf, 'foliage');
  for (const [ox, oz] of [[chX0 + 4, chZ0 + 4], [chX1 - 5, chZ0 + 4], [chX0 + 4, chZ1 - 5], [chX1 - 5, chZ1 - 5]]) {
    fillBox(g, ox, 103, oz, ox + 1, 106, oz + 1, ironFn, 'iron');
  }
  fillBox(g, chX0 + 3, 106, chZ0 + 3, chX1 - 3, 107, chZ1 - 3, ironFn, 'iron');
  fillBox(g, 24, 108, 26, 27, 109, 29, brassFn, 'brass');

  // ---------------------------------------------------------------------------
  // 4. Covered Wrap-Around Dye-Porch & 6-Connected Draped Silk Cloth Bolts!
  // ---------------------------------------------------------------------------
  // Front Porch (`x = 16..80, z = 74..94`) — posts & plinths strictly outside `x = 34..61`!
  for (const px of [15, 28, 63, 76]) {
    fillBox(g, px, 4, 90, px + 3, 39, 93, paleBirch, 'timber');
    fillBox(g, px - 1, 4, 89, px + 4, 7, 94, ashlarPath, 'ashlar');
    const braceDir = px === 15 ? 5 : px === 28 ? -5 : px === 63 ? 5 : -5;
    drawBeam6(g, px + 1, 31, 91, px + braceDir, 39, 91, paleBirch, 'timber', 1, 1, 1);
  }
  fillBox(g, 14, 38, 90, 82, 41, 93, paleBirch, 'timber');
  for (let dz = 0; dz <= 24; dz += 1) {
    const ry = Math.round(47 - dz * 0.34);
    fillBox(g, 14, ry, 72 + dz, 84, ry + 2, 72 + dz, cedarShingle, 'tile');
    if (dz > 2 && dz < 20 && ((dz & 3) === 0)) {
      fillBox(g, 18, ry + 3, 72 + dz, 32, ry + 3, 72 + dz + 1, mossLeaf, 'foliage');
      fillBox(g, 60, ry + 3, 72 + dz, 80, ry + 3, 72 + dz + 1, mossLeaf, 'foliage');
    }
  }
  // Hanging brass woodland lantern centered high under front porch roof (bottom y=36, clear above doorway!)
  drawHangingLantern(g, 47, 45, 78, 2, ironFn, 'iron', brassFn, lanternGlow);

  // East Covered Dye-Porch Extension (`x = 80..124, z = 28..92`)
  for (const [px, pz] of [[119, 30], [119, 60], [119, 89], [99, 89]]) {
    fillBox(g, px, 4, pz, px + 3, 41, pz + 3, paleBirch, 'timber');
    fillBox(g, px - 1, 4, pz - 1, px + 4, 7, pz + 4, ashlarPath, 'ashlar');
  }
  // Overhead porch framing beams spanning east dye-porch
  fillBox(g, 80, 39, 30, 122, 42, 33, paleBirch, 'timber');
  fillBox(g, 80, 39, 60, 122, 42, 63, paleBirch, 'timber');
  fillBox(g, 80, 39, 89, 122, 42, 92, paleBirch, 'timber');
  fillBox(g, 119, 39, 30, 122, 42, 92, paleBirch, 'timber');
  // Sloped moss-shingled East porch roof anchored solidly against main east cottage wall
  for (let dx = 0; dx <= 46; dx += 1) {
    const ry = Math.round(52 - dx * 0.25);
    fillBox(g, 79 + dx, ry, 26, 79 + dx, ry + 2, 96, cedarShingle, 'tile');
    // Organic moss mats clinging across shingled porch slope
    for (let z = 28; z <= 94; z += 5) {
      if (hash2(dx, z, 3761) > 0.52) {
        fillBox(g, 79 + dx, ry + 3, z, 79 + dx, ry + 3, Math.min(94, z + 3), mossLeaf, 'foliage');
      }
    }
  }

  // Dramatic 6-Connected Bolts of Emerald, Indigo & Saffron Dyed Silk Cloth!
  // Draped prominently along front-east dye-porch eave (`z = 60` & `z = 89`) and back rack (`z = 34`)!
  drawHangingSilkBolt(g, 85, 92, 39, 34, 24, silkEmerald, silkCream, paleBirch);
  drawHangingSilkBolt(g, 96, 103, 39, 34, 27, silkIndigo, silkSaffron, paleBirch);
  drawHangingSilkBolt(g, 107, 115, 39, 34, 22, silkSaffron, silkCream, paleBirch);
  // Hero dye-porch drapes framed prominently right above the three dry stone dye-tubs!
  drawHangingSilkBolt(g, 85, 92, 39, 60, 18, silkEmerald, silkCream, paleBirch);
  drawHangingSilkBolt(g, 95, 102, 39, 60, 20, silkSaffron, silkIndigo, paleBirch);
  drawHangingSilkBolt(g, 105, 114, 39, 60, 19, silkIndigo, silkCream, paleBirch);
  // Front left porch decorative smaller banners flanking doorway
  drawHangingSilkBolt(g, 18, 22, 39, 89, 19, silkSaffron, silkEmerald, paleBirch);
  drawHangingSilkBolt(g, 23, 27, 39, 89, 22, silkEmerald, silkCream, paleBirch);
  // Front-east outer porch valance drape highlighting dyed indigo bolt from Front 3/4
  drawHangingSilkBolt(g, 106, 115, 39, 89, 17, silkIndigo, silkSaffron, paleBirch);

  // Upright Wooden Silk-Bolt Storage Rack leaning along East cottage outer wall (`x = 81..88, z = 44..62`)
  fillBox(g, 81, 4, 42, 89, 6, 60, deckTimber, 'timber');
  fillCylinder(g, 85, 45, 7, 25, 2.3, silkEmerald, 'silk');
  fillCylinder(g, 85, 51, 7, 27, 2.3, silkIndigo, 'silk');
  fillCylinder(g, 85, 57, 7, 24, 2.3, silkSaffron, 'silk');

  // ---------------------------------------------------------------------------
  // 5. Three Dry Carved Stone Dye-Tubs (`dryShell: true, initialMass: 0`!)
  // ---------------------------------------------------------------------------
  // Subtle dry mineral pigment stains on interior bottoms (strictly `stone`, ZERO static water!)
  drawDryStaveVat(g, 95, 4, 70, 12, 6.8, forestStone, 'stone', ashlarPath, 'ashlar', () => 0x265c49, 'stone');
  drawDryStaveVat(g, 111, 4, 70, 12, 6.8, forestStone, 'stone', ashlarPath, 'ashlar', () => 0x2a3f75, 'stone');
  drawDryStaveVat(g, 103, 4, 83, 12, 6.8, forestStone, 'stone', ashlarPath, 'ashlar', () => 0x997024, 'stone');
  // Wooden stirring paddles resting securely inside dye-tub rims
  drawBeam6(g, 92, 6, 70, 99, 21, 67, endgrainFn, 'timber', 1, 0, 1);
  drawBeam6(g, 108, 6, 70, 115, 21, 67, endgrainFn, 'timber', 1, 0, 1);
  // Warm woodland lantern hanging over dye-tubs from East porch beam
  drawHangingLantern(g, 102, 40, 62, 3, ironFn, 'iron', brassFn, lanternGlow);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_loom_room`,
      minX: -2.35,
      maxX: 0.35,
      minZ: -1.55,
      maxZ: 0.65,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_front_porch`,
      minX: -2.55,
      maxX: 0.55,
      minZ: 0.9,
      maxZ: 1.95,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_dye_porch`,
      minX: 0.65,
      maxX: 2.75,
      minZ: -1.35,
      maxZ: 1.95,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_woodland_path`,
      minX: -1.55,
      maxX: -0.4,
      minZ: 1.95,
      maxZ: 2.6,
      topY: 0.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishArtisanHandle(entryId, g, ctx, {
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
  name: '银镜林织锦廊屋',
  nameEn: "Silverwoods Weaver's Loom-Porch Cottage",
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
