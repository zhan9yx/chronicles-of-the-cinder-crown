/**
 * @file src/content/packs/buildings_civic/regional_guildhalls_and_manors/ghl_greyharbor_merchants_exchange.js
 * Greyharbor Merchants Exchange (`coastal_saltmarsh_harbor`, `kingdom_greyharbor_south`).
 *
 * Sculpted at VS = 0.05m (7.20m W x 6.40m H x 5.80m D -> 144 x 128 x 116 vox):
 * - Dressed pale coastal limestone & blue-slate Grand Mercantile Exchange on raised quay terrace
 * - Colonnaded Tuscan front portico with fluted limestone columns & open intercolumniations
 * - Monumental gilded balance-scale pediment medallion projecting from the blue-slate tympanum
 * - Wide arched entrance clearance (1.50m unobstructed clear width, 2.15m clear height)
 * - Glowing arched counting-house windows across all 4 facades with brass balcony rails
 * - Steep blue-slate hipped roof with parapet balustrades, twin dormers, and a grand octagonal
 *   clerestory drum crowned by a ribbed verdigris copper dome cupola (exact 6.40m peak)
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
  drawCornerQuoins,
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

export const entryId = 'ghl_greyharbor_merchants_exchange';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const CANONICAL_SUB_BIOME_ID = 'coastal_saltmarsh_harbor';
export const ATLAS_BELT_ID = 'eastmere_lowlands';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const DOOR_CLEAR_WIDTH_M = 1.5; // 30 vox unobstructed portico archway (x = 61..90)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'brass',
  'iron',
  'fabric',
  'silk',
  'glass',
  'foliage',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

/**
 * Sculpted gilded balance-scale pediment medallion projecting from the classical tympanum.
 */
function drawBalanceScaleMedallion(g, cx, cy, zWall, goldFn, slateBackFn, ironFn) {
  const zBack = zWall + 1;
  const zMid = zWall + 2;
  const zFront = zWall + 3;

  // Compact central gilded laurel ring framing the balance fulcrum (kept clear of scale pans!)
  for (let dy = -6; dy <= 6; dy += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist > 6.6) continue;
      const isRim = dist >= 5.2;
      const x = cx + dx;
      const y = cy + dy;
      if (isRim) {
        fillBox(g, x, y, zBack, x, y, zMid, goldFn, 'brass');
      } else {
        g.set(x, y, zBack, slateBackFn(x, y, zBack), 'tile');
      }
    }
  }
  // Central balance column & flat stepped plinth base
  fillBox(g, cx - 1, cy - 6, zMid, cx + 1, cy + 7, zFront, goldFn, 'brass');
  fillBox(g, cx - 5, cy - 7, zMid, cx + 5, cy - 6, zFront, goldFn, 'brass');
  // Top pointer finial & wide level balance crossbeam spanning cleanly past central ring
  fillBox(g, cx - 1, cy + 8, zMid, cx + 1, cy + 9, zFront, goldFn, 'brass');
  fillBox(g, cx - 15, cy + 4, zMid, cx + 15, cy + 5, zFront, goldFn, 'brass');
  fillBox(g, cx - 16, cy + 4, zMid, cx - 15, cy + 6, zFront, goldFn, 'brass');
  fillBox(g, cx + 15, cy + 4, zMid, cx + 16, cy + 6, zFront, goldFn, 'brass');
  // Twin wide suspended gold scale pans with crisp V-shaped suspension chains
  for (const sgn of [-1, 1]) {
    const px = cx + sgn * 14;
    drawBeam6(g, px, cy + 4, zMid, px - 3, cy - 2, zMid, ironFn, 'iron', 0, 0, 0);
    drawBeam6(g, px, cy + 4, zMid, px + 3, cy - 2, zMid, ironFn, 'iron', 0, 0, 0);
    fillBox(g, px - 4, cy - 3, zMid, px + 4, cy - 2, zFront, goldFn, 'brass');
    fillBox(g, px - 3, cy - 4, zMid, px + 3, cy - 4, zFront, goldFn, 'brass');
  }
}

/**
 * Stately fluted coastal limestone column with plinth base, bronze necking & capital.
 */
