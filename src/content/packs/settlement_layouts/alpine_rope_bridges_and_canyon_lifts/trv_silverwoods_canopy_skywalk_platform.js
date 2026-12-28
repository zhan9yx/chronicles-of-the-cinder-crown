/**
 * @file src/content/packs/settlement_layouts/alpine_rope_bridges_and_canyon_lifts/trv_silverwoods_canopy_skywalk_platform.js
 * Silverwoods Canopy Skywalk Platform (`whispering_forest`, `concord_emerald_bough`).
 *
 * Sculpted at VS = 0.05m (8.00m W x 7.40m H x 6.40m D -> 160 x 148 x 128 vox):
 * - Living fluted silverwood root-buttressed forest canopy deck & skybridge transfer hub
 * - Twin monumental creamy-silver birch trunks with dark lenticel bark bands, sweeping
 *   fluted root arches cradling the elevated deck, and lush tiered emerald/blossom canopies
 * - Draped 2x2 mossy flowering vines connecting upper boughs solidly down to the deck rail
 *   (`rawPruned === 0` at LOD0 & LOD1!)
 * - Concentric radial silver-oak canopy deck (`topY = 1.85m`) with carved birch balustrade,
 *   central endgrain rosette medallion, woven teal/cream leaf-sail awning ribs, and wayfarer bench
 * - Broad stepped front access stairs (`+Z`, `2.00m` clear!) descending to mossy stepping-stone
 *   forest plaza, plus open East/West skybridge transfer corridor (`2.00m` W x `2.65m` H, `0` blocked!)
 * - Glowing jade firefly beacons (`emissive_rune`, 4x4 cores surviving LOD1) in brass filigree
 *   cages atop stair newels, flanking skybridge arches, and nestled in the primary trunk hollow
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only,
 * zero static fluids, zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawPedestalLantern,
  drawWallBannerZ,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishTraversalHandle,
  hash2,
  hash3,
  lerpColorHex,
  pinFootprintCorners,
  tintHeight,
} from './traversal_helpers.js';

export const entryId = 'trv_silverwoods_canopy_skywalk_platform';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'whispering_forest';
export const SUB_BIOME = 'birch_sunlit_grove';
export const ATLAS_BELT_ID = 'silverwoods';
export const POLITY_ID = 'concord_emerald_bough';
export const RARITY_TIER = 2;
export const DOOR_CLEAR_WIDTH_M = 2.0; // 40 vox unobstructed skybridge transfer corridor
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'soil',
  'timber',
  'endgrain',
  'foliage',
  'brass',
  'iron',
  'fabric',
  'silk',
  'glass',
  'emissive_rune',
]);

// Honest unobstructed skybridge transfer corridor (x=[0..159], z=[48..87] = 40 vox = 2.00m, y=[37..89] = 2.65m H)
export const DOOR_PROBE = Object.freeze({
  floorYVox: 36,
  xMinOff: -80, // 80 - 80 = 0
  xMaxOff: 79, // 80 + 79 = 159
  minClearHeightVox: 53, // y = 37..89 clear end-to-end!
  zMinOff: -16, // 64 - 16 = 48
  zMaxOff: 23, // 64 + 23 = 87
});

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: 'span_skywalk_forest_plaza',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -4.0, y: 0.2, z: -3.2 }, max: { x: 4.0, y: 0.2, z: 3.2 } }),
    topY: 0.2,
  }),
  Object.freeze({
    id: 'span_skywalk_elevated_deck',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -2.8, y: 1.85, z: -2.0 }, max: { x: 2.8, y: 1.85, z: 1.8 } }),
    topY: 1.85,
  }),
  Object.freeze({
    id: 'span_skywalk_transfer_bridge',
    kind: 'bridge',
    walkable: true,
    bounds: Object.freeze({ min: { x: -4.0, y: 1.85, z: -0.8 }, max: { x: 4.0, y: 1.85, z: 1.2 } }),
    topY: 1.85,
  }),
]);

function drawSilverwoodTrunk(g, cx, cz, yStart, yTop, baseR, topR, barkFn, lenticelFn) {
  for (let y = yStart; y <= yTop; y += 1) {
    const t = (y - yStart) / Math.max(1, yTop - yStart);
    const r = baseR + (topR - baseR) * t + (t < 0.16 ? Math.pow(1 - t / 0.16, 2) * 3.8 : 0);
    const swayX = Math.sin(t * Math.PI * 1.15) * (cx < 80 ? -2.2 : 2.2);
    const swayZ = Math.cos(t * Math.PI * 0.85) * 1.6;
    const tx = cx + swayX;
    const tz = cz + swayZ;
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d2 = dx * dx + dz * dz;
        if (d2 > r * r + 0.35) continue;
        const px = Math.round(tx + dx);
        const pz = Math.round(tz + dz);
        if (!g.inBounds(px, y, pz)) continue;
        const isMark = Math.hypot(dx, dz) >= r - 1.3 && ((y + Math.floor(hash2(px, Math.floor(y / 2)) * 3)) % 7 === 0) && hash2(px + y, pz, 41) > 0.38;
        g.set(px, y, pz, isMark ? lenticelFn(px, y, pz) : barkFn(px, y, pz), 'timber');
      }
    }
  }
}

export function buildVisual(ctx = {}) {
  const DIM_X = 160;
  const DIM_Y = 148;
  const DIM_Z = 128;
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Painters strictly using valid VoxelV3SurfaceCraft.paint() presets
  const mossStone = paint('ashlar', 0x6f7b6c, { courseH: 5, blockW: 12, variance: 0.08 });
  const limestoneFlag = paint('ashlar', 0x8f9488, { plane: 'xz', blockW: 10, blockD: 10, variance: 0.08 });
  const forestSoil = paint('plaster', 0x4e4334, { plane: 'xz', variance: 0.1 });
  const birchBark = paint('timber', 0xcac3b6, { plane: 'xy', plankW: 6, plankLen: 20, variance: 0.07 });
  const birchLenticel = paint('timber', 0x4d4740, { variance: 0.06 });
  const deckOak = paint('timber', 0x9c7f5a, { plane: 'xz', grainAxis: 'x', plankW: 4, plankLen: 26, variance: 0.08 });
  const carvedBirch = paint('timber', 0xb6a382, { plankW: 4, plankLen: 22, variance: 0.07 });
  const endgrainPaint = paint('endgrain', 0x8d6c48, { variance: 0.08 });
  const mossPaint = paint('plaster', 0x44723c, { plane: 'xz', variance: 0.09 });
  const mossDeep = paint('plaster', 0x355b30, { plane: 'xz', variance: 0.09 });
  const canopyDeep = paint('fur', 0x2c5f40, { variance: 0.1 });
  const canopyLit = paint('feather', 0x5c9652, { variance: 0.1 });
  const blossomIvory = paint('feather', 0xd8dfd0, { variance: 0.07 });
  const blossomMint = paint('feather', 0x9ec9ad, { variance: 0.07 });
  const brassPaint = paint('metal', 0xc9a350, { variance: 0.09 });
  const ironPaint = paint('metal', 0x3b4440, { variance: 0.08 });
  const awningTeal = paint('silk', 0x2c6e6a, { variance: 0.08 });
  const awningCream = paint('silk', 0xcfd6be, { variance: 0.07 });
  const glassPaint = paint('glaze', 0xb4ded8, { variance: 0.07 });
  const jadeGlow = paint('glaze', 0x62f2b4, { variance: 0.05 });

  const barkFn = (x, y, z) => tintHeight(birchBark(x, y, z), y, 0, 130, 0.88, 1.04);
  const stoneFn = (x, y, z) => tintHeight(mossStone(x, y, z), y, 0, 40, 0.84, 1.04);
  const turfFn = (x, y, z) => {
    const patch = Math.sin(x * 0.11 + Math.cos(z * 0.09) * 1.8) + Math.cos(z * 0.13 - x * 0.05);
    return patch > 0.35 ? mossPaint(x, y, z) : mossDeep(x, y, z);
  };
  const leafFn = (x, y, z) => {
    const h = hash3(x, y, z, 83);
    if (y > 128 && h > 0.72) return blossomIvory(x, y, z);
    if (y > 118 && h > 0.62) return blossomMint(x, y, z);
    return y > 116 || h > 0.52 ? canopyLit(x, y, z) : canopyDeep(x, y, z);
  };
  const glowFn = (x, y, z) => (hash2(x, z, 53) > 0.45 ? lerpColorHex(jadeGlow(x, y, z), 0xb8ffe2, 0.35) : jadeGlow(x, y, z));

  // 1. Forest floor mossy root mound apron (y=0..3, topY=0.20m) pinned at [0..159] x [0..127]
  // 2-vox thick mossy turf (y=2..3) over soil (y=0..1) preserves vivid emerald forest floor at LOD1!
  pinFootprintCorners(g, 0, 159, 0, 127, stoneFn, 'stone');
  fillBox(g, 2, 0, 2, 157, 1, 125, forestSoil, 'soil');
  fillBox(g, 4, 2, 4, 155, 3, 123, turfFn, 'foliage');
  // Subtle clover/blossom turf tufts along plaza edges
  for (const [fx, fz, r] of [[20, 114, 5], [138, 112, 5.5], [16, 62, 4.5], [142, 60, 4.5]]) {
    fillEllipsoid(g, fx, 3.6, fz, r, 1.4, r, blossomMint, 'foliage');
  }
  // Recessed stone edging curbing framing forest plaza
  fillBox(g, 0, 0, 0, 159, 3, 3, stoneFn, 'stone');
  fillBox(g, 0, 0, 124, 159, 3, 127, stoneFn, 'stone');
  fillBox(g, 0, 0, 4, 3, 3, 123, stoneFn, 'stone');
  fillBox(g, 156, 0, 4, 159, 3, 123, stoneFn, 'stone');
  // Winding mossy stepping stones leading cleanly to the front access stair (x=[58..101], z=[96..125])
  for (const [sx, sz, rx, rz] of [
    [80, 118, 18, 7],
    [78, 107, 20, 6],
    [40, 110, 10, 6],
    [122, 108, 10, 6],
    [80, 56, 22, 14],
    [80, 24, 18, 10],
  ]) {
    fillEllipsoid(g, sx, 3.2, sz, rx, 1.1, rz, limestoneFlag, 'ashlar');
  }
  // Undercroft mossy elven waystone shrine beneath central deck (y=4..19, open airy root grotto!)
  fillBox(g, 74, 4, 44, 85, 8, 55, stoneFn, 'ashlar');
  fillBox(g, 76, 9, 46, 83, 18, 53, stoneFn, 'ashlar');
  fillBox(g, 78, 12, 47, 81, 15, 52, glowFn, 'emissive_rune');
  fillBox(g, 75, 19, 45, 84, 21, 54, mossPaint, 'foliage');

  // 2. Twin Monumental Living Silverwood Trunks (positioned strictly NORTH of corridor z=[48..87]!)
  // Primary NW trunk cx=38, cz=32 rising y=0..136; Secondary NE trunk cx=122, cz=32 rising y=0..130
  drawSilverwoodTrunk(g, 38, 30, 0, 134, 10.5, 5.2, barkFn, birchLenticel);
  drawSilverwoodTrunk(g, 122, 30, 0, 128, 9.5, 4.8, barkFn, birchLenticel);
  // Hollow glowing spirit-lantern niche nested solidly inside primary trunk base (y=14..22, facing +Z!)
  fillBox(g, 34, 13, 36, 42, 24, 42, carvedBirch, 'timber');
  fillBox(g, 36, 15, 38, 39, 20, 41, glowFn, 'emissive_rune');
  fillBox(g, 35, 15, 42, 40, 20, 43, glassPaint, 'glass');
  fillBox(g, 34, 21, 36, 42, 23, 43, brassPaint, 'brass');

  // Sweeping Fluted Buttress Roots anchoring both trunks cleanly to floor AND cradling deck underside!
  for (const [tcx, tcz] of [[38, 30], [122, 30]]) {
    for (const [ex, ey, ez] of [
      [tcx - 24, 2, tcz - 16],
      [tcx + 24, 2, tcz - 14],
      [tcx - 26, 2, tcz + 22],
      [tcx + 26, 2, tcz + 20],
      [tcx, 30, tcz + 18],
      [tcx < 80 ? tcx + 28 : tcx - 28, 30, tcz + 18],
    ]) {
      drawBeam6(g, tcx, ey > 10 ? 12 : 24, tcz, ex, ey, ez, barkFn, 'timber', 3, 2, 3);
    }
    // Low mossy fern/shrub banks nestled between root buttresses
    for (const [fx, fz, r] of [[tcx - 16, tcz - 12, 6], [tcx + 16, tcz + 12, 5.5]]) {
      fillEllipsoid(g, fx, 4.5, fz, r, 3.2, r, mossPaint, 'foliage');
    }
  }

  // Mossy Ashlar Stone Plinth Pads & Fluted Timber Support Piers cradling elevated deck (y=0..35)
  for (const [px, pz] of [[24, 92], [132, 92], [24, 46], [132, 46], [54, 92], [102, 92]]) {
    fillBox(g, px, 0, pz, px + 5, 9, pz + 5, stoneFn, 'ashlar');
    fillBox(g, px + 1, 10, pz + 1, px + 4, 34, pz + 4, carvedBirch, 'timber');
    // Brass base collar ring
    fillBox(g, px, 10, pz, px + 5, 11, pz + 5, brassPaint, 'brass');
  }
  // Curved living timber root-arches bridging outer piers cleanly underneath deck
  drawBeam6(g, 26, 22, 94, 54, 32, 94, carvedBirch, 'timber', 2, 2, 2);
  drawBeam6(g, 134, 22, 94, 102, 32, 94, carvedBirch, 'timber', 2, 2, 2);
  drawBeam6(g, 56, 24, 94, 80, 32, 70, carvedBirch, 'timber', 2, 2, 2);
  drawBeam6(g, 104, 24, 94, 80, 32, 70, carvedBirch, 'timber', 2, 2, 2);

  // 3. Elevated Canopy Skywalk Deck (`y=32..36`, `topY = 1.85m`) & Open Transfer Bridges!
  // Main octagonal central hub deck (x=[22..137], z=[24..99])
  for (let z = 24; z <= 99; z += 1) {
    for (let x = 22; x <= 137; x += 1) {
      const dx = Math.abs(x - 79.5);
      const dz = Math.abs(z - 61.5);
      if (dx + dz * 1.15 > 82) continue;
      fillBox(g, x, 33, z, x, 35, z, carvedBirch, 'timber');
      const r = Math.hypot(x - 79.5, z - 61.5);
      if (r < 12) {
        g.set(x, 36, z, r < 4 ? brassPaint(x, 36, z) : endgrainPaint(x, 36, z), r < 4 ? 'brass' : 'endgrain');
      } else {
        g.set(x, 36, z, deckOak(x, 36, z), 'timber');
      }
    }
  }
  // Full-width East & West Cantilevered Skybridge Transfer Stubs (x=[0..159], z=[44..91])
  // Guarantees clear walking corridor z=[48..87] (40 vox = 2.00m!) all the way from x=0 to x=159!
  fillBox(g, 0, 32, 44, 159, 35, 91, carvedBirch, 'timber');
  fillBox(g, 0, 36, 44, 159, 36, 91, deckOak, 'timber');
  // Stamp central endgrain & brass compass rosette AFTER stub fill so it shines cleanly on the hub!
  for (let z = 46; z <= 81; z += 1) {
    for (let x = 62; x <= 97; x += 1) {
      const r = Math.hypot(x - 79.5, z - 63.5);
      if (r <= 14.5) {
        const isRing = r >= 12.8 || r < 4.0;
        g.set(x, 36, z, isRing ? brassPaint(x, 36, z) : endgrainPaint(x, 36, z), isRing ? 'brass' : 'endgrain');
      }
    }
  }
  // Under-deck cantilevered knee-braces linking bridge stubs cleanly down to stone corner pads!
  drawBeam6(g, 24, 18, 46, 2, 33, 46, carvedBirch, 'timber', 2, 2, 2);
  drawBeam6(g, 24, 18, 88, 2, 33, 88, carvedBirch, 'timber', 2, 2, 2);
  drawBeam6(g, 134, 18, 46, 156, 33, 46, carvedBirch, 'timber', 2, 2, 2);
  drawBeam6(g, 134, 18, 88, 156, 33, 88, carvedBirch, 'timber', 2, 2, 2);

  // Carved Birch Skybridge Side Balustrades (strictly outside z=[48..87] corridor!)
  for (const [rz, isNorth] of [[44, true], [89, false]]) {
    for (let x = 0; x <= 159; x += 1) {
      // Leave front staircase mouth open at x=[60..99] on south edge!
      if (!isNorth && x >= 60 && x <= 99) continue;
      // Leave central hub open where deck expands beyond stub
      if (isNorth && x >= 28 && x <= 131) continue;
      fillBox(g, x, 37, rz, x, 39, rz + 1, carvedBirch, 'timber');
      fillBox(g, x, 50, rz, x, 52, rz + 1, carvedBirch, 'timber');
      if (x % 6 === 0) {
        fillBox(g, x, 39, rz, x + 1, 50, rz + 1, birchBark, 'timber');
      }
      if (x % 18 === 0) {
        fillBox(g, x, 37, rz, x + 2, 55, rz + 2, carvedBirch, 'timber');
        fillBox(g, x, 56, rz, x + 2, 57, rz + 2, brassPaint, 'brass');
      }
    }
  }
  // Curved rear deck balustrade along z=[24..28] + cozy wood-elf wayfarer bench (outside corridor z=[48..87]!)
  fillBox(g, 48, 37, 25, 111, 39, 27, carvedBirch, 'timber');
  fillBox(g, 48, 50, 25, 111, 52, 27, carvedBirch, 'timber');
  for (let bx = 52; bx <= 108; bx += 7) {
    fillBox(g, bx, 39, 25, bx + 1, 50, 27, birchBark, 'timber');
  }
  // Wayfarer carved bench tucked along rear north wall (x=[66..93], z=[28..35])
  fillBox(g, 66, 37, 29, 93, 42, 34, carvedBirch, 'timber');
  fillBox(g, 66, 43, 29, 93, 43, 34, awningTeal, 'fabric');
  fillBox(g, 66, 43, 29, 93, 52, 30, carvedBirch, 'timber');

  // Curved Elven Portal Arches framing East (+X) and West (-X) Skybridge Ends!
  // Arch crowns sit cleanly at y=92..106 (clearing DOOR_PROBE y=37..89!)
  for (const ax of [10, 145]) {
    fillBox(g, ax, 36, 43, ax + 4, 92, 47, carvedBirch, 'timber');
    fillBox(g, ax, 36, 88, ax + 4, 92, 92, carvedBirch, 'timber');
    fillBox(g, ax - 1, 90, 42, ax + 5, 96, 93, carvedBirch, 'timber');
    // Subtle arched inner brass leaf inlay above y=90
    fillBox(g, ax + 1, 97, 46, ax + 3, 101, 89, brassPaint, 'brass');
    fillBox(g, ax, 97, 44, ax + 4, 104, 91, mossPaint, 'foliage');
    // Twin glowing jade firefly portal lanterns positioned strictly OUTSIDE z=[48..87] corridor!
    drawPedestalLantern(g, ax + 2, 54, 42, { postH: 10, coreH: 6, postFn: brassPaint, postMat: 'brass', capFn: brassPaint, frameFn: ironPaint, glowFn });
    drawPedestalLantern(g, ax + 2, 54, 92, { postH: 10, coreH: 6, postFn: brassPaint, postMat: 'brass', capFn: brassPaint, frameFn: ironPaint, glowFn });
    // Small silk skybridge pennant banners flanking outer arch sides
    drawWallBannerZ(g, ax + 2, 86, 92, 1, 3, 18, awningTeal, awningCream, brassPaint, 'fabric', 'silk', 'brass');
    drawWallBannerZ(g, ax + 2, 86, 43, -1, 3, 18, awningTeal, awningCream, brassPaint, 'fabric', 'silk', 'brass');
  }

  // 4. Broad Sweeping Front Timber Access Stairs (+Z, x=[60..99] = 40 vox = 2.00m clear!)
  // Steps cleanly from forest floor plaza (y=3, z=120) up to deck (y=36, z=88)!
  const numSteps = 10;
  for (let i = 0; i < numSteps; i += 1) {
    const z0 = 90 + i * 3;
    const z1 = z0 + 2;
    const yTop = 33 - i * 3;
    fillBox(g, 60, 0, z0, 99, Math.max(0, yTop - 1), z1, stoneFn, 'ashlar');
    fillBox(g, 60, yTop, z0, 99, yTop, z1, deckOak, 'timber');
    // Stepped carved birch stair cheek rails on x=[56..59] and x=[100..103]
    fillBox(g, 56, 0, z0, 59, yTop + 10, z1, carvedBirch, 'timber');
    fillBox(g, 100, 0, z0, 103, yTop + 10, z1, carvedBirch, 'timber');
    fillBox(g, 56, yTop + 11, z0, 59, yTop + 12, z1, brassPaint, 'brass');
    fillBox(g, 100, yTop + 11, z0, 103, yTop + 12, z1, brassPaint, 'brass');
  }
  // Ornate stair foot newel posts with glowing jade firefly beacons!
  drawPedestalLantern(g, 58, 13, 118, { postH: 12, coreH: 6, postFn: carvedBirch, postMat: 'timber', capFn: brassPaint, frameFn: ironPaint, glowFn });
  drawPedestalLantern(g, 102, 13, 118, { postH: 12, coreH: 6, postFn: carvedBirch, postMat: 'timber', capFn: brassPaint, frameFn: ironPaint, glowFn });

  // 5. Woven Leaf-Sail Canopy Pavilion arching gracefully overhead (y=90..112, clears y=89!)
  // Ribbed curved birch rafters uniting twin trunks to forward canopy brow posts at x=46,112 z=92
  for (const px of [44, 112]) {
    fillBox(g, px, 36, 90, px + 3, 94, 93, carvedBirch, 'timber');
    fillBox(g, px, 94, 90, px + 3, 96, 93, brassPaint, 'brass');
    drawBeam6(g, px + 1, 91, 91, px < 80 ? 38 : 122, 96, 30, carvedBirch, 'timber', 2, 2, 2);
  }
  // Cross canopy ridge beams & scalloped teal/cream silk leaf-sail roof!
  for (let z = 30; z <= 92; z += 1) {
    const vz = (z - 30) / 62;
    for (let x = 36; x <= 124; x += 1) {
      const vx = (x - 80) / 44;
      const archY = Math.round(108 - vx * vx * 14 - Math.pow(vz - 0.5, 2) * 14);
      const isStripe = Math.floor(Math.abs(x - 80) / 7) % 2 === 1;
      const isEdge = z < 34 || z > 88 || x < 40 || x > 120;
      const col = isEdge ? awningCream : isStripe ? awningCream : awningTeal;
      const mat = isEdge || isStripe ? 'silk' : 'fabric';
      fillBox(g, x, archY, z, x, archY + 1, z, col, mat);
    }
  }
  // Solid translucent glass oculus skylight medallion centered in leaf-sail crown
  fillCylinder(g, 80, 62, 107, 109, 7.5, brassPaint, 'brass', 5.0);
  fillCylinder(g, 80, 62, 107, 108, 5.2, glassPaint, 'glass');

  // 6. Monumental Branching Silverwood Leaf Canopies (y=102..147, reaching 7.40m!) & Grounded Flowering Vines
  const branches = [
    // Primary NW silverwood crown
    [38, 108, 30, 14, 128, 18],
    [38, 112, 30, 64, 132, 16],
    [38, 106, 30, 16, 124, 52],
    [38, 118, 30, 40, 138, 32],
    // Secondary NE silverwood crown
    [122, 104, 30, 144, 124, 18],
    [122, 108, 30, 96, 128, 18],
    [122, 102, 30, 142, 120, 52],
    [122, 114, 30, 120, 132, 30],
  ];
  for (const [x0, y0, z0, x1, y1, z1] of branches) {
    drawBeam6(g, x0, y0, z0, x1, y1, z1, barkFn, 'timber', 3, 2, 3);
  }
  // Lush layered sunlit silverwood foliage pads crowning branches organically (exact top y=147!)
  const pads = [
    [38, 138, 30, 24, 9.5, 20],
    [18, 126, 22, 17, 8.5, 17],
    [62, 131, 22, 19, 8.0, 16],
    [18, 122, 50, 15, 7.5, 15],
    [40, 120, 44, 15, 6.8, 14],
    [122, 133, 30, 23, 9.2, 19],
    [142, 123, 22, 17, 8.2, 16],
    [98, 127, 22, 18, 7.8, 16],
    [140, 119, 50, 15, 7.2, 15],
    [118, 119, 44, 14, 6.5, 14],
  ];
  for (const [cx, cy, cz, rx, ry, rz] of pads) {
    fillEllipsoid(g, cx, cy, cz, rx, ry, rz, leafFn, 'foliage');
  }
  // Cap exact top height at y=147 with blossom tuft connected directly to primary crown
  fillBox(g, 36, 145, 28, 41, 147, 33, blossomIvory, 'foliage');

  // Grounded 2x2 Mossy Flowering Vines draped cleanly between outer canopy boughs & deck rail (ZERO floating voxels!)
  for (const [vx, vz, yTop, yBot] of [
    [14, 44, 122, 52],
    [144, 44, 118, 52],
    [52, 24, 126, 51],
    [106, 24, 124, 51],
  ]) {
    fillBox(g, vx, yBot, vz, vx + 1, yTop, vz + 1, mossPaint, 'foliage');
    // Blossom nodes woven along vines
    for (let by = yBot + 10; by < yTop - 6; by += 14) {
      fillBox(g, vx - 1, by, vz - 1, vx + 2, by + 2, vz + 2, by % 28 < 14 ? blossomIvory : blossomMint, 'foliage');
    }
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
