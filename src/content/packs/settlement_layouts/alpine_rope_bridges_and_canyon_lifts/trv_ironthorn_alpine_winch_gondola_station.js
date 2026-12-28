/**
 * @file src/content/packs/settlement_layouts/alpine_rope_bridges_and_canyon_lifts/trv_ironthorn_alpine_winch_gondola_station.js
 * Ironthorn Alpine Winch Gondola Station (`alpine_frost_ridge`, `marches_ironthorn`).
 *
 * Sculpted at VS = 0.05m (8.00m W x 7.40m H x 5.60m D -> 160 x 148 x 112 vox):
 * - Snow-draped heavy spruce-and-blackstone alpine mountain cable-lift terminal
 * - West (-X) fortified stone plinth & timber winch drive house with recessed amber-lit
 *   operator windows, steep snow-mantled slate gable roof, stone chimney, and hanging icicles
 * - Exposed toothed iron & brass bull-wheel drive assembly protruding toward the cable run
 *   with braced forged-iron bearing arms and tension drive gears
 * - Open timber-trestle boarding deck (`topY = 1.00m`) approached via wide front stone-and-spruce
 *   boarding stairs (`2.00m` clear!) with unobstructed boarding corridor (`2.00m` W x `2.80m` H)
 * - Outer (+X) steel-and-spruce A-frame sheave portal carrying twin heavy 2x2 steel suspension
 *   cables & docked brass-and-timber passenger gondola frame resting flush on dock rails (`rawPruned === 0`!)
 * - Glowing amber storm lanterns (`emissive_rune`, 4x4 cores surviving LOD1), Ironthorn banner &
 *   roof pennant, supply crates, coiled hemp rope, drifted snow banks, and frosted alpine pine boughs
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only,
 * zero static fluids, zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawAlpinePineShrub,
  drawBeam6,
  drawCatenaryCable,
  drawCrate,
  drawGearWheelXY,
  drawHangingLantern,
  drawIcicle,
  drawMastPennant,
  drawPedestalLantern,
  drawRopeCoil,
  drawWallBannerZ,
  drawWallLanternZ,
  fillBox,
  fillCylinder,
  fillCylinderZ,
  fillEllipsoid,
  finishTraversalHandle,
  hash2,
  lerpColorHex,
  pinFootprintCorners,
  tintHeight,
} from './traversal_helpers.js';

export const entryId = 'trv_ironthorn_alpine_winch_gondola_station';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'alpine_frost_ridge';
export const SUB_BIOME = 'alpine_frost_ridge';
export const ATLAS_BELT_ID = 'snow_divide';
export const POLITY_ID = 'marches_ironthorn';
export const RARITY_TIER = 3;
export const DOOR_CLEAR_WIDTH_M = 2.0; // 40 vox unobstructed boarding corridor
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'tile',
  'iron',
  'forged_metal',
  'brass',
  'fabric',
  'snow',
  'ice',
  'foliage',
  'emissive_rune',
]);

// Honest unobstructed passenger boarding walkway on deck (x=[66..105] = 40 vox = 2.00m, y=[20..75] = 2.80m H)
export const DOOR_PROBE = Object.freeze({
  floorYVox: 19,
  xMinOff: -14, // 80 - 14 = 66
  xMaxOff: 25, // 80 + 25 = 105
  minClearHeightVox: 56, // y = 20..75 completely clear
  zMinOff: -28, // 56 - 28 = 28
  zMaxOff: 27, // 56 + 27 = 83
});

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: 'span_gondola_ground_plaza',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -4.0, y: 0.2, z: -2.8 }, max: { x: 4.0, y: 0.2, z: 2.8 } }),
    topY: 0.2,
  }),
  Object.freeze({
    id: 'span_gondola_boarding_deck',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -0.7, y: 1.0, z: -1.4 }, max: { x: 1.3, y: 1.0, z: 1.4 } }),
    topY: 1.0,
  }),
  Object.freeze({
    id: 'span_gondola_cabin_floor',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: 1.9, y: 1.0, z: -0.8 }, max: { x: 3.4, y: 1.0, z: 0.8 } }),
    topY: 1.0,
  }),
  Object.freeze({
    id: 'span_gondola_winch_balcony',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -3.5, y: 2.3, z: -1.5 }, max: { x: -1.1, y: 2.3, z: 1.5 } }),
    topY: 2.3,
  }),
]);

export function buildVisual(ctx = {}) {
  const DIM_X = 160;
  const DIM_Y = 148;
  const DIM_Z = 112;
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Painters strictly using valid VoxelV3SurfaceCraft.paint() presets
  const blackstoneWall = paint('ashlar', 0x3b424d, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.08 });
  const blackstoneSide = paint('ashlar', 0x39404b, { plane: 'zy', courseH: 6, blockD: 14, variance: 0.08 });
  const flagstone = paint('ashlar', 0x525a66, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.08 });
  const graniteTrim = paint('ashlar', 0x6c7582, { courseH: 5, blockW: 10, variance: 0.06 });
  const rawRock = paint('plaster', 0x454c57, { variance: 0.1 });
  const spruceDark = paint('timber', 0x4b3324, { plankW: 5, plankLen: 26, variance: 0.08 });
  const spruceDeck = paint('timber', 0x735036, { plane: 'xz', grainAxis: 'z', plankW: 4, plankLen: 24, variance: 0.08 });
  const spruceWall = paint('timber', 0x63442e, { plane: 'xy', plankW: 5, plankLen: 24, variance: 0.08 });
  const spruceWallZ = paint('timber', 0x61422c, { plane: 'zy', plankW: 5, plankLen: 24, variance: 0.08 });
  const slateRoof = paint('tile', 0x2f3b4c, { plane: 'xy', courseH: 5, blockW: 8, variance: 0.08 });
  const slateRoofZ = paint('tile', 0x2d3949, { plane: 'zy', courseH: 5, blockW: 8, variance: 0.08 });
  const ironPaint = paint('metal', 0x303640, { variance: 0.09 });
  const forgedPaint = paint('metal', 0x464e5a, { variance: 0.08 });
  const brassPaint = paint('metal', 0xc99c42, { variance: 0.09 });
  const bannerRed = paint('silk', 0x9b2e31, { variance: 0.08 });
  const bannerTrim = paint('silk', 0xd6b064, { variance: 0.06 });
  const ropePaint = paint('thatch', 0xb69362, { variance: 0.09 });
  const snowPaint = paint('plaster', 0xdce4ee, { plane: 'xz', variance: 0.05 });
  const snowEdge = paint('plaster', 0xc6d3e2, { variance: 0.06 });
  const icePaint = paint('glaze', 0x9cd2e6, { variance: 0.08 });
  const pineNeedle = paint('fur', 0x2d543e, { variance: 0.1 });
  const emberGlow = paint('glaze', 0xffc754, { variance: 0.05 });

  const stoneFn = (x, y, z) => tintHeight(rawRock(x, y, z), y, 0, 50, 0.85, 1.05);
  const ashlarFn = (x, y, z) => tintHeight(blackstoneWall(x, y, z), y, 0, 68, 0.86, 1.05);
  const ashlarSideFn = (x, y, z) => tintHeight(blackstoneSide(x, y, z), y, 0, 68, 0.86, 1.05);
  const trimFn = (x, y, z) => graniteTrim(x, y, z);
  const glowFn = (x, y, z) => (hash2(x, z, 19) > 0.5 ? lerpColorHex(emberGlow(x, y, z), 0xffe49c, 0.35) : emberGlow(x, y, z));

  // 1. Ground alpine stone apron (y=0..3, topY=0.20m) with pinned even/odd corners
  pinFootprintCorners(g, 0, 159, 0, 111, trimFn, 'stone');
  fillBox(g, 2, 0, 2, 157, 2, 109, stoneFn, 'stone');
  fillBox(g, 4, 3, 4, 155, 3, 107, flagstone, 'ashlar');
  // Recessed stone perimeter curbing (gives crisp AO crevices!)
  fillBox(g, 0, 0, 0, 159, 3, 3, trimFn, 'stone');
  fillBox(g, 0, 0, 108, 159, 3, 111, trimFn, 'stone');
  fillBox(g, 0, 0, 4, 3, 3, 107, trimFn, 'stone');
  fillBox(g, 156, 0, 4, 159, 3, 107, trimFn, 'stone');
  // Stepped low stone corner retaining bollards
  for (const [bx, bz] of [[2, 2], [154, 2], [2, 106], [154, 106]]) {
    fillBox(g, bx, 0, bz, bx + 3, 9, bz + 3, ashlarFn, 'ashlar');
    fillBox(g, bx, 10, bz, bx + 3, 11, bz + 3, trimFn, 'stone');
    fillBox(g, bx, 12, bz, bx + 3, 13, bz + 3, snowPaint, 'snow');
  }

  // Wind-drifted alpine snow mounds along apron edges (staying clear of front stairs x=[66..105], z=[84..109])
  for (const [sx, sz, rx, ry, rz] of [
    [16, 12, 14, 5, 10],
    [140, 12, 14, 5, 10],
    [12, 98, 12, 4, 8],
    [46, 101, 14, 4, 6],
    [138, 98, 14, 5, 9],
  ]) {
    fillEllipsoid(g, sx, 3, sz, rx, ry, rz, (x, y, z) => (y <= 4 ? snowEdge(x, y, z) : snowPaint(x, y, z)), 'snow');
  }

  // Frosted alpine pine boughs tucked cleanly in apron corners
  drawAlpinePineShrub(g, 10, 4, 14, 18, spruceDark, pineNeedle, snowPaint);
  drawAlpinePineShrub(g, 148, 4, 14, 20, spruceDark, pineNeedle, snowPaint);
  drawAlpinePineShrub(g, 10, 4, 96, 16, spruceDark, pineNeedle, snowPaint);
  drawAlpinePineShrub(g, 148, 4, 96, 17, spruceDark, pineNeedle, snowPaint);

  // 2. West (-X) Fortified Winch Drive Tower & Machine House (x=[6..62], z=[18..93])
  // Massive battered blackstone masonry lower bastion (y=0..46)
  fillBox(g, 6, 0, 18, 62, 10, 93, ashlarFn, 'ashlar');
  fillBox(g, 8, 11, 20, 60, 44, 91, (x, y, z) => (x < 10 || x > 58 ? ashlarSideFn(x, y, z) : ashlarFn(x, y, z)), 'ashlar');
  // Dressed granite belt courses & corner quoins
  fillBox(g, 6, 10, 18, 62, 12, 93, trimFn, 'stone');
  fillBox(g, 6, 43, 18, 62, 45, 93, trimFn, 'stone');
  for (let y = 12; y <= 42; y += 6) {
    for (const [qx, qz] of [[6, 18], [56, 18], [6, 87], [56, 87]]) {
      fillBox(g, qx, y, qz, qx + 5, y + 3, qz + 5, trimFn, 'stone');
    }
  }
  // Battered stone corner buttresses on west face
  for (const bz of [20, 82]) {
    fillBox(g, 2, 0, bz, 9, 14, bz + 9, ashlarSideFn, 'ashlar');
    fillBox(g, 4, 15, bz + 1, 9, 28, bz + 8, ashlarSideFn, 'ashlar');
    fillBox(g, 6, 29, bz + 2, 9, 40, bz + 7, trimFn, 'stone');
    fillBox(g, 3, 14, bz, 8, 16, bz + 9, snowPaint, 'snow');
    fillBox(g, 5, 28, bz + 1, 8, 30, bz + 8, snowPaint, 'snow');
  }
  // Recessed glowing iron-grated maintenance window on front (+Z) & rear (-Z) masonry base
  for (const wz of [91, 20]) {
    const dir = wz === 91 ? 1 : -1;
    const zIn = wz - dir * 3;
    g.clearBox(26, 20, Math.min(zIn, wz + dir), 41, 35, Math.max(zIn, wz + dir));
    fillBox(g, 25, 18, wz - dir, 42, 19, wz + dir * 2, trimFn, 'stone');
    fillBox(g, 25, 36, wz - dir, 42, 37, wz + dir * 2, trimFn, 'stone');
    fillBox(g, 28, 20, zIn - dir, 39, 34, zIn, glowFn, 'emissive_rune');
    // Iron mullion bars framing warm interior glow
    fillBox(g, 33, 20, wz, 34, 35, wz + dir, ironPaint, 'iron');
    fillBox(g, 26, 27, wz, 41, 28, wz + dir, ironPaint, 'iron');
  }
  // Ironthorn heraldic banner on front masonry pier left of window
  drawWallBannerZ(g, 16, 40, 91, 1, 4, 22, bannerRed, bannerTrim, brassPaint, 'fabric', 'fabric', 'brass');

  // Elevated Heavy Timber Winch Drive House (x=[8..60], y=46..98, z=[20..91])
  fillBox(g, 10, 46, 22, 58, 95, 89, (x, y, z) => (x < 12 || x > 56 ? spruceWallZ(x, y, z) : spruceWall(x, y, z)), 'timber');
  // Hollow out interior operator room slightly so front/rear windows sit deeply recessed
  g.clearBox(16, 52, 28, 52, 88, 83);
  // Heavy exposed dark-spruce corner posts, girts & X-bracing timber frame
  for (const px of [8, 56]) {
    for (const pz of [20, 87]) {
      fillBox(g, px, 45, pz, px + 4, 98, pz + 4, spruceDark, 'timber');
    }
  }
  for (const hy of [46, 70, 94]) {
    fillBox(g, 8, hy, 20, 60, hy + 3, 24, spruceDark, 'timber');
    fillBox(g, 8, hy, 87, 60, hy + 3, 91, spruceDark, 'timber');
    fillBox(g, 8, hy, 20, 12, hy + 3, 91, spruceDark, 'timber');
    fillBox(g, 56, hy, 20, 60, hy + 3, 91, spruceDark, 'timber');
  }
  // Diagonal timber knee-braces supporting upper overhang
  for (const pz of [22, 88]) {
    drawBeam6(g, 11, 50, pz, 28, 69, pz, spruceDark, 'timber', 2, 1, 2);
    drawBeam6(g, 55, 50, pz, 38, 69, pz, spruceDark, 'timber', 2, 1, 2);
  }
  // Large warm-lit operator bay windows on +Z and -Z facades
  for (const [wz, dir] of [[89, 1], [22, -1]]) {
    g.clearBox(20, 56, Math.min(wz - dir * 2, wz + dir * 2), 48, 84, Math.max(wz - dir * 2, wz + dir * 2));
    fillBox(g, 20, 56, wz - dir * 2, 48, 83, wz - dir, glowFn, 'emissive_rune');
    // Timber window sill, lintel & mullions
    fillBox(g, 18, 54, wz - dir, 50, 55, wz + dir * 2, spruceDark, 'timber');
    fillBox(g, 18, 84, wz - dir, 50, 86, wz + dir * 2, spruceDark, 'timber');
    for (const mx of [29, 39]) {
      fillBox(g, mx, 56, wz, mx + 1, 83, wz + dir, spruceDark, 'timber');
    }
    fillBox(g, 20, 69, wz, 48, 70, wz + dir, spruceDark, 'timber');
  }
  // West gable maintenance door/window with brass framing
  g.clearBox(8, 58, 46, 13, 82, 65);
  fillBox(g, 12, 58, 46, 14, 81, 65, glowFn, 'emissive_rune');
  fillBox(g, 7, 56, 44, 10, 57, 67, spruceDark, 'timber');
  fillBox(g, 8, 58, 55, 10, 81, 56, spruceDark, 'timber');
  fillBox(g, 8, 69, 46, 10, 70, 65, spruceDark, 'timber');

  // Heavy Stone Chimney anchored along rear (-Z) winch house wall
  fillBox(g, 18, 0, 12, 31, 96, 21, ashlarFn, 'ashlar');
  fillBox(g, 16, 97, 10, 33, 126, 23, ashlarFn, 'ashlar');
  fillBox(g, 14, 127, 8, 35, 130, 25, trimFn, 'stone');
  fillBox(g, 16, 131, 10, 33, 133, 23, snowPaint, 'snow');
  g.clearBox(21, 127, 13, 28, 134, 20);
  fillBox(g, 21, 124, 13, 28, 126, 20, forgedPaint, 'forged_metal');

  // Steep Snow-Draped Slate Gable Roof over Winch House (x=[3..65], ridge along X at cz=55)
  const roofRidgeZ = 55;
  const roofHalfZ = 42;
  for (let dz = -roofHalfZ; dz <= roofHalfZ; dz += 1) {
    const z = roofRidgeZ + dz;
    const t = Math.abs(dz) / roofHalfZ;
    const yRoof = Math.round(126 - t * 32);
    // Solid gable pediment end walls inside x=[10..58]
    if (yRoof > 96) {
      fillBox(g, 10, 96, z, 58, yRoof - 1, z, spruceWallZ, 'timber');
    }
    // Overhanging thick slate roof slabs (3 vox thick for zero holes at LOD1)
    fillBox(g, 3, yRoof - 2, z, 65, yRoof + 1, z, (x, y, zz) => (dz < 0 ? slateRoofZ(x, y, zz) : slateRoof(x, y, zz)), 'tile');
    // Thick wind-packed snow blanket crowning slopes
    const snowThick = 2 + (Math.abs(dz) % 5 < 2 ? 1 : 0);
    if (t > 0.08 && t < 0.94) {
      fillBox(g, 4, yRoof + 2, z, 64, yRoof + 1 + snowThick, z, snowPaint, 'snow');
    }
  }
  // Forged-iron ridge beam & snow-trimmed brass gable finials
  fillBox(g, 2, 126, roofRidgeZ - 2, 66, 129, roofRidgeZ + 1, forgedPaint, 'forged_metal');
  for (const fx of [3, 63]) {
    fillBox(g, fx, 129, roofRidgeZ - 1, fx + 2, 134, roofRidgeZ + 1, brassPaint, 'brass');
  }
  // Tall Ironthorn Roof Mast & Streaming Heraldic Pennant reaching y=147 (7.40m exact!)
  fillBox(g, 33, 129, roofRidgeZ - 1, 35, 147, roofRidgeZ, ironPaint, 'iron');
  fillBox(g, 32, 145, roofRidgeZ - 2, 36, 147, roofRidgeZ + 1, brassPaint, 'brass');
  drawMastPennant(g, 36, 145, roofRidgeZ - 1, 24, 11, 1, bannerRed, bannerTrim, 'fabric', 'fabric');
  // Hanging icicles anchored solidly straight into front & rear winch house eaves
  for (const ix of [6, 18, 32, 46, 58]) {
    drawIcicle(g, ix, 95, 13, 7 + (ix % 5), icePaint);
    drawIcicle(g, ix, 95, 97, 8 + ((ix + 2) % 5), icePaint);
  }

  // 3. Exposed Toothed Iron & Brass Bull-Wheel Drive Assembly (front-east flank of Winch House)
  // Massive bearing brackets projecting cleanly out from east face (x=60..80, y=94..108)
  for (const bz of [34, 74]) {
    fillBox(g, 56, 98, bz, 78, 102, bz + 3, forgedPaint, 'forged_metal');
    drawBeam6(g, 56, 80, bz, 74, 98, bz, forgedPaint, 'forged_metal', 2, 1, 2);
  }
  // Exposed horizontal-axis spoked bull-wheel prominently visible in front 3/4 view (+Z face of tower!)
  // Mounted outside upper cable housing at (x=34, y=104, z=93..98)
  fillBox(g, 30, 98, 86, 38, 108, 93, forgedPaint, 'forged_metal');
  drawGearWheelXY(g, 34, 104, 93, 97, 15, 3, 6, 12, ironPaint, brassPaint, forgedPaint, 'iron', 'brass', 'forged_metal');
  // Twin vertical-axis-style overhead sheave pulley wheels at east exit portal (x=66..76, y=101, z=36..41 & 69..74)
  fillCylinderZ(g, 72, 102, 34, 78, 3.0, forgedPaint, 'forged_metal');
  drawGearWheelXY(g, 72, 102, 36, 40, 11, 2.5, 5, 10, ironPaint, brassPaint, forgedPaint, 'iron', 'brass', 'forged_metal');
  drawGearWheelXY(g, 72, 102, 70, 74, 11, 2.5, 5, 10, ironPaint, brassPaint, forgedPaint, 'iron', 'brass', 'forged_metal');

  // 4. Open Timber Boarding Deck (topY=1.00m, y=16..19) & Unobstructed 2.00m Walkway!
  // Deck spans x=[62..118], z=[16..95] with solid spruce plank top & open trestle under-frame
  fillBox(g, 62, 16, 16, 118, 19, 95, spruceDeck, 'timber');
  // Heavy outer timber skirt fascia & corner stone footing piers (open air beneath deck -> high AO & visual lightness!)
  fillBox(g, 62, 13, 16, 118, 16, 19, spruceDark, 'timber');
  fillBox(g, 62, 13, 92, 118, 16, 95, spruceDark, 'timber');
  fillBox(g, 115, 13, 16, 118, 16, 95, spruceDark, 'timber');
  for (const px of [62, 112]) {
    for (const pz of [16, 89]) {
      // Stone footing pad + timber pier up to canopy plate!
      fillBox(g, px, 0, pz, px + 5, 11, pz + 5, trimFn, 'stone');
      fillBox(g, px + 1, 12, pz + 1, px + 4, 83, pz + 4, spruceDark, 'timber');
    }
  }
  // Trestle cross-bracing beneath rear/east deck edges (leaves central undercroft legible)
  drawBeam6(g, 64, 4, 18, 114, 14, 18, spruceDark, 'timber', 1, 1, 1);
  drawBeam6(g, 114, 4, 18, 64, 14, 18, spruceDark, 'timber', 1, 1, 1);
  drawBeam6(g, 115, 4, 20, 115, 14, 90, spruceDark, 'timber', 1, 1, 1);
  // Wide Rear Balustrade along z=16..18 (clear of boarding corridor z=[28..83])
  fillBox(g, 62, 20, 16, 118, 22, 18, spruceDark, 'timber');
  fillBox(g, 62, 33, 16, 118, 35, 18, spruceDark, 'timber');
  for (let bx = 66; bx <= 112; bx += 6) {
    fillBox(g, bx, 22, 16, bx + 1, 33, 18, spruceWall, 'timber');
  }
  // Boarding deck props tucked along rear apron (z=[19..26], strictly OUTSIDE z=[28..83] probe!)
  drawCrate(g, 68, 20, 19, 77, 28, 26, spruceWall, spruceDark, ironPaint, 'iron');
  drawRopeCoil(g, 88, 20, 22, 4.0, 3, ropePaint, 'fabric');
  // Iron brake & clutch lever stand tucked right next to west tower face (x=[63..65], z=[20..26])
  fillBox(g, 62, 20, 20, 65, 29, 25, ironPaint, 'iron');
  drawBeam6(g, 63, 28, 22, 63, 40, 26, forgedPaint, 'forged_metal', 1, 0, 1);
  fillBox(g, 62, 40, 25, 64, 42, 27, brassPaint, 'brass');

  // Broad Unobstructed Front Boarding Stairs (+Z, x=[68..105] = 38 vox / 1.90m, flush up to y=19!)
  // Wait: step risers y=4, 8, 12, 16 descending cleanly over z=[88..107] (leaving z=[28..83] completely flat y=19!)
  const stairSteps = [
    { z0: 88, z1: 92, yTop: 15 },
    { z0: 93, z1: 97, yTop: 11 },
    { z0: 98, z1: 102, yTop: 7 },
    { z0: 103, z1: 107, yTop: 3 },
  ];
  for (const st of stairSteps) {
    fillBox(g, 68, 0, st.z0, 105, Math.max(0, st.yTop - 1), st.z1, ashlarFn, 'ashlar');
    fillBox(g, 68, st.yTop, st.z0, 105, st.yTop, st.z1, st.yTop >= 11 ? spruceDeck : flagstone, st.yTop >= 11 ? 'timber' : 'ashlar');
  }
  // Stepped stone stair cheek walls & glowing brass boarding gate lanterns!
  for (const cx of [62, 106]) {
    fillBox(g, cx, 0, 88, cx + 5, 23, 95, ashlarFn, 'ashlar');
    fillBox(g, cx, 0, 96, cx + 5, 16, 103, ashlarFn, 'ashlar');
    fillBox(g, cx, 0, 104, cx + 5, 10, 107, trimFn, 'stone');
    drawPedestalLantern(g, cx + 2, 17, 100, { postH: 10, coreH: 6, postFn: ironPaint, postMat: 'iron', capFn: brassPaint, frameFn: ironPaint, glowFn });
  }

  // High Open Timber Boarding Canopy Roof (plate y=80, ridge y=106 -> clears probe y=20..75!)
  for (let dz = -44; dz <= 44; dz += 1) {
    const z = 55 + dz;
    const t = Math.abs(dz) / 44;
    const yR = Math.round(108 - t * 26);
    fillBox(g, 60, yR - 2, z, 119, yR + 1, z, slateRoof, 'tile');
    if (t > 0.1 && t < 0.92) {
      fillBox(g, 61, yR + 2, z, 118, yR + 3 + (Math.abs(dz) % 4 === 0 ? 1 : 0), z, snowPaint, 'snow');
    }
  }
  // Canopy perimeter tie-beams, spruce bargeboards & diagonal knee-braces (strictly above y=76!)
  fillBox(g, 60, 80, 16, 118, 83, 19, spruceDark, 'timber');
  fillBox(g, 60, 80, 92, 118, 83, 95, spruceDark, 'timber');
  fillBox(g, 115, 80, 16, 118, 83, 95, spruceDark, 'timber');
  fillBox(g, 60, 80, 11, 119, 83, 13, spruceDark, 'timber');
  fillBox(g, 60, 80, 97, 119, 83, 99, spruceDark, 'timber');
  fillBox(g, 117, 80, 11, 119, 84, 99, brassPaint, 'brass');
  drawBeam6(g, 114, 62, 18, 114, 80, 32, spruceDark, 'timber', 2, 1, 1);
  drawBeam6(g, 114, 62, 90, 114, 80, 76, spruceDark, 'timber', 2, 1, 1);
  // Central canopy iron hanging storm lantern (suspended down to y=80, clearing y=75!)
  drawHangingLantern(g, 90, 82, 54, 107, { coreH: 6, frameFn: ironPaint, capFn: brassPaint, glowFn });
  // Brass heraldic boarding-bay crest plaque on front canopy fascia
  fillBox(g, 83, 81, 99, 95, 85, 100, brassPaint, 'brass');
  fillBox(g, 85, 82, 100, 93, 84, 101, bannerRed, 'fabric');
  // Icicles anchored strictly up into solid front & rear canopy bargeboards (zero floating!)
  for (const ix of [66, 80, 96, 112]) {
    drawIcicle(g, ix, 81, 11, 6 + (ix % 4), icePaint);
    drawIcicle(g, ix, 81, 98, 6 + ((ix + 1) % 4), icePaint);
  }
  // Wall lanterns flanking east dock portal (outside boarding corridor!)
  drawWallLanternZ(g, 112, 48, 94, 1, { glowFn, capFn: brassPaint, bracketFn: ironPaint });

  // 5. Outer (+X) Steel-and-Spruce Cable Outrigger Portal & Docked Brass Gondola!
  // Solid outer cliff-dock stone bumper pier (x=[118..156], z=[28..83], y=0..15) so gondola docks flush!
  fillBox(g, 118, 0, 28, 155, 13, 83, (x, y, z) => (x > 152 ? ashlarSideFn(x, y, z) : ashlarFn(x, y, z)), 'ashlar');
  fillBox(g, 118, 14, 28, 155, 15, 83, trimFn, 'stone');
  // Twin forged-iron docking bumper rails right under the gondola cabin (y=16..17)
  fillBox(g, 119, 16, 40, 152, 17, 43, forgedPaint, 'forged_metal');
  fillBox(g, 119, 16, 68, 152, 17, 71, forgedPaint, 'forged_metal');
  // Outer A-frame Cable Tower Portal (x=[146..158], flanking z=26..33 and z=78..85, rising to y=114!)
  for (const tz of [26, 80]) {
    drawBeam6(g, 146, 14, tz, 152, 112, tz + 6, spruceDark, 'timber', 3, 2, 3);
    drawBeam6(g, 155, 14, tz, 152, 112, tz + 6, ironPaint, 'iron', 2, 2, 2);
  }
  // Upper steel portal cross-beam & dual pulley sheave housings (x=[148..158], y=106..116, z=[28..83])
  fillBox(g, 148, 108, 28, 157, 114, 83, forgedPaint, 'forged_metal');
  fillBox(g, 147, 115, 27, 158, 116, 84, snowPaint, 'snow');
  // Twin heavy outer cable tension tiebacks descending cleanly into outer rock anchors
  for (const cz of [38, 72]) {
    drawBeam6(g, 152, 108, cz, 152, 100, cz, ironPaint, 'iron', 3, 1, 2);
    // Twin continuous 2x2 overhead steel haul & track cables from drive house bull-wheel -> outer A-frame!
    drawCatenaryCable(g, 72, 108, cz, 152, 108, cz, 3.0, forgedPaint, 'forged_metal', 1);
    drawCatenaryCable(g, 72, 98, cz, 152, 98, cz, 2.5, ironPaint, 'iron', 1);
  }
  // Small glowing red/amber alpine clearance beacons crowning outer A-frame!
  fillBox(g, 150, 117, 30, 153, 120, 33, glowFn, 'emissive_rune');
  fillBox(g, 150, 117, 78, 153, 120, 81, glowFn, 'emissive_rune');
  fillBox(g, 150, 121, 30, 153, 122, 33, brassPaint, 'brass');
  fillBox(g, 150, 121, 78, 153, 122, 81, brassPaint, 'brass');

  // 6. DOCKED Brass-and-Timber Passenger Gondola Frame (x=[120..149], z=[36..75])
  // Resting strictly flush on bumper rails y=16..17 AND suspended continuously from overhead cables!
  // Floor deck flush with boarding deck (y=18..19, topY=1.00m!)
  fillBox(g, 120, 18, 38, 149, 19, 73, spruceDeck, 'timber');
  fillBox(g, 118, 18, 40, 120, 19, 71, brassPaint, 'brass'); // boarding threshold plate bridging cleanly to deck!
  // Brass lower hull bumper skirt
  fillBox(g, 119, 17, 37, 150, 18, 74, ironPaint, 'iron');
  fillBox(g, 120, 19, 37, 149, 21, 39, brassPaint, 'brass');
  fillBox(g, 120, 19, 72, 149, 21, 74, brassPaint, 'brass');
  fillBox(g, 148, 19, 37, 150, 21, 74, brassPaint, 'brass');
  // Four brass corner ribs + dark spruce waist panelling (WIDE open boarding portal on -X facing deck!)
  for (const [cx, cz] of [[120, 38], [148, 38], [120, 72], [148, 72]]) {
    fillBox(g, cx, 20, cz, cx + 1, 60, cz + 1, brassPaint, 'brass');
  }
  // Waist panels along north (-Z), south (+Z), and outer east (+X) walls (open panoramic upper windows!)
  fillBox(g, 122, 20, 38, 147, 34, 39, spruceWall, 'timber');
  fillBox(g, 122, 20, 72, 147, 34, 73, spruceWall, 'timber');
  fillBox(g, 148, 20, 40, 149, 34, 71, spruceWallZ, 'timber');
  // Mid brass safety rail band & small interior wooden benches along north/south walls
  fillBox(g, 122, 35, 38, 148, 36, 39, brassPaint, 'brass');
  fillBox(g, 122, 35, 72, 148, 36, 73, brassPaint, 'brass');
  fillBox(g, 148, 35, 40, 149, 36, 71, brassPaint, 'brass');
  fillBox(g, 124, 20, 40, 145, 25, 44, spruceDark, 'timber');
  fillBox(g, 124, 20, 67, 145, 25, 71, spruceDark, 'timber');
  // Arched domed brass-and-slate gondola cabin roof (y=58..68) + thin snow cap
  for (let dz = -19; dz <= 19; dz += 1) {
    const z = 55 + dz;
    const t = Math.abs(dz) / 19;
    const yCap = Math.round(67 - t * t * 8);
    fillBox(g, 118, yCap - 2, z, 151, yCap, z, slateRoof, 'tile');
    if (t < 0.85) {
      fillBox(g, 119, yCap + 1, z, 150, yCap + 2, z, snowPaint, 'snow');
    }
  }
  fillBox(g, 119, 57, 37, 150, 59, 74, brassPaint, 'brass');
  // Clear cabin interior so doorway and panoramic upper window openings are crisp
  g.clearBox(120, 20, 40, 147, 56, 71);
  // Restore benches inside cleared cavity
  fillBox(g, 124, 20, 40, 145, 25, 44, spruceDark, 'timber');
  fillBox(g, 124, 20, 67, 145, 25, 71, spruceDark, 'timber');
  // Glowing amber storm lantern seated securely on gondola bow & stern corners (4x4 cores survive LOD1!)
  fillBox(g, 148, 37, 38, 151, 40, 41, glowFn, 'emissive_rune');
  fillBox(g, 148, 41, 38, 151, 42, 41, brassPaint, 'brass');
  fillBox(g, 148, 37, 70, 151, 40, 73, glowFn, 'emissive_rune');
  fillBox(g, 148, 41, 70, 151, 42, 73, brassPaint, 'brass');

  // Heavy curved 2x2 Forged-Iron Suspension Hanger Arms linking cabin roof straight up to steel carriage!
  fillBox(g, 130, 66, 52, 139, 71, 59, brassPaint, 'brass');
  drawBeam6(g, 133, 70, 54, 133, 96, 38, forgedPaint, 'forged_metal', 2, 1, 2);
  drawBeam6(g, 133, 70, 54, 133, 96, 72, forgedPaint, 'forged_metal', 2, 1, 2);
  // Pulley carriage bogies locked solidly onto twin overhead cables with chamfered silhouette
  for (const cz of [38, 72]) {
    fillBox(g, 125, 96, cz - 2, 143, 106, cz + 3, forgedPaint, 'forged_metal');
    fillBox(g, 128, 107, cz - 2, 140, 109, cz + 3, ironPaint, 'iron');
    fillCylinderZ(g, 128, 101, cz - 2, cz + 3, 3.2, brassPaint, 'brass');
    fillCylinderZ(g, 140, 101, cz - 2, cz + 3, 3.2, brassPaint, 'brass');
    fillCylinderZ(g, 128, 101, cz - 3, cz + 4, 1.3, ironPaint, 'iron');
    fillCylinderZ(g, 140, 101, cz - 3, cz + 4, 1.3, ironPaint, 'iron');
  }

  return finishTraversalHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    subBiome: SUB_BIOME,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    rarityTier: RARITY_TIER,
    surfaceSpans: SURFACE_SPANS,
    aoStrength: 1.0,
    heightGroundShade: 0.12,
  });
}
