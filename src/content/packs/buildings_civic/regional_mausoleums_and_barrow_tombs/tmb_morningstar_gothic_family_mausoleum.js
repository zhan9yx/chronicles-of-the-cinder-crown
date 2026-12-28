/**
 * @file src/content/packs/buildings_civic/regional_mausoleums_and_barrow_tombs/tmb_morningstar_gothic_family_mausoleum.js
 * Morningstar Gothic Family Mausoleum (`wildflower_meadow`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (6.40m W x 8.60m H x 6.80m D -> 128 x 172 x 136 vox):
 * - Weathered pale-limestone Gothic vaulted family mausoleum on a stepped flagstone apron
 * - Flanking low wrought-iron graveyard parapet stubs framing worn approach steps
 * - Pointed multi-order gatehouse portal (`1.60m` W x `2.50m` H clear) with swung-open
 *   wrought-iron spear gates and pale-amber vigil sconces (`emissive_rune`)
 * - Stepped flying buttresses with pinnacle finials, corner quoins, and moss creep
 * - Recessed rose-tracery side lancets, front/rear circular rose windows, and slate roof
 *   with iron ridge cresting
 * - Sculpted limestone mourning angel with swept twin wings crowning the front gable
 * - Visible interior carved marble sarcophagus on stepped dais flanked by vigil braziers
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
  drawCornerQuoins,
  drawCurve6,
  drawGothicLancetX,
  drawOfferingBowl,
  drawRoseWindowZ,
  drawSarcophagus,
  drawWallSconceZ,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishTombHandle,
  hash2,
  isInsideArch,
  makeToneNoise,
  pinFootprintBounds,
  tintHeight,
} from './tomb_helpers.js';

export const entryId = 'tmb_morningstar_gothic_family_mausoleum';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const CANONICAL_SUB_BIOME_ID = 'dawncrest_alluvial_farmland';
export const ATLAS_BELT_ID = 'windward_meadows';
export const POLITY_ID = 'kingdom_morningstar';
export const DOOR_CLEAR_WIDTH_M = 1.6; // 32 vox unobstructed (X = 52..83)
export const DOOR_CLEAR_HEIGHT_M = 2.5; // 50 vox unobstructed (Y = 8..57)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'tile',
  'timber',
  'iron',
  'forged_metal',
  'brass',
  'glass',
  'foliage',
  'soil',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function drawAngelWingFinial(g, cx, baseY, cz, limestoneFn, plasterFn, brassFn) {
  // Molded saddle pedestal seated firmly atop gable apex (y = 132..139)
  fillBox(g, cx - 5, baseY, cz - 3, cx + 5, baseY + 2, cz + 3, limestoneFn, 'ashlar');
  fillBox(g, cx - 4, baseY + 3, cz - 2, cx + 4, baseY + 5, cz + 2, limestoneFn, 'ashlar');

  const ay = baseY + 6;
  // Robed mourning angel figure facing +Z (2+ vox thick everywhere)
  fillBox(g, cx - 3, ay, cz - 2, cx + 3, ay + 12, cz + 2, plasterFn, 'plaster');
  fillEllipsoid(g, cx, ay + 15, cz, 3.0, 4.2, 2.4, plasterFn, 'plaster');
  // Draped cloak folds
  fillBox(g, cx - 4, ay, cz - 2, cx + 4, ay + 4, cz + 2, limestoneFn, 'ashlar');
  // Hooded head slightly bowed in prayer + gilded halo ring
  fillEllipsoid(g, cx, ay + 21.5, cz + 0.6, 2.3, 2.6, 2.3, plasterFn, 'plaster');
  fillCylinder(g, cx, cz - 1, ay + 22, ay + 25, 3.0, brassFn, 'brass', 2.0);
  // Subtle halo vertical spire rising cleanly to exact apex y = 171
  fillBox(g, cx - 1, ay + 22, cz - 1, cx, 171, cz, brassFn, 'brass');
  fillBox(g, cx - 2, 168, cz - 1, cx + 1, 169, cz, brassFn, 'brass');

  // Swept twin sculpted stone angel wings (layered feathers, strictly 6-connected >= 2 vox thick)
  for (const side of [-1, 1]) {
    // Primary upper pinion sweep
    drawCurve6(
      g,
      [
        [cx + side * 2, ay + 15, cz - 1],
        [cx + side * 8, ay + 22, cz - 1.5],
        [cx + side * 15, ay + 27, cz - 2.0],
        [cx + side * 20, ay + 24, cz - 2.0],
      ],
      (t) => 1.9 - 0.5 * t,
      plasterFn,
      'plaster'
    );
    // Secondary middle feather tier sweeping outward & down
    drawCurve6(
      g,
      [
        [cx + side * 2, ay + 12, cz - 1],
        [cx + side * 9, ay + 17, cz - 1.5],
        [cx + side * 17, ay + 18, cz - 2.0],
        [cx + side * 22, ay + 12, cz - 2.0],
      ],
      (t) => 1.8 - 0.45 * t,
      limestoneFn,
      'ashlar'
    );
    // Lower trailing flight feathers arching back down near gable rake
    drawCurve6(
      g,
      [
        [cx + side * 2, ay + 9, cz - 1],
        [cx + side * 8, ay + 11, cz - 1.5],
        [cx + side * 15, ay + 9, cz - 2.0],
        [cx + side * 18, ay + 3, cz - 2.0],
      ],
      (t) => 1.65 - 0.35 * t,
      limestoneFn,
      'ashlar'
    );
    // Inner solid feather web linking tiers cleanly for zero gaps at LOD1
    for (let dx = 3; dx <= 16; dx += 1) {
      const t = (dx - 3) / 13;
      const topY = Math.round(ay + 15 + 10 * Math.sin(t * Math.PI * 0.72));
      const botY = Math.round(ay + 9 + 1.5 * Math.sin(t * Math.PI));
      fillBox(g, cx + side * dx, botY, cz - 2, cx + side * dx, topY, cz - 1, dx % 3 === 0 ? limestoneFn : plasterFn, dx % 3 === 0 ? 'ashlar' : 'plaster');
    }
    // Delicate gilded wing crest highlight
    drawCurve6(
      g,
      [
        [cx + side * 3, ay + 17, cz - 0.5],
        [cx + side * 10, ay + 23.5, cz - 1.0],
        [cx + side * 16, ay + 28, cz - 1.5],
      ],
      () => 1.05,
      brassFn,
      'brass'
    );
  }
}

function drawPinnacle(g, px, baseY, pz, height, ashlarFn, brassFn) {
  fillBox(g, px - 3, baseY, pz - 3, px + 3, baseY + 5, pz + 3, ashlarFn, 'ashlar');
  fillBox(g, px - 4, baseY + 4, pz - 4, px + 4, baseY + 5, pz + 4, ashlarFn, 'ashlar');
  for (let dy = 0; dy < height; dy += 1) {
    const y = baseY + 6 + dy;
    const t = dy / Math.max(1, height);
    const r = Math.max(1, Math.round(2.5 * (1 - t * 0.72)));
    fillBox(g, px - r, y, pz - r, px + r, y, pz + r, ashlarFn, 'ashlar');
    // Subtle Gothic crocket nubs every 4 voxels
    if (dy > 2 && dy < height - 3 && dy % 4 === 0) {
      fillBox(g, px - r - 1, y, pz - 1, px + r + 1, y + 1, pz + 1, ashlarFn, 'ashlar');
    }
  }
  const topY = baseY + 6 + height;
  fillBox(g, px - 1, topY, pz - 1, px, topY + 4, pz, brassFn, 'brass');
  fillBox(g, px - 2, topY + 2, pz - 1, px + 1, topY + 2, pz, brassFn, 'brass');
}

function buildGrid() {
  // Exact occupied bounds: X = 4..131 (128 = 6.40m), Y = 0..171 (172 = 8.60m), Z = 4..139 (136 = 6.80m)
  const g = new VoxelCraftGrid(136, 180, 144, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 131;
  const zMin = 4;
  const zMax = 139;
  const cx = 68;
  const cz = 72;

  // Cause-driven weathered Morningstar limestone, dark slate, wrought iron, and pale amber glow
  const apronXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x8f8a80,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x57544d,
    variation: 0.08,
    seed: 1101,
  });
  const plinthXY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0x7a7770,
      plane: 'xy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0x4b4943,
      variation: 0.07,
      seed: 1107,
    }),
    y, 0, 22, 0.78, 1.04
  );
  const ashlarXY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0xc2bcb0,
      plane: 'xy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0x8b857a,
      variation: 0.07,
      seed: 1113,
    }),
    y, 8, 130, 0.86, 1.06
  );
  const ashlarZY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0xc0bab0,
      plane: 'zy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0x878177,
      variation: 0.07,
      seed: 1121,
    }),
    y, 8, 130, 0.86, 1.06
  );
  const plasterFn = paint('plaster', 0xd6d0c4, { plane: 'xy', variance: 0.05 });
  const slateRoofFn = (x, y, z) => {
    const base = paint('tile', 0x3f4754, { plane: 'xy', courseH: 5, blockW: 8, variance: 0.07 })(x, y, z);
    const lichen = hash2(x >> 2, z >> 2, 1137) > 0.82 ? 0x62705e : base;
    return lerpColorHex(base, lichen, 0.35);
  };
  const timberFn = paint('timber', 0x4d3a2c, { plane: 'xy', variance: 0.07 });
  const ironFn = paint('metal', 0x2d3239, { variance: 0.06 });
  const forgedFn = paint('metal', 0x23272d, { variance: 0.06 });
  const brassFn = paint('metal', 0xb8964b, { variance: 0.07 });
  const glassFn = (x, y, z) => lerpColorHex(0x606b7c, 0xa89268, 0.5 + 0.5 * Math.sin(y * 0.18 + x * 0.15));
  const mossFn = makeToneNoise(0x4a633b, 0x6e854d, 1151, 2);
  const soilFn = makeToneNoise(0x4a3d30, 0x5c4c3c, 1163, 2);
  const amberGlowFn = (x, y, z) => lerpColorHex(0xf2b14c, 0xffe49c, 0.45 + 0.55 * Math.sin(y * 0.3 + x * 0.25 + z * 0.2));

  // 1) Stepped limestone apron and low soil/moss borders
  fillBox(g, xMin, 0, zMin, xMax, 1, zMax, apronXZ, 'stone');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, plinthXY, 'stone');

  // Soil pockets & mossy lawn trim along outer apron corners
  fillBox(g, xMin + 2, 1, zMin + 2, xMin + 15, 2, zMax - 12, soilFn, 'soil');
  fillBox(g, xMax - 15, 1, zMin + 2, xMax - 2, 2, zMax - 12, soilFn, 'soil');
  fillBox(g, xMin + 2, 1, zMin + 2, xMax - 2, 2, zMin + 12, soilFn, 'soil');
  for (let i = 0; i < 18; i += 1) {
    const mx = i % 2 === 0 ? xMin + 5 + Math.floor(hash2(i, 1, 1171) * 10) : xMax - 14 + Math.floor(hash2(i, 2, 1171) * 10);
    const mz = zMin + 8 + Math.floor(hash2(i, 3, 1171) * (zMax - zMin - 24));
    fillEllipsoid(g, mx, 3, mz, 3.2, 1.5, 3.2, mossFn, 'foliage');
  }

  // Raised mausoleum plinth terrace (y = 0..7)
  fillBox(g, 18, 2, 14, 117, 7, 118, plinthXY, 'stone');
  fillBox(g, 16, 2, 12, 119, 3, 120, plinthXY, 'stone');
  // Broad worn stone entry steps cleanly spanning front gate (X = 46..89, Z = 119..132)
  fillBox(g, 44, 2, 119, 91, 5, 125, apronXZ, 'ashlar');
  fillBox(g, 44, 2, 126, 91, 3, 132, apronXZ, 'ashlar');
  fillBox(g, 44, 0, 133, 91, 1, zMax, apronXZ, 'stone');

  // Low Gothic stone graveyard fence stubs & wrought-iron spear finials framing front forecourt
  for (const side of [-1, 1]) {
    const px = side < 0 ? 12 : 123;
    const x0 = Math.min(px - 3, px + 3);
    const x1 = Math.max(px - 3, px + 3);
    fillBox(g, x0, 2, 126, x1, 22, 134, ashlarXY, 'ashlar');
    fillBox(g, x0 - 1, 23, 125, x1 + 1, 25, 135, plinthXY, 'stone');
    fillBox(g, px - 2, 26, 128, px + 2, 31, 132, ashlarXY, 'ashlar');
    fillBox(g, px - 1, 32, 129, px + 1, 35, 131, brassFn, 'brass');
    // Connecting low stone wall & wrought-iron spear fence stub toward portal cheek
    const fx0 = side < 0 ? 16 : 92;
    const fx1 = side < 0 ? 43 : 119;
    fillBox(g, fx0, 2, 129, fx1, 10, 131, plinthXY, 'stone');
    fillBox(g, fx0, 11, 128, fx1, 12, 132, ashlarXY, 'ashlar');
    fillBox(g, fx0, 22, 130, fx1, 23, 130, ironFn, 'iron');
    fillBox(g, fx0, 14, 130, fx1, 15, 130, ironFn, 'iron');
    for (let x = fx0 + 2; x <= fx1 - 2; x += 4) {
      fillBox(g, x, 13, 129, x + 1, 26, 131, ironFn, 'iron');
      fillBox(g, x, 27, 130, x + 1, 29, 130, forgedFn, 'forged_metal');
    }
  }

  // 2) Vaulted Gothic Nave Body (X = 24..111, Z = 18..106, walls y = 8..84)
  fillBox(g, 24, 8, 18, 111, 14, 106, plinthXY, 'stone');
  fillBox(g, 24, 15, 18, 111, 84, 106, (x, y, z) => (
    (x <= 28 || x >= 107) ? ashlarZY(x, y, z) : ashlarXY(x, y, z)
  ), 'ashlar');
  // Hollow interior crypt chamber (X = 34..101, Z = 28..106, Y = 8..92)
  clearRect(g, 34, 8, 28, 101, 78, 106);
  // Checkered crypt stone floor at y = 7
  fillBox(g, 34, 7, 28, 101, 7, 118, (x, y, z) => (
    (((x >> 3) + (z >> 3)) & 1) === 0 ? 0x62605c : 0xa59f93
  ), 'ashlar');

  // Ribbed vaulted Gothic interior ceiling above chamber (y = 66..90)
  for (let y = 66; y <= 90; y += 1) {
    const t = (y - 66) / 24;
    const span = Math.max(4, Math.round(33 * Math.sqrt(Math.max(0, 1 - t * t))));
    clearRect(g, cx - span, y, 28, cx + span, y, 96);
  }
  for (const rz of [42, 62, 82]) {
    for (let y = 52; y <= 90; y += 1) {
      const t = Math.max(0, (y - 52) / 38);
      const half = Math.max(2, Math.round(33 * (1 - t * 0.92)));
      fillBox(g, cx - half, y, rz - 1, cx - half + 2, y, rz + 1, plinthXY, 'stone');
      fillBox(g, cx + half - 2, y, rz - 1, cx + half, y, rz + 1, plinthXY, 'stone');
    }
  }

  // Rear apse semi-hexagonal sanctuary projection (Z = 10..20)
  fillBox(g, 42, 8, 10, 93, 76, 20, ashlarXY, 'ashlar');
  fillBox(g, 48, 8, 8, 87, 76, 12, ashlarXY, 'ashlar');
  clearRect(g, 50, 8, 18, 85, 58, 30);

  // Horizontal stringcourse moldings & base plinth drip ledges around nave
  fillBox(g, 22, 14, 16, 113, 16, 108, plinthXY, 'stone');
  fillBox(g, 22, 48, 16, 113, 50, 108, ashlarXY, 'ashlar');
  fillBox(g, 20, 80, 14, 115, 84, 110, ashlarXY, 'ashlar');
  // Corbel dentils beneath eaves along both side walls
  for (let z = 22; z <= 102; z += 6) {
    fillBox(g, 21, 78, z, 23, 79, z + 2, plinthXY, 'stone');
    fillBox(g, 112, 78, z, 114, 79, z + 2, plinthXY, 'stone');
  }

  // Corner quoins & 3 pairs of stepped Gothic flying buttresses with tall crocketed pinnacles
  drawCornerQuoins(g, 24, 18, 1, 1, 16, 80, ashlarXY, 'ashlar');
  drawCornerQuoins(g, 111, 18, -1, 1, 16, 80, ashlarXY, 'ashlar');
  drawCornerQuoins(g, 24, 106, 1, -1, 16, 80, ashlarXY, 'ashlar');
  drawCornerQuoins(g, 111, 106, -1, -1, 16, 80, ashlarXY, 'ashlar');

  for (const bz of [24, 62, 100]) {
    for (const side of [-1, 1]) {
      const bxWall = side < 0 ? 23 : 112;
      const outDir = side;
      // Stepped lower pier
      fillBox(g, Math.min(bxWall, bxWall + outDir * 9), 8, bz - 4, Math.max(bxWall, bxWall + outDir * 9), 34, bz + 4, plinthXY, 'stone');
      // Middle stepped buttress stage
      fillBox(g, Math.min(bxWall, bxWall + outDir * 6), 35, bz - 3, Math.max(bxWall, bxWall + outDir * 6), 62, bz + 3, ashlarZY, 'ashlar');
      // Upper flying arch strut bridging outer buttress pier to nave wall
      fillBox(g, Math.min(bxWall, bxWall + outDir * 4), 63, bz - 3, Math.max(bxWall, bxWall + outDir * 4), 84, bz + 3, ashlarZY, 'ashlar');
      const px = bxWall + outDir * 6;
      fillBox(g, px - 3, 35, bz - 3, px + 3, 56, bz + 3, ashlarZY, 'ashlar');
      drawBeam6(g, px, 52, bz - 1, bxWall, 68, bz - 1, ashlarZY, 'ashlar', 1, 2, 2);
      // Tall pinnacle capping each buttress pier
      drawPinnacle(g, px, 57, bz, bz === 100 ? 22 : 17, ashlarXY, brassFn);
    }
  }

  // Moss creep anchored firmly along nave base plinth & rear apse corners (strictly grounded)
  for (let i = 0; i < 20; i += 1) {
    const mx = 46 + Math.floor(hash2(i, 4, 1181) * 44);
    const mz = i % 3 === 0 ? 11 : (i % 2 === 0 ? 19 : 106);
    if (mz === 106 && mx >= 48 && mx <= 88) continue;
    fillEllipsoid(g, mx, 8 + (i % 3), mz, 2.8, 2.4, 2.2, mossFn, 'foliage');
  }

  // 3) Steep Pitched Dark-Slate Roof + Overhanging Stone Gables + Iron Ridge Cresting
  const roofBaseY = 82;
  const roofPeakY = 132;
  const roofH = roofPeakY - roofBaseY;
  for (let dy = 0; dy <= roofH; dy += 1) {
    const y = roofBaseY + dy;
    const t = dy / roofH;
    const halfW = Math.round(49 * (1 - t));
    // Left and right sloped slate roof shells (4 vox thick, overhanging gables along Z)
    for (let thick = 0; thick < 4; thick += 1) {
      const lx = cx - halfW + thick;
      const rx = cx + halfW - thick;
      if (lx <= rx) {
        fillBox(g, lx, y, 16, Math.min(cx, lx + 1), y, 110, slateRoofFn, 'tile');
        fillBox(g, Math.max(cx, rx - 1), y, 16, rx, y, 110, slateRoofFn, 'tile');
      }
    }
    // Stone gable triangle faces at front (Z = 104..108) and rear (Z = 18..22)
    if (halfW >= 2) {
      fillBox(g, cx - halfW + 2, y, 18, cx + halfW - 2, y, 22, ashlarXY, 'ashlar');
      fillBox(g, cx - halfW + 2, y, 104, cx + halfW - 2, y, 108, ashlarXY, 'ashlar');
    }
    // Overhanging carved limestone bargeboards along front and rear gable rakes
    fillBox(g, cx - halfW - 1, y, 108, cx - halfW + 2, y + 1, 112, ashlarXY, 'ashlar');
    fillBox(g, cx + halfW - 2, y, 108, cx + halfW + 1, y + 1, 112, ashlarXY, 'ashlar');
    fillBox(g, cx - halfW - 1, y, 14, cx - halfW + 2, y + 1, 17, ashlarXY, 'ashlar');
    fillBox(g, cx + halfW - 2, y, 14, cx + halfW + 1, y + 1, 17, ashlarXY, 'ashlar');
  }
  // Rear apse conical slate cap with matching stone cornice ring (tucked cleanly into nave rear)
  fillCylinder(g, cx, 22, 75, 76, 17.5, ashlarXY, 'ashlar');
  for (let dy = 0; dy <= 24; dy += 1) {
    const y = 77 + dy;
    const r = Math.max(2, Math.round(16 * (1 - dy / 24)));
    fillCylinder(g, cx, 22, y, y, r, slateRoofFn, 'tile', Math.max(-1, r - 3));
  }
  fillBox(g, cx - 1, 101, 21, cx, 108, 22, brassFn, 'brass');
  fillBox(g, cx - 2, 105, 21, cx + 1, 106, 22, brassFn, 'brass');

  // Heavy lead/iron ridge cresting + alternating fleur-de-lis finials
  fillBox(g, cx - 2, roofPeakY - 1, 16, cx + 2, roofPeakY + 2, 108, ironFn, 'iron');
  for (let z = 24; z <= 96; z += 12) {
    fillBox(g, cx - 1, roofPeakY + 3, z, cx, roofPeakY + 8, z + 1, ironFn, 'iron');
    fillBox(g, cx - 1, roofPeakY + 6, z - 1, cx, roofPeakY + 7, z + 2, brassFn, 'brass');
  }

  // 4) Recessed Gothic Rose-Tracery Side Lancets (2 per side) + Front & Rear Rose Windows
  for (const [z0, z1] of [[36, 48], [76, 88]]) {
    drawGothicLancetX(g, z0, z1, 22, 68, 24, -1, {
      frameFn: ashlarZY,
      sillFn: plinthXY,
      glowFn: amberGlowFn,
      glassFn,
      depth: 4,
    });
    drawGothicLancetX(g, z0, z1, 22, 68, 111, 1, {
      frameFn: ashlarZY,
      sillFn: plinthXY,
      glowFn: amberGlowFn,
      glassFn,
      depth: 4,
    });
  }
  // Front high gable rose window (fully unobstructed above porch gable) & rear apse rose window
  drawRoseWindowZ(g, cx, 106, 108, 1, 10.5, {
    frameFn: ashlarXY,
    glowFn: amberGlowFn,
    glassFn,
    trimFn: brassFn,
    trimMat: 'brass',
    spokes: 8,
  });
  drawRoseWindowZ(g, cx, 50, 8, -1, 11, {
    frameFn: ashlarXY,
    glowFn: amberGlowFn,
    glassFn,
    trimFn: brassFn,
    trimMat: 'brass',
    spokes: 8,
  });

  // 5) Projecting Gothic Gatehouse Entry Porch (Z = 104..122) + Open Wrought-Iron Gates
  fillBox(g, 38, 8, 104, 97, 74, 121, ashlarXY, 'ashlar');
  // Pitched stone porch gable roof (kept low at y=92 so front rose window shines completely clear)
  for (let dy = 0; dy <= 18; dy += 1) {
    const y = 74 + dy;
    const halfW = Math.max(2, Math.round(32 * (1 - dy / 18)));
    fillBox(g, cx - halfW, y, 104, cx + halfW, y, 122, dy < 16 ? slateRoofFn : ashlarXY, dy < 16 ? 'tile' : 'ashlar');
    fillBox(g, cx - halfW, y, 120, cx - halfW + 3, y + 1, 124, ashlarXY, 'ashlar');
    fillBox(g, cx + halfW - 3, y, 120, cx + halfW, y + 1, 124, ashlarXY, 'ashlar');
  }
  fillBox(g, cx - 1, 92, 121, cx, 98, 122, brassFn, 'brass');
  fillBox(g, cx - 2, 95, 121, cx + 1, 96, 122, brassFn, 'brass');

  // Sculpted Gothic pointed portal molding & multi-order archivolt around wide clear door
  const doorMidX = 67.5;
  const doorHalfW = 16.0; // X = 52..83 (32 vox = 1.60m clear width)
  const doorSpringY = 44;
  const doorApexY = 70;
  for (let y = 40; y <= doorApexY + 5; y += 1) {
    for (let x = 44; x <= 91; x += 1) {
      const inner = isInsideArch(x, y, doorMidX, doorHalfW + 0.1, doorSpringY, doorApexY, true);
      const outer = isInsideArch(x, y, doorMidX, doorHalfW + 4.8, doorSpringY, doorApexY + 4.8, true);
      if (outer && !inner) {
        fillBox(g, x, y, 118, x, y, 124, ashlarXY, 'ashlar');
      }
    }
  }
  // Carve completely unobstructed pointed portal tunnel (X = 52..83, Y = 8..57, Z = 82..139)
  clearRect(g, 52, 8, 82, 83, 57, 139);
  for (let y = 58; y <= doorApexY; y += 1) {
    for (let x = 52; x <= 83; x += 1) {
      if (isInsideArch(x, y, doorMidX, doorHalfW, doorSpringY, doorApexY, true)) {
        clearRect(g, x, y, 96, x, y, 124);
      }
    }
  }
  // Decorative Gothic iron arch transom grille strictly above clear height (y = 58..69)
  for (let x = 54; x <= 81; x += 4) {
    for (let y = 59; y <= 68; y += 1) {
      if (isInsideArch(x, y, doorMidX, doorHalfW - 0.5, doorSpringY, doorApexY - 0.5, true)) {
        g.set(x, y, 116, ironFn(x, y, 116), 'iron');
        g.set(x + 1, y, 116, ironFn(x + 1, y, 116), 'iron');
      }
    }
  }
  fillBox(g, 52, 58, 115, 83, 59, 117, ironFn, 'iron');

  // Double wrought-iron gates swung WIDE open against flanking piers (outside X = 52..83!)
  for (const side of [-1, 1]) {
    const gx0 = side < 0 ? 49 : 84;
    const gx1 = side < 0 ? 51 : 86;
    fillBox(g, gx0, 8, 116, gx1, 52, 128, ironFn, 'iron');
    // Open grille bars & brass lock rosettes inside gate leaf
    clearRect(g, gx0, 14, 118, gx1, 46, 126);
    for (let z = 118; z <= 126; z += 4) {
      fillBox(g, gx0, 12, z, gx1, 54, z + 1, forgedFn, 'forged_metal');
      fillBox(g, gx0, 55, z, gx1, 57, z + 1, brassFn, 'brass');
    }
    fillBox(g, gx0, 28, 117, gx1, 30, 127, ironFn, 'iron');
  }

  // Pale-amber wall-mounted vigil sconces flanking front gatehouse arch (survives LOD1!)
  drawWallSconceZ(g, 44, 34, 121, 1, ironFn, brassFn, amberGlowFn);
  drawWallSconceZ(g, 90, 34, 121, 1, ironFn, brassFn, amberGlowFn);

  // Subtle weathered oak hymn plaque/beam lintel inside porch vestibule
  fillBox(g, 52, 58, 108, 83, 60, 110, timberFn, 'timber');

  // 6) Visible Interior Carved Sarcophagus + Flanking Vigil Braziers + Rear Ossuary Niches
  drawSarcophagus(g, cx, 8, 56, 7, 13, {
    daisFn: plinthXY,
    bodyFn: ashlarXY,
    lidFn: plasterFn,
    trimFn: brassFn,
    daisMat: 'stone',
    bodyMat: 'ashlar',
    lidMat: 'plaster',
    trimMat: 'brass',
  });
  drawOfferingBowl(g, 46, 8, 60, plinthXY, 'stone', ironFn, 'iron', amberGlowFn, 3.0, 5);
  drawOfferingBowl(g, 90, 8, 60, plinthXY, 'stone', ironFn, 'iron', amberGlowFn, 3.0, 5);

  // 7) Showstopper Sculpted Angel-Wing Gable Finial atop front nave gable (apex y = 171)
  drawAngelWingFinial(g, cx, 132, 106, ashlarXY, plasterFn, brassFn);

  return g;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_apron_steps`,
      minX: -1.3,
      maxX: 1.3,
      minZ: 2.35,
      maxZ: 3.4,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_vestibule_floor`,
      minX: -0.8,
      maxX: 0.8,
      minZ: 0.7,
      maxZ: 2.4,
      topY: 0.4,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_crypt_chamber_floor`,
      minX: -1.7,
      maxX: 1.7,
      minZ: -2.2,
      maxZ: 1.1,
      topY: 0.4,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_sarcophagus_dais`,
      minX: -0.6,
      maxX: 0.6,
      minZ: -1.65,
      maxZ: 0.05,
      topY: 0.6,
      bottomY: 0.4,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishTombHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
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
  name: '晨星哥特家族陵寝',
  nameEn: 'Morningstar Gothic Family Mausoleum',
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
