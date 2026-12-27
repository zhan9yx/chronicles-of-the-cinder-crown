/**
 * @file src/content/packs/buildings_civic/martial_dojos_and_training_arenas/trn_silverwoods_elven_archery_pavilion.js
 * Silverwoods Elven Archery Range Pavilion (`whispering_forest`, `concord_emerald_bough`).
 *
 * Sculpted at VS = 0.05m (7.60m W x 5.80m H x 7.00m D -> 152 x 116 x 140 occupied vox):
 * - Graceful curved pale-birch and emerald leaf-shingled shooting pavilion
 * - Wide unobstructed shooting range deck (`x = 56..99`, 44 vox = 2.20m clear >= 1.80m)
 * - Helical climbing ivy wrapping silver-birch arch piers + upturned elven eaves
 * - Twin woven-straw bullseye archery butts mounted on stout timber tripods at rear berm
 * - Carved arrow-quiver barrels packed with fletched arrows & recurved elven bow racks
 * - Glowing jade range marker bollards (`emissive_rune`) & overhead jade lantern spire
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
  drawHangingLantern,
  fillBox,
  fillCylinder,
  fillCylinderZ,
  fillEllipsoid,
  finishDojoHandle,
  hash2,
  hash3,
  makeToneNoise,
  pinFootprintBounds,
} from './dojo_helpers.js';

export const entryId = 'trn_silverwoods_elven_archery_pavilion';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'whispering_forest';
export const CANONICAL_SUB_BIOME_ID = 'birch_sunlit_grove';
export const ATLAS_BELT_ID = 'silverwoods';
export const POLITY_ID = 'concord_emerald_bough';
export const DOOR_CLEAR_WIDTH_M = 2.2; // 44 vox unobstructed shooting deck & range lane (x = 56..99)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'soil',
  'timber',
  'endgrain',
  'tile',
  'thatch',
  'foliage',
  'silk',
  'brass',
  'iron',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function drawHelicalVineWrap(g, cx, cz, y0, y1, radius, phase, leafFn, blossomHex) {
  for (let y = y0; y <= y1; y += 1) {
    const ang = y * 0.23 + phase;
    const vx = Math.round(cx + Math.cos(ang) * radius);
    const vz = Math.round(cz + Math.sin(ang) * radius);
    fillBox(g, vx, y, vz, vx + 1, y + 1, vz + 1, leafFn, 'foliage');
    if ((y + Math.round(phase * 3)) % 9 === 0) {
      fillBox(g, vx, y + 1, vz, vx + 1, y + 1, vz + 1, blossomHex, 'foliage');
    }
  }
}

function drawJadeRangeMarker(g, px, baseY, pz, stoneFn, brassFn, jadeGlowFn) {
  fillBox(g, px - 2, baseY, pz - 2, px + 3, baseY + 2, pz + 3, stoneFn, 'ashlar');
  fillBox(g, px - 1, baseY + 3, pz - 1, px + 2, baseY + 12, pz + 2, stoneFn, 'ashlar');
  fillBox(g, px - 2, baseY + 13, pz - 2, px + 3, baseY + 14, pz + 3, brassFn, 'brass');
  fillBox(g, px - 1, baseY + 15, pz - 1, px + 2, baseY + 21, pz + 2, jadeGlowFn, 'emissive_rune');
  fillBox(g, px, baseY + 22, pz, px + 1, baseY + 24, pz + 1, brassFn, 'brass');
}

function drawQuiverStand(g, cx, baseY, cz, birchFn, brassFn, ironFn, silkFn) {
  // Carved cylindrical birch-and-brass arrow quiver stand packed with fletched arrows
  fillCylinder(g, cx, cz, baseY, baseY + 13, 3.8, birchFn, 'timber');
  fillCylinder(g, cx, cz, baseY + 1, baseY + 2, 4.1, brassFn, 'brass');
  fillCylinder(g, cx, cz, baseY + 11, baseY + 12, 4.1, brassFn, 'brass');
  // Five distinct upright fletched arrows (2x2 shafts survive LOD1 cleanly!)
  for (const [ox, oz, h] of [[-1, -1, 12], [2, -1, 15], [0, 2, 13], [-2, 1, 11], [1, 1, 14]]) {
    fillBox(g, cx + ox, baseY + 13, cz + oz, cx + ox + 1, baseY + 13 + h - 3, cz + oz + 1, birchFn, 'timber');
    fillBox(g, cx + ox, baseY + 13 + h - 2, cz + oz, cx + ox + 1, baseY + 13 + h, cz + oz + 1, silkFn, 'silk');
    fillBox(g, cx + ox, baseY + 12, cz + oz, cx + ox + 1, baseY + 12, cz + oz + 1, ironFn, 'iron');
  }
}

function drawElvenBowRack(g, cx, baseY, cz, birchFn, brassFn, silkFn) {
  fillBox(g, cx - 2, baseY, cz - 8, cx + 2, baseY + 2, cz + 8, birchFn, 'timber');
  for (const rz of [cz - 7, cz + 6]) {
    fillBox(g, cx - 1, baseY + 2, rz, cx + 1, baseY + 28, rz + 1, birchFn, 'timber');
    fillBox(g, cx - 2, baseY + 27, rz - 1, cx + 2, baseY + 29, rz + 2, brassFn, 'brass');
  }
  fillBox(g, cx - 1, baseY + 14, cz - 6, cx + 1, baseY + 16, cz + 6, birchFn, 'timber');
  fillBox(g, cx - 1, baseY + 24, cz - 6, cx + 1, baseY + 26, cz + 6, birchFn, 'timber');
  // Two graceful curved recurve elven longbows hung horizontally
  for (const by of [baseY + 17, baseY + 27]) {
    drawBeam6(g, cx + 2, by, cz - 6, cx + 2, by + 3, cz, brassFn, 'brass', 0, 1, 1);
    drawBeam6(g, cx + 2, by + 3, cz, cx + 2, by, cz + 6, brassFn, 'brass', 0, 1, 1);
    fillBox(g, cx + 2, by, cz - 5, cx + 2, by, cz + 5, silkFn, 'silk');
  }
}

function drawArcheryButtOnTripod(g, cx, baseY, cz, birchFn, strawFn, emeraldFn, ivoryFn, crimsonFn, brassFn, ironFn, silkFn) {
  // Stout 3-leg 6-connected birch tripod grounded solidly into rear range berm terrace
  const targetCY = baseY + 21;
  drawBeam6(g, cx - 10, baseY, cz + 4, cx - 2, targetCY + 13, cz - 1, birchFn, 'timber', 2, 1, 2);
  drawBeam6(g, cx + 8, baseY, cz + 4, cx + 1, targetCY + 13, cz - 1, birchFn, 'timber', 2, 1, 2);
  // Heavy angled rear prop leg bracing against arrow impact
  drawBeam6(g, cx - 1, baseY, cz - 14, cx - 1, targetCY + 12, cz - 2, birchFn, 'timber', 2, 1, 2);
  // Crossbar cradle supporting woven straw boss
  fillBox(g, cx - 9, targetCY - 12, cz - 1, cx + 9, targetCY - 9, cz + 2, birchFn, 'timber');
  // Thick round woven-straw archery butt (`r = 11` -> 1.10m diameter, 5-vox deep!)
  fillCylinderZ(g, cx, targetCY, cz - 1, cz + 3, 11.2, strawFn, 'thatch');
  // Crisp concentric painted bullseye rings on front face (`cz + 4` flush ring relief)
  for (let dy = -11; dy <= 11; dy += 1) {
    for (let dx = -11; dx <= 11; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist > 10.6) continue;
      const px = cx + dx;
      const py = targetCY + dy;
      if (dist <= 2.3) {
        g.set(px, py, cz + 4, brassFn(px, py, cz + 4), 'brass'); // gold bullseye
      } else if (dist <= 4.7) {
        g.set(px, py, cz + 4, crimsonFn(px, py, cz + 4), 'tile'); // crimson inner
      } else if (dist <= 7.0) {
        g.set(px, py, cz + 4, emeraldFn(px, py, cz + 4), 'foliage'); // emerald ring
      } else if (dist <= 9.2) {
        g.set(px, py, cz + 4, ivoryFn(px, py, cz + 4), 'ashlar'); // ivory ring
      } else {
        g.set(px, py, cz + 4, strawFn(px, py, cz + 4), 'thatch'); // braided straw rim
      }
    }
  }
  // 2 stuck arrows protruding stoutly (+Z) from target face (2x2 shafts -> zero LOD1 prune!)
  for (const [ox, oy] of [[1, 1], [-4, -3]]) {
    fillBox(g, cx + ox, targetCY + oy, cz + 4, cx + ox + 1, targetCY + oy + 1, cz + 5, ironFn, 'iron');
    fillBox(g, cx + ox, targetCY + oy, cz + 6, cx + ox + 1, targetCY + oy + 1, cz + 11, birchFn, 'timber');
    fillBox(g, cx + ox, targetCY + oy, cz + 12, cx + ox + 1, targetCY + oy + 1, cz + 14, silkFn, 'silk');
  }
}

function drawBirchSapling(g, cx, baseY, cz, h, birchFn, leafFn) {
  fillBox(g, cx - 1, baseY, cz - 1, cx + 1, baseY + h, cz + 1, birchFn, 'timber');
  const sgn = cx < 77 ? 1 : -1;
  drawBeam6(g, cx, baseY + h - 18, cz, cx + sgn * 6, baseY + h - 6, cz + 3, birchFn, 'timber', 1, 1, 1);
  fillEllipsoid(g, cx, baseY + h + 1, cz, 11.5, 6.8, 10.5, leafFn, 'foliage');
  fillEllipsoid(g, cx + sgn * 7, baseY + h - 6, cz + 3, 8.2, 5.2, 7.6, leafFn, 'foliage');
  fillEllipsoid(g, cx - sgn * 5, baseY + h - 5, cz - 4, 7.4, 4.8, 7.0, leafFn, 'foliage');
  fillEllipsoid(g, cx + sgn * 2, baseY + h + 5, cz - 1, 6.8, 3.8, 6.4, leafFn, 'foliage');
  for (const [ox, oy, oz] of [[4, 2, 5], [-4, -1, 4], [2, 6, -2]]) {
    fillBox(g, cx + sgn * ox, baseY + h + oy, cz + oz, cx + sgn * ox + 1, baseY + h + oy + 1, cz + oz + 1, 0xf2e49c, 'foliage');
  }
}

function buildGrid() {
  // Exact even-odd aligned grid: occupied x: 2..153 (7.60m), y: 0..115 (5.80m), z: 2..141 (7.00m)
  const g = new VoxelCraftGrid(156, 124, 144, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 2;
  const xMax = 153;
  const zMin = 2;
  const zMax = 141;
  const cx = 77.5;
  const cz = 71.5;

  // Silver-birch bark with horizontal dark lenticels, emerald moss-shingles, jade range beacons
  const soilFn = makeToneNoise(0x3f3122, 0x564330, 2309, 1);
  const mossStoneXZ = (x, y, z) => {
    const row = Math.floor(z / 5);
    const sx = x + (row & 1) * 3;
    const isJoint = (z % 5 === 0) || (sx % 6 === 0);
    if (isJoint) return hash2(x, z, 2311) > 0.35 ? 0x3b6834 : 0x5a574f;
    return lerpColorHex(0x8a9186, 0xa8afa2, hash2(Math.floor(sx / 6), row, 2333));
  };
  const carvedStoneXY = paint('ashlar', 0x7e877a, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.08 });
  const ivoryStone = paint('ashlar', 0xe2dfd2, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.05 });
  const birchBarkFn = (x, y, z) => {
    const lenticel = (y % 7 === 0) && (hash2(x >> 1, y + z, 2339) > 0.44);
    if (lenticel) return 0x4f4a43;
    return lerpColorHex(0xdcd6c6, 0xede8db, hash3(x >> 2, y >> 1, z >> 2, 2341));
  };
  const deckWoodFn = paint('timber', 0xb69c78, { plane: 'xz', plankW: 4, plankLen: 16, variance: 0.07 });
  const endgrainFn = paint('endgrain', 0xbfa987, { variance: 0.07 });
  const strawFn = paint('thatch', 0xd1ae5c, { variance: 0.08 });
  const turfFn = (x, y, z) => {
    const h = hash2(x >> 2, z >> 2, 2347);
    return h > 0.65 ? 0x548b3d : h > 0.25 ? 0x3f7132 : 0x315a28;
  };
  const ivyLeafFn = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 2351);
    return h > 0.68 ? 0x6ca850 : h > 0.34 ? 0x3e7937 : 0x285224;
  };
  const leafShingleFn = (x, y, z) => {
    const course = Math.floor(y / 3);
    const col = Math.floor((z + (course & 1) * 3) / 6);
    const isEdge = (y % 3 === 0) || ((z + (course & 1) * 3) % 6 === 0);
    if (isEdge) return 0x1f3c2b;
    const h = hash3(x >> 2, course, col, 2357);
    return h > 0.64 ? 0x3c764b : h > 0.25 ? 0x2e603f : 0x244c34;
  };
  const ridgeTileFn = paint('tile', 0x254834, { plane: 'xz', blockW: 6, blockD: 4, variance: 0.07 });
  const targetCrimson = paint('tile', 0xb62e32, { variance: 0.06 });
  const silkEmerald = (x, y, z) => (hash2(x >> 1, y >> 1, 2371) > 0.5 ? 0x1e7456 : 0x2b8f6b);
  const brassFn = (x, y, z) => lerpColorHex(0xc89630, 0xf2d16b, Math.sin(x * 0.3 + y * 0.3 + z * 0.3) * 0.5 + 0.5);
  const ironFn = paint('metal', 0x2d3530, { variance: 0.05 });
  const jadeGlowFn = (x, y, z) => {
    const v = Math.sin(y * 0.42 + x * 0.18 + z * 0.18) * 0.5 + 0.5;
    if (v > 0.62) return 0xb8ffbe;
    if (v > 0.28) return 0x4ee095;
    return 0x20a86d;
  };

  // ---------------------------------------------------------------------------
  // 1. Woodland Loam Terrace, Mossy Range Lane & Birch Shooting Deck (y = 0..4)
  // ---------------------------------------------------------------------------
  fillBox(g, xMin, 0, zMin, xMax, 1, zMax, soilFn, 'soil');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, carvedStoneXY, 'stone');
  // Manicured woodland turf archery range lane (`z = 36..92`)
  fillBox(g, 10, 2, 10, 145, 3, 95, turfFn, 'foliage');
  fillBox(g, 10, 4, 38, 145, 4, 92, turfFn, 'foliage');
  // Low mossy stone side border curbs framing archery range
  fillBox(g, 10, 4, 36, 17, 10, 92, carvedStoneXY, 'stone');
  fillBox(g, 138, 4, 36, 145, 10, 92, carvedStoneXY, 'stone');
  // Pale ivory stepping-stone path running down the center lane (`z = 44..90`)
  for (let sz = 46; sz <= 86; sz += 10) {
    fillBox(g, 71, 4, sz, 84, 4, sz + 5, ivoryStone, 'ashlar');
  }
  // Elevated pale-birch shooting pavilion deck (`z = 92..133`)
  fillBox(g, 12, 2, 92, 143, 3, 133, carvedStoneXY, 'stone');
  fillBox(g, 14, 4, 93, 141, 4, 131, deckWoodFn, 'timber');
  // Broad unobstructed mossy-stone entry threshold (`x = 56..99`, `z = 132..141`)
  fillBox(g, 54, 2, 132, 101, 4, 138, mossStoneXZ, 'ashlar');
  fillBox(g, 54, 2, 139, 101, 3, zMax, ivoryStone, 'ashlar');
  // Shooting line brass inlay strip marking toes along forward deck lip (`z = 93..94`)
  fillBox(g, 20, 4, 93, 135, 4, 94, brassFn, 'brass');

  // ---------------------------------------------------------------------------
  // 2. Curved Pale-Birch & Leaf-Shingled Shooting Pavilion (z = 92..130)
  // ---------------------------------------------------------------------------
  const archZs = [96, 112, 126];
  for (let ai = 0; ai < archZs.length; ai += 1) {
    const az = archZs[ai];
    // Carved mossy stone plinths & slender pale-birch arch piers (`x = 56..99` 100% open!)
    for (const [px0, px1] of [[14, 21], [48, 54], [101, 107], [134, 141]]) {
      fillBox(g, px0 - 1, 5, az - 1, px1 + 1, 13, az + 5, carvedStoneXY, 'ashlar');
      fillBox(g, px0, 14, az, px1, 56, az + 4, birchBarkFn, 'timber');
      fillBox(g, px0 - 1, 13, az - 1, px1 + 1, 15, az + 5, brassFn, 'brass');
      if (px0 <= 21 || px0 >= 134) {
        drawHelicalVineWrap(g, (px0 + px1) * 0.5, az + 2, 14, 54, 4.1, ai * 1.5, ivyLeafFn, 0xf2e49c);
      }
    }
    // Sweeping parabolic pale-birch arch ribs spanning vault overhead (`y >= 56`)
    for (let x = 16; x <= 139; x += 1) {
      const t = Math.abs(x - cx) / 61.5;
      const archY = Math.round(58 + 34 * Math.pow(Math.max(0, 1 - t * t), 0.72));
      fillBox(g, x, archY, az, x, archY + 3, az + 4, birchBarkFn, 'timber');
    }
    // Side horizontal tie-beams & inner pointed birch brace
    fillBox(g, 16, 56, az, 54, 58, az + 4, birchBarkFn, 'timber');
    fillBox(g, 101, 56, az, 139, 58, az + 4, birchBarkFn, 'timber');
    drawBeam6(g, 52, 50, az + 1, 66, 65, az + 1, birchBarkFn, 'timber', 1, 1, 2);
    drawBeam6(g, 103, 50, az + 1, 89, 65, az + 1, birchBarkFn, 'timber', 1, 1, 2);
    // Exposed birch purlin endgrain tips
    fillBox(g, 12, 56, az + 1, 15, 58, az + 3, endgrainFn, 'endgrain');
    fillBox(g, 140, 56, az + 1, 143, 58, az + 3, endgrainFn, 'endgrain');
  }
  // Longitudinal ridge spine & side purlins locking arches rigidly
  fillBox(g, 50, 56, 92, 53, 59, 132, birchBarkFn, 'timber');
  fillBox(g, 102, 56, 92, 105, 59, 132, birchBarkFn, 'timber');
  fillBox(g, 76, 69, 96, 79, 73, 130, birchBarkFn, 'timber');
  for (const az of archZs) {
    fillBox(g, 76, 73, az, 79, 94, az + 4, birchBarkFn, 'timber');
    fillBox(g, 52, 68, az, 103, 71, az + 3, birchBarkFn, 'timber');
  }

  // Graceful curved leaf-shingled roof canopy (`z = 88..135`) with upturned elven eaves
  for (let x = 6; x <= 149; x += 1) {
    const t = Math.abs(x - cx) / 71.5;
    const sweep = Math.max(0, t - 0.7) * 15;
    const ry = Math.round(61 + 35 * Math.pow(Math.max(0, 1 - t * t), 0.76) + sweep);
    fillBox(g, x, ry, 89, x, ry + 3, 134, leafShingleFn, 'tile');
    // Draped woodland ivy & pale blossom garlands along front/range roof verges
    if (x % 9 === 0) {
      fillEllipsoid(g, x, ry - 1, 89, 3.8, 2.5, 2.5, ivyLeafFn, 'foliage');
      fillEllipsoid(g, x, ry - 1, 134, 3.8, 2.5, 2.5, ivyLeafFn, 'foliage');
      if (hash2(x, 89, 2377) > 0.5) {
        fillBox(g, x - 1, ry - 2, 87, x, ry - 1, 88, 0xf2e49c, 'foliage');
      }
    }
  }
  // Ridge cap & central glowing jade-gold spire reaching exact y = 115 (5.80m!)
  fillBox(g, 74, 96, 89, 81, 99, 134, ridgeTileFn, 'tile');
  fillBox(g, 71, 99, 106, 84, 103, 118, ridgeTileFn, 'tile');
  for (const [bx, bz] of [[72, 107], [82, 107], [72, 116], [82, 116]]) {
    fillBox(g, bx, 103, bz, bx + 1, 109, bz + 1, brassFn, 'brass');
  }
  fillBox(g, 75, 104, 109, 80, 108, 115, jadeGlowFn, 'emissive_rune');
  fillBox(g, 70, 109, 105, 85, 111, 119, ridgeTileFn, 'tile');
  fillBox(g, 75, 112, 110, 80, 113, 114, brassFn, 'brass');
  fillBox(g, 76, 114, 111, 79, 115, 113, brassFn, 'brass');

  // Overhead emerald-jade hanging shooting-gallery lanterns (`y >= 54` clear!)
  drawHangingLantern(g, 36, 56, 112, 3, ironFn, 'iron', brassFn, jadeGlowFn, 'brass');
  drawHangingLantern(g, 118, 56, 112, 3, ironFn, 'iron', brassFn, jadeGlowFn, 'brass');
  drawHangingLantern(g, 77, 69, 112, 3, ironFn, 'iron', brassFn, jadeGlowFn, 'brass');

  // ---------------------------------------------------------------------------
  // 3. Quiver Stands, Curved Elven Bow Racks & Side Wind-Pennants
  // ---------------------------------------------------------------------------
  drawQuiverStand(g, 40, 5, 101, birchBarkFn, brassFn, ironFn, silkEmerald);
  drawQuiverStand(g, 115, 5, 101, birchBarkFn, brassFn, ironFn, silkEmerald);
  drawElvenBowRack(g, 24, 5, 112, birchBarkFn, brassFn, silkEmerald);
  drawElvenBowRack(g, 130, 5, 112, birchBarkFn, brassFn, silkEmerald);
  // Subtle emerald-and-gold wind-pennant strips hung from pavilion side posts
  fillBox(g, 49, 44, 92, 52, 55, 95, silkEmerald, 'silk');
  fillBox(g, 103, 44, 92, 106, 55, 95, silkEmerald, 'silk');
  fillBox(g, 49, 42, 92, 52, 43, 95, brassFn, 'brass');
  fillBox(g, 103, 42, 92, 106, 43, 95, brassFn, 'brass');

  // ---------------------------------------------------------------------------
  // 4. Glowing Jade Range Marker Bollards Flanking Entry, Mid-Lane & Berm
  // ---------------------------------------------------------------------------
  for (const [mx, mz] of [
    [24, 132], [131, 132],
    [22, 80], [133, 80],
    [22, 56], [133, 56],
    [22, 36], [133, 36],
  ]) {
    drawJadeRangeMarker(g, mx, 4, mz, carvedStoneXY, brassFn, jadeGlowFn);
  }

  // ---------------------------------------------------------------------------
  // 5. Rear Range Safety Berm, Birch Saplings & Twin Bullseye Archery Butts
  // ---------------------------------------------------------------------------
  // Stepped earthen-and-stone crescent safety backstop berm (`z = 2..36`)
  fillBox(g, 10, 2, 10, 145, 5, 38, carvedStoneXY, 'stone');
  fillBox(g, 10, 6, 4, 145, 14, 18, soilFn, 'soil');
  fillBox(g, 12, 15, 5, 143, 24, 14, soilFn, 'soil');
  fillBox(g, 14, 25, 6, 141, 30, 12, turfFn, 'foliage');
  // Exterior rear berm stone buttresses & draped ivy clusters (clean BACK 3/4 view!)
  for (const bx of [32, 75, 118]) {
    fillBox(g, bx, 2, 3, bx + 6, 22, 6, carvedStoneXY, 'stone');
    fillEllipsoid(g, bx + 3, 22, 6, 5.2, 3.2, 3.2, ivyLeafFn, 'foliage');
  }
  for (let ix = 22; ix <= 132; ix += 14) {
    fillEllipsoid(g, ix, 26, 6, 4.2, 2.8, 2.2, ivyLeafFn, 'foliage');
  }
  // Mossy boulders & fern tufts anchoring rear berm
  for (const [bx, bz, rx] of [[24, 14, 7], [77, 13, 8], [130, 14, 7]]) {
    fillEllipsoid(g, bx, 10, bz, rx, 6.0, 5.0, carvedStoneXY, 'stone');
    fillEllipsoid(g, bx, 16, bz, rx * 0.78, 3.2, 4.0, ivyLeafFn, 'foliage');
  }
  // Timber backstop split-rail crown along rear berm crest (`z = 8..10`)
  fillBox(g, 16, 30, 8, 139, 36, 10, birchBarkFn, 'timber');
  fillBox(g, 14, 37, 7, 141, 39, 11, brassFn, 'brass');
  // Slender decorative silver-birch saplings framing outer rear berm corners
  drawBirchSapling(g, 15, 6, 16, 56, birchBarkFn, ivyLeafFn);
  drawBirchSapling(g, 140, 6, 16, 54, birchBarkFn, ivyLeafFn);

  // **Twin heroic woven-straw bullseye archery butts mounted on stout timber tripods**
  drawArcheryButtOnTripod(g, 46, 6, 28, birchBarkFn, strawFn, ivyLeafFn, ivoryStone, targetCrimson, brassFn, ironFn, silkEmerald);
  drawArcheryButtOnTripod(g, 109, 6, 28, birchBarkFn, strawFn, ivyLeafFn, ivoryStone, targetCrimson, brassFn, ironFn, silkEmerald);

  // Centered carved range score tablet & jade beacon between twin targets
  fillBox(g, 71, 6, 22, 84, 32, 27, carvedStoneXY, 'ashlar');
  fillBox(g, 73, 14, 27, 82, 28, 28, ivoryStone, 'ashlar');
  fillBox(g, 70, 33, 21, 85, 35, 28, brassFn, 'brass');
  fillBox(g, 75, 36, 23, 80, 42, 26, jadeGlowFn, 'emissive_rune');
  fillBox(g, 76, 43, 24, 79, 45, 25, brassFn, 'brass');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_shooting_deck_entry`,
      minX: -1.1,
      maxX: 1.1,
      minZ: 1.0,
      maxZ: 3.4,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_range_lane`,
      minX: -2.4,
      maxX: 2.4,
      minZ: -1.4,
      maxZ: 1.1,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'foliage',
    }),
    Object.freeze({
      id: `span_${entryId}_target_berm_terrace`,
      minX: -3.2,
      maxX: 3.2,
      minZ: -2.6,
      maxZ: -1.5,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_front_apron`,
      minX: -3.6,
      maxX: 3.6,
      minZ: 2.9,
      maxZ: 3.5,
      topY: 0.1,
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
  return finishDojoHandle(entryId, g, ctx, {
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
  name: '银镜林精灵箭术演练亭',
  nameEn: 'Silverwoods Elven Archery Range Pavilion',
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
