/**
 * @file src/content/packs/buildings_civic/signal_beacons_and_border_towers/bcn_alpine_chainfire_signal_spire.js
 * Alpine Chain-Fire Signal Spire (`alpine_frost_ridge`, `marches_ironthorn`).
 *
 * Sculpted at VS = 0.05m (5.80m W x 8.80m H x 5.80m D -> 116 x 176 x 116 vox):
 * - Wind-scoured stepped alpine slate crag plinth with leeward snowdrifts and hanging
 *   2-vox-thick crystalline icicles (anchored firmly downward to y=0, ZERO static fluids!)
 * - Sheltered heavy-timber guard-stair entry with pitched snow-laden slate porch roof,
 *   rising cleanly to an open arched sentry portal (1.30m clear width x 2.00m height)
 * - Dramatic Gondor-style battered stone watchtower shaft braced by 4 stepped diagonal
 *   buttress fins, iron reinforcement straps, recessed amber arrow-slits, and crimson
 *   Ironthorn alert swallowtail banners
 * - Stacked pine kindling firewood cords (`timber` + `endgrain` cut logs bound in `iron`!)
 *   sheltered at base AND ready around the corbeled crenellated beacon deck
 * - Wide octagonal forged-iron rib pyre cradle packed with crisscrossed dry pine pyre logs
 *   and blazing ready ember signal coals (`emissive_rune`), flanked by 4 iron corner braziers
 *   and crowned by a sculpted rising amber-gold ember signal plume peaking at 8.80m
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
  drawFlameBrazier,
  drawHangingBanner,
  drawIcicle,
  drawLancetWindow,
  drawLine6,
  drawWallSconce,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  fillOctPrism,
  finishBeaconHandle,
  hash2,
  hash3,
  makeToneNoise,
  pinFootprintBounds,
  tintHeight,
} from './beacon_helpers.js';

export const entryId = 'bcn_alpine_chainfire_signal_spire';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'alpine_frost_ridge';
export const CANONICAL_SUB_BIOME_ID = 'alpine_frost_ridge';
export const ATLAS_BELT_ID = 'white_horn_range';
export const POLITY_ID = 'marches_ironthorn';
export const DOOR_CLEAR_WIDTH_M = 1.3; // 26 vox unobstructed sentry portal (X = 47..72)
export const DOOR_CLEAR_HEIGHT_M = 2.0; // 40 vox unobstructed height (Y = 14..53)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'tile',
  'iron',
  'forged_metal',
  'brass',
  'fabric',
  'snow',
  'ice',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

export const ALERT_ESCALATION = Object.freeze({
  channel: 'chainfire_pyre_beacon',
  states: Object.freeze({
    quiet_watch: 'Banked red-amber coals beneath iron grate',
    caution: 'Kindling smoke column and stoked orange hearth',
    high_alert: 'Full open pyre ignition across timber crib',
    crisis_signal: 'Max chain-fire blaze with corner braziers lit',
  }),
});

function drawLogPile(g, x0, yBase, z0, countX, rows, lenZ, barkFn, endFn, ironFn, axis = 'z') {
  for (let r = 0; r < rows; r += 1) {
    const rowOff = r % 2;
    const cols = countX - rowOff;
    for (let i = 0; i < cols; i += 1) {
      const ly = yBase + r * 3;
      const offset = i * 3 + rowOff * 1;
      if (axis === 'z') {
        fillBox(g, x0 + offset, ly, z0, x0 + offset + 2, ly + 2, z0 + lenZ, barkFn, 'timber');
        fillBox(g, x0 + offset, ly, z0, x0 + offset + 2, ly + 2, z0, endFn, 'endgrain');
        fillBox(g, x0 + offset, ly, z0 + lenZ, x0 + offset + 2, ly + 2, z0 + lenZ, endFn, 'endgrain');
      } else {
        fillBox(g, x0, ly, z0 + offset, x0 + lenZ, ly + 2, z0 + offset + 2, barkFn, 'timber');
        fillBox(g, x0, ly, z0 + offset, x0, ly + 2, z0 + offset + 2, endFn, 'endgrain');
        fillBox(g, x0 + lenZ, ly, z0 + offset, x0 + lenZ, ly + 2, z0 + offset + 2, endFn, 'endgrain');
      }
    }
  }
  // Iron tie band holding the kindling bale tight
  if (axis === 'z') {
    const midZ = z0 + Math.floor(lenZ * 0.5);
    fillBox(g, x0 - 1, yBase, midZ, x0 + countX * 3, yBase + rows * 3 - 1, midZ + 1, ironFn, 'iron');
  } else {
    const midX = x0 + Math.floor(lenZ * 0.5);
    fillBox(g, midX, yBase, z0 - 1, midX + 1, yBase + rows * 3 - 1, z0 + countX * 3, ironFn, 'iron');
  }
}

function buildGrid() {
  // Exact even..odd occupied bounds: X = 2..117 (116 = 5.80m), Y = 0..175 (176 = 8.80m), Z = 2..117 (116 = 5.80m)
  const g = new VoxelCraftGrid(120, 180, 120, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 2;
  const xMax = 117;
  const zMin = 2;
  const zMax = 117;
  const cx = 60;
  const cz = 60;
  const tcz = 54; // Shaft set slightly north so sheltered timber guard-stair projects cleanly to Z = 117

  const cragStone = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0x51575f,
      plane: 'xy',
      courseH: 6,
      blockW: 11,
      mortarHex: 0x2e333a,
      variation: 0.10,
      seed: 6101,
    }),
    y, 0, 28, 0.78, 1.06
  );
  const keepAshlar = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0x747b83,
      plane: 'xy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0x41474f,
      variation: 0.08,
      seed: 6113,
    }),
    y, 12, 128, 0.84, 1.08
  );
  const deckStone = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x676e77,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x3b4047,
    variation: 0.08,
    seed: 6121,
  });
  const pineTimber = paint('timber', 0x5c3e26, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.09 });
  const pineDeck = paint('timber', 0x6c492c, { plane: 'xz', grainAxis: 'x', plankW: 3, plankLen: 16, variance: 0.08 });
  const logEnd = paint('endgrain', 0xa67c52, { variance: 0.09 });
  const darkSlate = paint('tile', 0x2c3440, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.08 });
  const ironFn = paint('metal', 0x282d34, { variance: 0.07 });
  const forgedDark = (x, y, z) => lerpColorHex(0x1b1f25, 0x414852, hash2(x >> 1, y >> 1, 6133));
  const brassTrim = (x, y, z) => lerpColorHex(0x9a7532, 0xd4ad52, hash3(x >> 1, y >> 1, z >> 1, 6143));
  const crimsonCloth = (x, y, z) => shadeColorHex(0xc22832, hash3(x >> 2, y >> 2, z >> 2, 6151) > 0.5 ? 1.09 : 0.90);
  const charcoalStripe = makeToneNoise(0xd9b25a, 0xebd084, 6163, 1);
  const snowFn = makeToneNoise(0xcbd6e0, 0xe8eff5, 6173, 2);
  const iceFn = makeToneNoise(0x9ed3eb, 0xd9f2fc, 6197, 1);
  const emberDeep = (x, y, z) => lerpColorHex(0xb82e0a, 0xff6e1a, hash3(x >> 1, y >> 1, z >> 1, 6199));
  const emberHot = (x, y, z) => lerpColorHex(0xff7d1c, 0xffe478, hash3(x >> 1, y >> 1, z >> 1, 6203));

  // 1) Wind-Scoured Alpine Crag Outcrop & Stepped Slate Foundation (Y = 0..13)
  for (let y = 0; y <= 13; y += 1) {
    const r = y < 4 ? 50 : y < 9 ? 45 : 40;
    fillOctPrism(g, cx, tcz, y, y, r, y === 13 ? deckStone : cragStone, 'stone');
  }
  // Rugged rocky shoulders cradling the mountain ridge base
  for (const [bx, bz, rx, rz, h] of [
    [18, 20, 12, 11, 14],
    [102, 22, 11, 12, 15],
    [16, 72, 10, 12, 11],
    [104, 70, 11, 11, 12],
    [32, 12, 14, 9, 12],
    [88, 12, 13, 9, 11],
    [22, 92, 9, 9, 10],
    [98, 92, 9, 9, 10],
  ]) {
    fillEllipsoid(g, bx, Math.floor(h * 0.45), bz, rx, h * 0.78, rz, cragStone, 'stone');
    fillBox(g, bx - 3, 0, bz - 3, bx + 3, 3, bz + 3, cragStone, 'stone');
    // Wind-drifted alpine snow cap crowning each shoulder ledge
    fillEllipsoid(g, bx, Math.floor(h * 0.92), bz - 1, rx * 0.78, 2.2, rz * 0.72, snowFn, 'snow');
  }
  // Pin exact even..odd outer bounds (X=2..117, Z=2..117)
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, cragStone, 'stone');
  // Drifted snow banks tucked around the north/west windward faces
  for (const [sx, sy, sz, rx, rz] of [
    [28, 14, 24, 9, 6],
    [92, 14, 24, 8, 6],
    [26, 14, 58, 6, 8],
    [94, 14, 62, 6, 8],
    [60, 14, 16, 12, 5],
  ]) {
    fillEllipsoid(g, sx, sy, sz, rx, 2.1, rz, snowFn, 'snow');
  }

  // 2) Sheltered Timber Guard-Stair Entry (+Z, Z = 86..117, rising Y = 0..13)
  const stairFlights = [
    { z0: 110, z1: 117, yTop: 2 },
    { z0: 103, z1: 110, yTop: 5 },
    { z0: 96, z1: 103, yTop: 8 },
    { z0: 89, z1: 96, yTop: 11 },
    { z0: 78, z1: 89, yTop: 13 },
  ];
  for (const fl of stairFlights) {
    fillBox(g, cx - 17, 0, fl.z0, cx + 16, fl.yTop - 1, fl.z1, cragStone, 'stone');
    fillBox(g, cx - 17, fl.yTop, fl.z0, cx + 16, fl.yTop, fl.z1, pineDeck, 'timber');
    fillBox(g, cx - 17, fl.yTop, fl.z1, cx + 16, fl.yTop, fl.z1, logEnd, 'endgrain');
  }
  // Heavy iron-collared pine porch posts flanking the guard-stair (outside X=47..72 clear portal!)
  for (const px of [42, 77]) {
    for (const pz of [89, 108]) {
      fillBox(g, px - 1, 0, pz - 1, px + 2, 48, pz + 2, pineTimber, 'timber');
      fillBox(g, px - 2, 16, pz - 2, px + 3, 18, pz + 3, ironFn, 'iron');
      fillBox(g, px - 2, 34, pz - 2, px + 3, 36, pz + 3, ironFn, 'iron');
    }
    // Side handrail timber beams
    drawBeam6(g, px, 23, 88, px, 13, 108, pineTimber, 'timber', 1, 1, 1);
  }
  // Sloped snow-laden slate gable roof sheltering the guard-stair approach
  for (let h = 0; h < 11; h += 1) {
    const y = 47 + h;
    fillBox(g, cx - 22 + h, y, 80, cx + 21 - h, y + 1, 113, darkSlate, 'tile');
    if (h >= 1) {
      fillBox(g, cx - 21 + h, y + 2, 82, cx + 20 - h, y + 2, 112, snowFn, 'snow');
    }
  }
  // Heavy iron-bound timber ridge beam
  fillBox(g, cx - 2, 58, 80, cx + 1, 60, 113, pineTimber, 'timber');
  fillBox(g, cx - 2, 58, 112, cx + 1, 60, 114, logEnd, 'endgrain');
  // Hanging icicles anchored directly down from porch roof eaves (survives LOD0/LOD1!)
  for (const [ix, iz, len] of [[39, 110, 6], [42, 102, 5], [79, 108, 7], [76, 98, 5], [40, 92, 5]]) {
    drawIcicle(g, ix, 47, iz, len, iceFn, 1);
  }

  // 3) Gondor-Style Battered Keep Shaft & 4 Stepped Diagonal Corner Buttresses (Y = 14..112)
  for (let y = 14; y <= 112; y += 1) {
    const t = (y - 14) / 98;
    const batter = y < 32 ? Math.pow((32 - y) / 18, 1.3) * 5.5 : 0;
    const outerR = 30.0 - t * 8.0 + batter;
    const innerR = y < 58 ? outerR - 7.5 : outerR - 6.0;
    fillOctPrism(g, cx, tcz, y, y, outerR, keepAshlar, 'ashlar', innerR);

    // Dressed stone drip stringcourses + snow dusting
    if (y === 34 || y === 60 || y === 86) {
      fillOctPrism(g, cx, tcz, y, y + 1, outerR + 1.5, keepAshlar, 'ashlar', innerR);
      fillOctPrism(g, cx, tcz, y + 2, y + 2, outerR + 1.1, snowFn, 'snow', outerR - 0.2);
    }
    // Forged iron reinforcement straps bolted tight around upper masonry
    if (y === 48 || y === 76 || y === 100) {
      fillOctPrism(g, cx, tcz, y, y + 1, outerR + 0.9, ironFn, 'iron', outerR - 0.4);
    }
  }
  // 4 Stepped Diagonal Stone Buttress Fins (dramatic soaring mountain-keep silhouette!)
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    for (let y = 10; y <= 110; y += 1) {
      const t = (y - 10) / 100;
      const reach = 36 - t * 14;
      const bx = Math.round(cx + sx * reach * 0.72);
      const bz = Math.round(tcz + sz * reach * 0.72);
      const half = y < 44 ? 6 : y < 80 ? 5 : 4;
      fillBox(g, bx - half, y, bz - half, bx + half, y, bz + half, keepAshlar, 'ashlar');
      // Snow cap at buttress step-backs
      if (y === 44 || y === 80) {
        fillBox(g, bx - half - 1, y + 1, bz - half - 1, bx + half + 1, y + 2, bz + half + 1, snowFn, 'snow');
      }
      // Iron tie-bracket collar mid-fin
      if (y === 64 || y === 94) {
        fillBox(g, bx - half - 1, y, bz - half - 1, bx + half + 1, y + 1, bz + half + 1, ironFn, 'iron');
      }
    }
  }
  // Solid interior vestibule floor & upper platform deck
  fillOctPrism(g, cx, tcz, 9, 13, 28.5, deckStone, 'stone');
  fillOctPrism(g, cx, tcz, 54, 56, 23.0, deckStone, 'ashlar');
  // Warm interior hanging lantern visible inside vestibule
  fillBox(g, cx - 1, 46, tcz + 3, cx + 1, 53, tcz + 5, ironFn, 'iron');
  fillBox(g, cx - 2, 40, tcz + 2, cx + 2, 45, tcz + 6, emberHot, 'emissive_rune');

  // 4) Open Arched Sentry Portal (+Z, exact 26 vox = 1.30m clear width X=47..72, Y=14..53)
  fillBox(g, cx - 18, 14, 76, cx - 14, 51, 86, keepAshlar, 'ashlar');
  fillBox(g, cx + 13, 14, 76, cx + 17, 51, 86, keepAshlar, 'ashlar');
  fillBox(g, cx - 18, 54, 76, cx + 17, 58, 86, keepAshlar, 'ashlar');
  // Iron-studded heavy arch jamb trims flanking clear opening
  fillBox(g, 45, 14, 85, 46, 53, 86, ironFn, 'iron');
  fillBox(g, 73, 14, 85, 74, 53, 86, ironFn, 'iron');
  // Carve completely unobstructed portal cavity (X=47..72, Y=14..53, Z=64..117)
  g.clearBox(47, 14, 64, 72, 53, 117);
  // Warm glowing sconces framing the doorway inside porch shelter
  drawWallSconce(g, 43, 28, 87, 'z', 1, ironFn, brassTrim, emberHot);
  drawWallSconce(g, 76, 28, 87, 'z', 1, ironFn, brassTrim, emberHot);

  // 5) Base Reserve Fuel Woodshed & Stacked Kindling Firewood Bales (West & East flanks!)
  // West woodshed lean-to packed with iron-bound cut pine logs
  fillBox(g, 14, 13, 44, 34, 14, 68, pineDeck, 'timber');
  for (const lz of [45, 67]) {
    fillBox(g, 15, 13, lz, 17, 30, lz + 1, pineTimber, 'timber');
  }
  for (let h = 0; h < 6; h += 1) {
    fillBox(g, 13 + h * 2, 30 + h, 43, 33, 31 + h, 69, darkSlate, 'tile');
    fillBox(g, 14 + h * 2, 32 + h, 44, 32, 32 + h, 68, snowFn, 'snow');
  }
  drawLogPile(g, 18, 15, 47, 4, 3, 18, pineTimber, logEnd, ironFn, 'z');
  // East exposed kindling bale stack with protective snow dusting
  drawLogPile(g, 89, 14, 46, 4, 3, 16, pineTimber, logEnd, ironFn, 'z');
  fillBox(g, 90, 23, 48, 99, 23, 60, snowFn, 'snow');

  // 6) Recessed Watchtower Arrow-Slits & Crimson Ironthorn Alert Banners
  drawLancetWindow(g, cx, 68, 82, 79, 'z', 1, 2, keepAshlar, ironFn, null, emberHot, 'iron', 'glass');
  drawLancetWindow(g, cx, 38, 52, 24, 'z', -1, 2, keepAshlar, ironFn, null, emberHot, 'iron', 'glass');
  drawLancetWindow(g, cx, 68, 82, 26, 'z', -1, 2, keepAshlar, ironFn, null, emberHot, 'iron', 'glass');
  drawLancetWindow(g, cx, 46, 62, 85, 'x', 1, 2, keepAshlar, ironFn, null, emberHot, 'iron', 'glass');
  drawLancetWindow(g, cx, 46, 62, 35, 'x', -1, 2, keepAshlar, ironFn, null, emberHot, 'iron', 'glass');

  // 4 Crimson Ironthorn alert swallowtail banners hanging cleanly off mid-upper faces
  drawHangingBanner(g, cx, 104, 81, 'z', 1, 5, 24, crimsonCloth, charcoalStripe, brassTrim, 'fabric', 'brass');
  drawHangingBanner(g, cx, 104, 27, 'z', -1, 5, 24, crimsonCloth, charcoalStripe, brassTrim, 'fabric', 'brass');
  drawHangingBanner(g, tcz, 98, 84, 'x', 1, 4, 22, crimsonCloth, charcoalStripe, brassTrim, 'fabric', 'brass');
  drawHangingBanner(g, tcz, 98, 36, 'x', -1, 4, 22, crimsonCloth, charcoalStripe, brassTrim, 'fabric', 'brass');

  // 7) Flaring Corbeled Stone Beacon Platform (Y = 108..126, walkable SurfaceSpan!)
  for (let y = 108; y <= 115; y += 1) {
    const flare = (y - 107) * 2.5;
    fillOctPrism(g, cx, tcz, y, y, 22.0 + flare, keepAshlar, 'ashlar', 14.0);
  }
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const rx = cx + Math.cos(a) * 27;
    const rz = tcz + Math.sin(a) * 27;
    fillBox(g, rx - 2, 106, rz - 2, rx + 2, 114, rz + 2, keepAshlar, 'ashlar');
    if (i % 2 === 0) drawIcicle(g, rx, 106, rz, 6, iceFn, 1);
  }
  // Solid octagonal fire platform floor (Y = 116..119)
  fillOctPrism(g, cx, tcz, 116, 119, 39.5, deckStone, 'ashlar');
  // Low crenellated alpine stone merlons + snow caps
  fillOctPrism(g, cx, tcz, 120, 124, 39.5, keepAshlar, 'ashlar', 35.5);
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const mx = Math.round(cx + Math.cos(a) * 37.5);
    const mz = Math.round(tcz + Math.sin(a) * 37.5);
    fillBox(g, mx - 4, 125, mz - 4, mx + 4, 129, mz + 4, keepAshlar, 'ashlar');
    fillBox(g, mx - 4, 130, mz - 4, mx + 4, 131, mz + 4, snowFn, 'snow');
  }
  // Ready spare kindling bundles stacked beside the pyre on the stone platform
  drawLogPile(g, cx - 31, 120, tcz - 8, 3, 2, 14, pineTimber, logEnd, ironFn, 'z');
  drawLogPile(g, cx + 24, 120, tcz - 8, 3, 2, 14, pineTimber, logEnd, ironFn, 'z');

  // 4 Tall Wrought-Iron Corner Signal Braziers anchored onto platform corners
  for (const [bx, bz] of [[cx - 24, tcz - 24], [cx + 24, tcz - 24], [cx - 24, tcz + 24], [cx + 24, tcz + 24]]) {
    drawFlameBrazier(g, bx, 120, bz, forgedDark, 'forged_metal', emberDeep, emberHot, 3.6);
  }

  // 8) Towering Iron-Ribbed Timber Pyre Cradle & Blazing Ember Signal Coals (Y = 120..175!)
  // Raised ash-resistant central hearth pedestal
  fillOctPrism(g, cx, tcz, 120, 124, 21.0, cragStone, 'stone');
  fillOctPrism(g, cx, tcz, 125, 126, 22.0, forgedDark, 'forged_metal');

  // Wide flared octagonal forged-iron rib cradle (12 heavy curved outward ribs + 3 iron hoops!)
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const x0 = cx + Math.cos(a) * 16.5;
    const z0 = tcz + Math.sin(a) * 16.5;
    const x1 = cx + Math.cos(a) * 23.5;
    const z1 = tcz + Math.sin(a) * 23.5;
    const x2 = cx + Math.cos(a) * 26.0;
    const z2 = tcz + Math.sin(a) * 26.0;
    drawBeam6(g, x0, 126, z0, x1, 138, z1, forgedDark, 'forged_metal', 2, 1, 2);
    drawBeam6(g, x1, 138, z1, x2, 150, z2, ironFn, 'iron', 1, 1, 1);
    // Pointed iron flare spike tipping each rib
    fillBox(g, Math.round(x2), 150, Math.round(z2), Math.round(x2) + 1, 154, Math.round(z2) + 1, brassTrim, 'brass');
  }
  fillOctPrism(g, cx, tcz, 132, 135, 21.0, ironFn, 'iron', 17.5);
  fillOctPrism(g, cx, tcz, 140, 143, 24.5, forgedDark, 'forged_metal', 21.0);
  fillOctPrism(g, cx, tcz, 146, 149, 26.0, ironFn, 'iron', 22.4);

  // Crisscrossed Dry Split Pine Pyre Logs packed deeply inside the iron cradle (Y = 127..149)
  for (let layer = 0; layer < 5; layer += 1) {
    const ly = 127 + layer * 4;
    const span = 16 + layer * 1;
    const even = layer % 2 === 0;
    for (let k = -3; k <= 3; k += 1) {
      const off = k * 5;
      if (Math.abs(off) > span - 2) continue;
      const halfLen = Math.round(Math.sqrt(Math.max(16, span * span - off * off)));
      if (even) {
        fillBox(g, cx - halfLen, ly, tcz + off - 1, cx + halfLen, ly + 2, tcz + off + 1, pineTimber, 'timber');
        fillBox(g, cx - halfLen, ly, tcz + off - 1, cx - halfLen, ly + 2, tcz + off + 1, logEnd, 'endgrain');
        fillBox(g, cx + halfLen, ly, tcz + off - 1, cx + halfLen, ly + 2, tcz + off + 1, logEnd, 'endgrain');
      } else {
        fillBox(g, cx + off - 1, ly, tcz - halfLen, cx + off + 1, ly + 2, tcz + halfLen, pineTimber, 'timber');
        fillBox(g, cx + off - 1, ly, tcz - halfLen, cx + off + 1, ly + 2, tcz - halfLen, logEnd, 'endgrain');
        fillBox(g, cx + off - 1, ly, tcz + halfLen, cx + off + 1, ly + 2, tcz + halfLen, logEnd, 'endgrain');
      }
    }
  }

  // Glowing Ready Ember Signal Coals & Dramatic Sculpted Fire Spire (Y = 127..175, 6-connected!)
  fillEllipsoid(g, cx, 134, tcz, 15.5, 8.5, 15.5, emberDeep, 'emissive_rune');
  fillEllipsoid(g, cx, 144, tcz, 16.5, 9.5, 16.5, emberDeep, 'emissive_rune');
  fillEllipsoid(g, cx, 149, tcz, 13.0, 9.0, 13.0, emberHot, 'emissive_rune');
  // Four wind-whipped asymmetric flame tongues leaning gently leeward (-X/+Z) across mountain gale!
  for (const [ox, oz, h, dxTip, dzTip] of [
    [-12, -6, 163, -4, 2],
    [10, -8, 159, -5, 1],
    [-9, 10, 164, -3, 3],
    [11, 7, 157, -4, 2],
  ]) {
    drawLine6(g, cx + ox, 145, tcz + oz, cx + ox * 0.45 + dxTip, h, tcz + oz * 0.45 + dzTip, emberHot, 'emissive_rune', 2.4);
  }
  // Soaring dynamic amber-gold wind-swept signal flame spire peaking cleanly at Y = 175!
  fillEllipsoid(g, cx - 1, 157, tcz, 8.8, 8.4, 8.2, emberHot, 'emissive_rune');
  fillEllipsoid(g, cx - 2, 165, tcz + 1, 5.4, 7.2, 4.8, emberHot, 'emissive_rune');
  drawLine6(g, cx - 1, 164, tcz, cx - 1, 173, tcz, emberHot, 'emissive_rune', 2.2);
  // Exact even..odd 2x2x2 flame apex tip at Y = 174..175 so LOD1 preserves 8.80m exact!
  fillBox(g, cx - 1, 172, tcz - 1, cx, 175, tcz, emberHot, 'emissive_rune');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_crag_plinth`,
      minX: -2.6,
      maxX: 2.6,
      minZ: -2.6,
      maxZ: 1.5,
      topY: 0.7,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_guard_stair_entry`,
      minX: -0.85,
      maxX: 0.85,
      minZ: 1.6,
      maxZ: 2.85,
      topY: 0.7,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_sentry_vestibule`,
      minX: -0.65,
      maxX: 0.65,
      minZ: 0.2,
      maxZ: 1.6,
      topY: 0.7,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_pyre_platform_deck`,
      minX: -1.9,
      maxX: 1.9,
      minZ: -2.1,
      maxZ: 1.6,
      topY: 6.0,
      bottomY: 5.8,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishBeaconHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    alertEscalation: ALERT_ESCALATION,
    aoStrength: 1.0,
    heightGroundShade: 0.11,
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
  name: '高山烽火链式信号塔',
  nameEn: 'Alpine Chain-Fire Signal Spire',
  biomeId: BIOME_ID,
  canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  fluidContainers,
  forbidStaticWater: true,
  alertEscalation: ALERT_ESCALATION,
  buildVisual,
  build,
});

export default entry;
