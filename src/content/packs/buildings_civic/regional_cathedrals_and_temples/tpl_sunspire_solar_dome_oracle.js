/**
 * @file src/content/packs/buildings_civic/regional_cathedrals_and_temples/tpl_sunspire_solar_dome_oracle.js
 * Sunspire Solar Dome Oracle (`amber_canyon_badlands`, `sunspire_sultanate`).
 *
 * Sculpted at VS = 0.05m (7.60m W x 7.80m H x 6.80m D -> 152 x 156 x 136 vox):
 * - Warm golden sandstone octagonal sun-temple seated on stepped canyon podium with wind-swept sand drifts
 * - Crowned by a gleaming glazed turquoise-and-cobalt ribbed onion dome (`glaze` + 12 raised `brass` ribs)
 *   topped by a crescent-and-sunburst finial reaching exact 7.80m (y = 155)
 * - Horseshoe-arched four-column portico opening onto an unobstructed portal (1.60m W x 2.25m H)
 * - Flanking slender brazier minarets with open arcades & glowing ember cores (`emissive_rune`)
 * - Sunlit interior octagonal sanctuary with glowing meridian compass floor mosaic (`emissive_rune`, 2-vox deep)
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
  drawBrazierPedestal,
  drawLancetWindowX,
  drawLancetWindowZ,
  drawWallBanner,
  fillBox,
  fillCylinder,
  fillOctagon,
  finishTempleHandle,
  hash2,
  isInsideArch,
  octNorm,
  pinFootprintBounds,
} from './temple_helpers.js';

export const entryId = 'tpl_sunspire_solar_dome_oracle';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'amber_canyon_badlands';
export const CANONICAL_SUB_BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'sunspire_sultanate';
export const DOOR_CLEAR_WIDTH_M = 1.6; // 32 vox unobstructed (x = 64..95)
export const DOOR_CLEAR_HEIGHT_M = 2.25; // 45 vox clear height (y = 10..54)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'sand',
  'timber',
  'tile',
  'glaze',
  'brass',
  'iron',
  'fabric',
  'glass',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function isInsideHorseshoe(x, y, cx, halfW, springY, apexY) {
  const dx = Math.abs(x - cx);
  if (y < springY - 6) return dx <= halfW - 3;
  const dy = y - springY;
  const ry = Math.max(1, apexY - springY);
  const nx = dx / Math.max(1, halfW);
  const ny = dy / ry;
  return nx * nx + ny * ny <= 1.0;
}

function buildGrid() {
  // Occupied exact bounds: X = 4..155 (152 = 7.60m), Y = 0..155 (156 = 7.80m), Z = 4..139 (136 = 6.80m)
  const g = new VoxelCraftGrid(160, 162, 144, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 155;
  const zMin = 4;
  const zMax = 139;
  const cx = 80;
  const cz = 70;

  // Sunspire golden-sandstone, turquoise-glaze & canyon terracotta painters
  const podiumXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xc2935a,
    plane: 'xz',
    blockW: 10,
    blockD: 10,
    mortarHex: 0x875f35,
    variation: 0.06,
    seed: 3101,
  });
  const baseStoneXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xa67442,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x6f4925,
    variation: 0.06,
    seed: 3107,
  });
  const sandstoneXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xdfb87c,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0xae844e,
    variation: 0.05,
    seed: 3113,
  });
  const sandTrim = (x, y, z) => {
    const h = hash2(x >> 2, (y + z) >> 2, 3119);
    return lerpColorHex(0xd2a362, 0xf0d29c, h);
  };
  const plasterStucco = (x, y, z) => shadeColorHex(
    lerpColorHex(0xf0dfc0, 0xe4cda1, hash2(x >> 3, y >> 3, 3121)),
    y < 24 ? 0.94 : 1.03
  );
  const sandDrift = (x, y, z) => {
    const ripple = Math.sin(x * 0.25 + z * 0.16) * 0.5 + 0.5;
    return lerpColorHex(0xd29c56, 0xebc682, ripple * 0.6 + hash2(x >> 2, z >> 2, 3137) * 0.4);
  };
  const cedarFn = paint('timber', 0x5c361c, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.05 });
  const terracottaTile = (x, y, z) => {
    const course = Math.floor(y / 3);
    const col = Math.floor((x + z + (course & 1) * 3) / 6);
    const h = hash2(col, course, 3143);
    return shadeColorHex(h < 0.5 ? 0xb54b2c : 0x9b3a22, course % 2 === 0 ? 0.94 : 1.05);
  };
  const turquoiseGlaze = (x, y, z) => {
    const band = Math.floor(y / 5) % 4;
    if (band === 0 && (Math.abs(x - cx) + Math.abs(z - cz)) % 6 < 2) return 0x1b467a;
    const h = hash2(x >> 2, z >> 2, 3151);
    return lerpColorHex(0x16868c, 0x3ecfc4, clamp(0.3 + h * 0.55 + Math.sin(y * 0.25) * 0.12, 0, 1));
  };
  const domeGlaze = (x, y, z) => {
    const ang = Math.atan2(z - cz, x - cx);
    const chevron = Math.sin(ang * 12 + y * 0.35);
    if (y >= 92 && y <= 95) return Math.sin(ang * 16) > 0 ? 0x184274 : 0x2ec2b8;
    return lerpColorHex(0x127b82, 0x46dbd0, clamp(0.45 + chevron * 0.35, 0, 1));
  };
  const brassFn = (x, y, z) => {
    const b = Math.floor(y / 5) % 2 === 0 ? 0 : 0.18;
    return lerpColorHex(0xb88022, 0xf6cf62, clamp(0.45 + b + 0.18 * Math.sin(x * 0.2 + z * 0.2), 0, 1));
  };
  const ironFn = paint('metal', 0x2b2d34, { variance: 0.04 });
  const bannerSaffron = (x, y) => ((Math.floor(y / 6) & 1) === 0 ? 0xb52b2b : 0xd68c24);
  const glassFn = (x, y) => lerpColorHex(0x7fd8d4, 0xfef0b8, 0.45 + 0.3 * Math.sin(x * 0.25 + y * 0.2));
  const amberGlow = (x, y) => lerpColorHex(0xff9224, 0xfff09a, clamp(0.35 + 0.45 * Math.sin(y * 0.32 + x * 0.15), 0, 1));
  const mosaicGlow = (x, z) => {
    const dx = x - cx;
    const dz = z - cz;
    const r = Math.hypot(dx, dz);
    const ang = Math.atan2(dz, dx);
    const rays = Math.abs(Math.cos(ang * 4));
    if (r < 6.5) return 0xfff0a0;
    if (r < 14 && rays > 0.72) return 0xffb32c;
    if (Math.abs(r - 16) < 1.8) return 0x46e5d5;
    if (Math.abs(r - 24) < 1.8 && rays > 0.35) return 0xffc842;
    return 0xd98424;
  };

  // ---------------------------------------------------------------------------
  // 1. Stepped Sandstone Podium, Corner Sand Drifts & Entry Steps (y = 0..9)
  // ---------------------------------------------------------------------------
  fillBox(g, xMin + 4, 0, zMin + 4, xMax - 4, 3, zMax - 4, podiumXZ, 'stone');
  fillBox(g, xMin + 10, 4, zMin + 10, xMax - 10, 6, zMax - 10, baseStoneXY, 'stone');
  fillOctagon(g, cx, cz, 7, 9, 49.5, sandTrim, 'ashlar');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, baseStoneXY, 'stone');

  // Natural wind-swept amber sand drifts banked against the podium corners
  for (const [sx0, sx1, sz0, sz1] of [
    [xMin, 30, zMin, 28],
    [129, xMax, zMin, 28],
    [xMin, 32, 114, zMax],
    [127, xMax, 114, zMax],
  ]) {
    for (let z = sz0; z <= sz1; z += 1) {
      for (let x = sx0; x <= sx1; x += 1) {
        const dx = (x < cx ? x - sx0 : sx1 - x) / Math.max(1, sx1 - sx0);
        const dz = (z < cz ? z - sz0 : sz1 - z) / Math.max(1, sz1 - sz0);
        const h = Math.round(1 + Math.max(0, (dx + dz) * 3.8 + Math.sin(x * 0.22 + z * 0.18) * 1.4));
        fillBox(g, x, 0, z, x, Math.min(7, h), z, sandDrift, 'sand');
      }
    }
  }
  // Low stepped canyon entry staircase hitting exact zMax
  fillBox(g, 52, 0, 110, 107, 3, zMax, podiumXZ, 'stone');
  fillBox(g, 55, 4, 110, 104, 6, 132, baseStoneXY, 'stone');
  fillBox(g, 58, 7, 110, 101, 9, 126, sandTrim, 'ashlar');

  // ---------------------------------------------------------------------------
  // 2. Grand Octagonal Sandstone Temple Hall & Turquoise Frieze (y = 10..67)
  // ---------------------------------------------------------------------------
  fillOctagon(g, cx, cz, 10, 67, 45.0, sandstoneXY, 'ashlar', 36.5);
  // Lower stepped base molding
  fillOctagon(g, cx, cz, 10, 16, 46.5, baseStoneXY, 'stone', 36.5);
  // Turquoise-and-cobalt glazed ceramic dado band wrapping all 8 sides
  fillOctagon(g, cx, cz, 22, 27, 45.6, turquoiseGlaze, 'glaze', 43.0);
  // Terracotta geometric frieze & upper cornice molding
  fillOctagon(g, cx, cz, 56, 59, 45.8, terracottaTile, 'tile', 42.5);
  fillOctagon(g, cx, cz, 60, 63, 46.5, turquoiseGlaze, 'glaze', 42.0);
  fillOctagon(g, cx, cz, 64, 67, 47.4, sandTrim, 'ashlar', 36.0);
  // Stepped sawtooth desert merlon parapet along octagonal roofline (y = 68..74)
  for (let deg = 0; deg < 360; deg += 15) {
    const rad = (deg * Math.PI) / 180;
    const mx = Math.round(cx + Math.cos(rad) * 44.5);
    const mz = Math.round(cz + Math.sin(rad) * 44.5);
    fillBox(g, mx - 2, 68, mz - 2, mx + 2, 71, mz + 2, sandTrim, 'ashlar');
    fillBox(g, mx - 1, 72, mz - 1, mx + 1, 74, mz + 1, brassFn, 'brass');
  }
  // Inner plastered stucco drum ring for crisp bright sanctum walls
  fillOctagon(g, cx, cz, 11, 64, 37.5, plasterStucco, 'plaster', 35.8);
  clearOctagon(g, cx, cz, 10, 65, 35.5);

  // Solid interior sandstone floor + glowing 2-vox deep solar MERIDIAN FLOOR MOSAIC!
  fillOctagon(g, cx, cz, 8, 9, 38.0, sandTrim, 'ashlar');
  for (let dz = -30; dz <= 30; dz += 1) {
    for (let dx = -30; dx <= 30; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 29) continue;
      const ang = Math.atan2(dz, dx);
      const isRay = Math.abs(Math.cos(ang * 4)) > 0.72 && r < 27;
      const isRing = Math.abs(r - 16) < 2.0 || Math.abs(r - 24) < 2.0;
      const px = cx + dx;
      const pz = cz + dz;
      if (r < 6.5 || isRay || isRing) {
        g.set(px, 8, pz, mosaicGlow(px, pz), 'emissive_rune');
        g.set(px, 9, pz, mosaicGlow(px, pz), 'emissive_rune');
      } else if (Math.abs(r - 11) < 1.8 || Math.abs(r - 20) < 1.5) {
        g.set(px, 9, pz, 0x1e9ea0, 'glaze');
      }
    }
  }
  // Central brass astrolabe-sundial altar plinth directly on portal sightline
  fillCylinder(g, cx, cz, 10, 14, 7.5, sandTrim, 'ashlar');
  fillCylinder(g, cx, cz, 15, 22, 4.5, turquoiseGlaze, 'glaze');
  fillCylinder(g, cx, cz, 23, 24, 5.5, brassFn, 'brass');
  fillBox(g, cx - 2, 25, cz - 2, cx + 1, 32, cz + 1, amberGlow, 'emissive_rune');
  fillBox(g, cx - 4, 28, cz - 1, cx + 3, 29, cz, brassFn, 'brass');
  fillBox(g, cx - 1, 28, cz - 4, cx, 29, cz + 3, brassFn, 'brass');
  // Grounded cedar sanctum screen posts behind altar
  for (const [bx, bz] of [[-18, -16], [17, -16]]) {
    fillBox(g, cx + bx, 10, cz + bz, cx + bx + 2, 56, cz + bz + 2, cedarFn, 'timber');
    fillBox(g, cx + bx - 1, 56, cz + bz - 1, cx + bx + 3, 58, cz + bz + 3, brassFn, 'brass');
  }

  // Mashrabiya arched lancet stained-glass windows on side & rear walls
  const winOpts = {
    frameFn: cedarFn,
    sillFn: sandTrim,
    glassFn,
    glowFn: amberGlow,
    sillMat: 'ashlar',
    frameMat: 'timber',
    pointed: true,
    depth: 4,
    trimFn: brassFn,
    trimMat: 'brass',
  };
  drawLancetWindowX(g, cz - 7, cz + 6, 30, 52, cx - 45, -1, { ...winOpts, depth: 5 });
  drawLancetWindowX(g, cz - 7, cz + 6, 30, 52, cx + 45, +1, { ...winOpts, depth: 5 });
  drawLancetWindowZ(g, cx - 7, cx + 6, 30, 52, cz - 45, -1, { ...winOpts, depth: 5 });
  // Diagonal turquoise ceramic mosaic niches on chamfered octagon corners
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const nx = cx + sx * 30;
    const nz = cz + sz * 30;
    fillBox(g, nx - 4, 28, nz - 4, nx + 4, 52, nz + 4, turquoiseGlaze, 'glaze');
    fillBox(g, nx - 2, 32, nz - 2, nx + 2, 48, nz + 2, amberGlow, 'emissive_rune');
  }

  // ---------------------------------------------------------------------------
  // 3. Monumental Horseshoe-Arched Front Portico & Open Portal (x = 64..95!)
  // ---------------------------------------------------------------------------
  // Projecting stone porch deck & flank walls
  fillBox(g, 48, 10, 108, 111, 60, 125, sandstoneXY, 'ashlar');
  fillBox(g, 46, 61, 106, 113, 64, 127, turquoiseGlaze, 'glaze');
  fillBox(g, 45, 65, 105, 114, 68, 128, sandTrim, 'ashlar');
  // Horseshoe arch sculpted right through portico front face (and wide open passage inside!)
  const doorX0 = 64;
  const doorX1 = 95;
  const doorBotY = 10;
  const doorTopY = 56;
  // Clear porch interior cavity first
  g.clearBox(55, 10, 100, 104, 57, 122);
  // Four sculpted sandstone portico columns with gilded lotus capitals flanking portal!
  for (const colX of [52, 60, 99, 107]) {
    fillBox(g, colX - 2, 10, 123, colX + 2, 14, 127, baseStoneXY, 'stone');
    fillCylinder(g, colX, 125, 15, 50, 2.2, sandTrim, 'ashlar');
    fillCylinder(g, colX, 125, 51, 55, 3.0, brassFn, 'brass');
    fillBox(g, colX - 3, 56, 122, colX + 3, 60, 128, sandTrim, 'ashlar');
  }
  // Turquoise-and-brass horseshoe arch voussoir molding arching cleanly above portal y = 50!
  for (let y = 38; y <= 63; y += 1) {
    for (let x = 55; x <= 104; x += 1) {
      const inner = isInsideHorseshoe(x, y, cx - 0.5, 19.2, 43, doorTopY + 2);
      const outer = isInsideHorseshoe(x, y, cx - 0.5, 23.6, 43, doorTopY + 6);
      if (outer && !inner) {
        const useGold = Math.abs((x + y) % 5) === 0;
        fillBox(g, x, y, 123, x, y, 127, useGold ? brassFn : turquoiseGlaze, useGold ? 'brass' : 'glaze');
      }
    }
  }
  // Clear full unobstructed horseshoe gateway straight into meridian sanctuary!
  for (let y = doorBotY; y <= doorTopY + 1; y += 1) {
    for (let x = doorX0; x <= doorX1; x += 1) {
      if (y > 50 && !isInsideHorseshoe(x, y, cx - 0.5, 19.0, 43, doorTopY + 2)) continue;
      g.clearBox(x, y, 95, x, y, zMax);
    }
  }
  g.clearBox(doorX0, doorBotY, 95, doorX1, 50, zMax);
  // Restore front steps strictly below y = 10
  fillBox(g, 58, 7, 110, 101, 9, 126, sandTrim, 'ashlar');
  fillBox(g, 55, 4, 110, 104, 6, 132, baseStoneXY, 'stone');
  fillBox(g, 52, 0, 110, 107, 3, zMax, podiumXZ, 'stone');
  // Re-inlay glowing golden carpet runner strip into porch entry
  fillBox(g, cx - 5, 9, 98, cx + 4, 9, 124, amberGlow, 'emissive_rune');
  // Standing courtyard braziers flanking portico stair cheek walls
  fillBox(g, 48, 0, 128, 53, 12, 134, baseStoneXY, 'stone');
  fillBox(g, 106, 0, 128, 111, 12, 134, baseStoneXY, 'stone');
  drawBrazierPedestal(g, 51, 13, 131, 8, sandTrim, brassFn, ironFn, amberGlow, 'ashlar');
  drawBrazierPedestal(g, 109, 13, 131, 8, sandTrim, brassFn, ironFn, amberGlow, 'ashlar');
  // Crimson & saffron royal banners on portico piers
  drawWallBanner(g, 50, 56, 127, +1, 3, 22, bannerSaffron, brassFn, ironFn, 'fabric');
  drawWallBanner(g, 109, 56, 127, +1, 3, 22, bannerSaffron, brassFn, ironFn, 'fabric');

  // ---------------------------------------------------------------------------
  // 4. Flanking Slender Brazier Minarets (Twin Tall Front + Twin Rear Turrets)
  // ---------------------------------------------------------------------------
  const minarets = [
    { x: cx - 58, z: cz + 26, topY: 132, r: 7.4 },
    { x: cx + 57, z: cz + 26, topY: 132, r: 7.4 },
    { x: cx - 52, z: cz - 44, topY: 94, r: 6.2 },
    { x: cx + 51, z: cz - 44, topY: 94, r: 6.2 },
  ];
  for (const m of minarets) {
    const baseStop = m.topY - 38;
    fillOctagon(g, m.x, m.z, 0, 14, m.r + 2.2, baseStoneXY, 'stone');
    fillOctagon(g, m.x, m.z, 15, baseStop, m.r, sandstoneXY, 'ashlar');
    // Turquoise ceramic decorative rings
    fillOctagon(g, m.x, m.z, 36, 40, m.r + 0.6, turquoiseGlaze, 'glaze');
    fillOctagon(g, m.x, m.z, baseStop - 6, baseStop - 3, m.r + 0.7, terracottaTile, 'tile');
    // Projecting corbelled balcony gallery
    fillOctagon(g, m.x, m.z, baseStop + 1, baseStop + 3, m.r + 3.0, sandTrim, 'ashlar');
    fillOctagon(g, m.x, m.z, baseStop + 4, baseStop + 6, m.r + 3.0, turquoiseGlaze, 'glaze', m.r + 1.0);
    // Open brazier lantern arcade with glowing ember core!
    const arcTop = m.topY - 18;
    for (const [ox, oz] of [[-4, -4], [3, -4], [-4, 3], [3, 3]]) {
      fillBox(g, m.x + ox, baseStop + 4, m.z + oz, m.x + ox + 1, arcTop, m.z + oz + 1, sandTrim, 'ashlar');
    }
    fillBox(g, m.x - 1, baseStop + 4, m.z - 1, m.x + 1, baseStop + 6, m.z + 1, ironFn, 'iron');
    fillBox(g, m.x - 2, baseStop + 7, m.z - 2, m.x + 1, arcTop - 2, m.z + 1, amberGlow, 'emissive_rune');
    // Bulbous turquoise & gold minaret cap + crescent spire finial
    fillOctagon(g, m.x, m.z, arcTop + 1, arcTop + 2, m.r + 1.4, brassFn, 'brass');
    for (let i = 0; i <= 11; i += 1) {
      const t = i / 11;
      const rr = Math.max(1.8, (m.r - 0.5) * (0.95 + 0.16 * Math.sin(t * Math.PI)) * (1 - t * 0.78));
      fillOctagon(g, m.x, m.z, arcTop + 3 + i, arcTop + 3 + i, rr, domeGlaze, 'glaze');
    }
    fillBox(g, m.x - 1, m.topY - 4, m.z - 1, m.x, m.topY, m.z, brassFn, 'brass');
    fillBox(g, m.x - 2, m.topY - 2, m.z - 1, m.x + 1, m.topY - 1, m.z, brassFn, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 5. Clerestory Drum & Turquoise-and-Gold Ribbed Onion Dome (y = 66..155!)
  // ---------------------------------------------------------------------------
  // Watertight octagonal sanctuary roof terrace & stepped pendentive collar bridging
  // outer walls (r = 36.5..45.0) solidly into the central clerestory drum (r = 25.0..31.5)!
  fillOctagon(g, cx, cz, 63, 67, 45.2, sandTrim, 'ashlar', 25.0);
  fillOctagon(g, cx, cz, 60, 62, 39.5, plasterStucco, 'plaster', 31.0);
  fillOctagon(g, cx, cz, 68, 68, 41.5, terracottaTile, 'tile', 30.5);
  fillOctagon(g, cx, cz, 68, 69, 34.5, turquoiseGlaze, 'glaze', 25.5);
  fillCylinder(g, cx, cz, 68, 70, 33.0, brassFn, 'brass', 25.5);
  // Drum seated solidly onto roof terrace
  fillCylinder(g, cx, cz, 64, 92, 31.5, sandstoneXY, 'ashlar', 25.0);
  fillCylinder(g, cx, cz, 86, 89, 32.5, turquoiseGlaze, 'glaze', 29.0);
  fillCylinder(g, cx, cz, 90, 92, 33.4, brassFn, 'brass', 28.0);
  // 8 glowing arched oculus clerestory windows around drum
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    const wx = Math.round(cx + Math.cos(ang) * 30.2);
    const wz = Math.round(cz + Math.sin(ang) * 30.2);
    fillBox(g, wx - 2, 72, wz - 2, wx + 2, 82, wz + 2, amberGlow, 'emissive_rune');
    fillBox(g, wx - 1, 73, wz - 1, wx + 1, 81, wz + 1, glassFn, 'glass');
  }

  // Sweeping bulbous turquoise-and-gold ribbed onion dome (y = 93..142)
  for (let y = 93; y <= 142; y += 1) {
    const t = (y - 93) / 49;
    // Authentic onion ogee profile: gentle swell around t = 0.25, graceful tapering spire neck!
    let r;
    if (t < 0.3) {
      r = 31.5 + Math.sin((t / 0.3) * Math.PI * 0.5) * 3.8;
    } else {
      const u = (t - 0.3) / 0.7;
      r = 35.3 * Math.pow(Math.max(0, 1 - u), 1.18) + 2.2;
    }
    const ir = Math.ceil(r);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.35 || d < r - 3.6) continue;
        const ang = Math.atan2(dz, dx);
        // 12 raised proud gilded gold ribs sweeping continuously from base to apex!
        const ribWave = Math.cos(ang * 12);
        const isRib = ribWave > 0.87 && r > 5.0;
        const px = cx + dx;
        const pz = cz + dz;
        if (!g.inBounds(px, y, pz)) continue;
        if (isRib) {
          g.set(px, y, pz, brassFn(px, y, pz), 'brass');
        } else {
          g.set(px, y, pz, domeGlaze(px, y, pz), 'glaze');
        }
      }
    }
  }
  // Solid inner neck cap sealing dome top cleanly
  fillCylinder(g, cx, cz, 139, 143, 5.0, brassFn, 'brass');
  // Tall gilded solar-crescent finial spire reaching exact y = 155 (7.80m H, 2x2 even-aligned!)
  fillBox(g, cx, 143, cz, cx + 1, 155, cz + 1, brassFn, 'brass');
  fillCylinder(g, cx, cz, 144, 146, 3.4, brassFn, 'brass');
  fillCylinder(g, cx, cz, 148, 150, 2.5, brassFn, 'brass');
  // Solar halo & crescent arms at apex
  fillBox(g, cx - 5, 152, cz, cx + 6, 153, cz + 1, brassFn, 'brass');
  fillBox(g, cx - 5, 153, cz, cx - 4, 155, cz + 1, brassFn, 'brass');
  fillBox(g, cx + 5, 153, cz, cx + 6, 155, cz + 1, brassFn, 'brass');
  fillBox(g, cx - 1, 151, cz - 1, cx + 2, 154, cz + 2, amberGlow, 'emissive_rune');

  // Keep unused helper reference tidy via simple rear oct-norm check? None needed!
  void octNorm;
  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_courtyard_podium`,
      minX: -3.5,
      maxX: 3.5,
      minZ: -3.2,
      maxZ: 3.2,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_portico_deck`,
      minX: -1.6,
      maxX: 1.6,
      minZ: 1.85,
      maxZ: 2.75,
      topY: 0.5,
      bottomY: 0.2,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_meridian_sanctum`,
      minX: -1.75,
      maxX: 1.75,
      minZ: -1.75,
      maxZ: 1.75,
      topY: 0.5,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'emissive_rune',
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
  name: '日冕尖塔苍穹太阳神殿',
  nameEn: 'Sunspire Solar Dome Oracle',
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
