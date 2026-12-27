/**
 * @file src/content/packs/buildings_civic/regional_guildhalls_and_manors/ghl_silver_spire_academy_gatehouse.js
 * Silver Spire Academy Gatehouse (`wildflower_meadow`, `silver_spire_academy`).
 *
 * Sculpted at VS = 0.05m (6.80m W x 7.00m H x 5.60m D -> 136 x 140 x 112 vox):
 * - Ivory-limestone & indigo-slate Arcane Academy entry gatehouse on flagstone courtyard apron
 * - Full-depth vaulted scholarly through-archway (1.60m unobstructed clear width, 2.35m height!)
 *   piercing completely front-to-back with ribbed stone ceiling vaults and glowing wall niches
 * - Twin slender octagonal star-spire turrets with glowing cerulean slit lancets, indigo-slate
 *   ribbed conical spires, and four-point astral star finials reaching exact 7.00m peak
 * - Luminous cerulean emissive_rune astral clock-medallion centered above both front & rear arches
 * - Carved ivory stone finials, Gothic parapet battlements, silk academy banners & ivy flanks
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

export const entryId = 'ghl_silver_spire_academy_gatehouse';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const CANONICAL_SUB_BIOME_ID = 'dawncrest_alluvial_farmland';
export const ATLAS_BELT_ID = 'windward_meadows';
export const POLITY_ID = 'silver_spire_academy';
export const DOOR_CLEAR_WIDTH_M = 1.6; // 32 vox full-depth vaulted passage (x = 56..87)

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
 * Glowing cerulean astral clock-medallion set above front and rear vaulted archways.
 */
function drawAstralClockMedallion(g, cx, cy, zWall, dir, goldFn, silverFn, indigoFn, ceruleanGlow) {
  const zBack = zWall + dir * 1;
  const zFace = zWall + dir * 2;
  const zHands = zWall + dir * 3;
  const outerR = 11.4;
  const innerR = 9.0;

  for (let dy = -12; dy <= 12; dy += 1) {
    for (let dx = -12; dx <= 12; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist > outerR) continue;
      const x = cx + dx;
      const y = cy + dy;
      if (dist >= innerR) {
        const ang = Math.atan2(dy, dx);
        const tick = Math.abs(Math.sin(ang * 6)) > 0.94;
        fillBox(g, x, y, zBack, x, y, zFace, tick ? silverFn : goldFn, tick ? 'iron' : 'brass');
      } else if (dist >= 6.8) {
        g.set(x, y, zBack, indigoFn(x, y, zBack), 'tile');
        // 12 radial hour markers
        const ang = Math.atan2(dy, dx);
        if (Math.abs(Math.sin(ang * 6)) > 0.92 && dist >= 7.2) {
          g.set(x, y, zFace, goldFn(x, y, zFace), 'brass');
        }
      } else {
        // Luminous cerulean astral dial face
        g.set(x, y, zBack, ceruleanGlow(x, y, zBack), 'emissive_rune');
        g.set(x, y, zFace, ceruleanGlow(x, y, zFace), 'emissive_rune');
      }
    }
  }
  // Ornate brass clock hands + cardinal astral compass ticks (2-vox crisp for LOD1!)
  fillBox(g, cx - 1, cy - 1, zHands, cx + 1, cy + 1, zHands, goldFn, 'brass');
  drawBeam6(g, cx - 1, cy, zHands, cx - 1, cy + 6, zHands, goldFn, 'brass', 1, 0, 0);
  drawBeam6(g, cx, cy - 1, zHands, cx + 4, cy + 2, zHands, goldFn, 'brass', 0, 1, 0);
  // Subtle crescent / 4-point star flare across cerulean core
  for (const [ox, oy] of [[0, 11], [0, -11], [11, 0], [-11, 0]]) {
    fillBox(g, cx + ox - 1, cy + oy - 1, zFace, cx + ox + 1, cy + oy + 1, zHands, goldFn, 'brass');
  }
}

/**
 * Slender carved ivory stone pinnacle finial with tiny brass astral orb.
 */
