/**
 * @file src/content/packs/buildings_civic/regional_bazaar_pavilions_and_plazas/bzr_silverwoods_lantern_nightmarket_arbor.js
 * Silverwoods Lantern Nightmarket Arbor (`whispering_forest`, `concord_emerald_bough`).
 *
 * Sculpted at VS = 0.05m (7.60m W x 6.00m H x 6.00m D -> 152 x 120 x 120 occupied vox):
 * - Enchanted arched pale-birch and ivy-wrapped woodland night-market pergola
 * - Broad unobstructed mossy cobble promenade (`x = 56..99`, 44 vox = 2.20m clear!)
 * - Organic helical climbing ivy vines & drooping sunlit woodland blossom canopy
 * - Twin recessed bays: West Silk & Dyed-Cloth counter and East Elixir & Herbalist counter
 * - Twin symmetrical rows of 6-connected glowing emerald-gold paper lanterns (`emissive_rune`)
 *   plus high central vault lanterns and a curved moss-green cedar ridge canopy
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawFabricRoll,
  drawPaperLantern,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishBazaarHandle,
  hash2,
  hash3,
  makeToneNoise,
  pinFootprintBounds,
} from './bazaar_helpers.js';

export const entryId = 'bzr_silverwoods_lantern_nightmarket_arbor';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'whispering_forest';
export const CANONICAL_SUB_BIOME_ID = 'ancient_dense_pinewood';
export const ATLAS_BELT_ID = 'silverwoods';
export const POLITY_ID = 'concord_emerald_bough';
export const DOOR_CLEAR_WIDTH_M = 2.2; // 44 vox unobstructed mossy cobble walk (x = 56..99)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'soil',
  'timber',
  'endgrain',
  'foliage',
  'tile',
  'silk',
  'glaze',
  'brass',
  'iron',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function drawElixirBottle(g, cx, baseY, cz, h, glazeHex, isLuminous, glowFn, brassFn) {
  const bottleFn = (x, y, z) => shadeColorHex(glazeHex, 0.9 + hash3(x, y, z, 1901) * 0.18);
  fillBox(g, cx - 1, baseY, cz - 1, cx + 1, baseY + h - 3, cz + 1, isLuminous ? glowFn : bottleFn, isLuminous ? 'emissive_rune' : 'glaze');
  fillBox(g, cx, baseY + h - 2, cz, cx, baseY + h - 1, cz, brassFn, 'brass');
}

function drawHelicalVineWrap(g, cx, cz, y0, y1, radius, phase, leafFn, blossomHex) {
  for (let y = y0; y <= y1; y += 1) {
    const ang = y * 0.24 + phase;
    const vx = Math.round(cx + Math.cos(ang) * radius);
    const vz = Math.round(cz + Math.sin(ang) * radius);
    fillBox(g, vx, y, vz, vx + 1, y + 1, vz + 1, leafFn, 'foliage');
    if ((y + Math.round(phase * 3)) % 9 === 0) {
      g.set(vx, y + 1, vz, blossomHex, 'foliage');
      g.set(vx + 1, y, vz + 1, blossomHex, 'foliage');
    }
  }
}

function buildGrid() {
  // Exact even-odd aligned grid: occupied x: 2..153 (7.60m), y: 0..119 (6.00m), z: 2..121 (6.00m)
  const g = new VoxelCraftGrid(156, 124, 124, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 2;
  const xMax = 153;
  const zMin = 2;
  const zMax = 121;
  const cx = 77.5;
  const cz = 61.5;

  // Pale silver-birch bark with authentic lenticels, mossy woodland stones, emerald-gold paper lanterns
  const soilFn = makeToneNoise(0x3f3122, 0x54412e, 1907, 1);
  const mossStoneXZ = (x, y, z) => {
    const row = Math.floor(z / 5);
    const sx = x + (row & 1) * 3;
    const isJoint = (z % 5 === 0) || (sx % 6 === 0);
    if (isJoint) {
      return hash2(x, z, 1913) > 0.35 ? 0x3b6633 : 0x5a574f;
    }
    return lerpColorHex(0x8a8f87, 0xa8ada2, hash2(Math.floor(sx / 6), row, 1931));
  };
  const carvedStoneXY = paint('ashlar', 0x7b8278, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.08 });
  const birchBarkFn = (x, y, z) => {
    // Authentic pale ivory silver-birch bark with crisp horizontal dark lenticel bands
    const lenticel = ((y % 7 === 0) && (hash2(x >> 1, y + z, 1933) > 0.42));
    if (lenticel) return 0x4f4a43;
    return lerpColorHex(0xdcd6c8, 0xede8db, hash3(x >> 2, y >> 1, z >> 2, 1949));
  };
  const walnutFn = paint('timber', 0x4e3523, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.07 });
  const endgrainFn = paint('endgrain', 0xb6a384, { variance: 0.07 });
  const ivyLeafFn = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 1951);
    return h > 0.68 ? 0x6ba64f : h > 0.34 ? 0x3f7836 : 0x285124;
  };
  const shingleMossFn = (x, y, z) => {
    const course = Math.floor(y / 3);
    const col = Math.floor((z + (course & 1) * 3) / 6);
    const isEdge = (y % 3 === 0) || ((z + (course & 1) * 3) % 6 === 0);
    if (isEdge) return 0x213d2c;
    const h = hash3(x >> 2, course, col, 1973);
    return h > 0.64 ? 0x3c7349 : h > 0.25 ? 0x2f5e3e : 0x284d35;
  };
  const ridgeTileFn = paint('tile', 0x264834, { plane: 'xz', blockW: 6, blockD: 4, variance: 0.07 });
  const silkEmeraldGoldX = (x, y, z) => ((Math.floor(x / 4) % 2) === 0 ? 0x1e6e54 : 0xdcb043);
  const silkEmeraldGoldZ = (x, y, z) => ((Math.floor(z / 4) % 2) === 0 ? 0x1e6e54 : 0xdcb043);
  const brassFn = (x, y, z) => lerpColorHex(0xc89630, 0xf2d16b, Math.sin(x * 0.3 + y * 0.3 + z * 0.3) * 0.5 + 0.5);
  const ironFn = paint('metal', 0x2c3430, { variance: 0.05 });
  // Signature emerald-gold paper lantern glow!
  const emeraldGoldGlow = (x, y, z) => {
    const v = Math.sin(y * 0.45 + x * 0.15) * 0.5 + 0.5;
    if (v > 0.62) return 0xffdf7a; // luminous honey gold belly
    if (v > 0.3) return 0x9ef0a2; // soft jade-emerald shimmer
    return 0x45c88a; // rich emerald rim glow
  };
  const tasselGold = () => 0xd9a838;

  // ---------------------------------------------------------------------------
  // 1. Woodland Loam Base & Mossy Cobblestone Night-Market Walk (y = 0..5)
  // ---------------------------------------------------------------------------
  fillBox(g, xMin, 0, zMin, xMax, 2, zMax, soilFn, 'soil');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, carvedStoneXY, 'stone');
  // Moss-rimmed stone terrace foundation & organic mossy cobble walk (`y = 4..5`, 2-vox thick for LOD1!)
  fillBox(g, 10, 3, 12, 145, 3, 111, carvedStoneXY, 'stone');
  fillBox(g, 12, 4, 14, 143, 5, 109, mossStoneXZ, 'ashlar');
  // Wide central mossy cobble promenade extending straight through front & rear (`x = 54..101`)
  fillBox(g, 52, 0, 2, 103, 3, 121, carvedStoneXY, 'stone');
  fillBox(g, 54, 4, 4, 101, 5, 119, mossStoneXZ, 'ashlar');
  fillBox(g, 54, 2, 2, 101, 3, 5, carvedStoneXY, 'ashlar');
  fillBox(g, 54, 2, 118, 101, 3, 121, carvedStoneXY, 'ashlar');

  // Corner mossy boulders & fern tufts anchoring arbor seamlessly into forest floor
  for (const [bx, bz] of [[9, 10], [146, 10], [9, 112], [146, 112]]) {
    fillEllipsoid(g, bx, 3, bz, 5.5, 3.6, 5.0, carvedStoneXY, 'stone');
    fillEllipsoid(g, bx, 6, bz, 4.2, 2.2, 3.8, ivyLeafFn, 'foliage');
  }

  // ---------------------------------------------------------------------------
  // 2. Arched Pale-Birch Pergola Ribs & Helical Climbing Ivy (y = 6..104)
  // ---------------------------------------------------------------------------
  const archZs = [18, 46, 74, 102];
  for (let ai = 0; ai < archZs.length; ai += 1) {
    const az = archZs[ai];
    // Carved mossy stone plinth pedestals for outer & inner birch arcade legs
    for (const [px0, px1] of [[14, 21], [48, 53], [102, 107], [134, 141]]) {
      fillBox(g, px0 - 1, 5, az - 1, px1 + 1, 13, az + 5, carvedStoneXY, 'ashlar');
      fillBox(g, px0, 14, az, px1, 56, az + 4, birchBarkFn, 'timber');
      // Brass collar rings anchoring birch trunk segments
      fillBox(g, px0 - 1, 13, az - 1, px1 + 1, 15, az + 5, brassFn, 'brass');
      // Organic helical climbing ivy wrapping outer columns (never checkerboards!)
      if (px0 <= 21 || px0 >= 134) {
        drawHelicalVineWrap(g, (px0 + px1) * 0.5, az + 2, 14, 54, 4.0, ai * 1.4, ivyLeafFn, 0xf2e49c);
      }
    }
    // Sweeping parabolic pale-birch vaulted rib arch spanning cleanly above promenade (`y >= 54`)
    for (let x = 16; x <= 139; x += 1) {
      const t = Math.abs(x - cx) / 61.5;
      const archY = Math.round(58 + 38 * Math.pow(Math.max(0, 1 - t * t), 0.72));
      fillBox(g, x, archY, az, x, archY + 3, az + 4, birchBarkFn, 'timber');
    }
    // Inner pointed birch gothic brace tying arcade posts smoothly into main rib
    drawBeam6(g, 52, 50, az + 1, 67, 66, az + 1, birchBarkFn, 'timber', 1, 1, 2);
    drawBeam6(g, 103, 50, az + 1, 88, 66, az + 1, birchBarkFn, 'timber', 1, 1, 2);
    // Horizontal side crossbar at `y = 56..58` anchoring twin paper lantern rows!
    fillBox(g, 16, 56, az, 53, 58, az + 4, birchBarkFn, 'timber');
    fillBox(g, 102, 56, az, 139, 58, az + 4, birchBarkFn, 'timber');
    // Outer exposed birch purlin end-caps
    fillBox(g, 12, 56, az + 1, 15, 58, az + 3, endgrainFn, 'endgrain');
    fillBox(g, 140, 56, az + 1, 143, 58, az + 3, endgrainFn, 'endgrain');
  }

  // Longitudinal pale-birch purlins extending past entrance arches to carry visible lantern rows
  fillBox(g, 50, 56, 10, 53, 59, 112, birchBarkFn, 'timber');
  fillBox(g, 102, 56, 10, 105, 59, 112, birchBarkFn, 'timber');
  fillBox(g, 14, 56, 16, 20, 59, 108, birchBarkFn, 'timber');
  fillBox(g, 135, 56, 16, 141, 59, 108, birchBarkFn, 'timber');
  // Central ridge spine carrying higher festive emerald-gold lanterns (`x = 76..79`)
  fillBox(g, 76, 69, 18, 79, 73, 106, birchBarkFn, 'timber');
  for (const az of archZs) {
    // 6-connected birch vertical hanger linking ridge spine up to vault crown
    fillBox(g, 76, 73, az, 79, 98, az + 4, birchBarkFn, 'timber');
    // Cross-tie beam directly under ridge spine (`y = 68..70`, clear above `y = 50`)
    fillBox(g, 52, 68, az, 103, 71, az + 3, birchBarkFn, 'timber');
  }

  // ---------------------------------------------------------------------------
  // 3. Curved Moss-Shingle Arbor Roof, Draped Ivy Canopy & Star-Lantern Spire
  // ---------------------------------------------------------------------------
  // Graceful curved emerald-moss cedar-shingle canopy shell (`z = 10..113`, sweeping upturned eaves!)
  for (let x = 6; x <= 149; x += 1) {
    const t = Math.abs(x - cx) / 71.5;
    // Slight graceful elven sweep near outer eave tips
    const sweep = Math.max(0, t - 0.72) * 14;
    const ry = Math.round(62 + 37 * Math.pow(Math.max(0, 1 - t * t), 0.78) + sweep);
    fillBox(g, x, ry, 12, x, ry + 3, 111, shingleMossFn, 'tile');
    // Organic draping ivy clusters & blossoms framing entire front/rear pergola eaves
    if (x % 8 === 0 || (x % 11 === 0 && t > 0.35)) {
      fillEllipsoid(g, x, ry - 1, 12, 4.0, 2.8, 2.8, ivyLeafFn, 'foliage');
      fillEllipsoid(g, x, ry - 1, 111, 4.0, 2.8, 2.8, ivyLeafFn, 'foliage');
      if (hash2(x, 12, 1993) > 0.55) {
        fillBox(g, x - 1, ry - 2, 10, x, ry - 1, 11, 0xf2e49c, 'foliage');
        fillBox(g, x - 1, ry - 2, 112, x, ry - 1, 113, 0xf2e49c, 'foliage');
      }
    }
  }
  // Lush draped ivy garland patches trailing softly across outer roof margins
  for (let z = 18; z <= 104; z += 11) {
    for (const ex of [10, 145]) {
      const et = Math.abs(ex - cx) / 71.5;
      const eaveH = Math.round(62 + 37 * Math.pow(Math.max(0, 1 - et * et), 0.78) + Math.max(0, et - 0.72) * 14);
      const drop = 5 + (hash2(ex, z, 1979) > 0.45 ? 4 : 1);
      fillEllipsoid(g, ex, eaveH - drop * 0.45, z, 3.6, drop * 0.65 + 2.2, 4.4, ivyLeafFn, 'foliage');
      if (hash2(ex, z, 1987) > 0.5) {
        fillBox(g, ex - 1, eaveH - 2, z - 1, ex + 1, eaveH, z + 1, 0xf2e49c, 'foliage');
      }
    }
  }
  // Central mossy ridge cap & gilded emerald-gold star-lantern finial reaching exact y = 118..119!
  fillBox(g, 74, 99, 12, 81, 102, 111, ridgeTileFn, 'tile');
  // Central tiered woodland lantern spire
  fillBox(g, 71, 102, 55, 84, 106, 68, ridgeTileFn, 'tile');
  for (const [bx, bz] of [[72, 56], [82, 56], [72, 66], [82, 66]]) {
    fillBox(g, bx, 106, bz, bx + 1, 112, bz + 1, brassFn, 'brass');
  }
  fillBox(g, 75, 107, 59, 80, 111, 64, emeraldGoldGlow, 'emissive_rune');
  fillBox(g, 70, 112, 54, 85, 114, 69, ridgeTileFn, 'tile');
  fillBox(g, 73, 115, 57, 82, 116, 66, brassFn, 'brass');
  fillBox(g, 77, 116, 61, 78, 119, 62, brassFn, 'brass'); // exact even-odd 2x2x2 crown pad!

  // Decorative silk market banners draped cleanly under outer side arches (Z-matched stripes!)
  for (const [sx, dir] of [[15, -1], [140, 1]]) {
    for (let z = 24; z <= 96; z += 1) {
      const drop = 4 + (Math.floor(z / 4) % 2) * 2;
      fillBox(g, sx, 55 - drop, z, sx + dir, 55, z, silkEmeraldGoldZ, 'silk');
    }
  }
  // Front/rear silk valance flanking wide central birch arch (X-matched stripes!)
  for (const [fz, dir] of [[18, -1], [106, 1]]) {
    for (let x = 22; x <= 47; x += 1) {
      const drop = 4 + (Math.floor(x / 3) % 2) * 2;
      fillBox(g, x, 55 - drop, fz, x, 55, fz + dir, silkEmeraldGoldX, 'silk');
    }
    for (let x = 108; x <= 133; x += 1) {
      const drop = 4 + (Math.floor(x / 3) % 2) * 2;
      fillBox(g, x, 55 - drop, fz, x, 55, fz + dir, silkEmeraldGoldX, 'silk');
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Twin Rows of 6-Connected Glowing Emerald-Gold Paper Lanterns!
  // ---------------------------------------------------------------------------
  // West row (`lx = 52`, globe spans `50..55 < 56`) & East row (`lx = 102`, globe spans `100..105 > 99`)
  // Leaves promenade `x = 56..99, y = 6..50` 100% unobstructed!
  for (const lz of [12, 32, 60, 88, 109]) {
    drawPaperLantern(g, 52, 56, lz, 2, ironFn, 'iron', brassFn, emeraldGoldGlow, tasselGold, 'silk');
    drawPaperLantern(g, 102, 56, lz, 2, ironFn, 'iron', brassFn, emeraldGoldGlow, tasselGold, 'silk');
  }
  // Three high central vault paper lanterns down `x = 77` (`tassel bot >= 52 > 50`)
  for (const lz of [34, 61, 88]) {
    drawPaperLantern(g, 77, 69, lz, 2, ironFn, 'iron', brassFn, emeraldGoldGlow, tasselGold, 'silk');
  }

  // ---------------------------------------------------------------------------
  // 5. Twin Recessed Counters: West Silk Stall & East Elixir Counter
  // ---------------------------------------------------------------------------
  // WEST BAY (`x = 20..46`): Dark-walnut weaver's silk counter with jewel-toned silk bolts
  fillBox(g, 22, 6, 26, 44, 20, 94, walnutFn, 'timber');
  fillBox(g, 20, 20, 25, 46, 22, 95, birchBarkFn, 'timber');
  // Upright & counter-displayed bolts of emerald, sapphire, amber-gold & plum silk
  drawFabricRoll(g, 28, 23, 34, 2.7, 17, () => 0x1b7a5c, brassFn, 'silk');
  drawFabricRoll(g, 35, 23, 40, 2.5, 14, () => 0xdba938, brassFn, 'silk');
  drawFabricRoll(g, 29, 23, 50, 2.8, 19, () => 0x26548a, brassFn, 'silk');
  drawFabricRoll(g, 37, 23, 58, 2.6, 15, () => 0x6f326b, brassFn, 'silk');
  drawFabricRoll(g, 28, 23, 70, 2.7, 18, () => 0x248262, brassFn, 'silk');
  drawFabricRoll(g, 37, 23, 82, 2.6, 15, () => 0xd99e32, brassFn, 'silk');

  // EAST BAY (`x = 109..135`): Tiered birch & walnut herbalist elixir shelves
  fillBox(g, 110, 6, 26, 134, 19, 94, walnutFn, 'timber');
  fillBox(g, 109, 19, 25, 135, 21, 95, birchBarkFn, 'timber');
  // Rear stepped apothecary bottle rack
  fillBox(g, 126, 22, 30, 134, 42, 90, walnutFn, 'timber');
  fillBox(g, 124, 30, 31, 133, 31, 89, birchBarkFn, 'timber');
  fillBox(g, 124, 39, 31, 133, 40, 89, birchBarkFn, 'timber');
  const elixirColors = [0x2ea89c, 0x7c4aa8, 0xdca032, 0x39b86c, 0x3b78b8];
  let eIdx = 0;
  for (let pz = 34; pz <= 86; pz += 10) {
    const lum = eIdx % 2 === 0;
    drawElixirBottle(g, 115, 22, pz, 9, elixirColors[eIdx % elixirColors.length], lum, emeraldGoldGlow, brassFn);
    drawElixirBottle(g, 129, 32, pz + 1, 7, elixirColors[(eIdx + 2) % elixirColors.length], false, emeraldGoldGlow, brassFn);
    drawElixirBottle(g, 129, 41, pz, 6, elixirColors[(eIdx + 3) % elixirColors.length], !lum, emeraldGoldGlow, brassFn);
    eIdx += 1;
  }
  // Potted hanging herb planters beside front & rear archways
  for (const [hx, hz] of [[44, 108], [111, 108], [44, 14], [111, 14]]) {
    fillBox(g, hx - 3, 6, hz - 3, hx + 3, 12, hz + 3, carvedStoneXY, 'ashlar');
    fillBox(g, hx - 2, 12, hz - 2, hx + 2, 12, hz + 2, soilFn, 'soil');
    fillEllipsoid(g, hx, 16, hz, 3.6, 3.5, 3.6, ivyLeafFn, 'foliage');
    fillBox(g, hx - 1, 18, hz - 1, hx + 1, 19, hz + 1, 0xf2e49c, 'foliage');
  }

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_mossy_cobble_walk`,
      minX: -1.1,
      maxX: 1.1,
      minZ: -2.9,
      maxZ: 2.9,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_west_silk_bay`,
      minX: -3.2,
      maxX: -1.2,
      minZ: -2.3,
      maxZ: 2.3,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_east_elixir_bay`,
      minX: 1.2,
      maxX: 3.2,
      minZ: -2.3,
      maxZ: 2.3,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_woodland_apron`,
      minX: -3.8,
      maxX: 3.8,
      minZ: 2.4,
      maxZ: 3.0,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'soil',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishBazaarHandle(entryId, g, ctx, {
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
  name: '银镜林灯笼夜市花架廊',
  nameEn: 'Silverwoods Lantern Nightmarket Arbor',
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
