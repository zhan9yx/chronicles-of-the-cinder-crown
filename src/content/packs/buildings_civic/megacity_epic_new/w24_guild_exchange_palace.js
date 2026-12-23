/**
 * @file src/content/packs/buildings_civic/megacity_epic_new/w24_guild_exchange_palace.js
 * Wave-25D Rebuild: Guild Exchange Palace (`mc_guild_exchange_palace`).
 * Grammar: OPT5_MERCANTILE_TIMBER_COPPER
 *
 * Key architectural features:
 * - Stepped rusticated warm limestone plaza base with broad front & rear steps.
 * - Ground-floor trading arcade with DEEP 10-14 voxel vaulted arches on ALL 4 SIDES
 *   (FRONT, BACK, AND BOTH SIDES — zero blank rear wall!).
 * - Upper two stories of authentic exposed dark-oak half-timber framing over warm
 *   cream plaster (ZERO dark-blue/white barcode striping).
 * - Projecting cantilevered oriel bay windows & wrought-iron merchant balconies on
 *   front, back, and side elevations with subtle window-box greenery.
 * - Patinaed verdigris-copper hipped wing roofs with burnished-copper standing seams,
 *   ridge cresting, and gabled dormer windows on front & rear slopes.
 * - Central octagonal drum & ribbed verdigris-copper dome with burnished-copper ribs,
 *   cupola lantern, and tall brass spire finial.
 * - Articulated stone & timber clock tower featuring 4 sculpted circular brass clock
 *   dials (N/S/E/W), crisp Roman-style hour markers, and angled dark-iron clock hands.
 *
 * Pure zero-Three.js authoring module. Strictly DRY.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'mc_guild_exchange_palace';
export const entryId = id;
export const name = 'Guild Exchange Palace';
export const category = 'buildings_civic';

const VS = 0.0625;
const GRID_W = 248;
const GRID_H = 248;
const GRID_D = 200;

const MATERIAL_KEYS = Object.freeze([
  'stone',         // 1
  'ashlar',        // 2
  'plaster',       // 3
  'timber',        // 4
  'tile',          // 5
  'brass',         // 6
  'iron',          // 7
  'glass',         // 8
  'foliage',       // 9
  'emissive_rune', // 10
]);

// OPT5 Mercantile Timber + Verdigris Copper Palette (integer hex only)
const PLINTH_COLORS = [0xa89274, 0xb59f80, 0x998468, 0xbfa98b];
const PLINTH_MORTAR = 0x6e5f4b;
const PLASTER_COLORS = [0xe6dbc4, 0xeee4cf, 0xdccfb4, 0xd4c6aa];
const TIMBER_DARK = 0x4a3424;
const TIMBER_MID = 0x5d412d;
const VERDIGRIS = [0x3f7b6e, 0x4a8a7b, 0x35695e];
const COPPER_BURNISHED = 0xb8683e;
const COPPER_RIDGE = 0xb85838;
const BRASS_BRIGHT = 0xd99b38;
const BRASS_DARK = 0xa87625;
const IRON_DARK = 0x262b31;
const GLASS_SLATE = 0x2f4d66;
const GLOW_WARM = 0xffcc6e;
const DIAL_ENAMEL = 0xf2ead6;
const FOLIAGE_COLORS = [0x3b6938, 0x4e8245, 0x2f542d];
const BLOSSOM_RED = 0x8c3030;
const ARCADE_SHADOW = 0x625442;
const STONE_TRIM = 0xcbb99d;

// Orthogonal painters ONLY
const pStoneXY = paint('ashlar', PLINTH_COLORS[0], { plane: 'xy', blockW: 16, courseH: 8, mortar: true, mortarColor: PLINTH_MORTAR, variance: 0.05 });
const pStoneZY = paint('ashlar', PLINTH_COLORS[1], { plane: 'zy', blockW: 16, courseH: 8, mortar: true, mortarColor: PLINTH_MORTAR, variance: 0.05 });
const pDeckXZ = paint('ashlar', PLINTH_COLORS[3], { plane: 'xz', blockW: 16, blockD: 16, mortar: true, mortarColor: PLINTH_MORTAR, variance: 0.04 });
const pPlasterXY = paint('plaster', PLASTER_COLORS[0], { plane: 'xy', blockW: 18, courseH: 10, mortar: false, variance: 0.03 });
const pPlasterZY = paint('plaster', PLASTER_COLORS[1], { plane: 'zy', blockW: 18, courseH: 10, mortar: false, variance: 0.03 });

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function paintBox(g, x0, y0, z0, x1, y1, z1, fn, mat = 'ashlar') {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(GRID_W - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(GRID_H - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(GRID_D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.set(x, y, z, typeof fn === 'function' ? fn(x, y, z) : fn, mat);
      }
    }
  }
}

function drawWallShell(g, x0, y0, z0, x1, y1, z1, thick, pXY, pZY, mat = 'ashlar') {
  const fXY = typeof pXY === 'function' ? pXY : () => pXY;
  const fZY = typeof pZY === 'function' ? pZY : () => pZY;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      for (let t = 0; t < thick; t++) {
        g.set(x, y, z0 + t, fXY(x, y, z0 + t), mat);
        g.set(x, y, z1 - t, fXY(x, y, z1 - t), mat);
      }
    }
    for (let z = z0 + thick; z <= z1 - thick; z++) {
      for (let t = 0; t < thick; t++) {
        g.set(x0 + t, y, z, fZY(x0 + t, y, z), mat);
        g.set(x1 - t, y, z, fZY(x1 - t, y, z), mat);
      }
    }
  }
}

function carveArcadeArch(g, cu, y0, springY, halfW, axis, d0, d1) {
  for (let u = -halfW; u <= halfW; u++) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, halfW * halfW - u * u)));
    for (let y = y0; y <= springY + dyMax; y++) {
      for (let d = d0; d <= d1; d++) {
        if (axis === 'z') g.clear(cu + u, y, d);
        else g.clear(d, y, cu + u);
      }
    }
  }
}

function drawArchTrim(g, cu, y0, springY, halfW, axis, d0, d1) {
  for (let u = -halfW - 2; u <= halfW + 2; u++) {
    for (let dy = 0; dy <= halfW + 2; dy++) {
      const dist = Math.sqrt(u * u + dy * dy);
      if (dist >= halfW - 0.1 && dist <= halfW + 1.8) {
        const isKey = Math.abs(u) <= 1 && dy >= halfW - 1;
        const col = isKey ? STONE_TRIM : (Math.floor(Math.atan2(dy, u) * 6) % 2 === 0 ? PLINTH_COLORS[3] : PLINTH_COLORS[2]);
        for (let d = d0; d <= d1; d++) {
          if (axis === 'z') g.set(cu + u, springY + dy, d, col, 'stone');
          else g.set(d, springY + dy, cu + u, col, 'stone');
        }
      }
    }
  }
  // Springer caps
  for (let s = -1; s <= 1; s += 2) {
    const su = cu + s * (halfW + 1);
    for (let d = d0; d <= d1; d++) {
      if (axis === 'z') {
        g.box(su - 1, springY - 1, d, su + 1, springY, d, STONE_TRIM, 'stone');
      } else {
        g.box(d, springY - 1, su - 1, d, springY, su + 1, STONE_TRIM, 'stone');
      }
    }
  }
}

function drawDeepArcadeBay(g, cu, y0, springY, halfW, axis, wallOuter, depth, dirSign, isMainDoor = false) {
  const inStart = dirSign > 0 ? wallOuter - depth : wallOuter;
  const inEnd = dirSign > 0 ? wallOuter : wallOuter + depth;
  carveArcadeArch(g, cu, y0, springY, halfW, axis, inStart, inEnd);
  const f0 = dirSign > 0 ? wallOuter - 1 : wallOuter;
  const f1 = dirSign > 0 ? wallOuter : wallOuter + 1;
  drawArchTrim(g, cu, y0, springY, halfW, axis, f0, f1);

  // Recessed interior oak door / leaded shopfront inside the deep vaulted arcade
  const backD = wallOuter - dirSign * (depth - 1);
  for (let u = -halfW; u <= halfW; u++) {
    const topY = springY + Math.floor(Math.sqrt(Math.max(0, halfW * halfW - u * u)));
    for (let y = y0; y <= topY; y++) {
      let col = ARCADE_SHADOW;
      let mat = 'stone';
      if (isMainDoor && Math.abs(u) <= 5 && y <= y0 + 22) {
        col = (u === 0) ? BRASS_DARK : TIMBER_DARK;
        mat = (u === 0) ? 'brass' : 'timber';
      } else if (!isMainDoor && Math.abs(u) <= halfW - 3 && y >= y0 + 10 && y <= springY - 2) {
        const isMull = u === 0 || y === y0 + 18;
        const isWarmPane = !isMull && y < y0 + 18 && (Math.abs(cu) % 2 === 0);
        col = isMull ? TIMBER_DARK : (isWarmPane ? GLOW_WARM : GLASS_SLATE);
        mat = isMull ? 'timber' : (isWarmPane ? 'emissive_rune' : 'glass');
      } else if (y < y0 + 10) {
        col = PLINTH_COLORS[2];
        mat = 'ashlar';
      }
      if (axis === 'z') g.set(cu + u, y, backD, col, mat);
      else g.set(backD, y, cu + u, col, mat);
    }
  }
  // Small warm hanging iron lantern inside the arch vault
  const lanD = wallOuter - dirSign * 4;
  const lanY = springY + halfW - 6;
  if (axis === 'z') {
    g.box(cu, lanY + 2, lanD, cu, springY + halfW - 1, lanD, IRON_DARK, 'iron');
    g.box(cu - 1, lanY, lanD - 1, cu + 1, lanY + 2, lanD + 1, GLOW_WARM, 'emissive_rune');
    g.box(cu - 1, lanY + 3, lanD - 1, cu + 1, lanY + 3, lanD + 1, IRON_DARK, 'iron');
  } else {
    g.box(lanD, lanY + 2, cu, lanD, springY + halfW - 1, cu, IRON_DARK, 'iron');
    g.box(lanD - 1, lanY, cu - 1, lanD + 1, lanY + 2, cu + 1, GLOW_WARM, 'emissive_rune');
    g.box(lanD - 1, lanY + 3, cu - 1, lanD + 1, lanY + 3, cu + 1, IRON_DARK, 'iron');
  }
}

function drawHalfTimberFacade(g, x0, z0, x1, z1, y0, y1, bayStep, axis, outerCoord, dirSign) {
  // Horizontal oak beams (bottom plate, mid rail, top plate)
  const beamD = outerCoord + dirSign;
  const uStart = axis === 'z' ? x0 : z0;
  const uEnd = axis === 'z' ? x1 : z1;
  for (const by of [y0, y0 + 1, Math.floor((y0 + y1) / 2), y1 - 1, y1]) {
    for (let u = uStart; u <= uEnd; u++) {
      if (axis === 'z') g.set(u, by, beamD, TIMBER_DARK, 'timber');
      else g.set(beamD, by, u, TIMBER_DARK, 'timber');
    }
  }
  // Vertical studs & corner braces
  for (let u = uStart; u <= uEnd; u += bayStep) {
    for (let y = y0; y <= y1; y++) {
      for (let w = -1; w <= 1; w++) {
        const uu = Math.min(uEnd, Math.max(uStart, u + w));
        const col = w === 0 ? TIMBER_MID : TIMBER_DARK;
        if (axis === 'z') g.set(uu, y, beamD, col, 'timber');
        else g.set(beamD, y, uu, col, 'timber');
      }
    }
    // Small oak diagonal knee braces at top of bay (classic half-timber motif)
    if (u + bayStep <= uEnd) {
      for (let b = 0; b < 5; b++) {
        if (axis === 'z') {
          g.set(u + 1 + b, y1 - 2 - b, beamD, TIMBER_DARK, 'timber');
          g.set(u + bayStep - 1 - b, y1 - 2 - b, beamD, TIMBER_DARK, 'timber');
        } else {
          g.set(beamD, y1 - 2 - b, u + 1 + b, TIMBER_DARK, 'timber');
          g.set(beamD, y1 - 2 - b, u + bayStep - 1 - b, TIMBER_DARK, 'timber');
        }
      }
    }
  }
}

function drawOrielWindow(g, cu, y0, height, halfW, axis, wallOuter, dirSign, withGlow = false) {
  const proj = 6;
  const dA = wallOuter;
  const dB = wallOuter + dirSign * proj;
  const dMin = Math.min(dA, dB);
  const dMax = Math.max(dA, dB);
  const y1 = y0 + height;

  // Corbeled oak brackets underneath
  for (let step = 0; step < 3; step++) {
    const bd = wallOuter + dirSign * (proj - step * 2);
    const by = y0 - 1 - step;
    if (axis === 'z') {
      paintBox(g, cu - halfW, by, Math.min(wallOuter, bd), cu + halfW, by, Math.max(wallOuter, bd), TIMBER_DARK, 'timber');
    } else {
      paintBox(g, Math.min(wallOuter, bd), by, cu - halfW, Math.max(wallOuter, bd), by, cu + halfW, TIMBER_DARK, 'timber');
    }
  }
  // Boxed timber oriel body
  for (let y = y0; y <= y1; y++) {
    for (let u = -halfW; u <= halfW; u++) {
      for (let d = dMin; d <= dMax; d++) {
        const isFront = d === dB;
        const isSide = Math.abs(u) === halfW;
        if (!isFront && !isSide && y > y0 && y < y1) continue;
        const isFrame = y === y0 || y === y0 + 4 || y === y1 || Math.abs(u) === halfW || u === 0 || y === Math.floor((y0 + y1) / 2);
        let col = TIMBER_DARK;
        let mat = 'timber';
        if (!isFrame && y >= y0 + 5 && y < y1) {
          const glow = withGlow && y < Math.floor((y0 + y1) / 2);
          col = glow ? GLOW_WARM : GLASS_SLATE;
          mat = glow ? 'emissive_rune' : 'glass';
        } else if (y < y0 + 4 && !isFrame) {
          col = PLASTER_COLORS[1];
          mat = 'plaster';
        }
        if (axis === 'z') g.set(cu + u, y, d, col, mat);
        else g.set(d, y, cu + u, col, mat);
      }
    }
  }
  // Miniature pitched verdigris-copper hood roof
  for (let r = 0; r <= 5; r++) {
    const hw = halfW + 1;
    const hd = wallOuter + dirSign * (proj + 1 - r);
    if (axis === 'z') {
      paintBox(g, cu - hw, y1 + 1 + r, Math.min(wallOuter, hd), cu + hw, y1 + 1 + r, Math.max(wallOuter, hd), r === 5 ? COPPER_BURNISHED : VERDIGRIS[r % 2], 'tile');
    } else {
      paintBox(g, Math.min(wallOuter, hd), y1 + 1 + r, cu - hw, Math.max(wallOuter, hd), y1 + 1 + r, cu + hw, r === 5 ? COPPER_BURNISHED : VERDIGRIS[r % 2], 'tile');
    }
  }
}

function drawUpperTimberWindow(g, cu, y0, y1, halfW, axis, wallOuter, dirSign, withGlow = false) {
  const fD = wallOuter + dirSign;
  const gD = wallOuter - dirSign;
  // Carve recess
  for (let y = y0; y <= y1; y++) {
    for (let u = -halfW; u <= halfW; u++) {
      if (axis === 'z') g.clear(cu + u, y, wallOuter);
      else g.clear(wallOuter, y, cu + u);
      const isMull = u === 0 || y === Math.floor((y0 + y1) / 2);
      const glow = withGlow && !isMull && y < Math.floor((y0 + y1) / 2);
      const col = isMull ? TIMBER_DARK : (glow ? GLOW_WARM : GLASS_SLATE);
      const mat = isMull ? 'timber' : (glow ? 'emissive_rune' : 'glass');
      if (axis === 'z') g.set(cu + u, y, gD, col, mat);
      else g.set(gD, y, cu + u, col, mat);
    }
  }
  // Oak casing & sill + small window box with foliage
  for (let u = -halfW - 1; u <= halfW + 1; u++) {
    if (axis === 'z') {
      g.set(cu + u, y1 + 1, fD, TIMBER_DARK, 'timber');
      g.set(cu + u, y0 - 1, fD, TIMBER_DARK, 'timber');
      g.set(cu + u, y0 - 1, fD + dirSign, TIMBER_MID, 'timber');
      if (Math.abs(u) <= halfW) {
        const fc = hash3(cu + u, y0, fD) > 0.8 ? BLOSSOM_RED : FOLIAGE_COLORS[Math.abs(u) % FOLIAGE_COLORS.length];
        g.set(cu + u, y0, fD + dirSign, fc, 'foliage');
      }
    } else {
      g.set(fD, y1 + 1, cu + u, TIMBER_DARK, 'timber');
      g.set(fD, y0 - 1, cu + u, TIMBER_DARK, 'timber');
      g.set(fD + dirSign, y0 - 1, cu + u, TIMBER_MID, 'timber');
      if (Math.abs(u) <= halfW) {
        const fc = hash3(fD, y0, cu + u) > 0.8 ? BLOSSOM_RED : FOLIAGE_COLORS[Math.abs(u) % FOLIAGE_COLORS.length];
        g.set(fD + dirSign, y0, cu + u, fc, 'foliage');
      }
    }
  }
  for (let y = y0; y <= y1; y++) {
    if (axis === 'z') {
      g.set(cu - halfW - 1, y, fD, TIMBER_DARK, 'timber');
      g.set(cu + halfW + 1, y, fD, TIMBER_DARK, 'timber');
    } else {
      g.set(fD, y, cu - halfW - 1, TIMBER_DARK, 'timber');
      g.set(fD, y, cu + halfW + 1, TIMBER_DARK, 'timber');
    }
  }
}

function drawMerchantBalcony(g, cu, yBase, halfW, wallOuter, dirSign) {
  const proj = 7;
  const d0 = Math.min(wallOuter, wallOuter + dirSign * proj);
  const d1 = Math.max(wallOuter, wallOuter + dirSign * proj);
  const frontD = wallOuter + dirSign * proj;
  paintBox(g, cu - halfW, yBase, d0, cu + halfW, yBase + 1, d1, STONE_TRIM, 'stone');
  // Wrought-iron railing
  for (let u = -halfW; u <= halfW; u++) {
    g.set(cu + u, yBase + 7, frontD, IRON_DARK, 'iron');
    if (u % 3 === 0 || Math.abs(u) === halfW) {
      for (let h = 2; h <= 6; h++) g.set(cu + u, yBase + h, frontD, IRON_DARK, 'iron');
    }
    if (u % 6 === 0) g.set(cu + u, yBase + 8, frontD, BRASS_BRIGHT, 'brass');
  }
  for (let d = d0; d <= d1; d++) {
    g.set(cu - halfW, yBase + 7, d, IRON_DARK, 'iron');
    g.set(cu + halfW, yBase + 7, d, IRON_DARK, 'iron');
    if ((d - d0) % 3 === 0) {
      for (let h = 2; h <= 6; h++) {
        g.set(cu - halfW, yBase + h, d, IRON_DARK, 'iron');
        g.set(cu + halfW, yBase + h, d, IRON_DARK, 'iron');
      }
    }
  }
}

function drawHippedCopperRoof(g, x0, z0, x1, z1, yBase, height) {
  for (let h = 0; h <= height; h++) {
    const ix0 = x0 + h;
    const ix1 = x1 - h;
    const iz0 = z0 + h;
    const iz1 = z1 - h;
    if (ix0 > ix1 || iz0 > iz1) break;
    const y = yBase + h;
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        const onEdge = x <= ix0 + 2 || x >= ix1 - 2 || z <= iz0 + 2 || z >= iz1 - 2 || h === height;
        if (!onEdge && h > 0) continue;
        const onHip = Math.abs(x - ix0) === Math.abs(z - iz0) || Math.abs(ix1 - x) === Math.abs(z - iz0)
          || Math.abs(x - ix0) === Math.abs(iz1 - z) || Math.abs(ix1 - x) === Math.abs(iz1 - z);
        const isRim = h === height && (x <= ix0 + 2 || x >= ix1 - 2 || z <= iz0 + 2 || z >= iz1 - 2);
        const onSeam = (x % 12 === 0 && (z === iz0 || z === iz1)) || (z % 12 === 0 && (x === ix0 || x === ix1));
        const col = (isRim || onHip) ? COPPER_BURNISHED : (h === height ? VERDIGRIS[2] : (onSeam ? VERDIGRIS[2] : VERDIGRIS[0]));
        g.set(x, y, z, col, 'tile');
      }
    }
  }
}

function drawDormer(g, cx, baseY, wallZ, dirSign) {
  const d0 = Math.min(wallZ, wallZ + dirSign * 9);
  const d1 = Math.max(wallZ, wallZ + dirSign * 9);
  const frontZ = wallZ + dirSign * 9;
  paintBox(g, cx - 5, baseY, d0, cx + 5, baseY + 12, d1, PLASTER_COLORS[0], 'plaster');
  // Timber corner frame
  paintBox(g, cx - 5, baseY, frontZ, cx - 5, baseY + 12, frontZ, TIMBER_DARK, 'timber');
  paintBox(g, cx + 5, baseY, frontZ, cx + 5, baseY + 12, frontZ, TIMBER_DARK, 'timber');
  // Window inside dormer
  for (let y = baseY + 2; y <= baseY + 10; y++) {
    for (let dx = -3; dx <= 3; dx++) {
      const isMull = dx === 0 || y === baseY + 6;
      g.set(cx + dx, y, frontZ, isMull ? TIMBER_DARK : GLASS_SLATE, isMull ? 'timber' : 'glass');
    }
  }
  // Steep triangular copper gable cap
  for (let r = 0; r <= 6; r++) {
    const hw = 6 - r;
    if (hw < 0) break;
    paintBox(g, cx - hw, baseY + 13 + r, d0 - 2, cx + hw, baseY + 13 + r, d1 + 1, hw <= 1 ? COPPER_BURNISHED : VERDIGRIS[0], 'tile');
  }
  g.box(cx, baseY + 20, frontZ, cx, baseY + 23, frontZ, BRASS_BRIGHT, 'brass');
}

function drawOctagonalCopperDome(g, cx, cz, yBase) {
  const rDrum = 30;
  // Octagonal stone & timber drum (y = yBase..yBase+24)
  for (let y = yBase; y <= yBase + 24; y++) {
    const isCornice = y >= yBase + 21;
    const rr = isCornice ? rDrum + 2 : rDrum;
    for (let dx = -rr; dx <= rr; dx++) {
      for (let dz = -rr; dz <= rr; dz++) {
        // Octagon norm: max(|x|,|z|) <= r and (|x|+|z|) <= r * 1.414
        const m = Math.max(Math.abs(dx), Math.abs(dz));
        const s = (Math.abs(dx) + Math.abs(dz)) * 0.7071;
        const octD = Math.max(m, s);
        if (octD <= rr && octD >= rr - 4) {
          const isPilaster = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1.2 || Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
          const col = isCornice ? STONE_TRIM : isPilaster ? TIMBER_DARK : PLASTER_COLORS[1];
          const mat = isCornice ? 'stone' : isPilaster ? 'timber' : 'plaster';
          g.set(cx + dx, y, cz + dz, col, mat);
        }
      }
    }
  }
  // Clerestory arched windows on all 4 cardinal drum faces
  for (const [wx, wz, axis, dir] of [
    [cx, cz + rDrum, 'z', 1],
    [cx, cz - rDrum, 'z', -1],
    [cx + rDrum, cz, 'x', 1],
    [cx - rDrum, cz, 'x', -1],
  ]) {
    for (let y = yBase + 5; y <= yBase + 18; y++) {
      for (let u = -5; u <= 5; u++) {
        const isMull = u === 0 || y === yBase + 11;
        const glow = !isMull && hash3(u, y, wx + wz) > 0.65;
        const col = isMull ? TIMBER_DARK : (glow ? GLOW_WARM : GLASS_SLATE);
        const mat = isMull ? 'timber' : (glow ? 'emissive_rune' : 'glass');
        if (axis === 'z') g.set(wx + u, y, wz - dir, col, mat);
        else g.set(wx - dir, y, wz + u, col, mat);
      }
    }
  }

  // True 8-sided ribbed verdigris-copper dome with projecting burnished-copper ribs
  const domeY0 = yBase + 25;
  const domeH = 29;
  for (let h = 0; h <= domeH; h++) {
    const t = h / domeH;
    const rr = rDrum * Math.cos(t * Math.PI * 0.49);
    for (let dx = -rDrum; dx <= rDrum; dx++) {
      for (let dz = -rDrum; dz <= rDrum; dz++) {
        const m = Math.max(Math.abs(dx), Math.abs(dz));
        const s = (Math.abs(dx) + Math.abs(dz)) * 0.7071;
        const octD = Math.max(m, s);
        if (octD <= rr + 0.6 && octD >= Math.max(0, rr - 3.2)) {
          const ang = Math.atan2(dz, dx);
          const isRib = Math.abs(Math.sin(ang * 4)) < 0.14;
          const col = isRib ? COPPER_BURNISHED : VERDIGRIS[(h >> 2) & 1];
          const mat = isRib ? 'brass' : 'tile';
          g.set(cx + dx, domeY0 + h, cz + dz, col, mat);
        }
      }
    }
  }
  // Cupola lantern & tall brass spire finial (seated solidly onto dome crown)
  const lanY = domeY0 + domeH - 4;
  for (let dx = -7; dx <= 7; dx++) {
    for (let dz = -7; dz <= 7; dz++) {
      if (dx * dx + dz * dz <= 49) {
        g.set(cx + dx, lanY, cz + dz, COPPER_BURNISHED, 'brass');
        g.set(cx + dx, lanY - 1, cz + dz, COPPER_BURNISHED, 'brass');
      }
    }
  }
  for (let y = lanY; y <= lanY + 14; y++) {
    const r = y >= lanY + 12 ? 9 : 7;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        const d = Math.sqrt(dx * dx + dz * dz);
        if (d <= r && d >= r - 2) {
          const isVent = y >= lanY + 3 && y <= lanY + 9 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1);
          if (isVent) g.set(cx + dx, y, cz + dz, GLOW_WARM, 'emissive_rune');
          else g.set(cx + dx, y, cz + dz, y >= lanY + 12 ? COPPER_BURNISHED : STONE_TRIM, 'brass');
        }
      }
    }
  }
  for (let h = 0; h <= 14; h++) {
    const r = Math.max(0, Math.round(7 * (1 - h / 14)));
    g.ellipsoid(cx, lanY + 14 + h, cz, r, 1, r, h > 10 ? BRASS_BRIGHT : VERDIGRIS[0], h > 10 ? 'brass' : 'tile');
  }
  g.box(cx, lanY + 28, cz, cx, lanY + 36, cz, BRASS_BRIGHT, 'brass');
}

function drawClockDial(g, cx, cy, axis, faceCoord, dirSign) {
  const rad = 11;
  const d = faceCoord + dirSign;
  // Sculpted brass bezel ring + ivory enamel face + 12 Roman-style hour markers + angled hands
  for (let u = -rad - 1; u <= rad + 1; u++) {
    for (let v = -rad - 1; v <= rad + 1; v++) {
      const dist = Math.sqrt(u * u + v * v);
      if (dist <= rad + 1.2) {
        let col = DIAL_ENAMEL;
        let mat = 'plaster';
        if (dist >= rad - 1.4) {
          col = BRASS_BRIGHT;
          mat = 'brass';
        } else if (dist >= rad - 3.6 && dist <= rad - 2.2) {
          // 12 crisp radial hour ticks
          const ang = Math.atan2(v, u);
          const sector = Math.abs(Math.sin(ang * 6));
          if (sector < 0.22) {
            col = IRON_DARK;
            mat = 'iron';
          }
        }
        // Subtle Roman cardinal bars at 12, 3, 6, 9
        if ((Math.abs(u) <= 0.7 && Math.abs(v) >= rad - 4.6 && Math.abs(v) <= rad - 2.0)
          || (Math.abs(v) <= 0.7 && Math.abs(u) >= rad - 4.6 && Math.abs(u) <= rad - 2.0)) {
          col = IRON_DARK;
          mat = 'iron';
        }
        if (axis === 'z') g.set(cx + u, cy + v, d, col, mat);
        else g.set(d, cy + v, cx + u, col, mat);
      }
    }
  }
  // Angled clock hands (~10:10 iconic pose) projecting 1 voxel proud
  const hd = d + dirSign;
  // Hour hand (pointing up-left ~10 o'clock)
  for (let r = 0; r <= 6; r++) {
    const hu = -Math.round(r * 0.85);
    const hv = Math.round(r * 0.5);
    if (axis === 'z') g.set(cx + hu, cy + hv, hd, IRON_DARK, 'iron');
    else g.set(hd, cy + hv, cx + hu, IRON_DARK, 'iron');
  }
  // Minute hand (pointing up-right ~2 o'clock)
  for (let r = 0; r <= 8; r++) {
    const mu = Math.round(r * 0.72);
    const mv = Math.round(r * 0.68);
    if (axis === 'z') g.set(cx + mu, cy + mv, hd, IRON_DARK, 'iron');
    else g.set(hd, cy + mv, cx + mu, IRON_DARK, 'iron');
  }
  // Central brass boss pin
  if (axis === 'z') g.set(cx, cy, hd, BRASS_BRIGHT, 'brass');
  else g.set(hd, cy, cx, BRASS_BRIGHT, 'brass');
}

function drawClockTower(g, cx, cz, yBase) {
  // Lower rusticated stone shaft (y = yBase..162)
  paintBox(g, cx - 18, yBase, cz - 18, cx + 18, 162, cz + 18, (x, y, z) => (
    (x === cx - 18 || x === cx + 18) ? pStoneZY(x, y, z) : pStoneXY(x, y, z)
  ), 'ashlar');
  // Quoins on all 4 corners
  for (let y = yBase; y <= 162; y += 6) {
    for (const [qx, qz] of [[cx - 19, cz - 19], [cx + 17, cz - 19], [cx - 19, cz + 17], [cx + 17, cz + 17]]) {
      g.box(qx, y, qz, qx + 2, y + 3, qz + 2, STONE_TRIM, 'stone');
    }
  }
  // Cornice collar
  paintBox(g, cx - 20, 161, cz - 20, cx + 20, 164, cz + 20, STONE_TRIM, 'stone');

  // Timber & plaster Clock Stage (y = 164..196)
  paintBox(g, cx - 16, 165, cz - 16, cx + 16, 196, cz + 16, (x, y, z) => (
    (Math.abs(x - cx) >= 14 && Math.abs(z - cz) >= 14) ? TIMBER_DARK : PLASTER_COLORS[0]
  ), 'plaster');
  // Re-enforce dark oak corner posts
  for (const [px, pz] of [[cx - 16, cz - 16], [cx + 14, cz - 16], [cx - 16, cz + 14], [cx + 14, cz + 14]]) {
    paintBox(g, px, 165, pz, px + 2, 196, pz + 2, TIMBER_DARK, 'timber');
  }
  // 4 Sculpted circular Brass Clock Dials (Front, Back, Left, Right)
  drawClockDial(g, cx, 180, 'z', cz + 16, 1);
  drawClockDial(g, cx, 180, 'z', cz - 16, -1);
  drawClockDial(g, cz, 180, 'x', cx + 16, 1);
  drawClockDial(g, cz, 180, 'x', cx - 16, -1);

  // Upper projecting cornice
  paintBox(g, cx - 19, 195, cz - 19, cx + 19, 198, cz + 19, TIMBER_DARK, 'timber');
  paintBox(g, cx - 20, 198, cz - 20, cx + 20, 199, cz + 20, COPPER_BURNISHED, 'brass');

  // Steep hipped verdigris-copper spire (y = 199..226)
  for (let h = 0; h <= 26; h++) {
    const hw = Math.max(0, Math.round(18 * (1 - h / 26)));
    paintBox(g, cx - hw, 199 + h, cz - hw, cx + hw, 199 + h, cz + hw, (x, y, z) => {
      const onCorner = Math.abs(x - cx) === hw && Math.abs(z - cz) === hw;
      return (onCorner || h >= 22) ? COPPER_BURNISHED : VERDIGRIS[(h >> 2) & 1];
    }, 'tile');
  }
  // Brass weathervane finial
  g.box(cx, 225, cz, cx, 234, cz, BRASS_BRIGHT, 'brass');
  g.box(cx - 4, 231, cz, cx + 4, 231, cz, BRASS_BRIGHT, 'brass');
  g.ellipsoid(cx, 227, cz, 2, 2, 2, BRASS_BRIGHT, 'brass');
}

export function build(ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // =========================================================================
  // 1. STEPPED LIMESTONE PLAZA BASE (y = 0..8)
  // =========================================================================
  paintBox(g, 10, 0, 14, 237, 4, 185, (x, y, z) => (y === 0 ? PLINTH_MORTAR : pStoneXY(x, y, z)), 'ashlar');
  paintBox(g, 14, 5, 18, 233, 8, 181, pDeckXZ, 'ashlar');
  // Front & back broad ceremonial steps
  for (let s = 0; s < 4; s++) {
    paintBox(g, 92, s * 2, 180, 155, s * 2 + 1, 191 - s * 2, STONE_TRIM, 'stone');
    paintBox(g, 92, s * 2, 8 + s * 2, 155, s * 2 + 1, 19, STONE_TRIM, 'stone');
  }

  // =========================================================================
  // 2. GROUND FLOOR — 4-SIDED DEEP TRADING ARCADE (y = 8..60)
  // =========================================================================
  drawWallShell(g, 20, 8, 24, 227, 59, 175, 14, pStoneXY, pStoneZY, 'ashlar');
  // Interior floor & solid backing
  paintBox(g, 34, 8, 38, 213, 12, 161, pDeckXZ, 'ashlar');
  paintBox(g, 36, 13, 40, 211, 58, 159, ARCADE_SHADOW, 'stone');

  // Deep 12-14 voxel arched trading arcade on FRONT (+Z, z = 175)
  for (const ax of [42, 68, 96, 124, 152, 180, 206]) {
    drawDeepArcadeBay(g, ax, 9, 38, 9, 'z', 175, 13, 1, ax === 124);
  }
  // Matching deep 12-14 voxel arched trading arcade on BACK (-Z, z = 24) — ZERO blank rear wall!
  for (const ax of [46, 78, 124, 170, 202]) {
    drawDeepArcadeBay(g, ax, 9, 38, 10, 'z', 24, 13, -1, ax === 124);
  }
  // Deep 10-12 voxel arched trading arcade on LEFT (-X, x = 20) & RIGHT (+X, x = 227)
  for (const az of [52, 84, 116, 148]) {
    drawDeepArcadeBay(g, az, 9, 38, 9, 'x', 20, 12, -1, false);
    drawDeepArcadeBay(g, az, 9, 38, 9, 'x', 227, 12, 1, false);
  }

  // Molded limestone stringcourse ledge at y = 58..61 supporting jettied upper stories
  drawWallShell(g, 18, 58, 22, 229, 61, 177, 4, STONE_TRIM, STONE_TRIM, 'stone');
  // Carved dark-oak corbel brackets all around the jetty overhang
  for (let x = 22; x <= 225; x += 8) {
    g.box(x, 55, 176, x + 2, 58, 178, TIMBER_DARK, 'timber');
    g.box(x, 55, 21, x + 2, 58, 23, TIMBER_DARK, 'timber');
  }
  for (let z = 28; z <= 172; z += 8) {
    g.box(17, 55, z, 19, 58, z + 2, TIMBER_DARK, 'timber');
    g.box(228, 55, z, 230, 58, z + 2, TIMBER_DARK, 'timber');
  }

  // =========================================================================
  // 3. UPPER STORIES — HALF-TIMBER & WARM PLASTER (y = 62..124)
  // =========================================================================
  drawWallShell(g, 18, 62, 22, 229, 123, 177, 8, pPlasterXY, pPlasterZY, 'plaster');
  paintBox(g, 26, 62, 30, 221, 122, 169, ARCADE_SHADOW, 'stone');

  // Authentic exposed dark-oak half-timber framing on ALL 4 sides (Story 1 & Story 2)
  for (const [sy0, sy1] of [[62, 92], [92, 123]]) {
    drawHalfTimberFacade(g, 18, 22, 229, 177, sy0, sy1, 20, 'z', 177, 1);
    drawHalfTimberFacade(g, 18, 22, 229, 177, sy0, sy1, 20, 'z', 22, -1);
    drawHalfTimberFacade(g, 18, 22, 229, 177, sy0, sy1, 20, 'x', 18, -1);
    drawHalfTimberFacade(g, 18, 22, 229, 177, sy0, sy1, 20, 'x', 229, 1);
  }

  // Front (+Z) & Back (-Z) upper leaded windows, projecting oriels & merchant balconies
  for (const wx of [48, 86, 124, 162, 200]) {
    if (wx === 86 || wx === 162) {
      drawOrielWindow(g, wx, 68, 18, 8, 'z', 177, 1, wx === 86);
      drawOrielWindow(g, wx, 68, 18, 8, 'z', 22, -1, wx === 162);
    } else {
      drawUpperTimberWindow(g, wx, 70, 86, 6, 'z', 177, 1, wx === 124);
      drawUpperTimberWindow(g, wx, 70, 86, 6, 'z', 22, -1, wx === 124);
    }
    drawUpperTimberWindow(g, wx, 98, 115, 6, 'z', 177, 1, wx === 48 || wx === 200);
    drawUpperTimberWindow(g, wx, 98, 115, 6, 'z', 22, -1, wx === 124);
  }
  drawMerchantBalcony(g, 124, 62, 14, 177, 1);
  drawMerchantBalcony(g, 124, 62, 14, 22, -1);

  // Side (-X & +X) projecting oriels & upper windows
  for (const wz of [56, 100, 144]) {
    if (wz === 100) {
      drawOrielWindow(g, wz, 68, 18, 8, 'x', 18, -1, true);
      drawOrielWindow(g, wz, 68, 18, 8, 'x', 229, 1, true);
    } else {
      drawUpperTimberWindow(g, wz, 70, 86, 6, 'x', 18, -1, false);
      drawUpperTimberWindow(g, wz, 70, 86, 6, 'x', 229, 1, false);
    }
    drawUpperTimberWindow(g, wz, 98, 115, 6, 'x', 18, -1, wz === 100);
    drawUpperTimberWindow(g, wz, 98, 115, 6, 'x', 229, 1, wz === 100);
  }

  // Timber eaves cornice all around top of upper wall (y = 122..125)
  drawWallShell(g, 15, 122, 19, 232, 125, 180, 4, TIMBER_DARK, TIMBER_DARK, 'timber');
  paintBox(g, 18, 123, 22, 229, 125, 177, PLASTER_COLORS[2], 'plaster');

  // =========================================================================
  // 4. HIPPED VERDIGRIS-COPPER WING ROOFS & DORMERS (y = 125..155)
  // =========================================================================
  drawHippedCopperRoof(g, 15, 19, 232, 180, 125, 29);
  // Gabled dormers on front & rear roof slopes
  for (const dx of [86, 162, 198]) {
    drawDormer(g, dx, 129, 169, 1);
    drawDormer(g, dx, 129, 30, -1);
  }

  // =========================================================================
  // 5. CENTRAL OCTAGONAL RIBBED COPPER DOME OVER TRADING HALL (cx=124, cz=100)
  // =========================================================================
  drawOctagonalCopperDome(g, 124, 100, 153);

  // =========================================================================
  // 6. ARTICULATED STONE & TIMBER CLOCK TOWER (cx=50, cz=136)
  // =========================================================================
  drawClockTower(g, 50, 136, 124);

  // Prune any stray 1-voxel fragments so ZERO floating parts exist
  g.pruneFloatingVoxels();

  const handle = buildCraftAssetHandle(id, g, {
    lodLevel: 0,
    pivotOrigin: 'feet_bottom_center',
  });

  const stats = handle.stats;
  const computedBounds = handle.bounds;

  return {
    id,
    entryId,
    name,
    category,
    voxelSizeMeters: VS,
    object3D: handle.object3D,
    bounds: computedBounds,
    stats,
    plinth: entry.plinth,
    slopeBearing: entry.slopeBearing,
    fluidContainers: [],
    glassPanes: [],
    clothParts: [],
    atomicSpec: entry.atomicSpec,
    megacitySpec: entry.megacitySpec,
    get disposed() { return handle.disposed; },
    dispose() { handle.dispose(); },
  };
}

export const buildVisual = build;

export const entry = Object.freeze({
  id,
  entryId,
  name,
  category,
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -7.125, y: 0, z: -5.75 }),
    max: Object.freeze({ x: 7.125, y: 15, z: 5.75 }),
  }),
  plinth: Object.freeze({
    widthMeters: 14.25,
    depthMeters: 10.75,
    heightMeters: 0.5625,
    material: 'ashlar',
  }),
  slopeBearing: Object.freeze({
    maxGrade: 0.12,
    anchorDepthMeters: 0.5,
    requiresLevelPad: true,
  }),
  fluidContainers: Object.freeze([]),
  atomicSpec: Object.freeze({
    schema: 'dod.atomic_asset/v1',
    id,
    category,
    craftTier: 'v2_sculpted',
    voxelSizeMeters: VS,
    grammarId: 'OPT5_MERCANTILE_TIMBER_COPPER',
    dryAsset: true,
    initialVolumeLiters: 0,
    initialMass: 0,
  }),
  megacitySpec: Object.freeze({
    schema: 'dod.megacity_landmark/v1',
    landmarkId: id,
    tier: 'epic',
    grammarId: 'OPT5_MERCANTILE_TIMBER_COPPER',
    fourSidedArcade: true,
    hasOctagonalCopperDome: true,
    hasClockTower: true,
    hasHalfTimberUpper: true,
  }),
  buildVisual,
  build,
});

export const entries = [entry];

export default build;