function drawStoneFinial(g, fx, fz, baseY, height, ivoryFn, goldFn) {
  fillBox(g, fx - 2, baseY, fz - 2, fx + 2, baseY + 2, fz + 2, ivoryFn, 'ashlar');
  const shaftH = Math.max(4, height - 5);
  fillBox(g, fx - 1, baseY + 3, fz - 1, fx + 1, baseY + 2 + shaftH, fz + 1, ivoryFn, 'ashlar');
  fillBox(g, fx, baseY + 3 + shaftH, fz, fx, baseY + 5 + shaftH, fz, goldFn, 'brass');
}

/**
 * Twin slender octagonal star-spire turret rising from y = 2 to exact y = 139 (7.00m!).
 */
function drawStarSpireTurret(g, tx, tz, ivoryFn, baseStoneFn, indigoSlate, goldFn, silverFn, ceruleanGlow, glassFn) {
  // Battered octagonal turret plinth (y = 2..16)
  fillOctagon(g, tx, tz, 2, 8, 12.2, baseStoneFn, 'stone');
  fillOctagon(g, tx, tz, 9, 10, 12.8, ivoryFn, 'ashlar');
  fillOctagon(g, tx, tz, 11, 16, 11.4, ivoryFn, 'ashlar');
  // Main slender octagonal ivory shaft (y = 17..78)
  fillOctagon(g, tx, tz, 17, 78, 10.2, ivoryFn, 'ashlar');
  // Carved horizontal stringcourses & gold rings
  for (const ry of [36, 56, 76]) {
    fillOctagon(g, tx, tz, ry, ry + 1, 11.0, ivoryFn, 'ashlar');
    fillOctagon(g, tx, tz, ry + 1, ry + 1, 11.2, goldFn, 'brass');
  }
  // Spiral glowing cerulean lancet slit windows on outer cardinal faces
  const slits = [
    [0, 10, 22, 31],
    [0, 10, 42, 51],
    [0, -10, 28, 37],
    [0, -10, 48, 57],
    [10, 0, 34, 43],
    [-10, 0, 34, 43],
  ];
  for (const [ox, oz, y0, y1] of slits) {
    if (ox === 0) {
      fillBox(g, tx - 1, y0, tz + oz - 1, tx + 1, y1, tz + oz + 1, ceruleanGlow, 'emissive_rune');
      fillBox(g, tx - 1, y0, tz + oz, tx + 1, y1, tz + oz, glassFn, 'glass');
    } else {
      fillBox(g, tx + ox - 1, y0, tz - 1, tx + ox + 1, y1, tz + 1, ceruleanGlow, 'emissive_rune');
      fillBox(g, tx + ox, y0, tz - 1, tx + ox, y1, tz + 1, glassFn, 'glass');
    }
  }
  // Upper overhanging machicolated belfry / star-watch lantern drum (y = 78..96)
  fillOctagon(g, tx, tz, 78, 81, 11.6, ivoryFn, 'ashlar');
  fillOctagon(g, tx, tz, 82, 95, 11.0, ivoryFn, 'ashlar');
  // Tall glowing cerulean observatory windows facing all 4 cardinal directions
  for (const [ox, oz, isX] of [[0, 10, false], [0, -10, false], [10, 0, true], [-10, 0, true]]) {
    if (!isX) {
      fillBox(g, tx - 2, 84, tz + oz - 2, tx + 2, 92, tz + oz + 2, ceruleanGlow, 'emissive_rune');
      fillBox(g, tx - 2, 84, tz + oz, tx + 2, 92, tz + oz, glassFn, 'glass');
      fillBox(g, tx, 84, tz + oz, tx, 92, tz + oz, silverFn, 'iron');
    } else {
      fillBox(g, tx + ox - 2, 84, tz - 2, tx + ox + 2, 92, tz + 2, ceruleanGlow, 'emissive_rune');
      fillBox(g, tx + ox, 84, tz - 2, tx + ox, 92, tz + 2, glassFn, 'glass');
      fillBox(g, tx + ox, 84, tz, tx + ox, 92, tz, silverFn, 'iron');
    }
  }
  // Ornate parapet collar & 4 corner miniature stone pinnacles
  fillOctagon(g, tx, tz, 95, 97, 12.2, ivoryFn, 'ashlar');
  fillOctagon(g, tx, tz, 96, 96, 12.4, goldFn, 'brass');
  for (const [ox, oz] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) {
    drawStoneFinial(g, tx + ox, tz + oz, 97, 9, ivoryFn, goldFn);
  }
  // Tall indigo-slate conical star-spire roof with gilded vertical ribs (y = 97..131)
  const spireBase = 97;
  const spireH = 34; // tip at 131
  for (let i = 0; i <= spireH; i += 1) {
    const t = i / spireH;
    const r = Math.max(1.8, 10.6 * (1 - t * 0.85));
    fillOctagon(g, tx, tz, spireBase + i, spireBase + i, r, (x, y, z) => {
      const ang = Math.atan2(z - tz, x - tx);
      const isRib = Math.abs(Math.sin(ang * 4)) < 0.16;
      const isBand = i === 10 || i === 22;
      if (isBand || isRib) return goldFn(x, y, z);
      return indigoSlate(x, y, z);
    }, (i === 10 || i === 22) ? 'brass' : 'tile');
  }
  // Four-point astral star finial crowning exact y = 139 (7.00m!)
  fillBox(g, tx - 1, 132, tz - 1, tx + 1, 139, tz + 1, goldFn, 'brass');
  fillBox(g, tx - 3, 135, tz - 1, tx + 3, 136, tz + 1, goldFn, 'brass');
  fillBox(g, tx - 1, 135, tz - 3, tx + 1, 136, tz + 3, goldFn, 'brass');
  fillBox(g, tx, 135, tz, tx, 136, tz, ceruleanGlow, 'emissive_rune');
}

