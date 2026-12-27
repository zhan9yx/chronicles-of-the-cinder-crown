/**
 * @file src/content/packs/buildings_civic/regional_guildhalls_and_manors/ghl_morningstar_adventurers_guildhall.js
 * Morningstar Adventurers Guildhall (`wildflower_meadow`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (7.20m W x 6.60m H x 5.80m D -> 144 x 132 x 116 vox):
 * - Two-story half-timber and cream-limestone Adventurers Guild HQ on coursed stone plinth
 * - Proud 2-vox sculptural crossed-swords-and-shield gable crest projecting over the main portal
 * - Sheltered timber bounty-noticeboard porch with posted parchment quests and wax seals
 * - Wide oak entrance archway (1.40m unobstructed clear width, 2.05m clear height) opening
 *   onto a furnished warm hall interior with reception counter, crimson runner, and chandelier
 * - Steep terracotta barrel-tiled pitched roof with front cross-gable, dormers, stone chimney,
 *   exposed rafter tails, and octagonal bronze bell cupola crowning exact 6.60m peak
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
  drawBeam6,
  drawBracketLantern,
  drawCornerQuoins,
  drawFlowerBox,
  drawHangingLantern,
  drawWallBanner,
  drawWindowX,
  drawWindowZ,
  fillBox,
  fillCylinder,
  fillOctagon,
  finishGuildhallHandle,
  hash2,
  makeToneNoise,
  pinFootprintBounds,
} from './guildhall_helpers.js';

export const entryId = 'ghl_morningstar_adventurers_guildhall';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const CANONICAL_SUB_BIOME_ID = 'dawncrest_alluvial_farmland';
export const ATLAS_BELT_ID = 'windward_meadows';
export const POLITY_ID = 'kingdom_morningstar';
export const DOOR_CLEAR_WIDTH_M = 1.4; // 28 vox unobstructed oak archway (x = 62..89)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'brass',
  'iron',
  'fabric',
  'glass',
  'foliage',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

/**
 * Proud 2-vox sculptural crossed-swords-and-shield crest on cream plaster gable tympanum.
 */
function drawCrossedSwordsShieldCrest(g, cx, cy, zWall, steelFn, ironFn, brassFn, redShieldFn, ivoryFn) {
  const zBack = zWall + 1;
  const zMid = zWall + 2;
  const zFront = zWall + 3;

  // Crossed iron broadsword blades behind shield (2-vox thick 6-connected diagonals!)
  drawBeam6(g, cx - 12, cy - 10, zBack, cx + 11, cy + 12, zBack, steelFn, 'iron', 1, 1, 1);
  drawBeam6(g, cx + 11, cy - 10, zBack, cx - 12, cy + 12, zBack, steelFn, 'iron', 1, 1, 1);

  // Brass pommels & angled crossguards above/below shield flanks
  for (const [gx, gy] of [[cx - 9, cy + 9], [cx + 8, cy + 9]]) {
    fillBox(g, gx - 2, gy - 1, zBack, gx + 2, gy + 1, zMid, brassFn, 'brass');
  }
  for (const [px, py] of [[cx - 12, cy + 12], [cx + 11, cy + 12]]) {
    fillBox(g, px - 1, py - 1, zBack, px + 2, py + 2, zMid, brassFn, 'brass');
  }
  // Hilts leading from crossguards to pommels
  drawBeam6(g, cx - 11, cy + 11, zBack, cx - 9, cy + 9, zBack, ironFn, 'iron', 1, 1, 1);
  drawBeam6(g, cx + 10, cy + 11, zBack, cx + 8, cy + 9, zBack, ironFn, 'iron', 1, 1, 1);

  // Proud Heater Shield (15 vox wide x 17 vox tall, projecting zWall+1 .. zWall+3)
  for (let dy = -9; dy <= 7; dy += 1) {
    const hw = dy >= 0 ? 7 : Math.max(0, Math.round(7 * (1 - ((-dy) / 10) * ((-dy) / 10))));
    const y = cy + dy;
    for (let dx = -hw; dx <= hw; dx += 1) {
      const x = cx + dx;
      const isBorder = Math.abs(dx) === hw || dy === 7 || (dy < 0 && Math.abs(dx) >= hw - 1);
      const isStarVert = Math.abs(dx) <= 1 && Math.abs(dy) <= 4;
      const isStarHoriz = Math.abs(dy) <= 1 && Math.abs(dx) <= 4;
      const isStarCore = Math.abs(dx) <= 1 && Math.abs(dy) <= 1;
      const isQuarter = (dx < 0 && dy > 1) || (dx > 0 && dy < -1);
      if (isBorder) {
        fillBox(g, x, y, zBack, x, y, zFront, brassFn, 'brass');
      } else if (isStarCore) {
        fillBox(g, x, y, zBack, x, y, zFront, brassFn, 'brass');
      } else if (isStarVert || isStarHoriz) {
        fillBox(g, x, y, zBack, x, y, zFront, ivoryFn, 'plaster');
      } else {
        fillBox(g, x, y, zBack, x, y, zMid, isQuarter ? redShieldFn : ivoryFn, isQuarter ? 'tile' : 'plaster');
      }
    }
  }
}

/**
 * Timber-framed bounty noticeboard with pinned parchment quests and red wax seals.
 */
