/**
 * @file src/content/packs/settlement_layouts/bandit_forts_and_outlaw_camps/bnd_alpine_raider_pass_barricade.js
 * Alpine Raider Pass Barricade (`alpine_snowpeak`, `marches_ironthorn`).
 *
 * Sculpted at VS = 0.05m (7.00m W x 6.20m H x 4.80m D -> 140 x 124 x 96 vox):
 * - Packed blue-grey slate pass trail flanked by wind-swept snowdrifts & frosted granite boulders
 * - Honest 1.80m W x 2.50m H completely open central raid passage beneath high raider toll cross-beam
 * - Monumental boulder-and-spruce-log outlaw toll barricade bastions (`stone`, `ashlar`, `timber`, `endgrain`)
 * - Bristling spiked forged-iron road-spikes anchored in timber sleepers flanking both approach shoulders
 * - Tall lashed spruce-log guard tower on west bastion with X-bracing, iron lash bands & snow-dusted pitched roof
 * - Icicle-fringed rock shelves & tower eaves (`ice`)
 * - Open-front east raider command alcove featuring a fur-draped plank command table, map & brass goblet
 * - Glowing ember watch-braziers (`emissive_rune`) melting slush rings in surrounding snowdrifts
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only,
 * zero static fluids, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawBrazier,
  drawSharpenedLog,
  finishOutlawHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './bandit_helpers.js';

export const entryId = 'bnd_alpine_raider_pass_barricade';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'alpine_snowpeak';
export const ATLAS_BELT_ID = 'snow_divide';
export const POLITY_ID = 'marches_ironthorn';
export const DOOR_CLEAR_WIDTH_M = 1.8; // 36 vox clear central raid passage
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'snow',
  'ice',
  'iron',
  'forged_metal',
  'brass',
  'fabric',
  'fur',
  'emissive_rune',
]);

// Passage runs straight through Z across x in [56..91] (cx = 74 -> offsets -18..+17 = 36 vox = 1.80m)
export const DOOR_PROBE = Object.freeze({
  floorYVox: 2,
  xMinOff: -18,
  xMaxOff: 17,
  minClearHeightVox: 50, // y = 3..52 (2.50m unobstructed open-pass headroom under high toll beam at y = 55!)
  zMinOff: -46,
  zMaxOff: 46,
});

function buildGrid() {
  const dimX = 148;
  const dimY = 132;
  const dimZ = 104;
  const cx = 74;
  const cz = 52;

  // Even min / odd max bounds -> 0.00% drift across LOD0 & LOD1:
  // x: [4..143] = 140 vox = 7.00m, y: [0..123] = 124 vox = 6.20m, z: [4..99] = 96 vox = 4.80m
  const xMin = 4;
  const xMax = 143;
  const zMin = 4;
  const zMax = 99;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Highland granite, spruce, frost, and ironthorn material painters
  const graniteBoulder = (x, y, z) => {
    const strata = Math.sin(x * 0.16 + y * 0.12 - z * 0.14) * 0.5 + 0.5;
    const n = hash3(x >> 1, y >> 1, z >> 1, 503);
    return lerpColorHex(0x4b535e, 0x7c8591, strata * 0.55 + n * 0.45);
  };
  const slateAshlar = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x626b78,
    plane: 'xz',
    courseH: 6,
    blockW: 9,
    blockD: 11,
    mortarHex: 0x3b424d,
    variation: 0.085,
    seed: 509,
  });
  const spruceLog = (x, y, z) => {
    const grain = Math.sin(x * 0.7 + z * 0.7) * 0.5 + 0.5;
    const n = hash3(x >> 1, y >> 2, z >> 1, 521);
    return lerpColorHex(0x3a2a1f, 0x5c4330, grain * 0.45 + n * 0.55);
  };
  const sprucePlankXY = paint('timber', 0x5b422e, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.08 });
  const spruceDeckXZ = paint('timber', 0x684c35, { plane: 'xz', plankW: 3, plankLen: 18, variance: 0.075 });
  const sawnEndgrain = (x, y, z) => lerpColorHex(0xa2835a, 0xd0b082, hash3(x, y, z, 523));
  const freshSnow = (x, y, z) => {
    const n = hash3(x >> 1, y, z >> 1, 541);
    return lerpColorHex(0xd6e0ea, 0xf2f6fa, n * 0.65 + 0.3);
  };
  const glacialIce = (x, y, z) => {
    const s = Math.sin(x * 0.35 + y * 0.45 + z * 0.3) * 0.5 + 0.5;
    return lerpColorHex(0x78b2d4, 0xc2e6f5, s * 0.6 + 0.25);
  };
  const darkIron = paint('metal', 0x262a30, { variance: 0.07 });
  const honedSteel = paint('metal', 0x8d97a4, { variance: 0.08 });
  const brassLoot = paint('metal', 0xc99c3c, { variance: 0.065 });
  const raiderCloth = paint('silk', 0x722222, { variance: 0.085 });
  const raiderBlack = paint('silk', 0x222328, { variance: 0.07 });
  const mapParchment = paint('silk', 0xd8c8a2, { variance: 0.06 });
  const wolfFur = paint('fur', 0x66686c, { variance: 0.11 });
  const bearFur = paint('fur', 0x4b3526, { variance: 0.10 });
  const emberGlow = (x, y, z) => {
    const p = Math.sin(x * 0.5 + y * 0.55 + z * 0.5) * 0.5 + 0.5;
    return p > 0.62 ? 0xffef9a : p > 0.28 ? 0xff9a28 : 0xd44014;
  };

  const laneX0 = 56;
  const laneX1 = 91;

  // ---------------------------------------------------------------------------
  // 1. Packed Slate Mountain Pass Road & Wind-Swept Snowdrifts (y = 0..2)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const edgeX = Math.min(x - xMin, xMax - x);
      const edgeZ = Math.min(z - zMin, zMax - z);
      if (edgeX < 6 && edgeZ < 6 && (6 - edgeX) + (6 - edgeZ) > 7) continue;

      const inLane = x >= laneX0 && x <= laneX1;
      g.set(x, 0, z, graniteBoulder(x, 0, z), 'stone');
      g.set(x, 1, z, graniteBoulder(x, 1, z), 'stone');

      if (inLane) {
        const creep = Math.sin(z * 0.22) * 1.5 + hash2(x >> 2, z >> 2, 547) * 2.2;
        const edgeDrift = (x - laneX0) < creep + 1.2 || (laneX1 - x) < creep + 1.2;
        if (edgeDrift) {
          g.set(x, 2, z, freshSnow(x, 2, z), 'snow');
        } else {
          g.set(x, 2, z, slateAshlar(x, 2, z), 'ashlar');
        }
      } else {
        // Slush melt zone around ground watch-brazier at (99, 82)
        const nearBrazier = Math.hypot(x - 99, z - 82) < 9.5;
        if (nearBrazier) {
          g.set(x, 2, z, slateAshlar(x, 2, z), 'ashlar');
        } else {
          g.set(x, 2, z, freshSnow(x, 2, z), 'snow');
        }
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, graniteBoulder, 'stone');

  // Sculpted snowdrifts banking up against outer flanks & rear walls
  for (const [sx, sz, rx, ry, rz] of [
    [16, 16, 10, 4, 9], [16, 86, 9, 4, 8],
    [132, 16, 10, 4, 8], [132, 86, 9, 4, 8],
    [34, 24, 14, 4, 7], [116, 22, 14, 3, 6],
  ]) {
    g.ellipsoid(sx, 2, sz, rx, ry, rz, freshSnow, 'snow');
  }

  // ---------------------------------------------------------------------------
  // 2. Monumental Pass Boulders & Notched Spruce-Log Barricade Breastworks
  // ---------------------------------------------------------------------------
  // West craggy granite bastion supporting guard tower (x:10..52, z:28..72)
  g.ellipsoid(28, 12, 48, 19, 13, 18, graniteBoulder, 'stone');
  g.ellipsoid(18, 16, 42, 10, 14, 12, graniteBoulder, 'stone');
  g.ellipsoid(42, 10, 56, 12, 11, 14, graniteBoulder, 'stone');
  // Snow caps clinging to west bastion boulder shoulders
  g.ellipsoid(14, 27, 42, 8, 3, 9, freshSnow, 'snow');
  g.ellipsoid(44, 20, 62, 6, 2, 7, freshSnow, 'snow');
  // Icicles hanging firmly anchored beneath west north-facing snow-granite shoulder
  for (const ix of [16, 22, 29]) {
    g.box(ix, 20, 31, ix + 1, 26, 33, glacialIce, 'ice');
    g.box(ix - 1, 24, 31, ix + 2, 27, 41, freshSnow, 'snow');
  }

  // East boulder & log parapet wall protecting the command table alcove (x:95..140, z:26..70)
  g.ellipsoid(124, 10, 48, 15, 11, 18, graniteBoulder, 'stone');
  g.ellipsoid(108, 9, 32, 13, 10, 9, graniteBoulder, 'stone');
  g.ellipsoid(130, 19, 48, 10, 3, 13, freshSnow, 'snow');
  // Notched horizontal spruce-log chestwork wall flanking passage edge (x:94..102 & x:46..54)
  for (let y = 3; y <= 26; y += 5) {
    g.box(46, y, 36, 54, y + 4, 68, spruceLog, 'timber');
    g.box(45, y + 1, 69, 54, y + 3, 70, sawnEndgrain, 'endgrain');
    g.box(45, y + 1, 34, 54, y + 3, 35, sawnEndgrain, 'endgrain');
  }
  // Sharpened spruce defense stakes crowning east boulder parapet
  for (let x = 98; x <= 134; x += 5) {
    const h = 24 + Math.round(hash2(x, 31, 557) * 9);
    drawSharpenedLog(g, x, 28, 3, h, 2.0, spruceLog, sawnEndgrain, 4);
  }
  // Low stone retaining wall on east front right corner outside spiked barricade
  g.box(95, 2, 66, 135, 10, 70, slateAshlar, 'ashlar');
  g.box(95, 11, 66, 135, 12, 70, freshSnow, 'snow');

  // ---------------------------------------------------------------------------
  // 3. Spiked Forged-Iron Road-Spikes Flanking Approach Shoulders (+Z)
  // ---------------------------------------------------------------------------
  // Strictly clear of open central raid passage x in [56..91]!
  const drawIronRoadSpikes = (x0, x1, czPos) => {
    // Heavy iron-strapped timber sleeper beam anchored flat on pass ground
    g.box(x0, 2, czPos - 3, x1, 6, czPos + 3, spruceLog, 'timber');
    g.box(x0, 3, czPos - 4, x0 + 2, 7, czPos + 4, darkIron, 'iron');
    g.box(x1 - 2, 3, czPos - 4, x1, 7, czPos + 4, darkIron, 'iron');
    // Bristling angled forged-iron spikes pointing sharply toward +Z traffic!
    // (2x2x2 thick shafts keep spikes solidly 6-connected at both LOD0 and LOD1!)
    for (let x = x0 + 3; x <= x1 - 3; x += 6) {
      g.box(x - 1, 5, czPos - 2, x + 2, 7, czPos + 2, darkIron, 'iron'); // iron socket collar
      // Upward-forward forged steel pike blade (2x2x2 solid core -> honed steel tip)
      drawBeam6(g, x, 6, czPos, x, 17, czPos + 9, darkIron, 'iron', 1, 1, 1);
      drawBeam6(g, x, 15, czPos + 7, x, 20, czPos + 11, honedSteel, 'forged_metal', 1, 1, 1);
      // Secondary lower defensive prong
      drawBeam6(g, x, 5, czPos - 1, x, 12, czPos - 6, honedSteel, 'forged_metal', 1, 1, 1);
    }
  };
  drawIronRoadSpikes(14, 51, 78);
  drawIronRoadSpikes(106, 137, 78); // leaves clean alcove space for ground brazier at (99, 82)

  // ---------------------------------------------------------------------------
  // 4. Tall Lashed Spruce-Log Guard Tower (West Bastion x:18..50, y:18..123!)
  // ---------------------------------------------------------------------------
  const legPosts = [[20, 36], [46, 36], [20, 62], [46, 62]];
  for (const [px, pz] of legPosts) {
    // Anchor stout spruce corner logs deep into granite bastion down to y=6!
    g.box(px, 6, pz, px + 3, 86, pz + 3, spruceLog, 'timber');
    // Dark iron lashing collars binding posts
    for (const by of [28, 44, 62, 78]) {
      g.box(px - 1, by, pz - 1, px + 4, by + 2, pz + 4, darkIron, 'iron');
    }
  }
  // X-cross diagonal timber pole bracing between all 4 tower faces
  const braceFace = (x0, z0, x1, z1, y0, y1) => {
    drawBeam6(g, x0, y0, z0, x1, y1, z1, spruceLog, 'timber', 1, 1, 1);
    drawBeam6(g, x1, y0, z1, x0, y1, z0, spruceLog, 'timber', 1, 1, 1);
  };
  braceFace(21, 37, 47, 37, 28, 60);
  braceFace(21, 63, 47, 63, 28, 60);
  braceFace(21, 37, 21, 63, 28, 60);
  braceFace(47, 37, 47, 63, 28, 60);
  // Intermediate sentry landing platform at y = 44
  g.box(19, 43, 35, 50, 45, 66, spruceDeckXZ, 'timber');
  // Elevated firing gallery platform overhanging slightly at y = 64..66
  g.box(16, 64, 32, 53, 66, 69, spruceDeckXZ, 'timber');
  for (let x = 18; x <= 51; x += 6) {
    g.box(x, 62, 31, x + 1, 63, 70, sawnEndgrain, 'endgrain');
  }
  // Solid planked waist-high firing breastwork around gallery with dark iron corner spikes
  g.box(16, 67, 32, 53, 76, 34, sprucePlankXY, 'timber');
  g.box(16, 67, 67, 53, 76, 69, sprucePlankXY, 'timber');
  g.box(16, 67, 32, 18, 76, 69, sprucePlankXY, 'timber');
  g.box(51, 67, 32, 53, 76, 69, sprucePlankXY, 'timber');
  // Corner raider thorn spikes (`marches_ironthorn` emblem!)
  for (const [tx, tz] of [[16, 32], [52, 32], [16, 68], [52, 68]]) {
    g.box(tx - 1, 76, tz - 1, tx + 2, 79, tz + 2, darkIron, 'iron');
    g.box(tx, 79, tz, tx + 1, 84, tz + 1, honedSteel, 'forged_metal');
  }
  // Round iron-rimmed raider boss shields hanging on front gallery face
  for (const sx of [26, 42]) {
    g.ellipsoid(sx, 71, 70, 4, 4, 1.2, darkIron, 'iron');
    g.ellipsoid(sx, 71, 71, 1.6, 1.6, 1, honedSteel, 'forged_metal');
  }
  // Snow-dusted steep pitched spruce-and-slate tower roof (y: 86..108) with continuous organic drifts
  for (let z = 29; z <= 72; z += 1) {
    for (let dx = -21; dx <= 21; dx += 1) {
      const rx = 34 + dx;
      const dist = Math.abs(dx);
      const yBase = Math.round(108 - dist * 1.05);
      // Solid timber roof deck + natural thick wind-swept snow blanket (showing slate peeking along edges)
      g.box(rx, yBase, z, rx, yBase + 1, z, spruceLog, 'timber');
      const driftMask = Math.sin(z * 0.14 + dx * 0.18) * 0.35 + hash2(rx >> 2, z >> 2, 563) * 0.55;
      if (dist <= 18 && driftMask > 0.12) {
        g.box(rx, yBase + 2, z, rx, yBase + 3, z, freshSnow, 'snow');
      } else {
        g.set(rx, yBase + 2, z, shadeColorHex(0x4a525e, 0.95), 'ashlar');
      }
      // Icicles dripping off outer roof eaves
      if (dist === 20 && z % 5 === 0) {
        const icLen = 4 + Math.round(hash2(rx, z, 569) * 4);
        g.box(rx, yBase - icLen, z, rx + 1, yBase - 1, z + 1, glacialIce, 'ice');
      }
    }
    // Iron-spined timber ridge beam
    g.box(33, 110, z, 35, 112, z, darkIron, 'iron');
  }
  // Seal front & rear gable A-frame triangles solidly with horizontal spruce planks + lookout slit
  for (const gz of [33, 68]) {
    for (let dx = -16; dx <= 16; dx += 1) {
      const yTop = Math.round(108 - Math.abs(dx) * 1.05);
      for (let y = 76; y <= yTop; y += 1) {
        // Carve crisp central lookout opening inside the gable
        if (Math.abs(dx) <= 6 && y >= 79 && y <= 89) continue;
        g.set(34 + dx, y, gz, sprucePlankXY(34 + dx, y, gz), 'timber');
      }
    }
  }
  // Ironthorn finial spikes along ridge crest
  for (let z = 34; z <= 66; z += 10) {
    g.box(33, 112, z, 35, 116, z + 1, honedSteel, 'forged_metal');
  }
  // Tall rear-corner spruce banner mast reaching EXACT y = 122..123 (6.20m on LOD0 & LOD1!)
  g.box(34, 108, 48, 35, 121, 49, spruceLog, 'timber');
  g.box(34, 122, 48, 35, 123, 49, honedSteel, 'forged_metal');
  // Tattered black-and-rust raider pennant (2 vox thick!)
  for (let dx = 1; dx <= 20; dx += 1) {
    const wz = Math.round(Math.sin(dx * 0.30) * 2);
    const droop = Math.round(dx * 0.12);
    const hh = Math.max(2, Math.round(4 - dx * 0.12));
    for (let y = 115 - hh - droop; y <= 115 + hh - droop; y += 1) {
      if (dx > 14 && Math.abs(y - (115 - droop)) < (dx - 13) * 0.65) continue;
      const col = (y === 115 - hh - droop || y === 115 + hh - droop || dx % 5 === 0) ? raiderBlack : raiderCloth;
      g.box(35 + dx, y, 48 + wz, 35 + dx, y, 49 + wz, col, 'fabric');
    }
  }

  // ---------------------------------------------------------------------------
  // 5. High Overhead Raider Toll Cross-Beam Arch (strictly y >= 54 over road!)
  // ---------------------------------------------------------------------------
  // Heavy log beam spanning from west tower (x:47) across passage to east anchor post (x:99)
  g.box(96, 2, 48, 99, 64, 51, spruceLog, 'timber');
  g.box(95, 52, 47, 100, 55, 52, darkIron, 'iron');
  g.box(46, 55, 47, 100, 60, 52, spruceLog, 'timber');
  g.box(47, 54, 48, 99, 55, 51, darkIron, 'iron');
  // Sturdy timber knee-brace shoulders strictly outside passage x=[56..91]!
  drawBeam6(g, 50, 44, 49, 55, 54, 49, spruceLog, 'timber', 0, 1, 1);
  drawBeam6(g, 95, 44, 49, 92, 54, 49, spruceLog, 'timber', 0, 1, 1);
  // Jagged iron thorn warning teeth along cross-beam top
  for (let x = 58; x <= 90; x += 8) {
    g.box(x, 60, 49, x + 1, 66, 50, honedSteel, 'forged_metal');
  }
  // Ragged crimson & black raider warning pennants tucked cleanly above y=52?
  // Wait: DOOR_PROBE checks y=3..52, so drape banners tightly between y=53..55 or outside x=[56..91]!
  // Let's hang two dramatic vertical banners right on the tower/post faces at x=50..54 and x=92..96!
  g.box(51, 34, 52, 55, 55, 53, raiderCloth, 'fabric');
  g.box(52, 34, 52, 54, 55, 53, raiderBlack, 'fabric');
  g.box(92, 34, 52, 95, 55, 53, raiderCloth, 'fabric');
  g.box(93, 34, 52, 94, 55, 53, raiderBlack, 'fabric');

  // ---------------------------------------------------------------------------
  // 6. Fur-Draped Command Table in Sheltered East Alcove (x:100..130, z:38..62)
  // ---------------------------------------------------------------------------
  // Dressed slate stepped alcove floor platform (y = 3..5)
  g.box(96, 3, 36, 134, 5, 65, slateAshlar, 'ashlar');
  // Heavy rough-hewn spruce plank lean-to canopy roof over command alcove
  g.box(100, 5, 36, 102, 38, 38, spruceLog, 'timber');
  g.box(128, 5, 36, 130, 38, 38, spruceLog, 'timber');
  g.box(100, 5, 60, 102, 30, 62, spruceLog, 'timber');
  g.box(128, 5, 60, 130, 30, 62, spruceLog, 'timber');
  for (let z = 34; z <= 64; z += 1) {
    const t = (z - 34) / 30;
    const cy = Math.round(39 - t * 9);
    g.box(98, cy, z, 132, cy + 1, z, spruceLog, 'timber');
    for (let x = 98; x <= 132; x += 1) {
      const snowPile = Math.sin(x * 0.16 + z * 0.12) * 0.35 + hash2(x >> 2, z >> 2, 571) * 0.55;
      if (z <= 56 || snowPile > 0.25) {
        g.set(x, cy + 2, z, freshSnow(x, cy + 2, z), 'snow');
      }
    }
  }
  // Sturdy heavy oak/spruce command table (x:104..126, z:44..56, tabletop at y = 14..15)
  g.box(105, 5, 45, 107, 13, 47, spruceLog, 'timber');
  g.box(123, 5, 45, 125, 13, 47, spruceLog, 'timber');
  g.box(105, 5, 53, 107, 13, 55, spruceLog, 'timber');
  g.box(123, 5, 53, 125, 13, 55, spruceLog, 'timber');
  g.box(104, 13, 44, 126, 15, 56, spruceDeckXZ, 'timber');
  // Thick wolf-grey & brown bear-pelt fur rug draped richly over the table edge!
  for (let z = 44; z <= 58; z += 1) {
    for (let x = 105; x <= 116; x += 1) {
      const edgeTrim = x === 105 || x === 116 || z === 44 || z === 58;
      if (z <= 56) {
        g.set(x, 16, z, edgeTrim ? wolfFur(x, 16, z) : bearFur(x, 16, z), 'fur');
      } else {
        // Hanging draped pelt lip over front (+Z) tabletop edge!
        g.box(x, 11, 56, x, 16, 57, edgeTrim ? wolfFur(x, 13, 57) : bearFur(x, 13, 57), 'fur');
      }
    }
  }
  // Pinned parchment raid-map on right half of table
  g.box(118, 16, 46, 125, 16, 54, mapParchment, 'fabric');
  g.box(121, 17, 49, 122, 17, 51, raiderCloth, 'fabric'); // crimson wax seal / ambush mark
  // Iron dagger paperweight & looted brass goblet standing on the map/fur
  g.box(119, 17, 47, 123, 17, 47, honedSteel, 'forged_metal');
  g.box(112, 17, 48, 114, 20, 50, brassLoot, 'brass');
  g.box(113, 20, 49, 113, 21, 49, brassLoot, 'brass');
  // Fur-covered rough log stool pushed tucked behind command table
  g.box(112, 5, 39, 118, 10, 42, spruceLog, 'timber');
  g.box(112, 10, 39, 118, 11, 42, wolfFur, 'fur');

  // ---------------------------------------------------------------------------
  // 7. Glowing Ember Watch-Braziers (`emissive_rune`)
  // ---------------------------------------------------------------------------
  // Grounded sentinel watch-brazier flanking east raid passage shoulder (melts snow ring!)
  drawBrazier(g, 99, 3, 82, darkIron, emberGlow, { bowlY: 11, radius: 5, flameHeight: 5, legSpread: 4 });
  // Elevated watch-beacon brazier blazing atop west tower front parapet!
  drawBrazier(g, 46, 66, 61, darkIron, emberGlow, { bowlY: 73, radius: 4, flameHeight: 5, legSpread: 4 });

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_central_raid_passage`,
      minX: -0.9,
      maxX: 0.9,
      minZ: -2.3,
      maxZ: 2.3,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_command_alcove_floor`,
      minX: 1.1,
      maxX: 3.0,
      minZ: -0.8,
      maxZ: 0.65,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_west_tower_gallery`,
      minX: -2.9,
      maxX: -1.05,
      minZ: -1.0,
      maxZ: 0.85,
      topY: 3.35,
      bottomY: 3.2,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishOutlawHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    heightGroundShade: 0.16,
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
  name: '霜脊铁棘劫道关',
  nameEn: 'Alpine Raider Pass Barricade',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  forbidStaticWater,
  surfaceSpans: SURFACE_SPANS,
  doorProbe: DOOR_PROBE,
  buildVisual,
  build,
});

export default entry;
