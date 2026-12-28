/**
 * @file src/content/packs/buildings_civic/underdark_delver_outposts_and_halls/und_myconid_sporelantern_cavern_inn.js
 * Myconid Spore-Lantern Cavern Inn (`underdark_mycelium_cavern`, `neutral_astral_monastic_order`).
 *
 * Sculpted at VS = 0.05m (exact 7.00m W x 6.20m H x 6.60m D -> X=[4..143], Y=[0..123], Z=[4..135]):
 * - Cozy whimsical subterranean tavern beneath an enormous ribbed violet-and-cream giant mushroom
 *   cap roof with glowing cyan underside gills (emissive_rune)
 * - Flared cream-ivory mycelium stalk hall framed with curved root buttresses and warm oak trim
 * - Warm arched round-doorway (unobstructed 1.50m W x 1.85m H) with projecting timber hood,
 *   opening onto a cozy tavern bar interior with glowing hearth and oak ale casks
 * - 6 teardrop hanging spore-lanterns suspended on 6-connected iron chains from solid gill ribs
 * - Outdoor mushroom-stool tavern terrace flanked by mossy humus planters and miniature glow-fungi
 * - Whimsical side bud-cap chimney dormer rising to exact 6.20m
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
  drawBezier6,
  drawBeam6,
  drawLine6,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishOutpostHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './underdark_delver_helpers.js';

export const entryId = 'und_myconid_sporelantern_cavern_inn';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'underdark_mycelium_cavern';
export const CANONICAL_SUB_BIOME_ID = 'underdark_mycelium_cavern';
export const ATLAS_BELT_ID = 'deepwell_mycelium';
export const POLITY_ID = 'neutral_astral_monastic_order';
export const DOOR_CLEAR_WIDTH_M = 1.5; // 30 vox unobstructed (x = 59..88)
export const DOOR_CLEAR_HEIGHT_M = 1.85; // 37 vox unobstructed (y = 6..42)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'brass',
  'iron',
  'foliage',
  'soil',
  'glaze',
  'glass',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

// Exact LOD0/LOD1 even-odd bounds:
// X: [4..143] (140 = 7.00m), Y: [0..123] (124 = 6.20m), Z: [4..135] (132 = 6.60m)
const DIM_X = 148;
const DIM_Y = 128;
const DIM_Z = 140;
const X_MIN = 4;
const X_MAX = 143;
const Z_MIN = 4;
const Z_MAX = 135;
const Y_MAX = 123;
const CX = 74;
const CZ = 68;

/**
 * Draw a cozy mushroom-stool or round tavern mushroom-table grounded on terrace yBase.
 */
function drawMushroomFurniture(g, bx, yBase, bz, stemH, stemR, capR, capH, ivoryFn, capFn, gillGlowHex) {
  fillCylinder(g, bx, bz, yBase, yBase + stemH, stemR, ivoryFn, 'plaster');
  fillCylinder(g, bx, bz, yBase, yBase + 1, stemR + 0.8, ivoryFn, 'plaster');
  const topY = yBase + stemH;
  const ir = Math.ceil(capR);
  for (let dy = 0; dy <= capH; dy += 1) {
    const f = dy / Math.max(1, capH);
    const r = capR * Math.sqrt(Math.max(0, 1 - f * f * 0.82));
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.35) continue;
        if (dy === 0 && d > stemR + 0.4) {
          g.set(bx + dx, topY, bz + dz, gillGlowHex, 'emissive_rune');
        } else {
          const isSpot = dy >= 1 && hash2(Math.floor((bx + dx) / 2), Math.floor((bz + dz) / 2), 3191) > 0.86;
          g.set(
            bx + dx,
            topY + dy,
            bz + dz,
            isSpot ? ivoryFn(bx + dx, topY + dy, bz + dz) : capFn(bx + dx, topY + dy, bz + dz),
            isSpot ? 'plaster' : 'glaze'
          );
        }
      }
    }
  }
}

/**
 * Miniature glowing bioluminescent cavern toadstool cluster along mossy terrace curb.
 */
