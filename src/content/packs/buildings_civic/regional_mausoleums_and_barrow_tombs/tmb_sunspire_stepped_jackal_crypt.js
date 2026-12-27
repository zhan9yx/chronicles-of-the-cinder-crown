/**
 * @file src/content/packs/buildings_civic/regional_mausoleums_and_barrow_tombs/tmb_sunspire_stepped_jackal_crypt.js
 * Sunspire Stepped Jackal Crypt (`amber_canyon_badlands`, `sunspire_sultanate`).
 *
 * Sculpted at VS = 0.05m (7.40m W x 7.30m H x 7.60m D -> 148 x 146 x 152 vox):
 * - Wind-drifted ochre sandstone three-tier battered mastaba crypt rising from drifted sand dunes
 * - Flanking monumental battered pylon towers inlaid with turquoise/lapis faience (`glaze`)
 *   and gilded brass hieroglyph bands framing an open pylon tomb gateway (`1.50m` W x `2.60m` H)
 * - Winged sun-disk lintel carving above the unobstructed entry portal
 * - Twin seated basalt-and-gold guardian jackal statues crowning the pylon pedestals (`y = 145`)
 * - Four glowing amber offering bowls (`emissive_rune`, zero static fluids) flanking stairs & chamber
 * - Visible interior gilded sarcophagus sanctuary framed down the pylon axis
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clearRect,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishTombHandle,
  hash2,
  makeToneNoise,
  pinFootprintBounds,
  drawOfferingBowl,
  drawSarcophagus,
  drawSeatedJackalStatue,
  tintHeight,
} from './tomb_helpers.js';

export const entryId = 'tmb_sunspire_stepped_jackal_crypt';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'amber_canyon_badlands';
export const CANONICAL_SUB_BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'sunspire_sultanate';
export const DOOR_CLEAR_WIDTH_M = 1.5; // 30 vox unobstructed (X = 63..92)
export const DOOR_CLEAR_HEIGHT_M = 2.6; // 52 vox unobstructed (Y = 10..61)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'sand',
  'tile',
  'timber',
  'brass',
  'iron',
  'glaze',
  'fabric',
  'foliage',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function drawHieroglyphBandZ(g, x0, x1, y0, zFace, goldFn, lapisFn, recessedFn) {
  for (let x = x0; x <= x1; x += 1) {
    // Deep recessed sandstone frieze channel
    g.set(x, y0 + 1, zFace, recessedFn(x, y0 + 1, zFace), 'ashlar');
    g.set(x, y0 + 2, zFace, recessedFn(x, y0 + 2, zFace), 'ashlar');
    g.set(x, y0 + 3, zFace, recessedFn(x, y0 + 3, zFace), 'ashlar');
    g.set(x, y0 + 4, zFace, recessedFn(x, y0 + 4, zFace), 'ashlar');
    const pat = ((x - x0) % 10 + 10) % 10;
    // Alternating gilded sun-disk, chevron reed, cartouche bars, and lapis inlays
    if (pat === 1 || pat === 2) {
      fillBox(g, x, y0 + 1, zFace, x, y0 + 4, zFace, goldFn, 'brass');
    } else if (pat === 4 || pat === 5) {
      fillBox(g, x, y0 + 2, zFace, x, y0 + 3, zFace, lapisFn, 'glaze');
    } else if (pat === 7 || pat === 8) {
      g.set(x, y0 + 1, zFace, goldFn(x, y0 + 1, zFace), 'brass');
      g.set(x, y0 + 4, zFace, goldFn(x, y0 + 4, zFace), 'brass');
      g.set(x, y0 + 2, zFace, lapisFn(x, y0 + 2, zFace), 'glaze');
      g.set(x, y0 + 3, zFace, lapisFn(x, y0 + 3, zFace), 'glaze');
    }
  }
}

function drawHieroglyphBandX(g, z0, z1, y0, xFace, goldFn, lapisFn, recessedFn) {
  for (let z = z0; z <= z1; z += 1) {
    for (let dy = 1; dy <= 4; dy += 1) {
      g.set(xFace, y0 + dy, z, recessedFn(xFace, y0 + dy, z), 'ashlar');
    }
    const pat = ((z - z0) % 10 + 10) % 10;
    if (pat === 1 || pat === 2) {
      fillBox(g, xFace, y0 + 1, z, xFace, y0 + 4, z, goldFn, 'brass');
    } else if (pat === 4 || pat === 5) {
      fillBox(g, xFace, y0 + 2, z, xFace, y0 + 3, z, lapisFn, 'glaze');
    } else if (pat === 7 || pat === 8) {
      g.set(xFace, y0 + 1, z, goldFn(xFace, y0 + 1, z), 'brass');
      g.set(xFace, y0 + 4, z, goldFn(xFace, y0 + 4, z), 'brass');
      g.set(xFace, y0 + 2, z, lapisFn(xFace, y0 + 2, z), 'glaze');
      g.set(xFace, y0 + 3, z, lapisFn(xFace, y0 + 3, z), 'glaze');
    }
  }
}

function drawSunBanner(g, cx, topY, wallZ, fabricFn, goldFn, lapisFn, timberFn) {
  fillBox(g, cx - 5, topY, wallZ, cx + 5, topY + 1, wallZ + 2, timberFn, 'timber');
  fillBox(g, cx - 6, topY, wallZ + 1, cx - 5, topY + 1, wallZ + 2, goldFn, 'brass');
  fillBox(g, cx + 5, topY, wallZ + 1, cx + 6, topY + 1, wallZ + 2, goldFn, 'brass');
  for (let dy = 0; dy < 20; dy += 1) {
    const y = topY - 1 - dy;
    for (let dx = -4; dx <= 4; dx += 1) {
      if (dy > 16 && Math.abs(dx) < (dy - 15)) continue;
      const isEdge = Math.abs(dx) === 4 || dy === 0;
      const isSun = Math.hypot(dx, dy - 7) < 2.6;
      const col = isEdge ? goldFn : isSun ? lapisFn : fabricFn;
      const mat = isEdge ? 'brass' : isSun ? 'glaze' : 'fabric';
      g.set(cx + dx, y, wallZ + 1, col(cx + dx, y, wallZ + 1), mat);
      g.set(cx + dx, y, wallZ + 2, col(cx + dx, y, wallZ + 2), mat);
    }
  }
}

function buildGrid() {
  // Exact occupied bounds: X = 4..151 (148 = 7.40m), Y = 0..145 (146 = 7.30m), Z = 4..155 (152 = 7.60m)
  const g = new VoxelCraftGrid(156, 156, 160, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 151;
  const zMin = 4;
  const zMax = 155;
  const cx = 78;
  const cz = 80;

  // Cause-driven Sunspire ochre sandstone, dark basalt, turquoise faience, gold brass, dune sand
  const sandFn = (x, y, z) => lerpColorHex(
    0xdab176,
    0xebcc98,
    0.5 + 0.5 * Math.sin(x * 0.14 + z * 0.18) + (hash2(x >> 2, z >> 2, 3101) - 0.5) * 0.25
  );
  const sandstoneXY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0xc89558,
      plane: 'xy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0x8d6336,
      variation: 0.08,
      seed: 3109,
    }),
    y, 0, 118, 0.80, 1.06
  );
  const sandstoneZY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0xc49054,
      plane: 'zy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0x875f33,
      variation: 0.08,
      seed: 3117,
    }),
    y, 0, 118, 0.80, 1.06
  );
  const sandstoneXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xcfa065,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x906739,
    variation: 0.07,
    seed: 3127,
  });
  const darkRecessFn = paint('ashlar', 0x7d572f, { plane: 'xy', variance: 0.06 });
  const plasterFn = paint('plaster', 0xdfc496, { plane: 'xy', variance: 0.05 });
  const basaltFn = (x, y, z) => tintHeight(
    makeToneNoise(0x1f242c, 0x353b47, 3137, 2)(x, y, z),
    y, 88, 145, 0.86, 1.15
  );
  const tileFn = paint('tile', 0xa64e32, { plane: 'xy', variance: 0.07 });
  const timberFn = paint('timber', 0x624328, { plane: 'xy', variance: 0.08 });
  const goldFn = paint('metal', 0xd6ad46, { variance: 0.07 });
  const ironFn = paint('metal', 0x3b352f, { variance: 0.06 });
  const lapisFn = paint('glaze', 0x1e6b8a, { variance: 0.08 });
  const turquoiseFn = paint('glaze', 0x2ca4a8, { variance: 0.08 });
  const fabricFn = paint('silk', 0x8c282b, { variance: 0.07 });
  const desertScrubFn = makeToneNoise(0x6b703d, 0x8a8248, 3163, 1);
  const amberGlowFn = (x, y, z) => lerpColorHex(0xf59e2d, 0xffe48f, 0.45 + 0.55 * Math.sin(y * 0.3 + x * 0.24 + z * 0.22));

  // 1) Ceremonial sandstone court platform & wind-drifted golden sand base
  fillBox(g, xMin, 0, zMin, xMax, 1, zMax, sandFn, 'sand');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, sandstoneXZ, 'stone');
  fillBox(g, 18, 2, 16, 137, 7, 134, sandstoneXZ, 'ashlar');
  fillBox(g, 52, 2, 134, 103, 5, 142, sandstoneXZ, 'ashlar');
  fillBox(g, 52, 2, 143, 103, 3, 150, sandstoneXZ, 'ashlar');
  fillBox(g, 54, 0, 151, 101, 1, zMax, sandstoneXZ, 'ashlar');
  // Recessed interior floor at y = 9
  fillBox(g, 28, 8, 26, 127, 9, 130, sandstoneXZ, 'ashlar');

  // Wind-swept asymmetric sand dunes banked up NW, SW, SE flanks (clearing entry stairs!)
  for (let x = xMin + 2; x <= xMax - 2; x += 1) {
    for (let z = zMin + 2; z <= zMax - 12; z += 1) {
      if (z > 128 && Math.abs(x - cx) < 30) continue;
      if (x > 26 && x < 129 && z > 24 && z < 118) continue;
      const dNW = Math.hypot((x - 18) * 0.85, (z - 22) * 0.72);
      const dW = Math.hypot((x - 16) * 0.95, (z - 88) * 0.55);
      const dNE = Math.hypot((x - 138) * 0.8, (z - 30) * 0.8);
      const dE = Math.hypot((x - 138) * 0.9, (z - 102) * 0.65);
      const hNW = Math.max(0, 20 - dNW * 0.62);
      const hW = Math.max(0, 16 - dW * 0.62);
      const hNE = Math.max(0, 14 - dNE * 0.62);
      const hE = Math.max(0, 12 - dE * 0.65);
      const h = Math.round(Math.max(hNW, hW, hNE, hE));
      if (h >= 2) {
        fillBox(g, x, 2, z, x, h, z, sandFn, 'sand');
      }
    }
  }
  // Sparse dry canyon scrub tufts anchored cleanly in sand corners
  for (const [sx, sz] of [[14, 132], [142, 134], [18, 56], [139, 64]]) {
    fillEllipsoid(g, sx, 3, sz, 2.2, 2.8, 2.2, desertScrubFn, 'foliage');
    fillEllipsoid(g, sx + 1, 5, sz - 1, 1.4, 1.8, 1.4, desertScrubFn, 'foliage');
  }

  // 2) Three-Tier Battered Stepped Ochre Sandstone Mastaba (Z = 22..106)
  // Tier 1 (y = 8..46)
  for (let y = 8; y <= 46; y += 1) {
    const t = (y - 8) / 38;
    const inset = Math.round(t * 5);
    fillBox(g, 24 + inset, y, 22 + inset, 131 - inset, y, 108 - inset, (x, py, z) => (
      (x <= 28 + inset || x >= 127 - inset) ? sandstoneZY(x, py, z) : sandstoneXY(x, py, z)
    ), 'ashlar');
  }
  // Cavetto cornice + lapis/terracotta stripe trim atop Tier 1
  fillBox(g, 27, 46, 25, 128, 47, 105, goldFn, 'brass');
  fillBox(g, 26, 48, 24, 129, 49, 106, turquoiseFn, 'glaze');
  fillBox(g, 25, 50, 23, 130, 51, 107, sandstoneXZ, 'ashlar');

  // Tier 2 (y = 52..82)
  for (let y = 52; y <= 82; y += 1) {
    const t = (y - 52) / 30;
    const inset = Math.round(t * 5);
    fillBox(g, 34 + inset, y, 30 + inset, 121 - inset, y, 102 - inset, (x, py, z) => (
      (x <= 38 + inset || x >= 117 - inset) ? sandstoneZY(x, py, z) : sandstoneXY(x, py, z)
    ), 'ashlar');
  }
  fillBox(g, 37, 82, 33, 118, 83, 99, goldFn, 'brass');
  fillBox(g, 36, 84, 32, 119, 85, 100, lapisFn, 'glaze');
  fillBox(g, 35, 86, 31, 120, 87, 101, sandstoneXZ, 'ashlar');

  // Tier 3 Upper Sanctuary Crown (y = 88..112)
  const tier3Inset = (y) => Math.round(((y - 88) / 24) * 4);
  for (let y = 88; y <= 112; y += 1) {
    const inset = tier3Inset(y);
    fillBox(g, 48 + inset, y, 42 + inset, 107 - inset, y, 88 - inset, sandstoneXY, 'ashlar');
  }
  // Ornate Tier 3 front/rear/side gilded hieroglyph frieze, recessed niches, and lapis collar
  const t3BandZFront = 88 - tier3Inset(96);
  const t3BandZRear = 42 + tier3Inset(96);
  drawHieroglyphBandZ(g, 56, 99, 96, t3BandZFront, goldFn, lapisFn, darkRecessFn);
  drawHieroglyphBandZ(g, 56, 99, 96, t3BandZRear, goldFn, lapisFn, darkRecessFn);
  drawHieroglyphBandX(g, 50, 80, 96, 48 + tier3Inset(96), goldFn, turquoiseFn, darkRecessFn);
  drawHieroglyphBandX(g, 50, 80, 96, 107 - tier3Inset(96), goldFn, turquoiseFn, darkRecessFn);
  for (let x = 56; x <= 99; x += 8) {
    for (let y = 89; y <= 110; y += 1) {
      const fz = 88 - tier3Inset(y);
      const rz = 42 + tier3Inset(y);
      fillBox(g, x, y, fz, x + 1, y, fz + 1, sandstoneXZ, 'ashlar');
      fillBox(g, x, y, rz - 1, x + 1, y, rz, sandstoneXZ, 'ashlar');
    }
  }
  fillBox(g, 51, 110, 45, 104, 111, 85, lapisFn, 'glaze');
  fillBox(g, 51, 112, 45, 104, 114, 85, tileFn, 'tile');
  fillBox(g, 50, 115, 44, 105, 116, 86, goldFn, 'brass');
  // Carved stepped sandstone-and-gold parapet crenels wrapping all 4 edges of Tier 3 roof
  for (let x = 52; x <= 102; x += 6) {
    fillBox(g, x, 117, 44, x + 2, 120, 46, sandstoneXZ, 'ashlar');
    fillBox(g, x, 117, 84, x + 2, 120, 86, sandstoneXZ, 'ashlar');
  }
  for (let z = 48; z <= 80; z += 6) {
    fillBox(g, 50, 117, z, 52, 120, z + 2, sandstoneXZ, 'ashlar');
    fillBox(g, 103, 117, z, 105, 120, z + 2, sandstoneXZ, 'ashlar');
  }
  // Carved vertical lotus ribs across Tier 3 side walls & outer Tier 1 cornice dentils
  for (let z = 46; z <= 84; z += 6) {
    for (let y = 89; y <= 109; y += 1) {
      const ix = tier3Inset(y);
      fillBox(g, 48 + ix - 1, y, z, 48 + ix, y, z + 1, sandstoneXZ, 'ashlar');
      fillBox(g, 107 - ix, y, z, 107 - ix + 1, y, z + 1, sandstoneXZ, 'ashlar');
    }
  }
  // Four corner stepped roof pyramidions (rear sanctuary roof silhouette)
  for (const [ox, oz] of [[54, 48], [101, 48], [54, 82], [101, 82]]) {
    for (let dy = 0; dy <= 10; dy += 1) {
      const r = Math.max(1, Math.round(4 * (1 - dy / 10)));
      fillBox(g, ox - r, 117 + dy, oz - r, ox + r, 117 + dy, oz + r, dy > 5 ? goldFn : basaltFn, dy > 5 ? 'brass' : 'stone');
    }
  }
  // Central recessed skylight altar cap
  fillBox(g, 68, 117, 56, 87, 122, 74, plasterFn, 'plaster');
  fillBox(g, 71, 123, 59, 84, 125, 71, amberGlowFn, 'emissive_rune');
  fillBox(g, 70, 123, 58, 85, 124, 72, goldFn, 'brass');
  clearRect(g, 72, 123, 60, 83, 124, 70);

  // Carved gilded hieroglyph bands wrapping ALL sides of Tier 1 & Tier 2
  drawHieroglyphBandZ(g, 34, 121, 28, 23, goldFn, lapisFn, darkRecessFn);
  drawHieroglyphBandZ(g, 42, 113, 62, 31, goldFn, turquoiseFn, darkRecessFn);
  drawHieroglyphBandX(g, 30, 100, 28, 26, goldFn, lapisFn, darkRecessFn);
  drawHieroglyphBandX(g, 30, 100, 28, 129, goldFn, lapisFn, darkRecessFn);
  drawHieroglyphBandX(g, 36, 94, 62, 36, goldFn, turquoiseFn, darkRecessFn);
  drawHieroglyphBandX(g, 36, 94, 62, 119, goldFn, turquoiseFn, darkRecessFn);

  // Deeply recessed vertical mastaba pilasters + projecting dentil molding aligned to exact battered wall faces
  const tier1Inset = (y) => Math.round(((y - 8) / 38) * 5);
  const tier2Inset = (y) => Math.round(((y - 52) / 30) * 5);
  for (const side of [-1, 1]) {
    for (let z = 34; z <= 94; z += 12) {
      for (let y = 12; y <= 43; y += 1) {
        const fx = side < 0 ? 24 + tier1Inset(y) : 131 - tier1Inset(y);
        // Sculpt proud pilaster ribs framing each recessed hieroglyph panel (zero floating cutouts)
        fillBox(g, fx, y, z - 2, fx + side, y, z - 1, sandstoneXZ, 'ashlar');
        fillBox(g, fx, y, z + 6, fx + side, y, z + 7, sandstoneXZ, 'ashlar');
        if (y >= 14 && y <= 26) {
          g.set(fx, y, z + 2, goldFn(fx, y, z + 2), 'brass');
          g.set(fx, y, z + 3, goldFn(fx, y, z + 3), 'brass');
        }
        if (y >= 34 && y <= 42) {
          g.set(fx, y, z + 1, darkRecessFn(fx, y, z + 1), 'ashlar');
          g.set(fx, y, z + 4, darkRecessFn(fx, y, z + 4), 'ashlar');
        }
      }
      for (let y = 54; y <= 80; y += 1) {
        const fx = side < 0 ? 34 + tier2Inset(y) : 121 - tier2Inset(y);
        fillBox(g, fx, y, z, fx + side, y, z + 1, sandstoneXZ, 'ashlar');
        fillBox(g, fx, y, z + 6, fx + side, y, z + 7, darkRecessFn, 'ashlar');
      }
    }
    // Projecting cornice dentil teeth seated directly into battered faces at y=44..45 & y=80..81
    const t1TopX = side < 0 ? 24 + tier1Inset(44) : 131 - tier1Inset(44);
    const t2TopX = side < 0 ? 34 + tier2Inset(80) : 121 - tier2Inset(80);
    for (let z = 28; z <= 102; z += 4) {
      fillBox(g, t1TopX, 44, z, t1TopX + side, 45, z + 1, sandstoneXZ, 'ashlar');
      if (z >= 35 && z <= 95) {
        fillBox(g, t2TopX, 80, z, t2TopX + side, 81, z + 1, sandstoneXZ, 'ashlar');
      }
    }
  }
  const t1RearZ = 22 + tier1Inset(44);
  const t2RearZ = 30 + tier2Inset(80);
  for (let x = 30; x <= 125; x += 4) {
    fillBox(g, x, 44, t1RearZ - 1, x + 1, 45, t1RearZ, sandstoneXZ, 'ashlar');
    if (x >= 38 && x <= 116) {
      fillBox(g, x, 80, t2RearZ - 1, x + 1, 81, t2RearZ, sandstoneXZ, 'ashlar');
    }
  }
  // Stepped masonry sand-to-court curb blocks framing apron flanks for deeper shadow pockets
  for (let z = 20; z <= 126; z += 8) {
    fillBox(g, 16, 2, z, 19, 8, z + 4, sandstoneXZ, 'ashlar');
    fillBox(g, 136, 2, z, 139, 8, z + 4, sandstoneXZ, 'ashlar');
  }
  for (let x = 22; x <= 134; x += 8) {
    fillBox(g, x, 2, 14, x + 4, 8, 17, sandstoneXZ, 'ashlar');
  }

  // Rear ceremonial doorway relief (blank rear never allowed!)
  fillBox(g, 64, 10, 20, 91, 44, 24, darkRecessFn, 'ashlar');
  fillBox(g, 68, 10, 19, 87, 38, 21, basaltFn, 'stone');
  fillBox(g, 67, 39, 19, 88, 42, 22, goldFn, 'brass');
  fillBox(g, 76, 10, 18, 79, 38, 19, ironFn, 'iron');
  fillBox(g, 68, 22, 18, 87, 24, 19, ironFn, 'iron');
  drawSunBanner(g, 52, 42, 21, fabricFn, goldFn, lapisFn, timberFn);
  drawSunBanner(g, 103, 42, 21, fabricFn, goldFn, lapisFn, timberFn);

  // 3) Twin Monumental Battered Pylon Gateway Towers (+Z, X = 32..62 & 93..123, Z = 100..130)
  for (const side of [-1, 1]) {
    const px0 = side < 0 ? 32 : 93;
    const px1 = side < 0 ? 62 : 123;
    for (let y = 8; y <= 84; y += 1) {
      const t = (y - 8) / 76;
      const inX = Math.round(t * 4.5);
      const inZ = Math.round(t * 3.5);
      fillBox(g, px0 + inX, y, 100 + inZ, px1 - inX, y, 130 - inZ, sandstoneXY, 'ashlar');
    }
    // Vertical iron mast poles mounted flush against exact battered pylon front faces (zero floating!)
    for (const fx of [px0 + 8, px1 - 9]) {
      for (let y = 10; y <= 78; y += 1) {
        const fz = 130 - Math.round(((y - 8) / 76) * 3.5);
        fillBox(g, fx, y, fz - 1, fx + 1, y, fz + 1, ironFn, 'iron');
        if (y === 26 || y === 50 || y === 70) {
          fillBox(g, fx - 1, y, fz, fx + 2, y + 1, fz + 1, goldFn, 'brass');
        }
      }
    }
    // Flared cavetto torus cornice crowning each pylon (striped turquoise, lapis, terracotta & gold)
    fillBox(g, px0 + 3, 83, 102, px1 - 3, 84, 128, goldFn, 'brass');
    fillBox(g, px0 + 2, 85, 101, px1 - 2, 87, 129, (x, y, z) => (
      ((x >> 1) & 1) === 0 ? turquoiseFn(x, y, z) : tileFn(x, y, z)
    ), 'glaze');
    fillBox(g, px0 + 1, 88, 100, px1 - 1, 90, 130, sandstoneXZ, 'ashlar');

    // Gilded hieroglyph bands across pylon front face
    drawHieroglyphBandZ(g, px0 + 6, px1 - 6, 30, 129, goldFn, lapisFn, darkRecessFn);
    drawHieroglyphBandZ(g, px0 + 8, px1 - 8, 56, 128, goldFn, turquoiseFn, darkRecessFn);
    // Tall crimson-and-gold ceremonial banners tucked cleanly inside pylon recesses
    drawSunBanner(g, Math.round((px0 + px1) * 0.5), 48, 128, fabricFn, goldFn, lapisFn, timberFn);
  }

  // Open Pylon Tomb Lintel + Winged Sun-Disk Relief (above Y = 62 so doorway clear height = 2.60m!)
  fillBox(g, 58, 62, 106, 97, 74, 126, sandstoneXY, 'ashlar');
  fillBox(g, 56, 75, 104, 99, 77, 128, goldFn, 'brass');
  fillBox(g, 55, 78, 103, 100, 81, 129, lapisFn, 'glaze');
  fillBox(g, 54, 82, 102, 101, 84, 130, sandstoneXZ, 'ashlar');
  // Carved Winged Sun-Disk emblem centered on portal lintel (+Z)
  fillEllipsoid(g, cx, 68, 127, 4.2, 4.0, 2.0, goldFn, 'brass');
  fillBox(g, cx - 1, 67, 128, cx + 1, 69, 129, amberGlowFn, 'emissive_rune');
  for (const side of [-1, 1]) {
    fillBox(g, cx + side * 5, 67, 127, cx + side * 16, 71, 128, turquoiseFn, 'glaze');
    fillBox(g, cx + side * 5, 66, 127, cx + side * 14, 67, 128, goldFn, 'brass');
    fillBox(g, cx + side * 16, 68, 127, cx + side * 18, 70, 128, goldFn, 'brass');
  }

  // 4) Hollow Interior Crypt Sanctuary & Honest Unobstructed Portal (X = 63..92, Y = 10..61, Z = 92..155)
  clearRect(g, 46, 10, 44, 109, 52, 98);
  clearRect(g, 63, 10, 92, 92, 61, 155);

  // Two carved painted interior lotus columns flanking the sightline inside chamber
  for (const ox of [53, 102]) {
    fillCylinder(g, ox, 86, 10, 46, 3.2, plasterFn, 'plaster');
    fillCylinder(g, ox, 86, 16, 18, 3.6, lapisFn, 'glaze');
    fillCylinder(g, ox, 86, 42, 44, 3.6, goldFn, 'brass');
    fillCylinder(g, ox, 86, 47, 51, 4.5, turquoiseFn, 'glaze');
  }
  // Ornate interior basalt-and-gold canopic sarcophagus on dais visible straight through pylon door
  drawSarcophagus(g, cx, 10, 66, 7, 12, {
    daisFn: sandstoneXZ,
    bodyFn: basaltFn,
    lidFn: goldFn,
    trimFn: turquoiseFn,
    daisMat: 'ashlar',
    bodyMat: 'stone',
    lidMat: 'brass',
    trimMat: 'glaze',
  });

  // Four glowing amber offering bowls (two outer forecourt, two inner pylon vestibule; zero static fluid!)
  drawOfferingBowl(g, 52, 4, 140, basaltFn, 'stone', goldFn, 'brass', amberGlowFn, 3.2, 5);
  drawOfferingBowl(g, 103, 4, 140, basaltFn, 'stone', goldFn, 'brass', amberGlowFn, 3.2, 5);
  drawOfferingBowl(g, 54, 10, 98, basaltFn, 'stone', goldFn, 'brass', amberGlowFn, 3.0, 4);
  drawOfferingBowl(g, 101, 10, 98, basaltFn, 'stone', goldFn, 'brass', amberGlowFn, 3.0, 4);

  // 5) Twin Showstopper Seated Basalt-and-Gold Guardian Jackal Statues atop Pylons (exact apex y = 145)
  drawSeatedJackalStatue(g, 47, 91, 114, basaltFn, goldFn, lapisFn, amberGlowFn, -1);
  drawSeatedJackalStatue(g, 108, 91, 114, basaltFn, goldFn, lapisFn, amberGlowFn, 1);

  return g;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_entry_stairs`,
      minX: -1.25,
      maxX: 1.25,
      minZ: 2.5,
      maxZ: 3.7,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_pylon_gateway`,
      minX: -0.75,
      maxX: 0.75,
      minZ: 0.9,
      maxZ: 2.5,
      topY: 0.5,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_crypt_sanctuary`,
      minX: -1.6,
      maxX: 1.6,
      minZ: -1.8,
      maxZ: 0.9,
      topY: 0.5,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_mastaba_roof_terrace`,
      minX: -1.5,
      maxX: 1.5,
      minZ: -1.9,
      maxZ: 0.4,
      topY: 5.8,
      bottomY: 5.6,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'brass',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishTombHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.14,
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
  name: '日冕阶梯豺狼陵墓',
  nameEn: 'Sunspire Stepped Jackal Crypt',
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
