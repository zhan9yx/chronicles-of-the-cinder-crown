/**
 * @file src/content/packs/buildings_rural/rural_artisan_cottages_and_mills/art_ironthorn_tanners_hiderack_workshop.js
 * Ironthorn Tanner's Hide-Rack Workshop (`alpine_frost_ridge`, `marches_ironthorn`).
 *
 * Sculpted at VS = 0.05m (6.40m W x 5.40m H x 5.40m D -> 128 x 108 x 108 occupied vox):
 * - Rugged saddle-notched spruce-log & battered drystone frontier leatherworker's shed
 * - Steep dark-slate roof blanketed in wind-drifted alpine snow & grounded eave icicles
 * - Two slanted spruce A-frame hide-stretching racks displaying taut cured pelts & furs (`fur`)
 *   in russet fox, warm buckskin, and silver-wolf hues with sturdy lacing pegs (6-connected!)
 * - Two hollowed dry oak bark-tanning vats banded in forged iron (`dryShell: true, initialMass: 0`)
 * - Wide unobstructed open work-bay (`1.40m` clear >= `1.30m`) with warm amber work-lanterns
 *   (`emissive_rune`), stacked cordwood, fleshing bench & corner chimney beacon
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
  drawDryStaveVat,
  drawHangingLantern,
  drawWoodpile,
  drawWorkbench,
  fillBox,
  fillEllipsoid,
  finishArtisanHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './artisan_helpers.js';

export const entryId = 'art_ironthorn_tanners_hiderack_workshop';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'alpine_frost_ridge';
export const CANONICAL_SUB_BIOME_ID = 'alpine_frost_ridge';
export const ATLAS_BELT_ID = 'snow_divide';
export const POLITY_ID = 'marches_ironthorn';
export const DOOR_CLEAR_WIDTH_M = 1.4; // 28 vox unobstructed open work-bay!

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'tile',
  'snow',
  'ice',
  'fur',
  'iron',
  'brass',
  'foliage',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'vat_tanner_bark_north',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 1.5, y: 0.5, z: 1.4 }),
    rimY: 0.85,
    capacityLiters: 185,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
  Object.freeze({
    id: 'vat_tanner_bark_south',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 2.35, y: 0.5, z: 1.65 }),
    rimY: 0.85,
    capacityLiters: 165,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

/**
 * Draw a rugged slanted spruce A-frame hide-stretching rack displaying taut cured pelts
 * with scalloped fur silhouettes and 2-vox thick timber/iron tie struts (zero floating voxels!).
 */