function drawBabyGlowShroom(g, bx, yBase, bz, h, capR, isCyan, ivoryFn) {
  drawLine6(g, bx, yBase, bz, bx, yBase + h, bz, ivoryFn, 'plaster', 0.9);
  const topY = yBase + h;
  const ir = Math.ceil(capR);
  for (let dy = 0; dy <= Math.ceil(capR * 0.72); dy += 1) {
    const f = dy / Math.max(1, capR * 0.72);
    const r = capR * Math.sqrt(Math.max(0, 1 - f * f));
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.3) continue;
        if (dy === 0 && d > 0.5) {
          g.set(bx + dx, topY, bz + dz, isCyan ? 0x4de4da : 0x80a8f0, 'emissive_rune');
        } else {
          const c = lerpColorHex(isCyan ? 0x266284 : 0x4c2d7c, isCyan ? 0x52c4cc : 0x8c5cc8, f);
          g.set(bx + dx, topY + dy, bz + dz, c, 'glaze');
        }
      }
    }
  }
}

/**
 * Suspended teardrop spore-lantern connected via taut 2x2 iron chain straight up into gill rib.
 */
function drawSporeLantern(g, lx, yBottom, yMount, ironFn, brassFn, glowFn) {
  // Taut 6-connected iron suspension chain anchored solidly up into underside gill
  fillBox(g, lx, yBottom + 11, 0, lx, yBottom + 11, 0, ironFn, 'iron'); // placeholder cleared below
  // Actually pass lz explicitly via drawSporeLanternAt
  void yMount;
  void brassFn;
  void glowFn;
}

function drawSporeLanternAt(g, lx, lz, yBottom, yMount, ironFn, brassFn, glowFn) {
  // Taut 2x2 vertical chain straight up into the mushroom cap underside
  fillBox(g, lx, yBottom + 9, lz, lx + 1, yMount, lz + 1, ironFn, 'iron');
  // Ribbed brass mushroom-bell cap hood
  fillBox(g, lx - 1, yBottom + 8, lz - 1, lx + 2, yBottom + 9, lz + 2, brassFn, 'brass');
  fillBox(g, lx - 2, yBottom + 6, lz - 2, lx + 3, yBottom + 7, lz + 3, brassFn, 'brass');
  // Open brass filigree corner prongs framing luminous cyan-gold spore bulb
  for (const [ox, oz] of [[-1, -1], [2, -1], [-1, 2], [2, 2]]) {
    fillBox(g, lx + ox, yBottom + 2, lz + oz, lx + ox, yBottom + 5, lz + oz, ironFn, 'iron');
  }
  fillBox(g, lx, yBottom + 1, lz, lx + 1, yBottom + 6, lz + 1, glowFn, 'emissive_rune');
  fillBox(g, lx - 1, yBottom + 2, lz, lx + 2, yBottom + 4, lz + 1, glowFn, 'emissive_rune');
  fillBox(g, lx, yBottom + 2, lz - 1, lx + 1, yBottom + 4, lz + 2, glowFn, 'emissive_rune');
  // Teardrop brass finial cup
  fillBox(g, lx - 1, yBottom, lz - 1, lx + 2, yBottom + 1, lz + 2, brassFn, 'brass');
  fillBox(g, lx, yBottom - 1, lz, lx + 1, yBottom - 1, lz + 1, ironFn, 'iron');
}

/**
 * Draw a cozy round tavern porthole window on the curved mushroom stalk wall.
 */
