/**
 * @file src/content/packs/subterranean/deepwell_citadel_architecture/sub_myconid_bioluminescent_conservatory.js
 * Myconid Bioluminescent Conservatory (`underdark_mycelium_cavern`, `neutral_mistfen_apothecary_coven`).
 *
 * Sculpted at VS = 0.05m (exact 6.00m W x 5.80m H x 5.80m D):
 * - Stepped organic travertine & limestone dry terraced moss-planter base
 *   with lush moss cushions, dark humus pockets & broad curved entry steps (+Z)
 * - Ribbed pale ivory mycelium conservatory stem hall with honest 1.20m x 2.30m
 *   braided-root arched portal, flared root buttresses & arched glass atrium bays
 * - Dry stepped interior & exterior moss-planter shelves holding glowing cyan
 *   and aqua spore-sprout specimens (zero static water)
 * - Giant billowing indigo-and-teal mushroom canopy (glaze rind + cream spots)
 *   supported beneath by 16 crisp radial pale ivory gill-arches & emissive_rune
 *   cyan glow-strips tucked between gills
 * - Secondary asymmetric upper tiered mushroom cap + budding spore crown (5.80m),
 *   flanking side shelf-fungus balconies & 6 suspended cyan spore-bell alcoves
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawBezier6,
  drawLine6,
  finishBuildingHandle,
  hash2,
} from './deepwell_helpers.js';

export const entryId = 'sub_myconid_bioluminescent_conservatory';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'underdark_mycelium_cavern';
export const ATLAS_BELT_ID = 'deepwell_mycelium';
export const POLITY_ID = 'neutral_mistfen_apothecary_coven';
export const DOOR_CLEAR_WIDTH_M = 1.2;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'foliage',
  'soil',
  'glaze',
  'glass',
  'emissive_rune',
]);

// Exact LOD1-aligned grid bounds:
// X: [4..123] -> 120 vox = 6.00m, Y: [0..115] -> 116 vox = 5.80m, Z: [4..119] -> 116 vox = 5.80m
const DIM_X = 128;
const DIM_Y = 120;
const DIM_Z = 124;
const CX = 64;
const CZ = 62;
const X_MIN = 4;
const X_MAX = 123;
const Z_MIN = 4;
const Z_MAX = 119;
const Y_MAX = 115;

function drawSmallGlowMushroom(g, bx, baseY, bz, stemH, capR, isAqua, ivoryFn, mossFn) {
  drawLine6(g, bx, baseY, bz, bx, baseY + stemH, bz, ivoryFn, 'plaster', 0.9);
  const topY = baseY + stemH;
  const ir = Math.ceil(capR);
  for (let dy = 0; dy <= Math.ceil(capR * 0.72); dy += 1) {
    const f = dy / Math.max(1, capR * 0.72);
    const r = capR * Math.sqrt(Math.max(0, 1 - f * f));
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.35) continue;
        if (dy === 0 && d > 0.6) {
          g.set(bx + dx, topY, bz + dz, isAqua ? 0x52e0d2 : 0x50b8f0, 'emissive_rune');
        } else {
          const capCol = lerpColorHex(isAqua ? 0x1e6c7a : 0x2b3678, isAqua ? 0x42c2be : 0x5a7be0, f);
          g.set(bx + dx, topY + dy, bz + dz, capCol, 'glaze');
        }
      }
    }
  }
  if (g.inBounds(bx, baseY - 1, bz)) {
    g.ellipsoid(bx, baseY, bz, 1.5, 0.9, 1.5, mossFn, 'foliage');
  }
}

function drawSporeBell(g, bx, anchorY, bz, dropLen, glassFn) {
  // Continuous thick 6-connected tendril cord solidly anchored into mushroom cap underside
  drawLine6(g, bx, anchorY, bz, bx, anchorY - dropLen, bz, 0x9aa8b4, 'plaster', 1.0);
  const bellTop = anchorY - dropLen;
  // Glass flared lantern bell skirt around solid luminous cyan clapper core
  for (let dy = 0; dy <= 7; dy += 1) {
    const t = dy / 7;
    const rad = 1.6 + t * 2.2;
    const ir = Math.ceil(rad);
    const y = bellTop - dy;
    if (y < 4) continue;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rad + 0.3) continue;
        if (dy >= 2 && dy <= 6 && d <= 1.35) {
          g.set(bx + dx, y, bz + dz, lerpColorHex(0x2cd4dc, 0x96f4ea, t), 'emissive_rune');
        } else if (dy <= 1 || d >= rad - 1.1) {
          g.set(bx + dx, y, bz + dz, dy === 0 ? 0xcad0c8 : glassFn(bx + dx, y, bz + dz), dy === 0 ? 'plaster' : 'glass');
        }
      }
    }
  }
  // Exposed glowing hanging clapper bulb (2x2 for LOD1)
  if (bellTop - 8 >= 4) {
    g.box(bx - 1, bellTop - 8, bz - 1, bx, bellTop - 7, bz, 0x7ef2ec, 'emissive_rune');
  }
}

function drawMushroomCap(g, capCx, capBaseY, capCz, rx, rz, capH, lobeSeed, gillCount, ivoryFn, capFn, spotHex, glowLow, glowHigh, maxY) {
  const irX = Math.ceil(rx + 4);
  const irZ = Math.ceil(rz + 4);
  const yTop = Math.min(maxY, capBaseY + capH);
  const realH = Math.max(4, yTop - capBaseY);

  for (let z = capCz - irZ; z <= capCz + irZ; z += 1) {
    for (let x = capCx - irX; x <= capCx + irX; x += 1) {
      const dx = x - capCx;
      const dz = z - capCz;
      const ang = Math.atan2(dz, dx);
      // Organic scalloped lobed margin
      const scallop = 1 + 0.055 * Math.sin(ang * 7 + lobeSeed) + 0.03 * Math.cos(ang * 11 - lobeSeed * 0.7);
      const u = Math.hypot(dx / (rx * scallop), dz / (rz * scallop));
      if (u > 1.0) continue;

      // Graceful domed parasol curve with subtle flared lip droop near outer rim
      const dome = Math.pow(Math.max(0, 1 - u * u * 0.94), 0.62);
      const lipDroop = u > 0.72 ? -Math.pow((u - 0.72) / 0.28, 1.5) * 4.2 : 0;
      const topYLocal = Math.min(maxY, Math.round(capBaseY + dome * realH + lipDroop));
      const underYLocal = Math.round(capBaseY + lipDroop + Math.max(0, (0.55 - u * 0.55) * 4));
      const shellThick = u > 0.85 ? 4 : 5;
      const startY = Math.max(underYLocal, topYLocal - shellThick);

      for (let y = startY; y <= topYLocal; y += 1) {
        if (!g.inBounds(x, y, z)) continue;
        // 3-voxel-thick glazed rind eliminates beige plaster bleed-through during LOD1 2x2x2 pooling!
        const isRind = y >= topYLocal - 2 || u > 0.88;
        if (isRind) {
          const sx = Math.floor((x + 12) / 7);
          const sz = Math.floor((z + 12) / 7);
          const cxSpot = sx * 7 - 9;
          const czSpot = sz * 7 - 9;
          const hSpot = hash2(sx, sz, Math.round(lobeSeed * 13) + 19);
          const isSpot = y >= topYLocal - 1 && hSpot > 0.74 && Math.hypot(x - cxSpot, z - czSpot) < 2.3 && u > 0.14 && u < 0.88;
          if (isSpot) {
            g.set(x, y, z, spotHex, 'emissive_rune');
          } else {
            g.set(x, y, z, capFn(x, y, z, u, ang), 'glaze');
          }
        } else {
          // Deep shaded teal underside rind avoids stark bright beige showing between LOD1 gills
          g.set(x, y, z, 0x1b4658, 'glaze');
        }
      }
    }
  }

  // Crisp radial pale-ivory underside gill-arches with cyan emissive_rune glow strips tucked between!
  for (let i = 0; i < gillCount; i += 1) {
    const ang = (i / gillCount) * Math.PI * 2 + lobeSeed * 0.25;
    const xEnd = capCx + Math.cos(ang) * (rx * 0.93);
    const zEnd = capCz + Math.sin(ang) * (rz * 0.93);
    const xStart = capCx + Math.cos(ang) * Math.max(6, rx * 0.28);
    const zStart = capCz + Math.sin(ang) * Math.max(6, rz * 0.28);
    // Ivory blade gill arch (2-vox tall so crisp at LOD1)
    drawBezier6(
      g,
      [xStart, capBaseY - 2, zStart],
      [capCx + Math.cos(ang) * rx * 0.62, capBaseY + Math.round(realH * 0.22), capCz + Math.sin(ang) * rz * 0.62],
      [xEnd, capBaseY - 3, zEnd],
      ivoryFn,
      'plaster',
      1.05,
      20
    );
    // Glowing cyan bioluminescent spore-gill groove alternating between ribs
    const midAng = ang + Math.PI / gillCount;
    const gx0 = capCx + Math.cos(midAng) * Math.max(8, rx * 0.36);
    const gz0 = capCz + Math.sin(midAng) * Math.max(8, rz * 0.36);
    const gx1 = capCx + Math.cos(midAng) * (rx * 0.78);
    const gz1 = capCz + Math.sin(midAng) * (rz * 0.78);
    drawLine6(
      g,
      gx0,
      capBaseY + 2,
      gz0,
      gx1,
      capBaseY + 1,
      gz1,
      (x, y, z) => lerpColorHex(glowLow, glowHigh, clamp(Math.hypot(x - capCx, z - capCz) / Math.max(1, rx), 0, 1)),
      'emissive_rune',
      0.95
    );
  }
}

function drawGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Bioluminescent mycelium conservatory palette: pale ivory stalks, indigo-teal glazed caps, emerald moss, cyan spore glow
  const karstStone = paint('ashlar', 0x5c6470, { plane: 'xy', courseH: 5, blockW: 9, mortar: true, variance: 0.13 });
  const limestoneXZ = paint('ashlar', 0x737d89, { plane: 'xz', blockW: 7, blockD: 7, mortar: true, variance: 0.11 });
  const darkBaseStone = paint('ashlar', 0x454c58, { plane: 'xy', courseH: 4, blockW: 7, mortar: false, variance: 0.14 });
  const ivoryStalk = paint('plaster', 0xd6d0c2, { plane: 'xy', courseH: 6, blockW: 8, mortar: false, variance: 0.09 });
  const rootTimber = paint('timber', 0x6b5c4d, { plane: 'xy', plankW: 4, variance: 0.12 });
  const humusSoil = paint('plaster', 0x3b312a, { variance: 0.14 });
  const mossFoliage = (x, y, z) => {
    const h = hash2(Math.floor(x / 2), Math.floor(z / 2), 53);
    return h > 0.65 ? 0x35967e : h > 0.32 ? 0x267465 : 0x4ab890;
  };
  const aquaGlass = (x, y, z) => (((x + y + z) & 2) === 0) ? 0x5ec6cc : 0x37889c;
  const mainCapRind = (x, y, z, u, ang) => {
    // Rich radial concentric indigo -> slate-violet -> luminous cerulean-teal rim gradient (8 smooth bands)
    const t = Math.round(clamp(u, 0, 1) * 8) / 8;
    if (t < 0.45) return lerpColorHex(0x232458, 0x304886, t / 0.45);
    return lerpColorHex(0x304886, 0x1e8f96, (t - 0.45) / 0.55);
  };
  const upperCapRind = (x, y, z, u) => lerpColorHex(0x2d2466, 0x28a4aa, Math.round(clamp(u, 0, 1) * 6) / 6);
  const glowCyanLow = 0x1eaab8;
  const glowCyanHigh = 0x7ef0e6;

  // ---------------------------------------------------------------------------
  // 1. Stepped Dry Terraced Moss-Planter Stone Base (exact 6.00m x 5.80m!)
  // ---------------------------------------------------------------------------
  for (let y = 0; y <= 10; y += 1) {
    const tier = y >= 7 ? 2 : y >= 4 ? 1 : 0;
    const rx = tier === 0 ? 59 : tier === 1 ? 52 : 44;
    const rz = tier === 0 ? 57 : tier === 1 ? 50 : 42;
    for (let z = CZ - rz; z <= CZ + rz; z += 1) {
      for (let x = CX - rx; x <= CX + rx; x += 1) {
        const dx = x - CX;
        const dz = z - CZ;
        const ang = Math.atan2(dz, dx);
        const wobble = 1 + 0.03 * Math.sin(ang * 5);
        const d = Math.hypot(dx / (rx * wobble), dz / (rz * wobble));
        if (d > 1.0) continue;
        // Dry recessed planter soil channel on outer shelves (tier 0 & 1 rim)
        const isPlanterBed = (tier === 0 && y === 3 && d > 0.82 && d < 0.94 && dz < 34) ||
                             (tier === 1 && y === 6 && d > 0.80 && d < 0.93 && dz < 30);
        if (isPlanterBed) {
          g.set(x, y, z, humusSoil(x, y, z), 'soil');
        } else if (y === 3 || y === 6 || y === 10) {
          g.set(x, y, z, d > 0.92 ? karstStone(x, y, z) : limestoneXZ(x, y, z), 'ashlar');
        } else {
          g.set(x, y, z, darkBaseStone(x, y, z), 'stone');
        }
      }
    }
  }
  // Pin exact outer LOD1-aligned footprint extremes (grounded y=0..2, 2+ vox thick)
  g.box(X_MIN, 0, CZ - 5, X_MIN + 8, 2, CZ + 5, darkBaseStone, 'stone');
  g.box(X_MAX - 8, 0, CZ - 5, X_MAX, 2, CZ + 5, darkBaseStone, 'stone');
  g.box(CX - 5, 0, Z_MIN, CX + 5, 2, Z_MIN + 8, darkBaseStone, 'stone');
  g.box(CX - 14, 0, Z_MAX - 10, CX + 14, 2, Z_MAX, limestoneXZ, 'ashlar');

  // Broad curved front flagstone entry steps (+Z)
  for (let s = 0; s < 4; s += 1) {
    const yTop = s * 2 + 2;
    const z1 = Z_MAX - s * 5;
    const hw = 18 - s;
    g.box(CX - hw, 0, z1 - 5, CX + hw, yTop, z1, limestoneXZ, 'ashlar');
  }

  // Lush exterior moss cushions & miniature bioluminescent mushrooms in dry terraced planter beds
  const planterCoords = [
    [-42, -26, 4, 10, 4.5, true], [-34, 26, 4, 9, 4.0, false],
    [40, -24, 4, 11, 4.5, false], [35, 24, 4, 8, 3.8, true],
    [-22, -42, 4, 10, 4.2, true], [20, -42, 4, 9, 4.0, false],
    [-48, 0, 4, 9, 4.0, true], [48, -2, 4, 10, 4.2, true],
  ];
  for (const [ox, oz, baseY, sh, cr, isAqua] of planterCoords) {
    const mx = CX + ox;
    const mz = CZ + oz;
    g.ellipsoid(mx, baseY, mz, 5.2, 2.2, 4.6, mossFoliage, 'foliage');
    drawSmallGlowMushroom(g, mx, baseY + 1, mz, sh, cr, isAqua, ivoryStalk, mossFoliage);
  }
  // Moss drape tufts hugging front step flanks
  for (const sx of [-1, 1]) {
    g.ellipsoid(CX + sx * 22, 4, Z_MAX - 14, 4.5, 2.2, 4.5, mossFoliage, 'foliage');
    drawSmallGlowMushroom(g, CX + sx * 22, 5, Z_MAX - 14, 11, 4.2, sx > 0, ivoryStalk, mossFoliage);
  }

  // ---------------------------------------------------------------------------
  // 2. Ribbed Hollow Pale Ivory Mycelium Conservatory Hall (y=10..62)
  // ---------------------------------------------------------------------------
  const stemInnerR = 23;
  for (let y = 10; y <= 62; y += 1) {
    const f = (y - 10) / 52;
    // Organic amphora mushroom-stem swell (wide root base -> waist -> flared neck collar!)
    const outerR = 32 - Math.sin(f * Math.PI) * 3.8 + (f > 0.8 ? (f - 0.8) * 28 : 0);
    const ir = Math.ceil(outerR + 3);
    for (let z = CZ - ir; z <= CZ + ir; z += 1) {
      for (let x = CX - ir; x <= CX + ir; x += 1) {
        const dx = x - CX;
        const dz = z - CZ;
        const ang = Math.atan2(dz, dx);
        const rib = Math.sin(ang * 12) * 1.15;
        const d = Math.hypot(dx, dz);
        if (d > outerR + rib) continue;
        if (y <= 57 && d < stemInnerR) continue;
        const isRibPeak = Math.sin(ang * 12) > 0.62;
        const col = isRibPeak ? shadeColorHex(ivoryStalk(x, y, z), 1.07) : ivoryStalk(x, y, z);
        g.set(x, y, z, col, y % 11 === 0 && d > outerR - 1 ? 'ashlar' : 'plaster');
      }
    }
  }
  // Hollow conservatory stone floor (y=10)
  for (let z = CZ - stemInnerR; z <= CZ + stemInnerR; z += 1) {
    for (let x = CX - stemInnerR; x <= CX + stemInnerR; x += 1) {
      if (Math.hypot(x - CX, z - CZ) <= stemInnerR) {
        g.set(x, 10, z, limestoneXZ(x, 10, z), 'ashlar');
      }
    }
  }
  // Dry interior stepped moss-planter bench curving cleanly along rear wall (keeps entry clear!)
  for (let z = CZ - 21; z <= CZ - 6; z += 1) {
    for (let x = CX - 20; x <= CX + 20; x += 1) {
      const d = Math.hypot(x - CX, z - CZ);
      if (d < 13 || d > 22) continue;
      g.box(x, 11, z, x, 16, z, karstStone, 'stone');
      g.set(x, 17, z, humusSoil(x, 17, z), 'soil');
      if (((x + z) % 3) === 0) g.set(x, 18, z, mossFoliage(x, 18, z), 'foliage');
    }
  }
  drawSmallGlowMushroom(g, CX, 17, CZ - 16, 10, 4.5, true, ivoryStalk, mossFoliage);
  drawSmallGlowMushroom(g, CX - 12, 17, CZ - 13, 8, 3.6, false, ivoryStalk, mossFoliage);
  drawSmallGlowMushroom(g, CX + 12, 17, CZ - 13, 9, 3.8, true, ivoryStalk, mossFoliage);

  // Flared organic root buttresses anchoring conservatory trunk firmly onto outer base (8 radial roots)
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const rx0 = CX + Math.cos(ang) * 26;
    const rz0 = CZ + Math.sin(ang) * 26;
    const rx1 = CX + Math.cos(ang) * 44;
    const rz1 = CZ + Math.sin(ang) * 44;
    drawBezier6(
      g,
      [rx0, 32, rz0],
      [CX + Math.cos(ang) * 35, 18, CZ + Math.sin(ang) * 35],
      [rx1, 7, rz1],
      ivoryStalk,
      'plaster',
      (t) => 2.2 + t * 0.8,
      20
    );
    // Moss tucking snugly onto root knees
    g.ellipsoid(rx1, 7, rz1, 3.2, 1.8, 3.2, mossFoliage, 'foliage');
  }

  // Honest Organic Arched Entry Doorway (+Z): clearWidth = 24 vox (1.20m), clearHeight = 46 vox (2.30m)
  const doorHalfW = 12;
  const doorBaseY = 11;
  const doorSpringY = 39;
  const doorPeakY = 56;
  for (let y = doorBaseY; y <= doorPeakY; y += 1) {
    let hw = doorHalfW;
    if (y > doorSpringY) {
      const f = (y - doorSpringY) / Math.max(1, doorPeakY - doorSpringY);
      hw = Math.max(0, Math.round(doorHalfW * Math.sqrt(Math.max(0, 1 - f * f))));
    }
    g.clearBox(CX - hw, y, CZ + 15, CX + hw - 1, y, CZ + 40);
    // Braided organic root-timber archway molding framing the portal cleanly
    g.box(CX - hw - 3, y, CZ + 25, CX - hw - 1, y, CZ + 34, rootTimber, 'timber');
    g.box(CX + hw, y, CZ + 25, CX + hw + 2, y, CZ + 34, rootTimber, 'timber');
  }
  // Braided cyan glowing arch keystone crowning the portal
  g.box(CX - 3, doorPeakY + 1, CZ + 27, CX + 3, doorPeakY + 4, CZ + 33, ivoryStalk, 'plaster');
  g.box(CX - 1, doorPeakY + 1, CZ + 33, CX + 1, doorPeakY + 3, CZ + 34, 0x6ceee4, 'emissive_rune');

  // Arched Conservatory Glass Atrium Windows & Ground-Level Glowing Spore-Bell Alcoves (-X, +X, -Z)
  for (const [angDeg, isWindow] of [[180, true], [0, true], [90, false]]) {
    const ang = (angDeg * Math.PI) / 180;
    const isXFace = Math.abs(Math.cos(ang)) > 0.5;
    const sign = angDeg === 180 ? -1 : angDeg === 0 ? 1 : -1;
    // Recessed conservatory window arch
    if (isXFace) {
      const wx = CX + sign * 29;
      for (let y = 20; y <= 46; y += 1) {
        const hw = y <= 36 ? 7 : Math.max(0, Math.round(7 * Math.sqrt(Math.max(0, 1 - ((y - 36) / 10) ** 2))));
        g.clearBox(wx - sign * 4, y, CZ - hw, wx + sign * 3, y, CZ + hw);
        for (let dz = -hw; dz <= hw; dz += 1) {
          const isMullion = dz === 0 || y === 34;
          if (isMullion) {
            g.set(wx - sign, y, CZ + dz, rootTimber(wx, y, CZ + dz), 'timber');
          } else {
            g.set(wx - sign * 2, y, CZ + dz, aquaGlass(wx, y, CZ + dz), 'glass');
          }
        }
        g.box(wx - sign * 2, y, CZ - hw - 2, wx + sign * 1, y, CZ - hw - 1, ivoryStalk, 'plaster');
        g.box(wx - sign * 2, y, CZ + hw + 1, wx + sign * 1, y, CZ + hw + 2, ivoryStalk, 'plaster');
      }
      // Dry mossy flowerbox shelf projecting under window
      g.box(wx, 17, CZ - 9, wx + sign * 6, 19, CZ + 9, karstStone, 'stone');
      g.box(wx + sign, 20, CZ - 8, wx + sign * 5, 20, CZ + 8, humusSoil, 'soil');
      g.ellipsoid(wx + sign * 3, 21, CZ - 4, 2.5, 1.5, 2.5, mossFoliage, 'foliage');
      g.ellipsoid(wx + sign * 3, 21, CZ + 4, 2.5, 1.5, 2.5, mossFoliage, 'foliage');
    } else {
      // Rear (-Z) grand conservatory spore-bell alcove framed in glass & ivory arches
      const wz = CZ - 29;
      for (let y = 18; y <= 46; y += 1) {
        const hw = y <= 36 ? 9 : Math.max(0, Math.round(9 * Math.sqrt(Math.max(0, 1 - ((y - 36) / 10) ** 2))));
        g.clearBox(CX - hw, y, wz - 3, CX + hw, y, wz + 5);
        for (let dx = -hw; dx <= hw; dx += 1) {
          if (dx === 0 || y === 34) {
            g.set(CX + dx, y, wz + 1, rootTimber(CX + dx, y, wz), 'timber');
          } else {
            g.set(CX + dx, y, wz + 2, aquaGlass(CX + dx, y, wz), 'glass');
          }
        }
        g.box(CX - hw - 2, y, wz - 1, CX - hw - 1, y, wz + 2, ivoryStalk, 'plaster');
        g.box(CX + hw + 1, y, wz - 1, CX + hw + 2, y, wz + 2, ivoryStalk, 'plaster');
      }
      // Seated rear alcove glowing spore-bell pedestal (grounded solidly!)
      g.box(CX - 5, 11, wz - 7, CX + 5, 16, wz - 1, karstStone, 'stone');
      drawSmallGlowMushroom(g, CX, 17, wz - 4, 8, 3.8, true, ivoryStalk, mossFoliage);
    }
    void isWindow;
  }

  // Side parasitic luminous shelf-fungus balconies sprouting organically off the stem walls
  drawMushroomCap(g, CX - 34, 42, CZ - 16, 17, 15, 9, 1.4, 8, ivoryStalk, upperCapRind, 0x8ef4e8, glowCyanLow, glowCyanHigh, Y_MAX);
  drawMushroomCap(g, CX + 34, 38, CZ + 12, 16, 15, 8, 2.7, 8, ivoryStalk, upperCapRind, 0x8ef4e8, glowCyanLow, glowCyanHigh, Y_MAX);

  // ---------------------------------------------------------------------------
  // 3. Giant Tiered Indigo-and-Teal Mushroom Cap & Pale Ivory Gill-Arches
  // ---------------------------------------------------------------------------
  // Solid flared neck collar uniting stem wall cleanly with underside of primary canopy
  for (let y = 55; y <= 67; y += 1) {
    const r = Math.round(30 + (y - 55) * 1.4);
    for (let z = CZ - r; z <= CZ + r; z += 1) {
      for (let x = CX - r; x <= CX + r; x += 1) {
        const d = Math.hypot(x - CX, z - CZ);
        if (d <= r && d >= 17) g.set(x, y, z, ivoryStalk(x, y, z), 'plaster');
      }
    }
  }
  drawMushroomCap(g, CX, 60, CZ, 56, 54, 32, 0.5, 16, ivoryStalk, mainCapRind, 0x9ef6ee, glowCyanLow, glowCyanHigh, Y_MAX);

  // ---------------------------------------------------------------------------
  // 4. Secondary Upper Offset Mushroom Tier & Crown Spore-Tower (exact 5.80m!)
  // ---------------------------------------------------------------------------
  // Curved stout upper ivory stalk erupting cleanly out of main cap crown
  drawBezier6(g, [CX, 84, CZ], [CX - 3, 91, CZ - 2], [CX - 6, 97, CZ - 4], ivoryStalk, 'plaster', 8.5, 12);
  drawMushroomCap(g, CX - 6, 94, CZ - 4, 28, 26, 18, 3.1, 10, ivoryStalk, upperCapRind, 0xa8f4f0, glowCyanLow, glowCyanHigh, Y_MAX);

  // Crown budding bioluminescent spore-bulb peaking at exact Y_MAX=115 (5.80m!)
  drawLine6(g, CX - 6, 106, CZ - 4, CX - 6, 113, CZ - 4, ivoryStalk, 'plaster', 1.8);
  g.box(CX - 8, 112, CZ - 6, CX - 4, Y_MAX, CZ - 2, (x, y) => lerpColorHex(0x28c6c8, 0xaaf4f0, (y - 112) / 3), 'emissive_rune');
  drawLine6(g, CX + 4, 88, CZ + 6, CX + 8, 103, CZ + 10, ivoryStalk, 'plaster', 1.5);
  g.box(CX + 6, 102, CZ + 8, CX + 10, 106, CZ + 12, 0x70f0e6, 'emissive_rune');

  // ---------------------------------------------------------------------------
  // 5. Six Suspended Cyan `emissive_rune` Spore-Bell Alcoves Flanking Doorway & Sides
  // ---------------------------------------------------------------------------
  for (let i = 0; i < 6; i += 1) {
    // Offset 0.0 puts bells at 0, 60, 120, 180, 240, 300 deg so +Z doorway (90) & -Z alcove (270) stay completely clear!
    const ang = (i / 6) * Math.PI * 2;
    const bx = Math.round(CX + Math.cos(ang) * 44);
    const bz = Math.round(CZ + Math.sin(ang) * 42);
    // Compute exact solid cap dome Y directly above (bx, bz) so tendril never detaches
    const dx = bx - CX;
    const dz = bz - CZ;
    const scallop = 1 + 0.055 * Math.sin(ang * 7 + 0.5) + 0.03 * Math.cos(ang * 11 - 0.35);
    const u = Math.hypot(dx / (56 * scallop), dz / (54 * scallop));
    const dome = Math.pow(Math.max(0, 1 - u * u * 0.94), 0.62);
    const lipDroop = u > 0.72 ? -Math.pow((u - 0.72) / 0.28, 1.5) * 4.2 : 0;
    const anchorY = Math.round(60 + dome * 32 + lipDroop) - 1;
    const dropLen = Math.max(14, anchorY - 48);
    drawSporeBell(g, bx, anchorY, bz, dropLen, aquaGlass);
  }

  return g;
}

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_steps_apron`,
    minX: -0.9,
    maxX: 0.9,
    minZ: 1.9,
    maxZ: 2.9,
    topY: 0.55,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'ashlar',
  }),
  Object.freeze({
    id: `span_${entryId}_portal_threshold`,
    minX: -0.6,
    maxX: 0.6,
    minZ: 0.95,
    maxZ: 1.9,
    topY: 0.55,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'ashlar',
  }),
  Object.freeze({
    id: `span_${entryId}_hall_floor`,
    minX: -0.95,
    maxX: 0.95,
    minZ: -0.4,
    maxZ: 0.95,
    topY: 0.55,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'ashlar',
  }),
]);

export const BUILDING_META = Object.freeze({
  stories: 1,
  doorClearWidthM: DOOR_CLEAR_WIDTH_M,
  doorClearHeightM: 2.3,
  floors: SURFACE_SPANS,
  walkableSpans: SURFACE_SPANS,
  zeroFloatingVoxelsVerified: true,
  forbidStaticWater: true,
});

export function buildVisual(ctx = {}) {
  const g = drawGrid();
  return finishBuildingHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    forbidStaticWater: true,
    fluidContainers: Object.freeze([]),
    buildingMeta: BUILDING_META,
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
  name: '蕈族荧辉菌盖温室厅',
  nameEn: 'Myconid Bioluminescent Conservatory',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  buildingMeta: BUILDING_META,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
