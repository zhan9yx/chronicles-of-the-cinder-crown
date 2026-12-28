/**
 * @file src/content/packs/buildings_civic/regional_posthouses_mints_and_archives/civ_sunspire_grand_cartography_archive.js
 * Sunspire Grand Cartography Archive (`amber_canyon_badlands`, `sunspire_sultanate`).
 *
 * Sculpted at VS = 0.05m (7.40m W x 9.20m H x 7.20m D -> 148 x 184 x 144 occupied vox):
 * - Sunlit ochre sandstone & turquoise ceramic faience imperial map archive on wind-drifted court apron
 * - Bulbous turquoise-and-cobalt tile dome striped with gilded meridian ribs & pierced clerestory drum
 * - Gilded brass astrolabe dome finial (6-connected meridian, equatorial, and ecliptic rings + star bead)
 * - Shaded ogee-arched reading loggia (1.80m W x 2.60m H clear entry, zero blocked voxels)
 * - Inset exterior map-cylinder niches across front flank, side, and rear walls holding rolled map scrolls
 * - Four glowing brass courtyard pedestal lanterns (emissive_rune, 3x5x3 cores) & interior chart table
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
  clearRect,
  drawBeam6,
  drawCurve6,
  drawHangingLantern,
  drawPedestalLantern,
  drawWindowX,
  drawWindowZ,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  fillOctPrism,
  finishCivicServiceHandle,
  hash2,
  isInsideOgeeArch,
  makeToneNoise,
  pinFootprintBounds,
  tintHeight,
} from './civic_services_helpers.js';

export const entryId = 'civ_sunspire_grand_cartography_archive';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'amber_canyon_badlands';
export const CANONICAL_SUB_BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'sunspire_sultanate';
export const CIVIC_ROLE = 'grand_cartography_archive';
export const RARITY_TIER = 3;
export const DOOR_CLEAR_WIDTH_M = 1.8; // 36 vox unobstructed (X = 60..95)
export const DOOR_CLEAR_HEIGHT_M = 2.6; // 52 vox unobstructed (Y = 6..57)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'sand',
  'tile',
  'timber',
  'brass',
  'glass',
  'glaze',
  'fabric',
  'foliage',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function drawMapScrollNicheZ(g, x0, x1, y0, y1, wallZ, dir, cedarFn, scrollFn, goldFn, lapisFn) {
  const zBack = wallZ - dir * 3;
  const zLo = Math.min(wallZ, zBack);
  const zHi = Math.max(wallZ, zBack);
  const midX = (x0 + x1) * 0.5;
  const halfW = (x1 - x0 + 1) * 0.5;
  const springY = y1 - 5;

  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      if (!isInsideOgeeArch(x, y, midX, halfW, springY, y1)) continue;
      for (let z = zLo; z <= zHi; z += 1) g.clear(x, y, z);
      g.set(x, y, zBack, cedarFn(x, y, zBack), 'timber');
    }
  }
  // Turquoise glazed trim surround
  fillBox(g, x0 - 1, y0 - 1, zLo, x1 + 1, y0 - 1, wallZ + dir * 1, lapisFn, 'glaze');
  // Two cedar horizontal shelves packed with rolled map cylinders + brass end-caps
  for (const sy of [y0 + 1, y0 + 8]) {
    if (sy + 4 >= springY) continue;
    fillBox(g, x0, sy, zLo, x1, sy, zHi, cedarFn, 'timber');
    for (let sx = x0 + 1; sx <= x1 - 2; sx += 3) {
      fillBox(g, sx, sy + 1, zBack + dir * 1, sx + 1, sy + 3, wallZ, scrollFn, 'fabric');
      g.set(sx, sy + 2, wallZ, goldFn(sx, sy + 2, wallZ), 'brass');
    }
  }
}

function drawMapScrollNicheX(g, z0, z1, y0, y1, wallX, dir, cedarFn, scrollFn, goldFn, lapisFn) {
  const xBack = wallX - dir * 3;
  const xLo = Math.min(wallX, xBack);
  const xHi = Math.max(wallX, xBack);
  const midZ = (z0 + z1) * 0.5;
  const halfW = (z1 - z0 + 1) * 0.5;
  const springY = y1 - 5;

  for (let y = y0; y <= y1; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      if (!isInsideOgeeArch(z, y, midZ, halfW, springY, y1)) continue;
      for (let x = xLo; x <= xHi; x += 1) g.clear(x, y, z);
      g.set(xBack, y, z, cedarFn(xBack, y, z), 'timber');
    }
  }
  fillBox(g, xLo, y0 - 1, z0 - 1, wallX + dir * 1, y0 - 1, z1 + 1, lapisFn, 'glaze');
  for (const sy of [y0 + 1, y0 + 8]) {
    if (sy + 4 >= springY) continue;
    fillBox(g, xLo, sy, z0, xHi, sy, z1, cedarFn, 'timber');
    for (let sz = z0 + 1; sz <= z1 - 2; sz += 3) {
      fillBox(g, xBack + dir * 1, sy + 1, sz, wallX, sy + 3, sz + 1, scrollFn, 'fabric');
      g.set(wallX, sy + 2, sz, goldFn(wallX, sy + 2, sz), 'brass');
    }
  }
}

function drawDesertPlanter(g, cx, baseY, cz, stoneFn, foliageFn) {
  fillBox(g, cx - 3, baseY, cz - 3, cx + 3, baseY + 5, cz + 3, stoneFn, 'ashlar');
  fillBox(g, cx - 4, baseY + 5, cz - 4, cx + 4, baseY + 6, cz + 4, stoneFn, 'ashlar');
  fillEllipsoid(g, cx, baseY + 9, cz, 4.0, 3.6, 4.0, foliageFn, 'foliage');
  fillBox(g, cx - 1, baseY + 6, cz - 1, cx + 1, baseY + 13, cz + 1, foliageFn, 'foliage');
}

function drawAstrolabeFinial(g, cx, baseY, cz, goldFn, glowFn) {
  // Molded pedestal anchored solidly atop dome crown
  fillOctPrism(g, cx, cz, baseY, baseY + 3, 5.2, goldFn, 'brass');
  fillBox(g, cx - 2, baseY + 4, cz - 2, cx + 2, baseY + 8, cz + 2, goldFn, 'brass');

  const cy = baseY + 18;
  const r = 11.2;
  // Vertical meridian ring in XY plane (6-connected >= 1.15 thick so LOD1 stays unbroken!)
  const ringPtsXY = [];
  const ringPtsZY = [];
  const eqPts = [];
  const ecPts = [];
  const steps = 28;
  for (let i = 0; i <= steps; i += 1) {
    const a = (i / steps) * Math.PI * 2;
    ringPtsXY.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, cz]);
    ringPtsZY.push([cx, cy + Math.sin(a) * (r * 0.90), cz + Math.cos(a) * (r * 0.90)]);
    eqPts.push([cx + Math.cos(a) * (r * 0.86), cy, cz + Math.sin(a) * (r * 0.86)]);
    // Tilted ecliptic zodiac band
    const ex = Math.cos(a) * (r * 0.84);
    const ez = Math.sin(a) * (r * 0.84);
    ecPts.push([cx + ex, cy + ez * 0.45, cz + ez * 0.89]);
  }
  drawCurve6(g, ringPtsXY, () => 1.15, goldFn, 'brass');
  drawCurve6(g, ringPtsZY, () => 1.1, goldFn, 'brass');
  drawCurve6(g, eqPts, () => 1.05, goldFn, 'brass');
  drawCurve6(g, ecPts, () => 1.05, goldFn, 'brass');
  // Central brass axis spindle + glowing star bead (survives LOD1!)
  drawBeam6(g, cx, baseY + 6, cz, cx, cy + 12, cz, goldFn, 'brass', 1, 0, 1);
  fillEllipsoid(g, cx, cy, cz, 2.5, 2.5, 2.5, glowFn, 'emissive_rune');
  // Top spire needle strictly to exact odd apex y = 183 (2x2 thick at 182..183 for 0.00% drift!)
  fillBox(g, cx - 2, cy + 11, cz - 2, cx + 1, cy + 13, cz + 1, goldFn, 'brass');
  fillBox(g, cx - 1, cy + 13, cz - 1, cx, 183, cz, goldFn, 'brass');
}

function buildGrid() {
  // Exact occupied bounds: X = 4..151 (148 = 7.40m), Y = 0..183 (184 = 9.20m), Z = 4..147 (144 = 7.20m)
  const g = new VoxelCraftGrid(156, 192, 152, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 151;
  const zMin = 4;
  const zMax = 147;
  const cx = 78;
  const cz = 76;

  // Cause-driven Sunspire ochre sandstone, cream plaster, turquoise/lapis faience, gilded brass, dune sand
  const sandFn = (x, y, z) => lerpColorHex(
    0xdab176,
    0xebcc98,
    0.5 + 0.5 * Math.sin(x * 0.14 + z * 0.17) + (hash2(x >> 2, z >> 2, 1901) - 0.5) * 0.25
  );
  const sandstoneXY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0xd09f60,
      plane: 'xy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0x946b3b,
      variation: 0.08,
      seed: 1911,
    }),
    y, 0, 108, 0.82, 1.07
  );
  const sandstoneZY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0xcc9a5c,
      plane: 'zy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0x8f6638,
      variation: 0.08,
      seed: 1917,
    }),
    y, 0, 108, 0.82, 1.07
  );
  const pavingXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xd7b079,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x987447,
    variation: 0.07,
    seed: 1923,
  });
  const plasterFn = paint('plaster', 0xebd9b7, { plane: 'xy', variance: 0.05 });
  const terracottaFn = paint('tile', 0xb65e3b, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.08 });
  const cedarFn = paint('timber', 0x5d3d24, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.08 });
  const ironFn = paint('metal', 0x3b352f, { variance: 0.06 });
  const brassFn = paint('metal', 0xd6ad46, { variance: 0.07 });
  const turquoiseFn = paint('glaze', 0x249ca3, { variance: 0.08 });
  const lapisFn = paint('glaze', 0x1b5f85, { variance: 0.08 });
  const scrollFn = paint('silk', 0xe2cfa3, { variance: 0.06 });
  const crimsonFn = paint('silk', 0x8f2c2a, { variance: 0.06 });
  const foliageFn = makeToneNoise(0x4c6e3d, 0x70914f, 1941, 1);
  const amberGlowFn = (x, y, z) => lerpColorHex(0xf4a534, 0xffe494, 0.45 + 0.55 * Math.sin(y * 0.28 + x * 0.22 + z * 0.24));

  // 1) Golden desert court platform & sandstone paving (y = 0..1)
  fillBox(g, xMin, 0, zMin, xMax, 1, zMax, sandFn, 'sand');
  fillBox(g, 10, 0, 10, 145, 1, 142, pavingXZ, 'stone');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, sandstoneXY, 'stone');

  // Subtle decorative desert planters at outer courtyard corners (clear of doorway & lanterns!)
  drawDesertPlanter(g, 16, 2, 128, sandstoneXY, foliageFn);
  drawDesertPlanter(g, 139, 2, 128, sandstoneXY, foliageFn);

  // 2) Elevated Sandstone Podium (y = 2..5) & Main Archive Block (X = 20..135, Z = 18..110, y = 6..96)
  const wx0 = 20;
  const wx1 = 135;
  const wz0 = 18;
  const wz1 = 110;
  const archiveCenterZ = 64;
  const eavesY = 96;

  fillBox(g, wx0 - 4, 2, wz0 - 4, wx1 + 4, 5, 134, pavingXZ, 'ashlar');
  fillBox(g, 52, 2, 135, 103, 3, 141, pavingXZ, 'ashlar');
  // Inlaid turquoise & gold star medallion in front court paving
  for (let dz = -10; dz <= 10; dz += 1) {
    for (let dx = -10; dx <= 10; dx += 1) {
      const m = Math.abs(dx) + Math.abs(dz);
      if (m <= 9) {
        g.set(cx + dx, 5, 122 + dz, m <= 3 ? brassFn(cx + dx, 5, 122 + dz) : turquoiseFn(cx + dx, 5, 122 + dz), m <= 3 ? 'brass' : 'glaze');
      }
    }
  }

  // Main sandstone archive shell
  fillBox(g, wx0, 6, wz0, wx1, eavesY, wz1, (x, y, z) => (
    x <= wx0 + 3 || x >= wx1 - 3 ? sandstoneZY(x, y, z) : sandstoneXY(x, y, z)
  ), 'stone');
  // Hollow archive reading hall interior
  clearRect(g, wx0 + 6, 6, wz0 + 6, wx1 - 6, eavesY - 5, wz1 - 6);
  fillBox(g, wx0 + 5, 2, wz0 + 5, wx1 - 5, 5, wz1 - 5, pavingXZ, 'ashlar');

  // Interior angled cedar chart-reading table holding unfurled map scroll (visible straight down ogee portal!)
  fillBox(g, 60, 6, 52, 95, 18, 70, cedarFn, 'timber');
  fillBox(g, 57, 19, 49, 98, 20, 73, cedarFn, 'timber');
  fillBox(g, 62, 21, 53, 93, 22, 69, scrollFn, 'fabric');
  fillBox(g, 68, 22, 57, 84, 22, 65, turquoiseFn, 'glaze');
  // Twin brass interior floor candelabra beside chart table
  fillBox(g, 51, 6, 60, 53, 26, 62, brassFn, 'brass');
  fillBox(g, 51, 27, 60, 53, 30, 62, amberGlowFn, 'emissive_rune');
  fillBox(g, 102, 6, 60, 104, 26, 62, brassFn, 'brass');
  fillBox(g, 102, 27, 60, 104, 30, 62, amberGlowFn, 'emissive_rune');

  // Corner octagonal minarets / turret buttresses capped by turquoise & gilded finials
  for (const [tx, tz] of [[wx0, wz0], [wx1, wz0], [wx0, wz1], [wx1, wz1]]) {
    fillOctPrism(g, tx, tz, 6, eavesY + 4, 7.2, sandstoneXY, 'ashlar');
    fillOctPrism(g, tx, tz, 54, 57, 7.8, turquoiseFn, 'glaze');
    fillOctPrism(g, tx, tz, eavesY + 1, eavesY + 4, 8.0, lapisFn, 'glaze');
    fillOctPrism(g, tx, tz, eavesY + 5, eavesY + 12, 6.4, turquoiseFn, 'glaze');
    fillOctPrism(g, tx, tz, eavesY + 13, eavesY + 17, 3.8, brassFn, 'brass');
    fillBox(g, tx - 1, eavesY + 18, tz - 1, tx + 1, eavesY + 21, tz + 1, brassFn, 'brass');
  }

  // Horizontal turquoise & gilded ceramic faience friezes wrapping upper parapet
  fillBox(g, wx0 - 1, 53, wz0 - 1, wx1 + 1, 57, wz1 + 1, lapisFn, 'glaze');
  fillBox(g, wx0 - 1, eavesY - 8, wz0 - 1, wx1 + 1, eavesY - 3, wz1 + 1, (x, y, z) => (
    ((x + z) % 8 < 4) ? turquoiseFn(x, y, z) : lapisFn(x, y, z)
  ), 'glaze');
  fillBox(g, wx0 - 1, eavesY - 2, wz0 - 1, wx1 + 1, eavesY, wz1 + 1, brassFn, 'brass');
  // Pave flat archive roof deck in sunlit sandstone with turquoise geometric border around dome drum
  fillBox(g, wx0 + 2, eavesY - 1, wz0 + 2, wx1 - 2, eavesY, wz1 - 2, pavingXZ, 'ashlar');
  fillBox(g, wx0 + 8, eavesY, wz0 + 8, wx1 - 8, eavesY, wz0 + 10, turquoiseFn, 'glaze');
  fillBox(g, wx0 + 8, eavesY, wz1 - 10, wx1 - 8, eavesY, wz1 - 8, turquoiseFn, 'glaze');
  fillBox(g, wx0 + 8, eavesY, wz0 + 8, wx0 + 10, eavesY, wz1 - 8, turquoiseFn, 'glaze');
  fillBox(g, wx1 - 10, eavesY, wz0 + 8, wx1 - 8, eavesY, wz1 - 8, turquoiseFn, 'glaze');
  // Re-hollow interior inside belt courses
  clearRect(g, wx0 + 6, 6, wz0 + 6, wx1 - 6, eavesY - 5, wz1 - 6);

  // Stepped Sultanate crenellated merlons around all 4 roof parapets
  for (let x = wx0 + 10; x <= wx1 - 10; x += 10) {
    for (const z of [wz0 - 1, wz1 - 1]) {
      fillBox(g, x, eavesY + 1, z, x + 5, eavesY + 4, z + 2, sandstoneXY, 'ashlar');
      fillBox(g, x + 1, eavesY + 5, z, x + 4, eavesY + 7, z + 2, turquoiseFn, 'glaze');
    }
  }
  for (let z = wz0 + 10; z <= wz1 - 10; z += 10) {
    for (const x of [wx0 - 1, wx1 - 1]) {
      fillBox(g, x, eavesY + 1, z, x + 2, eavesY + 4, z + 5, sandstoneZY, 'ashlar');
      fillBox(g, x, eavesY + 5, z + 1, x + 2, eavesY + 7, z + 4, turquoiseFn, 'glaze');
    }
  }

  // 3) Inset Exterior Map-Cylinder Niches (front flank, left/right, and rear elevations)
  drawMapScrollNicheZ(g, 26, 36, 16, 40, wz1, 1, cedarFn, scrollFn, brassFn, lapisFn);
  drawMapScrollNicheZ(g, 119, 129, 16, 40, wz1, 1, cedarFn, scrollFn, brassFn, lapisFn);
  drawMapScrollNicheX(g, 34, 48, 16, 40, wx0, -1, cedarFn, scrollFn, brassFn, lapisFn);
  drawMapScrollNicheX(g, 76, 90, 16, 40, wx0, -1, cedarFn, scrollFn, brassFn, lapisFn);
  drawMapScrollNicheX(g, 34, 48, 16, 40, wx1, 1, cedarFn, scrollFn, brassFn, lapisFn);
  drawMapScrollNicheX(g, 76, 90, 16, 40, wx1, 1, cedarFn, scrollFn, brassFn, lapisFn);
  drawMapScrollNicheZ(g, 34, 48, 16, 40, wz0, -1, cedarFn, scrollFn, brassFn, lapisFn);
  drawMapScrollNicheZ(g, 107, 121, 16, 40, wz0, -1, cedarFn, scrollFn, brassFn, lapisFn);

  // Upper floor mashrabiya ogee windows across ALL 4 walls
  const ogeeWinOpts = {
    frameFn: turquoiseFn,
    sillFn: sandstoneXY,
    glowFn: amberGlowFn,
    glassFn: (x, y, z) => lerpColorHex(0x28868f, 0xd8b468, 0.5 + 0.5 * Math.sin(x * 0.25 + y * 0.2)),
    frameMat: 'glaze',
    sillMat: 'ashlar',
    depth: 4,
    arch: 'ogee',
  };
  drawWindowZ(g, 34, 46, 62, 82, wz1, 1, ogeeWinOpts);
  drawWindowZ(g, 109, 121, 62, 82, wz1, 1, ogeeWinOpts);
  drawWindowZ(g, 70, 85, 62, 82, wz1, 1, ogeeWinOpts);
  drawWindowZ(g, 36, 48, 62, 82, wz0, -1, ogeeWinOpts);
  drawWindowZ(g, 70, 85, 62, 82, wz0, -1, ogeeWinOpts);
  drawWindowZ(g, 107, 119, 62, 82, wz0, -1, ogeeWinOpts);
  drawWindowX(g, 36, 48, 62, 82, wx0, -1, ogeeWinOpts);
  drawWindowX(g, 76, 88, 62, 82, wx0, -1, ogeeWinOpts);
  drawWindowX(g, 36, 48, 62, 82, wx1, 1, ogeeWinOpts);
  drawWindowX(g, 76, 88, 62, 82, wx1, 1, ogeeWinOpts);

  // Rear service ogee cedar door + terracotta amphora accents
  fillBox(g, 68, 6, wz0 - 2, 87, 42, wz0 + 1, sandstoneXY, 'ashlar');
  fillBox(g, 71, 6, wz0 - 1, 84, 38, wz0, cedarFn, 'timber');
  fillBox(g, 71, 20, wz0 - 2, 84, 22, wz0 - 1, brassFn, 'brass');
  fillEllipsoid(g, 58, 10, wz0 - 6, 4.0, 6.2, 4.0, terracottaFn, 'tile');
  fillBox(g, 56, 15, wz0 - 8, 60, 17, wz0 - 4, terracottaFn, 'tile');
  fillEllipsoid(g, 97, 10, wz0 - 6, 3.8, 5.8, 3.8, terracottaFn, 'tile');

  // 4) Shaded Ogee-Arched Reading Loggia (Z = 110..133, X = 36..119)
  const lx0 = 36;
  const lx1 = 119;
  const lzOut = 133;
  // Flat sandstone & turquoise arcade facade projecting forward
  fillBox(g, lx0, 6, lzOut - 4, lx1, 64, lzOut, sandstoneXY, 'ashlar');
  // Shaded lime-plaster loggia roof deck + turquoise parapet rim
  fillBox(g, lx0 - 1, 58, wz1, lx1 + 1, 62, lzOut + 1, plasterFn, 'plaster');
  fillBox(g, lx0 - 2, 63, wz1, lx1 + 2, 65, lzOut + 2, turquoiseFn, 'glaze');
  fillBox(g, lx0 - 2, 66, lzOut, lx1 + 2, 68, lzOut + 2, brassFn, 'brass');
  // Hollow shaded gallery interior beneath loggia ceiling
  clearRect(g, lx0 + 4, 6, wz1 + 1, lx1 - 4, 57, lzOut - 5);
  // Subtle turquoise spandrels framing central arch face
  fillBox(g, 54, 46, lzOut, 101, 58, lzOut + 1, turquoiseFn, 'glaze');
  fillBox(g, 52, 5, lzOut - 5, 58, 56, lzOut + 1, plasterFn, 'plaster');
  fillBox(g, 97, 5, lzOut - 5, 103, 56, lzOut + 1, plasterFn, 'plaster');
  fillBox(g, 52, 16, lzOut - 1, 58, 18, lzOut + 1, brassFn, 'brass');
  fillBox(g, 97, 16, lzOut - 1, 103, 18, lzOut + 1, brassFn, 'brass');
  // Twin crimson silk banner strips beside outer loggia piers
  fillBox(g, 38, 18, lzOut + 1, 43, 46, lzOut + 2, crimsonFn, 'fabric');
  fillBox(g, 112, 18, lzOut + 1, 117, 46, lzOut + 2, crimsonFn, 'fabric');

  // Carve wide flanking reading alcoves & monumental CENTRAL unobstructed ogee doorway (X = 60..95, Y = 6..57)!
  clearRect(g, 60, 6, 94, 95, 57, 147);
  // Sweeping Sultanate ogee arch spandrel hood rising above Y = 58 framed in turquoise faience & gold
  for (let y = 58; y <= 72; y += 1) {
    const t = (y - 58) / 14;
    const hw = Math.round(23 * Math.pow(Math.max(0, 1 - t), 0.72));
    fillBox(g, cx - hw - 3, y, lzOut - 3, cx + hw + 3, y, lzOut + 1, plasterFn, 'plaster');
    fillBox(g, cx - hw - 4, y, lzOut, cx - hw - 1, y, lzOut + 2, turquoiseFn, 'glaze');
    fillBox(g, cx + hw + 1, y, lzOut, cx + hw + 4, y, lzOut + 2, turquoiseFn, 'glaze');
  }
  fillBox(g, cx - 2, 71, lzOut - 1, cx + 2, 75, lzOut + 2, brassFn, 'brass');
  for (let y = 44; y <= 60; y += 1) {
    for (let x = 55; x <= 100; x += 1) {
      const inner = isInsideOgeeArch(x, y, 77.5, 18.2, 42, 60);
      if (y <= 57 && x >= 60 && x <= 95) continue;
      if (!inner) {
        fillBox(g, x, y, lzOut - 4, x, y, lzOut + 1, plasterFn, 'plaster');
        if (y >= 55) fillBox(g, x, y, lzOut + 1, x, y, lzOut + 1, brassFn, 'brass');
      }
    }
  }
  // Shaded side reading alcove benches tucked far left/right (well outside X=60..95!)
  fillBox(g, lx0 + 5, 6, wz1 + 6, 51, 13, wz1 + 16, cedarFn, 'timber');
  fillBox(g, 104, 6, wz1 + 6, lx1 - 5, 13, wz1 + 16, cedarFn, 'timber');
  // Guarantee ZERO blocked voxels inside central reading loggia corridor
  clearRect(g, 60, 6, 94, 95, 57, 147);

  // Side ogee reading openings on left & right ends of loggia
  clearRect(g, lx0, 12, wz1 + 6, lx0 + 4, 46, lzOut - 6);
  clearRect(g, lx1 - 4, 12, wz1 + 6, lx1, 46, lzOut - 6);
  // Hanging gilded brass loggia lanterns on outer soffits (eliminates stray iron drawCall!)
  drawHangingLantern(g, 45, 58, wz1 + 12, 5, brassFn, 'brass', brassFn, amberGlowFn);
  drawHangingLantern(g, 110, 58, wz1 + 12, 5, brassFn, 'brass', brassFn, amberGlowFn);

  // Four glowing brass courtyard pedestal lanterns (clear of X = 60..95!)
  drawPedestalLantern(g, 46, 5, 130, 12, sandstoneXY, 'ashlar', brassFn, amberGlowFn);
  drawPedestalLantern(g, 109, 5, 130, 12, sandstoneXY, 'ashlar', brassFn, amberGlowFn);
  drawPedestalLantern(g, 24, 2, 138, 12, sandstoneXY, 'ashlar', brassFn, amberGlowFn);
  drawPedestalLantern(g, 131, 2, 138, 12, sandstoneXY, 'ashlar', brassFn, amberGlowFn);

  // 5) Turquoise-Tile Bulbous Dome (cx = 78, cz = 64, y = 96..151)
  // Tall octagonal sandstone drum seated firmly inside archive roof
  fillOctPrism(g, cx, archiveCenterZ, 92, 117, 29.0, sandstoneXY, 'ashlar');
  fillOctPrism(g, cx, archiveCenterZ, 114, 118, 30.8, turquoiseFn, 'glaze');
  // Glowing arched clerestory lancets around all 8 drum facets
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const wx = Math.round(cx + Math.cos(a) * 27.6);
    const wz = Math.round(archiveCenterZ + Math.sin(a) * 27.6);
    fillBox(g, wx - 2, 100, wz - 2, wx + 2, 111, wz + 2, amberGlowFn, 'emissive_rune');
    fillBox(g, wx - 1, 112, wz - 1, wx + 1, 113, wz + 1, brassFn, 'brass');
  }

  // Smooth bulbous Sultanate dome in turquoise/lapis faience with slender gilded meridian ribs
  for (let y = 119; y <= 151; y += 1) {
    const t = (y - 119) / 32;
    const swell = Math.sin(Math.pow(t, 0.72) * Math.PI * 0.56);
    const r = t < 0.25
      ? 28.0 + Math.sin((t / 0.25) * Math.PI) * 3.8
      : Math.max(4.5, 30.2 * Math.cos(((t - 0.18) / 0.82) * Math.PI * 0.46));
    fillCylinder(g, cx, archiveCenterZ, y, y, r, (x, py, z) => {
      const ang = Math.atan2(z - archiveCenterZ, x - cx);
      const isRib = Math.abs(Math.sin(ang * 8)) < 0.11 && r > 6;
      if (isRib) return brassFn(x, py, z);
      const band = Math.floor(py / 4) % 2 === 0;
      return band ? turquoiseFn(x, py, z) : lerpColorHex(lapisFn(x, py, z), turquoiseFn(x, py, z), 0.55);
    }, 'glaze');
    // Tag raised meridian ribs flush into dome skin (zero detached diagonal corners!)
    for (let i = 0; i < 16; i += 1) {
      if (i % 2 !== 0) continue;
      const a = (i / 16) * Math.PI * 2;
      const rx = Math.round(cx + Math.cos(a) * Math.max(1, r - 0.55));
      const rz = Math.round(archiveCenterZ + Math.sin(a) * Math.max(1, r - 0.55));
      if (g.inBounds(rx, y, rz)) {
        g.set(rx, y, rz, brassFn(rx, y, rz), 'brass');
      }
    }
    void swell;
  }

  // 6) Gilded Brass Astrolabe Dome Finial (y = 152..183, 0.00% drift!)
  drawAstrolabeFinial(g, cx, 151, archiveCenterZ, brassFn, amberGlowFn);

  return g;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_courtyard_steps`,
      minX: -1.3,
      maxX: 1.3,
      minZ: 2.8,
      maxZ: 3.6,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_reading_loggia`,
      minX: -1.75,
      maxX: 1.75,
      minZ: 1.65,
      maxZ: 2.9,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_archive_hall_floor`,
      minX: -2.6,
      maxX: 2.6,
      minZ: -2.65,
      maxZ: 1.65,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_courtyard_apron`,
      minX: -3.7,
      maxX: 3.7,
      minZ: 2.85,
      maxZ: 3.6,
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
  return finishCivicServiceHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    civicRole: CIVIC_ROLE,
    rarityTier: RARITY_TIER,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.14,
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
  name: '日尖大制图档案库',
  nameEn: 'Sunspire Grand Cartography Archive',
  biomeId: BIOME_ID,
  canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  civicRole: CIVIC_ROLE,
  rarityTier: RARITY_TIER,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  fluidContainers,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