function drawRoundWindow(g, wcx, wcy, zApprox, dirX, dirZ, r, oakFn, brassFn, glassFn, glowFn) {
  const outerR = r + 1.9;
  const ir = Math.ceil(outerR);
  for (let dy = -ir; dy <= ir; dy += 1) {
    for (let du = -ir; du <= ir; du += 1) {
      const d = Math.hypot(du, dy);
      if (d > outerR + 0.3) continue;
      // Local tangents: if Z-normal, u shifts X; if X-normal, u shifts Z
      const wx = dirZ !== 0 ? wcx + du : wcx;
      const wz = dirX !== 0 ? zApprox + du : zApprox;
      const wy = wcy + dy;
      if (!g.inBounds(wx, wy, wz)) continue;
      if (d >= r) {
        const isRiv = (Math.abs(du) < 1.2 && Math.abs(Math.abs(dy) - (r + 0.9)) < 1.1)
          || (Math.abs(dy) < 1.2 && Math.abs(Math.abs(du) - (r + 0.9)) < 1.1);
        for (let t = -3; t <= 1; t += 1) {
          const px = wx + dirX * t;
          const pz = wz + dirZ * t;
          if (g.inBounds(px, wy, pz)) {
            g.set(px, wy, pz, isRiv ? brassFn(px, wy, pz) : oakFn(px, wy, pz), isRiv ? 'brass' : 'timber');
          }
        }
      } else {
        // Clear outer recess, seat translucent amber glass + warm grounded emissive backing
        for (let t = -2; t <= 2; t += 1) {
          const px = wx + dirX * t;
          const pz = wz + dirZ * t;
          if (g.inBounds(px, wy, pz)) g.clear(px, wy, pz);
        }
        const gx = wx - dirX;
        const gz = wz - dirZ;
        const bx = wx - dirX * 3;
        const bz = wz - dirZ * 3;
        if (g.inBounds(bx, wy, bz)) g.set(bx, wy, bz, glowFn(bx, wy, bz), 'emissive_rune');
        if (g.inBounds(gx, wy, gz)) g.set(gx, wy, gz, glassFn(gx, wy, gz), 'glass');
        // Cross mullion bars
        if (Math.abs(du) <= 0.6 || Math.abs(dy) <= 0.6) {
          g.set(wx, wy, wz, oakFn(wx, wy, wz), 'timber');
        }
      }
    }
  }
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Cozy whimsical Myconid Tavern palette (Warm Amber vs Violet/Cream/Cyan Gills!)
  const flagstoneXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x5c606c,
    plane: 'xz',
    blockW: 9,
    blockD: 9,
    mortarHex: 0x2d323a,
    variation: 0.07,
    seed: 3101,
  });
  const plinthStone = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x4c515c,
    plane: 'xy',
    courseH: 5,
    blockW: 11,
    mortarHex: 0x262a32,
    variation: 0.06,
    seed: 3109,
  });
  const humusSoil = (x, y, z) => lerpColorHex(0x2d241f, 0x4c3a2e, hash2(x >> 1, z >> 1, 3119));
  const mossFn = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 3127);
    return h < 0.34 ? 0x255a4c : h < 0.72 ? 0x357d62 : 0x499a74;
  };
  const ivoryStalk = (x, y, z) => {
    const ang = Math.atan2(z - CZ, x - CX);
    const rib = Math.sin(ang * 18) * 0.5 + 0.5;
    const band = Math.sin(y * 0.22 + rib * 1.4) * 0.5 + 0.5;
    const base = lerpColorHex(0xcabaa0, 0xebdcca, clamp(rib * 0.65 + band * 0.35, 0, 1));
    return y < 14 ? lerpColorHex(base, 0x7b7266, clamp((14 - y) / 14, 0, 0.42)) : base;
  };
  const creamSpot = paint('plaster', 0xe6dac0, { variance: 0.04 });
  const violetCap = (x, y, z) => {
    const dx = x - CX;
    const dz = z - CZ;
    const dist = Math.floor(clamp(Math.hypot(dx, dz) / 68, 0, 1) * 10) / 10;
    const ang = Math.atan2(dz, dx);
    const rib = Math.floor((Math.sin(ang * 20) * 0.5 + 0.5) * 4) / 4;
    const crown = lerpColorHex(0x3a205c, 0x7d46aa, clamp(1 - dist * 0.75 + rib * 0.22, 0, 1));
    return shadeColorHex(crown, ((Math.floor(dist * 10) + Math.floor(rib * 4)) % 2 === 0) ? 0.96 : 1.04);
  };
  const coralCap = (x, y, z) => paint('glaze', lerpColorHex(0x6e3168, 0xa85086, hash2(x >> 2, z >> 2, 3137)), { variance: 0.04 })(x, y, z);
  const gillGlow = (x, y, z) => {
    const ang = Math.atan2(z - CZ, x - CX);
    const wave = Math.sin(ang * 14 + y * 0.15) * 0.5 + 0.5;
    return lerpColorHex(0x28b8c4, 0x72f0e6, wave);
  };
  const oakFn = paint('timber', 0x5c3820, { plane: 'xy', plankW: 4, plankLen: 14, variance: 0.06 });
  const oakXZ = paint('timber', 0x623d24, { plane: 'xz', plankW: 4, plankLen: 14, variance: 0.06 });
  const endgrainFn = (x, y, z) => lerpColorHex(0x825836, 0xb08050, hash2(x >> 1, y >> 1, 3149));
  const brassFn = (x, y, z) => lerpColorHex(0xa8762c, 0xe4b85c, Math.sin((x + y + z) * 0.2) * 0.5 + 0.5);
  const ironFn = paint('metal', 0x262932, { variance: 0.04 });
  const amberGlass = (x, y) => lerpColorHex(0xd6963c, 0xf0cc74, 0.5 + 0.3 * Math.sin(y * 0.3 + x * 0.2));
  const amberGlow = (x, y, z) => {
    const p = Math.sin(x * 0.32 + y * 0.35 + z * 0.28) * 0.5 + 0.5;
    return p > 0.65 ? 0xf0bc4a : p > 0.3 ? 0xe08022 : 0xa84214;
  };
  void drawSporeLantern;

  // ---------------------------------------------------------------------------
  // 1. Organic Scalloped Mossy Limestone Terrace & Humus Curb (y = 0..5)
  // ---------------------------------------------------------------------------
  for (let z = Z_MIN; z <= Z_MAX; z += 1) {
    for (let x = X_MIN; x <= X_MAX; x += 1) {
      const dx = (x - CX) / 68;
      const dz = (z - (CZ + 4)) / 62;
      const ang = Math.atan2(dz, dx);
      const lobe = 1 + 0.06 * Math.sin(ang * 5) + 0.03 * Math.cos(ang * 9);
      const d = Math.hypot(dx, dz);
      // Square off slightly to honor exact footprint anchors
      if (d > lobe) continue;
      const isOuter = d > lobe - 0.14;
      const isMoss = d > lobe - 0.09 && hash2(x >> 2, z >> 2, 3163) > 0.32;
      const col = isMoss ? mossFn(x, 0, z) : isOuter ? humusSoil(x, 0, z) : flagstoneXZ(x, 0, z);
      const mat = isMoss ? 'foliage' : isOuter ? 'soil' : 'stone';
      g.set(x, 0, z, col, mat);
      g.set(x, 1, z, col, mat);
    }
  }
  pinFootprintBounds(g, X_MIN, X_MAX, Z_MIN, Z_MAX, CX, CZ, flagstoneXZ, 'stone');

  // Stepped mossy terrace foundation & hearth walkway (+Z)
  fillCylinder(g, CX, CZ, 2, 5, 42, plinthStone, 'ashlar');
  fillCylinder(g, CX, CZ, 5, 5, 43, flagstoneXZ, 'stone');
  // Broad curved welcoming front steps
  fillBox(g, CX - 20, 2, CZ + 34, CX + 20, 3, CZ + 49, flagstoneXZ, 'stone');
  fillBox(g, CX - 18, 4, CZ + 32, CX + 18, 5, CZ + 44, flagstoneXZ, 'ashlar');

  // Outdoor cozy mushroom-stool tavern terrace (+Z front-left and front-right)
  drawMushroomFurniture(g, 38, 2, 108, 10, 2.2, 7.5, 4, ivoryStalk, coralCap, 0x4ee0d2);
  drawMushroomFurniture(g, 26, 2, 106, 5, 1.4, 3.6, 3, ivoryStalk, violetCap, 0x48d8d8);
  drawMushroomFurniture(g, 48, 2, 114, 5, 1.4, 3.6, 3, ivoryStalk, violetCap, 0x48d8d8);

  drawMushroomFurniture(g, 110, 2, 106, 10, 2.2, 7.5, 4, ivoryStalk, coralCap, 0x4ee0d2);
  drawMushroomFurniture(g, 122, 2, 104, 5, 1.4, 3.6, 3, ivoryStalk, violetCap, 0x48d8d8);
  drawMushroomFurniture(g, 99, 2, 113, 5, 1.4, 3.6, 3, ivoryStalk, violetCap, 0x48d8d8);

  // Small stacked dry tavern oak ale barrels beside terrace
  for (const [bx, bz] of [[24, 88], [32, 92], [116, 88]]) {
    fillCylinder(g, bx, bz, 2, 11, 3.6, oakFn, 'timber');
    fillCylinder(g, bx, bz, 4, 4, 3.9, ironFn, 'iron');
    fillCylinder(g, bx, bz, 9, 9, 3.9, ironFn, 'iron');
    fillCylinder(g, bx, bz, 12, 12, 3.2, endgrainFn, 'endgrain');
  }

  // Lush mossy border pads & baby glowing mushrooms
  for (const [mx, mz, h, r, isCyan] of [
    [18, 92, 9, 4.2, true],
    [128, 86, 11, 4.8, false],
    [22, 42, 8, 3.8, false],
    [124, 40, 10, 4.2, true],
    [54, 122, 7, 3.4, true],
    [94, 121, 7, 3.4, false],
    [58, 18, 9, 4.0, true],
    [92, 18, 8, 3.6, true],
  ]) {
    fillEllipsoid(g, mx, 2, mz, 5.5, 2.2, 5.5, mossFn, 'foliage');
    drawBabyGlowShroom(g, mx, 2, mz, h, r, isCyan, ivoryStalk);
  }

  // ---------------------------------------------------------------------------
  // 2. Sculpted Flared Cream-Ivory Mushroom Stalk Tavern Hall (y = 5..64)
  // ---------------------------------------------------------------------------
  const stalkBotY = 5;
  const stalkTopY = 66;
  const stalkRadAt = (y) => {
    const t = clamp((y - stalkBotY) / (stalkTopY - stalkBotY), 0, 1);
    return 37 - 6.5 * Math.sin(t * Math.PI) + 4.5 * Math.pow(t, 2.2);
  };
  for (let y = stalkBotY; y <= stalkTopY; y += 1) {
    const rOuter = stalkRadAt(y);
    const rInner = Math.max(22, rOuter - 5.2);
    const ir = Math.ceil(rOuter + 2);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const pleat = Math.sin(ang * 10) * 1.1;
        const d = Math.hypot(dx, dz);
        if (d <= rOuter + pleat && d >= rInner) {
          g.set(CX + dx, y, CZ + dz, ivoryStalk(CX + dx, y, CZ + dz), 'plaster');
        } else if (y === stalkBotY && d < rInner) {
          g.set(CX + dx, y, CZ + dz, oakXZ(CX + dx, y, CZ + dz), 'timber');
        }
      }
    }
  }
  // Curved dark-oak timber half-framing ribs & base skirt
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    // Skip front doorway sector directly at +Z
    if (Math.sin(a) > 0.85) continue;
    const rx0 = CX + Math.cos(a) * 38;
    const rz0 = CZ + Math.sin(a) * 38;
    const rx1 = CX + Math.cos(a) * 31;
    const rz1 = CZ + Math.sin(a) * 31;
    const rx2 = CX + Math.cos(a) * 34;
    const rz2 = CZ + Math.sin(a) * 34;
    drawBezier6(g, [rx0, 4, rz0], [rx1, 30, rz1], [rx2, 62, rz2], oakFn, 'timber', 1.35, 18);
  }
  // Ornamental sculpted timber collar band near cap springline (y = 58..61)
  fillCylinder(g, CX, CZ, 56, 59, 36.2, oakFn, 'timber', 32.0);
  fillCylinder(g, CX, CZ, 60, 61, 36.6, brassFn, 'brass', 32.5);

  // Cute shelf-fungi spiraling up rear/side stalk so back 3/4 view delights!
  for (const [angDeg, sy, rad] of [[-145, 28, 7.5], [-105, 42, 8.5], [-55, 34, 7.0], [-20, 46, 6.5], [160, 38, 7.0]]) {
    const a = (angDeg * Math.PI) / 180;
    const sx = Math.round(CX + Math.cos(a) * 31);
    const sz = Math.round(CZ + Math.sin(a) * 31);
    const ir = Math.ceil(rad);
    for (let dy = 0; dy <= 3; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d > rad * (1 - dy * 0.2)) continue;
          const px = sx + dx;
          const pz = sz + dz;
          if (Math.hypot(px - CX, pz - CZ) < 29) continue;
          if (dy === 0) {
            g.set(px, sy, pz, gillGlow(px, sy, pz), 'emissive_rune');
          } else {
            g.set(px, sy + dy, pz, coralCap(px, sy + dy, pz), 'glaze');
          }
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Warm Arched Round-Doorway (1.50m W x 1.85m H) & Cozy Interior
  // ---------------------------------------------------------------------------
  const doorX0 = 59;
  const doorX1 = 88; // 30 vox = 1.50m >= 1.35m!
  const doorY0 = 6;
  const doorY1 = 42; // 37 vox = 1.85m
  const doorCenterY = 23;
  const doorFrontZ = CZ + 39;

  // Build sturdy rounded oak hobbit-tavern arch surround
  for (let y = doorY0; y <= doorY1 + 5; y += 1) {
    for (let x = doorX0 - 5; x <= doorX1 + 5; x += 1) {
      const dx = (x - CX) / 19.5;
      const dy = (y - doorCenterY) / 21.5;
      const dist = Math.hypot(dx, dy);
      if (dist >= 0.78 && dist <= 1.06) {
        const isBrass = dist >= 0.96 && (Math.abs(x - CX) % 6 <= 1 || y === doorY1 + 3);
        fillBox(g, x, y, CZ + 30, x, y, doorFrontZ, isBrass ? brassFn : oakFn, isBrass ? 'brass' : 'timber');
      }
    }
  }
  // Curved projecting timber porch canopy awning supported on root posts
  for (let x = doorX0 - 6; x <= doorX1 + 6; x += 1) {
    const t = Math.abs(x - CX) / 21;
    const py = Math.round(49 - t * t * 7);
    fillBox(g, x, py, doorFrontZ - 6, x, py + 2, doorFrontZ + 4, oakFn, 'timber');
    fillBox(g, x, py + 2, doorFrontZ - 5, x, py + 3, doorFrontZ + 3, violetCap, 'glaze');
  }
  // Grounded porch framing posts sitting strictly OUTSIDE doorX0..doorX1 (x = 54..57, 90..93)
  fillBox(g, 54, 4, doorFrontZ, 57, 44, doorFrontZ + 3, oakFn, 'timber');
  fillBox(g, 90, 4, doorFrontZ, 93, 44, doorFrontZ + 3, oakFn, 'timber');
  fillBox(g, 54, 4, doorFrontZ, 57, 9, doorFrontZ + 3, plinthStone, 'ashlar');
  fillBox(g, 90, 4, doorFrontZ, 93, 9, doorFrontZ + 3, plinthStone, 'ashlar');
  // Cute hanging inn sign bracket off right porch post
  fillBox(g, 94, 34, doorFrontZ + 1, 102, 35, doorFrontZ + 2, ironFn, 'iron');
  fillBox(g, 95, 25, doorFrontZ + 1, 102, 33, doorFrontZ + 2, oakFn, 'timber');
  fillBox(g, 96, 26, doorFrontZ + 1, 101, 32, doorFrontZ + 2, gillGlow, 'emissive_rune');
  fillBox(g, 98, 26, doorFrontZ + 1, 99, 29, doorFrontZ + 2, ivoryStalk, 'plaster');

  // Carve guaranteed unobstructed round-arched tavern doorway (rect 59..88 x 6..42)
  g.clearBox(doorX0, doorY0, CZ + 24, doorX1, doorY1, doorFrontZ + 8);
  // Step floor inside doorway flush at y = 5
  fillBox(g, doorX0 - 1, 4, CZ + 26, doorX1 + 1, 5, doorFrontZ + 2, flagstoneXZ, 'stone');

  // Cozy tavern interior (strictly behind CZ + 18 so walk-in threshold feels open & warm)
  // Rear hearth chimney stack anchored solidly to stone floor
  fillBox(g, CX - 11, 6, CZ - 30, CX + 11, 68, CZ - 19, plinthStone, 'ashlar');
  g.clearBox(CX - 7, 6, CZ - 27, CX + 7, 22, CZ - 19);
  fillBox(g, CX - 5, 6, CZ - 27, CX + 5, 16, CZ - 23, amberGlow, 'emissive_rune');
  // Curved oak tavern bar counter
  fillBox(g, CX - 18, 6, CZ - 6, CX + 18, 17, CZ - 2, oakFn, 'timber');
  fillBox(g, CX - 19, 18, CZ - 7, CX + 19, 19, CZ - 1, endgrainFn, 'endgrain');

  // Warm round amber porthole tavern windows around the stalk
  drawRoundWindow(g, CX - 32, 30, CZ + 2, -1, 0, 6.2, oakFn, brassFn, amberGlass, amberGlow);
  drawRoundWindow(g, CX + 32, 30, CZ + 2, 1, 0, 6.2, oakFn, brassFn, amberGlass, amberGlow);
  drawRoundWindow(g, CX - 14, 30, CZ - 32, 0, -1, 5.5, oakFn, brassFn, amberGlass, amberGlow);
  drawRoundWindow(g, CX + 14, 30, CZ - 32, 0, -1, 5.5, oakFn, brassFn, amberGlass, amberGlow);

  // ---------------------------------------------------------------------------
  // 4. Enormous Ribbed Violet-and-Cream Giant Mushroom Cap Roof (y = 66..115)
  // ---------------------------------------------------------------------------
  const capBaseY = 66;
  const capCrownY = 115;
  const capRx = 68;
  const capRz = 64;

  // Underside dome & glowing cyan radial gills (every 15 deg structural fin vs emissive channel!)
  const irX = Math.ceil(capRx);
  const irZ = Math.ceil(capRz);
  for (let dz = -irZ; dz <= irZ; dz += 1) {
    for (let dx = -irX; dx <= irX; dx += 1) {
      const nx = dx / capRx;
      const nz = dz / capRz;
      const ang = Math.atan2(nz, nx);
      const ruffle = 1 + 0.03 * Math.sin(ang * 12) + 0.015 * Math.cos(ang * 7);
      const rNorm = Math.hypot(nx, nz) / ruffle;
      if (rNorm > 1.0) continue;

      const wx = CX + dx;
      const wz = CZ + dz;
      const droop = rNorm * rNorm * 6;
      const topHeight = capCrownY - (capCrownY - capBaseY) * Math.pow(rNorm, 1.55) - droop * 0.1;
      const rimWave = Math.round(Math.sin(ang * 12) * 0.7 * rNorm);
      const yTop = clamp(Math.round(topHeight) + rimWave, capBaseY + 1, capCrownY);
      const yBot = clamp(Math.round(capBaseY + 10 * (1 - rNorm * rNorm) + rimWave), capBaseY - 1, yTop - 3);

      // Clean smooth violet-glazed cap rind (upper 4 voxels; organic 3D wart spots added below)
      for (let y = Math.max(yBot, yTop - 4); y <= yTop; y += 1) {
        if (!g.inBounds(wx, y, wz)) continue;
        g.set(wx, y, wz, violetCap(wx, y, wz), 'glaze');
      }

      // Dramatic alternating radial pale-ivory gill fins & glowing cyan underside channels!
      if (rNorm > 0.4 && rNorm < 0.96) {
        const gillCycle = Math.sin(ang * 24);
        const isFin = gillCycle > 0.15;
        const gillDepth = isFin ? yBot : yBot + 1;
        for (let y = gillDepth; y <= Math.max(gillDepth, yTop - 4); y += 1) {
          if (!g.inBounds(wx, y, wz)) continue;
          if (isFin) {
            g.set(wx, y, wz, ivoryStalk(wx, y, wz), 'plaster');
          } else if (y <= gillDepth + 2) {
            g.set(wx, y, wz, gillGlow(wx, y, wz), 'emissive_rune');
          } else {
            g.set(wx, y, wz, ivoryStalk(wx, y, wz), 'plaster');
          }
        }
      } else if (rNorm <= 0.4) {
        // Solid cream mycelium vault roof cap sealing stalk top completely
        fillBox(g, wx, yBot - 6, wz, wx, yTop - 4, wz, ivoryStalk, 'plaster');
      }
      // Clean thin scalloped violet glaze outer lip (leaves cyan gills brightly visible underneath!)
      if (rNorm >= 0.93) {
        for (let y = yBot; y <= yTop; y += 1) {
          if (g.inBounds(wx, y, wz)) {
            g.set(wx, y, wz, violetCap(wx, y, wz), 'glaze');
          }
        }
      }
    }
  }
  // Curated organic asymmetric cream wart spots across upper mushroom cap
  for (const [wxOff, wzOff, wr] of [
    [-22, -16, 4.8], [22, -20, 5.4], [-34, 16, 4.6], [31, 14, 5.0],
    [2, 29, 5.2], [-10, -34, 4.2], [11, 5, 5.6], [-21, 3, 3.8], [41, -9, 4.1],
    [-40, -10, 3.9], [14, -40, 3.6], [42, 24, 3.4], [-18, 42, 3.7], [22, 38, 3.5],
    [-4, -14, 4.4], [-48, 8, 3.4], [50, 2, 3.2], [0, 48, 3.2],
  ]) {
    const rN = Math.hypot(wxOff / capRx, wzOff / capRz);
    const wy = Math.round(capCrownY - (capCrownY - capBaseY) * Math.pow(rN, 1.55) - rN * rN * 0.6);
    fillEllipsoid(g, CX + wxOff, wy, CZ + wzOff, wr, 2.0, wr, creamSpot, 'plaster');
  }

  // ---------------------------------------------------------------------------
  // 5. Whimsical Bud-Cap Chimney Dormer Rising to Exact Y_MAX = 123 (6.20m!)
  // ---------------------------------------------------------------------------
  const chX = CX - 18;
  const chZ = CZ - 20;
  fillCylinder(g, chX, chZ, 68, 114, 5.8, plinthStone, 'ashlar');
  fillCylinder(g, chX, chZ, 112, 114, 6.8, brassFn, 'brass');
  // Four corner wrought-iron brackets cradling tiny upper violet mushroom chimney cap!
  for (const [ox, oz] of [[-4, -4], [3, -4], [-4, 3], [3, 3]]) {
    fillBox(g, chX + ox, 115, chZ + oz, chX + ox + 1, 119, chZ + oz + 1, ironFn, 'iron');
  }
  fillBox(g, chX - 3, 115, chZ - 3, chX + 3, 118, chZ + 3, amberGlow, 'emissive_rune');
  fillEllipsoid(g, chX, 120, chZ, 9.5, 3.8, 9.5, violetCap, 'glaze');
  // Exact LOD1-aligned 2x2 cap peak at y = 122..123
  fillBox(g, chX - 3, 121, chZ - 3, chX + 2, Y_MAX, chZ + 2, creamSpot, 'plaster');

  // ---------------------------------------------------------------------------
  // 6. Six Suspended Spore-Lanterns (6-connected taut vertical iron chains)
  // ---------------------------------------------------------------------------
  const lanternCoords = [
    [42, 110, 46, 72],
    [104, 110, 46, 72],
    [18, 72, 48, 72],
    [128, 72, 48, 72],
    [40, 26, 48, 72],
    [106, 26, 48, 72],
  ];
  for (const [lx, lz, yBot, yMount] of lanternCoords) {
    drawSporeLanternAt(g, lx, lz, yBot, yMount, ironFn, brassFn, gillGlow);
  }
  // Anchor outer cardinal cap edges squarely on even-odd bounds X=[4..143], Z=[4..135]
  fillBox(g, X_MIN, 66, CZ - 2, X_MIN + 4, 69, CZ + 1, violetCap, 'glaze');
  fillBox(g, X_MAX - 4, 66, CZ - 2, X_MAX, 69, CZ + 1, violetCap, 'glaze');
  fillBox(g, CX - 2, 66, Z_MIN, CX + 1, 69, Z_MIN + 4, violetCap, 'glaze');
  fillBox(g, CX - 2, 64, Z_MAX - 5, CX + 1, 68, Z_MAX, violetCap, 'glaze');
  fillBox(g, CX - 3, 65, CZ + 56, CX + 2, 69, Z_MAX - 4, violetCap, 'glaze');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_mossy_terrace`,
      minX: -3.3,
      maxX: 3.3,
      minZ: -2.9,
      maxZ: 2.9,
      topY: 0.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_porch_steps`,
      minX: -1.0,
      maxX: 1.0,
      minZ: 1.5,
      maxZ: 2.4,
      topY: 0.3,
      bottomY: 0.1,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_tavern_floor`,
      minX: -1.6,
      maxX: 1.6,
      minZ: -1.3,
      maxZ: 1.4,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishOutpostHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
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
  name: '蕈灯洞窟孢子旅店',
  nameEn: 'Myconid Spore-Lantern Cavern Inn',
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