function drawBountyBoard(g, bx0, bx1, baseY, bz, timberFn, brassFn, ironFn, parchmentFn, waxFn) {
  // Grounded twin posts
  fillBox(g, bx0, baseY, bz, bx0 + 1, baseY + 26, bz + 1, timberFn, 'timber');
  fillBox(g, bx1 - 1, baseY, bz, bx1, baseY + 26, bz + 1, timberFn, 'timber');
  // Recessed cork/oak backing board
  fillBox(g, bx0 + 2, baseY + 10, bz, bx1 - 2, baseY + 24, bz, (x, y) => (
    shadeColorHex(0x6e4b2e, (y % 3 === 0) ? 0.92 : 1.04)
  ), 'timber');
  // Framing rails & iron corner straps
  fillBox(g, bx0, baseY + 9, bz, bx1, baseY + 10, bz + 1, timberFn, 'timber');
  fillBox(g, bx0, baseY + 24, bz, bx1, baseY + 25, bz + 1, timberFn, 'timber');
  fillBox(g, bx0, baseY + 24, bz, bx0 + 1, baseY + 25, bz + 1, ironFn, 'iron');
  fillBox(g, bx1 - 1, baseY + 24, bz, bx1, baseY + 25, bz + 1, ironFn, 'iron');
  // Pinned quest sheets (4 staggered parchments!)
  const sheets = [
    [bx0 + 3, baseY + 18, bx0 + 6, baseY + 22],
    [bx0 + 8, baseY + 16, bx0 + 12, baseY + 22],
    [bx0 + 4, baseY + 12, bx0 + 8, baseY + 16],
    [bx0 + 10, baseY + 12, bx0 + 13, baseY + 15],
  ];
  for (const [sx0, sy0, sx1, sy1] of sheets) {
    if (sx1 > bx1 - 2) continue;
    fillBox(g, sx0, sy0, bz, sx1, sy1, bz + 1, parchmentFn, 'fabric');
    // Tiny wax seal / ink pin on top center
    const px = Math.floor((sx0 + sx1) * 0.5);
    g.set(px, sy1, bz + 1, waxFn(px, sy1, bz + 1), 'tile');
    if (sy0 + 1 < sy1) {
      fillBox(g, sx0 + 1, sy0 + 1, bz + 1, sx1 - 1, sy0 + 1, bz + 1, 0x5c4734, 'fabric');
    }
  }
  // Tiny brass nameplate on top rail
  fillBox(g, Math.floor((bx0 + bx1) * 0.5) - 2, baseY + 24, bz + 1, Math.floor((bx0 + bx1) * 0.5) + 2, baseY + 25, bz + 1, brassFn, 'brass');
}

