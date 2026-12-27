/**
 * @file src/content/packs/buildings_rural/pastoral_vineyards_and_greenhouses/agr_highland_stone_shearing_barn.js
 * Highland Stone Shearing Barn (`highland_windswept_larch`, `marches_ironthorn`).
 *
 * Sculpted at VS = 0.05m (6.80m W x 5.60m H x 5.20m D -> 136 x 112 x 104 vox):
 * - Rugged highland drystone battered walls with dressed granite corner quoins
 * - Steep dark-slate gable roof & vertical-boarded larch upper gables peaking at 5.60m exact
 * - Honest unobstructed 1.60m W x 2.25m H braced barn double doorway (+Z) with heavy
 *   diagonal-braced timber leaves & wrought-iron strap hinges swung open beside jambs
 * - Projecting hayloft gable hood with hoist beam, iron pulley wheel, stacked golden hay
 *   bales (`thatch`) & warm glowing loft lantern (`emissive_rune`)
 * - Attached timber post-and-rail fenced wool-pen on drystone curb footing holding stacked
 *   ivory wool-bale bundles cinched with hemp twine (`fabric` / `thatch`)
 * - DRY carved stone rain-trough (`fluidContainers`, initialMass: 0, dryShell: true, zero
 *   static water) beneath a copper/brass rainwater downspout from the west roof eave
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawDryRectTrough,
  drawFootprintAnchors,
  drawHangingLantern,
  drawLine6,
  drawWoolBale,
  finishPastoralHandle,
  hash2,
  hash3,
} from './pastoral_helpers.js';

export const entryId = 'agr_highland_stone_shearing_barn';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'highland_windswept_larch';
export const ATLAS_BELT_ID = 'white_horn_foothills';
export const POLITY_ID = 'marches_ironthorn';
export const DOOR_CLEAR_WIDTH_M = 1.6; // 32 vox wide braced barn double doors!
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'tile',
  'thatch',
  'iron',
  'brass',
  'fabric',
  'soil',
  'foliage',
  'emissive_rune',
]);

// Barn double doorway centered at x = 52 (x = 36..67 -> 32 vox = 1.60m clear!)
// With cx = 72 -> xMinOff = -36, xMaxOff = -5
export const DOOR_PROBE = Object.freeze({
  floorYVox: 4,
  xMinOff: -36,
  xMaxOff: -5,
  minClearHeightVox: 45, // y = 5..49 -> 2.25m unobstructed headroom!
  zMinOff: 2,            // z = 58..102 clear from shearing bay interior out onto cobbled yard
  zMaxOff: 46,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'trough_highland_barn_rain',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: -2.95, y: 0.45, z: -0.2 }),
    rimY: 0.7,
    capacityLiters: 195,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

function buildGrid() {
  const dimX = 144;
  const dimY = 116;
  const dimZ = 112;
  const cx = 72;
  const cz = 56;

  // Even-aligned bounds -> 0.00% drift at LOD0 & LOD1:
  // x: [4..139] = 136 vox = 6.80m, y: [0..111] = 112 vox = 5.60m, z: [4..107] = 104 vox = 5.20m
  const xMin = 4;
  const xMax = 139;
  const zMin = 4;
  const zMax = 107;
  const yMax = 111;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Highland granite drystone, weathered larch & Ironthorn slate painters
  const dryStoneXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x7d807d,
    plane: 'xy',
    courseH: 5,
    blockW: 9,
    mortarHex: 0x484b49,
    variation: 0.11,
    seed: 511,
  });
  const dryStoneZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x767976,
    plane: 'zy',
    courseH: 5,
    blockW: 9,
    mortarHex: 0x444745,
    variation: 0.11,
    seed: 513,
  });
  const yardCobbleXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x8f8e86,
    plane: 'xz',
    blockW: 7,
    blockD: 7,
    mortarHex: 0x52524c,
    variation: 0.09,
    seed: 521,
  });
  const graniteQuoin = (x, y, z) => {
    const n = hash3(x >> 2, y >> 2, z >> 2, 523);
    return n > 0.62 ? 0xa9aba6 : n > 0.28 ? 0x959792 : 0x7f827c;
  };
  const larchWall = paint('timber', 0x5e4128, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.08 });
  const larchZY = paint('timber', 0x543922, { plane: 'zy', plankW: 3, plankLen: 18, variance: 0.08 });
  const doorOak = paint('timber', 0x6f4a2a, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.07 });
  const larchEnd = paint('endgrain', 0xb08a5e, { variance: 0.07 });
  const darkSlate = (x, y, z) => {
    const row = Math.floor(y / 3);
    const col = Math.floor((z + (row & 1) * 4) / 7);
    const h = hash2(col, row + (x >> 2), 541);
    let tone = lerpColorHex(0x3a434c, 0x59646d, h);
    if (hash2(col + (x >> 2), row, 547) > 0.72) {
      tone = lerpColorHex(tone, 0x536e42, 0.52); // highland moss lichen
    }
    return y % 3 === 0 ? shadeColorHex(tone, 0.84) : tone;
  };
  const hayStraw = (x, y, z) => lerpColorHex(0xc89e3c, 0xe8c662, hash2(x >> 1, y >> 1, 557));
  const twineCol = (x, y, z) => lerpColorHex(0x8e6b3a, 0xb28a4e, hash2(x, y, 563));
  const ivoryWool = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 569);
    return h > 0.65 ? 0xf0ead8 : h > 0.25 ? 0xe0d8c4 : 0xcfc4ac;
  };
  const darkIron = paint('metal', 0x262b30, { variance: 0.07 });
  const copperPipe = (x, y, z) => lerpColorHex(0x8f6232, 0xc98d48, (Math.sin(y * 0.35 + x * 0.2) * 0.5 + 0.5) * 0.6 + 0.25);
  const peatSoil = (x, y, z) => lerpColorHex(0x453526, 0x5e4934, hash2(x >> 1, z >> 1, 571));
  const highlandFlora = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 577);
    if (h > 0.86) return 0x9b5fa2; // highland purple heather!
    if (h > 0.78) return 0xc28f36; // windswept golden larch needle tuft
    return lerpColorHex(0x3f6430, 0x628340, hash2(x >> 1, z >> 1, 587));
  };
  const loftGlow = (x, y, z) => {
    const p = Math.sin(x * 0.4 + y * 0.35 + z * 0.4) * 0.5 + 0.5;
    return p > 0.6 ? 0xfff0a8 : p > 0.25 ? 0xffb638 : 0xe4781c;
  };

  const bX0 = 18;
  const bX1 = 86;
  const bZ0 = 16;
  const bZ1 = 84;
  const floorY = 4;
  const eaveY = 52;
  const ridgeY = 104;
  const doorCX = 52; // 32 vox wide: [36..67]
  const doorX0 = 36;
  const doorX1 = 67;
  const doorTopY = 50; // clear y = 5..49 = 45 vox = 2.25m headroom!

  // ---------------------------------------------------------------------------
  // 1. Highland Cobbled Yard, Pen Peat Floor & Grounded Footprint (y = 0..4)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const edgeX = Math.min(x - xMin, xMax - x);
      const edgeZ = Math.min(z - zMin, zMax - z);
      if (edgeX < 6 && edgeZ < 6 && (6 - edgeX) + (6 - edgeZ) > 7) continue;

      const inBarn = x >= bX0 - 2 && x <= bX1 + 2 && z >= bZ0 - 2 && z <= bZ1 + 2;
      const inApron = x >= 20 && x <= 128 && z >= bZ1 && z <= 104;
      const inPen = x >= bX1 && x <= 135 && z >= 18 && z <= 84;
      const inWestStrip = x >= 6 && x <= bX0 && z >= 22 && z <= 90;

      g.set(x, 0, z, dryStoneXY(x, 0, z), 'stone');
      g.set(x, 1, z, dryStoneXY(x, 1, z), 'stone');

      if (inBarn || inApron || inWestStrip) {
        g.set(x, 2, z, dryStoneXY(x, 2, z), 'stone');
        g.set(x, 3, z, dryStoneXY(x, 3, z), 'stone');
        g.set(x, floorY, z, yardCobbleXZ(x, floorY, z), 'ashlar');
      } else if (inPen) {
        g.set(x, 2, z, peatSoil(x, 2, z), 'soil');
        g.set(x, 3, z, peatSoil(x, 3, z), 'soil');
        const strawDrift = Math.sin(x * 0.14 + z * 0.09) * 0.5 + 0.5 + (x < 108 && z < 70 ? 0.35 : -0.15);
        const isStraw = strawDrift > 0.78;
        g.set(x, floorY, z, isStraw ? hayStraw(x, floorY, z) : peatSoil(x, floorY, z), isStraw ? 'thatch' : 'soil');
      } else {
        g.set(x, 2, z, highlandFlora(x, 2, z), 'foliage');
        if (hash2(x >> 1, z >> 1, 599) > 0.52) {
          g.set(x, 3, z, highlandFlora(x, 3, z), 'foliage');
        }
      }
    }
  }
  drawFootprintAnchors(g, xMin, xMax, zMin, zMax, cx, cz, dryStoneXY, 'stone');

  // ---------------------------------------------------------------------------
  // 2. Rugged Drystone Barn Lower Walls, Corner Quoins & Wide Double Doorway
  // ---------------------------------------------------------------------------
  for (let y = floorY + 1; y <= eaveY; y += 1) {
    const isStoneLevel = y <= 46;
    // West (-X) & East (+X) walls
    for (let z = bZ0; z <= bZ1; z += 1) {
      const isCorner = z <= bZ0 + 4 || z >= bZ1 - 4;
      const isQuoin = isCorner && Math.floor(y / 6) % 2 === 0;
      for (const wx of [bX0, bX1]) {
        const sgn = wx === bX0 ? 1 : -1;
        for (let t = 0; t <= 3; t += 1) {
          const px = wx + sgn * t;
          if (!isStoneLevel) {
            g.set(px, y, z, larchZY(px, y, z), 'timber');
          } else if (isQuoin && t <= 2) {
            g.set(px, y, z, graniteQuoin(px, y, z), 'ashlar');
          } else {
            g.set(px, y, z, dryStoneZY(px, y, z), 'stone');
          }
        }
      }
    }
    // North (-Z) & South (+Z) walls
    for (let x = bX0; x <= bX1; x += 1) {
      const isCorner = x <= bX0 + 4 || x >= bX1 - 4;
      const isQuoin = isCorner && Math.floor(y / 6) % 2 === 0;

      // North rear drystone wall
      for (let t = 0; t <= 3; t += 1) {
        const pz = bZ0 + t;
        if (!isStoneLevel) {
          g.set(x, y, pz, larchWall(x, y, pz), 'timber');
        } else if (isQuoin && t <= 2) {
          g.set(x, y, pz, graniteQuoin(x, y, pz), 'ashlar');
        } else {
          g.set(x, y, pz, dryStoneXY(x, y, pz), 'stone');
        }
      }

      // South front wall with wide 1.60m clear barn double doorway (x = 36..67, y = 5..49)
      const inDoor = x >= doorX0 && x <= doorX1 && y < doorTopY;
      if (!inDoor) {
        const isLintel = y >= doorTopY && y <= doorTopY + 3 && x >= doorX0 - 4 && x <= doorX1 + 4;
        const isJamb = y < doorTopY && ((x >= doorX0 - 3 && x < doorX0) || (x > doorX1 && x <= doorX1 + 3));
        for (let t = 0; t <= 3; t += 1) {
          const pz = bZ1 - t;
          if (isLintel || isJamb) {
            g.set(x, y, pz, graniteQuoin(x, y, pz), 'ashlar');
          } else if (!isStoneLevel) {
            g.set(x, y, pz, larchWall(x, y, pz), 'timber');
          } else if (isQuoin && t <= 2) {
            g.set(x, y, pz, graniteQuoin(x, y, pz), 'ashlar');
          } else {
            g.set(x, y, pz, dryStoneXY(x, y, pz), 'stone');
          }
        }
      }
    }
  }
  // Slight projecting heavy oak lintel sill over barn doors
  g.box(doorX0 - 4, doorTopY, bZ1 + 1, doorX1 + 4, doorTopY + 3, bZ1 + 2, doorOak, 'timber');

  // Ventilation arrow-slit vents along West & North stone walls with iron bars anchored to sill & lintel
  for (const vz of [34, 60]) {
    g.clearBox(bX0, 26, vz - 1, bX0 + 4, 38, vz + 1);
    g.box(bX0 + 1, 26, vz, bX0 + 1, 38, vz, darkIron, 'iron');
  }
  for (const vx of [38, 66]) {
    g.clearBox(vx - 1, 26, bZ0, vx + 1, 38, bZ0 + 4);
    g.box(vx, 26, bZ0 + 1, vx, 38, bZ0 + 1, darkIron, 'iron');
  }

  // Heavy Braced Barn Double Doors swung cleanly open flanking doorway (ZERO blocking of 36..67!)
  for (const [dx0, dx1, side] of [[21, 34, -1], [69, 82, 1]]) {
    g.box(dx0, floorY + 1, bZ1 + 1, dx1, 48, bZ1 + 3, doorOak, 'timber');
    // Perimeter & diagonal X-bracing bars
    g.box(dx0, 6, bZ1 + 4, dx1, 8, bZ1 + 4, larchWall, 'timber');
    g.box(dx0, 44, bZ1 + 4, dx1, 46, bZ1 + 4, larchWall, 'timber');
    drawBeam6(g, dx0 + 1, 8, bZ1 + 4, dx1 - 1, 44, bZ1 + 4, larchWall, 'timber', 1, 1, 0);
    drawBeam6(g, dx1 - 1, 8, bZ1 + 4, dx0 + 1, 44, bZ1 + 4, larchWall, 'timber', 1, 1, 0);
    // Heavy black wrought-iron strap hinges anchored near jamb edge
    const hStart = side < 0 ? dx1 - 8 : dx0;
    const hEnd = side < 0 ? dx1 : dx0 + 8;
    g.box(hStart, 14, bZ1 + 4, hEnd, 16, bZ1 + 4, darkIron, 'iron');
    g.box(hStart, 36, bZ1 + 4, hEnd, 38, bZ1 + 4, darkIron, 'iron');
  }

  // ---------------------------------------------------------------------------
  // 3. Steep Dark-Slate Gable Roof, Larch Gables & Projecting Hayloft Hood
  // ---------------------------------------------------------------------------
  const bCX = (bX0 + bX1) * 0.5; // 52
  const halfX = (bX1 - bX0) * 0.5; // 34
  for (let z = bZ0 - 5; z <= bZ1 + 5; z += 1) {
    for (let x = bX0 - 6; x <= bX1 + 6; x += 1) {
      const tx = Math.abs(x - bCX) / (halfX + 6);
      const yRoof = Math.round(eaveY - 4 + (1 - Math.min(1, tx)) * (ridgeY - eaveY + 4));
      g.box(x, yRoof - 2, z, x, yRoof, z, darkSlate, 'tile');
      if (Math.abs(x - bCX) <= 1.2) {
        g.box(x, yRoof + 1, z, x, yRoof + 2, z, graniteQuoin, 'ashlar');
      }
    }
    if ((z - bZ0) % 9 === 0) {
      g.box(bX0 - 5, eaveY - 5, z, bX0 - 1, eaveY - 3, z + 1, larchEnd, 'endgrain');
      g.box(bX1 + 1, eaveY - 5, z, bX1 + 5, eaveY - 3, z + 1, larchEnd, 'endgrain');
    }
  }
  // Vertical-boarded dark larch upper gable triangles (with open hayloft hatch on +Z!)
  const loftX0 = 40;
  const loftX1 = 64;
  const loftY0 = 56;
  const loftY1 = 80;
  for (let y = eaveY; y < ridgeY; y += 1) {
    const hw = Math.floor((1 - (y - eaveY) / (ridgeY - eaveY)) * halfX);
    for (const gz of [bZ0, bZ1]) {
      const sgn = gz === bZ0 ? 1 : -1;
      for (let x = bCX - hw; x <= bCX + hw; x += 1) {
        if (gz === bZ1 && x >= loftX0 && x <= loftX1 && y >= loftY0 && y <= loftY1) continue;
        const isTrim = Math.abs(x - bCX) <= 1 || x === bCX - hw || x === bCX + hw || y === eaveY;
        g.box(x, y, gz, x, y, gz + sgn * 2, isTrim ? doorOak : larchWall, 'timber');
      }
    }
  }
  // Gable wrought-iron weather finials reaching exact yMax = 111 (5.60m!)
  for (const fz of [bZ0 - 4, bZ1 + 4]) {
    g.box(bCX - 1, ridgeY, fz, bCX + 1, 108, fz + 1, darkIron, 'iron');
    g.box(bCX, 108, fz, bCX, yMax, fz, darkIron, 'iron');
  }
  // Iron ridge finials mid-span for crisp highland silhouette
  g.box(bCX, ridgeY, bZ0 + 34, bCX, 108, bZ0 + 35, darkIron, 'iron');

  // Projecting Hayloft Gable Hood + Hoist Beam, Pulley, Hay Bales & Warm Loft Lantern
  for (let z = bZ1; z <= bZ1 + 12; z += 1) {
    for (let x = loftX0 - 4; x <= loftX1 + 4; x += 1) {
      const tx = Math.abs(x - bCX) / 16;
      const yHood = Math.round(78 + (1 - Math.min(1, tx)) * 16);
      g.box(x, yHood - 1, z, x, yHood, z, darkSlate, 'tile');
    }
  }
  // Loft floor slab inside barn extending slightly forward as loading sill
  g.box(bX0 + 3, loftY0 - 2, bZ0 + 3, bX1 - 3, loftY0 - 1, bZ1 - 3, larchWall, 'timber');
  g.box(loftX0 - 2, loftY0 - 2, bZ1, loftX1 + 2, loftY0, bZ1 + 3, doorOak, 'timber');
  // Projecting hoist beam emerging beneath loft hood + iron pulley wheel + rope
  g.box(bCX - 1, 86, bZ1 - 2, bCX + 1, 89, bZ1 + 14, doorOak, 'timber');
  g.box(bCX - 2, 81, bZ1 + 11, bCX + 2, 86, bZ1 + 13, darkIron, 'iron');
  g.box(bCX, 66, bZ1 + 12, bCX, 81, bZ1 + 12, twineCol, 'thatch');
  g.box(bCX - 1, 64, bZ1 + 11, bCX + 1, 66, bZ1 + 13, darkIron, 'iron');
  // Open loft shutters swung wide beside hatch
  g.box(loftX0 - 9, loftY0, bZ1 + 1, loftX0 - 1, loftY1, bZ1 + 2, doorOak, 'timber');
  g.box(loftX1 + 1, loftY0, bZ1 + 1, loftX1 + 9, loftY1, bZ1 + 2, doorOak, 'timber');
  // Golden stacked hay bales gleaming inside open hayloft!
  g.box(44, loftY0, 68, 59, loftY0 + 9, 80, hayStraw, 'thatch');
  g.box(46, loftY0 + 10, 66, 57, loftY0 + 17, 76, hayStraw, 'thatch');
  // Rear (-Z) gable shuttered vent window with warm interior hayloft glint & timber cross-mullions
  g.box(bCX - 6, 62, bZ0 - 1, bCX + 6, 76, bZ0 + 2, doorOak, 'timber');
  g.clearBox(bCX - 4, 64, bZ0 - 1, bCX + 4, 74, bZ0 + 1);
  g.box(bCX - 4, 64, bZ0 + 1, bCX + 4, 74, bZ0 + 1, loftGlow, 'emissive_rune');
  g.box(bCX, 64, bZ0 + 1, bCX, 74, bZ0 + 1, doorOak, 'timber');
  g.box(bCX - 4, 69, bZ0 + 1, bCX + 4, 69, bZ0 + 1, doorOak, 'timber');
  g.box(bCX - 11, 62, bZ0 - 1, bCX - 6, 76, bZ0, doorOak, 'timber');
  g.box(bCX + 6, 62, bZ0 - 1, bCX + 11, 76, bZ0, doorOak, 'timber');
  // Warm glowing loft lantern suspended cleanly forward inside hayloft gable hood (clear of hay bales!)
  drawHangingLantern(g, bCX, 74, bZ1 + 9, 86, {
    frameFn: darkIron,
    frameMat: 'iron',
    capFn: copperPipe,
    capMat: 'brass',
    glowFn: loftGlow,
    halfW: 2,
    halfH: 3,
  });

  // ---------------------------------------------------------------------------
  // 4. Barn Interior Visible Through Wide Open Double Doors
  // ---------------------------------------------------------------------------
  // Shearing trestle bench & folded cream fleece on left-rear floor
  g.box(26, floorY + 1, 26, 48, 15, 36, doorOak, 'timber');
  drawWoolBale(g, 37, 16, 31, 6, 6, 4, ivoryWool, twineCol);
  // Hay bedding & upright ladder leading to hayloft on east interior corner
  g.box(68, floorY + 1, 24, 80, 12, 36, hayStraw, 'thatch');
  for (let ly = floorY + 1; ly <= loftY0; ly += 1) {
    g.box(74, ly, 42, 75, ly, 43, doorOak, 'timber');
    g.box(80, ly, 42, 81, ly, 43, doorOak, 'timber');
    if (ly % 6 === 0) g.box(74, ly, 42, 81, ly + 1, 43, doorOak, 'timber');
  }
  // Warm interior shearing-bay lantern anchored to hayloft floor underside
  drawHangingLantern(g, bCX, 44, 52, loftY0 - 2, {
    frameFn: darkIron,
    frameMat: 'iron',
    capFn: copperPipe,
    capMat: 'brass',
    glowFn: loftGlow,
    halfW: 2,
    halfH: 3,
  });

  // ---------------------------------------------------------------------------
  // 5. Attached Fenced Wool-Pen & Stacked Ivory Wool-Bale Bundles (East Flank)
  // ---------------------------------------------------------------------------
  const penX0 = bX1;
  const penX1 = 135;
  const penZ0 = 18;
  const penZ1 = 84;
  // Grounded low drystone footing curb around wool-pen (with south gate opening x = 104..119!)
  g.box(penX0, floorY + 1, penZ0, penX1, 10, penZ0 + 2, dryStoneXY, 'stone');
  g.box(penX1 - 2, floorY + 1, penZ0, penX1, 10, penZ1, dryStoneZY, 'stone');
  g.box(penX0, floorY + 1, penZ1 - 2, 103, 10, penZ1, dryStoneXY, 'stone');
  g.box(120, floorY + 1, penZ1 - 2, penX1, 10, penZ1, dryStoneXY, 'stone');
  // Sturdy larch fence posts & double split-rails
  const postCoords = [
    [penX1 - 1, penZ0 + 1], [112, penZ0 + 1], [penX1 - 1, 40], [penX1 - 1, 62],
    [penX1 - 1, penZ1 - 1], [121, penZ1 - 1], [103, penZ1 - 1],
  ];
  for (const [px, pz] of postCoords) {
    g.box(px - 1, 10, pz - 1, px + 1, 29, pz + 1, doorOak, 'timber');
    g.box(px - 2, 29, pz - 2, px + 2, 30, pz + 2, larchEnd, 'endgrain');
  }
  for (const ry of [17, 25]) {
    g.box(penX0, ry, penZ0, penX1, ry + 2, penZ0 + 1, doorOak, 'timber');
    g.box(penX1 - 1, ry, penZ0, penX1, ry + 2, penZ1, doorOak, 'timber');
    g.box(penX0, ry, penZ1 - 1, 103, ry + 2, penZ1, doorOak, 'timber');
    g.box(120, ry, penZ1 - 1, penX1, ry + 2, penZ1, doorOak, 'timber');
  }
  // Slightly ajar latched timber pen gate
  drawBeam6(g, 103, 15, penZ1 - 1, 114, 15, penZ1 + 10, doorOak, 'timber', 1, 2, 1);
  drawBeam6(g, 103, 24, penZ1 - 1, 114, 24, penZ1 + 10, doorOak, 'timber', 1, 2, 1);
  g.box(113, 10, penZ1 + 9, 115, 27, penZ1 + 11, doorOak, 'timber');
  g.box(114, 19, penZ1 + 11, 115, 21, penZ1 + 12, copperPipe, 'brass');

  // Stacked pyramid of plump ivory wool-bale bundles inside sheltered pen against barn wall!
  drawWoolBale(g, 99, floorY + 1, 30, 8, 9, 6, ivoryWool, twineCol);
  drawWoolBale(g, 99, floorY + 1, 44, 8, 9, 6, ivoryWool, twineCol);
  drawWoolBale(g, 99, floorY + 1, 58, 8, 9, 6, ivoryWool, twineCol);
  drawWoolBale(g, 99, floorY + 10, 37, 7, 8, 6, ivoryWool, twineCol);
  drawWoolBale(g, 99, floorY + 10, 51, 7, 8, 6, ivoryWool, twineCol);
  drawWoolBale(g, 99, floorY + 18, 44, 7, 8, 5, ivoryWool, twineCol);

  // Additional ready wool-bales on front-east cobbled loading apron
  drawWoolBale(g, 124, floorY + 1, 93, 7, 8, 5, ivoryWool, twineCol);
  drawWoolBale(g, 90, floorY + 1, 95, 6, 8, 5, ivoryWool, twineCol);

  // ---------------------------------------------------------------------------
  // 6. DRY Stone Rain-Trough Beneath Copper Eaves Downspout + Highland Heather
  // ---------------------------------------------------------------------------
  // Copper roof gutter running along west roof eave + vertical downspout into DRY trough!
  g.box(10, eaveY - 5, bZ0 - 2, 13, eaveY - 3, bZ1 + 2, copperPipe, 'brass');
  g.box(11, 14, 52, 13, eaveY - 5, 54, copperPipe, 'brass');
  g.box(10, 14, 52, 12, 16, 54, copperPipe, 'brass');
  // Hollow DRY stone rain-trough (ZERO static water!)
  drawDryRectTrough(g, 6, floorY + 1, 38, 17, 14, 66, 2, 2, dryStoneZY, graniteQuoin, 'stone', 'ashlar');

  // Wind-bent highland larch shrub & purple heather patches hugging stone corners
  for (const [hx, hz, rx, ry, rz] of [
    [10, 14, 5, 4, 5], [10, 96, 5, 4, 5], [132, 10, 5, 4, 5],
    [134, 96, 5, 3.5, 4], [126, 30, 4.5, 3, 4],
  ]) {
    g.ellipsoid(hx, 4, hz, rx, ry, rz, highlandFlora, 'foliage');
  }

  return g;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_shearing_apron`,
      minX: -2.4,
      maxX: 2.2,
      minZ: 1.4,
      maxZ: 2.4,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_barn_floor`,
      minX: -2.5,
      maxX: 0.5,
      minZ: -1.8,
      maxZ: 1.3,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_wool_pen`,
      minX: 0.7,
      maxX: 3.1,
      minZ: -1.8,
      maxZ: 1.3,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'soil',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishPastoralHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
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
  name: '高地石砌剪毛谷仓',
  nameEn: 'Highland Stone Shearing Barn',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  forbidStaticWater,
  fluidContainers,
  surfaceSpans: SURFACE_SPANS,
  doorProbe: DOOR_PROBE,
  buildVisual,
  build,
});

export default entry;
