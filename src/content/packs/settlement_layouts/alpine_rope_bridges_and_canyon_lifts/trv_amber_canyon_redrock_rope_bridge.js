/**
 * @file src/content/packs/settlement_layouts/alpine_rope_bridges_and_canyon_lifts/trv_amber_canyon_redrock_rope_bridge.js
 * Amber Canyon Redrock Rope Bridge (`amber_canyon_badlands`, `sunspire_sultanate`).
 *
 * Sculpted at VS = 0.05m (9.60m W x 6.40m H x 4.40m D -> 192 x 128 x 88 vox):
 * - Twin sculpted red-sandstone mesa anchor piers spanning an open canyon chasm
 * - Layered terracotta, burnt ochre, dusty amber, and limestone sedimentary rock strata
 *   with talus boulders, desert sand drifts, and hardy desert sage/agave scrub
 * - Horseshoe-arched Sunspire gateway pylons with turquoise-glazed tile friezes (`glaze`),
 *   stepped desert merlons, brass capstan cable-anchor drums, and fluttering saffron/indigo
 *   wind banners (`fabric` + `silk`)
 * - Catenary suspended thick braided hemp-cable & cedar-plank pedestrian bridge
 *   (`2.00m` clear crossing corridor, flush walkable deck, `0` blocked voxels across entire span!)
 * - Continuous 2x2+ upper suspension handrail cables, under-deck load belly cables, and
 *   vertical hemp suspender ropes (`rawPruned === 0` at LOD0 & LOD1!)
 * - Warm brass desert lanterns (`emissive_rune`, 4x4 cores surviving LOD1) flanking portals
 *   and cantilevered outside the mid-span corridor
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only,
 * zero static fluids, zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawCatenaryCable,
  drawDesertScrub,
  drawMastPennant,
  drawPedestalLantern,
  drawRopeCoil,
  drawWallBannerZ,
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

export const entryId = 'trv_amber_canyon_redrock_rope_bridge';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'amber_canyon_badlands';
export const SUB_BIOME = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'sunspire_sultanate';
export const RARITY_TIER = 2;
export const DOOR_CLEAR_WIDTH_M = 2.0; // 40 vox unobstructed bridge crossing
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'sand',
  'timber',
  'tile',
  'glaze',
  'brass',
  'iron',
  'fabric',
  'silk',
  'foliage',
  'emissive_rune',
]);

// Honest unobstructed full-span pedestrian bridge crossing (z=[24..63] = 40 vox = 2.00m, y=[46..101] = 2.80m H)
export const DOOR_PROBE = Object.freeze({
  floorYVox: 45,
  xMinOff: -96, // 96 - 96 = 0
  xMaxOff: 95, // 96 + 95 = 191
  minClearHeightVox: 56, // y = 46..101 clear straight through both arches and bridge!
  zMinOff: -20, // 44 - 20 = 24
  zMaxOff: 19, // 44 + 19 = 63
});

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: 'span_ropebridge_west_anchor_deck',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -4.8, y: 2.3, z: -1.6 }, max: { x: -2.6, y: 2.3, z: 1.6 } }),
    topY: 2.3,
  }),
  Object.freeze({
    id: 'span_ropebridge_catenary_deck',
    kind: 'bridge',
    walkable: true,
    bounds: Object.freeze({ min: { x: -2.6, y: 2.1, z: -1.0 }, max: { x: 2.6, y: 2.3, z: 1.0 } }),
    topY: 2.2,
  }),
  Object.freeze({
    id: 'span_ropebridge_east_anchor_deck',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: 2.6, y: 2.3, z: -1.6 }, max: { x: 4.8, y: 2.3, z: 1.6 } }),
    topY: 2.3,
  }),
]);

export function buildVisual(ctx = {}) {
  const DIM_X = 192;
  const DIM_Y = 128;
  const DIM_Z = 88;
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Painters strictly using valid VoxelV3SurfaceCraft.paint() presets
  const redStrataA = paint('ashlar', 0xa85536, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.09 });
  const redStrataB = paint('ashlar', 0xc27247, { plane: 'xy', courseH: 5, blockW: 14, variance: 0.08 });
  const mesaSide = paint('ashlar', 0xb3603e, { plane: 'zy', courseH: 6, blockD: 14, variance: 0.09 });
  const limestoneAshlar = paint('ashlar', 0xd6b88e, { courseH: 5, blockW: 12, variance: 0.07 });
  const deckStone = paint('ashlar', 0xc9a074, { plane: 'xz', blockW: 10, blockD: 10, variance: 0.07 });
  const sandPaint = paint('plaster', 0xddb782, { plane: 'xz', variance: 0.08 });
  const terracotta = paint('tile', 0x9c462b, { courseH: 5, blockW: 8, variance: 0.08 });
  const turquoiseGlaze = paint('glaze', 0x26929b, { variance: 0.08 });
  const cedarPlank = paint('timber', 0x7d4c2a, { plane: 'xz', grainAxis: 'z', plankW: 3, plankLen: 26, variance: 0.09 });
  const cedarDark = paint('timber', 0x52301a, { plankW: 5, plankLen: 24, variance: 0.08 });
  const ropePaint = paint('thatch', 0xc49c64, { variance: 0.09 });
  const brassPaint = paint('metal', 0xd4a442, { variance: 0.09 });
  const ironPaint = paint('metal', 0x3b383c, { variance: 0.09 });
  const saffronBanner = paint('silk', 0xd68e2e, { variance: 0.08 });
  const indigoBanner = paint('silk', 0x2c487c, { variance: 0.08 });
  const desertSage = paint('fur', 0x5d7848, { variance: 0.1 });
  const amberGlow = paint('glaze', 0xffcb5c, { variance: 0.05 });

  // Horizontal sedimentary rock strata shader for redrock canyon piers
  const strataFn = (x, y, z) => {
    const band = Math.floor((y + Math.sin(x * 0.09 + z * 0.06) * 2.1) / 5);
    const mod = ((band % 4) + 4) % 4;
    if (mod === 0) return tintHeight(redStrataA(x, y, z), y, 0, 50, 0.84, 1.04);
    if (mod === 1) return tintHeight(redStrataB(x, y, z), y, 0, 50, 0.88, 1.05);
    if (mod === 2) return tintHeight(terracotta(x, y, z), y, 0, 50, 0.86, 1.04);
    return tintHeight(sandPaint(x, y, z), y, 0, 50, 0.88, 1.03);
  };
  const glowFn = (x, y, z) => (hash2(x, z, 29) > 0.5 ? lerpColorHex(amberGlow(x, y, z), 0xffe8a8, 0.35) : amberGlow(x, y, z));

  // Pin exact outer footprint bounds (x=[0..191], z=[0..87], y=0..1) -> 0.00% drift LOD0/LOD1
  pinFootprintCorners(g, 0, 191, 0, 87, strataFn, 'stone');

  // Wind-rippled dry canyon chasm floor with stratified sandstone shelves & talus boulders
  const duneSand = (x, y, z) => {
    const ripple = Math.sin(x * 0.22 + Math.sin(z * 0.14) * 1.6);
    const col = sandPaint(x, y, z);
    return ripple > 0.35 ? lerpColorHex(col, 0xe8cc9c, 0.28) : ripple < -0.35 ? lerpColorHex(col, 0xb8895a, 0.22) : col;
  };
  fillBox(g, 0, 0, 0, 47, 2, 87, strataFn, 'stone');
  fillBox(g, 144, 0, 0, 191, 2, 87, strataFn, 'stone');
  fillBox(g, 48, 0, 14, 143, 1, 73, duneSand, 'sand');
  // Subtle dry bedrock ridges meandering across the chasm floor
  for (let x = 52; x <= 140; x += 1) {
    const cz = Math.round(44 + Math.sin(x * 0.08) * 14);
    fillBox(g, x, 1, cz - 4, x, 2, cz + 4, strataFn, 'stone');
  }
  // Canyon floor talus rocks & hardy chasm scrub framing shadow pools
  for (const [bx, bz, rx, ry, rz] of [
    [54, 18, 9, 5, 7],
    [136, 16, 10, 6, 8],
    [58, 70, 8, 5, 6],
    [134, 68, 9, 5, 7],
    [96, 22, 8, 4, 6],
    [94, 64, 7, 3.5, 5],
  ]) {
    fillEllipsoid(g, bx, 1, bz, rx, ry, rz, strataFn, 'stone');
  }
  drawDesertScrub(g, 62, 2, 18, 0.9, desertSage, 0xd99b3c);
  drawDesertScrub(g, 128, 2, 70, 0.95, desertSage, null);
  // Sand drifts hugging pier bases
  for (const [sx, sz, rx, ry, rz] of [
    [18, 4, 16, 4, 5],
    [172, 4, 16, 4, 5],
    [18, 83, 16, 4, 5],
    [172, 83, 16, 4, 5],
  ]) {
    fillEllipsoid(g, sx, 2, sz, rx, ry, rz, duneSand, 'sand');
  }

  // 1. Twin Sculpted Redrock Mesa Anchor Piers (West x=[0..43], East x=[148..191])
  for (const side of ['west', 'east']) {
    const isWest = side === 'west';
    const x0 = isWest ? 0 : 148;
    const x1 = isWest ? 43 : 191;
    const innerX = isWest ? 43 : 148;
    const dirIn = isWest ? 1 : -1;

    // Stepped mesa buttress base (y=0..44) with slightly tapered sedimentary ledges
    fillBox(g, x0, 0, 4, x1, 14, 83, strataFn, 'stone');
    fillBox(g, x0, 15, 6, x1, 28, 81, strataFn, 'stone');
    fillBox(g, x0, 29, 8, x1, 41, 79, (x, y, z) => (x === innerX ? mesaSide(x, y, z) : strataFn(x, y, z)), 'stone');
    // Organic undercut vertical rock ribs on chasm faces for dramatic silhouette
    for (const rz of [14, 34, 54, 72]) {
      const rx0 = isWest ? 40 : 144;
      const rx1 = isWest ? 47 : 151;
      fillBox(g, rx0, 0, rz - 4, rx1, 18, rz + 4, strataFn, 'stone');
      fillBox(g, rx0 + (isWest ? -2 : 2), 19, rz - 3, rx1 + (isWest ? -2 : 2), 34, rz + 3, strataFn, 'stone');
    }
    // Dressed sandstone coping & walkable bridgehead deck plaza (y=42..45, topY=2.30m)
    fillBox(g, x0, 42, 8, x1, 44, 79, limestoneAshlar, 'ashlar');
    fillBox(g, x0, 45, 8, x1, 45, 79, deckStone, 'ashlar');
    // Low sandstone edge parapet curbs strictly outside crossing corridor z=[24..63]
    fillBox(g, x0, 46, 8, x1, 56, 13, limestoneAshlar, 'ashlar');
    fillBox(g, x0, 46, 74, x1, 56, 79, limestoneAshlar, 'ashlar');
    fillBox(g, x0, 57, 7, x1, 58, 14, terracotta, 'tile');
    fillBox(g, x0, 57, 73, x1, 58, 80, terracotta, 'tile');

    // Sunspire Anchor Pylon Gateway Towers flanking crossing corridor!
    // Pylons stand at x=[18..39] (west) or [152..173] (east), outer z=[8..22] & [65..79]
    const px0 = isWest ? 18 : 152;
    const px1 = isWest ? 39 : 173;
    const pMid = Math.round((px0 + px1) * 0.5);
    for (const [pz0, pz1] of [[8, 22], [65, 79]]) {
      fillBox(g, px0, 46, pz0, px1, 102, pz1, limestoneAshlar, 'ashlar');
      // Terracotta corner banding & turquoise-glazed ceramic frieze bands
      fillBox(g, px0 - 1, 70, pz0 - 1, px1 + 1, 72, pz1 + 1, terracotta, 'tile');
      fillBox(g, px0 - 1, 92, pz0 - 1, px1 + 1, 96, pz1 + 1, turquoiseGlaze, 'glaze');
      fillBox(g, px0 - 1, 97, pz0 - 1, px1 + 1, 101, pz1 + 1, terracotta, 'tile');
      // Stepped desert merlons crowning each pylon
      fillBox(g, px0, 102, pz0, px1, 105, pz1, limestoneAshlar, 'ashlar');
      for (const mx of [px0, pMid - 1, px1 - 3]) {
        fillBox(g, mx, 106, pz0, mx + 3, 109, pz0 + 3, limestoneAshlar, 'ashlar');
        fillBox(g, mx, 106, pz1 - 3, mx + 3, 109, pz1, limestoneAshlar, 'ashlar');
      }
      // Small glowing brass gateway lantern mounted on top inner pylon cap
      const lz = pz0 === 8 ? pz1 - 2 : pz0 + 2;
      drawPedestalLantern(g, pMid, 106, lz, { postH: 2, coreH: 6, postFn: brassPaint, postMat: 'brass', capFn: brassPaint, frameFn: ironPaint, glowFn });
    }

    // High Ornate Gateway Lintel Arch (strictly ABOVE y=102 to clear DOOR_PROBE y=46..101!)
    // Twin horizontal lintel beams spanning z=[22..65] at y=102..111 + Sunspire corbel shoulders outside z=[24..63]
    fillBox(g, px0, 102, 22, px1, 107, 65, limestoneAshlar, 'ashlar');
    fillBox(g, px0 - 1, 104, 21, px1 + 1, 106, 66, turquoiseGlaze, 'glaze');
    fillBox(g, px0 - 1, 108, 22, px1 + 1, 111, 65, terracotta, 'tile');
    // Subtle carved horseshoe corbel brackets strictly outside z=[24..63] corridor
    fillBox(g, px0, 96, 22, px1, 101, 23, terracotta, 'tile');
    fillBox(g, px0, 96, 64, px1, 101, 65, terracotta, 'tile');
    // Vertical geological erosion flutes breaking up flat outer mesa ends (-X/+X)
    const outerX0 = isWest ? 0 : 189;
    const outerX1 = isWest ? 2 : 191;
    for (const fz of [16, 30, 56, 70]) {
      fillBox(g, outerX0, 0, fz, outerX1, 38, fz + 4, strataFn, 'stone');
    }
    // Subtle decorative brass spire crest & tall saffron/indigo mast pennant reaching y=127 (6.40m!)
    fillBox(g, pMid - 2, 112, 42, pMid + 2, 116, 46, brassPaint, 'brass');
    fillBox(g, pMid - 1, 117, 43, pMid + 1, 127, 45, ironPaint, 'iron');
    fillBox(g, pMid - 2, 124, 42, pMid + 2, 126, 46, brassPaint, 'brass');
    drawMastPennant(
      g,
      isWest ? pMid + 1 : pMid - 1,
      125,
      43,
      20,
      10,
      dirIn,
      isWest ? saffronBanner : indigoBanner,
      isWest ? indigoBanner : saffronBanner,
      'fabric',
      'silk'
    );

    // Tall vertical heraldic wind banners draping outside both pylons (facing +Z and -Z)
    drawWallBannerZ(g, pMid, 88, 79, 1, 4, 24, saffronBanner, indigoBanner, brassPaint, 'fabric', 'silk', 'brass');
    drawWallBannerZ(g, pMid, 88, 8, -1, 4, 24, indigoBanner, saffronBanner, brassPaint, 'fabric', 'silk', 'brass');

    // Heavy Brass Capstan Cable-Anchor Drums bolted onto chasm-facing deck aprons!
    for (const cz of [17, 70]) {
      const capX = isWest ? 41 : 150;
      fillBox(g, capX - 3, 46, cz - 3, capX + 3, 48, cz + 3, ironPaint, 'iron');
      fillCylinder(g, capX, cz, 49, 57, 2.8, brassPaint, 'brass');
      fillCylinder(g, capX, cz, 52, 55, 3.4, ropePaint, 'fabric');
      fillCylinder(g, capX, cz, 58, 60, 3.5, ironPaint, 'iron');
      // Heavy iron tie-bars connecting capstans into pylons
      fillBox(g, Math.min(capX, isWest ? px1 : px0), 48, cz - 1, Math.max(capX, isWest ? px1 : px0), 51, cz + 1, ironPaint, 'iron');
    }

    // Coiled spare hemp rope tucked beside outer approach parapet (outside z=[24..63]!)
    drawRopeCoil(g, isWest ? 10 : 181, 46, 17, 3.5, 3, ropePaint, 'fabric');

    // Hardy desert sage/agave scrub clinging to stepped rock shelves
    drawDesertScrub(g, isWest ? 8 : 183, 3, 6, 1.0, desertSage, 0xd99b3c);
    drawDesertScrub(g, isWest ? 36 : 155, 3, 81, 0.9, desertSage, null);
    drawDesertScrub(g, isWest ? 10 : 180, 46, 70, 0.85, desertSage, 0xd99b3c);
  }

  // 2. Catenary Suspended Cedar-Plank & Braided Hemp-Cable Pedestrian Bridge!
  // Span: x=[41..150], clear walking corridor z=[24..63] (40 vox = 2.00m!).
  // Height sags gracefully by 4 voxels: y=45 at piers down to y=41 at mid-span (x=96).
  const xSpan0 = 40;
  const xSpan1 = 151;
  const bridgeSag = 4.0;
  const bridgeDeckY = (x) => {
    const t = clamp01((x - xSpan0) / (xSpan1 - xSpan0));
    return Math.round(45 - 4 * bridgeSag * t * (1 - t));
  };
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

  // Twin continuous 2x2-thick load-bearing cedar stringer joists beneath planks (z=[21..23] and z=[64..66])
  for (let x = xSpan0; x <= xSpan1; x += 1) {
    const y = bridgeDeckY(x);
    fillBox(g, x, y - 3, 21, x, y, 23, cedarDark, 'timber');
    fillBox(g, x, y - 3, 64, x, y, 66, cedarDark, 'timber');
    // Subtle inner curb ribs supporting plank ends
    fillBox(g, x, y - 2, 24, x, y - 1, 63, cedarDark, 'timber');
  }
  // Spaced heavy weathered cedar cross-planks (3 vox wide + 1 vox dark shadow seam for crisp plank rhythm!)
  for (let x = xSpan0 + 1; x <= xSpan1 - 1; x += 1) {
    const y = bridgeDeckY(x);
    const isSeam = (x - xSpan0) % 4 === 0;
    fillBox(
      g,
      x,
      y,
      23,
      x,
      y,
      64,
      isSeam ? (px, py, pz) => lerpColorHex(cedarDark(px, py, pz), 0x3b2212, 0.45) : cedarPlank,
      'timber'
    );
    // Brass bolt washers anchoring plank edges to stringers every 8 vox
    if ((x - xSpan0) % 8 === 2) {
      fillBox(g, x, y + 1, 21, x + 1, y + 1, 22, brassPaint, 'brass');
      fillBox(g, x, y + 1, 65, x + 1, y + 1, 66, brassPaint, 'brass');
    }
  }

  // Thick 2x2+ Under-Deck Load Belly Cables anchored straight into chasm masonry faces!
  for (const cz of [22, 64]) {
    drawCatenaryCable(g, 38, 39, cz, 152, 39, cz, 6.5, ropePaint, 'fabric', 1);
    // Iron masonry anchor plates pinning cables into cliff face
    fillBox(g, 39, 36, cz - 2, 44, 42, cz + 3, ironPaint, 'iron');
    fillBox(g, 147, 36, cz - 2, 152, 42, cz + 3, ironPaint, 'iron');
  }

  // Twin Hero Upper Handrail Suspension Cables (2x2 thick, draping cleanly from pylons z=19 & z=67!)
  for (const [cz, isNorth] of [[19, true], [67, false]]) {
    drawCatenaryCable(g, 34, 88, cz, 157, 88, cz, 24.0, ropePaint, 'fabric', 1);
    // Secondary lower guard rope running mid-height along outer edges
    drawCatenaryCable(g, 38, 62, cz, 153, 62, cz, 8.0, ropePaint, 'fabric', 1);
    // Heavy brass anchor rings bolted onto pylon masonry
    fillCylinderZ(g, 39, 88, cz - 1, cz + 2, 3.0, brassPaint, 'brass');
    fillCylinderZ(g, 152, 88, cz - 1, cz + 2, 3.0, brassPaint, 'brass');

    // Vertical braided hemp suspender ropes every 12 vox (2x2 thick, tying top cable -> deck stringer!)
    for (let sx = 48; sx <= 144; sx += 12) {
      const t = (sx - 34) / (157 - 34);
      const yTop = Math.round(88 - 4 * 24.0 * t * (1 - t));
      const yDeck = bridgeDeckY(sx);
      fillBox(g, sx, yDeck - 2, cz, sx + 1, yTop + 1, cz + 1, ropePaint, 'fabric');
      // Brass rope-lashing cuff joining suspender to deck beam
      fillBox(g, sx, yDeck, cz, sx + 1, yDeck + 2, cz + 1, brassPaint, 'brass');
      // Tie suspender horizontally into stringer beam so 6-connected!
      fillBox(g, sx, yDeck - 2, isNorth ? cz : 64, sx + 1, yDeck, isNorth ? 23 : cz + 1, cedarDark, 'timber');
    }

    // Mid-span cantilevered timber bracket posts carrying warm brass desert lanterns (OUTSIDE z=[24..63]!)
    const postZ = isNorth ? 17 : 69;
    const deckMid = bridgeDeckY(95);
    fillBox(g, 94, deckMid - 3, postZ, 97, deckMid + 24, postZ + 1, cedarDark, 'timber');
    if (isNorth) {
      fillBox(g, 94, deckMid - 2, postZ, 97, deckMid, 23, cedarDark, 'timber');
    } else {
      fillBox(g, 94, deckMid - 2, 64, 97, deckMid, postZ + 1, cedarDark, 'timber');
    }
    fillBox(g, 94, deckMid + 22, isNorth ? 12 : 69, 97, deckMid + 24, isNorth ? 20 : 75, ironPaint, 'iron');
    const lampZ = isNorth ? 14 : 72;
    fillBox(g, 94, deckMid + 14, lampZ - 2, 97, deckMid + 15, lampZ + 1, brassPaint, 'brass');
    fillBox(g, 94, deckMid + 16, lampZ - 2, 97, deckMid + 19, lampZ + 1, glowFn, 'emissive_rune');
    fillBox(g, 94, deckMid + 20, lampZ - 2, 97, deckMid + 21, lampZ + 1, brassPaint, 'brass');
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
