/**
 * @file src/content/packs/buildings_civic/regional_taverns_and_inns/inn_alpine_frostpine_hotcider_lodge.js
 * Alpine Frostpine Hot-Cider Lodge (`alpine_snowpeak`, `marches_ironthorn`).
 *
 * Sculpted at VS = 0.05m (7.20m W x 6.20m D x 5.80m H):
 * - Battered mountain-granite foundation apron framed by organic wind-packed snowdrifts
 * - Interlocked horizontal honey-larch log walls with protruding notched corner tails
 *   exposing pale cut `endgrain` rings
 * - Honest 24-vox wide (1.20m) x 40-vox (2.00m) arched plank double-doorway opening into
 *   a warmly lit lodge taproom with oak bar & flickering hearth glow
 * - Sheltered snow-draped front timber porch with stone plinth posts, knee braces,
 *   hanging iron lantern, wool-plaid lodge bench & hot-cider barrel on trestle
 * - Hanging bronze antler signboard suspended from forged-iron scroll bracket
 * - Massive tapering granite chimney flue rising cleanly to exact 5.80m with spark hood
 * - Warm glowing arched hearth windows (`emissive_rune`), deep overhanging snow-laden
 *   cedar gable roof, exposed purlins, hanging ice icicles & stacked endgrain firewood bay
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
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
  clamp01,
  drawBarrel,
  drawBeam6,
  drawHorizontalBarrelX,
  drawLantern,
  drawLine6,
  drawWindowXY,
  drawWindowZY,
  finishTavernHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './tavern_helpers.js';

export const entryId = 'inn_alpine_frostpine_hotcider_lodge';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'alpine_snowpeak';
export const ATLAS_BELT_ID = 'white_horn_range';
export const POLITY_ID = 'marches_ironthorn';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'tile',
  'iron',
  'brass',
  'fabric',
  'glass',
  'emissive_rune',
  'snow',
  'ice',
]);

function buildGrid() {
  // Exact occupied target: X = 4..147 (144 vox = 7.20m), Z = 4..127 (124 vox = 6.20m), Y = 0..115 (116 vox = 5.80m)
  const dimX = 152;
  const dimY = 120;
  const dimZ = 132;
  const xMin = 4;
  const xMax = 147;
  const zMin = 4;
  const zMax = 127;
  const cx = 76;
  const cz = 66;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Alpine granite, warm honey larch, deep dark pine, snow, ice & bronze painters
  const graniteXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x6c737c,
    plane: 'xy',
    courseH: 5,
    blockW: 10,
    mortarHex: 0x3b4048,
    variation: 0.08,
    seed: 307,
  });
  const graniteZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x646b74,
    plane: 'zy',
    courseH: 5,
    blockW: 10,
    mortarHex: 0x363b42,
    variation: 0.08,
    seed: 311,
  });
  const graniteXZ = paint('ashlar', 0x7b828b, { plane: 'xz', blockW: 9, blockD: 9, mortar: true, variance: 0.07 });
  const roughGranite = (x, y, z) => {
    const n = hash3(x >> 1, y >> 1, z >> 1, 317);
    return n > 0.65 ? 0x7e858f : n > 0.32 ? 0x5d646d : 0x484e57;
  };
  const quoinStone = paint('ashlar', 0x89909a, { plane: 'xy', courseH: 5, blockW: 9, mortar: true, variance: 0.05 });

  // Horizontal rounded honey-larch logs with crisp chinking seams every 4 voxels
  const larchLogXY = (x, y, z) => {
    const row = Math.floor(y / 4);
    const localY = y % 4;
    const base = lerpColorHex(0x744726, 0x9c6738, hash2(row, Math.floor(x / 18), 331));
    if (localY === 0) return shadeColorHex(base, 0.72);
    if (localY === 2) return shadeColorHex(base, 1.07);
    return base;
  };
  const larchLogZY = (x, y, z) => {
    const row = Math.floor(y / 4);
    const localY = y % 4;
    const base = lerpColorHex(0x6c4223, 0x925f34, hash2(row, Math.floor(z / 18), 337));
    if (localY === 0) return shadeColorHex(base, 0.72);
    if (localY === 2) return shadeColorHex(base, 1.07);
    return base;
  };
  const darkPine = paint('timber', 0x452c1a, { plane: 'xy', plankW: 3, plankLen: 20, variance: 0.06 });
  const ciderOak = paint('timber', 0x6f4627, { plane: 'xy', plankW: 2, plankLen: 14, variance: 0.07 });
  const paleEndgrain = (x, y, z) => {
    const ring = ((Math.floor(x) + Math.floor(y) + Math.floor(z)) & 1) === 0;
    return ring ? 0xc8a372 : 0x9e7548;
  };
  const forestShutter = (x, y, z) => shadeColorHex(0x28543d, (y % 3 === 0) ? 0.85 : 1.05);
  const cedarShake = paint('tile', 0x46352d, { plane: 'xz', blockW: 6, blockD: 5, variance: 0.07 });
  const snowPalette = [0xd4e2f0, 0xe1ebf4, 0xecf3f9, 0xf3f7fb];
  const snowPaint = (x, y, z) => {
    const w = 0.5 + 0.5 * Math.sin(Math.floor(x / 4) * 0.42 + Math.cos(Math.floor(z / 4) * 0.36) * 1.1);
    return snowPalette[Math.min(snowPalette.length - 1, Math.floor(w * snowPalette.length))];
  };
  const iciclePaint = (x, y, z) => ((x + y) & 1) === 0 ? 0xb4dcf2 : 0x80b9d9;
  const ironPaint = paint('metal', 0x2c3139, { variance: 0.06 });
  const bronzePaint = (x, y, z) => {
    const s = 0.5 + 0.5 * Math.sin(x * 0.24 + y * 0.28 + z * 0.22);
    return lerpColorHex(0x9a6d32, 0xd4a44d, s * 0.72 + 0.2);
  };
  const woolPlaid = (x, y, z) => {
    const sx = Math.floor(x / 3) % 3;
    const sz = Math.floor(z / 3) % 3;
    if (sx === 0 || sz === 0) return 0xa62f28;
    if (sx === 1) return 0xe2d5be;
    return 0x7d201c;
  };
  const warmGlass = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf6e8c8 : 0xe2c794;
  const hearthGlow = (x, y, z) => {
    const w = Math.sin(x * 0.35 + y * 0.45) * 0.5 + 0.5;
    return w > 0.65 ? 0xffe48e : 0xffa633;
  };

  // Core lodge coordinates
  const floorY = 5; // 0.30m walkable stone floor
  const cX0 = 28;
  const cX1 = 122;
  const cZ0 = 22;
  const cZ1 = 88;
  const baseTopY = 23;
  const plateY = 66;
  const roofCenterZ = 55;
  const ridgeY = 102;

  // ---------------------------------------------------------------------------
  // 1. Mountain-Granite Apron, Snowdrifts & Wide Front Porch Approach (y = 0..5)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const inCabin = x >= cX0 - 4 && x <= cX1 + 4 && z >= cZ0 - 4 && z <= cZ1 + 4;
      const inPorch = x >= 28 && x <= 122 && z >= cZ1 && z <= 116;
      const inWoodShed = x >= cX1 && x <= 142 && z >= 28 && z <= 82;
      const inSteps = x >= 56 && x <= 96 && z >= 116 && z <= zMax;
      const ex = Math.min(x - xMin, xMax - x);
      const ez = Math.min(z - zMin, zMax - z);
      if (ex + ez < 10) continue;

      if (inCabin || inPorch || inWoodShed) {
        g.box(x, 0, z, x, floorY, z, inPorch ? graniteXZ : roughGranite, inPorch ? 'ashlar' : 'stone');
      } else if (inSteps) {
        const sy = z <= 121 ? 3 : z <= 125 ? 1 : 0;
        g.box(x, 0, z, x, sy, z, graniteXZ, 'ashlar');
      } else {
        const dist = Math.hypot(
          Math.max(0, cX0 - 4 - x, x - (cX1 + 4)),
          Math.max(0, cZ0 - 4 - z, z - 116)
        );
        const h = Math.round(clamp01(1 - dist / 22) * 8 + 1.5 * Math.sin(x * 0.14 + z * 0.13));
        g.set(x, 0, z, roughGranite(x, 0, z), 'stone');
        if (h >= 1) g.box(x, 1, z, x, h, z, snowPaint, 'snow');
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, roughGranite, 'stone');
  g.box(xMin, 0, 38, 16, 4, 78, snowPaint, 'snow');
  g.box(134, 0, 36, xMax, 3, 76, graniteXZ, 'stone');
  g.box(52, 0, zMin, 98, 4, 18, snowPaint, 'snow');
  g.box(56, 0, 123, 96, 2, zMax, graniteXZ, 'ashlar');

  // ---------------------------------------------------------------------------
  // 2. Granite Lower Walls & Interlocked Honey-Larch Log Body (y = 6..66)
  // ---------------------------------------------------------------------------
  for (let y = floorY + 1; y <= baseTopY; y += 1) {
    for (let x = cX0; x <= cX1; x += 1) {
      g.box(x, y, cZ0, x, y, cZ0 + 3, graniteXY, 'stone');
      g.box(x, y, cZ1 - 3, x, y, cZ1, graniteXY, 'stone');
    }
    for (let z = cZ0; z <= cZ1; z += 1) {
      g.box(cX0, y, z, cX0 + 3, y, z, graniteZY, 'stone');
      g.box(cX1 - 3, y, z, cX1, y, z, graniteZY, 'stone');
    }
  }
  g.box(cX0 - 1, baseTopY - 1, cZ0 - 1, cX1 + 1, baseTopY, cZ1 + 1, quoinStone, 'ashlar');
  // Interlocked larch logs
  for (let y = baseTopY + 1; y <= plateY; y += 1) {
    for (let x = cX0; x <= cX1; x += 1) {
      g.box(x, y, cZ0, x, y, cZ0 + 3, larchLogXY, 'timber');
      g.box(x, y, cZ1 - 3, x, y, cZ1, larchLogXY, 'timber');
    }
    for (let z = cZ0; z <= cZ1; z += 1) {
      g.box(cX0, y, z, cX0 + 3, y, z, larchLogZY, 'timber');
      g.box(cX1 - 3, y, z, cX1, y, z, larchLogZY, 'timber');
    }
  }
  // Protruding saddle-notched corner log ends exposing crisp pale endgrain!
  for (const [bx, sx] of [[cX0, -1], [cX1, 1]]) {
    for (const [bz, sz] of [[cZ0, -1], [cZ1, 1]]) {
      for (let y = baseTopY + 2; y <= plateY - 2; y += 4) {
        // X-projecting log tail
        const lx0 = Math.min(bx, bx + sx * 5);
        const lx1 = Math.max(bx, bx + sx * 5);
        g.box(lx0, y, bz - 1, lx1, y + 2, bz + 1, larchLogXY, 'timber');
        g.box(bx + sx * 5, y, bz - 1, bx + sx * 5, y + 2, bz + 1, paleEndgrain, 'endgrain');
        // Z-projecting log tail (staggered by 2 vox!)
        const ly2 = Math.min(plateY - 2, y + 2);
        const lz0 = Math.min(bz, bz + sz * 5);
        const lz1 = Math.max(bz, bz + sz * 5);
        g.box(bx - 1, ly2, lz0, bx + 1, ly2 + 1, lz1, larchLogZY, 'timber');
        g.box(bx - 1, ly2, bz + sz * 5, bx + 1, ly2 + 1, bz + sz * 5, paleEndgrain, 'endgrain');
      }
    }
  }

  // Interior lodge floor, visible counter & grounded glowing hearth backdrop
  g.box(cX0 + 4, floorY, cZ0 + 4, cX1 - 4, floorY, cZ1 - 4, graniteXZ, 'ashlar');
  g.box(58, floorY + 1, 52, 94, floorY + 13, 59, ciderOak, 'timber');
  g.box(56, floorY + 14, 50, 96, floorY + 15, 61, darkPine, 'timber');
  g.box(60, floorY + 1, 46, 92, 41, 48, darkPine, 'timber');
  g.box(62, floorY + 16, 47, 90, 39, 49, hearthGlow, 'emissive_rune');

  // Honest 24-vox wide (1.20m) x 40-vox (2.00m) arched lodge double-doorway (+Z)
  const dHalf = 12; // 64..87
  const dSpring = 34;
  const dTop = 45;
  for (let y = floorY + 1; y <= dTop; y += 1) {
    for (let x = cx - dHalf; x < cx + dHalf; x += 1) {
      if (y > dSpring) {
        const dx = x - (cx - 0.5);
        const dy = y - dSpring;
        if (dx * dx + dy * dy > dHalf * dHalf) continue;
      }
      g.clearBox(x, y, cZ1 - 6, x, y, cZ1 + 2);
    }
  }
  for (let y = floorY + 1; y <= dTop + 3; y += 1) {
    for (let x = cx - dHalf - 4; x < cx + dHalf + 4; x += 1) {
      if (y <= dSpring) {
        if (x < cx - dHalf || x >= cx + dHalf) {
          g.box(x, y, cZ1 - 2, x, y, cZ1 + 2, darkPine, 'timber');
        }
      } else {
        const d = Math.hypot(x - (cx - 0.5), y - dSpring);
        if (d >= dHalf - 0.1 && d <= dHalf + 3.2) {
          g.box(x, y, cZ1 - 2, x, y, cZ1 + 2, quoinStone, 'ashlar');
        }
      }
    }
  }
  // Open thick plank door leaves swung neatly inside
  for (const [dx0, dx1] of [[cx - dHalf, cx - dHalf + 1], [cx + dHalf - 2, cx + dHalf - 1]]) {
    g.box(dx0, floorY + 1, cZ1 - 12, dx1, dSpring + 2, cZ1 - 2, ciderOak, 'timber');
    g.box(dx0, 16, cZ1 - 12, dx1, 18, cZ1 - 2, ironPaint, 'iron');
    g.box(dx0, 30, cZ1 - 12, dx1, 32, cZ1 - 2, ironPaint, 'iron');
  }

  // Honest 20-vox rear service doorway (-Z)
  g.clearBox(cx - 10, floorY + 1, cZ0 - 2, cx + 9, 40, cZ0 + 5);
  g.box(cx - 12, floorY + 1, cZ0 - 2, cx - 11, 41, cZ0 + 1, darkPine, 'timber');
  g.box(cx + 10, floorY + 1, cZ0 - 2, cx + 11, 41, cZ0 + 1, darkPine, 'timber');
  g.box(cx - 13, 41, cZ0 - 2, cx + 12, 43, cZ0 + 2, quoinStone, 'ashlar');
  g.box(cx - 10, floorY + 1, cZ0 + 4, cx + 9, 40, cZ0 + 5, ciderOak, 'timber');

  // Warm glowing arched hearth windows across all elevations
  for (const wx of [46, 106]) {
    drawWindowXY(g, wx, 24, cZ1, 1, 7, 17, {
      frameFn: darkPine,
      sillFn: quoinStone,
      glowFn: hearthGlow,
      glassCol: warmGlass,
      shutterFn: forestShutter,
      arched: true,
    });
    drawWindowXY(g, wx, 24, cZ0, -1, 7, 17, {
      frameFn: darkPine,
      sillFn: quoinStone,
      glowFn: hearthGlow,
      glassCol: warmGlass,
      shutterFn: forestShutter,
      arched: true,
    });
  }
  drawWindowZY(g, cX1, 1, 27, 74, 6, 16, {
    frameFn: darkPine,
    sillFn: quoinStone,
    glowFn: hearthGlow,
    glassCol: warmGlass,
    shutterFn: forestShutter,
    arched: true,
  });
  drawWindowZY(g, cX0, -1, 27, 76, 6, 14, {
    frameFn: darkPine,
    sillFn: quoinStone,
    glowFn: hearthGlow,
    glassCol: warmGlass,
    shutterFn: forestShutter,
  });

  // ---------------------------------------------------------------------------
  // 3. Sheltered Timber Snow-Porch (+Z), Bench, Hot-Cider Barrel & Antler Sign
  // ---------------------------------------------------------------------------
  const porchZ = 114;
  for (const px of [30, 56, 96, 120]) {
    g.box(px - 3, floorY + 1, porchZ - 3, px + 3, floorY + 8, porchZ + 3, quoinStone, 'ashlar');
    g.box(px - 2, floorY + 8, porchZ - 2, px + 2, 46, porchZ + 2, darkPine, 'timber');
    g.box(px - 3, 41, porchZ - 3, px + 3, 43, porchZ + 3, ironPaint, 'iron');
    drawLine6(g, px, 36, porchZ, px, 45, cZ1 + 5, darkPine, 'timber', 1.0);
  }
  g.box(28, 44, porchZ - 2, 122, 48, porchZ + 2, darkPine, 'timber');
  // Sloped snow-laden timber lean-to porch roof
  for (let z = cZ1 - 2; z <= porchZ + 4; z += 1) {
    const t = (z - (cZ1 - 2)) / (porchZ + 4 - (cZ1 - 2));
    const py = Math.round(58 - t * 12);
    g.box(25, py - 2, z, 125, py - 1, z, darkPine, 'timber');
    g.box(25, py, z, 125, py + 1, z, cedarShake, 'tile');
    // Thick pillowed snow blanket clinging onto porch roof
    const sH = 1 + (hash2(Math.floor(z / 2), 11, 353) > 0.35 ? 1 : 0);
    g.box(25, py + 2, z, 125, py + 2 + sH, z, snowPaint, 'snow');
  }
  // Short icicles hanging cleanly from porch eave front edge (6-connected!)
  for (let ix = 32; ix <= 118; ix += 14) {
    const len = 3 + ((ix / 14) % 2) * 2;
    g.box(ix, 45 - len, porchZ + 4, ix + 1, 46, porchZ + 4, iciclePaint, 'ice');
  }
  // Hanging wrought-iron porch lanterns flanking entrance
  for (const lx of [60, 92]) {
    drawBeam6(g, lx, 44, porchZ + 1, lx, 38, porchZ + 1, ironPaint, 'iron', 0, 0, 0);
    drawLine6(g, lx, 45, porchZ, lx, 39, porchZ, ironPaint, 'iron', 0.65);
    drawLantern(g, lx, 31, porchZ, ironPaint, 'iron', hearthGlow, warmGlass, 2, 6);
  }
  // Carved lodge resting bench with backrest & warm crimson-ivory wool plaid blanket
  g.box(34, floorY + 1, 98, 37, floorY + 9, 108, darkPine, 'timber');
  g.box(50, floorY + 1, 98, 53, floorY + 9, 108, darkPine, 'timber');
  g.box(32, floorY + 9, 97, 55, floorY + 11, 109, ciderOak, 'timber');
  g.box(32, floorY + 11, 97, 55, floorY + 19, 99, darkPine, 'timber');
  g.box(36, floorY + 11, 99, 48, floorY + 12, 110, woolPlaid, 'fabric');
  // Hot-cider oak cask on trestle chocks + upright barrel on porch right
  drawHorizontalBarrelX(g, 105, floorY + 1, 103, 14, 4.6, ciderOak, ironPaint, paleEndgrain);
  drawBarrel(g, 116, floorY + 1, 99, 14, 4.8, ciderOak, ironPaint, paleEndgrain);

  // Hanging Bronze Antler Signboard (+X/+Z front-right porch beam, x = 123..147!)
  g.box(120, 44, porchZ - 2, 123, 50, porchZ + 2, ironPaint, 'iron');
  drawBeam6(g, 122, 48, porchZ - 1, xMax - 2, 48, porchZ - 1, ironPaint, 'iron', 1, 1, 1);
  drawLine6(g, 122, 40, porchZ, 134, 48, porchZ, ironPaint, 'iron', 0.9);
  g.ellipsoid(xMax - 2, 49, porchZ, 1.5, 1.5, 1.5, bronzePaint, 'brass');
  // Twin iron chains
  g.box(128, 35, porchZ - 1, 129, 48, porchZ, ironPaint, 'iron');
  g.box(139, 35, porchZ - 1, 140, 48, porchZ, ironPaint, 'iron');
  // Dark-pine shield tavern plaque framed in bronze
  g.box(126, 20, porchZ - 2, 142, 35, porchZ + 1, darkPine, 'timber');
  g.box(126, 20, porchZ - 2, 142, 21, porchZ + 1, bronzePaint, 'brass');
  g.box(126, 34, porchZ - 2, 142, 35, porchZ + 1, bronzePaint, 'brass');
  g.box(126, 20, porchZ - 2, 127, 35, porchZ + 1, bronzePaint, 'brass');
  g.box(141, 20, porchZ - 2, 142, 35, porchZ + 1, bronzePaint, 'brass');
  // Dramatic branching bronze stag-antler crest rising cleanly ABOVE & ON BOTH FACES of the plaque!
  for (const s of [-1, 1]) {
    // Sweeping upper antler crown anchored solidly to top plaque beam (y = 35..44)
    drawBeam6(g, 134 + s * 2, 35, porchZ - 1, 134 + s * 8, 42, porchZ - 1, bronzePaint, 'brass', 1, 1, 1);
    drawBeam6(g, 134 + s * 5, 39, porchZ - 1, 134 + s * 5, 44, porchZ - 1, bronzePaint, 'brass', 1, 1, 1);
    drawBeam6(g, 134 + s * 8, 42, porchZ - 1, 134 + s * 10, 45, porchZ - 1, bronzePaint, 'brass', 1, 1, 1);
    // Raised plaque antler emblem on front & back faces
    for (const fz of [porchZ - 3, porchZ + 2]) {
      drawLine6(g, 134, 24, fz, 134 + s * 4, 30, fz, bronzePaint, 'brass', 0.75);
      drawLine6(g, 134 + s * 2, 27, fz, 134 + s * 2, 32, fz, bronzePaint, 'brass', 0.65);
      drawLine6(g, 134 + s * 4, 30, fz, 134 + s * 5, 32, fz, bronzePaint, 'brass', 0.65);
    }
  }
  // Small glowing cider-mug dot center inside shield
  g.box(133, 22, porchZ - 3, 135, 25, porchZ + 2, bronzePaint, 'brass');

  // ---------------------------------------------------------------------------
  // 4. Deep Overhanging Snow-Draped Alpine Gable Roof & Dormer (y = 65..106)
  // ---------------------------------------------------------------------------
  const roofX0 = 18;
  const roofX1 = 132;
  const roofZ0 = 14;
  const roofZ1 = 96;
  const halfSpan = (roofZ1 - roofZ0) * 0.5;

  // Triangular honey-larch gable ends
  for (let y = plateY; y <= ridgeY - 1; y += 1) {
    const t = clamp01((y - plateY) / (ridgeY - plateY));
    const hz = Math.round((halfSpan - 6) * (1 - t));
    if (hz < 1) continue;
    g.box(cX0, y, roofCenterZ - hz, cX0 + 3, y, roofCenterZ + hz, larchLogZY, 'timber');
    g.box(cX1 - 3, y, roofCenterZ - hz, cX1, y, roofCenterZ + hz, larchLogZY, 'timber');
  }
  // Upper loft arched window on +X gable
  drawWindowZY(g, cX1, 1, 70, roofCenterZ, 5, 11, {
    frameFn: darkPine,
    sillFn: darkPine,
    sillMat: 'timber',
    glowFn: hearthGlow,
    glassCol: warmGlass,
    arched: true,
  });

  // Cedar-shake roof slopes + billowing snow blanket + exposed purlins + crystal icicles
  for (let z = roofZ0; z <= roofZ1; z += 1) {
    const dist = Math.abs(z - roofCenterZ);
    const ry = Math.round(ridgeY - (dist / halfSpan) * (ridgeY - (plateY - 2)));
    for (let x = roofX0; x <= roofX1; x += 1) {
      g.box(x, ry - 2, z, x, ry - 1, z, darkPine, 'timber');
      g.box(x, ry, z, x, ry + 1, z, cedarShake, 'tile');
      // Sculpted soft snowdrift thickness thicker near lower eaves
      const driftWave = Math.sin(x * 0.14 + z * 0.11) * 0.8 + 0.8;
      const eaveThick = (dist / halfSpan) > 0.6 ? 1.4 : 0.4;
      const sH = Math.max(1, Math.round(1.6 + driftWave + eaveThick));
      g.box(x, ry + 2, z, x, ry + 1 + sH, z, snowPaint, 'snow');
    }
  }
  // Exposed timber purlins under overhanging gable verges
  for (const dz of [-28, -16, 0, 16, 28]) {
    const pz = roofCenterZ + dz;
    const py = Math.round(ridgeY - (Math.abs(dz) / halfSpan) * (ridgeY - (plateY - 2))) - 3;
    g.box(roofX0 + 1, py, pz - 1, cX0 + 1, py + 1, pz + 1, darkPine, 'timber');
    g.box(cX1 - 1, py, pz - 1, roofX1 - 1, py + 1, pz + 1, darkPine, 'timber');
  }
  // Solid snow-capped ridge beam
  g.box(roofX0 - 1, ridgeY + 2, roofCenterZ - 2, roofX1 + 1, ridgeY + 4, roofCenterZ + 2, darkPine, 'timber');
  g.box(roofX0, ridgeY + 5, roofCenterZ - 2, roofX1, ridgeY + 6, roofCenterZ + 2, snowPaint, 'snow');
  // Icicles hanging cleanly from rear & side roof eaves (6-connected!)
  for (let ix = roofX0 + 6; ix <= roofX1 - 6; ix += 11) {
    const len = 3 + Math.floor(hash2(ix, roofZ0, 367) * 5);
    g.box(ix, plateY - 2 - len, roofZ0, ix + 1, plateY - 1, roofZ0, iciclePaint, 'ice');
  }

  // Front pitched dormer window (+Z, cx = 76) with glowing arched lodge pane
  const dmZ0 = 66;
  const dmZ1 = 94;
  g.box(cx - 12, 68, dmZ0, cx + 12, 84, dmZ1, larchLogXY, 'timber');
  for (let x = cx - 15; x <= cx + 15; x += 1) {
    const adx = Math.abs(x - cx);
    const dy = Math.round(95 - (adx / 15) * 11);
    g.box(x, dy - 1, dmZ0 - 2, x, dy + 1, dmZ1 + 3, cedarShake, 'tile');
    g.box(x, dy + 2, dmZ0 - 2, x, dy + 3, dmZ1 + 3, snowPaint, 'snow');
    if (adx <= 12) {
      g.box(x, 83, dmZ1 - 2, x, dy - 1, dmZ1, larchLogXY, 'timber');
    }
  }
  drawWindowXY(g, cx, 70, dmZ1, 1, 6, 11, {
    frameFn: darkPine,
    sillFn: darkPine,
    sillMat: 'timber',
    glowFn: hearthGlow,
    glassCol: warmGlass,
    arched: true,
  });

  // ---------------------------------------------------------------------------
  // 5. Massive Stone Chimney Flue (-X side, exact y = 115 -> 5.80m!)
  // ---------------------------------------------------------------------------
  for (let y = 1; y <= 111; y += 1) {
    const taper = y > 68 ? 3 : y > 40 ? 2 : y > 20 ? 1 : 0;
    g.box(12 + taper, y, 36 + taper, 28, y, 70 - taper, graniteZY, 'stone');
    if (y === 41 || y === 69) {
      // Snow shoulders perched on battered stone chimney ledges!
      g.box(12 + taper - 1, y, 36 + taper - 1, 28, y + 2, 70 - taper + 1, snowPaint, 'snow');
    }
  }
  // Stepped ashlar crown collar, twin piers, iron spark hood & snow cap at exact y = 115
  g.box(14, 108, 38, 28, 110, 68, quoinStone, 'ashlar');
  for (const [px0, px1] of [[15, 17], [25, 27]]) {
    for (const [pz0, pz1] of [[40, 42], [64, 66]]) {
      g.box(px0, 111, pz0, px1, 113, pz1, quoinStone, 'ashlar');
    }
  }
  g.box(14, 114, 39, 28, 115, 67, ironPaint, 'iron');
  g.box(16, 115, 42, 26, 115, 64, snowPaint, 'snow');

  // ---------------------------------------------------------------------------
  // 6. Sheltered Stacked Endgrain Firewood Bay (+X side) & Rear Yard Details
  // ---------------------------------------------------------------------------
  // Timber lean-to shed roof over firewood bay (X = cX1..141, Z = 28..64)
  for (let x = cX1; x <= 141; x += 1) {
    const t = (x - cX1) / (141 - cX1);
    const wy = Math.round(38 - t * 8);
    g.box(x, wy - 1, 27, x, wy, 64, darkPine, 'timber');
    g.box(x, wy + 1, 27, x, wy + 2, 64, snowPaint, 'snow');
  }
  for (const pz of [29, 62]) {
    g.box(138, floorY + 1, pz - 1, 140, 30, pz + 1, darkPine, 'timber');
  }
  // Neatly stacked rows of bark-rimmed split firewood logs revealing distinct pale heartwood endgrain!
  for (let row = 0; row < 5; row += 1) {
    const ly = floorY + 1 + row * 4;
    for (let col = 0; col < 7; col += 1) {
      const lz = 31 + col * 4 + ((row & 1) ? 1 : 0);
      if (lz + 3 > 61) continue;
      const tipX = 135 + ((row + col) % 3 === 0 ? 1 : 0);
      g.box(cX1 + 1, ly, lz, tipX - 1, ly + 3, lz + 3, darkPine, 'timber');
      // Outer dark bark ring framing bright inner heartwood cut endgrain
      g.box(tipX, ly, lz, tipX, ly + 3, lz + 3, darkPine, 'timber');
      g.box(tipX, ly + 1, lz + 1, tipX, ly + 2, lz + 2, paleEndgrain, 'endgrain');
    }
  }
  // Rear yard hanging iron lantern, chopping block & cider barrel
  g.box(61, 41, cZ0 - 5, 63, 43, cZ0, ironPaint, 'iron');
  drawLine6(g, 62, 42, cZ0 - 4, 62, 36, cZ0 - 4, ironPaint, 'iron', 0.65);
  drawLantern(g, 62, 28, cZ0 - 4, ironPaint, 'iron', hearthGlow, warmGlass, 2, 6);
  drawBarrel(g, 92, floorY + 1, 14, 15, 5.2, ciderOak, ironPaint, paleEndgrain);
  g.box(38, floorY + 1, 13, 48, floorY + 9, 21, darkPine, 'timber');
  g.box(39, floorY + 9, 14, 47, floorY + 9, 20, paleEndgrain, 'endgrain');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_front_steps`,
      minX: -1.0,
      maxX: 1.0,
      minZ: 2.4,
      maxZ: 3.1,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_snow_porch`,
      minX: -2.4,
      maxX: 2.4,
      minZ: 1.1,
      maxZ: 2.4,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_lodge_floor`,
      minX: -2.2,
      maxX: 2.2,
      minZ: -2.1,
      maxZ: 1.1,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_woodshed_bay`,
      minX: 2.3,
      maxX: 3.2,
      minZ: -1.8,
      maxZ: 0.5,
      topY: 0.3,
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
  return finishTavernHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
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
  name: '霜松热苹果酒山庄',
  nameEn: 'Alpine Frostpine Hot-Cider Lodge',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  forbidStaticWater,
  surfaceSpans: SURFACE_SPANS,
  buildVisual,
  build,
});

export default entry;
