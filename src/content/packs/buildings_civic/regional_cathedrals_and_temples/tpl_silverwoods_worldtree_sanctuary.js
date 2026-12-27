/**
 * @file src/content/packs/buildings_civic/regional_cathedrals_and_temples/tpl_silverwoods_worldtree_sanctuary.js
 * Silverwoods Worldtree Sanctuary (`whispering_forest`, `concord_emerald_bough`).
 *
 * Sculpted at VS = 0.05m (7.40m W x 8.20m H x 6.60m D -> 148 x 164 x 132 vox):
 * - Sweeping pale-birch and living-bough vaulted woodland cathedral anchored to mossy stone dais
 * - Braided parabolic silver-birch cathedral arch ribs cradling a leaf-shingled silver-trimmed
 *   lantern spire peaking at exact 8.20m (y = 163)
 * - Unobstructed pointed silvan portal (1.60m W x 2.35m H) framed by moon-silk drapes opening
 *   onto a glowing jade-emerald sanctuary crystal heart (`emissive_rune`, 2-vox+ deep)
 * - Hanging woodland lanterns, blossom tufts, mossy root buttresses & lancet jade clerestory glass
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
  clamp,
  clearOctagon,
  drawBeam6,
  drawCurve6,
  drawHangingLantern,
  drawLancetWindowX,
  drawLancetWindowZ,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  fillOctagon,
  finishTempleHandle,
  hash2,
  isInsideArch,
  makeToneNoise,
  pinFootprintBounds,
} from './temple_helpers.js';

export const entryId = 'tpl_silverwoods_worldtree_sanctuary';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'whispering_forest';
export const CANONICAL_SUB_BIOME_ID = 'birch_sunlit_grove';
export const ATLAS_BELT_ID = 'silverwoods';
export const POLITY_ID = 'concord_emerald_bough';
export const DOOR_CLEAR_WIDTH_M = 1.6; // 32 vox unobstructed (x = 62..93)
export const DOOR_CLEAR_HEIGHT_M = 2.35; // 47 vox clear height (y = 10..56)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'tile',
  'foliage',
  'brass',
  'iron',
  'fabric',
  'silk',
  'glass',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function buildGrid() {
  // Occupied exact bounds: X = 4..151 (148 = 7.40m), Y = 0..163 (164 = 8.20m), Z = 4..135 (132 = 6.60m)
  const g = new VoxelCraftGrid(156, 170, 140, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 151;
  const zMin = 4;
  const zMax = 135;
  const cx = 78;
  const cz = 68;

  // Silvan pale-birch, mossy granite, silver trim & leaf-shingle painters
  const mossyStoneXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x767d75,
    plane: 'xz',
    blockW: 10,
    blockD: 10,
    mortarHex: 0x455243,
    variation: 0.06,
    seed: 5101,
  });
  const silverStoneXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xc9d0cb,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x909a93,
    variation: 0.05,
    seed: 5107,
  });
  const birchBark = (x, y, z) => {
    // Pale ivory-silver birch bark with subtle horizontal dark lenticel bands
    const lenticel = Math.abs(Math.sin(y * 0.55 + Math.floor(x / 6) * 2.1 + Math.floor(z / 6) * 1.7));
    if (lenticel > 0.94 && (y % 5) < 2) return 0x625d54;
    const h = hash2(x >> 2, (y + z) >> 2, 5113);
    return lerpColorHex(0xc8c0b0, 0xede7d9, h);
  };
  const endgrainFn = (x, y, z) => lerpColorHex(0x8e795e, 0xc2ab8a, hash2(x >> 1, y >> 1, 5119));
  const leafShingle = (x, y, z) => {
    const course = Math.floor(y / 3);
    const col = Math.floor((x + z + (course & 1) * 3) / 5);
    const h = hash2(col, course, 5129);
    const base = h < 0.34 ? 0x1e5c45 : h < 0.72 ? 0x2e7d58 : 0x246b50;
    return shadeColorHex(base, (course % 2 === 0) ? 0.92 : 1.07);
  };
  const canopyFoliage = makeToneNoise(0x2d753f, 0x66ad52, 5147, 2);
  const mossFn = makeToneNoise(0x386e34, 0x689e47, 5153, 2);
  // Silvery-champagne trim mapped onto canonical `brass`!
  const silverFn = (x, y, z) => {
    const b = Math.floor(y / 6) % 2 === 0 ? 0 : 0.16;
    return lerpColorHex(0xa8b6c2, 0xe8eff5, clamp(0.45 + b + 0.16 * Math.sin(x * 0.22 + z * 0.22), 0, 1));
  };
  const ironwoodFn = paint('metal', 0x303634, { variance: 0.04 });
  const runnerMoss = (x, y) => shadeColorHex(0x1f6e52, (Math.floor(y / 6) & 1) === 0 ? 0.94 : 1.06);
  const moonSilk = (x, y) => lerpColorHex(0xd4e4e2, 0xf2f7f5, clamp(0.35 + 0.35 * Math.sin(y * 0.22 + x * 0.15), 0, 1));
  const jadeGlass = (x, y) => lerpColorHex(0x6bd4a8, 0xd8fff0, 0.4 + 0.35 * Math.sin(x * 0.25 + y * 0.2));
  const jadeGlow = (x, y, z) => {
    const h = hash2(x >> 1, (y + z) >> 1, 5179);
    const t = clamp(0.3 + 0.45 * Math.sin(y * 0.25) + h * 0.25, 0, 1);
    if (t > 0.72) return 0xb8ffdf;
    if (t > 0.38) return 0x34d986;
    return 0x109454;
  };

  // ---------------------------------------------------------------------------
  // 1. Mossy Stone Dais Steps, Root Planters & Footprint Pins (y = 0..9)
  // ---------------------------------------------------------------------------
  fillBox(g, xMin + 4, 0, zMin + 4, xMax - 4, 3, zMax - 4, mossyStoneXZ, 'stone');
  fillOctagon(g, cx, cz, 4, 6, 51.0, mossyStoneXZ, 'stone');
  fillOctagon(g, cx, cz, 7, 9, 46.5, silverStoneXY, 'ashlar');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, mossyStoneXZ, 'stone');

  // Natural mossy stone garden mounds & pale woodland blossom clusters along outer edges
  for (const [mx, mz] of [[18, 22], [137, 22], [18, 114], [137, 114]]) {
    fillEllipsoid(g, mx, 3, mz, 9, 4, 9, mossFn, 'foliage');
    for (let dx = -5; dx <= 5; dx += 5) {
      fillBox(g, mx + dx, 6, mz + dx * 0.5, mx + dx + 1, 7, mz + dx * 0.5 + 1, 0xe8f5df, 'foliage');
    }
  }
  // Sweeping ceremonial front stone steps reaching exact zMax
  fillBox(g, 52, 0, 108, 103, 3, zMax, mossyStoneXZ, 'stone');
  fillBox(g, 55, 4, 108, 100, 6, 129, silverStoneXY, 'ashlar');
  fillBox(g, 58, 7, 108, 97, 9, 123, silverStoneXY, 'ashlar');
  // Twin carved birch-and-silver sanctuary entrance lantern bollards
  for (const bx of [48, 107]) {
    fillBox(g, bx - 3, 0, 126, bx + 2, 12, 132, mossyStoneXZ, 'stone');
    fillBox(g, bx - 2, 13, 127, bx + 1, 20, 131, birchBark, 'timber');
    fillBox(g, bx - 2, 21, 127, bx + 1, 22, 131, silverFn, 'brass');
    fillBox(g, bx - 1, 23, 128, bx, 27, 130, jadeGlow, 'emissive_rune');
    fillBox(g, bx - 2, 28, 127, bx + 1, 29, 131, silverFn, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 2. Central Mossy Dais & Glowing Jade-Emerald Sanctuary Crystal Heart!
  // ---------------------------------------------------------------------------
  // Interior forest-emerald woven runner (2-vox deep y=8..9 -> survives LOD1!)
  fillBox(g, cx - 6, 8, 68, cx + 5, 9, 122, runnerMoss, 'fabric');
  fillBox(g, cx - 7, 8, 68, cx - 7, 9, 122, silverFn, 'brass');
  fillBox(g, cx + 6, 8, 68, cx + 6, 9, 122, silverFn, 'brass');

  // Curved semi-enclosed silver-stone rear apse sanctuary wall (z = 16..62)
  fillOctagon(g, cx, 58, 10, 48, 43.0, silverStoneXY, 'ashlar', 36.0);
  // Clear front half so sweeping vaulted birch ribs form airy open-sided nave!
  g.clearBox(26, 10, 56, 129, 50, 110);
  // Keep rear apse hollow inside
  clearOctagon(g, cx, 58, 10, 49, 35.8);
  // Mossy trim rings around apse
  fillOctagon(g, cx, 58, 10, 14, 44.0, mossyStoneXZ, 'stone', 36.0);
  fillOctagon(g, cx, 58, 45, 48, 44.0, silverFn, 'brass', 35.5);

  // Rear apse stained-glass jade clerestory lancets (2-vox deep `emissive_rune`)
  const winOpts = {
    frameFn: birchBark,
    sillFn: silverStoneXY,
    glassFn: jadeGlass,
    glowFn: jadeGlow,
    sillMat: 'ashlar',
    frameMat: 'timber',
    pointed: true,
    depth: 4,
    trimFn: silverFn,
    trimMat: 'brass',
  };
  drawLancetWindowZ(g, cx - 6, cx + 5, 19, 41, 15, -1, { ...winOpts, depth: 5 });
  drawLancetWindowX(g, 42, 51, 19, 40, cx - 43, -1, { ...winOpts, depth: 5 });
  drawLancetWindowX(g, 42, 51, 19, 40, cx + 43, +1, { ...winOpts, depth: 5 });

  // Elevated mossy stone dais cradling the radiant JADE-EMERALD CRYSTAL HEART!
  fillCylinder(g, cx, 58, 10, 13, 15.0, mossyStoneXZ, 'stone');
  fillCylinder(g, cx, 58, 14, 17, 11.5, silverStoneXY, 'ashlar');
  fillCylinder(g, cx, 58, 18, 19, 9.0, mossFn, 'foliage');
  fillCylinder(g, cx, 58, 18, 19, 6.2, silverFn, 'brass');
  // Four braided silver-birch cradle roots embracing the floating-looking crystal heart (100% 6-connected!)
  for (let i = 0; i < 4; i += 1) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const bx = Math.round(cx + Math.cos(ang) * 8.0);
    const bz = Math.round(58 + Math.sin(ang) * 8.0);
    const mx = Math.round(cx + Math.cos(ang) * 5.0);
    const mz = Math.round(58 + Math.sin(ang) * 5.0);
    drawCurve6(
      g,
      [[bx, 18, bz], [mx, 30, mz], [cx, 38, 58]],
      birchBark,
      'timber',
      1,
      1,
      1
    );
    drawBeam6(g, bx, 19, bz, mx, 31, mz, silverFn, 'brass', 0, 1, 0);
  }
  // Towering faceted jade-emerald crystal heart (y = 20..56, 2-vox+ deep `emissive_rune`!)
  for (let y = 20; y <= 56; y += 1) {
    const t = (y - 20) / 36;
    const r = t < 0.35
      ? 2.4 + (t / 0.35) * 4.4
      : Math.max(1.8, 6.8 * (1 - (t - 0.35) / 0.65));
    const ir = Math.ceil(r);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > r * 1.25) continue;
        const isEdge = Math.abs(dx) + Math.abs(dz) > r * 0.92;
        g.set(
          cx + dx,
          y,
          58 + dz,
          isEdge ? jadeGlass(cx + dx, y) : jadeGlow(cx + dx, y, 58 + dz),
          isEdge ? 'glass' : 'emissive_rune'
        );
      }
    }
  }
  // Bright diamond inner jade heart core ensuring vivid LOD1 glow!
  fillBox(g, cx - 2, 30, 56, cx + 1, 44, 59, jadeGlow, 'emissive_rune');
  fillBox(g, cx - 1, 34, 57, cx, 40, 58, 0xd8fff0, 'emissive_rune');

  // ---------------------------------------------------------------------------
  // 3. Sweeping Braided Pale-Birch Vaulted Cathedral Ribs & Flying Root Buttresses
  // ---------------------------------------------------------------------------
  const ribZList = [34, 52, 70, 88, 106];
  for (const rz of ribZList) {
    for (const side of [-1, +1]) {
      const baseX = cx + side * 48;
      const shoulderX = cx + side * 34;
      const upperX = cx + side * 16;
      // Wide gnarled root buttress foot planted solidly to y = 0!
      fillBox(g, baseX - 3, 0, rz - 3, baseX + 3, 12, rz + 3, birchBark, 'timber');
      fillBox(g, baseX - 2, 0, rz + 3, baseX + 2, 5, rz + 4, endgrainFn, 'endgrain');
      // Primary sweeping vaulted birch cathedral arch rib rising gracefully to ridge apex!
      drawCurve6(
        g,
        [
          [baseX, 8, rz - 1],
          [shoulderX + side * 8, 34, rz - 1],
          [shoulderX, 62, rz - 1],
          [upperX, 86, rz - 1],
          [cx - 1, 104, rz - 1],
        ],
        birchBark,
        'timber',
        2,
        2,
        2
      );
      // Secondary braided inner silver-trimmed rib curving asymmetrically for woven bough look
      drawCurve6(
        g,
        [
          [baseX - side * 4, 10, rz + 1],
          [shoulderX + side * 4, 42, rz - 2],
          [shoulderX - side * 4, 70, rz + 1],
          [upperX - side * 2, 90, rz - 1],
          [cx - 1, 102, rz - 1],
        ],
        silverFn,
        'brass',
        1,
        1,
        1
      );
      // Lush emerald vine cluster draped over outer rib shoulders
      fillEllipsoid(g, baseX + side * 1, 20, rz, 4, 4, 4, canopyFoliage, 'foliage');
    }
  }
  // Longitudinal ridge spine beam linking all 5 vaulted arch ribs into one cathedral spine!
  fillBox(g, cx - 3, 100, 30, cx + 2, 106, 110, birchBark, 'timber');
  fillBox(g, cx - 2, 106, 28, cx + 1, 108, 112, silverFn, 'brass');
  // Delicate hanging moon-silk sanctuary drapes suspended beneath interior ribs
  for (const rz of [52, 88]) {
    for (const side of [-1, +1]) {
      const dx = cx + side * 26;
      fillBox(g, dx - 1, 32, rz - 1, dx + 1, 70, rz + 1, moonSilk, 'silk');
      fillBox(g, dx - 1, 31, rz - 1, dx + 1, 32, rz + 1, silverFn, 'brass');
      // Ground slender birch silk-tie column down to floor? Wait: ensure silk connects up into rib!
      // At x = cx ± 26, rib passes around y = 70..74, so fill up to 76 for rock-solid 6-connectivity!
      fillBox(g, dx - 1, 70, rz - 1, dx + 1, 76, rz + 1, silverFn, 'brass');
    }
  }
  // Suspended ironwood & jade sanctuary lanterns right inside nave vault
  drawHangingLantern(g, cx - 1, 99, 92, 22, ironwoodFn, 'iron', silverFn, jadeGlow);

  // ---------------------------------------------------------------------------
  // 4. Sweeping Leaf-Shingled Cathedral Roof Shell & Living Canopy Eaves
  // ---------------------------------------------------------------------------
  // Curved ogive leaf-shingled roof slopes leaving front & rear pointed arch ends open!
  for (let i = 0; i <= 42; i += 1) {
    const t = i / 42;
    const ry = 54 + i;
    const hw = Math.max(2, Math.round(44 * Math.pow(1 - t, 0.88)));
    // Thick overlapping leaf-shingle slope shell
    fillBox(g, cx - hw - 3, ry, 28, cx - hw + 1, ry + 1, 110, leafShingle, 'tile');
    fillBox(g, cx + hw - 2, ry, 28, cx + hw + 2, ry + 1, 110, leafShingle, 'tile');
    // Outer silvery-trimmed verge bargeboard along front gable rake
    fillBox(g, cx - hw - 3, ry, 108, cx - hw, ry + 1, 111, silverFn, 'brass');
    fillBox(g, cx + hw - 1, ry, 108, cx + hw + 2, ry + 1, 111, silverFn, 'brass');
    // Organic living moss/bough clumps crowning roof eaves at staggered intervals
    if (i % 7 === 0 && i < 28) {
      for (let z = 34; z <= 104; z += 18) {
        fillEllipsoid(g, cx - hw - 2, ry + 1, z, 4, 3, 5, canopyFoliage, 'foliage');
        fillEllipsoid(g, cx + hw + 1, ry + 1, z, 4, 3, 5, canopyFoliage, 'foliage');
      }
    }
  }
  // Rear vaulted stained-glass gable tympanum filling above rear apse wall
  for (let y = 48; y <= 96; y += 1) {
    const hw = Math.max(0, Math.round(38 * Math.pow(1 - (y - 48) / 50, 0.88)));
    fillBox(g, cx - hw, y, 28, cx + hw - 1, y, 31, silverStoneXY, 'ashlar');
  }
  drawLancetWindowZ(g, cx - 8, cx + 7, 54, 86, 28, -1, winOpts);

  // ---------------------------------------------------------------------------
  // 5. Front Braided Woodland Portal Arch (Unobstructed x = 62..93 -> 1.60m W!)
  // ---------------------------------------------------------------------------
  // Twin soaring front guardian birch trunks framing doorway with draping bough canopies
  for (const side of [-1, +1]) {
    const tx = cx + side * 22;
    fillBox(g, tx - 3, 0, 104, tx + 3, 58, 112, birchBark, 'timber');
    fillBox(g, tx - 4, 10, 103, tx + 4, 15, 113, mossyStoneXZ, 'stone');
    fillBox(g, tx - 3, 54, 103, tx + 3, 56, 113, silverFn, 'brass');
    // Asymmetric cascading leafy bough garlands hugging arch flank instead of flat cap
    fillEllipsoid(g, tx + side * 3, 59, 108, 7, 4, 5, canopyFoliage, 'foliage');
    fillEllipsoid(g, tx + side * 8, 53, 108, 5, 4, 4, canopyFoliage, 'foliage');
    fillEllipsoid(g, tx - side * 2, 62, 108, 4, 3, 4, canopyFoliage, 'foliage');
    // Delicate upper moon-silk valance flanks outside portal width
    fillBox(g, tx + side * -5, 18, 105, tx + side * -4, 48, 108, moonSilk, 'silk');
  }
  // Upper pointed birch portal tympanum frame with glowing traced emerald leaf-oculus
  for (let y = 57; y <= 92; y += 1) {
    const hw = Math.max(0, Math.round(28 * Math.pow(1 - (y - 57) / 36, 0.9)));
    for (let x = cx - hw; x <= cx + hw - 1; x += 1) {
      const dx = x - cx;
      const dy = y - 68;
      const dist = Math.hypot(dx, dy);
      if (dist <= 8.5) {
        const ang = Math.atan2(dy, dx);
        const petal = Math.abs(Math.sin(ang * 4));
        const col = dist < 2.6 ? 0xd8fff0 : (petal > 0.5 ? 0x34d986 : 0x0e7f48);
        g.set(x, y, 107, col, 'emissive_rune');
        g.set(x, y, 108, col, 'emissive_rune');
        if (dist >= 6.8) g.set(x, y, 109, jadeGlass(x, y), 'glass');
      } else {
        const isTrim = Math.abs(x - cx) >= hw - 2 || Math.abs(dist - 9.5) < 1.3;
        fillBox(g, x, y, 106, x, y, 109, isTrim ? silverFn : birchBark, isTrim ? 'brass' : 'timber');
      }
    }
  }
  // Silver 8-spoke elven leaf-star tracery across front emerald oculus
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    drawBeam6(
      g,
      cx,
      68,
      109,
      Math.round(cx + Math.cos(ang) * 8.2),
      Math.round(68 + Math.sin(ang) * 8.2),
      109,
      silverFn,
      'brass',
      0,
      0,
      0
    );
  }
  fillBox(g, cx - 1, 67, 109, cx + 1, 69, 110, silverFn, 'brass');
  g.set(cx, 68, 110, 0xd8fff0, 'emissive_rune');
  // Strictly clear unobstructed pointed woodland portal straight onto crystal heart!
  for (let y = 10; y <= 56; y += 1) {
    for (let x = 62; x <= 93; x += 1) {
      if (y > 43 && !isInsideArch(x, y, cx - 0.5, 16.0, 43, 56, true)) continue;
      g.clearBox(x, y, 92, x, y, zMax);
    }
  }
  // Guarantee full rectangular clearance x=62..93 up to y=50
  g.clearBox(62, 10, 92, 93, 50, zMax);
  // Restore front steps & 2-vox deep emerald runner strictly below y = 10 (survives LOD1!)
  fillBox(g, 58, 7, 108, 97, 9, 123, silverStoneXY, 'ashlar');
  fillBox(g, 55, 4, 108, 100, 6, 129, silverStoneXY, 'ashlar');
  fillBox(g, 52, 0, 108, 103, 3, zMax, mossyStoneXZ, 'stone');
  fillBox(g, cx - 6, 8, 92, cx + 5, 9, 122, runnerMoss, 'fabric');
  fillBox(g, cx - 7, 8, 92, cx - 7, 9, 122, silverFn, 'brass');
  fillBox(g, cx + 6, 8, 92, cx + 6, 9, 122, silverFn, 'brass');

  // ---------------------------------------------------------------------------
  // 6. Leaf-Shingled Silver-Trimmed Lantern Spire (Exact y = 163 -> 8.20m H!)
  // ---------------------------------------------------------------------------
  const spZ = 62;
  // Grounded open birch-and-silver lantern drum rising from cathedral rib crossing
  fillOctagon(g, cx, spZ, 94, 104, 15.0, birchBark, 'timber', 9.0);
  fillOctagon(g, cx, spZ, 96, 99, 16.0, silverFn, 'brass', 9.5);
  // Open 8-column lantern gallery cradling glowing jade sanctuary beacon core!
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    const px = Math.round(cx + Math.cos(ang) * 12.0);
    const pz = Math.round(spZ + Math.sin(ang) * 12.0);
    fillBox(g, px - 1, 105, pz - 1, px + 1, 122, pz + 1, birchBark, 'timber');
    fillBox(g, px - 1, 112, pz - 1, px + 1, 114, pz + 1, silverFn, 'brass');
  }
  // Tall glowing vertical jade spire heart (2x2+ thick, grounded solidly at y = 100!)
  fillCylinder(g, cx, spZ, 100, 122, 4.5, jadeGlow, 'emissive_rune');
  fillCylinder(g, cx, spZ, 106, 118, 5.5, jadeGlass, 'glass', 4.6);

  // Two-tier sweeping leaf-shingled silver-trimmed lantern spire roof (y = 123..154)
  fillOctagon(g, cx, spZ, 123, 124, 16.5, silverFn, 'brass');
  for (let i = 0; i <= 14; i += 1) {
    const r = Math.max(4.5, 16.2 * Math.pow(1 - i / 16, 0.92));
    fillOctagon(g, cx, spZ, 125 + i, 125 + i, r, leafShingle, 'tile');
    if (i % 4 === 0 && i < 10) {
      fillOctagon(g, cx, spZ, 125 + i, 126 + i, r + 1.0, canopyFoliage, 'foliage', r - 1.5);
    }
  }
  fillOctagon(g, cx, spZ, 139, 140, 9.5, silverFn, 'brass');
  for (let i = 0; i <= 14; i += 1) {
    const r = Math.max(1.8, 8.8 * Math.pow(1 - i / 15, 1.06));
    fillOctagon(g, cx, spZ, 141 + i, 141 + i, r, leafShingle, 'tile');
    if (i % 2 === 0 && r > 2.8) {
      const rp = Math.round(r);
      fillBox(g, cx - rp, 141 + i, spZ, cx - rp + 1, 141 + i, spZ + 1, silverFn, 'brass');
      fillBox(g, cx + rp - 1, 141 + i, spZ, cx + rp, 141 + i, spZ + 1, silverFn, 'brass');
    }
  }
  // Exact 2x2 even-aligned silver leaf-and-star finial peaking at y = 163 (8.20m H!)
  fillBox(g, cx, 155, spZ, cx + 1, 163, spZ + 1, silverFn, 'brass');
  fillBox(g, cx - 4, 158, spZ, cx + 5, 159, spZ + 1, silverFn, 'brass');
  fillBox(g, cx, 158, spZ - 4, cx + 1, 159, spZ + 5, silverFn, 'brass');
  fillBox(g, cx - 1, 157, spZ - 1, cx + 2, 160, spZ + 2, jadeGlow, 'emissive_rune');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_moss_dais`,
      minX: -3.5,
      maxX: 3.5,
      minZ: -3.1,
      maxZ: 3.1,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_entry_steps`,
      minX: -1.4,
      maxX: 1.4,
      minZ: 1.85,
      maxZ: 2.75,
      topY: 0.5,
      bottomY: 0.2,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_sanctuary_floor`,
      minX: -2.4,
      maxX: 2.4,
      minZ: -2.1,
      maxZ: 1.85,
      topY: 0.5,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_crystal_heart_dais`,
      minX: -0.75,
      maxX: 0.75,
      minZ: -1.2,
      maxZ: 0.2,
      topY: 1.0,
      bottomY: 0.5,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'foliage',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishTempleHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.12,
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
  name: '银林世界树圣堂',
  nameEn: 'Silverwoods Worldtree Sanctuary',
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