function drawHideRack(g, x0, baseY, zCenter, width, height, leanZ, spruceFn, ironFn, peltFn, lacingFn) {
  const x1 = x0 + width;
  const topY = baseY + height;
  const topZ = zCenter + leanZ;
  // Two stout slanted front rack legs + rear A-frame support braces
  for (const lx of [x0, x1 - 2]) {
    drawBeam6(g, lx, baseY, zCenter - 6, lx, topY, topZ, spruceFn, 'timber', 1, 0, 1);
    drawBeam6(g, lx, baseY, zCenter + 8, lx, topY - 2, topZ, spruceFn, 'timber', 1, 0, 1);
    // Low cross-foot tying A-frame legs together
    fillBox(g, lx, baseY, zCenter - 6, lx + 1, baseY + 2, zCenter + 9, spruceFn, 'timber');
  }
  // Heavy top & bottom horizontal crossbar poles
  drawBeam6(g, x0 - 1, topY, topZ, x1, topY, topZ, spruceFn, 'timber', 0, 1, 1);
  const botBeamY = baseY + 8;
  const botT = 8 / Math.max(1, height);
  const botZ = Math.round(zCenter - 6 + (topZ - (zCenter - 6)) * botT);
  drawBeam6(g, x0 - 1, botBeamY, botZ, x1, botBeamY, botZ, spruceFn, 'timber', 0, 1, 1);

  // Stretched taut cured pelt spanning slanted plane from botBeamY to topY
  const peltX0 = x0 + 3;
  const peltX1 = x1 - 3;
  const pMidX = (peltX0 + peltX1) * 0.5;
  const pHalfW = (peltX1 - peltX0) * 0.5;
  for (let y = botBeamY + 2; y <= topY - 1; y += 1) {
    const ty = (y - botBeamY) / Math.max(1, topY - botBeamY);
    const pz = Math.round(botZ + (topZ - botZ) * ty);
    // Natural waisted animal-hide silhouette (wider at shoulder & haunch, curved flanks!)
    const flankWave = 0.8 + 0.2 * Math.cos((ty - 0.5) * Math.PI * 2.2);
    const span = Math.max(3, Math.round(pHalfW * flankWave));
    const pxL = Math.round(pMidX - span);
    const pxR = Math.round(pMidX + span);
    // 2-vox thick pelt so it holds crisp solid volume at LOD1
    fillBox(g, pxL, y, pz, pxR, y, pz + 1, peltFn, 'fur');
    // Sturdy lacing pegs connecting hide sides to upright A-frame posts every 6 rows
    if ((y - botBeamY) % 6 === 2) {
      fillBox(g, x0 + 1, y, pz, pxL, y + 1, pz + 1, lacingFn, 'iron');
      fillBox(g, pxR, y, pz, x1 - 1, y + 1, pz + 1, lacingFn, 'iron');
    }
  }
  // Top & bottom lacing loops binding pelt firmly onto crossbars (6-connected!)
  for (let lx = peltX0 + 1; lx <= peltX1 - 1; lx += 5) {
    fillBox(g, lx, topY - 2, topZ, lx + 1, topY, topZ + 1, lacingFn, 'iron');
    fillBox(g, lx, botBeamY, botZ, lx + 1, botBeamY + 2, botZ + 1, lacingFn, 'iron');
  }
  // Iron bracket collars on outer post tops
  fillBox(g, x0 - 1, topY - 1, topZ - 1, x0 + 2, topY + 2, topZ + 2, ironFn, 'iron');
  fillBox(g, x1 - 2, topY - 1, topZ - 1, x1 + 1, topY + 2, topZ + 2, ironFn, 'iron');
}

function drawIcicleCluster(g, x, topY, z, len, iceFn) {
  fillBox(g, x, topY - 1, z, x + 1, topY, z + 1, iceFn, 'ice');
  if (len >= 4) fillBox(g, x, topY - 3, z, x + 1, topY - 2, z + 1, iceFn, 'ice');
  if (len >= 6) fillBox(g, x, topY - 5, z, x, topY - 4, z + 1, iceFn, 'ice');
}