function buildGrid() {
  // Occupied exact bounds: X = 4..147 (144 = 7.20m), Y = 0..131 (132 = 6.60m), Z = 4..119 (116 = 5.80m)
  const g = new VoxelCraftGrid(152, 138, 124, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 147;
  const zMin = 4;
  const zMax = 119;
  const cx = 76;
  const cz = 62;

  // Orthogonal cause-driven Morningstar painters (quantized for AO >= 0.25)
  const apronXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x9b9588,
    plane: 'xz',
    blockW: 10,
    blockD: 10,
    mortarHex: 0x6c685d,
    variation: 0.06,
    seed: 1101,
  });
  const plinthXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x8a8376,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x5a544a,
    variation: 0.06,
    seed: 1107,
  });
  const plinthZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x847d70,
    plane: 'zy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x544f46,
    variation: 0.06,
    seed: 1109,
  });
  const limestoneXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xdccdb0,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0xb1a084,
    variation: 0.05,
    seed: 1117,
  });
  const limestoneZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xd5c6a8,
    plane: 'zy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0xaa997d,
    variation: 0.05,
    seed: 1123,
  });
  const plasterFn = (x, y, z) => {
    const band = Math.floor(y / 8) % 2 === 0 ? 0 : 0.03;
    const h = hash2(x >> 3, y >> 3, 1129);
    return shadeColorHex(lerpColorHex(0xeadcc2, 0xe0cfa9, h), 1 - band);
  };
  const oakXY = paint('timber', 0x543824, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.06 });
  const oakDark = paint('timber', 0x3b2618, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.05 });
  const endgrainFn = (x, y, z) => {
    const h = hash2(x >> 1, y >> 1, 1137);
    return lerpColorHex(0x7d5836, 0xa87c52, h);
  };
  const terracottaTile = (x, y, z) => {
    const row = Math.floor((x + z) / 4);
    const course = Math.floor(z / 4);
    const col = Math.floor((x + (course & 1) * 3) / 6);
    const h = hash2(col, course, 1151);
    const base = h < 0.35 ? 0xa4462c : h < 0.72 ? 0xbc5737 : 0x8f3a24;
    return shadeColorHex(base, (row % 2 === 0) ? 0.94 : 1.05);
  };
  const terracottaSideSlope = (x, y, z) => {
    const course = Math.floor(y / 3);
    const col = Math.floor((x + (course & 1) * 3) / 6);
    const h = hash2(col, course, 1153);
    const base = h < 0.36 ? 0xa5472d : h < 0.74 ? 0xbd5938 : 0x8f3b26;
    return shadeColorHex(base, (course % 2 === 0) ? 0.93 : 1.04);
  };
  const redCrestTile = (x, y) => shadeColorHex(0x9e2527, (y % 4 === 0) ? 0.93 : 1.04);
  const bannerRed = (x, y) => shadeColorHex(0x8e2228, ((x + y) % 6 === 0) ? 0.94 : 1.04);
  const brassFn = (x, y, z) => {
    const b = Math.floor(y / 6) % 2 === 0 ? 0 : 0.2;
    return lerpColorHex(0xb4802a, 0xecc45c, clamp(0.45 + b + 0.2 * Math.sin(x * 0.2 + z * 0.2), 0, 1));
  };
  const ironFn = paint('metal', 0x2a2f36, { variance: 0.04 });
  const steelFn = paint('metal', 0x8d97a4, { variance: 0.05 });
  const foliageFn = makeToneNoise(0x3a6e32, 0x5d9442, 1163, 2);
  const parchmentFn = paint('plaster', 0xe5d3ad, { plane: 'xy', variance: 0.04 });
  const waxFn = () => 0x9c2224;
  const glassFn = (x, y) => lerpColorHex(0xcab686, 0xffe4a0, 0.45 + 0.3 * Math.sin(y * 0.26 + x * 0.18));
  const warmGlow = (x, y, z) => {
    const p = Math.sin(x * 0.28 + y * 0.32 + z * 0.26) * 0.5 + 0.5;
    return p > 0.65 ? 0xffe696 : p > 0.3 ? 0xffb84d : 0xd97d28;
  };
  const hallFloorXZ = (x, y, z) => {
    const tileX = Math.floor(x / 6);
    const tileZ = Math.floor(z / 6);
    return (tileX + tileZ) % 2 === 0 ? 0xd2c3a4 : 0xa3937a;
  };
  const grassEdge = makeToneNoise(0x4f7f38, 0x6c9d48, 1171, 2);

  // ---------------------------------------------------------------------------
  // 1. Flagstone Courtyard Apron & Turf Edge (y = 0..1)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const ex = Math.min(x - xMin, xMax - x);
      const ez = Math.min(z - zMin, zMax - z);
      if (ex < 8 && ez < 8 && ex + ez < 8) continue;
      const isMeadowRim = ex < 4 || ez < 4;
      const mat = isMeadowRim ? 'foliage' : 'stone';
      const fn = isMeadowRim ? grassEdge : apronXZ;
      g.set(x, 0, z, fn(x, 0, z), mat);
      g.set(x, 1, z, fn(x, 1, z), mat);
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, apronXZ, 'stone');

  // Building footprint: main block X = 20..132 (113), Z = 22..84 (63)
  // Porch deck extends forward on +Z: Z = 85..106 (22)
  const wx0 = 20;
  const wx1 = 132;
  const wz0 = 22;
  const wz1 = 84;
  const porchZ1 = 106;
  const floorY = 7;

  // Raised dressed stone foundation plinth (y = 2..7)
  fillBox(g, wx0 - 3, 2, wz0 - 3, wx1 + 3, floorY, wz1 + 3, plinthXY, 'stone');
  fillBox(g, wx0 - 3, 2, wz0 - 3, wx0, floorY, wz1 + 3, plinthZY, 'stone');
  fillBox(g, wx1, 2, wz0 - 3, wx1 + 3, floorY, wz1 + 3, plinthZY, 'stone');
  // Porch terrace deck (+Z)
  fillBox(g, wx0 + 8, 2, wz1 + 1, wx1 - 8, 5, porchZ1, plinthXY, 'ashlar');
  fillBox(g, wx0 + 8, 5, wz1 + 1, wx1 - 8, 5, porchZ1, apronXZ, 'ashlar');
  // Wide approach stairs climbing from apron (y = 2) to porch (y = 5) and interior (y = 7)
  fillBox(g, cx - 22, 2, porchZ1 + 1, cx + 22, 2, porchZ1 + 7, apronXZ, 'ashlar');
  fillBox(g, cx - 20, 3, porchZ1 + 1, cx + 20, 3, porchZ1 + 4, apronXZ, 'ashlar');
  fillBox(g, cx - 18, 4, porchZ1 - 2, cx + 18, 4, porchZ1 + 1, apronXZ, 'ashlar');
  // Threshold step from porch deck (5) to hall floor (7)
  fillBox(g, cx - 16, 6, wz1 + 1, cx + 16, 6, wz1 + 6, limestoneXY, 'ashlar');

  // ---------------------------------------------------------------------------
  // 2. Ground Floor Masonry Core, Hollow Interior & Wide Oak Archway (y = 8..49)
  // ---------------------------------------------------------------------------
  const f1Top = 49;
  fillBox(g, wx0, 8, wz0, wx1, f1Top, wz1, (x, y, z) => {
    if (y < 14) return (x === wx0 || x === wx1) ? plinthZY(x, y, z) : plinthXY(x, y, z);
    return (x === wx0 || x === wx1) ? limestoneZY(x, y, z) : limestoneXY(x, y, z);
  }, 'ashlar');
  // Hollow out spacious guild hall interior
  g.clearBox(wx0 + 4, 8, wz0 + 4, wx1 - 4, f1Top - 1, wz1 - 4);
  // Checkered guild hall floor & crimson hearth runner
  fillBox(g, wx0 + 4, floorY, wz0 + 4, wx1 - 4, floorY, wz1 - 4, hallFloorXZ, 'ashlar');
  fillBox(g, cx - 8, floorY, wz0 + 18, cx + 8, floorY, wz1 - 2, bannerRed, 'fabric');

  // Corner quoins (ground floor limestone corners)
  drawCornerQuoins(g, wx0 - 1, wz0 - 1, 1, 1, 8, f1Top - 2, limestoneXY, 'ashlar');
  drawCornerQuoins(g, wx1 + 1, wz0 - 1, -1, 1, 8, f1Top - 2, limestoneXY, 'ashlar');
  drawCornerQuoins(g, wx0 - 1, wz1 + 1, 1, -1, 8, f1Top - 2, limestoneXY, 'ashlar');
  drawCornerQuoins(g, wx1 + 1, wz1 + 1, -1, -1, 8, f1Top - 2, limestoneXY, 'ashlar');

  // Ground-floor horizontal timber fascia / jetty belt course
  fillBox(g, wx0 - 2, f1Top - 1, wz0 - 2, wx1 + 2, f1Top + 1, wz1 + 2, oakDark, 'timber');

  // Interior Guild Hall Furnishings visible through the wide archway
  // Oak reception counter across rear-center
  fillBox(g, cx - 22, 8, wz0 + 18, cx + 22, 16, wz0 + 25, oakXY, 'timber');
  fillBox(g, cx - 23, 17, wz0 + 17, cx + 23, 18, wz0 + 26, endgrainFn, 'endgrain');
  // Ledger scroll & brass bell on counter
  fillBox(g, cx - 10, 19, wz0 + 20, cx - 4, 20, wz0 + 23, parchmentFn, 'fabric');
  fillCylinder(g, cx + 10, wz0 + 21, 19, 21, 1.5, brassFn, 'brass');
  // Warm Guild Hearth glow on rear interior wall
  fillBox(g, cx - 10, 8, wz0 + 4, cx + 10, 26, wz0 + 9, plinthXY, 'stone');
  g.clearBox(cx - 6, 9, wz0 + 6, cx + 6, 18, wz0 + 10);
  fillBox(g, cx - 4, 9, wz0 + 6, cx + 4, 15, wz0 + 6, warmGlow, 'emissive_rune');
  fillBox(g, cx - 5, 8, wz0 + 6, cx + 5, 8, wz0 + 8, oakDark, 'endgrain');
  // Hanging iron hall chandelier suspended from hall ceiling (f1Top - 1)
  fillBox(g, wx0 + 4, f1Top, wz0 + 4, wx1 - 4, f1Top, wz1 - 4, oakDark, 'timber');
  drawHangingLantern(g, cx, f1Top, cz - 4, 6, ironFn, 'iron', brassFn, warmGlow);

  // WIDE OAK ARCHWAY: exact unobstructed clear box x = 62..89 (28 vox = 1.40m!), y = 8..48 (2.05m!), z = wz1-4..wz1+3
  const doorX0 = 62;
  const doorX1 = 89;
  const doorTopY = 48;
  g.clearBox(doorX0, 8, wz1 - 4, doorX1, doorTopY, wz1 + 4);
  // Heavy sculpted oak arch frame strictly OUTSIDE the clear box
  fillBox(g, doorX0 - 4, 8, wz1 - 1, doorX0 - 1, 44, wz1 + 3, oakDark, 'timber');
  fillBox(g, doorX1 + 1, 8, wz1 - 1, doorX1 + 4, 44, wz1 + 3, oakDark, 'timber');
  // Dressed limestone arch pillars & keystone collar outside portal
  fillBox(g, doorX0 - 6, 8, wz1 + 1, doorX0 - 4, 44, wz1 + 3, plinthXY, 'ashlar');
  fillBox(g, doorX1 + 4, 8, wz1 + 1, doorX1 + 6, 44, wz1 + 3, plinthXY, 'ashlar');
  // Open oak double door leaves swung back flush beside interior jambs
  fillBox(g, doorX0 - 1, 8, wz1 - 14, doorX0 - 1, 40, wz1 - 3, oakXY, 'timber');
  fillBox(g, doorX1 + 1, 8, wz1 - 14, doorX1 + 1, 40, wz1 - 3, oakXY, 'timber');
  fillBox(g, doorX0 - 1, 18, wz1 - 13, doorX0 - 1, 20, wz1 - 4, ironFn, 'iron');
  fillBox(g, doorX1 + 1, 18, wz1 - 13, doorX1 + 1, 20, wz1 - 4, ironFn, 'iron');
  // Over-door timber lintel beam above doorTopY + 1
  fillBox(g, doorX0 - 7, doorTopY + 1, wz1 - 1, doorX1 + 7, doorTopY + 3, wz1 + 4, oakDark, 'timber');
  fillBox(g, cx - 3, doorTopY + 1, wz1 + 3, cx + 3, doorTopY + 4, wz1 + 5, brassFn, 'brass');
  // Re-clear portal guarantee (zero encroachment!)
  g.clearBox(doorX0, 8, wz1 - 5, doorX1, doorTopY, wz1 + 5);

  // Ground-floor arched glowing windows on front flanks, sides, and rear
  const winOpts = {
    frameFn: oakDark,
    sillFn: plinthXY,
    glassFn,
    glowFn: warmGlow,
    sillMat: 'ashlar',
    frameMat: 'timber',
    arched: true,
    depth: 3,
    trimCol: brassFn,
    trimMat: 'brass',
  };
  drawWindowZ(g, 32, 46, 20, 38, wz1, 1, winOpts);
  drawWindowZ(g, 106, 120, 20, 38, wz1, 1, winOpts);
  // Side 1F windows
  drawWindowX(g, 36, 48, 20, 38, wx0, -1, winOpts);
  drawWindowX(g, 58, 70, 20, 38, wx0, -1, winOpts);
  drawWindowX(g, 36, 48, 20, 38, wx1, 1, winOpts);
  drawWindowX(g, 58, 70, 20, 38, wx1, 1, winOpts);
  // Rear 1F windows + recessed rear service door
  drawWindowZ(g, 32, 46, 20, 38, wz0, -1, winOpts);
  drawWindowZ(g, 106, 120, 20, 38, wz0, -1, winOpts);
  // Rear service door framed left of chimney
  fillBox(g, 50, 8, wz0 - 1, 61, 32, wz0 + 2, oakXY, 'timber');
  fillBox(g, 48, 8, wz0 - 2, 50, 33, wz0 + 1, plinthXY, 'ashlar');
  fillBox(g, 61, 8, wz0 - 2, 63, 33, wz0 + 1, plinthXY, 'ashlar');
  fillBox(g, 48, 33, wz0 - 2, 63, 35, wz0 + 1, plinthXY, 'ashlar');
  fillBox(g, 51, 16, wz0 - 1, 60, 17, wz0 - 1, ironFn, 'iron');
  fillBox(g, 51, 25, wz0 - 1, 60, 26, wz0 - 1, ironFn, 'iron');
  g.set(59, 20, wz0 - 2, brassFn(59, 20, wz0 - 2), 'brass');

  // ---------------------------------------------------------------------------
  // 3. Sheltered Timber Bounty-Noticeboard Porch (+Z)
  // ---------------------------------------------------------------------------
  const pPosts = [30, 56, 96, 122];
  for (const px of pPosts) {
    // Stone plinth foot anchored on terrace deck (y = 6..14)
    fillBox(g, px - 2, 6, porchZ1 - 4, px + 2, 13, porchZ1, plinthXY, 'ashlar');
    // Heavy chamfered oak porch post climbing to roof plate (y = 14..49)
    fillBox(g, px - 1, 14, porchZ1 - 3, px + 1, 49, porchZ1 - 1, oakDark, 'timber');
    // Decorative angled knee braces up into eave beam
    drawBeam6(g, px, 38, porchZ1 - 3, px, 47, wz1 + 14, oakDark, 'timber', 1, 1, 1);
    if (px < cx) {
      drawBeam6(g, px, 40, porchZ1 - 2, px + 8, 48, porchZ1 - 2, oakDark, 'timber', 1, 1, 1);
    } else {
      drawBeam6(g, px, 40, porchZ1 - 2, px - 8, 48, porchZ1 - 2, oakDark, 'timber', 1, 1, 1);
    }
  }
  // Porch eave lintel beam across front posts
  fillBox(g, 28, 47, porchZ1 - 4, 124, 50, porchZ1, oakDark, 'timber');
  // Porch lean-to terracotta roofs flanking central grand gable entrance!
  for (const [rx0, rx1] of [[24, 56], [96, 128]]) {
    for (let z = wz1 + 1; z <= porchZ1 + 3; z += 1) {
      const t = (z - (wz1 + 1)) / Math.max(1, porchZ1 + 3 - (wz1 + 1));
      const yTop = Math.round(57 - t * 9);
      fillBox(g, rx0, yTop - 2, z, rx1, yTop - 1, z, oakXY, 'timber');
      fillBox(g, rx0, yTop, z, rx1, yTop + 1, z, terracottaTile, 'tile');
    }
  }
  // Sheltered BOUNTY NOTICEBOARD prominently displayed on front-right porch bay!
  drawBountyBoard(g, 99, 118, 6, porchZ1 - 4, oakXY, brassFn, ironFn, parchmentFn, waxFn);
  // Adventurer supply crate + oak barrel on front-left porch bay
  fillBox(g, 33, 6, wz1 + 6, 44, 15, wz1 + 16, oakXY, 'timber');
  fillBox(g, 33, 15, wz1 + 6, 44, 16, wz1 + 16, endgrainFn, 'endgrain');
  fillBox(g, 33, 9, wz1 + 16, 44, 10, wz1 + 16, ironFn, 'iron');
  fillCylinder(g, 48, wz1 + 11, 6, 17, 4.2, oakXY, 'timber');
  fillCylinder(g, 48, wz1 + 11, 9, 10, 4.4, ironFn, 'iron');
  fillCylinder(g, 48, wz1 + 11, 14, 15, 4.4, ironFn, 'iron');

  // Porch railing sections flanking the steps
  fillBox(g, 30, 15, porchZ1 - 3, 55, 16, porchZ1 - 1, oakDark, 'timber');
  fillBox(g, 97, 15, porchZ1 - 3, 122, 16, porchZ1 - 1, oakDark, 'timber');
  for (let bx = 34; bx <= 52; bx += 4) {
    fillBox(g, bx, 6, porchZ1 - 2, bx + 1, 15, porchZ1 - 2, oakXY, 'timber');
  }
  for (let bx = 100; bx <= 118; bx += 4) {
    fillBox(g, bx, 6, porchZ1 - 2, bx + 1, 15, porchZ1 - 2, oakXY, 'timber');
  }

  // Hanging lantern under central entrance arch porch
  drawBracketLantern(g, doorX0 - 7, 36, wz1 + 3, 0, 1, ironFn, 'iron', brassFn, warmGlow);
  drawBracketLantern(g, doorX1 + 7, 36, wz1 + 3, 0, 1, ironFn, 'iron', brassFn, warmGlow);

  // Side firewood lean-to rack against rear-left wall (-X/-Z)
  fillBox(g, wx0 - 8, 2, wz0 + 2, wx0 - 1, 20, wz0 + 18, oakDark, 'timber');
  g.clearBox(wx0 - 7, 2, wz0 + 4, wx0 - 1, 18, wz0 + 16);
  for (let ry = 4; ry <= 14; ry += 3) {
    for (let rz = wz0 + 5; rz <= wz0 + 15; rz += 3) {
      fillBox(g, wx0 - 7, ry, rz, wx0 - 1, ry + 1, rz + 1, endgrainFn, 'endgrain');
    }
  }
  fillBox(g, wx0 - 9, 20, wz0 + 1, wx0, 22, wz0 + 19, terracottaTile, 'tile');

  // ---------------------------------------------------------------------------
  // 4. Jetty-Overhanging Second Story Half-Timber Hall (y = 50..82)
  // ---------------------------------------------------------------------------
  const ux0 = wx0 - 3;
  const ux1 = wx1 + 3;
  const uz0 = wz0 - 3;
  const uz1 = wz1 + 3;
  const f2Bot = 50;
  const f2Top = 82;

  // Exposed projecting oak jetty corbels supporting overhang (skip front portal span!)
  for (let bx = wx0 + 4; bx <= wx1 - 4; bx += 8) {
    if (bx + 1 < doorX0 - 2 || bx > doorX1 + 2) {
      fillBox(g, bx, 46, uz1 - 3, bx + 1, 49, uz1 + 1, endgrainFn, 'endgrain');
    }
    fillBox(g, bx, 46, uz0 - 1, bx + 1, 49, uz0 + 3, endgrainFn, 'endgrain');
  }
  for (let bz = wz0 + 4; bz <= wz1 - 4; bz += 8) {
    fillBox(g, ux0 - 1, 46, bz, ux0 + 3, 49, bz + 1, endgrainFn, 'endgrain');
    fillBox(g, ux1 - 3, 46, bz, ux1 + 1, 49, bz + 1, endgrainFn, 'endgrain');
  }

  // Cream plaster upper storey shell
  fillBox(g, ux0, f2Bot, uz0, ux1, f2Top, uz1, plasterFn, 'plaster');
  g.clearBox(ux0 + 4, f2Bot + 2, uz0 + 4, ux1 - 4, f2Top - 2, uz1 - 4);
  fillBox(g, ux0 + 4, f2Bot, uz0 + 4, ux1 - 4, f2Bot + 1, uz1 - 4, oakXY, 'timber');

  // Half-timber dark oak framing grid (vertical posts, horizontal rails, X/diagonal braces)
  const postXs = [ux0, 34, 52, 68, 84, 100, 118, ux1];
  for (const px of postXs) {
    fillBox(g, px - 1, f2Bot, uz1 - 1, px + 1, f2Top, uz1 + 1, oakDark, 'timber');
    fillBox(g, px - 1, f2Bot, uz0 - 1, px + 1, f2Top, uz0 + 1, oakDark, 'timber');
  }
  const postZs = [uz0, 34, 50, 62, 74, uz1];
  for (const pz of postZs) {
    fillBox(g, ux0 - 1, f2Bot, pz - 1, ux0 + 1, f2Top, pz + 1, oakDark, 'timber');
    fillBox(g, ux1 - 1, f2Bot, pz - 1, ux1 + 1, f2Top, pz + 1, oakDark, 'timber');
  }
  // Horizontal framing rails (sill, mid, eaves plate)
  for (const ry of [f2Bot, 60, f2Top - 1]) {
    fillBox(g, ux0 - 1, ry, uz0 - 1, ux1 + 1, ry + 1, uz0 + 1, oakDark, 'timber');
    fillBox(g, ux0 - 1, ry, uz1 - 1, ux1 + 1, ry + 1, uz1 + 1, oakDark, 'timber');
    fillBox(g, ux0 - 1, ry, uz0 - 1, ux0 + 1, ry + 1, uz1 + 1, oakDark, 'timber');
    fillBox(g, ux1 - 1, ry, uz0 - 1, ux1 + 1, ry + 1, uz1 + 1, oakDark, 'timber');
  }
  // Diagonal half-timber jetty braces on front/rear/side corner panels
  drawBeam6(g, ux0 + 1, f2Bot + 2, uz1, 33, 59, uz1, oakDark, 'timber', 1, 1, 1);
  drawBeam6(g, ux1 - 2, f2Bot + 2, uz1, 119, 59, uz1, oakDark, 'timber', 1, 1, 1);
  drawBeam6(g, ux0 + 1, f2Bot + 2, uz0, 33, 59, uz0, oakDark, 'timber', 1, 1, 1);
  drawBeam6(g, ux1 - 2, f2Bot + 2, uz0, 119, 59, uz0, oakDark, 'timber', 1, 1, 1);
  drawBeam6(g, ux0, f2Bot + 2, uz0 + 2, ux0, 59, 32, oakDark, 'timber', 1, 1, 1);
  drawBeam6(g, ux1, f2Bot + 2, uz0 + 2, ux1, 59, 32, oakDark, 'timber', 1, 1, 1);
  drawBeam6(g, ux0, f2Bot + 2, uz1 - 2, ux0, 59, 75, oakDark, 'timber', 1, 1, 1);
  drawBeam6(g, ux1, f2Bot + 2, uz1 - 2, ux1, 59, 75, oakDark, 'timber', 1, 1, 1);

  // Upper storey glowing casement hall windows on ALL 4 facades
  const win2Opts = {
    frameFn: oakDark,
    sillFn: oakXY,
    glassFn,
    glowFn: warmGlow,
    sillMat: 'timber',
    frameMat: 'timber',
    arched: false,
    depth: 3,
  };
  // Front upper flanking windows
  drawWindowZ(g, 37, 49, 63, 76, uz1, 1, win2Opts);
  drawWindowZ(g, 103, 115, 63, 76, uz1, 1, win2Opts);
  // Central arched guild-master window behind/below gable crest (moved cleanly to rear + sides; front center gets grand crest & twin banners!)
  drawFlowerBox(g, 36, 50, 61, uz1 + 1, uz1 + 3, oakXY, foliageFn, 0xd94848);
  drawFlowerBox(g, 102, 116, 61, uz1 + 1, uz1 + 3, oakXY, foliageFn, 0xe8b93c);
  // Side 2F windows with flower boxes
  drawWindowX(g, 37, 47, 63, 76, ux0, -1, win2Opts);
  drawWindowX(g, 64, 72, 63, 76, ux0, -1, win2Opts);
  drawWindowX(g, 37, 47, 63, 76, ux1, 1, win2Opts);
  drawWindowX(g, 64, 72, 63, 76, ux1, 1, win2Opts);
  // Rear 2F windows
  drawWindowZ(g, 37, 49, 63, 76, uz0, -1, win2Opts);
  drawWindowZ(g, 103, 115, 63, 76, uz0, -1, win2Opts);
  drawWindowZ(g, 68, 84, 62, 78, uz0, -1, winOpts);

  // Twin rear crimson Morningstar banner flanking rear arched window
  drawWallBanner(g, 58, 79, uz0 - 1, -1, 3, 18, bannerRed, brassFn, ironFn, 'fabric');
  drawWallBanner(g, 94, 79, uz0 - 1, -1, 3, 18, bannerRed, brassFn, ironFn, 'fabric');

  // ---------------------------------------------------------------------------
  // 5. Steep Terracotta Pitched Roof, Front Cross-Gable & Proud Crest! (y = 82..112)
  // ---------------------------------------------------------------------------
  const ridgeY = 109;
  const roofOverX = 6;
  const roofOverZ = 6;
  const halfSpanZ = (uz1 - uz0) * 0.5 + roofOverZ; // ~39.5

  // Fill gable end triangle walls (X = ux0, ux1) before laying sloped roof shells
  for (let y = f2Top; y <= ridgeY - 2; y += 1) {
    const t = (y - f2Top) / Math.max(1, ridgeY - f2Top);
    const hz = Math.round((uz1 - uz0) * 0.5 * (1 - t));
    if (hz < 1) continue;
    fillBox(g, ux0, y, cz - hz, ux0 + 2, y, cz + hz, plasterFn, 'plaster');
    fillBox(g, ux1 - 2, y, cz - hz, ux1, y, cz + hz, plasterFn, 'plaster');
    if (y % 8 === 0) {
      fillBox(g, ux0 - 1, y, cz - hz, ux0, y + 1, cz + hz, oakDark, 'timber');
      fillBox(g, ux1, y, cz - hz, ux1 + 1, y + 1, cz + hz, oakDark, 'timber');
    }
  }
  // King-post vertical timber truss & diagonal gable struts on East/West peaks
  for (const gx of [ux0, ux1]) {
    fillBox(g, gx, f2Top, cz - 1, gx, ridgeY - 3, cz + 1, oakDark, 'timber');
    drawBeam6(g, gx, f2Top + 2, cz - 14, gx, f2Top + 14, cz - 2, oakDark, 'timber', 0, 1, 1);
    drawBeam6(g, gx, f2Top + 2, cz + 14, gx, f2Top + 14, cz + 2, oakDark, 'timber', 0, 1, 1);
  }
  const gHalfW = 24;
  const gFrontZ = uz1 + 10;
  const gPeakY = 109;
  // Steep terracotta pitched main roof slopes (4 vox thick + ridge cap!)
  for (let x = ux0 - roofOverX; x <= ux1 + roofOverX; x += 1) {
    for (let dz = 0; dz <= Math.ceil(halfSpanZ); dz += 1) {
      const t = dz / halfSpanZ;
      const ySurf = Math.round(ridgeY - t * (ridgeY - f2Top + 3));
      for (const sgn of [-1, 1]) {
        const z = cz + sgn * dz;
        // Skip main front overhang where the projecting cross-gable wing rises so roof never slices the crest!
        if (sgn === 1 && Math.abs(x - cx) <= gHalfW && z >= uz1 - 2) {
          continue;
        }
        fillBox(g, x, ySurf - 2, z, x, ySurf - 1, z, oakDark, 'timber');
        fillBox(g, x, ySurf, z, x, ySurf + 1, z, terracottaTile, 'tile');
      }
    }
    // Exposed dark timber rafter tails underneath eaves every 6 vox (anchored into wall!)
    if (x >= ux0 && x <= ux1 - 1 && (x - ux0) % 6 === 0) {
      fillBox(g, x, f2Top - 2, uz0 - roofOverZ + 1, x + 1, f2Top, uz0 - 1, endgrainFn, 'endgrain');
      if (Math.abs(x - cx) > gHalfW + 1) {
        fillBox(g, x, f2Top - 2, uz1 + 1, x + 1, f2Top, uz1 + roofOverZ - 1, endgrainFn, 'endgrain');
      }
    }
    // Gilded brass ridge beam
    fillBox(g, x, ridgeY + 1, cz - 1, x, ridgeY + 2, cz + 1, (px, py) => (
      (px % 8 < 2 && py === ridgeY + 2) ? brassFn(px, py, cz) : terracottaTile(px, py, cz)
    ), (x % 8 < 2) ? 'brass' : 'tile');
  }

  // Front cross-gable projecting over the grand portal (X = 52..100, Z = cz..uz1+12)
  for (let y = 50; y <= gPeakY - 2; y += 1) {
    const t = Math.max(0, (y - f2Top) / Math.max(1, gPeakY - f2Top));
    const hw = Math.round(gHalfW * (1 - t));
    if (hw < 1) continue;
    // Solid cream-plaster front gable facade & cross-wing return walls
    fillBox(g, cx - hw, y, gFrontZ - 2, cx + hw, y, gFrontZ, plasterFn, 'plaster');
    if (y >= f2Top) {
      fillBox(g, cx - hw, y, cz, cx - hw + 2, y, gFrontZ - 2, plasterFn, 'plaster');
      fillBox(g, cx + hw - 2, y, cz, cx + hw, y, gFrontZ - 2, plasterFn, 'plaster');
    }
  }
  // Support wing under front gable projection (connects seamlessly to porch beam!)
  fillBox(g, cx - gHalfW, 50, uz1, cx + gHalfW, f2Top, gFrontZ, plasterFn, 'plaster');
  fillBox(g, cx - gHalfW, 50, uz1, cx - gHalfW + 2, f2Top, gFrontZ, oakDark, 'timber');
  fillBox(g, cx + gHalfW - 2, 50, uz1, cx + gHalfW, f2Top, gFrontZ, oakDark, 'timber');
  fillBox(g, cx - gHalfW, 50, gFrontZ - 1, cx + gHalfW, 52, gFrontZ + 1, oakDark, 'timber');
  // Cross-gable timber framing horizontal belt (interrupted behind crest for clean relief!)
  fillBox(g, cx - gHalfW, f2Top - 1, gFrontZ - 1, cx - 15, f2Top + 1, gFrontZ + 1, oakDark, 'timber');
  fillBox(g, cx + 15, f2Top - 1, gFrontZ - 1, cx + gHalfW, f2Top + 1, gFrontZ + 1, oakDark, 'timber');
  // Front cross-gable pitched terracotta bargeboards & roof slopes
  for (let z = cz; z <= gFrontZ + 4; z += 1) {
    for (let dx = 0; dx <= gHalfW + 4; dx += 1) {
      const t = dx / (gHalfW + 4);
      const ySurf = Math.round(gPeakY - t * (gPeakY - f2Top + 2));
      for (const sgn of [-1, 1]) {
        const x = cx + sgn * dx;
        const isBarge = z >= gFrontZ + 2;
        fillBox(g, x, ySurf - 2, z, x, ySurf - 1, z, oakDark, 'timber');
        fillBox(g, x, ySurf, z, x, ySurf + 1, z, isBarge ? oakDark : terracottaSideSlope, isBarge ? 'timber' : 'tile');
      }
    }
  }
  // Gilded spear finial crowning front gable apex
  fillBox(g, cx - 1, gPeakY, gFrontZ + 1, cx + 1, gPeakY + 7, gFrontZ + 3, brassFn, 'brass');
  fillBox(g, cx, gPeakY + 8, gFrontZ + 2, cx + 1, gPeakY + 10, gFrontZ + 3, brassFn, 'brass');

  // PROUD 2-VOX CROSSED-SWORDS-AND-SHIELD GUILD CREST centered cleanly on front cross-gable!
  drawCrossedSwordsShieldCrest(g, cx, 78, gFrontZ, steelFn, ironFn, brassFn, redCrestTile, plasterFn);
  // Visible crimson Morningstar guild banners flanking the crest on the front cross-gable cheeks!
  drawWallBanner(g, cx - 18, 76, gFrontZ, 1, 3, 19, bannerRed, brassFn, ironFn, 'fabric');
  drawWallBanner(g, cx + 18, 76, gFrontZ, 1, 3, 19, bannerRed, brassFn, ironFn, 'fabric');

  // Side attic gable oculi windows (East & West ends)
  drawWindowX(g, cz - 4, cz + 4, 86, 94, ux0 + 2, -1, {
    frameFn: oakDark, sillFn: limestoneZY, glassFn, glowFn: warmGlow, sillMat: 'ashlar', frameMat: 'timber', arched: true, depth: 2,
  });
  drawWindowX(g, cz - 4, cz + 4, 86, 94, ux1 - 2, 1, {
    frameFn: oakDark, sillFn: limestoneZY, glassFn, glowFn: warmGlow, sillMat: 'ashlar', frameMat: 'timber', arched: true, depth: 2,
  });

  // Tall rear stone chimney with terracotta chimney pots (-Z, off-center X = 42..53)
  fillBox(g, 42, 2, wz0 - 6, 53, 108, wz0 + 3, plinthXY, 'stone');
  fillBox(g, 40, 107, wz0 - 8, 55, 110, wz0 + 5, limestoneXY, 'ashlar');
  fillBox(g, 44, 111, wz0 - 4, 47, 116, wz0 - 1, terracottaTile, 'tile');
  fillBox(g, 49, 111, wz0 - 4, 52, 116, wz0 - 1, terracottaTile, 'tile');

  // Twin rear dormer windows breaking the back roof slope
  for (const dx of [40, 112]) {
    fillBox(g, dx - 7, 83, uz0 - 2, dx + 7, 96, cz - 14, plasterFn, 'plaster');
    fillBox(g, dx - 8, 95, uz0 - 4, dx + 8, 97, cz - 12, terracottaTile, 'tile');
    fillBox(g, dx - 6, 97, uz0 - 3, dx + 6, 99, cz - 12, terracottaTile, 'tile');
    fillBox(g, dx - 3, 99, uz0 - 2, dx + 3, 101, cz - 12, terracottaTile, 'tile');
    drawWindowZ(g, dx - 4, dx + 4, 86, 93, uz0 - 2, -1, win2Opts);
  }

  // ---------------------------------------------------------------------------
  // 6. Central Octagonal Bronze Bell Cupola (Reaching exact y = 131 -> 6.60m!)
  // ---------------------------------------------------------------------------
  const cupBaseY = ridgeY - 3;
  // Square timber-and-ashlar curb seated solidly into ridge
  fillBox(g, cx - 10, cupBaseY - 4, cz - 10, cx + 10, cupBaseY + 2, cz + 10, oakDark, 'timber');
  fillBox(g, cx - 11, cupBaseY + 2, cz - 11, cx + 11, cupBaseY + 3, cz + 11, limestoneXY, 'ashlar');
  // Open octagonal belfry arcade with 4 corner bronze-capped timber piers
  for (const [px, pz] of [[-7, -7], [6, -7], [-7, 6], [6, 6]]) {
    fillBox(g, cx + px, cupBaseY + 4, cz + pz, cx + px + 1, cupBaseY + 13, cz + pz + 1, oakDark, 'timber');
  }
  // Hanging cast-bronze guild bell inside open belfry
  fillBox(g, cx - 1, cupBaseY + 13, cz - 1, cx + 1, cupBaseY + 14, cz + 1, ironFn, 'iron');
  fillCylinder(g, cx, cz, cupBaseY + 10, cupBaseY + 12, 2.2, brassFn, 'brass');
  fillCylinder(g, cx, cz, cupBaseY + 7, cupBaseY + 9, 3.2, brassFn, 'brass');
  fillCylinder(g, cx, cz, cupBaseY + 5, cupBaseY + 6, 4.0, brassFn, 'brass');
  // Cupola eave cornice & bronze bell-shaped dome (y = cupBaseY+14 .. 126)
  fillOctagon(g, cx, cz, cupBaseY + 14, cupBaseY + 14, 10.5, oakDark, 'timber');
  fillOctagon(g, cx, cz, cupBaseY + 15, cupBaseY + 15, 9.8, brassFn, 'brass');
  const domeBase = cupBaseY + 16; // 122
  for (let i = 0; i <= 5; i += 1) {
    const r = Math.max(2.0, 9.0 - i * 1.45);
    fillOctagon(g, cx, cz, domeBase + i, domeBase + i, r, (x, y, z) => (
      lerpColorHex(0x8e6b2e, 0xe8c464, clamp(i / 5 + 0.1 * Math.sin(x * 0.4 + z * 0.4), 0, 1))
    ), 'brass');
  }
  // Morningstar bronze finial reaching exact y = 131 (6.60m!)
  fillBox(g, cx - 1, 127, cz - 1, cx + 1, 131, cz + 1, brassFn, 'brass');
  fillBox(g, cx - 3, 128, cz - 1, cx + 3, 129, cz + 1, brassFn, 'brass');
  fillBox(g, cx - 1, 128, cz - 3, cx + 1, 129, cz + 3, brassFn, 'brass');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_courtyard_apron`,
      minX: -3.5,
      maxX: 3.5,
      minZ: -2.8,
      maxZ: 2.8,
      topY: 0.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_porch_deck`,
      minX: -2.4,
      maxX: 2.4,
      minZ: 1.15,
      maxZ: 2.25,
      topY: 0.3,
      bottomY: 0.1,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_main_hall_floor`,
      minX: -2.6,
      maxX: 2.6,
      minZ: -1.8,
      maxZ: 1.1,
      topY: 0.4,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_upper_hall_floor`,
      minX: -2.75,
      maxX: 2.75,
      minZ: -1.95,
      maxZ: 1.25,
      topY: 2.6,
      bottomY: 2.45,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishGuildhallHandle(entryId, g, ctx, {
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
  name: '晨星冒险者公会大厅',
  nameEn: 'Morningstar Adventurers Guildhall',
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