function drawPorticoColumn(g, px, pz, yBot, yTop, ashlarFn, goldFn) {
  // Square plinth & torus base
  fillBox(g, px - 4, yBot, pz - 4, px + 4, yBot + 4, pz + 4, ashlarFn, 'ashlar');
  fillBox(g, px - 3, yBot + 5, pz - 3, px + 3, yBot + 6, pz + 3, goldFn, 'brass');
  // Cylindrical fluted shaft
  fillCylinder(g, px, pz, yBot + 7, yTop - 6, 3.0, (x, y, z) => {
    const ang = Math.atan2(z - pz, x - px);
    const flute = Math.cos(ang * 8) > 0.2 ? 1.04 : 0.93;
    return shadeColorHex(ashlarFn(x, y, z), flute);
  }, 'ashlar');
  // Bronze collar ring & flared capital
  fillCylinder(g, px, pz, yTop - 5, yTop - 4, 3.4, goldFn, 'brass');
  fillBox(g, px - 4, yTop - 3, pz - 4, px + 4, yTop - 1, pz + 4, ashlarFn, 'ashlar');
  fillBox(g, px - 5, yTop - 1, pz - 5, px + 5, yTop, pz + 5, ashlarFn, 'ashlar');
}

function buildGrid() {
  // Occupied exact bounds: X = 4..147 (144 = 7.20m), Y = 0..127 (128 = 6.40m), Z = 4..119 (116 = 5.80m)
  const g = new VoxelCraftGrid(152, 134, 124, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 147;
  const zMin = 4;
  const zMax = 119;
  const cx = 76;
  const cz = 62;

  // Orthogonal Greyharbor maritime limestone & blue-slate painters
  const quayXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xaab0b3,
    plane: 'xz',
    blockW: 10,
    blockD: 10,
    mortarHex: 0x6f777c,
    variation: 0.06,
    seed: 1201,
  });
  const baseStoneXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x879199,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x565f66,
    variation: 0.06,
    seed: 1207,
  });
  const limeXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xd9d4c6,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0xa8a395,
    variation: 0.05,
    seed: 1213,
  });
  const limeZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xd2cdc0,
    plane: 'zy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0xa29d8f,
    variation: 0.05,
    seed: 1217,
  });
  const blueSlate = (x, y, z) => {
    const row = Math.floor((x + z) / 4);
    const col = Math.floor(x / 8);
    const h = hash2(col, row, 1223);
    const base = h < 0.34 ? 0x2f435a : h < 0.72 ? 0x3b536e : 0x26374b;
    return shadeColorHex(base, (row % 2 === 0) ? 0.93 : 1.05);
  };
  const tympanumSlate = (x, y) => shadeColorHex(0x2d4057, (y % 6 === 0) ? 0.92 : 1.03);
  const verdigrisCopper = (x, y, z) => {
    const rib = Math.abs(Math.sin(Math.atan2(z - cz, x - cx) * 4));
    return lerpColorHex(0x3a7d72, 0x64b09e, clamp(0.45 + rib * 0.45, 0, 1));
  };
  const goldFn = (x, y, z) => {
    const band = Math.floor(y / 5) % 2 === 0 ? 0 : 0.22;
    return lerpColorHex(0xb88928, 0xf2cf66, clamp(0.45 + band + 0.15 * Math.sin(x * 0.22 + z * 0.22), 0, 1));
  };
  const ironFn = paint('metal', 0x262d36, { variance: 0.04 });
  const mahoganyFn = paint('timber', 0x4f2c22, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.06 });
  const silkIndigo = (x, y) => shadeColorHex(0x24426b, ((x + y) % 5 === 0) ? 0.94 : 1.05);
  const parchmentFn = paint('plaster', 0xe5d8b8, { plane: 'xy', variance: 0.04 });
  const foliageFn = makeToneNoise(0x316036, 0x4d824b, 1231, 2);
  const glassFn = (x, y) => lerpColorHex(0xd4c296, 0xffedb0, 0.45 + 0.28 * Math.sin(y * 0.24 + x * 0.2));
  const warmGlow = (x, y, z) => {
    const p = Math.sin(x * 0.26 + y * 0.3 + z * 0.28) * 0.5 + 0.5;
    return p > 0.65 ? 0xffe99a : p > 0.3 ? 0xffbe54 : 0xdc8832;
  };
  const exchangeFloorXZ = (x, y, z) => {
    const tx = Math.floor(x / 6);
    const tz = Math.floor(z / 6);
    return (tx + tz) % 2 === 0 ? 0xe0dace : 0x3b4d63;
  };

  // ---------------------------------------------------------------------------
  // 1. Coastal Quay Flagstone Apron & Grand Portico Terrace (y = 0..7)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const ex = Math.min(x - xMin, xMax - x);
      const ez = Math.min(z - zMin, zMax - z);
      if (ex < 8 && ez < 8 && ex + ez < 8) continue;
      const isEdge = ex < 3 || ez < 3;
      g.set(x, 0, z, isEdge ? baseStoneXY(x, 0, z) : quayXZ(x, 0, z), isEdge ? 'stone' : 'ashlar');
      g.set(x, 1, z, isEdge ? baseStoneXY(x, 1, z) : quayXZ(x, 1, z), isEdge ? 'stone' : 'ashlar');
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, baseStoneXY, 'stone');

  const wx0 = 18;
  const wx1 = 134;
  const wz0 = 18;
  const wz1 = 86;
  const porticoZ1 = 109;
  const floorY = 7;

  // Raised limestone plinth under main hall & full-width portico stylobate
  fillBox(g, wx0 - 3, 2, wz0 - 3, wx1 + 3, floorY, wz1 + 3, baseStoneXY, 'stone');
  fillBox(g, wx0 + 4, 2, wz1 + 1, wx1 - 4, floorY, porticoZ1, baseStoneXY, 'ashlar');
  fillBox(g, wx0 + 4, floorY, wz1 + 1, wx1 - 4, floorY, porticoZ1, quayXZ, 'ashlar');
  // Grand ceremonial approach steps (+Z) framed by stone cheek walls & bronze bollards
  for (let step = 0; step < 3; step += 1) {
    const sy = 2 + step * 2;
    const szEnd = porticoZ1 + 8 - step * 3;
    fillBox(g, cx - 28, 2, porticoZ1 + 1, cx + 28, sy, szEnd, quayXZ, 'ashlar');
  }
  for (const bx of [cx - 33, cx + 33]) {
    fillBox(g, bx - 3, 2, porticoZ1 + 1, bx + 3, 12, porticoZ1 + 7, baseStoneXY, 'stone');
    fillBox(g, bx - 4, 12, porticoZ1, bx + 4, 13, porticoZ1 + 8, limeXY, 'ashlar');
    fillCylinder(g, bx, porticoZ1 + 4, 14, 17, 2.2, foliageFn, 'foliage');
    fillCylinder(g, bx, porticoZ1 + 4, 18, 19, 1.5, foliageFn, 'foliage');
  }

  // ---------------------------------------------------------------------------
  // 2. Main Limestone Hall, Quoins, Blue-Slate Belt Course & Interior (y = 8..74)
  // ---------------------------------------------------------------------------
  const wallTop = 74;
  fillBox(g, wx0, 8, wz0, wx1, wallTop, wz1, (x, y, z) => {
    if (y < 15) return baseStoneXY(x, y, z);
    return (x === wx0 || x === wx1) ? limeZY(x, y, z) : limeXY(x, y, z);
  }, 'ashlar');
  // Hollow spacious interior counting hall
  g.clearBox(wx0 + 4, 8, wz0 + 4, wx1 - 4, wallTop - 3, wz1 - 4);
  // Checkered marble/slate exchange floor + indigo silk central carpet
  fillBox(g, wx0 + 4, floorY, wz0 + 4, wx1 - 4, floorY, wz1 - 4, exchangeFloorXZ, 'ashlar');
  fillBox(g, cx - 10, floorY, wz0 + 18, cx + 10, floorY, wz1 - 2, silkIndigo, 'silk');
  // Interior mahogany teller counter & gold coin coffers
  fillBox(g, cx - 26, 8, wz0 + 20, cx + 26, 17, wz0 + 26, mahoganyFn, 'timber');
  fillBox(g, cx - 27, 18, wz0 + 19, cx + 27, 19, wz0 + 27, limeXY, 'ashlar');
  fillBox(g, cx - 16, 20, wz0 + 21, cx - 10, 21, wz0 + 24, parchmentFn, 'fabric');
  fillBox(g, cx + 10, 20, wz0 + 21, cx + 17, 23, wz0 + 24, goldFn, 'brass');
  // Floor deck slab for upper counting room
  fillBox(g, wx0 + 4, 42, wz0 + 4, wx1 - 4, 43, wz1 - 4, mahoganyFn, 'timber');
  // Central atrium brass chandelier hanging cleanly inside portal sightline
  drawHangingLantern(g, cx, 42, cz + 8, 5, ironFn, 'iron', goldFn, warmGlow);

  // Corner alternating long-short quoins
  drawCornerQuoins(g, wx0 - 1, wz0 - 1, 1, 1, 8, wallTop - 2, limeXY, 'ashlar');
  drawCornerQuoins(g, wx1 + 1, wz0 - 1, -1, 1, 8, wallTop - 2, limeXY, 'ashlar');
  drawCornerQuoins(g, wx0 - 1, wz1 + 1, 1, -1, 8, wallTop - 2, limeXY, 'ashlar');
  drawCornerQuoins(g, wx1 + 1, wz1 + 1, -1, -1, 8, wallTop - 2, limeXY, 'ashlar');

  // Blue-slate & cream limestone stringcourse separating 1F & 2F
  fillBox(g, wx0 - 2, 41, wz0 - 2, wx1 + 2, 44, wz1 + 2, limeXY, 'ashlar');
  fillBox(g, wx0 - 2, 42, wz0 - 2, wx1 + 2, 42, wz1 + 2, blueSlate, 'tile');
  // Heavy dentil cornice along eaves (y = 70..75)
  fillBox(g, wx0 - 3, wallTop - 3, wz0 - 3, wx1 + 3, wallTop, wz1 + 3, limeXY, 'ashlar');
  for (let x = wx0 - 2; x <= wx1 + 2; x += 4) {
    fillBox(g, x, wallTop - 4, wz0 - 3, x + 1, wallTop - 3, wz0 - 2, limeXY, 'ashlar');
    fillBox(g, x, wallTop - 4, wz1 + 2, x + 1, wallTop - 3, wz1 + 3, limeXY, 'ashlar');
  }
  for (let z = wz0 - 2; z <= wz1 + 2; z += 4) {
    fillBox(g, wx0 - 3, wallTop - 4, z, wx0 - 2, wallTop - 3, z + 1, limeZY, 'ashlar');
    fillBox(g, wx1 + 2, wallTop - 4, z, wx1 + 3, wallTop - 3, z + 1, limeZY, 'ashlar');
  }

  // Grand arched portal: exact unobstructed clear box x = 61..90 (30 vox = 1.50m!), y = 8..50 (2.15m!)
  const doorX0 = 61;
  const doorX1 = 90;
  const doorTopY = 50;
  g.clearBox(doorX0, 8, wz1 - 4, doorX1, doorTopY, wz1 + 4);
  // Sculpted stone jambs & gilded archivolt trim strictly outside clear opening
  fillBox(g, doorX0 - 4, 8, wz1 - 1, doorX0 - 1, 51, wz1 + 3, limeXY, 'ashlar');
  fillBox(g, doorX1 + 1, 8, wz1 - 1, doorX1 + 4, 51, wz1 + 3, limeXY, 'ashlar');
  fillBox(g, doorX0 - 5, 51, wz1 - 1, doorX1 + 5, 54, wz1 + 3, limeXY, 'ashlar');
  fillBox(g, doorX0 - 3, 51, wz1 + 3, doorX1 + 3, 52, wz1 + 4, goldFn, 'brass');
  fillBox(g, cx - 3, 51, wz1 + 3, cx + 3, 55, wz1 + 5, goldFn, 'brass');
  // Open mahogany double doors with gilded ring pulls folded inside jambs
  fillBox(g, doorX0 - 1, 8, wz1 - 16, doorX0 - 1, 44, wz1 - 3, mahoganyFn, 'timber');
  fillBox(g, doorX1 + 1, 8, wz1 - 16, doorX1 + 1, 44, wz1 - 3, mahoganyFn, 'timber');
  fillBox(g, doorX0 - 1, 22, wz1 - 14, doorX0 - 1, 24, wz1 - 12, goldFn, 'brass');
  fillBox(g, doorX1 + 1, 22, wz1 - 14, doorX1 + 1, 24, wz1 - 12, goldFn, 'brass');
  g.clearBox(doorX0, 8, wz1 - 5, doorX1, doorTopY, wz1 + 5);

  // Glowing arched counting-house windows on ALL 4 facades
  const winOpts = {
    frameFn: mahoganyFn,
    sillFn: limeXY,
    glassFn,
    glowFn: warmGlow,
    sillMat: 'ashlar',
    frameMat: 'timber',
    arched: true,
    depth: 3,
    trimCol: goldFn,
    trimMat: 'brass',
  };
  // Front flanks (1F & 2F)
  drawWindowZ(g, 29, 43, 18, 36, wz1, 1, winOpts);
  drawWindowZ(g, 109, 123, 18, 36, wz1, 1, winOpts);
  drawWindowZ(g, 29, 43, 50, 66, wz1, 1, winOpts);
  drawWindowZ(g, 109, 123, 50, 66, wz1, 1, winOpts);
  // Subtle bronze Juliet balcony guardrails on front 2F flank windows
  for (const [bx0, bx1] of [[27, 45], [107, 125]]) {
    fillBox(g, bx0, 48, wz1 + 1, bx1, 49, wz1 + 4, limeXY, 'ashlar');
    fillBox(g, bx0, 54, wz1 + 3, bx1, 55, wz1 + 4, goldFn, 'brass');
    for (let x = bx0 + 1; x <= bx1 - 1; x += 3) {
      fillBox(g, x, 50, wz1 + 3, x, 54, wz1 + 3, ironFn, 'iron');
    }
  }
  // Side elevations (3 stately bays per floor!)
  for (const [wzA, wzB] of [[28, 38], [47, 57], [66, 76]]) {
    drawWindowX(g, wzA, wzB, 18, 36, wx0, -1, winOpts);
    drawWindowX(g, wzA, wzB, 50, 66, wx0, -1, winOpts);
    drawWindowX(g, wzA, wzB, 18, 36, wx1, 1, winOpts);
    drawWindowX(g, wzA, wzB, 50, 66, wx1, 1, winOpts);
  }
  // Rear elevation (grand 3-bay counting-house facade + rear ledger service door)
  drawWindowZ(g, 29, 43, 18, 36, wz0, -1, winOpts);
  drawWindowZ(g, 109, 123, 18, 36, wz0, -1, winOpts);
  drawWindowZ(g, 29, 43, 50, 66, wz0, -1, winOpts);
  drawWindowZ(g, 66, 86, 50, 67, wz0, -1, winOpts);
  drawWindowZ(g, 109, 123, 50, 66, wz0, -1, winOpts);
  // Rear merchant service door
  fillBox(g, 67, 8, wz0 - 1, 85, 34, wz0 + 2, mahoganyFn, 'timber');
  fillBox(g, 64, 8, wz0 - 2, 67, 36, wz0 + 1, limeXY, 'ashlar');
  fillBox(g, 85, 8, wz0 - 2, 88, 36, wz0 + 1, limeXY, 'ashlar');
  fillBox(g, 64, 36, wz0 - 2, 88, 38, wz0 + 1, limeXY, 'ashlar');
  fillBox(g, 75, 16, wz0 - 1, 77, 34, wz0 - 1, goldFn, 'brass');
  fillBox(g, 73, 21, wz0 - 2, 74, 23, wz0 - 2, goldFn, 'brass');
  fillBox(g, 78, 21, wz0 - 2, 79, 23, wz0 - 2, goldFn, 'brass');

  // Twin glowing harbor lanterns flanking rear merchant service door + crest above
  for (const lx of [61, 91]) {
    fillBox(g, lx - 1, 22, wz0 - 1, lx + 1, 23, wz0 - 3, goldFn, 'brass');
    fillBox(g, lx - 1, 24, wz0 - 2, lx + 1, 28, wz0 - 3, warmGlow, 'emissive_rune');
    fillBox(g, lx - 2, 29, wz0 - 1, lx + 2, 30, wz0 - 3, ironFn, 'iron');
  }
  fillBox(g, cx - 2, 36, wz0 - 3, cx + 2, 40, wz0 - 2, goldFn, 'brass');

  // Maritime silk banners visibly framing the grand colonnaded portico on outer 1F & rear piers!
  drawWallBanner(g, 23, 39, wz1 + 1, 1, 2, 18, silkIndigo, goldFn, ironFn, 'silk');
  drawWallBanner(g, 129, 39, wz1 + 1, 1, 2, 18, silkIndigo, goldFn, ironFn, 'silk');
  drawWallBanner(g, 52, 70, wz0 - 1, -1, 3, 18, silkIndigo, goldFn, ironFn, 'silk');
  drawWallBanner(g, 100, 70, wz0 - 1, -1, 3, 18, silkIndigo, goldFn, ironFn, 'silk');

  // ---------------------------------------------------------------------------
  // 3. Colonnaded Front Portico & Gilded Balance-Scale Pediment (+Z)
  // ---------------------------------------------------------------------------
  const colXs = [36, 55, 97, 116];
  for (const colX of colXs) {
    drawPorticoColumn(g, colX, porticoZ1 - 5, 8, 56, limeXY, goldFn);
  }
  // Portico entablature architrave & frieze spanning across all 4 columns back to main wall
  fillBox(g, 29, 57, wz1 + 1, 123, 61, porticoZ1, limeXY, 'ashlar');
  // Hollow attic void above portico ceiling for authentic shadow depth
  g.clearBox(33, 57, wz1 + 3, 119, 58, porticoZ1 - 6);
  fillBox(g, 29, 57, wz1 + 1, 123, 59, porticoZ1 - 5, limeXY, 'ashlar');
  // Cream plaster coffered ceiling soffit panels beneath portico lintel
  const plasterCream = (x, y) => shadeColorHex(0xede6d5, Math.floor((x + y) / 6) % 2 === 0 ? 0.96 : 1.0);
  fillBox(g, 33, 56, wz1 + 2, 119, 56, porticoZ1 - 6, plasterCream, 'plaster');
  fillBox(g, 28, 61, wz1 + 1, 124, 63, porticoZ1 + 1, limeXY, 'ashlar');
  // Indigo-slate frieze band accent
  fillBox(g, 30, 59, porticoZ1, 122, 60, porticoZ1, tympanumSlate, 'tile');
  // Portico brass hanging lanterns between columns
  drawHangingLantern(g, 55, 57, wz1 + 11, 5, ironFn, 'iron', goldFn, warmGlow);
  drawHangingLantern(g, 97, 57, wz1 + 11, 5, ironFn, 'iron', goldFn, warmGlow);

  // Classical Triangular Pediment with recessed blue-slate tympanum (y = 64..86)
  const pedPeak = 86;
  const pedHalf = 48;
  for (let y = 64; y <= pedPeak - 2; y += 1) {
    const t = (y - 64) / Math.max(1, pedPeak - 64);
    const hw = Math.round(pedHalf * (1 - t));
    if (hw < 1) continue;
    // Limestone pediment body extending back into main roof wall
    fillBox(g, cx - hw, y, wz1 + 1, cx + hw, y, porticoZ1 - 2, limeXY, 'ashlar');
    // Recessed blue-slate tympanum panel on front face (porticoZ1 - 1)
    if (hw > 6) {
      fillBox(g, cx - hw + 4, y, porticoZ1 - 1, cx + hw - 4, y, porticoZ1 - 1, tympanumSlate, 'tile');
    }
    // Limestone raking cornice border around pediment slope
    fillBox(g, cx - hw, y, porticoZ1 - 1, cx - hw + 3, y, porticoZ1 + 1, limeXY, 'ashlar');
    fillBox(g, cx + hw - 3, y, porticoZ1 - 1, cx + hw, y, porticoZ1 + 1, limeXY, 'ashlar');
  }
  // Sloped blue-slate portico roof deck behind pediment cornice
  for (let dx = 0; dx <= pedHalf + 2; dx += 1) {
    const t = dx / (pedHalf + 2);
    const ySurf = Math.round(pedPeak - t * (pedPeak - 63));
    for (const sgn of [-1, 1]) {
      const x = cx + sgn * dx;
      fillBox(g, x, ySurf - 1, wz1 + 1, x, ySurf + 1, porticoZ1 + 1, blueSlate, 'tile');
    }
  }
  // Corner limestone acroteria finials & summit crest on pediment
  fillBox(g, cx - pedHalf - 1, 64, porticoZ1 - 2, cx - pedHalf + 3, 68, porticoZ1 + 2, goldFn, 'brass');
  fillBox(g, cx + pedHalf - 3, 64, porticoZ1 - 2, cx + pedHalf + 1, 68, porticoZ1 + 2, goldFn, 'brass');
  fillBox(g, cx - 2, pedPeak, porticoZ1 - 2, cx + 2, pedPeak + 5, porticoZ1 + 2, goldFn, 'brass');

  // PROUD GILDED BALANCE-SCALE PEDIMENT MEDALLION centered on the tympanum!
  drawBalanceScaleMedallion(g, cx, 73, porticoZ1 - 1, goldFn, tympanumSlate, ironFn);

  // ---------------------------------------------------------------------------
  // 4. Steep Blue-Slate Hipped Roof & Parapet Balustrades (y = 75..98)
  // ---------------------------------------------------------------------------
  // Corner limestone parapet balustrade piers along roof eaves
  for (const [px, pz] of [[wx0 - 1, wz0 - 1], [wx1 + 1, wz0 - 1], [wx0 - 1, wz1 + 1], [wx1 + 1, wz1 + 1]]) {
    fillBox(g, px - 2, wallTop, pz - 2, px + 2, wallTop + 5, pz + 2, limeXY, 'ashlar');
    fillBox(g, px - 1, wallTop + 6, pz - 1, px + 1, wallTop + 8, pz + 1, goldFn, 'brass');
  }
  // Hipped blue-slate roof climbing smoothly from eaves (y = 74) to flat crown deck (y = 95)
  const roofMaxY = 95;
  for (let i = 0; i <= roofMaxY - wallTop; i += 1) {
    const t = i / (roofMaxY - wallTop);
    const ix0 = Math.round((wx0 - 3) + t * 24);
    const ix1 = Math.round((wx1 + 3) - t * 24);
    const iz0 = Math.round((wz0 - 3) + t * 20);
    const iz1 = Math.round((wz1 + 3) - t * 20);
    const y = wallTop + i;
    fillBox(g, ix0, y, iz0, ix1, y, iz1, blueSlate, 'tile');
    if (i > 0 && i < roofMaxY - wallTop) {
      g.clearBox(ix0 + 3, y, iz0 + 3, ix1 - 3, y, iz1 - 3);
    }
  }
  // Flat limestone & verdigris ridge deck supporting central dome cupola
  fillBox(g, cx - 28, roofMaxY, cz - 14, cx + 28, roofMaxY + 1, cz + 14, limeXY, 'ashlar');
  fillBox(g, cx - 28, roofMaxY + 1, cz - 14, cx + 28, roofMaxY + 1, cz + 14, blueSlate, 'tile');

  // Side hipped dormers breaking East & West slopes
  for (const sgn of [-1, 1]) {
    const dx = sgn < 0 ? wx0 + 8 : wx1 - 8;
    fillBox(g, dx - 5, 76, cz - 6, dx + 5, 86, cz + 6, limeZY, 'ashlar');
    fillBox(g, dx - 6, 86, cz - 7, dx + 6, 88, cz + 7, blueSlate, 'tile');
    drawWindowX(g, cz - 3, cz + 3, 79, 84, sgn < 0 ? dx - 5 : dx + 5, sgn, {
      frameFn: mahoganyFn, sillFn: limeZY, glassFn, glowFn: warmGlow, sillMat: 'ashlar', frameMat: 'timber', arched: false, depth: 2,
    });
  }

  // ---------------------------------------------------------------------------
  // 5. Octagonal Clerestory Drum & Verdigris Copper Dome Cupola (exact y = 127 -> 6.40m!)
  // ---------------------------------------------------------------------------
  const drumBase = roofMaxY - 2; // 93
  // Solid octagonal limestone drum rising solidly out of roof deck (y = 93..107)
  fillOctagon(g, cx, cz, drumBase, 107, 15.0, limeXY, 'ashlar');
  g.clearBox(cx - 10, drumBase + 4, cz - 10, cx + 10, 106, cz + 10);
  // Glowing arched clerestory lancet slots on all 4 cardinal drum faces
  for (const [ox, oz, isX] of [[0, 14, false], [0, -14, false], [14, 0, true], [-14, 0, true]]) {
    if (!isX) {
      fillBox(g, cx - 3, 98, cz + oz - 2, cx + 3, 104, cz + oz + 2, warmGlow, 'emissive_rune');
      fillBox(g, cx - 3, 98, cz + (oz > 0 ? oz : oz), cx + 3, 104, cz + oz, glassFn, 'glass');
      fillBox(g, cx, 98, cz + oz, cx, 104, cz + oz, goldFn, 'brass');
    } else {
      fillBox(g, cx + ox - 2, 98, cz - 3, cx + ox + 2, 104, cz + 3, warmGlow, 'emissive_rune');
      fillBox(g, cx + ox, 98, cz - 3, cx + ox, 104, cz + 3, glassFn, 'glass');
      fillBox(g, cx + ox, 98, cz, cx + ox, 104, cz, goldFn, 'brass');
    }
  }
  // Golden cornice ring & verdigris copper dome base (y = 107..108)
  fillOctagon(g, cx, cz, 107, 108, 16.0, limeXY, 'ashlar');
  fillOctagon(g, cx, cz, 108, 108, 15.2, goldFn, 'brass');
  // Ribbed verdigris copper hemisphere dome (y = 109..121)
  const domeH = 12;
  for (let i = 0; i <= domeH; i += 1) {
    const t = i / domeH;
    const r = Math.max(2.6, 14.5 * Math.sqrt(Math.max(0, 1 - t * t * 0.96)));
    fillOctagon(g, cx, cz, 109 + i, 109 + i, r, (x, y, z) => {
      const ang = Math.atan2(z - cz, x - cx);
      const isRib = Math.abs(Math.sin(ang * 4)) < 0.14;
      return isRib ? goldFn(x, y, z) : verdigrisCopper(x, y, z);
    }, 'brass');
  }
  // Cupola gilded crown ring & slender compass-spire finial hitting exact y = 127 (6.40m!)
  fillCylinder(g, cx, cz, 121, 122, 3.8, goldFn, 'brass');
  fillBox(g, cx - 1, 122, cz - 1, cx + 1, 127, cz + 1, goldFn, 'brass');
  fillBox(g, cx - 3, 124, cz - 1, cx + 3, 124, cz + 1, goldFn, 'brass');
  fillBox(g, cx - 1, 124, cz - 3, cx + 1, 124, cz + 3, goldFn, 'brass');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_quay_apron`,
      minX: -3.5,
      maxX: 3.5,
      minZ: -2.8,
      maxZ: 2.8,
      topY: 0.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_portico_stylobate`,
      minX: -2.6,
      maxX: 2.6,
      minZ: 1.25,
      maxZ: 2.35,
      topY: 0.4,
      bottomY: 0.1,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_counting_hall_floor`,
      minX: -2.7,
      maxX: 2.7,
      minZ: -2.0,
      maxZ: 1.15,
      topY: 0.4,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_upper_gallery_floor`,
      minX: -2.7,
      maxX: 2.7,
      minZ: -2.0,
      maxZ: 1.1,
      topY: 2.2,
      bottomY: 2.1,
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
  name: '灰港大商业交易所',
  nameEn: 'Greyharbor Merchants Exchange',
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