function buildGrid() {
  // Occupied exact bounds: X = 4..139 (136 = 6.80m), Y = 0..139 (140 = 7.00m), Z = 4..115 (112 = 5.60m)
  const g = new VoxelCraftGrid(144, 146, 120, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 139;
  const zMin = 4;
  const zMax = 115;
  const cx = 72;
  const cz = 60;

  // Orthogonal Silver Spire Academy painters (ivory limestone & deep indigo slate)
  const courtXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xc2c3c7,
    plane: 'xz',
    blockW: 10,
    blockD: 10,
    mortarHex: 0x86888e,
    variation: 0.05,
    seed: 1401,
  });
  const driveXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xd8d7d0,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x999890,
    variation: 0.05,
    seed: 1403,
  });
  const baseStoneXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x9b9fa8,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x676b75,
    variation: 0.05,
    seed: 1409,
  });
  const ivoryXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xe6e0d4,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0xb8b1a3,
    variation: 0.04,
    seed: 1417,
  });
  const ivoryZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xdfdad0,
    plane: 'zy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0xb0aa9e,
    variation: 0.04,
    seed: 1423,
  });
  const plasterCream = (x, y) => shadeColorHex(0xf0eadc, Math.floor(y / 8) % 2 === 0 ? 0.96 : 1.0);
  const indigoSlate = (x, y, z) => {
    const row = Math.floor((y + z) / 4);
    const col = Math.floor((x + (row & 1) * 3) / 6);
    const h = hash2(col, row, 1429);
    const base = h < 0.34 ? 0x262e59 : h < 0.72 ? 0x333f73 : 0x1e2547;
    return shadeColorHex(base, (row % 2 === 0) ? 0.93 : 1.06);
  };
  const goldFn = (x, y, z) => {
    const b = Math.floor(y / 6) % 2 === 0 ? 0 : 0.2;
    return lerpColorHex(0xb88f32, 0xf2d36b, clamp(0.45 + b + 0.16 * Math.sin(x * 0.25 + z * 0.25), 0, 1));
  };
  const silverFn = paint('metal', 0xb6beca, { variance: 0.04 });
  const timberDark = paint('timber', 0x45352d, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.05 });
  const silkAcademy = (x, y) => shadeColorHex(0x283878, ((x + y) % 5 === 0) ? 0.94 : 1.05);
  const foliageFn = makeToneNoise(0x3a6f39, 0x5c964c, 1433, 2);
  const ceruleanGlass = (x, y) => lerpColorHex(0x5ea6d4, 0xbce6ff, 0.45 + 0.3 * Math.sin(y * 0.28 + x * 0.2));
  const ceruleanGlow = (x, y, z) => {
    const p = Math.sin(x * 0.3 + y * 0.34 + z * 0.28) * 0.5 + 0.5;
    return p > 0.68 ? 0x9ef2ff : p > 0.32 ? 0x3db8f2 : 0x1c78c8;
  };

  // ---------------------------------------------------------------------------
  // 1. Courtyard Flagstone Apron & Continuous Through-Roadbed (y = 0..3)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const ex = Math.min(x - xMin, xMax - x);
      const ez = Math.min(z - zMin, zMax - z);
      if (ex < 8 && ez < 8 && ex + ez < 8) continue;
      const isMeadowTrim = ex < 4 || (ez < 4 && Math.abs(x - cx) > 20);
      const isDriveway = Math.abs(x - cx) <= 18;
      const fn = isMeadowTrim ? foliageFn : isDriveway ? driveXZ : courtXZ;
      const mat = isMeadowTrim ? 'foliage' : isDriveway ? 'ashlar' : 'stone';
      g.set(x, 0, z, fn(x, 0, z), mat);
      g.set(x, 1, z, fn(x, 1, z), mat);
      if (isDriveway) {
        g.set(x, 2, z, driveXZ(x, 2, z), 'ashlar');
        g.set(x, 3, z, driveXZ(x, 3, z), 'ashlar');
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, courtXZ, 'stone');

  // Central Gatehouse Bridge Block: X = 32..112 (81), Z = 34..86 (53)
  const bx0 = 32;
  const bx1 = 112;
  const bz0 = 34;
  const bz1 = 86;
  const archX0 = 56;
  const archX1 = 87; // 32 vox = 1.60m clear unobstructed width!
  const archTopY = 50; // 47 vox = 2.35m clear unobstructed height from y = 4!

  // ---------------------------------------------------------------------------
  // 2. Central Ivory Gatehouse Block & Vaulted Scholarly Through-Arch (y = 2..88)
  // ---------------------------------------------------------------------------
  fillBox(g, bx0, 2, bz0, bx1, 88, bz1, (x, y, z) => {
    if (y < 14) return baseStoneXY(x, y, z);
    return (x === bx0 || x === bx1) ? ivoryZY(x, y, z) : ivoryXY(x, y, z);
  }, 'ashlar');
  // Hollow upper scholarly bridge hall interior (y = 58..85)
  g.clearBox(bx0 + 6, 58, bz0 + 4, bx1 - 6, 85, bz1 - 4);
  fillBox(g, bx0 + 6, 57, bz0 + 4, bx1 - 6, 57, bz1 - 4, timberDark, 'timber');

  // FULL-DEPTH THROUGH-ARCHWAY: unobstructed clear passage front (+Z) to rear (-Z)!
  g.clearBox(archX0, 4, bz0 - 4, archX1, archTopY, bz1 + 4);
  // Subtle stone roadway paving inside archway (y = 0..3 -> exact topY = 0.20m)
  fillBox(g, archX0 - 1, 2, bz0 - 6, archX1 + 1, 3, bz1 + 6, driveXZ, 'ashlar');
  // Gold-inlaid guide strip right along archway centerline
  fillBox(g, cx - 1, 3, bz0 - 4, cx + 1, 3, bz1 + 4, goldFn, 'brass');

  // Multi-order sculpted pointed Gothic archivolts OUTSIDE the clear rectangle on both front & rear!
  for (const [fz, dir] of [[bz1, 1], [bz0, -1]]) {
    // Pier plinths & slender silver-iron colonnette shafts flanking passage
    for (const [px, ps] of [[archX0 - 3, -1], [archX1 + 3, 1]]) {
      fillBox(g, px - 2, 4, fz - dir * 1, px + 2, archTopY + 1, fz + dir * 3, ivoryXY, 'ashlar');
      fillBox(g, px + ps * 0, 4, fz + dir * 3, px + ps * 0, archTopY - 2, fz + dir * 3, silverFn, 'iron');
      fillBox(g, px - 2, archTopY - 1, fz + dir * 2, px + 2, archTopY + 1, fz + dir * 4, goldFn, 'brass');
    }
    // Over-arch lintel voussoir hood & gilded keystone boss above archTopY + 1
    fillBox(g, archX0 - 6, archTopY + 1, fz - dir * 1, archX1 + 6, archTopY + 4, fz + dir * 3, ivoryXY, 'ashlar');
    fillBox(g, archX0 - 4, archTopY + 1, fz + dir * 3, archX1 + 4, archTopY + 2, fz + dir * 4, goldFn, 'brass');
    fillBox(g, cx - 3, archTopY + 2, fz + dir * 3, cx + 3, archTopY + 6, fz + dir * 5, goldFn, 'brass');
    // Outer stone wall-side glowing cerulean sconce lanterns flanking portal
    for (const lx of [archX0 - 10, archX1 + 10]) {
      fillBox(g, lx - 1, 24, fz + dir * 1, lx + 1, 26, fz + dir * 3, goldFn, 'brass');
      fillBox(g, lx - 1, 27, fz + dir * 2, lx + 1, 31, fz + dir * 3, ceruleanGlow, 'emissive_rune');
      fillBox(g, lx - 2, 32, fz + dir * 1, lx + 2, 33, fz + dir * 3, silverFn, 'iron');
    }
  }
  // Ribbed interior archway ceiling strips (strictly >= archTopY + 1!) & passage wall sconces
  for (let z = bz0 + 6; z <= bz1 - 6; z += 10) {
    fillBox(g, archX0, archTopY + 1, z, archX1, archTopY + 1, z + 1, ivoryXY, 'ashlar');
    fillBox(g, cx - 1, archTopY + 1, z, cx + 1, archTopY + 1, z + 1, goldFn, 'brass');
    // Recessed wall pilaster strips strictly outside archX0..archX1 clear passage
    fillBox(g, archX0 - 1, 4, z, archX0 - 1, archTopY, z + 1, baseStoneXY, 'stone');
    fillBox(g, archX1 + 1, 4, z, archX1 + 1, archTopY, z + 1, baseStoneXY, 'stone');
  }
  // Glowing cerulean lantern sconces inlaid cleanly on interior passage walls (strictly flush outside archX0..archX1!)
  for (const lz of [bz0 + 16, cz, bz1 - 16]) {
    for (const [wx, dir] of [[archX0 - 1, 1], [archX1 + 1, -1]]) {
      fillBox(g, wx, 24, lz - 1, wx, 25, lz + 1, goldFn, 'brass');
      fillBox(g, wx, 26, lz - 1, wx, 31, lz + 1, ceruleanGlow, 'emissive_rune');
      fillBox(g, wx, 32, lz - 1, wx, 33, lz + 1, silverFn, 'iron');
    }
  }
  // Re-clear exact full-depth through-passage guarantee!
  g.clearBox(archX0, 4, bz0 - 4, archX1, archTopY, bz1 + 4);

  // Horizontal stringcourses & cream plaster accent panels on upper bridge hall
  fillBox(g, bx0, 56, bz0 - 1, bx1, 58, bz1 + 1, ivoryXY, 'ashlar');
  fillBox(g, bx0, 57, bz0 - 2, bx1, 57, bz1 + 2, goldFn, 'brass');
  fillBox(g, bx0, 86, bz0 - 2, bx1, 89, bz1 + 2, ivoryXY, 'ashlar');
  // Recessed cream plaster tympanum panel framing clock-medallion on both faces
  fillBox(g, cx - 15, 59, bz1, cx + 15, 85, bz1, plasterCream, 'plaster');
  fillBox(g, cx - 15, 59, bz0, cx + 15, 85, bz0, plasterCream, 'plaster');

  // GLOWING CERULEAN ASTRAL CLOCK-MEDALLIONS on both front (+Z) AND rear (-Z) approaches!
  drawAstralClockMedallion(g, cx, 72, bz1, 1, goldFn, silverFn, indigoSlate, ceruleanGlow);
  drawAstralClockMedallion(g, cx, 72, bz0, -1, goldFn, silverFn, indigoSlate, ceruleanGlow);

  // Upper Gothic scholarly lancet windows flanking the astral clock-medallion (front & rear)
  const winOpts = {
    frameFn: silverFn,
    sillFn: ivoryXY,
    glassFn: ceruleanGlass,
    glowFn: ceruleanGlow,
    sillMat: 'ashlar',
    frameMat: 'iron',
    arched: true,
    depth: 3,
    trimCol: goldFn,
    trimMat: 'brass',
  };
  drawWindowZ(g, 41, 51, 62, 81, bz1, 1, winOpts);
  drawWindowZ(g, 93, 103, 62, 81, bz1, 1, winOpts);
  drawWindowZ(g, 41, 51, 62, 81, bz0, -1, winOpts);
  drawWindowZ(g, 93, 103, 62, 81, bz0, -1, winOpts);

  // Silk Academy Banners hanging vertically beside lower arch piers
  drawWallBanner(g, 45, 50, bz1 + 1, 1, 3, 22, silkAcademy, goldFn, silverFn, 'silk');
  drawWallBanner(g, 99, 50, bz1 + 1, 1, 3, 22, silkAcademy, goldFn, silverFn, 'silk');
  drawWallBanner(g, 45, 50, bz0 - 1, -1, 3, 22, silkAcademy, goldFn, silverFn, 'silk');
  drawWallBanner(g, 99, 50, bz0 - 1, -1, 3, 22, silkAcademy, goldFn, silverFn, 'silk');
  // Framed parchment scholarly proclamation plaques centered cleanly below banners
  for (const [px, fz, dir] of [[45, bz1, 1], [99, bz1, 1], [45, bz0, -1], [99, bz0, -1]]) {
    fillBox(g, px - 3, 12, fz + dir, px + 3, 22, fz + dir, timberDark, 'timber');
    fillBox(g, px - 2, 13, fz + dir * 2, px + 2, 21, fz + dir * 2, 0xe8d9b8, 'fabric');
    fillBox(g, px - 1, 17, fz + dir * 2, px + 1, 17, fz + dir * 2, 0x3b4d82, 'fabric');
    g.set(px, 19, fz + dir * 2, 0xa82a2a, 'tile');
  }

  // Crenellated Gothic parapet & carved ivory stone finials crowning bridge hall
  for (let x = bx0 + 2; x <= bx1 - 2; x += 6) {
    fillBox(g, x, 89, bz1 + 1, x + 2, 94, bz1 + 2, ivoryXY, 'ashlar');
    fillBox(g, x, 89, bz0 - 2, x + 2, 94, bz0 - 1, ivoryXY, 'ashlar');
  }
  drawStoneFinial(g, cx - 18, bz1 + 1, 90, 12, ivoryXY, goldFn);
  drawStoneFinial(g, cx + 18, bz1 + 1, 90, 12, ivoryXY, goldFn);
  drawStoneFinial(g, cx - 18, bz0 - 1, 90, 12, ivoryXY, goldFn);
  drawStoneFinial(g, cx + 18, bz0 - 1, 90, 12, ivoryXY, goldFn);

  // Indigo-slate pitched saddle roof spanning cleanly between twin star-spire turrets
  const bridgePeak = 108;
  for (let x = bx0; x <= bx1; x += 1) {
    for (let dz = 0; dz <= 24; dz += 1) {
      const t = dz / 24;
      const ySurf = Math.round(bridgePeak - t * (bridgePeak - 88));
      for (const sgn of [-1, 1]) {
        const z = cz + sgn * dz;
        fillBox(g, x, ySurf - 2, z, x, ySurf - 1, z, timberDark, 'timber');
        fillBox(g, x, ySurf, z, x, ySurf + 1, z, indigoSlate, 'tile');
      }
    }
    fillBox(g, x, bridgePeak + 1, cz - 1, x, bridgePeak + 2, cz + 1, (x % 6 < 2) ? goldFn : indigoSlate, (x % 6 < 2) ? 'brass' : 'tile');
  }
  // Central gilded astral crest spire crowning bridge roof
  fillBox(g, cx - 1, bridgePeak + 2, cz - 1, cx + 1, bridgePeak + 11, cz + 1, goldFn, 'brass');
  fillBox(g, cx - 2, bridgePeak + 6, cz - 2, cx + 2, bridgePeak + 7, cz + 2, ceruleanGlow, 'emissive_rune');

  // ---------------------------------------------------------------------------
  // 3. Twin Slender Star-Spire Turrets (reaching exact y = 139 -> 7.00m!)
  // ---------------------------------------------------------------------------
  const turretL = 26;
  const turretR = 118;
  drawStarSpireTurret(g, turretL, cz, ivoryXY, baseStoneXY, indigoSlate, goldFn, silverFn, ceruleanGlow, ceruleanGlass);
  drawStarSpireTurret(g, turretR, cz, ivoryXY, baseStoneXY, indigoSlate, goldFn, silverFn, ceruleanGlow, ceruleanGlass);

  // Outer carved flank wing buttresses & lush climbing ivy / trimmed hedges
  for (const [fx, sgn] of [[turretL - 12, -1], [turretR + 12, 1]]) {
    fillBox(g, fx - 2, 2, cz - 16, fx + 2, 24, cz + 16, baseStoneXY, 'stone');
    fillBox(g, fx - 1, 25, cz - 12, fx + 1, 32, cz + 12, ivoryZY, 'ashlar');
    drawStoneFinial(g, fx, cz - 12, 33, 10, ivoryXY, goldFn);
    drawStoneFinial(g, fx, cz + 12, 33, 10, ivoryXY, goldFn);
    // Glowing cerulean crest slit inlaid in outer buttress flank
    fillBox(g, fx + sgn * 2, 12, cz - 2, fx + sgn * 2, 20, cz + 2, goldFn, 'brass');
    fillBox(g, fx + sgn * 2, 13, cz - 1, fx + sgn * 2, 19, cz + 1, ceruleanGlow, 'emissive_rune');
    // Low manicured academy hedge bordering flank apron
    fillBox(g, fx + sgn * 3, 2, cz - 14, fx + sgn * 5, 6, cz + 14, foliageFn, 'foliage');
  }
  // Subtle ivy vines climbing outer lower buttress faces
  for (const [vx, vz] of [[turretL - 10, cz + 6], [turretR + 10, cz + 6], [turretL - 10, cz - 6], [turretR + 10, cz - 6]]) {
    for (let y = 2; y <= 24; y += 1) {
      g.set(vx, y, vz, foliageFn(vx, y, vz), 'foliage');
      if (y % 4 === 0) {
        g.set(vx, y, vz + 1, foliageFn(vx, y, vz + 1), 'foliage');
      }
    }
  }

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_front_courtyard`,
      minX: -3.3,
      maxX: 3.3,
      minZ: 1.3,
      maxZ: 2.7,
      topY: 0.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_rear_courtyard`,
      minX: -3.3,
      maxX: 3.3,
      minZ: -2.7,
      maxZ: -1.3,
      topY: 0.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_through_arch_roadway`,
      minX: -0.8,
      maxX: 0.8,
      minZ: -2.5,
      maxZ: 2.5,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_upper_bridge_hall`,
      minX: -1.7,
      maxX: 1.7,
      minZ: -1.1,
      maxZ: 1.1,
      topY: 2.9,
      bottomY: 2.8,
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
  name: '银尖塔学院正门楼',
  nameEn: 'Silver Spire Academy Gatehouse',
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
