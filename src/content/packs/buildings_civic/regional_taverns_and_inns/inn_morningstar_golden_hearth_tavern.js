/**
 * @file src/content/packs/buildings_civic/regional_taverns_and_inns/inn_morningstar_golden_hearth_tavern.js
 * Morningstar Golden Hearth Tavern (`wildflower_meadow`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (7.20m W x 6.40m D x 5.80m H):
 * - Dressed cream-limestone ground storey with corner quoins & cobble street apron
 * - Honest 24-vox wide (1.20m) x 40-vox (2.00m) recessed arched oak double-doorway
 *   opening into a lit taproom vestibule with visible timber counter & hearth sconces
 * - Jettied upper half-timbered storey carried on carved oak corbel brackets with
 *   warm cream limewash infill, diagonal braces & burgundy-gold awning fringe
 * - Projecting forged-iron scroll bracket with hanging gilded brass mug signboard
 * - Deep-recessed glowing mullioned taproom windows (`emissive_rune`), shutters & flower boxes
 * - Steep terracotta gable roof with exposed rafter tails, front dormer, bargeboards
 *   & dressed limestone double-flue chimney rising cleanly to exact 5.80m
 * - Front porch barrel bench, coopered ale kegs, brass storm lanterns & full rear service yard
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
  drawWindowFlowerBox,
  drawWindowXY,
  drawWindowZY,
  finishTavernHandle,
  hash2,
  pinFootprintBounds,
} from './tavern_helpers.js';

export const entryId = 'inn_morningstar_golden_hearth_tavern';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const ATLAS_BELT_ID = 'windward_meadows';
export const POLITY_ID = 'kingdom_morningstar';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'iron',
  'brass',
  'fabric',
  'foliage',
  'glass',
  'emissive_rune',
]);

function buildGrid() {
  // Exact occupied target: X = 4..147 (144 vox = 7.20m), Z = 4..131 (128 vox = 6.40m), Y = 0..115 (116 vox = 5.80m)
  const dimX = 152;
  const dimY = 120;
  const dimZ = 136;
  const xMin = 4;
  const xMax = 147;
  const zMin = 4;
  const zMax = 131;
  const cx = 76;
  const cz = 68;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Materials & orthogonal cause-driven painters
  const cobbleXZ = paint('ashlar', 0x8d887c, { plane: 'xz', blockW: 7, blockD: 7, mortar: true, variance: 0.08 });
  const limestoneXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xddd1b8,
    plane: 'xy',
    courseH: 5,
    blockW: 11,
    mortarHex: 0xa69b84,
    variation: 0.06,
    seed: 101,
  });
  const limestoneZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xd3c6ac,
    plane: 'zy',
    courseH: 5,
    blockW: 11,
    mortarHex: 0x9e937d,
    variation: 0.06,
    seed: 107,
  });
  const quoinStone = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xe6dcc5,
    plane: 'xy',
    courseH: 5,
    blockW: 9,
    mortarHex: 0xa89d86,
    variation: 0.05,
    seed: 113,
  });
  const plinthStone = paint('ashlar', 0x6f6c66, { plane: 'xy', courseH: 4, blockW: 9, mortar: true, variance: 0.07 });
  const flagstoneXZ = paint('ashlar', 0xa89f8e, { plane: 'xz', blockW: 9, blockD: 9, mortar: true, variance: 0.06 });

  const creamPlasterXY = (x, y, z) => {
    const base = paint('plaster', 0xede2ca, { plane: 'xy', variance: 0.04 })(x, y, z);
    const eaveShade = y > 71 ? 0.90 : 1.0;
    return shadeColorHex(base, eaveShade);
  };
  const creamPlasterZY = (x, y, z) => {
    const base = paint('plaster', 0xe5d8bd, { plane: 'zy', variance: 0.04 })(x, y, z);
    const eaveShade = y > 71 ? 0.90 : 1.0;
    return shadeColorHex(base, eaveShade);
  };

  const darkOak = paint('timber', 0x452d1d, { plane: 'xy', plankW: 3, plankLen: 20, variance: 0.06 });
  const oakDoor = paint('timber', 0x5c3a23, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.06 });
  const barrelOak = paint('timber', 0x764c29, { plane: 'xy', plankW: 2, plankLen: 14, variance: 0.07 });
  const porchDeck = paint('timber', 0x7c5432, { plane: 'xz', plankW: 4, plankLen: 20, grainAxis: 'x', variance: 0.05 });
  const endgrainWood = paint('endgrain', 0xb89060, { variance: 0.07 });
  const shutterRed = (x, y, z) => shadeColorHex(0x7c2d27, (y % 3 === 0) ? 0.85 : 1.05);

  // Warm terracotta clay barrel roof tiles
  const terracottaTile = (x, y, z) => {
    const row = Math.floor((y + Math.abs(z - 58)) / 4);
    const col = Math.floor(x / 5);
    const ridge = (x % 5 === 2) ? 1.08 : (x % 5 === 0 ? 0.82 : 0.98);
    const mix = hash2(col, row, 131);
    const base = lerpColorHex(0xa8462c, 0xc85f3c, mix);
    return shadeColorHex(base, ridge);
  };
  const ridgeTile = paint('tile', 0x8f3822, { plane: 'xz', blockW: 6, blockD: 5, variance: 0.06 });
  const ironPaint = paint('metal', 0x2c3037, { variance: 0.06 });
  const brassPaint = (x, y, z) => {
    const w = 0.5 + 0.5 * Math.sin(x * 0.25 + y * 0.3 + z * 0.2);
    return lerpColorHex(0xc49533, 0xe8c05b, w * 0.75 + 0.2);
  };
  const awningStripe = (x, y, z) => {
    const stripe = Math.floor(x / 5) % 4;
    if (stripe === 0 || stripe === 1) return 0x8a2626;
    if (stripe === 2) return 0xdca73e;
    return 0xe6dac2;
  };
  const leafPaint = (x, y, z) => {
    const t = hash2(x, y + z, 151);
    return t > 0.6 ? 0x4c7c38 : t > 0.28 ? 0x38612b : 0x27451e;
  };
  const warmGlass = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf7e8c4 : 0xe6cc96;
  const taproomGlow = (x, y, z) => (y % 4 === 0 ? 0xffa838 : 0xffdf8c);

  // Core structural bounds
  const f1X0 = 26;
  const f1X1 = 126;
  const f1Z0 = 22;
  const f1Z1 = 92;
  const floorY = 5;    // 0.30m walkable stone floor top
  const f1TopY = 46;   // 1F ceiling / jetty spring line
  const f2X0 = 21;
  const f2X1 = 131;
  const f2Z0 = 17;
  const f2Z1 = 97;
  const f2TopY = 76;
  const roofCenterZ = 57;
  const ridgeY = 107;

  // ---------------------------------------------------------------------------
  // 1. Grounded Street Cobble Apron, Terrace Curb & Porch Steps (y = 0..5)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const ex = Math.min(x - xMin, xMax - x);
      const ez = Math.min(z - zMin, zMax - z);
      const inYard = ex + ez >= 10;
      if (!inYard) continue;
      const inFootprint = x >= 22 && x <= 130 && z >= 18 && z <= 116;
      const inFrontWalk = x >= 56 && x <= 96 && z >= 116 && z <= zMax;
      if (inFootprint) {
        g.box(x, 0, z, x, floorY, z, z > 93 ? porchDeck : flagstoneXZ, z > 93 ? 'timber' : 'ashlar');
      } else if (inFrontWalk) {
        const stepY = z <= 122 ? 3 : z <= 127 ? 1 : 0;
        g.box(x, 0, z, x, stepY, z, flagstoneXZ, 'ashlar');
      } else {
        g.box(x, 0, z, x, 1, z, cobbleXZ, 'stone');
      }
    }
  }
  // Low stone edge curb strips framing exact occupied bounds 4..147, 4..131
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, cobbleXZ, 'stone');
  g.box(56, 0, 128, 96, 1, zMax, cobbleXZ, 'ashlar');
  g.box(52, 0, 114, 56, 6, 128, quoinStone, 'ashlar');
  g.box(96, 0, 114, 100, 6, 128, quoinStone, 'ashlar');
  g.box(xMin, 0, 42, 16, 2, 74, cobbleXZ, 'stone');
  g.box(134, 0, 42, xMax, 2, 74, cobbleXZ, 'stone');
  g.box(56, 0, zMin, 96, 2, 16, cobbleXZ, 'stone');

  // ---------------------------------------------------------------------------
  // 2. Ground Floor Cream-Limestone Walls, Quoins & Open Lit Taproom Vestibule
  // ---------------------------------------------------------------------------
  for (let y = floorY + 1; y <= f1TopY; y += 1) {
    const isPlinth = y <= 14;
    const matXY = isPlinth ? 'stone' : 'ashlar';
    const fnXY = isPlinth ? plinthStone : limestoneXY;
    const fnZY = isPlinth ? plinthStone : limestoneZY;
    for (let x = f1X0; x <= f1X1; x += 1) {
      g.box(x, y, f1Z0, x, y, f1Z0 + 3, fnXY, matXY);
      g.box(x, y, f1Z1 - 3, x, y, f1Z1, fnXY, matXY);
    }
    for (let z = f1Z0; z <= f1Z1; z += 1) {
      g.box(f1X0, y, z, f1X0 + 3, y, z, fnZY, matXY);
      g.box(f1X1 - 3, y, z, f1X1, y, z, fnZY, matXY);
    }
  }
  // Stone plinth lip + corner quoins
  g.box(f1X0 - 1, floorY + 1, f1Z0 - 1, f1X1 + 1, 14, f1Z0, plinthStone, 'stone');
  g.box(f1X0 - 1, floorY + 1, f1Z1, f1X1 + 1, 14, f1Z1 + 1, plinthStone, 'stone');
  for (let y = 15; y <= f1TopY - 4; y += 5) {
    const len = ((Math.floor(y / 5)) & 1) === 0 ? 7 : 4;
    for (const bx of [f1X0, f1X1]) {
      const sx = bx === f1X0 ? 1 : -1;
      for (const bz of [f1Z0, f1Z1]) {
        const sz = bz === f1Z0 ? 1 : -1;
        g.box(Math.min(bx - sx, bx + sx * len), y, Math.min(bz - sz, bz + sz * 2), Math.max(bx - sx, bx + sx * len), y + 4, Math.max(bz - sz, bz + sz * 2), quoinStone, 'ashlar');
        g.box(Math.min(bx - sx, bx + sx * 2), y, Math.min(bz - sz, bz + sz * len), Math.max(bx - sx, bx + sx * 2), y + 4, Math.max(bz - sz, bz + sz * len), quoinStone, 'ashlar');
      }
    }
  }

  // Interior lit taproom floor, bar counter, warm ceiling & hearth glow behind doorway
  g.box(f1X0 + 4, floorY, f1Z0 + 4, f1X1 - 4, floorY, f1Z1 - 4, flagstoneXZ, 'ashlar');
  g.box(f1X0 + 4, f1TopY - 2, f1Z0 + 4, f1X1 - 4, f1TopY, f1Z1 - 4, darkOak, 'timber');
  // Visible oak bar counter straight through the open front doorway + glowing hearth wall
  g.box(58, floorY + 1, 56, 94, floorY + 13, 63, oakDoor, 'timber');
  g.box(56, floorY + 14, 54, 96, floorY + 15, 65, porchDeck, 'timber');
  // Grounded warm hearth backing glowing warmly behind the counter through the doorway
  g.box(60, floorY + 1, 50, 92, 41, 52, darkOak, 'timber');
  g.box(62, floorY + 16, 51, 90, 39, 53, taproomGlow, 'emissive_rune');
  g.box(56, floorY + 1, 66, 58, 30, 74, darkOak, 'timber');
  g.box(57, 22, 66, 59, 30, 74, taproomGlow, 'emissive_rune');
  g.box(94, floorY + 1, 66, 96, 30, 74, darkOak, 'timber');
  g.box(93, 22, 66, 95, 30, 74, taproomGlow, 'emissive_rune');

  // Honest 24-vox wide (1.20m) x 40-vox (2.00m) arched oak double-doorway (+Z)
  const dHalf = 12; // 64..87 = 24 clear voxels!
  const dArchSpring = 34;
  const dTop = 45;
  for (let y = floorY + 1; y <= dTop; y += 1) {
    for (let x = cx - dHalf; x < cx + dHalf; x += 1) {
      if (y > dArchSpring) {
        const dx = x - (cx - 0.5);
        const dy = y - dArchSpring;
        if (dx * dx + dy * dy > dHalf * dHalf) continue;
      }
      g.clearBox(x, y, f1Z1 - 6, x, y, f1Z1 + 2);
    }
  }
  // Dressed arched stone doorway surround & keystone
  for (let y = floorY + 1; y <= dTop + 3; y += 1) {
    for (let x = cx - dHalf - 4; x < cx + dHalf + 4; x += 1) {
      if (y <= dArchSpring) {
        if (x < cx - dHalf || x >= cx + dHalf) {
          g.box(x, y, f1Z1 - 2, x, y, f1Z1 + 2, quoinStone, 'ashlar');
        }
      } else {
        const d = Math.hypot(x - (cx - 0.5), y - dArchSpring);
        if (d >= dHalf - 0.1 && d <= dHalf + 3.4) {
          const isKey = Math.abs(x - cx) <= 2 && y > dTop - 1;
          g.box(x, y, f1Z1 - 2, x, y, f1Z1 + (isKey ? 3 : 2), quoinStone, 'ashlar');
        }
      }
    }
  }
  // Half-open oak double door leaves swung neatly inward along jamb reveals
  for (const [dx0, dx1] of [[cx - dHalf, cx - dHalf + 1], [cx + dHalf - 2, cx + dHalf - 1]]) {
    g.box(dx0, floorY + 1, f1Z1 - 12, dx1, dArchSpring + 2, f1Z1 - 2, oakDoor, 'timber');
    g.box(dx0, 14, f1Z1 - 12, dx1, 16, f1Z1 - 2, ironPaint, 'iron');
    g.box(dx0, 28, f1Z1 - 12, dx1, 30, f1Z1 - 2, ironPaint, 'iron');
  }

  // Honest 20-vox wide rear service door (-Z)
  for (let y = floorY + 1; y <= 40; y += 1) {
    g.clearBox(cx - 10, y, f1Z0 - 2, cx + 9, y, f1Z0 + 5);
  }
  g.box(cx - 12, floorY + 1, f1Z0 - 2, cx - 11, 41, f1Z0 + 1, darkOak, 'timber');
  g.box(cx + 10, floorY + 1, f1Z0 - 2, cx + 11, 41, f1Z0 + 1, darkOak, 'timber');
  g.box(cx - 13, 41, f1Z0 - 2, cx + 12, 43, f1Z0 + 2, quoinStone, 'ashlar');
  // Recessed plank door slightly ajar
  g.box(cx - 10, floorY + 1, f1Z0 + 4, cx + 9, 40, f1Z0 + 5, oakDoor, 'timber');
  g.box(cx - 8, 16, f1Z0 + 3, cx + 7, 17, f1Z0 + 3, ironPaint, 'iron');
  g.box(cx - 8, 30, f1Z0 + 3, cx + 7, 31, f1Z0 + 3, ironPaint, 'iron');

  // Glowing mullioned 1F taproom windows on all elevations
  for (const wx of [44, 108]) {
    drawWindowXY(g, wx, 18, f1Z1, 1, 7, 17, {
      frameFn: darkOak,
      sillFn: quoinStone,
      glowFn: taproomGlow,
      glassCol: warmGlass,
      shutterFn: shutterRed,
      arched: true,
    });
    drawWindowFlowerBox(g, wx - 8, wx + 8, 14, f1Z1 + 1, 1, darkOak, leafPaint, 0xd4423b, 0xebc344);
  }
  for (const wx of [44, 108]) {
    drawWindowXY(g, wx, 19, f1Z0, -1, 7, 16, {
      frameFn: darkOak,
      sillFn: quoinStone,
      glowFn: taproomGlow,
      glassCol: warmGlass,
      shutterFn: shutterRed,
    });
  }
  drawWindowZY(g, f1X0, -1, 19, 36, 6, 16, {
    frameFn: darkOak,
    sillFn: quoinStone,
    glowFn: taproomGlow,
    glassCol: warmGlass,
    shutterFn: shutterRed,
  });
  drawWindowZY(g, f1X1, 1, 19, 76, 7, 16, {
    frameFn: darkOak,
    sillFn: quoinStone,
    glowFn: taproomGlow,
    glassCol: warmGlass,
    shutterFn: shutterRed,
    arched: true,
  });

  // ---------------------------------------------------------------------------
  // 3. Sheltered Front Porch, Posts, Awning Fringe, Barrel Bench & Ale Kegs
  // ---------------------------------------------------------------------------
  const postXs = [24, 54, 98, 128];
  const porchZ = 114;
  for (const px of postXs) {
    // Grounded stone plinth collar + thick chamfered oak porch post
    g.box(px - 3, floorY + 1, porchZ - 3, px + 3, floorY + 7, porchZ + 3, quoinStone, 'ashlar');
    g.box(px - 2, floorY + 7, porchZ - 2, px + 2, 43, porchZ + 2, darkOak, 'timber');
    // Knee braces tying post cleanly up into front porch beam
    drawLine6(g, px, 35, porchZ, px, 42, f1Z1 + 6, darkOak, 'timber', 1.0);
  }
  // Porch top wall plate beam + sloped burgundy-and-gold woven tavern awning
  g.box(22, 41, porchZ - 2, 130, 44, porchZ + 2, darkOak, 'timber');
  for (let z = f2Z1 - 1; z <= porchZ + 3; z += 1) {
    const t = (z - (f2Z1 - 1)) / (porchZ + 3 - (f2Z1 - 1));
    const ay = Math.round(50 - t * 8);
    g.box(21, ay, z, 131, ay + 1, z, awningStripe, 'fabric');
    if (z === porchZ + 3) {
      // Scalloped hanging valance tabs
      for (let x = 21; x <= 131; x += 1) {
        const drop = (Math.floor(x / 3) % 2 === 0) ? 3 : 1;
        g.box(x, ay - drop, z, x, ay, z, awningStripe, 'fabric');
      }
    }
  }
  // Hanging brass porch storm lanterns flanking entrance
  for (const lx of [58, 94]) {
    drawBeam6(g, lx, 42, porchZ + 1, lx, 36, porchZ + 1, ironPaint, 'iron', 0, 0, 0);
    drawLine6(g, lx, 42, porchZ, lx, 36, porchZ, ironPaint, 'iron', 0.65);
    drawLantern(g, lx, 28, porchZ, brassPaint, 'brass', taproomGlow, warmGlass, 2, 6);
  }
  // Front-left porch barrel bench (two upright oak barrels + thick plank seat!)
  drawBarrel(g, 33, floorY + 1, 104, 10, 4.4, barrelOak, ironPaint, endgrainWood);
  drawBarrel(g, 48, floorY + 1, 104, 10, 4.4, barrelOak, ironPaint, endgrainWood);
  g.box(28, floorY + 11, 101, 53, floorY + 12, 107, porchDeck, 'timber');
  // Front-right porch ale keg pair
  drawBarrel(g, 118, floorY + 1, 104, 15, 5.4, barrelOak, ironPaint, endgrainWood);
  drawHorizontalBarrelX(g, 107, floorY + 1, 105, 13, 4.5, barrelOak, ironPaint, endgrainWood);

  // ---------------------------------------------------------------------------
  // 4. Jettied Upper Story (2F, y = 47..76) with Carved Corbels & Half-Timbering
  // ---------------------------------------------------------------------------
  // Carved oak jetty corbel brackets around all four sides
  for (let x = f2X0 + 2; x <= f2X1 - 2; x += 12) {
    for (const [zWall, sz] of [[f1Z0, -1], [f1Z1, 1]]) {
      g.box(x - 1, 42, Math.min(zWall, zWall + sz * 5), x + 1, 46, Math.max(zWall, zWall + sz * 5), darkOak, 'timber');
      g.box(x - 1, 44, Math.min(zWall, zWall + sz * 6), x + 1, 46, Math.max(zWall, zWall + sz * 6), darkOak, 'timber');
    }
  }
  for (let z = f2Z0 + 2; z <= f2Z1 - 2; z += 12) {
    for (const [xWall, sx] of [[f1X0, -1], [f1X1, 1]]) {
      g.box(Math.min(xWall, xWall + sx * 5), 42, z - 1, Math.max(xWall, xWall + sx * 5), 46, z + 1, darkOak, 'timber');
    }
  }
  // Jettied bressummer timber floor slab
  g.box(f2X0, f1TopY, f2Z0, f2X1, f1TopY + 2, f2Z1, darkOak, 'timber');

  // Cream plaster wall shell (y = 49..76)
  for (let y = f1TopY + 3; y <= f2TopY; y += 1) {
    for (let x = f2X0; x <= f2X1; x += 1) {
      g.box(x, y, f2Z0, x, y, f2Z0 + 3, creamPlasterXY, 'plaster');
      g.box(x, y, f2Z1 - 3, x, y, f2Z1, creamPlasterXY, 'plaster');
    }
    for (let z = f2Z0; z <= f2Z1; z += 1) {
      g.box(f2X0, y, z, f2X0 + 3, y, z, creamPlasterZY, 'plaster');
      g.box(f2X1 - 3, y, z, f2X1, y, z, creamPlasterZY, 'plaster');
    }
  }
  // Half-timber vertical posts, horizontal sill/wall-plate rails & diagonal braces
  const post2FX = [f2X0, 38, 58, 94, 114, f2X1];
  for (const px of post2FX) {
    g.box(px - 1, f1TopY + 1, f2Z1 - 1, px + 1, f2TopY + 1, f2Z1 + 1, darkOak, 'timber');
    g.box(px - 1, f1TopY + 1, f2Z0 - 1, px + 1, f2TopY + 1, f2Z0 + 1, darkOak, 'timber');
  }
  for (const py of [53, 68, f2TopY]) {
    g.box(f2X0 - 1, py, f2Z1 - 1, f2X1 + 1, py + 2, f2Z1 + 1, darkOak, 'timber');
    g.box(f2X0 - 1, py, f2Z0 - 1, f2X1 + 1, py + 2, f2Z0 + 1, darkOak, 'timber');
    g.box(f2X0 - 1, py, f2Z0 - 1, f2X0 + 1, py + 2, f2Z1 + 1, darkOak, 'timber');
    g.box(f2X1 - 1, py, f2Z0 - 1, f2X1 + 1, py + 2, f2Z1 + 1, darkOak, 'timber');
  }
  // Corner posts + side half-timber studs
  for (const pz of [f2Z0, 38, 57, 76, f2Z1]) {
    g.box(f2X0 - 1, f1TopY + 1, pz - 1, f2X0 + 1, f2TopY + 1, pz + 1, darkOak, 'timber');
    g.box(f2X1 - 1, f1TopY + 1, pz - 1, f2X1 + 1, f2TopY + 1, pz + 1, darkOak, 'timber');
  }
  // Classic curved diagonal Tudor braces on corner bays
  drawLine6(g, f2X0 + 1, 55, f2Z1, f2X0 + 14, 68, f2Z1, darkOak, 'timber', 1.0);
  drawLine6(g, f2X1 - 1, 55, f2Z1, f2X1 - 14, 68, f2Z1, darkOak, 'timber', 1.0);
  drawLine6(g, f2X0 + 1, 55, f2Z0, f2X0 + 14, 68, f2Z0, darkOak, 'timber', 1.0);
  drawLine6(g, f2X1 - 1, 55, f2Z0, f2X1 - 14, 68, f2Z0, darkOak, 'timber', 1.0);

  // Glowing 2F mullioned windows on front, rear & sides
  for (const wx of [48, 76, 104]) {
    drawWindowXY(g, wx, 55, f2Z1, 1, 6, 13, {
      frameFn: darkOak,
      sillFn: darkOak,
      sillMat: 'timber',
      glowFn: taproomGlow,
      glassCol: warmGlass,
      shutterFn: shutterRed,
    });
    if (wx !== 76) {
      drawWindowFlowerBox(g, wx - 7, wx + 7, 52, f2Z1 + 1, 1, darkOak, leafPaint, 0xe8b93a, 0xd4463b);
    }
    drawWindowXY(g, wx, 55, f2Z0, -1, 6, 13, {
      frameFn: darkOak,
      sillFn: darkOak,
      sillMat: 'timber',
      glowFn: taproomGlow,
      glassCol: warmGlass,
      shutterFn: shutterRed,
    });
  }
  drawWindowZY(g, f2X1, 1, 55, 57, 6, 13, {
    frameFn: darkOak,
    sillFn: darkOak,
    sillMat: 'timber',
    glowFn: taproomGlow,
    glassCol: warmGlass,
  });

  // ---------------------------------------------------------------------------
  // 5. Steep Terracotta Gable Roof, Gable Walls, Dormer & Chimney (y = 75..115)
  // ---------------------------------------------------------------------------
  const roofX0 = 15;
  const roofX1 = 137;
  const roofZ0 = 11;
  const roofZ1 = 103;
  const halfSpan = (roofZ1 - roofZ0) * 0.5;

  // Solid plaster & half-timber triangular gable ends (-X & +X)
  for (let y = f2TopY; y <= ridgeY - 1; y += 1) {
    const t = clamp01((y - f2TopY) / (ridgeY - f2TopY));
    const hz = Math.round((halfSpan - 5) * (1 - t));
    if (hz < 1) continue;
    g.box(f2X0, y, roofCenterZ - hz, f2X0 + 3, y, roofCenterZ + hz, creamPlasterZY, 'plaster');
    g.box(f2X1 - 3, y, roofCenterZ - hz, f2X1, y, roofCenterZ + hz, creamPlasterZY, 'plaster');
    // Half-timber king post on gable peaks
    g.box(f2X0 - 1, y, roofCenterZ - 1, f2X0, y, roofCenterZ + 1, darkOak, 'timber');
    g.box(f2X1, y, roofCenterZ - 1, f2X1 + 1, y, roofCenterZ + 1, darkOak, 'timber');
  }
  // Small glowing gable loft window (+X side)
  drawWindowZY(g, f2X1, 1, 80, roofCenterZ, 5, 11, {
    frameFn: darkOak,
    sillFn: darkOak,
    sillMat: 'timber',
    glowFn: taproomGlow,
    glassCol: warmGlass,
    arched: true,
  });

  // Terracotta sloped roof shells (thick 3-vox slabs + exposed rafter tails)
  for (let z = roofZ0; z <= roofZ1; z += 1) {
    const dist = Math.abs(z - roofCenterZ);
    const ry = Math.round(ridgeY - (dist / halfSpan) * (ridgeY - (f2TopY - 2)));
    for (let x = roofX0; x <= roofX1; x += 1) {
      g.box(x, ry - 2, z, x, ry - 1, z, darkOak, 'timber');
      g.box(x, ry, z, x, ry + 1, z, terracottaTile, 'tile');
    }
  }
  // Exposed dark oak rafter tails along eaves
  for (let x = roofX0 + 2; x <= roofX1 - 2; x += 8) {
    g.box(x, f2TopY - 4, roofZ0, x + 1, f2TopY - 2, roofZ0 + 5, darkOak, 'timber');
    g.box(x, f2TopY - 4, roofZ1 - 5, x + 1, f2TopY - 2, roofZ1, darkOak, 'timber');
  }
  // Ornamental ridge cap tiles & twin gilded brass finials
  g.box(roofX0 - 1, ridgeY + 1, roofCenterZ - 2, roofX1 + 1, ridgeY + 3, roofCenterZ + 2, ridgeTile, 'tile');
  for (const fx of [roofX0 + 1, roofX1 - 1]) {
    g.box(fx - 1, ridgeY + 3, roofCenterZ - 1, fx + 1, ridgeY + 6, roofCenterZ + 1, brassPaint, 'brass');
    g.ellipsoid(fx, ridgeY + 6, roofCenterZ, 1.5, 1.5, 1.5, brassPaint, 'brass');
  }
  // Carved timber bargeboards framing both gable verges
  for (const gx of [roofX0, roofX1]) {
    drawBeam6(g, gx, f2TopY - 2, roofZ0, gx, ridgeY + 1, roofCenterZ, darkOak, 'timber', 1, 2, 1);
    drawBeam6(g, gx, f2TopY - 2, roofZ1, gx, ridgeY + 1, roofCenterZ, darkOak, 'timber', 1, 2, 1);
  }

  // Front pitched dormer window projecting at +Z (cx = 76)
  const dmZ0 = 72;
  const dmZ1 = 100;
  g.box(cx - 12, 76, dmZ0, cx + 12, 90, dmZ1, creamPlasterXY, 'plaster');
  g.box(cx - 13, 76, dmZ1 - 1, cx - 11, 91, dmZ1 + 1, darkOak, 'timber');
  g.box(cx + 11, 76, dmZ1 - 1, cx + 13, 91, dmZ1 + 1, darkOak, 'timber');
  for (let x = cx - 15; x <= cx + 15; x += 1) {
    const adx = Math.abs(x - cx);
    const dy = Math.round(101 - (adx / 15) * 11);
    g.box(x, dy - 1, dmZ0 - 2, x, dy + 1, dmZ1 + 3, terracottaTile, 'tile');
    if (adx <= 12) {
      g.box(x, 89, dmZ1 - 2, x, dy - 1, dmZ1, creamPlasterXY, 'plaster');
    }
  }
  g.box(cx - 2, 101, dmZ0 - 2, cx + 2, 103, dmZ1 + 4, ridgeTile, 'tile');
  g.box(cx - 1, 103, dmZ1 + 2, cx + 1, 106, dmZ1 + 3, brassPaint, 'brass');
  drawWindowXY(g, cx, 78, dmZ1, 1, 6, 10, {
    frameFn: darkOak,
    sillFn: darkOak,
    sillMat: 'timber',
    glowFn: taproomGlow,
    glassCol: warmGlass,
    arched: true,
  });

  // Dressed limestone double-flue chimney rising cleanly to exact y = 115 (5.80m!)
  const chX0 = 14;
  const chX1 = 27;
  const chZ0 = 44;
  const chZ1 = 70;
  for (let y = 1; y <= 111; y += 1) {
    const taper = y > 56 ? 2 : y > 32 ? 1 : 0;
    const tx0 = chX0 + taper;
    const tx1 = chX1 - (y > 74 ? 1 : 0);
    const tz0 = chZ0 + taper;
    const tz1 = chZ1 - taper;
    g.box(tx0, y, tz0, tx1, y, tz1, limestoneZY, 'ashlar');
  }
  // Chimney breast stepped cornice collar + twin hollow terracotta flue pots (reaching y = 115!)
  g.box(15, 108, 45, 27, 110, 69, quoinStone, 'ashlar');
  g.box(16, 111, 46, 26, 111, 68, plinthStone, 'stone');
  for (const pz of [52, 62]) {
    g.box(18, 111, pz - 3, 24, 115, pz + 3, terracottaTile, 'tile');
    g.clearBox(20, 112, pz - 1, 22, 115, pz + 1);
  }

  // ---------------------------------------------------------------------------
  // 6. Iconic Hanging Gilded Mug Signboard (Front-Right, +X/+Z corner)
  // ---------------------------------------------------------------------------
  // Projecting iron bracket bolted firmly into 2F corner post (x = 131, y = 69..74, z = 95)
  g.box(130, 68, 93, 132, 75, 97, ironPaint, 'iron');
  drawBeam6(g, 131, 72, 94, 146, 72, 94, ironPaint, 'iron', 1, 1, 1);
  drawLine6(g, 131, 64, 95, 141, 72, 95, ironPaint, 'iron', 0.9);
  g.ellipsoid(146, 73, 95, 1.5, 1.5, 1.5, brassPaint, 'brass');
  // Twin sturdy 2-vox iron suspension chains
  g.box(136, 58, 94, 137, 72, 95, ironPaint, 'iron');
  g.box(144, 58, 94, 145, 72, 95, ironPaint, 'iron');
  // Framed deep-espresso tavern signboard plaque (x = 134..147, y = 40..58, z = 93..96)
  g.box(134, 40, 93, xMax, 58, 96, 0x261a14, 'timber');
  g.box(134, 40, 93, xMax, 40, 96, brassPaint, 'brass');
  g.box(134, 58, 93, xMax, 58, 96, brassPaint, 'brass');
  g.box(134, 40, 93, 134, 58, 96, brassPaint, 'brass');
  g.box(xMax, 40, 93, xMax, 58, 96, brassPaint, 'brass');
  // Raised gilded brass mug/tankard relief & crisp ivory foam crown inlaid across plaque (z = 92..97) for LOD0 & LOD1 survival
  g.box(137, 43, 92, 141, 52, 97, brassPaint, 'brass');
  // Distinct curved tankard handle with dark espresso hole inside (x = 142..143)
  g.box(144, 45, 92, 145, 51, 97, brassPaint, 'brass');
  g.box(142, 50, 92, 144, 51, 97, brassPaint, 'brass');
  g.box(142, 45, 92, 144, 46, 97, brassPaint, 'brass');
  // Frothy ivory foam crown across both faces & plaque core
  g.box(137, 53, 92, 143, 55, 97, 0xf4ecd8, 'plaster');
  g.box(138, 55, 92, 141, 56, 97, 0xf4ecd8, 'plaster');

  // ---------------------------------------------------------------------------
  // 7. Side & Rear Courtyard Storytelling Props (All 4 Elevations Complete!)
  // ---------------------------------------------------------------------------
  // +X cellar bulkhead hatch doors & stacked barrels
  for (let i = 0; i < 12; i += 1) {
    g.box(f1X1 + 1, floorY + 1, 36, f1X1 + 14 - i, floorY + 1 + i, 56, oakDoor, 'timber');
    g.box(f1X1 + 1, floorY + 1 + i, 36, f1X1 + 14 - i, floorY + 1 + i, 56, (i % 4 === 0) ? ironPaint : oakDoor, (i % 4 === 0) ? 'iron' : 'timber');
  }
  drawBarrel(g, 134, floorY + 1, 66, 14, 5.0, barrelOak, ironPaint, endgrainWood);
  // -X kitchen spice crate stack beside chimney base
  g.box(15, floorY + 1, 74, 25, floorY + 11, 86, oakDoor, 'timber');
  g.box(16, floorY + 11, 75, 24, floorY + 19, 85, barrelOak, 'timber');
  // Rear yard hanging iron lantern + crate + ale cask
  g.box(61, 41, f1Z0 - 5, 63, 43, f1Z0, ironPaint, 'iron');
  drawLine6(g, 62, 42, f1Z0 - 4, 62, 36, f1Z0 - 4, ironPaint, 'iron', 0.65);
  drawLantern(g, 62, 28, f1Z0 - 4, ironPaint, 'iron', taproomGlow, warmGlass, 2, 6);
  drawBarrel(g, 92, floorY + 1, 14, 15, 5.2, barrelOak, ironPaint, endgrainWood);
  g.box(50, floorY + 1, 12, 62, floorY + 10, 20, oakDoor, 'timber');
  // Rear copper/iron downspout anchored solidly from eave to cobble
  drawBeam6(g, f2X0 + 4, 2, f1Z0 - 2, f2X0 + 4, f2TopY - 2, f1Z0 - 2, ironPaint, 'iron', 1, 0, 1);
  g.box(f2X0 + 4, f2TopY - 2, roofZ0 + 1, f2X0 + 6, f2TopY, f1Z0 - 1, ironPaint, 'iron');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_front_steps`,
      minX: -1.0,
      maxX: 1.0,
      minZ: 2.4,
      maxZ: 3.2,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_front_porch`,
      minX: -2.7,
      maxX: 2.7,
      minZ: 1.3,
      maxZ: 2.4,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_taproom_floor`,
      minX: -2.4,
      maxX: 2.4,
      minZ: -2.1,
      maxZ: 1.3,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_rear_yard`,
      minX: -2.5,
      maxX: 2.5,
      minZ: -3.1,
      maxZ: -2.3,
      topY: 0.1,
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
  name: '晨星金炉酒馆',
  nameEn: 'Morningstar Golden Hearth Tavern',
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
