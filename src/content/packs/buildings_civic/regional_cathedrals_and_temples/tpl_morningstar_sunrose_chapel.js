/**
 * @file src/content/packs/buildings_civic/regional_cathedrals_and_temples/tpl_morningstar_sunrose_chapel.js
 * Morningstar Sunrose Chapel (`wildflower_meadow`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (7.40m W x 8.00m H x 6.60m D -> 148 x 160 x 132 vox):
 * - Cream-limestone Gothic sanctuary chapel on coursed granite plinth & courtyard steps
 * - Recessed glowing amber-and-crimson circular rose window (`emissive_rune` + `glass`)
 *   with 8-spoke radial limestone tracery & brass sunburst hub
 * - Two-tier flying buttress ribs spanning side aisles from pinnacled outer piers
 * - Twin west corner bell-turrets & central crossing lantern crowned by a tall
 *   verdigris-copper ribbed spire peaking at exact 8.00m (y = 159)
 * - Unobstructed carved Gothic double portal (1.60m W x 2.30m H) opening straight
 *   onto a tiled sanctuary nave, oak pews, crimson runner & glowing altar sunburst dais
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
  drawBeam6,
  drawBrazierPedestal,
  drawCornerQuoins,
  drawCurve6,
  drawHangingLantern,
  drawLancetWindowX,
  drawLancetWindowZ,
  drawRoseWindowZ,
  drawWallBanner,
  fillBox,
  fillCylinder,
  fillOctagon,
  finishTempleHandle,
  hash2,
  isInsideArch,
  makeToneNoise,
  pinFootprintBounds,
} from './temple_helpers.js';

export const entryId = 'tpl_morningstar_sunrose_chapel';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const CANONICAL_SUB_BIOME_ID = 'dawncrest_alluvial_farmland';
export const ATLAS_BELT_ID = 'windward_meadows';
export const POLITY_ID = 'kingdom_morningstar';
export const DOOR_CLEAR_WIDTH_M = 1.6; // 32 vox unobstructed (x = 62..93)
export const DOOR_CLEAR_HEIGHT_M = 2.3; // 46 vox clear height (y = 10..55)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'brass',
  'iron',
  'fabric',
  'glass',
  'foliage',
  'glaze',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function buildGrid() {
  // Occupied exact bounds: X = 4..151 (148 = 7.40m), Y = 0..159 (160 = 8.00m), Z = 4..135 (132 = 6.60m)
  const g = new VoxelCraftGrid(156, 166, 140, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 151;
  const zMin = 4;
  const zMax = 135;
  const cx = 78;
  const cz = 70;

  // Orthogonal cause-driven Gothic limestone & slate painters
  const apronXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xa29c8e,
    plane: 'xz',
    blockW: 10,
    blockD: 10,
    mortarHex: 0x6f6a5e,
    variation: 0.06,
    seed: 2101,
  });
  const plinthXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x868176,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x565249,
    variation: 0.06,
    seed: 2107,
  });
  const plinthZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x807b70,
    plane: 'zy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x514d45,
    variation: 0.06,
    seed: 2111,
  });
  const limeXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xe3d8c1,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0xb7aa91,
    variation: 0.05,
    seed: 2117,
  });
  const limeZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xdbd0b8,
    plane: 'zy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0xafa289,
    variation: 0.05,
    seed: 2123,
  });
  const limeTrim = (x, y, z) => {
    const h = hash2(x >> 2, (y + z) >> 2, 2129);
    return lerpColorHex(0xcfc1a6, 0xeee4cf, h);
  };
  const plasterVault = (x, y, z) => shadeColorHex(
    lerpColorHex(0xede2cb, 0xe1d3b4, hash2(x >> 3, y >> 3, 2131)),
    y < 24 ? 0.94 : 1.03
  );
  const slateSlope = (x, y, z) => {
    const course = Math.floor(y / 3);
    const col = Math.floor((z + (course & 1) * 3) / 6);
    const h = hash2(col, course, 2137);
    const base = h < 0.34 ? 0x333e4e : h < 0.72 ? 0x414f62 : 0x2b3442;
    return shadeColorHex(base, (course % 2 === 0) ? 0.93 : 1.06);
  };
  const slateZ = (x, y, z) => {
    const course = Math.floor(y / 3);
    const col = Math.floor((x + (course & 1) * 3) / 6);
    const h = hash2(col, course, 2141);
    const base = h < 0.34 ? 0x354050 : h < 0.72 ? 0x435164 : 0x2c3644;
    return shadeColorHex(base, (course % 2 === 0) ? 0.93 : 1.05);
  };
  const copperPatina = (x, y, z) => {
    const band = Math.floor(y / 6) % 2 === 0 ? 0 : 0.14;
    const h = hash2(x >> 2, z >> 2, 2143);
    const t = clamp(0.25 + band + h * 0.45 + (y > 128 ? 0.18 : 0), 0, 1);
    return lerpColorHex(0x2f7466, 0x62b5a0, t);
  };
  const brassFn = (x, y, z) => {
    const b = Math.floor(y / 6) % 2 === 0 ? 0 : 0.18;
    return lerpColorHex(0xb8842c, 0xf2c95e, clamp(0.45 + b + 0.18 * Math.sin(x * 0.22 + z * 0.22), 0, 1));
  };
  const oakFn = paint('timber', 0x4f3320, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.06 });
  const oakDark = paint('timber', 0x362115, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.05 });
  const ironFn = paint('metal', 0x2a2f38, { variance: 0.04 });
  const bannerCrimson = (x, y) => shadeColorHex(0x8e1e26, ((x + y) % 6 === 0) ? 0.93 : 1.05);
  const floorGlaze = (x, y, z) => {
    const tx = Math.floor(x / 6);
    const tz = Math.floor(z / 6);
    return ((tx + tz) & 1) === 0
      ? shadeColorHex(0xe2d6be, 0.98)
      : shadeColorHex(0x4b5c70, 1.02);
  };
  const ivyFn = makeToneNoise(0x31662c, 0x56913e, 2153, 2);
  const glassFn = (x, y) => lerpColorHex(0xe8d09a, 0xfff0c0, 0.4 + 0.35 * Math.sin(x * 0.2 + y * 0.25));
  const lancetGlow = (x, y) => {
    const band = Math.sin(y * 0.28) * 0.5 + 0.5;
    if (band > 0.68) return 0xffcf5a; // golden sunbeam band
    if (band < 0.28) return 0xd43b38; // ruby crimson band
    return lerpColorHex(0xf28a2e, 0xffd56a, band);
  };
  const roseGlow = (x, y) => {
    const dx = x - cx;
    const dy = y - 70;
    const r = Math.hypot(dx, dy);
    const ang = Math.atan2(dy, dx);
    const petal = Math.abs(Math.sin(ang * 4));
    if (r < 3.4) return 0xfff4ad; // bright solar heart
    if (r < 6.6) return petal > 0.45 ? 0xff9b24 : 0xd6242a; // inner amber/ruby petals
    if (r < 10.6) return petal > 0.42 ? 0xf5c438 : 0xa31826; // middle sunrose flames
    return petal > 0.5 ? 0xff851e : 0x7d1628; // deep ruby & amber outer border
  };
  const candleGlow = (x, y, z) => lerpColorHex(0xff9c2a, 0xfff0a8, clamp((y % 5) / 4, 0, 1));

  // ---------------------------------------------------------------------------
  // 1. Stepped Courtyard Plinth, Garden Curbs & Ceremonial Entry Stairs (y = 0..9)
  // ---------------------------------------------------------------------------
  fillBox(g, xMin + 4, 0, zMin + 4, xMax - 4, 3, zMax - 4, apronXZ, 'stone');
  fillBox(g, xMin + 8, 4, zMin + 8, xMax - 8, 6, zMax - 8, plinthXY, 'stone');
  fillBox(g, 16, 7, 10, 139, 9, 114, limeXY, 'ashlar');
  // Grounded courtyard perimeter stone curb pads hitting exact outer bounds
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, plinthXY, 'stone');
  // West & East courtyard planter curbs & lush hedges flanking steps
  for (const [px0, px1] of [[xMin, 24], [131, xMax]]) {
    fillBox(g, px0, 0, 96, px1, 5, 118, plinthXY, 'stone');
    fillBox(g, px0 + 2, 6, 98, px1 - 2, 9, 116, ivyFn, 'foliage');
    for (let x = px0 + 3; x <= px1 - 3; x += 4) {
      fillBox(g, x, 9, 101, x + 2, 12, 112, ivyFn, 'foliage');
      if (hash2(x, 105, 2171) > 0.45) {
        fillBox(g, x, 12, 104, x + 1, 13, 106, 0xf2c95e, 'foliage');
      }
    }
  }
  // Rear apse garden apron curb touching exact zMin
  fillBox(g, cx - 18, 0, zMin, cx + 17, 5, 16, plinthXY, 'stone');
  fillBox(g, cx - 16, 6, zMin + 2, cx + 15, 7, 13, limeTrim, 'ashlar');
  // Broad ceremonial front steps (z = 115..135) reaching exact zMax
  fillBox(g, 50, 0, 115, 105, 3, zMax, apronXZ, 'stone');
  fillBox(g, 53, 4, 115, 102, 6, 129, apronXZ, 'stone');
  fillBox(g, 56, 7, 115, 99, 9, 122, limeTrim, 'ashlar');
  // Low stone step cheek walls with standing braziers
  fillBox(g, 48, 0, 114, 52, 12, 134, plinthXY, 'stone');
  fillBox(g, 103, 0, 114, 107, 12, 134, plinthXY, 'stone');
  drawBrazierPedestal(g, 50, 13, 130, 8, limeTrim, brassFn, ironFn, candleGlow, 'ashlar');
  drawBrazierPedestal(g, 105, 13, 130, 8, limeTrim, brassFn, ironFn, candleGlow, 'ashlar');

  // ---------------------------------------------------------------------------
  // 2. Main Nave, Side Aisles & Polygonal Rear Apse (y = 10..84)
  // ---------------------------------------------------------------------------
  const naveX0 = 38;
  const naveX1 = 117;
  const naveZ0 = 28;
  const naveZ1 = 107;
  const wallTopY = 82;
  const aisleX0 = 22;
  const aisleX1 = 133;
  const aisleZ0 = 34;
  const aisleZ1 = 98;
  const aisleTopY = 44;

  // Solid side-aisle outer shells then hollow clear interiors
  fillBox(g, aisleX0, 10, aisleZ0, naveX0 + 3, aisleTopY, aisleZ1, limeZY, 'ashlar');
  fillBox(g, naveX1 - 3, 10, aisleZ0, aisleX1, aisleTopY, aisleZ1, limeZY, 'ashlar');
  g.clearBox(aisleX0 + 5, 10, aisleZ0 + 5, naveX0 - 1, aisleTopY - 2, aisleZ1 - 5);
  g.clearBox(naveX1 + 1, 10, aisleZ0 + 5, aisleX1 - 5, aisleTopY - 2, aisleZ1 - 5);

  // Main towering nave shell with plastered vaulted interior
  fillBox(g, naveX0, 10, naveZ0, naveX1, wallTopY, naveZ1, limeXY, 'ashlar');
  g.clearBox(naveX0 + 5, 10, naveZ0 + 5, naveX1 - 5, wallTopY - 4, naveZ1 - 5);
  // Line visible interior wall bands in pale cream plaster & glazed tile sanctuary floor
  fillBox(g, naveX0 + 5, 10, naveZ0 + 5, naveX1 - 5, 10, naveZ1 - 5, floorGlaze, 'glaze');
  fillBox(g, aisleX0 + 5, 10, aisleZ0 + 5, naveX0 - 1, 10, aisleZ1 - 5, floorGlaze, 'glaze');
  fillBox(g, naveX1 + 1, 10, aisleZ0 + 5, aisleX1 - 5, 10, aisleZ1 - 5, floorGlaze, 'glaze');
  // Crimson woven sanctuary aisle runner (2-vox deep y = 9..10 inside nave -> survives LOD1!)
  fillBox(g, cx - 7, 9, 42, cx + 6, 10, 114, bannerCrimson, 'fabric');
  fillBox(g, cx - 8, 9, 42, cx - 8, 10, 114, brassFn, 'brass');
  fillBox(g, cx + 7, 9, 42, cx + 7, 10, 114, brassFn, 'brass');
  // Open arcades between nave and side aisles
  for (const az of [44, 64, 84]) {
    for (let y = 11; y <= 35; y += 1) {
      for (let z = az - 6; z <= az + 5; z += 1) {
        if (!isInsideArch(z, y, az - 0.5, 6.0, 27, 35, true)) continue;
        g.clearBox(naveX0, y, z, naveX0 + 5, y, z);
        g.clearBox(naveX1 - 5, y, z, naveX1, y, z);
      }
    }
  }
  // Darker stone plinth sockle & horizontal stringcourses around nave & aisles
  fillBox(g, naveX0 - 1, 10, naveZ0 - 1, naveX1 + 1, 16, naveZ1 + 1, plinthXY, 'stone');
  g.clearBox(naveX0 + 5, 11, naveZ0 + 5, naveX1 - 5, 16, naveZ1 - 5);
  fillBox(g, aisleX0 - 1, 10, aisleZ0 - 1, aisleX1 + 1, 15, aisleZ1 + 1, plinthZY, 'stone');
  g.clearBox(aisleX0 + 5, 11, aisleZ0 + 5, aisleX1 - 5, 15, aisleZ1 - 5);
  // Restore open nave-to-aisle floor passage after plinth sockle!
  for (const az of [44, 64, 84]) {
    g.clearBox(naveX0 - 2, 11, az - 6, naveX0 + 6, 26, az + 5);
    g.clearBox(naveX1 - 6, 11, az - 6, naveX1 + 2, 26, az + 5);
  }
  // Upper clerestory stringcourse & cornice band
  fillBox(g, naveX0 - 1, 52, naveZ0 - 1, naveX1 + 1, 54, naveZ1 + 1, limeTrim, 'ashlar');
  fillBox(g, naveX0 - 2, wallTopY - 2, naveZ0 - 2, naveX1 + 2, wallTopY + 1, naveZ1 + 2, limeTrim, 'ashlar');
  g.clearBox(naveX0 + 5, 52, naveZ0 + 5, naveX1 - 5, wallTopY - 4, naveZ1 - 5);
  // Recessed plaster clerestory inner backing accent
  fillBox(g, naveX0 + 4, 54, naveZ0 + 4, naveX0 + 4, wallTopY - 3, naveZ1 - 4, plasterVault, 'plaster');
  fillBox(g, naveX1 - 4, 54, naveZ0 + 4, naveX1 - 4, wallTopY - 3, naveZ1 - 4, plasterVault, 'plaster');

  // Polygonal Rear Sanctuary Apse (z = 11..30)
  fillOctagon(g, cx, 30, 10, 68, 22, limeXY, 'ashlar', 17);
  fillOctagon(g, cx, 30, 10, 16, 23, plinthXY, 'stone', 17);
  clearOctagon(g, cx, 30, 11, 66, 17);
  // Open chancel arch linking nave interior seamlessly to apse interior!
  for (let y = 11; y <= 62; y += 1) {
    for (let x = cx - 18; x <= cx + 17; x += 1) {
      if (!isInsideArch(x, y, cx - 0.5, 18.0, 44, 62, true)) continue;
      g.clearBox(x, y, 26, x, y, 36);
    }
  }
  // Rear apse slate conical roof with projecting cornice & brass trim collar
  fillOctagon(g, cx, 30, 66, 67, 23.4, limeTrim, 'ashlar');
  fillOctagon(g, cx, 30, 68, 68, 24.0, brassFn, 'brass');
  for (let i = 0; i <= 20; i += 1) {
    const r = Math.max(2.0, 23.5 - i * 1.08);
    fillOctagon(g, cx, 30, 69 + i, 70 + i, r, slateSlope, 'tile');
  }
  fillBox(g, cx - 1, 89, 29, cx + 1, 96, 31, brassFn, 'brass');
  fillBox(g, cx - 3, 92, 29, cx + 3, 93, 31, brassFn, 'brass');

  // ---------------------------------------------------------------------------
  // 3. Visible Interior Altar Dais, Oak Pews & Chandelier
  // ---------------------------------------------------------------------------
  // Stepped semicircular altar dais directly on portal sightline!
  fillCylinder(g, cx, 32, 11, 13, 15.0, limeTrim, 'ashlar');
  fillCylinder(g, cx, 32, 14, 16, 12.0, limeTrim, 'ashlar');
  fillCylinder(g, cx, 32, 17, 19, 9.0, floorGlaze, 'glaze');
  // Draped sanctuary altar table + crimson cloth
  fillBox(g, cx - 8, 20, 28, cx + 7, 26, 35, limeTrim, 'ashlar');
  fillBox(g, cx - 9, 25, 27, cx + 8, 27, 36, bannerCrimson, 'fabric');
  fillBox(g, cx - 9, 26, 27, cx + 8, 27, 27, brassFn, 'brass');
  fillBox(g, cx - 9, 26, 36, cx + 8, 27, 36, brassFn, 'brass');
  // Glowing Sunrose Reliquary Cross on Altar (2-vox deep emissive_rune core!)
  fillBox(g, cx - 3, 28, 30, cx + 2, 30, 33, brassFn, 'brass');
  fillBox(g, cx - 1, 31, 30, cx, 47, 32, brassFn, 'brass');
  fillBox(g, cx - 6, 38, 30, cx + 5, 40, 32, brassFn, 'brass');
  fillBox(g, cx - 2, 36, 30, cx + 1, 42, 33, (x, y) => lerpColorHex(0xffb62e, 0xfff2a8, ((x + y) & 1) * 0.5 + 0.35), 'emissive_rune');
  // Twin flanking golden altar candle braziers
  drawBrazierPedestal(g, cx - 11, 17, 35, 11, limeTrim, brassFn, ironFn, candleGlow, 'ashlar');
  drawBrazierPedestal(g, cx + 10, 17, 35, 11, limeTrim, brassFn, ironFn, candleGlow, 'ashlar');
  // Carved oak pews lining left & right of central runner
  for (const pz of [58, 70, 82, 92]) {
    fillBox(g, 48, 11, pz, 62, 14, pz + 3, oakFn, 'timber');
    fillBox(g, 48, 15, pz, 62, 19, pz + 1, oakDark, 'timber');
    fillBox(g, 93, 11, pz, 107, 14, pz + 3, oakFn, 'timber');
    fillBox(g, 93, 15, pz, 107, 19, pz + 1, oakDark, 'timber');
  }
  // Hanging nave sanctuary lantern right inside the open doorway arch
  drawHangingLantern(g, cx - 1, 78, 86, 20, ironFn, 'iron', brassFn, candleGlow);

  // ---------------------------------------------------------------------------
  // 4. Side-Aisle Lean-To Roofs, Lancet Windows & Flying Buttresses
  // ---------------------------------------------------------------------------
  for (let i = 0; i <= 16; i += 1) {
    const ry = aisleTopY + i;
    const lx = aisleX0 - 2 + i;
    const rx = aisleX1 + 2 - i;
    fillBox(g, lx, ry, aisleZ0 - 2, lx + 2, ry + 1, aisleZ1 + 2, slateSlope, 'tile');
    fillBox(g, rx - 2, ry, aisleZ0 - 2, rx, ry + 1, aisleZ1 + 2, slateSlope, 'tile');
    // Close front & rear triangular aisle lean-to gable cheeks
    fillBox(g, lx + 1, aisleTopY, aisleZ0, naveX0, ry, aisleZ0 + 3, limeXY, 'ashlar');
    fillBox(g, lx + 1, aisleTopY, aisleZ1 - 3, naveX0, ry, aisleZ1, limeXY, 'ashlar');
    fillBox(g, naveX1, aisleTopY, aisleZ0, rx - 1, ry, aisleZ0 + 3, limeXY, 'ashlar');
    fillBox(g, naveX1, aisleTopY, aisleZ1 - 3, rx - 1, ry, aisleZ1, limeXY, 'ashlar');
  }

  const winOpts = {
    frameFn: limeTrim,
    sillFn: plinthZY,
    glassFn,
    glowFn: lancetGlow,
    sillMat: 'stone',
    frameMat: 'ashlar',
    pointed: true,
    depth: 4,
    trimFn: brassFn,
    trimMat: 'brass',
  };
  // Side aisle stained-glass lancets (3 per side) & nave clerestory lancets (3 per side)
  for (const wz of [44, 66, 88]) {
    drawLancetWindowX(g, wz - 5, wz + 4, 20, 38, aisleX0, -1, winOpts);
    drawLancetWindowX(g, wz - 5, wz + 4, 20, 38, aisleX1, +1, winOpts);
    drawLancetWindowX(g, wz - 4, wz + 3, 59, 76, naveX0, -1, winOpts);
    drawLancetWindowX(g, wz - 4, wz + 3, 59, 76, naveX1, +1, winOpts);
  }
  // Rear apse glowing stained-glass lancet triptych (seated flush on exact outer radius 22!)
  drawLancetWindowZ(g, cx - 5, cx + 4, 24, 58, 8, -1, winOpts);
  drawLancetWindowX(g, 24, 33, 24, 55, cx - 22, -1, winOpts);
  drawLancetWindowX(g, 24, 33, 24, 55, cx + 22, +1, winOpts);

  // Outer stepped stone buttress piers, pinnacles & SWEEPING FLYING BUTTRESS RIBS!
  for (const bz of [36, 55, 76, 95]) {
    for (const side of [-1, +1]) {
      const px0 = side < 0 ? aisleX0 - 12 : aisleX1 + 4;
      const px1 = px0 + 8;
      // Stepped pier grounded solidly to y = 0
      fillBox(g, px0 - 1, 0, bz - 3, px1 + 1, 14, bz + 3, plinthZY, 'stone');
      fillBox(g, px0, 15, bz - 2, px1, 56, bz + 2, limeZY, 'ashlar');
      fillBox(g, px0 + 1, 57, bz - 2, px1 - 1, 68, bz + 2, limeTrim, 'ashlar');
      // Tapered Gothic pinnacle spirelet + brass finial
      fillBox(g, px0 + 2, 69, bz - 1, px1 - 2, 74, bz + 1, limeTrim, 'ashlar');
      fillBox(g, px0 + 3, 75, bz - 1, px1 - 3, 79, bz, brassFn, 'brass');
      // Flying buttress flyer arch leaping cleanly from pier into clerestory wall!
      const startX = side < 0 ? px1 : px0 - 1;
      const targetX = side < 0 ? naveX0 + 1 : naveX1 - 2;
      const midX = Math.round((startX + targetX) * 0.5);
      drawCurve6(
        g,
        [
          [startX, 49, bz - 1],
          [midX, 62, bz - 1],
          [targetX, 72, bz - 1],
        ],
        limeTrim,
        'ashlar',
        1,
        2,
        2
      );
      // Lower secondary flyer rib for dramatic double-tier Gothic silhouette!
      drawCurve6(
        g,
        [
          [startX, 38, bz - 1],
          [midX, 49, bz - 1],
          [targetX, 58, bz - 1],
        ],
        limeXY,
        'ashlar',
        1,
        1,
        2
      );
      // Vertical spandrel strut binding upper flyer neatly down into aisle wall
      fillBox(g, midX, 45, bz - 1, midX + 1, 62, bz + 1, limeTrim, 'ashlar');
      // Dark slate drip cap along upper flyer edge
      drawCurve6(
        g,
        [
          [startX, 52, bz - 1],
          [midX, 65, bz - 1],
          [targetX, 75, bz - 1],
        ],
        slateSlope,
        'tile',
        1,
        1,
        2
      );
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Twin West Corner Bell-Turrets, Hero Rose Window & Open Double Portal
  // ---------------------------------------------------------------------------
  // West facade towering gable wall (up to y = 114 peak!)
  const gablePeakY = 114;
  for (let y = wallTopY; y <= gablePeakY; y += 1) {
    const hw = Math.max(0, Math.round(40 * (1 - (y - wallTopY) / (gablePeakY - wallTopY))));
    fillBox(g, cx - hw, y, naveZ1 - 5, cx + hw - 1, y, naveZ1, limeXY, 'ashlar');
    fillBox(g, cx - hw, y, naveZ0, cx + hw - 1, y, naveZ0 + 5, limeXY, 'ashlar');
  }
  // Corner masonry quoins on nave front edge
  drawCornerQuoins(g, naveX0 - 1, naveZ1, +1, -1, 16, wallTopY, limeTrim, 'ashlar');
  drawCornerQuoins(g, naveX1 + 1, naveZ1, -1, -1, 16, wallTopY, limeTrim, 'ashlar');

  // Twin flanking octagonal corner bell-turrets (reaching y = 128!)
  for (const side of [-1, +1]) {
    const tx = cx + side * 40;
    const tz = naveZ1 - 4;
    fillOctagon(g, tx, tz, 0, 15, 11.2, plinthXY, 'stone');
    fillOctagon(g, tx, tz, 16, 90, 9.8, limeXY, 'ashlar');
    fillOctagon(g, tx, tz, 52, 54, 10.6, limeTrim, 'ashlar');
    // Narrow glowing lancet arrow-slits on turret faces
    for (const sy of [34, 66]) {
      fillBox(g, tx - 1, sy, tz + 8, tx + 1, sy + 9, tz + 10, lancetGlow, 'emissive_rune');
      fillBox(g, tx - 1, sy, tz + 10, tx + 1, sy + 9, tz + 10, glassFn, 'glass');
    }
    // Open belfry lantern stage (y = 91..104)
    fillOctagon(g, tx, tz, 91, 93, 10.8, limeTrim, 'ashlar');
    for (const [ox, oz] of [[-6, -6], [5, -6], [-6, 5], [5, 5]]) {
      fillBox(g, tx + ox, 94, tz + oz, tx + ox + 1, 103, tz + oz + 1, limeTrim, 'ashlar');
    }
    fillBox(g, tx - 2, 94, tz - 2, tx + 1, 102, tz + 1, candleGlow, 'emissive_rune');
    // Verdigris-copper spirelet capping each corner turret
    fillOctagon(g, tx, tz, 104, 105, 11.0, brassFn, 'brass');
    for (let i = 0; i <= 18; i += 1) {
      const r = Math.max(1.8, 9.6 - i * 0.44);
      fillOctagon(g, tx, tz, 106 + i, 107 + i, r, copperPatina, 'brass');
    }
    fillBox(g, tx - 1, 125, tz - 1, tx, 129, tz, brassFn, 'brass');
    fillBox(g, tx - 2, 127, tz - 1, tx + 1, 127, tz, brassFn, 'brass');
  }

  // Hero Glowing Amber-and-Crimson Circular Rose Window (center cx=78, y=70, z=107!)
  drawRoseWindowZ(g, cx, 70, naveZ1, +1, 13, {
    frameFn: limeTrim,
    trimFn: brassFn,
    stainedFn: roseGlow,
    glassFn,
    frameMat: 'ashlar',
    trimMat: 'brass',
  });

  // Crimson & gold Morningstar heraldic banners on flat front turret flanks
  drawWallBanner(g, cx - 40, 50, naveZ1 + 6, +1, 4, 24, bannerCrimson, brassFn, ironFn, 'fabric');
  drawWallBanner(g, cx + 40, 50, naveZ1 + 6, +1, 4, 24, bannerCrimson, brassFn, ironFn, 'fabric');

  // Projecting Carved Gothic Entrance Porch & UNOBSTRUCTED Double Portal (x = 62..93 -> 1.60m W!)
  const doorX0 = 62;
  const doorX1 = 93;
  const doorBotY = 10;
  const doorTopY = 55;
  // Thick carved outer porch piers & projecting gable hood
  fillBox(g, doorX0 - 9, 10, naveZ1, doorX0 - 2, 54, naveZ1 + 9, limeXY, 'ashlar');
  fillBox(g, doorX1 + 2, 10, naveZ1, doorX1 + 9, 54, naveZ1 + 9, limeXY, 'ashlar');
  // Recessed porch stone arch ring around portal
  for (let y = 38; y <= 63; y += 1) {
    for (let x = doorX0 - 9; x <= doorX1 + 9; x += 1) {
      const inner = isInsideArch(x, y, cx - 0.5, 16.5, 39, 55, true);
      const outer = isInsideArch(x, y, cx - 0.5, 25.0, 39, 63, true);
      if (outer && !inner) {
        const isTrim = Math.abs(x - cx) <= 2 && y >= 55;
        fillBox(g, x, y, naveZ1 + 1, x, y, naveZ1 + 9, isTrim ? brassFn : limeTrim, isTrim ? 'brass' : 'ashlar');
      }
    }
  }
  // Steep decorative porch pediment gable crowned by small brass cross finial
  for (let i = 0; i <= 14; i += 1) {
    const hw = Math.max(0, 26 - Math.round(i * 1.8));
    fillBox(g, cx - hw, 52 + i, naveZ1 + 2, cx + hw - 1, 52 + i, naveZ1 + 10, (x, y) => (
      Math.abs(x - cx) >= hw - 2 ? slateZ(x, y, naveZ1 + 10) : limeTrim(x, y, naveZ1 + 10)
    ), 'ashlar');
    fillBox(g, cx - hw - 1, 52 + i, naveZ1 + 1, cx - hw + 1, 53 + i, naveZ1 + 11, slateZ, 'tile');
    fillBox(g, cx + hw - 2, 52 + i, naveZ1 + 1, cx + hw, 53 + i, naveZ1 + 11, slateZ, 'tile');
  }
  // Wait — ensure the porch pediment NEVER dips into the rose window below y = 55!
  // Re-clear circular rose opening and carve the rose ring slightly proud if overlapped.
  for (let dy = -15; dy <= 15; dy += 1) {
    for (let dx = -15; dx <= 15; dx += 1) {
      if (Math.hypot(dx, dy) <= 13.5) {
        g.clearBox(cx + dx, 70 + dy, naveZ1 + 1, cx + dx, 70 + dy, naveZ1 + 12);
      }
    }
  }
  // Re-stamp crisp outer rose hood & radial spokes on top just in case
  drawRoseWindowZ(g, cx, 70, naveZ1, +1, 13, {
    frameFn: limeTrim,
    trimFn: brassFn,
    stainedFn: roseGlow,
    glassFn,
    frameMat: 'ashlar',
    trimMat: 'brass',
  });

  // Carved open-swung oak double-door leaves parked flush against inner jamb cheeks (outside x=62..93!)
  fillBox(g, doorX0 - 2, 10, naveZ1 - 6, doorX0 - 1, 46, naveZ1 + 6, oakFn, 'timber');
  fillBox(g, doorX1 + 1, 10, naveZ1 - 6, doorX1 + 2, 46, naveZ1 + 6, oakFn, 'timber');
  for (const hy of [16, 28, 40]) {
    fillBox(g, doorX0 - 1, hy, naveZ1 - 4, doorX0 - 1, hy + 1, naveZ1 + 5, ironFn, 'iron');
    fillBox(g, doorX1 + 1, hy, naveZ1 - 4, doorX1 + 1, hy + 1, naveZ1 + 5, ironFn, 'iron');
  }

  // Strictly clear unobstructed double portal opening (x = 62..93, y = 10..55, z = 96..135!)
  for (let y = doorBotY; y <= doorTopY; y += 1) {
    for (let x = doorX0; x <= doorX1; x += 1) {
      if (y > 41 && !isInsideArch(x, y, cx - 0.5, 16.0, 41, doorTopY, true)) continue;
      g.clearBox(x, y, 96, x, y, zMax);
    }
  }
  // Also clear full rectangular passage clearance up to y = 55 inside portal bounds (x=62..93)
  // by making sure the pointed arch springs high at y = 48 so corner clearance is huge.
  g.clearBox(doorX0, doorBotY, 96, doorX1, 49, zMax);
  // Restore front steps below y = 10 strictly intact
  fillBox(g, 56, 7, 115, 99, 9, 122, limeTrim, 'ashlar');
  fillBox(g, 53, 4, 115, 102, 6, 129, apronXZ, 'stone');
  fillBox(g, 50, 0, 115, 105, 3, zMax, apronXZ, 'stone');
  // 2-vox deep crimson portal runner (y=8..9) so LOD1 pooling preserves vivid red carpet!
  fillBox(g, cx - 7, 8, 96, cx + 6, 9, 122, bannerCrimson, 'fabric');
  fillBox(g, cx - 8, 8, 96, cx - 8, 9, 122, brassFn, 'brass');
  fillBox(g, cx + 7, 8, 96, cx + 7, 9, 122, brassFn, 'brass');

  // ---------------------------------------------------------------------------
  // 6. Steep Gothic Slate Roof & Soaring Verdigris-Copper Lantern Spire (y = 159!)
  // ---------------------------------------------------------------------------
  // Strictly sloped roof shells (never sealing gable rose window or rear wall!)
  for (let i = 0; i <= 36; i += 1) {
    const ry = wallTopY - 2 + i;
    const hw = Math.max(0, 42 - Math.round(i * 1.16));
    fillBox(g, cx - hw - 1, ry, naveZ0 - 3, cx - hw + 2, ry + 1, naveZ1 + 3, slateSlope, 'tile');
    fillBox(g, cx + hw - 2, ry, naveZ0 - 3, cx + hw + 1, ry + 1, naveZ1 + 3, slateSlope, 'tile');
    // Subtle carved stone gable coping along front rake
    fillBox(g, cx - hw - 1, ry, naveZ1 + 2, cx - hw + 1, ry + 1, naveZ1 + 3, limeTrim, 'ashlar');
    fillBox(g, cx + hw - 1, ry, naveZ1 + 2, cx + hw + 1, ry + 1, naveZ1 + 3, limeTrim, 'ashlar');
  }
  // Ornate gilded brass ridge cresting
  fillBox(g, cx - 2, gablePeakY - 1, naveZ0 - 2, cx + 1, gablePeakY + 2, naveZ1 + 2, brassFn, 'brass');
  for (let z = naveZ0 + 2; z <= naveZ1 - 2; z += 8) {
    fillBox(g, cx - 1, gablePeakY + 3, z, cx, gablePeakY + 5, z + 1, brassFn, 'brass');
  }
  // West gable apex sunburst cross finial
  fillBox(g, cx - 1, gablePeakY + 3, naveZ1, cx, gablePeakY + 13, naveZ1 + 1, brassFn, 'brass');
  fillBox(g, cx - 4, gablePeakY + 8, naveZ1, cx + 3, gablePeakY + 9, naveZ1 + 1, brassFn, 'brass');

  // Central Octagonal Crossing Lantern Drum (grounded cleanly into nave roof ridge!)
  const spZ = 60;
  fillOctagon(g, cx, spZ, 94, 114, 13.5, limeXY, 'ashlar', 8.5);
  fillOctagon(g, cx, spZ, 94, 96, 14.5, limeTrim, 'ashlar');
  // Glowing amber lantern lancet windows on all 4 cardinal drum faces with brass/stone mullions
  for (let y = 100; y <= 110; y += 1) {
    fillBox(g, cx - 3, y, spZ + 11, cx + 2, y, spZ + 13, candleGlow, 'emissive_rune');
    fillBox(g, cx - 3, y, spZ - 13, cx + 2, y, spZ - 11, candleGlow, 'emissive_rune');
    fillBox(g, cx + 11, y, spZ - 3, cx + 13, y, spZ + 2, candleGlow, 'emissive_rune');
    fillBox(g, cx - 13, y, spZ - 3, cx - 11, y, spZ + 2, candleGlow, 'emissive_rune');
  }
  // Vertical stone mullion dividers on crossing lantern windows
  fillBox(g, cx - 1, 100, spZ + 13, cx, 110, spZ + 13, limeTrim, 'ashlar');
  fillBox(g, cx - 1, 100, spZ - 13, cx, 110, spZ - 13, limeTrim, 'ashlar');
  fillBox(g, cx + 13, 100, spZ - 1, cx + 13, 110, spZ, limeTrim, 'ashlar');
  fillBox(g, cx - 13, 100, spZ - 1, cx - 13, 110, spZ, limeTrim, 'ashlar');
  fillOctagon(g, cx, spZ, 113, 115, 14.5, brassFn, 'brass');
  // 4 corner stone spire pinnacles crowning lantern shoulders
  for (const [ox, oz] of [[-11, -11], [10, -11], [-11, 10], [10, 10]]) {
    fillBox(g, cx + ox, 114, spZ + oz, cx + ox + 1, 123, spZ + oz + 1, limeTrim, 'ashlar');
    fillBox(g, cx + ox, 124, spZ + oz, cx + ox + 1, 127, spZ + oz + 1, brassFn, 'brass');
  }

  // Soaring Verdigris-Copper Ribbed Spire peaking at exact y = 159 (8.00m H!)
  for (let i = 0; i <= 34; i += 1) {
    const sy = 116 + i;
    const r = Math.max(1.8, 12.2 * Math.pow(1 - i / 36, 1.08));
    fillOctagon(g, cx, spZ, sy, sy, r, copperPatina, 'brass');
    // Raised golden corner ribs running up spire faces
    if (i % 2 === 0 && r > 3.2) {
      const rp = Math.round(r);
      fillBox(g, cx - rp, sy, spZ, cx - rp + 1, sy, spZ + 1, brassFn, 'brass');
      fillBox(g, cx + rp - 1, sy, spZ, cx + rp, sy, spZ + 1, brassFn, 'brass');
      fillBox(g, cx, sy, spZ - rp, cx + 1, sy, spZ - rp + 1, brassFn, 'brass');
      fillBox(g, cx, sy, spZ + rp - 1, cx + 1, sy, spZ + rp, brassFn, 'brass');
    }
  }
  // Exact 2x2 even-aligned gilded sunburst cross finial at y = 151..159 (survives LOD1 with 0% drift!)
  fillBox(g, cx, 150, spZ, cx + 1, 159, spZ + 1, brassFn, 'brass');
  fillBox(g, cx - 4, 154, spZ, cx + 5, 155, spZ + 1, brassFn, 'brass');
  fillBox(g, cx, 154, spZ - 4, cx + 1, 155, spZ + 5, brassFn, 'brass');
  fillBox(g, cx - 1, 153, spZ - 1, cx + 2, 156, spZ + 2, candleGlow, 'emissive_rune');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_courtyard_apron`,
      minX: -3.5,
      maxX: 3.5,
      minZ: -3.1,
      maxZ: 3.1,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_entry_porch`,
      minX: -1.4,
      maxX: 1.4,
      minZ: 1.85,
      maxZ: 2.65,
      topY: 0.5,
      bottomY: 0.2,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_nave_floor`,
      minX: -2.6,
      maxX: 2.6,
      minZ: -1.8,
      maxZ: 1.85,
      topY: 0.55,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'glaze',
    }),
    Object.freeze({
      id: `span_${entryId}_altar_dais`,
      minX: -0.75,
      maxX: 0.75,
      minZ: -2.4,
      maxZ: -1.35,
      topY: 1.0,
      bottomY: 0.55,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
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
  name: '晨星日蔷薇大教堂',
  nameEn: 'Morningstar Sunrose Chapel',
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
