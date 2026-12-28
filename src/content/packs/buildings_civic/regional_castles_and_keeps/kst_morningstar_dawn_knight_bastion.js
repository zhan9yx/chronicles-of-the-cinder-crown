/**
 * @file src/content/packs/buildings_civic/regional_castles_and_keeps/kst_morningstar_dawn_knight_bastion.js
 * Morningstar Dawn Knight Bastion (`wildflower_meadow`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (7.00m W x 7.40m H x 6.40m D -> 140 x 148 x 128 vox):
 * - Cream-limestone & battered cobble knight's bastion courtyard with wildflower plinth beds
 * - Four machicolated corner drum turrets crowned in royal-blue conical tile spires,
 *   gilded brass finials, and fluttering crimson silk war pennants
 * - Monumental projecting barbican gatehouse framing an honest unobstructed arched
 *   portal (1.40m clear width x 2.00m clear height), raised iron portcullis tips tucked above,
 *   open oak gate leaves, gilded sunburst emblem, and hanging crimson war-banners
 * - Steep royal-blue keep gable roof with central open lantern belfry spire reaching 7.40m,
 *   deeply recessed warm-lit hall lancet windows across all four elevations, rear buttresses,
 *   and stone chimney stack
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
  drawArrowSlit,
  drawBeam6,
  drawHangingBanner,
  drawLancetWindow,
  drawMachicolatedDrumCrown,
  drawRectBattlements,
  drawWallSconce,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishCastleHandle,
  hash2,
  hash3,
  makeToneNoise,
  pinFootprintBounds,
  tintHeight,
} from './castle_helpers.js';

export const entryId = 'kst_morningstar_dawn_knight_bastion';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const CANONICAL_SUB_BIOME_ID = 'dawncrest_alluvial_farmland';
export const ATLAS_BELT_ID = 'windward_meadows';
export const POLITY_ID = 'kingdom_morningstar';
export const DOOR_CLEAR_WIDTH_M = 1.4; // 28 vox unobstructed arched barbican portal (X = 60..87)
export const DOOR_CLEAR_HEIGHT_M = 2.0; // 40 vox clear height (Y = 6..45)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'brass',
  'iron',
  'glass',
  'fabric',
  'silk',
  'foliage',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function drawConicalBlueSpire(g, cx, cz, yBase, height, baseR, tileFn, brassFn, silkFn, flagDir = 1) {
  for (let dy = 0; dy <= height; dy += 1) {
    const t = dy / height;
    const r = Math.max(0.6, baseR * Math.pow(1.0 - t, 1.08) + (t < 0.14 ? (0.14 - t) * 5.0 : 0));
    const y = yBase + dy;
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        // Hollow interior cavity for clean sculpting while keeping shell 2-vox thick
        if (d < r - 2.3 && dy < height - 4) continue;
        const px = cx + dx;
        const pz = cz + dz;
        if (!g.inBounds(px, y, pz)) continue;
        const isCourseBand = (dy % 5 === 0) && d > r - 1.1;
        const col = isCourseBand ? shadeColorHex(tileFn(px, y, pz), 0.85) : tileFn(px, y, pz);
        g.set(px, y, pz, col, 'tile');
      }
    }
  }
  // Eave brass trim ring
  fillCylinder(g, cx, cz, yBase, yBase + 1, baseR + 0.5, brassFn, 'brass', baseR - 1.6);
  // Gilded brass finial collar + orb + spear (2-vox thick for LOD1 survival!)
  const fy = yBase + height;
  fillBox(g, cx - 1, fy - 1, cz - 1, cx + 1, fy + 1, cz + 1, brassFn, 'brass');
  fillBox(g, cx - 1, fy + 2, cz - 1, cx + 1, fy + 3, cz + 1, brassFn, 'brass');
  fillBox(g, cx, fy + 4, cz, cx + 1, fy + 9, cz + 1, brassFn, 'brass');
  // Fluttering crimson silk swallowtail pennant anchored directly onto mast
  for (let i = 0; i < 12; i += 1) {
    const px = cx + flagDir * (1 + i);
    const waveZ = cz + Math.round(Math.sin(i * 0.45) * 1.1);
    const halfH = i < 4 ? 2 : i < 9 ? 1 : 0;
    const isTrim = i === 0 || i === 5;
    fillBox(
      g,
      px,
      fy + 6 - halfH,
      waveZ,
      px,
      fy + 6 + halfH + (halfH === 0 ? 1 : 0),
      waveZ + 1,
      isTrim ? brassFn : silkFn,
      isTrim ? 'brass' : 'silk'
    );
  }
}

function buildGrid() {
  // Exact occupied bounds target: X = 4..143 (140 = 7.00m), Y = 0..147 (148 = 7.40m), Z = 4..131 (128 = 6.40m)
  const g = new VoxelCraftGrid(148, 156, 136, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 143;
  const zMin = 4;
  const zMax = 131;
  const cx = 74;
  const cz = 68;

  // Orthogonal Morningstar limestone & royal-blue painters (cleanly quantized for AO & compression)
  const plinthCobbleXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x87847c,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x57544d,
    variation: 0.08,
    seed: 1201,
  });
  const plinthStoneXY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0x7c7b75,
      plane: 'xy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0x4f4e48,
      variation: 0.08,
      seed: 1207,
    }),
    y, 0, 22, 0.80, 1.02
  );
  const plinthStoneZY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0x76756f,
      plane: 'zy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0x4c4b45,
      variation: 0.08,
      seed: 1213,
    }),
    y, 0, 22, 0.80, 1.02
  );
  const creamAshlarXY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0xeadec6,
      plane: 'xy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0xbcae93,
      variation: 0.06,
      seed: 1223,
    }),
    y, 6, 92, 0.88, 1.04
  );
  const creamAshlarZY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0xe3d6bc,
      plane: 'zy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0xb5a68c,
      variation: 0.06,
      seed: 1229,
    }),
    y, 6, 92, 0.88, 1.04
  );
  const creamAshlarXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xdfd1b5,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0xb1a288,
    variation: 0.05,
    seed: 1231,
  });
  const quoinCol = (x, y, z) => shadeColorHex(creamAshlarXY(x, y, z), Math.floor(y / 6) % 2 === 0 ? 0.90 : 1.05);
  const plasterXY = paint('plaster', 0xf2e7cf, { plane: 'xy', variance: 0.05 });
  const oakFn = paint('timber', 0x624026, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.07 });
  const royalBlueTile = (x, y, z) => {
    const course = Math.floor(y / 4);
    const scale = ((x >> 1) + (z >> 1) + (course % 2)) % 3;
    const h = hash2(x >> 2, (y >> 2) + (z >> 2), 1237);
    const base = h < 0.34 ? 0x1b3c72 : h < 0.72 ? 0x245096 : 0x2e64b4;
    return shadeColorHex(base, scale === 0 ? 0.86 : scale === 2 ? 1.07 : 0.96);
  };
  const dawnBrass = (x, y, z) => lerpColorHex(0xb88424, 0xf2d169, (Math.sin((x + y + z) * 0.22) * 0.5 + 0.5) * 0.75 + 0.2);
  const ironFn = paint('metal', 0x292f38, { variance: 0.06 });
  const crimsonFabric = (x, y, z) => shadeColorHex(0x8e1f30, hash3(x >> 2, y >> 2, z >> 2, 1249) > 0.5 ? 1.08 : 0.90);
  const goldStripe = (x, y, z) => lerpColorHex(0xd4a438, 0xf5dc80, hash2(x >> 1, y >> 1, 1259));
  const crimsonSilk = makeToneNoise(0x9a2034, 0xc83a4c, 1277, 1);
  const glassFn = (x, y, z) => lerpColorHex(0xc8a468, 0xffe4a0, hash2(x >> 1, y >> 1, 1283));
  const warmGlow = (x, y, z) => lerpColorHex(0xffae3c, 0xffef9f, hash3(x >> 1, y >> 1, z >> 1, 1289));
  const ivyLeaf = makeToneNoise(0x28562b, 0x4b873e, 1291, 1);
  const meadowBlossom = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 1297);
    if (h < 0.35) return 0xe8b946;
    if (h < 0.70) return 0xde8298;
    return 0xeef0e8;
  };

  // 1) Broad chamfered stone courtyard terrace (Y = 0..5) grounded cleanly across full bounds
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dxEdge = Math.min(x - xMin, xMax - x);
      const dzEdge = Math.min(z - zMin, zMax - z);
      const chamfer = dxEdge + dzEdge < 10;
      if (chamfer) continue;
      fillBox(g, x, 0, z, x, 3, z, z === zMin || z === zMax ? plinthStoneXY : plinthStoneZY, 'stone');
      if (dxEdge >= 2 && dzEdge >= 2) {
        fillBox(g, x, 4, z, x, 5, z, plinthCobbleXZ, 'stone');
      }
    }
  }
  // Cardinal ground-pin toes ensuring exact 7.00m x 6.40m bounds survive LOD1
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, plinthStoneXY, 'stone');

  // Front approach ceremonial steps (rising gently into barbican gate threshold)
  for (let step = 0; step < 3; step += 1) {
    const sz1 = zMax - step * 3;
    fillBox(g, cx - 22 + step * 2, step * 2, sz1 - 2, cx + 22 - step * 2, step * 2 + 1, sz1, creamAshlarXZ, 'ashlar');
  }
  // Low stone courtyard curb parapet flanking entrance walk
  for (const side of [-1, 1]) {
    const px = cx + side * 40;
    fillBox(g, px - 18, 5, zMax - 12, px + 18, 13, zMax - 9, plinthStoneXY, 'stone');
    fillBox(g, px - 19, 14, zMax - 13, px + 19, 15, zMax - 8, creamAshlarXZ, 'ashlar');
  }

  // 2) Main rectangular knight's keep core (X = 36..112, Z = 28..96, Y = 6..84)
  const kx0 = 36;
  const kx1 = 112;
  const kz0 = 28;
  const kz1 = 96;
  const keepWallY = 82;

  // Battered dark stone talus plinth wrapping base of keep
  for (let y = 5; y <= 18; y += 1) {
    const pad = Math.floor((18 - y) * 0.35);
    fillBox(g, kx0 - pad, y, kz0 - pad, kx1 + pad, y, kz0 + 4, plinthStoneXY, 'stone');
    fillBox(g, kx0 - pad, y, kz1 - 4, kx1 + pad, y, kz1 + pad, plinthStoneXY, 'stone');
    fillBox(g, kx0 - pad, y, kz0 - pad, kx0 + 4, y, kz1 + pad, plinthStoneZY, 'stone');
    fillBox(g, kx1 - 4, y, kz0 - pad, kx1 + pad, y, kz1 + pad, plinthStoneZY, 'stone');
  }

  // Main cream-limestone ashlar walls (hollow shell 6 vox thick for crisp deep apertures)
  fillBox(g, kx0, 18, kz0, kx1, keepWallY, kz0 + 5, creamAshlarXY, 'ashlar');
  fillBox(g, kx0, 18, kz1 - 5, kx1, keepWallY, kz1, creamAshlarXY, 'ashlar');
  fillBox(g, kx0, 18, kz0, kx0 + 5, keepWallY, kz1, creamAshlarZY, 'ashlar');
  fillBox(g, kx1 - 5, 18, kz0, kx1, keepWallY, kz1, creamAshlarZY, 'ashlar');
  // Recessed warm plaster blind-arch bays on upper floors for high architectural relief
  for (const bx of [50, 74, 98]) {
    fillBox(g, bx - 6, 52, kz1 - 5, bx + 6, 72, kz1 - 1, plasterXY, 'plaster');
    fillBox(g, bx - 6, 52, kz0 + 1, bx + 6, 72, kz0 + 5, plasterXY, 'plaster');
  }
  for (const bz of [48, 72]) {
    fillBox(g, kx0 + 1, 52, bz - 6, kx0 + 5, 72, bz + 6, plasterXY, 'plaster');
    fillBox(g, kx1 - 5, 52, bz - 6, kx1 - 1, 72, bz + 6, plasterXY, 'plaster');
  }

  // Horizontal stringcourse belt mouldings + floor slabs inside keep
  for (const sy of [26, 48, 74]) {
    fillBox(g, kx0 - 2, sy, kz0 - 2, kx1 + 2, sy + 2, kz1 + 2, creamAshlarXZ, 'ashlar');
    if (sy < 74) {
      g.clearBox(kx0 + 6, sy, kz0 + 6, kx1 - 6, sy + 1, kz1 - 6);
      fillBox(g, kx0 + 6, sy, kz0 + 6, kx1 - 6, sy, kz1 - 6, oakFn, 'timber');
    }
  }
  // Stepped corner buttress piers & alternating quoins
  for (const bx of [kx0 + 14, kx1 - 14]) {
    fillBox(g, bx - 3, 6, kz0 - 4, bx + 3, 50, kz0, creamAshlarXY, 'ashlar');
    fillBox(g, bx - 2, 51, kz0 - 2, bx + 2, 74, kz0, quoinCol, 'ashlar');
    fillBox(g, bx - 3, 6, kz1, bx + 3, 50, kz1 + 4, creamAshlarXY, 'ashlar');
    fillBox(g, bx - 2, 51, kz1, bx + 2, 74, kz1 + 2, quoinCol, 'ashlar');
  }
  for (const bz of [48, 74]) {
    fillBox(g, kx0 - 4, 6, bz - 3, kx0, 50, bz + 3, creamAshlarZY, 'ashlar');
    fillBox(g, kx0 - 2, 51, bz - 2, kx0, 74, bz + 2, quoinCol, 'ashlar');
    fillBox(g, kx1, 6, bz - 3, kx1 + 4, 50, bz + 3, creamAshlarZY, 'ashlar');
    fillBox(g, kx1, 51, bz - 2, kx1 + 2, 74, bz + 2, quoinCol, 'ashlar');
  }

  // Keep parapet battlements with overhanging corbel table
  fillBox(g, kx0 - 2, keepWallY - 2, kz0 - 2, kx1 + 2, keepWallY, kz1 + 2, creamAshlarXZ, 'ashlar');
  drawRectBattlements(g, kx0 - 2, kx1 + 2, kz0 - 2, kz1 + 2, keepWallY + 1, 5, creamAshlarXY, creamAshlarXZ, 'ashlar', 'ashlar', 4, 4);

  // 3) Steep royal-blue pitched keep gable roof (east-west ridge, Y = 84..112)
  const roofY0 = 84;
  const roofH = 26;
  for (let dy = 0; dy <= roofH; dy += 1) {
    const zHalf = Math.round(33 * (1 - dy / roofH));
    const y = roofY0 + dy;
    // Left/right sloped blue tile shells (4 vox thick)
    fillBox(g, kx0 + 2, y, cz - 6 - zHalf, kx1 - 2, y, cz - 6 - Math.max(0, zHalf - 4), royalBlueTile, 'tile');
    fillBox(g, kx0 + 2, y, cz - 6 + Math.max(0, zHalf - 4), kx1 - 2, y, cz - 6 + zHalf, royalBlueTile, 'tile');
    // Recessed cream gable triangles at west & east ends
    fillBox(g, kx0 + 2, y, cz - 6 - zHalf + 2, kx0 + 5, y, cz - 6 + zHalf - 2, creamAshlarZY, 'ashlar');
    fillBox(g, kx1 - 5, y, cz - 6 - zHalf + 2, kx1 - 2, y, cz - 6 + zHalf - 2, creamAshlarZY, 'ashlar');
  }
  // Ornate brass roof ridge cresting
  fillBox(g, kx0 + 2, roofY0 + roofH + 1, cz - 7, kx1 - 2, roofY0 + roofH + 2, cz - 5, dawnBrass, 'brass');
  for (let rx = kx0 + 8; rx <= kx1 - 8; rx += 8) {
    fillBox(g, rx, roofY0 + roofH + 3, cz - 7, rx + 1, roofY0 + roofH + 5, cz - 5, dawnBrass, 'brass');
  }

  // Tall rear stone chimney stack piercing north slope cleanly with brass cowl
  fillBox(g, 92, 62, 34, 102, 114, 44, creamAshlarXY, 'ashlar');
  fillBox(g, 91, 115, 33, 103, 117, 45, plinthStoneXY, 'stone');
  g.clearBox(94, 115, 36, 100, 117, 42);
  fillBox(g, 93, 118, 35, 94, 121, 36, ironFn, 'iron');
  fillBox(g, 100, 118, 35, 101, 121, 36, ironFn, 'iron');
  fillBox(g, 93, 118, 42, 94, 121, 43, ironFn, 'iron');
  fillBox(g, 100, 118, 42, 101, 121, 43, ironFn, 'iron');
  fillBox(g, 92, 122, 34, 102, 123, 44, dawnBrass, 'brass');

  // 4) Central royal lantern-belfry spire crown rising to EXACT Y = 147 (7.40m!)
  const scz = cz - 6;
  fillCylinder(g, cx, scz, roofY0 + roofH - 4, roofY0 + roofH + 8, 9.2, creamAshlarXY, 'ashlar');
  fillCylinder(g, cx, scz, roofY0 + roofH + 9, roofY0 + roofH + 10, 10.6, dawnBrass, 'brass', 6.5);
  // Open arched lantern chamber with blazing golden beacon core
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const px = Math.round(cx + Math.cos(a) * 7.2);
    const pz = Math.round(scz + Math.sin(a) * 7.2);
    fillBox(g, px - 1, 121, pz - 1, px + 1, 130, pz + 1, creamAshlarXY, 'ashlar');
  }
  fillCylinder(g, cx, scz, 120, 121, 5.2, dawnBrass, 'brass');
  fillCylinder(g, cx, scz, 122, 128, 3.8, warmGlow, 'emissive_rune');
  fillCylinder(g, cx, scz, 129, 131, 9.8, dawnBrass, 'brass');
  // Royal blue cupola cap & gilded sunburst pinnacle pinned at Y = 147!
  for (let dy = 0; dy <= 10; dy += 1) {
    const r = Math.max(1.2, 8.6 * (1 - dy / 10.5));
    fillCylinder(g, cx, scz, 132 + dy, 132 + dy, r, royalBlueTile, 'tile');
  }
  fillBox(g, cx - 1, 142, scz - 1, cx + 1, 144, scz + 1, dawnBrass, 'brass');
  // Crisp sunburst finial rays (2-vox thick Z)
  fillBox(g, cx - 3, 145, scz - 1, cx + 3, 145, scz, dawnBrass, 'brass');
  fillBox(g, cx - 1, 144, scz - 1, cx + 1, 147, scz, dawnBrass, 'brass');
  fillBox(g, cx - 2, 144, scz - 1, cx + 2, 146, scz, dawnBrass, 'brass');

  // 5) Four flanking machicolated drum turrets with royal-blue conical spires
  const turrets = [
    { tx: 32, tz: 98, r: 15, hWall: 76, spireH: 38, dir: -1 },
    { tx: 116, tz: 98, r: 15, hWall: 76, spireH: 38, dir: 1 },
    { tx: 30, tz: 28, r: 14, hWall: 86, spireH: 40, dir: -1 },
    { tx: 118, tz: 28, r: 14, hWall: 86, spireH: 40, dir: 1 },
  ];
  for (const t of turrets) {
    // Battered stone base skirt
    for (let y = 4; y <= 18; y += 1) {
      const pad = Math.floor((18 - y) * 0.25);
      fillCylinder(g, t.tx, t.tz, y, y, t.r + pad, plinthStoneXY, 'stone');
    }
    fillCylinder(g, t.tx, t.tz, 18, t.hWall, t.r, creamAshlarXY, 'ashlar', t.r - 4.2);
    // Horizontal brass/stone accent bands
    fillCylinder(g, t.tx, t.tz, 40, 42, t.r + 0.9, creamAshlarXZ, 'ashlar', t.r - 1.5);
    fillCylinder(g, t.tx, t.tz, 60, 61, t.r + 0.7, creamAshlarXZ, 'ashlar', t.r - 1.5);
    // Machicolated stone crown
    drawMachicolatedDrumCrown(g, t.tx, t.tz, t.r, t.hWall, plinthStoneXY, creamAshlarXY, creamAshlarXZ, 'ashlar', 8, null);
    // Arrow slits around exterior turret flanks
    const sDirZ = t.tz > cz ? 1 : -1;
    drawArrowSlit(g, t.tx, 28, 39, t.tz + sDirZ * t.r, 'z', sDirZ, ironFn, 'iron', warmGlow);
    drawArrowSlit(g, t.tx, 48, 59, t.tz + sDirZ * t.r, 'z', sDirZ, ironFn, 'iron', warmGlow);
    const sDirX = t.tx < cx ? -1 : 1;
    drawArrowSlit(g, t.tz, 42, 54, t.tx + sDirX * t.r, 'x', sDirX, ironFn, 'iron', warmGlow);
    // Conical royal-blue spire roof rising inside crown parapet
    drawConicalBlueSpire(g, t.tx, t.tz, t.hWall + 4, t.spireH, t.r + 0.6, royalBlueTile, dawnBrass, crimsonSilk, t.dir);
  }

  // 6) Projecting Arched Barbican Gatehouse (X = 52..96, Z = 94..118, Y = 5..56)
  const gx0 = 52;
  const gx1 = 96;
  const gz0 = 94;
  const gz1 = 118;
  fillBox(g, gx0, 5, gz0, gx1, 56, gz1, creamAshlarXY, 'ashlar');
  // Battered dark stone flanks
  for (let y = 5; y <= 16; y += 1) {
    const pad = Math.floor((16 - y) * 0.28);
    fillBox(g, gx0 - pad, y, gz0, gx0 + 5, y, gz1 + pad, plinthStoneXY, 'stone');
    fillBox(g, gx1 - 5, y, gz0, gx1 + pad, y, gz1 + pad, plinthStoneXY, 'stone');
  }
  // Battlements on top of barbican gatehouse deck
  fillBox(g, gx0 - 1, 55, gz0, gx1 + 1, 57, gz1 + 1, creamAshlarXZ, 'ashlar');
  drawRectBattlements(g, gx0 - 1, gx1 + 1, gz0, gz1 + 1, 58, 5, creamAshlarXY, creamAshlarXZ, 'ashlar', 'ashlar', 4, 4);

  // Carve HONEST unobstructed arched barbican portal (X = 60..87 -> 28 vox = 1.40m wide, Y = 6..45 -> 2.00m tall!)
  g.clearBox(60, 6, 60, 87, 45, 126);
  // Graceful arched upper vault above Y = 34 (keeping full X = 60..87 clear up to Y = 45!)
  // Wait: to keep rectangular 60..87 x 6..45 strictly unobstructed, start arch curve ABOVE Y = 45!
  for (let dy = 0; dy <= 7; dy += 1) {
    const span = Math.round(13.5 * Math.sqrt(Math.max(0, 1 - (dy / 7.5) ** 2)));
    g.clearBox(cx - span, 46 + dy, gz0 - 6, cx + span, 46 + dy, gz1 + 4);
  }
  // Dressed limestone arch voussoirs framing strictly outside X=60..87 portal opening
  for (let a = 0; a <= 180; a += 4) {
    const rad = (a * Math.PI) / 180;
    const vx = Math.round(cx + Math.cos(rad) * 17.2);
    const vy = Math.round(46 + Math.sin(rad) * 9.0);
    if (vy <= 45 && vx >= 59 && vx <= 88) continue;
    fillBox(g, vx - 1, vy - 1, gz1, vx + 1, vy + 1, gz1 + 2, (a % 16 < 8) ? quoinCol : creamAshlarXY, 'ashlar');
  }
  // Final safety carve guaranteeing 100% honest unobstructed X=60..87 x Y=6..45 portal
  g.clearBox(60, 6, 90, 87, 45, 124);
  // Raised iron portcullis grille tucked safely ABOVE Y = 45 clear line!
  for (let px = 62; px <= 86; px += 4) {
    fillBox(g, px, 46, gz1 - 3, px + 1, 53, gz1 - 2, ironFn, 'iron');
  }
  fillBox(g, 60, 48, gz1 - 3, 87, 49, gz1 - 2, ironFn, 'iron');
  fillBox(g, 60, 52, gz1 - 3, 87, 53, gz1 - 2, ironFn, 'iron');
  // Open heavy studded oak double gate leaves folded flush inside jambs (outside X = 60..87)
  fillBox(g, 57, 6, 98, 59, 44, 113, oakFn, 'timber');
  fillBox(g, 88, 6, 98, 90, 44, 113, oakFn, 'timber');
  for (const hy of [14, 28, 40]) {
    fillBox(g, 59, hy, 98, 59, hy + 1, 113, ironFn, 'iron');
    fillBox(g, 88, hy, 98, 88, hy + 1, 113, ironFn, 'iron');
  }
  // Solid ground floor threshold running through portal into sunlit interior hall
  fillBox(g, 56, 0, 32, 92, 5, 122, plinthCobbleXZ, 'stone');
  // Gilded brass sunburst heraldic crest above barbican arch
  const syCrest = 62;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    drawBeam6(g, cx, syCrest, kz1, cx + Math.round(Math.cos(a) * 6), syCrest + Math.round(Math.sin(a) * 6), kz1 + 1, dawnBrass, 'brass', 1, 1, 0);
  }
  fillCylinder(g, cx, kz1 + 1, syCrest - 3, syCrest + 3, 3.0, dawnBrass, 'brass');
  fillBox(g, cx - 2, syCrest - 2, kz1 + 1, cx + 2, syCrest + 2, kz1 + 2, warmGlow, 'emissive_rune');

  // 7) Warm glowing recessed hall lancet windows across all 4 elevations
  // Front keep upper lancets (above barbican)
  drawLancetWindow(g, 52, 56, 70, kz1, 'z', 1, 3, creamAshlarXY, dawnBrass, glassFn, warmGlow);
  drawLancetWindow(g, 96, 56, 70, kz1, 'z', 1, 3, creamAshlarXY, dawnBrass, glassFn, warmGlow);
  // Side elevations (both West and East)
  for (const bz of [48, 72]) {
    drawLancetWindow(g, bz, 30, 44, kx0, 'x', -1, 3, creamAshlarZY, dawnBrass, glassFn, warmGlow);
    drawLancetWindow(g, bz, 54, 70, kx0, 'x', -1, 4, creamAshlarZY, dawnBrass, glassFn, warmGlow);
    drawLancetWindow(g, bz, 30, 44, kx1, 'x', 1, 3, creamAshlarZY, dawnBrass, glassFn, warmGlow);
    drawLancetWindow(g, bz, 54, 70, kx1, 'x', 1, 4, creamAshlarZY, dawnBrass, glassFn, warmGlow);
  }
  // Side upper gable heraldic sunburst lancets (elevates SIDE +/-X silhouette!)
  drawLancetWindow(g, cz - 6, 86, 98, kx0 + 2, 'x', -1, 3, creamAshlarZY, dawnBrass, glassFn, warmGlow);
  drawLancetWindow(g, cz - 6, 86, 98, kx1 - 2, 'x', 1, 3, creamAshlarZY, dawnBrass, glassFn, warmGlow);
  // Gilded circular gable boss ornaments framing attic lancets
  fillBox(g, kx0 + 1, 102, cz - 8, kx0 + 2, 105, cz - 4, dawnBrass, 'brass');
  fillBox(g, kx1 - 2, 102, cz - 8, kx1 - 1, 105, cz - 4, dawnBrass, 'brass');
  // Rear great hall lancets (rich heroic back elevation!)
  for (const bx of [54, 74, 94]) {
    drawLancetWindow(g, bx, 54, 70, kz0, 'z', -1, bx === 74 ? 5 : 3, creamAshlarXY, dawnBrass, glassFn, warmGlow);
  }
  // Recessed rear arched oak postern door relief
  fillBox(g, 66, 6, kz0 - 2, 82, 32, kz0 + 2, quoinCol, 'ashlar');
  fillBox(g, 69, 6, kz0 - 1, 79, 28, kz0 + 1, oakFn, 'timber');
  fillBox(g, 69, 14, kz0 - 1, 79, 15, kz0 - 1, ironFn, 'iron');
  fillBox(g, 69, 22, kz0 - 1, 79, 23, kz0 - 1, ironFn, 'iron');

  // 8) Crimson sunburst war-banners & warm gatehouse sconces
  drawHangingBanner(g, 54, 48, gz1, 'z', 1, 4, 24, crimsonFabric, goldStripe, dawnBrass, 'fabric');
  drawHangingBanner(g, 94, 48, gz1, 'z', 1, 4, 24, crimsonFabric, goldStripe, dawnBrass, 'fabric');
  drawHangingBanner(g, 50, 48, kz0, 'z', -1, 4, 20, crimsonFabric, goldStripe, dawnBrass, 'fabric');
  drawHangingBanner(g, 98, 48, kz0, 'z', -1, 4, 20, crimsonFabric, goldStripe, dawnBrass, 'fabric');
  drawWallSconce(g, 56, 22, gz1, 'z', 1, ironFn, dawnBrass, warmGlow);
  drawWallSconce(g, 91, 22, gz1, 'z', 1, ironFn, dawnBrass, warmGlow);
  drawWallSconce(g, 64, 16, kz0, 'z', -1, ironFn, dawnBrass, warmGlow);
  drawWallSconce(g, 83, 16, kz0, 'z', -1, ironFn, dawnBrass, warmGlow);

  // 9) Meadow edge greenery, climbing ivy tendrils & soft wildflower clusters around plinth
  for (const [fx, fz, rad] of [[18, 114, 5], [128, 114, 5], [16, 18, 5], [130, 18, 5], [22, 62, 4], [126, 62, 4]]) {
    fillEllipsoid(g, fx, 6, fz, rad, 2.8, rad, ivyLeaf, 'foliage');
    for (let i = 0; i < 4; i += 1) {
      const ox = Math.round((hash2(fx + i, fz, 1301) - 0.5) * rad * 1.4);
      const oz = Math.round((hash2(fx, fz + i, 1303) - 0.5) * rad * 1.4);
      fillBox(g, fx + ox, 8, fz + oz, fx + ox + 1, 9, fz + oz + 1, meadowBlossom, 'foliage');
    }
  }
  // Climbing ivy ribbons hugging base corners of turrets (strictly 6-connected!)
  for (const [vx, vz, dx] of [[24, 111, 1], [124, 111, -1], [24, 16, 1]]) {
    for (let y = 5; y <= 28; y += 1) {
      const wobble = Math.round(Math.sin(y * 0.35) * 1.2);
      fillBox(g, vx + wobble, y, vz, vx + wobble + dx, y, vz + (vz > cz ? 1 : -1), ivyLeaf, 'foliage');
    }
  }

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_courtyard_terrace`,
      minX: -3.4,
      maxX: 3.4,
      minZ: -3.1,
      maxZ: 3.1,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_barbican_passage`,
      minX: -0.7,
      maxX: 0.7,
      minZ: 1.0,
      maxZ: 2.9,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_great_hall_floor`,
      minX: -1.6,
      maxX: 1.6,
      minZ: -1.7,
      maxZ: 1.1,
      topY: 1.35,
      bottomY: 1.25,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_barbican_walkway`,
      minX: -1.0,
      maxX: 1.0,
      minZ: 1.3,
      maxZ: 2.5,
      topY: 2.9,
      bottomY: 2.75,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishCastleHandle(entryId, g, ctx, {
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
  name: '晨星黎明骑士堡垒',
  nameEn: 'Morningstar Dawn Knight Bastion',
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