function buildGrid() {
  // Occupied target bounds: X = 4..131 (128 = 6.40m), Y = 0..107 (108 = 5.40m), Z = 4..111 (108 = 5.40m)
  const g = new VoxelCraftGrid(136, 116, 116, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 131;
  const zMin = 4;
  const zMax = 111;
  const cx = 68;
  const cz = 58;

  // Cause-driven alpine granite, dark spruce logs, slate, snow, pelts & forge iron
  const drystoneXY = (x, y, z) => shadeColorHex(dressedBlockColor(x, y, z, {
    baseHex: 0x6c7279,
    plane: 'xy',
    courseH: 4,
    blockW: 7,
    mortarHex: 0x3b3f46,
    variation: 0.14,
    seed: 3307,
  }), y <= 8 ? 0.87 : 1.0);
  const drystoneZY = (x, y, z) => shadeColorHex(dressedBlockColor(x, y, z, {
    baseHex: 0x656b73,
    plane: 'zy',
    courseH: 4,
    blockW: 7,
    mortarHex: 0x373c43,
    variation: 0.14,
    seed: 3313,
  }), y <= 8 ? 0.87 : 1.0);
  const graniteQuoin = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x929aa4,
    plane: 'xy',
    courseH: 5,
    blockW: 8,
    mortarHex: 0x4f555e,
    variation: 0.09,
    seed: 3319,
  });
  const flagstone = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x777e86,
    plane: 'xz',
    blockW: 7,
    blockD: 7,
    mortarHex: 0x42474e,
    variation: 0.1,
    seed: 3323,
  });
  const spruceLog = paint('timber', 0x5c3f28, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.09 });
  const spruceLogZY = paint('timber', 0x553924, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.09 });
  const oakVatStave = paint('timber', 0x764c2b, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.08 });
  const endgrainFn = paint('endgrain', 0xcfa368, { variance: 0.09 });
  const slateRoof = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x383f49,
    plane: 'xz',
    blockW: 6,
    blockD: 5,
    mortarHex: 0x20242b,
    variation: 0.11,
    seed: 3329,
  });
  const snowFn = (x, y, z) => {
    const h = hash3(x >> 2, y >> 2, z >> 2, 3331);
    return h > 0.65 ? 0xeaf1f7 : h > 0.25 ? 0xd7e3ee : 0xc1d1e2;
  };
  const iceFn = (x, y, z) => lerpColorHex(0x8ecae6, 0xd8f3ff, hash3(x >> 1, y >> 1, z >> 1, 3343));
  const peltRusset = paint('fur', 0x8f4c24, { variance: 0.1 });
  const peltBuckskin = paint('fur', 0xb98c56, { variance: 0.09 });
  const peltWolf = paint('fur', 0xa8a59e, { variance: 0.11 });
  const ironFn = paint('metal', 0x282c32, { variance: 0.06 });
  const brassFn = (x, y, z) => lerpColorHex(0xb88628, 0xf2cf6c, Math.sin(x * 0.3 + y * 0.3 + z * 0.3) * 0.5 + 0.5);
  const alpinePine = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 3347);
    return h > 0.72 ? 0xcfdce6 : h > 0.38 ? 0x3b5938 : 0x253b25;
  };
  const lanternGlow = (x, y, z) => {
    const p = Math.sin(x * 0.38 + y * 0.4 + z * 0.34) * 0.5 + 0.5;
    return p > 0.65 ? 0xfff0b2 : p > 0.3 ? 0xffac38 : 0xd96118;
  };

  // ---------------------------------------------------------------------------
  // 1. Snow-Banked Granite Foundation & East Tanning Work Yard (y = 0..2)
  // ---------------------------------------------------------------------------
  fillBox(g, xMin, 0, zMin, xMax, 1, zMax, snowFn, 'snow');
  fillBox(g, 12, 0, 14, 124, 2, 102, flagstone, 'stone');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, flagstone, 'stone');

  // Shoveled granite walkway out to +Z edge
  fillBox(g, 32, 0, 74, 63, 2, 111, flagstone, 'ashlar');
  // Natural sculpted snowdrifts hugging perimeter edges
  for (const [sx, sz, rx, ry, rz] of [
    [16, 12, 11, 3.8, 5.5], [116, 12, 12, 4.0, 5.5], [16, 98, 10, 3.5, 6.0],
    [118, 102, 10, 3.8, 5.5], [64, 12, 22, 3.6, 5.0],
  ]) {
    fillEllipsoid(g, sx, 1, sz, rx, ry, rz, snowFn, 'snow');
  }
  // Frosted dwarf alpine pines tucked beside shed corners
  fillEllipsoid(g, 12, 6, 86, 5.5, 6.5, 5.5, alpinePine, 'foliage');
  fillEllipsoid(g, 124, 5, 22, 4.8, 5.8, 4.8, alpinePine, 'foliage');

  // ---------------------------------------------------------------------------
  // 2. Main Spruce-Log & Battered Drystone Shed (`x = 16..80, z = 18..74`)
  // ---------------------------------------------------------------------------
  const wx0 = 16;
  const wx1 = 80;
  const wz0 = 18;
  const wz1 = 74;
  // Heavy battered drystone lower wall skirt (y = 2..17)
  fillBox(g, wx0 - 1, 2, wz0 - 1, wx1 + 1, 17, wz1 + 1, (x, y, z) => (
    x <= wx0 + 2 || x >= wx1 - 2 ? drystoneZY(x, y, z) : drystoneXY(x, y, z)
  ), 'stone');
  // Alternating granite corner quoins along stone plinth
  for (let y = 3; y <= 15; y += 4) {
    fillBox(g, wx0 - 2, y, wz0 - 2, wx0 + 2, y + 3, wz0 + 2, graniteQuoin, 'ashlar');
    fillBox(g, wx1 - 2, y, wz0 - 2, wx1 + 2, y + 3, wz0 + 2, graniteQuoin, 'ashlar');
    fillBox(g, wx0 - 2, y, wz1 - 2, wx0 + 2, y + 3, wz1 + 2, graniteQuoin, 'ashlar');
    fillBox(g, wx1 - 2, y, wz1 - 2, wx1 + 2, y + 3, wz1 + 2, graniteQuoin, 'ashlar');
  }
  // Horizontal notched spruce-log cabin upper walls (y = 18..48)
  fillBox(g, wx0, 18, wz0, wx1, 48, wz1, (x, y, z) => (
    x <= wx0 + 2 || x >= wx1 - 2 ? spruceLogZY(x, y, z) : spruceLog(x, y, z)
  ), 'timber');
  // Projecting saddle-notched log corner tails showing golden cut endgrain!
  for (let y = 18; y <= 46; y += 4) {
    for (const [cxLog, czLog] of [[wx0, wz0], [wx1 - 3, wz0], [wx0, wz1 - 3], [wx1 - 3, wz1 - 3]]) {
      const sxDir = cxLog === wx0 ? -1 : 1;
      const szDir = czLog === wz0 ? -1 : 1;
      fillBox(g, cxLog + sxDir * 3, y, czLog, cxLog + sxDir * 1, y + 3, czLog + 3, spruceLog, 'timber');
      fillBox(g, cxLog + sxDir * 4, y + 1, czLog + 1, cxLog + sxDir * 4, y + 2, czLog + 2, endgrainFn, 'endgrain');
      fillBox(g, cxLog, y + 2, czLog + szDir * 3, cxLog + 3, Math.min(48, y + 5), czLog + szDir * 1, spruceLogZY, 'timber');
      fillBox(g, cxLog + 1, y + 3, czLog + szDir * 4, cxLog + 2, Math.min(48, y + 4), czLog + szDir * 4, endgrainFn, 'endgrain');
    }
  }
  // Hollow cozy workshop interior (y = 5..45)
  g.clearBox(wx0 + 5, 5, wz0 + 5, wx1 - 5, 45, wz1 - 5);
  fillBox(g, wx0 + 4, 2, wz0 + 4, wx1 - 4, 4, wz1 - 4, flagstone, 'ashlar');

  // Wide Unobstructed Open Work-Bay Frontage (`x = 34..61` -> EXACT 28 vox = 1.40m >= 1.30m!)
  g.clearBox(34, 5, wz1 - 6, 61, 42, wz1 + 2);
  // Stout timber work-bay jambs & heavy granite lintel hood
  fillBox(g, 30, 4, wz1 - 2, 33, 44, wz1 + 3, spruceLog, 'timber');
  fillBox(g, 62, 4, wz1 - 2, 65, 44, wz1 + 3, spruceLog, 'timber');
  fillBox(g, 29, 43, wz1 - 2, 66, 46, wz1 + 3, graniteQuoin, 'ashlar');
  // Heavy iron-strapped shed door swung wide open inward on left jamb
  fillBox(g, 24, 5, wz1 - 18, 26, 39, wz1 - 5, spruceLogZY, 'timber');
  for (const hy of [11, 24, 34]) {
    fillBox(g, 25, hy, wz1 - 17, 27, hy + 1, wz1 - 5, ironFn, 'iron');
  }
  fillBox(g, 27, 20, wz1 - 15, 27, 22, wz1 - 14, brassFn, 'brass');

  // Glowing work-bay front window right side, east window overlooking hide yard & rear window
  fillBox(g, 65, 19, wz1 - 3, 76, 21, wz1 + 2, graniteQuoin, 'ashlar');
  fillBox(g, 65, 34, wz1 - 2, 76, 36, wz1 + 2, spruceLog, 'timber');
  g.clearBox(67, 22, wz1 - 2, 74, 33, wz1 + 3);
  fillBox(g, 67, 22, wz1 - 2, 74, 33, wz1 - 1, lanternGlow, 'emissive_rune');
  fillBox(g, 70, 22, wz1, 71, 33, wz1 + 1, spruceLog, 'timber');
  fillBox(g, 67, 27, wz1, 74, 28, wz1 + 1, spruceLog, 'timber');

  // Rear (+Z=-1) glowing hearth window & timber drying bench on back wall
  fillBox(g, 43, 19, wz0 - 2, 61, 21, wz0 + 3, graniteQuoin, 'ashlar');
  fillBox(g, 43, 34, wz0 - 2, 61, 36, wz0 + 2, spruceLog, 'timber');
  g.clearBox(45, 22, wz0 - 3, 59, 33, wz0 + 5);
  fillBox(g, 45, 22, wz0 + 2, 59, 33, wz0 + 3, lanternGlow, 'emissive_rune');
  fillBox(g, 51, 22, wz0 - 1, 53, 33, wz0 + 1, spruceLog, 'timber');
  fillBox(g, 45, 27, wz0 - 1, 59, 28, wz0 + 1, spruceLog, 'timber');
  fillBox(g, 42, 22, wz0 - 2, 44, 33, wz0 - 1, spruceLog, 'timber');
  fillBox(g, 60, 22, wz0 - 2, 62, 33, wz0 - 1, spruceLog, 'timber');
  // Rear wall lean-to bench with neatly folded buckskin pelt
  fillBox(g, 42, 2, wz0 - 9, 62, 9, wz0 - 2, spruceLog, 'timber');
  fillBox(g, 44, 10, wz0 - 8, 56, 12, wz0 - 3, peltBuckskin, 'fur');

  // East (+X) window overlooking hide-stretching yard
  fillBox(g, wx1 - 3, 21, 46, wx1 + 2, 23, 58, graniteQuoin, 'ashlar');
  fillBox(g, wx1 - 2, 34, 46, wx1 + 2, 36, 58, spruceLogZY, 'timber');
  g.clearBox(wx1 - 5, 24, 48, wx1 + 3, 33, 56);
  fillBox(g, wx1 - 3, 24, 48, wx1 - 2, 33, 56, lanternGlow, 'emissive_rune');
  fillBox(g, wx1, 24, 51, wx1 + 1, 33, 53, spruceLogZY, 'timber');
  fillBox(g, wx1, 28, 48, wx1 + 1, 29, 56, spruceLogZY, 'timber');

  // Interior workshop bench, hearth & folded cured pelts visible through open bay
  drawWorkbench(g, 36, 5, 28, 68, 38, 17, oakVatStave, ironFn);
  fillBox(g, 40, 18, 30, 52, 20, 36, peltRusset, 'fur');
  fillBox(g, 56, 18, 30, 65, 21, 36, peltBuckskin, 'fur');
  // Raised interior forge/hearth brazier beside northwest chimney
  fillBox(g, 22, 5, 24, 34, 9, 36, drystoneXY, 'stone');
  fillBox(g, 24, 10, 26, 32, 13, 34, lanternGlow, 'emissive_rune');
  // Warm caged work-lantern hanging directly over work-bay threshold (bottom y=36, clear above y=35!)
  drawHangingLantern(g, 47, 46, wz1 + 3, 2, ironFn, 'iron', brassFn, lanternGlow);

  // ---------------------------------------------------------------------------
  // 3. Steep Weathered Dark-Slate Roof, Snow Blanket & Grounded Icicles
  // ---------------------------------------------------------------------------
  const ridgeZ = 46;
  const roofBaseY = 45;
  const roofPeakY = 78;
  // Solid triangular timber gable end walls
  for (let y = roofBaseY; y <= roofPeakY; y += 1) {
    const t = (y - roofBaseY) / (roofPeakY - roofBaseY);
    const halfSpan = Math.max(0, Math.round(30 * (1 - t)));
    if (halfSpan >= 2) {
      fillBox(g, wx0, y, ridgeZ - halfSpan, wx0 + 3, y, ridgeZ + halfSpan, spruceLogZY, 'timber');
      fillBox(g, wx1 - 3, y, ridgeZ - halfSpan, wx1, y, ridgeZ + halfSpan, spruceLogZY, 'timber');
    }
  }
  // Exposed dark timber rafters kept cleanly below outer snow slopes (`ry - 4 .. roofPeakY - 3`)
  for (let rx = 10; rx <= 82; rx += 12) {
    drawBeam6(g, rx, roofBaseY - 4, 11, rx, roofPeakY - 3, ridgeZ - 1, spruceLog, 'timber', 1, 1, 1);
    drawBeam6(g, rx, roofBaseY - 4, 81, rx, roofPeakY - 3, ridgeZ + 1, spruceLog, 'timber', 1, 1, 1);
  }
  // Main steep slate roof slopes with natural snow drifts
  for (let dz = 0; dz <= 36; dz += 1) {
    const t = dz / 36;
    const ry = Math.round(roofPeakY - t * 35);
    fillBox(g, 7, ry - 1, ridgeZ - dz, 84, ry + 1, ridgeZ - dz, slateRoof, 'tile');
    fillBox(g, 7, ry - 1, ridgeZ + dz, 84, ry + 1, ridgeZ + dz, slateRoof, 'tile');
    for (let x = 7; x <= 84; x += 2) {
      const wave = Math.sin(x * 0.14 + dz * 0.2) + Math.cos(x * 0.09 - dz * 0.15) * 0.7;
      const eaveMelt = dz >= 31 ? -1.4 : 0;
      const thick = Math.max(0, Math.round(2.9 + wave * 1.4 + eaveMelt));
      if (thick >= 1) {
        fillBox(g, x, ry + 2, ridgeZ - dz, Math.min(84, x + 1), ry + 1 + thick, ridgeZ - dz, snowFn, 'snow');
        fillBox(g, x, ry + 2, ridgeZ + dz, Math.min(84, x + 1), ry + 1 + thick, ridgeZ + dz, snowFn, 'snow');
      }
    }
  }
  fillBox(g, 6, roofPeakY, ridgeZ - 2, 85, roofPeakY + 3, ridgeZ + 2, spruceLog, 'timber');
  fillBox(g, 7, roofPeakY + 4, ridgeZ - 2, 84, roofPeakY + 6, ridgeZ + 2, snowFn, 'snow');

  // West overhanging eave support posts & cordwood stack (`x = 7..16, z = 22..70`)
  fillBox(g, 8, 2, 20, 11, 41, 23, spruceLog, 'timber');
  fillBox(g, 8, 2, 69, 11, 41, 72, spruceLog, 'timber');
  drawBeam6(g, 9, 39, 20, 9, 39, 72, spruceLog, 'timber', 2, 2, 0);
  drawWoodpile(g, 9, 2, 26, 16, 66, 5, spruceLog, endgrainFn, flagstone);

  // Grounded pale-blue icicles along front and rear eaves
  for (const ix of [14, 26, 38, 52, 68, 78]) {
    drawIcicleCluster(g, ix, 42, 82, 4 + (hash2(ix, 82, 3361) > 0.45 ? 2 : 0), iceFn);
    drawIcicleCluster(g, ix, 42, 10, 4 + (hash2(ix, 10, 3371) > 0.5 ? 2 : 0), iceFn);
  }

  // Front sheltered porch mini-beam overhang covering work-bay (`x = 28..67, z = 74..85`)
  for (let dz = 0; dz <= 12; dz += 1) {
    const ry = Math.round(49 - dz * 0.45);
    fillBox(g, 28, ry, 73 + dz, 67, ry + 2, 73 + dz, slateRoof, 'tile');
    fillBox(g, 28, ry + 3, 73 + dz, 67, ry + 4, 73 + dz, snowFn, 'snow');
  }
  // Sturdy porch side posts cleanly outside x = 34..61 opening!
  fillBox(g, 29, 2, 82, 32, 43, 85, spruceLog, 'timber');
  fillBox(g, 63, 2, 82, 66, 43, 85, spruceLog, 'timber');
  // Draped folded buckskin pelt resting across front-right low rail (`x = 67..79`)
  fillBox(g, 66, 2, 82, 68, 16, 84, spruceLog, 'timber');
  fillBox(g, 79, 2, 82, 81, 16, 84, spruceLog, 'timber');
  fillBox(g, 66, 15, 82, 81, 17, 84, spruceLog, 'timber');
  fillBox(g, 69, 7, 81, 78, 18, 85, peltBuckskin, 'fur');

  // ---------------------------------------------------------------------------
  // 4. Slanted Hide-Stretching A-Frame Racks (`x = 86..126, z = 22..72`)
  // ---------------------------------------------------------------------------
  // Back taller rack displaying pale silver-grey wolf pelt (contrasts against russet front!)
  drawHideRack(g, 88, 2, 32, 34, 39, -4, spruceLog, ironFn, peltWolf, ironFn);
  // Front rack displaying vivid warm russet fox-hide pelt prominently visible in front 3/4!
  drawHideRack(g, 90, 2, 58, 32, 33, -4, spruceLog, ironFn, peltRusset, ironFn);
  // Small ground-stacked cured leather hide rolls leaning beside shed east wall
  fillBox(g, 81, 2, 22, 86, 10, 44, peltBuckskin, 'fur');
  fillBox(g, 82, 11, 24, 85, 16, 38, peltRusset, 'fur');

  // ---------------------------------------------------------------------------
  // 5. Dry Oak Bark-Tanning Vats & Glowing Yard Bollard Lantern (`z = 74..100`)
  // ---------------------------------------------------------------------------
  // Two thick-staved dry oak bark-tanning vats (`dryShell: true, initialMass: 0`!)
  drawDryStaveVat(g, 98, 2, 86, 15, 8.2, oakVatStave, 'timber', ironFn, 'iron', shadeColorHex(0x4b2f1c, 0.9), 'timber');
  drawDryStaveVat(g, 115, 2, 91, 13, 7.2, oakVatStave, 'timber', ironFn, 'iron', shadeColorHex(0x5a3a22, 0.9), 'timber');
  // Wooden stirring paddle leaning securely inside North vat wall
  drawBeam6(g, 95, 5, 86, 102, 22, 82, endgrainFn, 'timber', 1, 0, 1);
  // Warm yard bollard work-lantern illuminating hide-racks & tanning vats!
  drawBollardLantern(g, 82, 2, 92, 24, spruceLog, 'timber', ironFn, brassFn, lanternGlow);

  // ---------------------------------------------------------------------------
  // 6. Stout Corner Granite Chimney & Iron Wind-Vane Spire (`y = 20..107`)
  // ---------------------------------------------------------------------------
  const chX0 = 20;
  const chX1 = 36;
  const chZ0 = 20;
  const chZ1 = 36;
  fillBox(g, chX0, 20, chZ0, chX1, 90, chZ1, drystoneXY, 'stone');
  for (let y = 46; y <= 88; y += 6) {
    fillBox(g, chX0 - 1, y, chZ0 - 1, chX1 + 1, y + 2, chZ1 + 1, graniteQuoin, 'ashlar');
  }
  fillBox(g, chX0 - 2, 88, chZ0 - 2, chX1 + 2, 91, chZ1 + 2, graniteQuoin, 'ashlar');
  fillBox(g, chX0 - 1, 92, chZ0 - 1, chX1 + 1, 93, chZ1 + 1, snowFn, 'snow');
  for (const [ox, oz] of [[chX0 + 2, chZ0 + 2], [chX1 - 3, chZ0 + 2], [chX0 + 2, chZ1 - 3], [chX1 - 3, chZ1 - 3]]) {
    fillBox(g, ox, 92, oz, ox + 1, 97, oz + 1, ironFn, 'iron');
  }
  fillBox(g, chX0 + 6, 92, chZ0 + 6, chX0 + 9, 96, chZ0 + 9, lanternGlow, 'emissive_rune');
  fillBox(g, chX0 + 1, 97, chZ0 + 1, chX1 - 1, 98, chZ1 - 1, ironFn, 'iron');
  // Finial brass spire cleanly aligned on even-odd `y = 106..107` (5.40m!)
  const vx = 28;
  const vz = 28;
  drawBeam6(g, vx, 98, vz, vx, 105, vz, ironFn, 'iron', 1, 0, 1);
  drawBeam6(g, vx - 6, 102, vz, vx + 6, 102, vz, brassFn, 'brass', 0, 1, 1);
  drawBeam6(g, vx, 102, vz - 6, vx, 102, vz + 6, brassFn, 'brass', 1, 1, 0);
  fillBox(g, vx - 1, 105, vz - 1, vx + 2, 107, vz + 2, brassFn, 'brass');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_shed_interior`,
      minX: -2.35,
      maxX: 0.35,
      minZ: -1.75,
      maxZ: 0.65,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_open_work_bay`,
      minX: -1.7,
      maxX: -0.35,
      minZ: 0.65,
      maxZ: 2.55,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_tanning_yard`,
      minX: 0.75,
      maxX: 2.8,
      minZ: -1.8,
      maxZ: 2.05,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_woodpile_eave`,
      minX: -2.9,
      maxX: -2.15,
      minZ: -1.65,
      maxZ: 0.75,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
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
  name: '铁棘鞣皮晾架工坊',
  nameEn: "Ironthorn Tanner's Hide-Rack Workshop",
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
