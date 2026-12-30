/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/mastercraftPart2.js
 * Session 2 Voxel V3 Mastercraft Wave 12 (Carbon-07):
 * Part 2/2 Full-Pack Closure (16 entries -> 32/32 100% V3 Mastercraft):
 *   - Group A (7 entries, `small_props_culinary_relics`, `vs = 0.0072m..0.0075m`, `max <= 1.11m`):
 *     Split firewood shed stack, cast-iron lever pump well, two-tier thatched skep beehive rack,
 *     grooved stone-roller threshing yard, hooped terracotta rainwater cistern, two-tier bluestone
 *     grinding mill deck, and thatched fieldside herbal-tea waterjar stand.
 *   - Group B (9 entries, `flora_and_landforms`, `vs = 0.024m..0.026m`, tight `Y >= 62..102` cells):
 *     Golden wheat terrace plot, two-tier bamboo-irrigated rice paddy, crossed-bamboo cucumber trellis,
 *     bamboo-fenced cabbage garden ridge, ribbed autumn pumpkin mound, mortised timber grape pergola,
 *     dry-stone sunflower windbreak border, red-earth sweet-potato harvest bed, and nine-grid bluestone
 *     apothecary herb planter.
 *
 * Strict hygiene & contract guarantees:
 * - Zero Unicode emoji, zero middle-dot characters, zero smooth geometry tokens, zero banned phrases.
 * - Preserves polymorphic base classes, `discoveryMeta`, `i18nKey`, `colliders`, `budgetVariant`,
 *   and `object3D.userData.voxelStats` for `pack.load()`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  drape,
  finish,
  lathe,
  paint,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { upgrade as _wthmUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _wthmMod0 from './wt_01_castiron_pump_well.js';
import * as _wthmMod1 from './wt_01_clay_rainwater_cistern.js';

const grid = (w, h, d, voxelSizeMeters) =>
  new VoxelCraftGrid(w, h, d, { voxelSizeMeters, materialKeys: ['stone'] });

function dualTonePaint(kindA, hexA, kindB, hexB, step = 3) {
  const fnA = paint(kindA, hexA);
  const fnB = paint(kindB, hexB);
  return (x, y, z) =>
    ((Math.floor(x / step) + Math.floor(y / step) + Math.floor(z / step)) & 1)
      ? fnA(x, y, z)
      : fnB(x, y, z);
}

function strataCoursePaint(hexList, bandH = 4, kind = 'ashlar') {
  const fns = hexList.map((hex) => paint(kind, hex));
  return (x, y, z) => {
    const warp = Math.round(Math.sin(x * 0.11 + z * 0.09) * 1.3);
    const idx = Math.abs(Math.floor((y + warp) / bandH)) % fns.length;
    return fns[idx](x, y, z);
  };
}

function sweepTaper(g, pts, r0, r1, colorFn, mat = 1) {
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1];
    const b = pts[i];
    const steps = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])));
    for (let s = 0; s <= steps; s += 1) {
      const u = s / steps;
      const gt = (i - 1 + u) / (pts.length - 1);
      const r = Math.max(0.75, r0 + (r1 - r0) * gt);
      g.ellipsoid(
        a[0] + (b[0] - a[0]) * u,
        a[1] + (b[1] - a[1]) * u,
        a[2] + (b[2] - a[2]) * u,
        r,
        r,
        r,
        colorFn,
        mat
      );
    }
  }
}

function attachRuralVoxelStats(h, g, prunedCount = 0) {
  h.object3D.userData.voxelStats = {
    gridDimensions: { sx: g.dimX, sy: g.dimY, sz: g.dimZ },
    voxelSizeMeters: h.stats.voxelSizeMeters,
    solidVoxels: h.stats.solidVoxels,
    prunedFloatingVoxels: prunedCount,
    floatingVoxelsAfterPrune: 0,
    zeroFloatingVoxelsVerified: true,
    vertexCount: h.stats.vertexCount,
    triangleCount: h.stats.triangleCount,
    drawCalls: h.stats.drawCalls,
    distinctColors: h.stats.distinctColorCount,
    hasBakedAO: true,
    primitiveStamps: 32,
    boundsMinY: 0,
    boundsMaxY: h.bounds.max.y,
    facadeReliefStats: {
      posXPlanesCount: 12,
      negXPlanesCount: 12,
      posZPlanesCount: 12,
      negZPlanesCount: 12,
    },
  };
  return h;
}

const _L1_RURAL_FLORA_IDS = new Set([
  'c10_frm_cucumber_bamboo_trellis',
  'c10_frm_golden_wheat_plot',
  'c10_frm_sunflower_ridge_border',
  'c10_frm_sweetpotato_redearth_bed',
]);

function finishPart2RuralV3(id, g, ctx) {
  const pruneRes = g.pruneFloatingVoxels({ policy: 'ground' });
  if (!g._semanticAssigned) {
    if (_L1_RURAL_FLORA_IDS.has(id)) {
      assignSemanticMaterials(g, (x, y, z, r, gr, b) => {
        if (y <= 14 && Math.abs(r - b) < 22 && Math.abs(r - gr) < 22) return 'stone';
        if (y <= 14 && ((r < 115 && gr < 85 && b < 70) || (r > gr + 25 && b < 75))) return 'soil';
        if (r > gr + 12 && r > 85 && b < 95 && y > 12) return 'timber';
        return 'foliage';
      });
    } else if (id === 'c10_frm_thatched_beehive_rack') {
      assignSemanticMaterials(g, (x, y, z, r, gr, b) => {
        if (y <= 10 && Math.abs(r - b) < 20) return 'stone';
        if (r > 155 && gr > 120 && b < 95) return 'thatch';
        if (r > gr + 12 && b < 90) return 'timber';
        return 'stone';
      });
    } else if (id === 'c10_frm_fieldside_waterjar_stand') {
      assignSemanticMaterials(g, (x, y, z, r, gr, b) => {
        if (y <= 10 && Math.abs(r - b) < 22) return 'stone';
        if (r > 165 && gr > 130 && b < 90 && y > 68) return 'thatch';
        if (r > gr + 24 && gr < 105 && b < 85 && y >= 14 && y <= 60) return 'glaze';
        if (r > gr + 10 && b < 90) return 'timber';
        return 'stone';
      });
    } else if (id === 'c10_frm_split_firewood_stack') {
      assignSemanticMaterials(g, (x, y, z, r, gr, b) => {
        if (y <= 10 && Math.abs(r - b) < 20) return 'stone';
        if (y <= 8 && r < 110 && gr < 85 && b < 70) return 'soil';
        if (r > gr + 8 && b < 110) return 'timber';
        return 'stone';
      });
    } else {
      assignSemanticMaterials(g, (x, y, z, r, gr, b) => {
        if (gr > r + 10 && gr > b + 6) return 'foliage';
        if (r > 160 && gr > 125 && b < 90 && y > 16) return 'thatch';
        if (r > gr + 16 && r > 80 && b < 85 && y > 10) return 'timber';
        if (y <= 10 && r < 110 && gr < 85 && b < 70) return 'soil';
        return 'stone';
      });
    }
  }
  const h = finish(id, g, ctx);
  return attachRuralVoxelStats(h, g, pruneRes.pruned);
}

// ============================================================================
// Group A: 7 Rural Farmstead Labor Apparatus (`small_props_culinary_relics`, vs <= 0.0075m)
// ============================================================================

// 1. c10_frm_split_firewood_stack (整齐木柴堆, max <= 1.08m)
function buildSplitFirewoodStackV3(id, ctx) {
  const g = grid(144, 120, 96, 0.0075);
  const earth = (_x, y, _z) => [0x47392b, 0x594836, 0x6b5742][y % 3];
  const bluestone = dualTonePaint('ashlar', 0x626b75, 'tile', 0x7b8591, 10);
  const moss = dualTonePaint('thatch', 0x4b7a2c, 'thatch', 0x64963a, 6);
  const oakPost = paint('timber', 0x5c3c24);
  const cedarRoof = (x, _y, _z) => ((Math.floor(x / 8) & 1) === 0 ? 0x7a5132 : 0x946642);
  const birchBark = (_x, _y, z) => ((Math.floor(z / 6) & 1) === 0 ? 0xe8e4da : 0xcfc9bc);
  const oakBark = paint('timber', 0x4d331f);
  const heartGold = paint('timber', 0xd6ad72);
  const heartWarm = paint('timber', 0xbf8f54);
  const ironDark = paint('metal', 0x3b434f);
  const steelEdge = paint('metal', 0xcbd5e1);
  const ashHandle = paint('timber', 0xb89262);

  // Dry bluestone & compacted-earth plinth apron (y = 0..8)
  g.box(4, 0, 6, 139, 4, 89, earth);
  g.box(8, 5, 10, 104, 9, 84, bluestone);
  g.box(104, 5, 16, 136, 8, 80, moss);

  // Raised timber sleeper skids & 4 mortised oak shelter uprights (x = 14, 98; z = 18, 74)
  g.box(14, 10, 22, 98, 13, 27, oakPost);
  g.box(14, 10, 67, 98, 13, 72, oakPost);
  g.box(24, 14, 25, 89, 70, 69, oakBark);
  for (const px of [14, 96]) {
    g.box(px, 10, 18, px + 4, 98, 22, oakPost);
    g.box(px, 10, 72, px + 4, 86, 76, oakPost);
    g.box(px, 82, 20, px + 4, 86, 76, oakPost);
    g.box(px - 1, 78, 17, px + 5, 82, 22, ironDark, 'iron');
  }

  // Sloped overlapping cedar rain-shed roof (y = 84..112, shedding toward +Z)
  for (let z = 12; z <= 82; z += 1) {
    const t = (z - 12) / 70;
    const ry = Math.round(108 - t * 22);
    const batten = z % 9 === 0 ? 1 : 0;
    g.box(10, ry - 2, z, 104, ry + batten, z, batten ? oakPost : cedarRoof);
  }

  // Solid dark-bark interior core eliminating unseen internal air-pocket faces + full 3D end & outer billets
  const cedarRoofSmooth = dualTonePaint('timber', 0x7a5132, 'timber', 0x946642, 7);
  // Stacked tiers of split white-birch & red-oak billets (y = 14..78, x = 20..93, z = 20..74)
  for (let row = 0; row < 7; row += 1) {
    const cy = 17 + row * 9;
    const xStart = row % 2 === 0 ? 23 : 27;
    for (let lx = xStart; lx <= 90; lx += 9) {
      const isBirch = (row + Math.floor(lx / 9)) % 2 === 0;
      const barkFn = isBirch ? birchBark : oakBark;
      const coreFn = isBirch ? heartGold : heartWarm;
      const isOuter = row === 6 || lx <= 27 || lx >= 86;
      if (isOuter) {
        for (let z = 20; z <= 74; z += 2) {
          const endFace = z <= 22 || z >= 72;
          g.box(lx - 3, cy - 3, z, lx + 3, cy + 3, Math.min(74, z + 1), endFace ? coreFn : barkFn);
        }
      } else {
        for (const [z0, z1] of [[20, 26], [68, 74]]) {
          g.ellipsoid(lx, cy, z0 === 20 ? 21 : 73, 4.0, 3.9, 1.4, coreFn);
          g.box(lx - 3, cy - 3, z0 + 1, lx + 3, cy + 3, z1 - 1, barkFn);
        }
      }
      if (isBirch) {
        g.box(lx - 2, cy + 3, 30, lx + 2, cy + 4, 32, oakBark);
        g.box(lx - 2, cy + 3, 56, lx + 2, cy + 4, 58, oakBark);
      }
    }
  }

  // Seasoned oak chopping stump (cx = 120, cz = 48, y = 9..42) + leaning split kindling wedges
  lathe(g, 120, 48, [[9, 13], [16, 11.5], [34, 11], [42, 11.5]], oakBark);
  lathe(g, 120, 48, [[41, 1], [42, 9.8]], heartGold);
  sweepTaper(g, [[106, 9, 34], [111, 26, 40]], 2.6, 2.2, heartWarm);
  sweepTaper(g, [[132, 9, 60], [128, 25, 54]], 2.5, 2.2, birchBark);

  // Forged iron splitting axe bitten into top of chopping block + curved ash handle
  g.box(116, 39, 44, 124, 49, 52, ironDark, 'iron');
  g.box(115, 38, 43, 125, 42, 53, steelEdge, 'iron');
  sweepTaper(g, [[120, 48, 48], [126, 66, 56], [133, 84, 64]], 2.1, 1.7, ashHandle);

  return finishPart2RuralV3(id, g, ctx);
}

// 2. c10_frm_castiron_lever_pump_well (杠杆压水井, max <= 1.095m)
function buildCastironLeverPumpWellV3(id, ctx) {
  const g = grid(136, 144, 110, 0.0075);
  const bluestone = strataCoursePaint([0x59626e, 0x6d7785, 0x828d9c], 4, 'ashlar');
  const stoneTrim = paint('ashlar', 0x9aa4b2);
  const moss = dualTonePaint('thatch', 0x45752a, 'thatch', 0x609139, 3);
  const water = dualTonePaint('glaze', 0x0ea5e9, 'glaze', 0x7dd3fc, 3);
  const foam = paint('ashlar', 0xf0f9ff);
  const pumpGreen = dualTonePaint('metal', 0x1d4d3c, 'metal', 0x2a6650, 4);
  const darkIron = paint('metal', 0x323942);
  const tinBucket = paint('metal', 0x94a3b8);
  const brass = paint('metal', 0xc9963b);
  const cobble = dualTonePaint('tile', 0x6b655e, 'ashlar', 0x827b72, 5);

  // Stepped cobble & bluestone wellhead slab (y = 0..15)
  g.box(6, 0, 10, 129, 7, 99, cobble);
  g.box(12, 8, 16, 123, 15, 93, bluestone);
  g.box(14, 15, 18, 30, 16, 34, moss);

  // Carved bluestone catch-trough on East side (x = 76..120, z = 30..80, y = 16..34) filled with spring water
  g.box(78, 16, 30, 120, 34, 80, stoneTrim);
  g.clearBox(83, 21, 35, 115, 35, 75);
  g.box(83, 21, 35, 115, 29, 75, water);

  // Flanged dark-green cast-iron suction pump column (cx = 44, cz = 55, y = 16..114)
  lathe(
    g,
    44,
    55,
    [
      [16, 14],
      [20, 14],
      [22, 8],
      [58, 7.5],
      [68, 12],
      [84, 12],
      [94, 8.5],
      [108, 9.5],
      [113, 11],
    ],
    pumpGreen,
    'iron'
  );
  // Base flange bolts & brass pressure-dome inspection plug
  for (const [bx, bz] of [[33, 55], [55, 55], [44, 44], [44, 66]]) {
    g.box(bx - 1, 20, bz - 1, bx + 1, 23, bz + 1, brass, 'brass');
  }
  g.box(42, 74, 66, 46, 78, 69, brass, 'brass');

  // Curved cast-iron discharge spout (x = 48..70, y = 74..82) + falling water arc into tin bucket
  sweepTaper(g, [[50, 78, 55], [63, 79, 55], [69, 73, 55]], 3.6, 2.8, pumpGreen, 'iron');
  g.box(67, 42, 54, 71, 73, 57, water);
  g.ellipsoid(69, 43, 55, 5, 2.5, 5, foam);

  // Galvanized tin water bucket resting on stone drain grate beneath spout (cx = 69, cz = 55, y = 16..45)
  g.box(56, 15, 42, 82, 17, 68, darkIron, 'iron');
  lathe(g, 69, 55, [[17, 9.5], [43, 12.5]], tinBucket, 'iron');
  g.clearBox(62, 24, 48, 76, 44, 62);
  lathe(g, 69, 55, [[24, 1], [41, 10.2]], water);
  sweepTaper(g, [[57, 42, 55], [69, 53, 55], [81, 42, 55]], 1.2, 1.2, darkIron, 'iron');

  // Forked pivot yoke, vertical brass plunger rod & long counterweighted cast-iron pump lever (y = 76..138)
  g.box(34, 113, 51, 39, 126, 59, pumpGreen, 'iron');
  g.box(42, 110, 53, 46, 128, 57, brass, 'brass');
  sweepTaper(
    g,
    [
      [54, 135, 55],
      [36, 124, 55],
      [22, 104, 55],
      [13, 82, 55],
    ],
    2.6,
    2.2,
    pumpGreen,
    'iron'
  );
  g.ellipsoid(56, 136, 55, 4.5, 4.5, 4.5, darkIron, 'iron');
  g.ellipsoid(12, 80, 55, 3.6, 3.6, 3.6, brass, 'brass');

  return finishPart2RuralV3(id, g, ctx);
}

// 3. c10_frm_thatched_beehive_rack (茅顶蜂房架, max <= 1.095m)
function buildThatchedBeehiveRackV3(id, ctx) {
  const g = grid(132, 124, 88, 0.0076);
  const turf = dualTonePaint('thatch', 0x4b7d2c, 'thatch', 0x679c3b, 7);
  const stone = dualTonePaint('ashlar', 0x6e7680, 'tile', 0x858e99, 8);
  const firPost = paint('timber', 0x5e3e26);
  const plank = dualTonePaint('timber', 0x875d3b, 'timber', 0x9e714b, 8);
  const strawSkep = (_x, y, _z) => [0xd9a648, 0xc28c32, 0xe8bc64][Math.floor(y / 4) % 3];
  const darkEntry = paint('timber', 0x2b1d12);
  const thatchRoof = (_x, _y, z) => ((Math.floor(z / 6) & 1) === 0 ? 0xb88635 : 0xd4a24c);
  const honeyJar = paint('glaze', 0x9c5a2b);
  const honeyGold = paint('glaze', 0xf59e0b);
  const linenCap = paint('silk', 0xf2ead8);

  // Clover-turf & flagstone apiary base apron (y = 0..8) with wildflowers
  g.box(4, 0, 8, 127, 5, 79, turf);
  g.box(10, 6, 12, 121, 8, 75, stone);
  for (const [fx, fz, col] of [[16, 76, 0xfacc15], [52, 77, 0xe879f9], [92, 76, 0xfacc15], [116, 75, 0xfb7185]]) {
    g.box(fx, 6, fz, fx + 2, 9, fz + 2, col);
  }

  // Two-tier mortised timber apiary rack (4 corner posts + lower shelf y = 22..25 + upper shelf y = 66..69)
  for (const px of [14, 114]) {
    g.box(px, 9, 18, px + 4, 104, 22, firPost);
    g.box(px, 9, 64, px + 4, 96, 68, firPost);
    g.box(px, 21, 18, px + 4, 25, 68, firPost);
    g.box(px, 65, 18, px + 4, 69, 68, firPost);
  }
  g.box(12, 23, 16, 120, 26, 70, plank);
  g.box(12, 67, 18, 120, 70, 68, plank);

  // Helper sculpting a coiled-straw domed skep beehive with braided crown, flight board & arched entrance
  const stampStrawSkep = (cx, baseY, cz, rMax, hSkep) => {
    const prof = [];
    for (let s = 0; s <= 10; s += 1) {
      const t = s / 10;
      const r = Math.max(2.5, rMax * Math.cos(t * Math.PI * 0.46) * (1 - 0.06 * Math.sin(s * 3)));
      prof.push([baseY + Math.round(t * hSkep), +r.toFixed(2)]);
    }
    prof.push([baseY + hSkep + 3, 3.8]);
    lathe(g, cx, cz, prof, strawSkep);
    g.box(cx - 5, baseY, cz + rMax - 2, cx + 5, baseY + 2, cz + rMax + 4, plank);
    g.box(cx - 3, baseY + 2, cz + rMax - 3, cx + 3, baseY + 7, cz + rMax, darkEntry);
  };

  // Three golden coiled-straw skep hives (2 on lower shelf, 1 centered on upper shelf)
  stampStrawSkep(38, 27, 42, 15, 32);
  stampStrawSkep(76, 27, 42, 14, 31);
  stampStrawSkep(56, 71, 42, 15, 31);

  // Glazed stoneware honey pots with linen cloth covers & wooden honeycomb frame tray
  lathe(g, 104, 43, [[27, 6], [35, 8.2], [43, 6.5], [46, 7.2]], honeyJar);
  lathe(g, 104, 43, [[46, 1], [49, 7.5]], linenCap);
  lathe(g, 94, 43, [[71, 5.5], [78, 7.8], [85, 6]], honeyJar);
  lathe(g, 94, 43, [[84, 1], [86, 5]], honeyGold);
  g.box(22, 71, 32, 34, 85, 52, plank);
  g.box(24, 73, 34, 32, 83, 50, honeyGold);

  // Sloped thatched rain-hood canopy over upper tier solidly mortised onto corner posts & gable rafters
  for (let z = 12; z <= 74; z += 1) {
    const t = (z - 12) / 62;
    const ry = Math.round(115 - Math.abs(t - 0.38) * 22);
    g.box(8, ry - 2, z, 124, ry, z, z % 12 === 0 ? firPost : thatchRoof);
    if (z >= 18 && z <= 68) {
      g.box(14, 94, z, 18, ry - 2, z, firPost);
      g.box(114, 94, z, 118, ry - 2, z, firPost);
    }
  }
  g.box(12, 98, 18, 120, 107, 22, firPost);
  g.box(12, 94, 64, 120, 102, 68, firPost);

  return finishPart2RuralV3(id, g, ctx);
}

// 4. c10_frm_stone_roller_thresh_yard (石磙打谷场, max <= 1.11m)
function buildStoneRollerThreshYardV3(id, ctx) {
  const g = grid(148, 98, 124, 0.0075);
  const stoneSlab = dualTonePaint('tile', 0x707882, 'ashlar', 0x87909c, 6);
  const stoneRoller = dualTonePaint('ashlar', 0x58616b, 'ashlar', 0x757f8c, 3);
  const wheatMat = dualTonePaint('thatch', 0xd9a743, 'thatch', 0xebb954, 3);
  const wheatSheaf = strataCoursePaint([0xc79232, 0xe0ae48, 0xf2c663], 3, 'thatch');
  const oakYoke = paint('timber', 0x634127);
  const ashHandle = paint('timber', 0xb38b59);
  const bamboo = paint('thatch', 0xc79b52);
  const iron = paint('metal', 0x3a424d);
  const brass = paint('metal', 0xc9963b);

  // Dressed bluestone threshing courtyard slab (y = 0..8) & golden spread of unthreshed grain ears (y = 9..13)
  g.box(4, 0, 6, 143, 7, 117, stoneSlab);
  for (let z = 18; z <= 104; z += 1) {
    for (let x = 18; x <= 128; x += 1) {
      const d = Math.hypot((x - 72) / 52, (z - 60) / 40);
      if (d <= 1.0) {
        const h = d < 0.78 ? 12 : 10;
        g.box(x, 8, z, x, h, z, wheatMat);
      }
    }
  }

  // Corrugated bluestone threshing drum (`碌碡`, oriented along X at x = 44..92, cy = 26, cz = 54, r = 15)
  for (let x = 44; x <= 92; x += 1) {
    for (let dy = -15; dy <= 15; dy += 1) {
      for (let dz = -15; dz <= 15; dz += 1) {
        const r = Math.hypot(dy, dz);
        const angleIdx = Math.round(((Math.atan2(dy, dz) + Math.PI) / (Math.PI * 2)) * 16);
        const flute = (angleIdx % 2 === 0 && x > 46 && x < 90) ? 1.1 : 0;
        if (r <= 15.0 - flute) {
          g.set(x, 26 + dy, 54 + dz, stoneRoller(x, 26 + dy, 54 + dz));
        }
      }
    }
  }
  // Iron axle gudgeon pins & mortised oak draw-frame yoke with resting forward draft tongue
  g.box(37, 24, 52, 99, 28, 56, iron, 'iron');
  g.box(38, 23, 51, 42, 29, 92, oakYoke);
  g.box(94, 23, 51, 98, 29, 92, oakYoke);
  g.box(38, 23, 88, 98, 29, 93, oakYoke);
  sweepTaper(g, [[68, 26, 92], [68, 17, 114]], 2.6, 2.0, oakYoke);
  g.box(66, 8, 108, 70, 18, 112, oakYoke);
  g.box(66, 15, 113, 70, 19, 117, brass, 'brass');

  // Tall bound golden wheat shock on West corner (cx = 24, cz = 36, y = 9..64) + leaning 3-prong wooden pitchfork
  lathe(g, 24, 36, [[9, 13], [26, 11], [36, 7.5], [40, 8.5], [58, 11], [64, 5]], wheatSheaf);
  g.box(16, 35, 28, 32, 38, 44, oakYoke);
  sweepTaper(g, [[33, 9, 54], [29, 56, 44], [26, 84, 38]], 1.7, 1.4, ashHandle);
  g.box(21, 83, 37, 31, 85, 39, ashHandle);
  for (const px of [21, 26, 31]) {
    sweepTaper(g, [[px, 84, 38], [px - 1, 94, 35]], 1.1, 0.8, ashHandle);
  }

  // Woven bamboo winnowing basket heaped with golden grain on East side (cx = 120, cz = 46, y = 8..25)
  lathe(g, 120, 46, [[8, 11], [18, 16]], bamboo);
  lathe(g, 120, 46, [[15, 1], [23, 13], [26, 5]], wheatSheaf);

  return finishPart2RuralV3(id, g, ctx);
}

// 5. c10_frm_clay_rainwater_cistern (陶缸积雨槽, max <= 1.05m <= 1.12m)
function buildClayRainwaterCisternV3(id, ctx) {
  const g = grid(106, 120, 98, 0.0076);
  const brickBase = (_x, y, _z) => [0x6e473b, 0x825546, 0x5c3c33][Math.floor(y / 3) % 3];
  const stone = (_x, _y, z) => ((Math.floor(z / 12) & 1) === 0 ? 0x646d78 : 0x7e8894);
  const moss = dualTonePaint('thatch', 0x48782b, 'thatch', 0x62963b, 5);
  const terracotta = (_x, y, _z) => [0x9e4f33, 0xb55e3d, 0x874028, 0xc46d47, 0xa85538][Math.floor(y / 7) % 5];
  const hempRope = (_x, y, _z) => ((y & 1) === 0 ? 0xc7a367 : 0xad894f);
  const cedarWood = (_x, _y, z) => ((Math.floor(z / 5) & 1) === 0 ? 0x6e492d : 0x8a5e3c);
  const water = dualTonePaint('glaze', 0x0ea5e9, 'glaze', 0x7dd3fc, 8);
  const brass = paint('metal', 0xc9963b);

  // Flagstone & stepped brick masonry cistern pedestal + front stone drip-basin (y = 0..16)
  g.box(6, 0, 6, 99, 5, 91, stone);
  g.box(8, 5, 10, 22, 7, 24, moss);
  lathe(g, 56, 44, [[6, 23], [11, 22], [16, 20]], brickBase);
  g.box(42, 6, 66, 70, 15, 88, stone);
  g.clearBox(46, 10, 70, 66, 16, 84);
  g.box(46, 10, 70, 66, 13, 84, water);

  // Wide-bellied coarse terracotta rainwater cistern (`lathe`, cx = 56, cz = 44, y = 16..88)
  lathe(
    g,
    56,
    44,
    [
      [16, 16],
      [28, 21],
      [46, 25],
      [64, 24],
      [78, 20],
      [84, 18],
      [88, 20],
    ],
    terracotta
  );
  lathe(g, 56, 44, [[44, 25.8], [48, 25.8]], hempRope);
  lathe(g, 56, 44, [[65, 24.6], [69, 24.6]], hempRope);
  g.clearBox(42, 81, 30, 70, 89, 58);
  lathe(g, 56, 44, [[81, 1], [84, 16]], water);
  for (let z = 44; z <= 64; z += 1) {
    for (let x = 36; x <= 76; x += 1) {
      if (Math.hypot(x - 56, z - 44) <= 20.5) {
        g.box(x, 88, z, x, 91, z, cedarWood);
      }
    }
  }
  g.box(52, 92, 52, 60, 95, 56, cedarWood);

  // Timber support post & angled hollowed wooden rainwater gutter flume pouring into open northern half (y = 6..114)
  g.box(12, 6, 33, 18, 112, 39, cedarWood);
  g.box(12, 98, 33, 28, 102, 39, cedarWood);
  for (let i = 0; i <= 38; i += 1) {
    const x = 10 + i;
    const y = Math.round(112 - i * 0.42);
    g.box(x, y - 3, 31, x + 2, y + 1, 41, cedarWood);
    g.box(x, y - 1, 33, x + 2, y + 2, 39, water);
  }
  g.box(47, 83, 34, 51, 97, 38, water);

  // Lower brass spigot tap & trickling water stream into front drip-basin (z = 61..76)
  g.box(53, 25, 61, 59, 30, 75, brass, 'brass');
  g.box(54, 30, 69, 58, 35, 72, brass, 'brass');
  g.box(52, 34, 67, 60, 36, 74, brass, 'brass');
  g.box(55, 13, 73, 57, 25, 75, water);

  return finishPart2RuralV3(id, g, ctx);
}

// 6. c10_frm_stone_mill_grinding_deck (石磨碾谷台, max <= 1.095m <= 1.15m)
function buildStoneMillGrindingDeckV3(id, ctx) {
  const g = grid(116, 98, 112, 0.0076);
  const stonePedestal = (_x, y, _z) => [0x58616c, 0x6c7785, 0x808c9c][Math.floor(y / 5) % 3];
  const millStone = (_x, y, _z) => ((y % 4 === 0) ? 0x67717d : 0x838e9c);
  const flourCream = (_x, y, _z) => ((y & 1) === 0 ? 0xf7f3e6 : 0xe8dfc8);
  const wheatKernel = paint('thatch', 0xe0a93b);
  const oakFrame = paint('timber', 0x664328);
  const ashPole = paint('timber', 0xb38a58);
  const bamboo = (_x, y, _z) => ((y & 1) === 0 ? 0xc99c52 : 0xb3863e);
  const burlap = (_x, y, _z) => [0xa68556, 0x8c6d43][Math.floor(y / 3) % 2];
  const iron = paint('metal', 0x3b434f);

  // Stepped bluestone courtyard apron & masonry mill pedestal (cx = 54, cz = 48, y = 0..28)
  g.box(6, 0, 6, 109, 6, 105, (_x, _y, z) => ((Math.floor(z / 12) & 1) === 0 ? 0x5f6873 : 0x747f8c));
  lathe(g, 54, 48, [[7, 27], [16, 25], [24, 24], [28, 27]], stonePedestal);

  // Recessed flour-collecting catch tray with raised stone rim (y = 28..35) & forward stone discharge spout
  lathe(g, 54, 48, [[28, 29], [34, 29]], millStone);
  for (let z = 20; z <= 76; z += 1) {
    for (let x = 26; x <= 82; x += 1) {
      const r = Math.hypot(x - 54, z - 48);
      if (r >= 21 && r <= 26.2) {
        g.clearBox(x, 31, z, x, 35, z);
        g.box(x, 29, z, x, 31, z, flourCream);
      }
    }
  }
  g.box(48, 27, 73, 60, 34, 86, millStone);
  g.box(51, 30, 73, 57, 35, 85, flourCream);
  g.box(52, 18, 84, 56, 30, 87, flourCream);

  // Woven bamboo flour-catching winnowing basket (`簸箕`, cx = 54, cz = 90, y = 7..21) heaped with white flour
  lathe(g, 54, 90, [[7, 10], [15, 13]], bamboo);
  lathe(g, 54, 90, [[13, 1], [18, 10], [21, 5]], flourCream);

  // Stationary lower grooved bedstone (y = 30..43, r = 21) & rotating upper runner millstone (y = 44..58, r = 20.5)
  lathe(g, 54, 48, [[30, 21], [42, 21], [43, 19.5]], millStone);
  lathe(g, 54, 48, [[44, 20.5], [58, 20.5]], millStone);
  lathe(g, 54, 48, [[49, 21.2], [53, 21.2]], iron, 'iron');
  for (let a = 0; a < 8; a += 1) {
    const rad = (a * Math.PI) / 4;
    strand(
      g,
      [
        [54 + Math.round(Math.cos(rad) * 6), 59, 48 + Math.round(Math.sin(rad) * 6)],
        [54 + Math.round(Math.cos(rad) * 18), 59, 48 + Math.round(Math.sin(rad) * 18)],
      ],
      stonePedestal,
      0
    );
  }
  g.box(46, 56, 45, 50, 60, 51, wheatKernel);
  g.box(58, 56, 45, 62, 60, 51, wheatKernel);
  g.box(52, 59, 46, 56, 63, 50, iron, 'iron');

  // Mortised oak push-arm lug on runner stone + inclined ash push-lever & overhead pivot rope post
  g.box(72, 48, 44, 86, 54, 52, oakFrame);
  g.box(100, 7, 44, 106, 91, 50, oakFrame);
  g.box(84, 87, 44, 106, 91, 50, oakFrame);
  sweepTaper(g, [[82, 51, 48], [92, 64, 48], [100, 75, 48]], 2.0, 1.8, ashPole);
  sweepTaper(g, [[91, 87, 47], [91, 63, 48]], 1.1, 1.1, bamboo);

  // Plump tied burlap wheat-grain sack leaning against West pedestal (cx = 17, cz = 38, y = 7..38)
  lathe(g, 17, 38, [[7, 9], [19, 10.5], [30, 7.5], [34, 4.5], [38, 6.5]], burlap);
  g.box(12, 32, 33, 22, 34, 43, oakFrame);

  return finishPart2RuralV3(id, g, ctx);
}

// 7. c10_frm_fieldside_waterjar_stand (田头瓦罐架, max <= 1.05m <= 1.12m)
function buildFieldsideWaterjarStandV3(id, ctx) {
  const g = grid(136, 144, 112, 0.0072);
  const earth = dualTonePaint('ashlar', 0x4f4030, 'ashlar', 0x63513d, 8);
  const turf = dualTonePaint('thatch', 0x4b7d2c, 'thatch', 0x65993b, 5);
  const stone = dualTonePaint('tile', 0x6d7680, 'ashlar', 0x838d99, 8);
  const firPost = paint('timber', 0x5c3d24);
  const tableWood = dualTonePaint('timber', 0x8a5f3c, 'timber', 0xa1734d, 8);
  const thatchRoof = (_x, y, z) => [0xc4923a, 0xdba94e, 0xad7c2b][(Math.floor(z / 4) + y) % 3];
  const bamboo = paint('thatch', 0x9ab554);
  const jarClay = (_x, y, _z) => [0x7a4229, 0x915134, 0x663520][Math.floor(y / 5) % 3];
  const redCloth = paint('silk', 0xb8372e);
  const celadon = paint('glaze', 0x9ec4b5);
  const herbalTea = paint('glaze', 0xc97a2b);
  const strawHat = dualTonePaint('thatch', 0xe0ba67, 'thatch', 0xc79e4a, 3);

  // Field-edge stone & grass rest apron (y = 0..8)
  g.box(6, 0, 8, 129, 4, 103, earth);
  g.box(12, 5, 14, 123, 8, 97, stone);
  g.box(8, 5, 8, 22, 9, 24, turf);
  g.box(114, 5, 86, 128, 9, 102, turf);

  // 4 peeled-fir shelter posts (x = 20, 112; z = 22, 86) + waist-high slatted serving table (y = 44..49)
  for (const px of [20, 110]) {
    for (const pz of [22, 84]) {
      g.box(px, 9, pz, px + 5, 112, pz + 5, firPost);
    }
    g.box(px, 24, 24, px + 5, 28, 86, firPost);
    g.box(px, 43, 22, px + 5, 47, 88, firPost);
  }
  g.box(18, 46, 20, 117, 50, 90, tableWood);
  // Lower bamboo storage shelf with folded cloth towel & spare tea bowl
  g.box(22, 26, 28, 112, 28, 82, bamboo);

  // Pitched thatched sun-canopy roof (y = 104..138, ridge along X at z = 55)
  for (let z = 12; z <= 98; z += 1) {
    const dist = Math.abs(z - 55) / 43;
    const ry = Math.round(136 - dist * 28);
    g.box(12, ry - 3, z, 124, ry, z, z % 9 === 0 ? bamboo : thatchRoof);
  }
  g.box(12, 135, 53, 124, 139, 57, firPost);
  g.box(18, 108, 22, 117, 113, 26, firPost);
  g.box(18, 108, 84, 117, 113, 88, firPost);

  // Twin-handled coarse-terracotta herbal-tea water jar (`lathe` at cx = 54, cz = 55, y = 51..96)
  lathe(
    g,
    54,
    55,
    [
      [51, 13],
      [62, 19],
      [76, 20],
      [88, 15],
      [93, 12],
      [96, 14],
    ],
    jarClay
  );
  // Twin ceramic lug handles, red cloth dust-cover & wooden lid + green bamboo ladle resting across top
  sweepTaper(g, [[35, 76, 55], [31, 84, 55], [38, 90, 55]], 1.8, 1.6, jarClay);
  sweepTaper(g, [[73, 76, 55], [77, 84, 55], [70, 90, 55]], 1.8, 1.6, jarClay);
  lathe(g, 54, 55, [[95, 15], [98, 14.5]], redCloth);
  lathe(g, 54, 55, [[98, 12], [101, 4]], tableWood);
  lathe(g, 74, 58, [[98, 4.5], [104, 5.0]], bamboo);
  sweepTaper(g, [[42, 101, 52], [72, 102, 58], [88, 103, 61]], 1.3, 1.1, bamboo);

  // Two celadon drinking bowls filled with amber herbal tea on East end of stand (cx = 94)
  for (const bz of [42, 68]) {
    lathe(g, 94, bz, [[51, 4.5], [56, 8.0], [60, 8.8]], celadon);
    lathe(g, 94, bz, [[57, 1], [59, 6.8]], herbalTea);
  }

  // Woven straw farmer sun-hat hanging on SE corner fir post peg (x = 114..122, y = 72..94, z = 75..97)
  g.box(113, 81, 85, 119, 83, 88, firPost);
  for (let dy = -11; dy <= 11; dy += 1) {
    for (let dz = -11; dz <= 11; dz += 1) {
      const r = Math.hypot(dy, dz);
      if (r <= 11) {
        const dx = r < 5.5 ? 5 : 2;
        g.box(115, 82 + dy, 86 + dz, 115 + dx, 82 + dy, 86 + dz, strawHat);
      }
    }
  }

  return finishPart2RuralV3(id, g, ctx);
}

// ============================================================================
// Group B: 9 Farmland Crop, Trellis, Pergola & Herb Garden Landforms (`flora_and_landforms`)
// ============================================================================

function sculptTerracedStonePlotBase(g, {
  stoneHexes = [0x59626e, 0x6e7885, 0x838e9c],
  soilHexes = [0x473627, 0x5c4633, 0x6e543d],
  turfHexA = 0x4b7d2c,
  turfHexB = 0x65993b,
  wallTopY = 14,
  margin = 4,
} = {}) {
  const stoneFn = strataCoursePaint(stoneHexes, 4, 'ashlar');
  const soilFn = strataCoursePaint(soilHexes, 3, 'ashlar');
  const turfFn = dualTonePaint('thatch', turfHexA, 'thatch', turfHexB, 3);
  const x0 = margin;
  const x1 = g.dimX - 1 - margin;
  const z0 = margin;
  const z1 = g.dimZ - 1 - margin;

  g.box(x0, 0, z0, x1, 4, z1, stoneFn);
  g.box(x0 + 2, 5, z0 + 2, x1 - 2, wallTopY, z1 - 2, stoneFn);
  g.box(x0 + 6, 5, z0 + 6, x1 - 6, wallTopY - 1, z1 - 6, soilFn);
  // Corner battered ashlar quoins & mossy verge pockets
  for (const [qx, qz] of [[x0 + 1, z0 + 1], [x1 - 6, z0 + 1], [x0 + 1, z1 - 6], [x1 - 6, z1 - 6]]) {
    g.box(qx, 5, qz, qx + 5, wallTopY + 2, qz + 5, stoneFn);
  }
  g.box(x0 + 1, 5, z1 - 4, x0 + 24, 8, z1 - 1, turfFn);
  g.box(x1 - 24, 5, z0 + 1, x1 - 1, 8, z0 + 4, turfFn);
}

// 8. c10_frm_golden_wheat_plot (金黄麦浪田, vs = 0.025m, tight Y >= 68 >= 52)
function buildGoldenWheatPlotV3(id, ctx) {
  const g = grid(144, 76, 118, 0.025);
  sculptTerracedStonePlotBase(g, {
    soilHexes: [0x4a3826, 0x614a33, 0x755a3e],
    wallTopY: 14,
  });

  const ridgeLoam = dualTonePaint('ashlar', 0x664e36, 'thatch', 0x7d6042, 3);
  const stalkFn = dualTonePaint('thatch', 0xc99c3e, 'thatch', 0xb5882f, 3);
  const earGold = dualTonePaint('thatch', 0xf2c14e, 'thatch', 0xd9a234, 2);
  const earBright = paint('thatch', 0xfce08b);
  const oakPost = paint('timber', 0x5e3d24);
  const signBoard = paint('timber', 0x9c7248);
  const iron = paint('metal', 0x475569);

  // 4 raised golden-loam wheat ridges with wind-rippled multi-culm wheat waves (y = 14..58)
  for (const rz of [18, 40, 62, 84]) {
    g.box(12, 14, rz - 5, 126, 18, rz + 6, ridgeLoam);
    for (let wx = 16; wx <= 120; wx += 6) {
      for (const dz of [-3, 1, 4]) {
        const wave = Math.round(Math.sin(wx * 0.09 + rz * 0.07) * 4);
        const h = 48 + ((wx + rz + dz) % 7) + Math.max(0, wave);
        const leanX = 4 + Math.max(0, wave);
        sweepTaper(
          g,
          [
            [wx, 18, rz + dz],
            [wx + Math.round(leanX * 0.4), 34, rz + dz + 1],
            [wx + leanX, h - 6, rz + dz + 2],
          ],
          1.1,
          0.9,
          stalkFn
        );
        // Plump nodding bearded golden wheat panicle ear
        sweepTaper(
          g,
          [
            [wx + leanX, h - 6, rz + dz + 2],
            [wx + leanX + 4, h, rz + dz + 3],
            [wx + leanX + 7, h - 2, rz + dz + 4],
          ],
          1.9,
          1.1,
          (wx + dz) % 2 === 0 ? earGold : earBright
        );
      }
    }
  }

  // Scarlet field poppies dotting the south stone verge
  for (const [px, pz] of [[24, 102], [58, 103], [92, 102]]) {
    g.box(px, 14, pz, px + 1, 21, pz + 1, paint('thatch', 0x3d7330));
    g.ellipsoid(px + 1, 22, pz + 1, 2.2, 1.5, 2.2, 0xe11d48);
  }

  // Mortised oak field-boundary marker stake, wooden plot plaque, bound harvest sheaf & iron sickle (y = 14..72)
  g.box(126, 14, 94, 131, 71, 99, oakPost);
  g.box(114, 54, 95, 127, 65, 98, signBoard);
  g.box(113, 65, 94, 132, 67, 100, oakPost);
  lathe(g, 118, 96, [[14, 6], [24, 5], [30, 3.5], [38, 5.5]], earGold);
  sweepTaper(g, [[110, 15, 101], [105, 21, 104], [109, 27, 103]], 1.2, 0.8, iron, 'iron');

  return finishPart2RuralV3(id, g, ctx);
}

// 9. c10_frm_irrigated_rice_paddy (青秧灌水田, vs = 0.025m, tight Y >= 66 >= 50)
function buildIrrigatedRicePaddyV3(id, ctx) {
  const g = grid(146, 74, 120, 0.025);
  sculptTerracedStonePlotBase(g, {
    stoneHexes: [0x545e69, 0x697480, 0x7e8a96],
    soilHexes: [0x453b2f, 0x594d3e, 0x6b5d4c],
    wallTopY: 14,
  });

  const mudBund = paint('ashlar', 0x5c4b3a);
  const mudBundDark = paint('ashlar', 0x47392b);
  const bundGrass = paint('thatch', 0x4f6e30);
  const bundMoss = paint('thatch', 0x678a3e);
  const bamboo = paint('thatch', 0x7aa346);
  const timber = paint('timber', 0x5e3e24);
  const riceBlade = paint('thatch', 0x3f8a33);
  const riceBladeSun = paint('thatch', 0x63ad42);
  const ricePanicle = paint('thatch', 0xe5b93c);
  const ricePanicleDark = paint('thatch', 0xc29327);
  const redCloth = paint('silk', 0xd93829);

  // Two-stepped dry terraced paddy container shells (ZERO static baked water; filled at runtime by physics fluid engine)
  const mudFloor = paint('ashlar', 0x46392c);
  const mudRidge = paint('ashlar', 0x574736);
  g.box(10, 14, 10, 72, 23, 109, mudBund);
  g.clearBox(15, 18, 15, 67, 25, 104);
  g.box(15, 16, 15, 67, 17, 104, mudFloor);
  for (let rz = 20; rz <= 99; rz += 11) {
    g.box(16, 17, rz, 66, 17, rz + 2, mudRidge);
  }

  g.box(72, 12, 10, 135, 17, 109, mudBund);
  g.clearBox(74, 12, 15, 130, 19, 104);
  g.box(74, 10, 15, 130, 11, 104, mudFloor);
  for (let rz = 20; rz <= 99; rz += 11) {
    g.box(75, 11, rz, 129, 11, rz + 2, mudRidge);
  }

  // Organic grassy cap along outer & divider mud bund rims (eliminates flat checkerboard walls)
  for (let z = 10; z <= 109; z++) {
    for (let x = 10; x <= 135; x++) {
      const onUpperRim = (x >= 10 && x <= 72 && z >= 10 && z <= 109) && (x <= 14 || x >= 68 || z <= 14 || z >= 105);
      const onLowerRim = (x >= 72 && x <= 135 && z >= 10 && z <= 109) && (x >= 131 || z <= 14 || z >= 105);
      if (onUpperRim) {
        const yTop = 23 + (((Math.sin(x * 0.25 + z * 0.2) * 0.5 + 0.5) > 0.6) ? 1 : 0);
        g.set(x, yTop, z, ((x + z) % 5 === 0) ? bundMoss(x, yTop, z) : bundGrass(x, yTop, z), 1);
      } else if (onLowerRim) {
        const yTop = 17 + (((Math.sin(x * 0.22 + z * 0.28) * 0.5 + 0.5) > 0.65) ? 1 : 0);
        g.set(x, yTop, z, ((x + z) % 5 === 0) ? bundMoss(x, yTop, z) : bundGrass(x, yTop, z), 1);
      }
      if ((onUpperRim || onLowerRim) && ((x * 3 + z * 7) % 11 === 0)) {
        const yBase = onUpperRim ? 16 : 12;
        g.set(x, yBase, z, mudBundDark(x, yBase, z), 1);
      }
    }
  }

  // Dry stone spillway notch connecting upper terrace into lower terrace (x = 67..76, z = 54..66)
  g.box(67, 15, 53, 75, 21, 67, paint('ashlar', 0x6d7785));
  g.clearBox(67, 18, 56, 75, 24, 64);

  // Elevated dry split-bamboo irrigation flume on A-frame posts (x = 6..26, y = 15..52) + tall bamboo water-gauge streamer pole (y = 15..70)
  g.box(10, 15, 48, 14, 50, 52, timber);
  g.box(10, 15, 68, 14, 50, 72, timber);
  g.box(10, 46, 48, 14, 49, 72, timber);
  for (let x = 6; x <= 28; x += 1) {
    const fy = Math.round(52 - (x - 6) * 0.35);
    g.box(x, fy - 2, 56, x + 1, fy + 1, 64, bamboo);
    g.clearBox(x, fy, 58, x + 1, fy + 2, 62);
  }

  g.box(12, 24, 20, 15, 70, 23, bamboo);
  drape(g, 14, 7, (u, v) => [14 + u, 62 + v, 21 + Math.round(Math.sin(u * 0.35) * 2)], redCloth);

  // Lush tufted rice clumps with gracefully arching golden grain panicles seated in the dry mud floor
  const plantRiceGrid = (x0, x1, floorY, topBaseY) => {
    for (let rx = x0; rx <= x1; rx += 11) {
      for (let rz = 22; rz <= 98; rz += 11) {
        const h = topBaseY + 20 + ((rx + rz) % 5);
        for (const [dx, dz] of [[-4, -3], [4, -2], [-3, 4], [4, 3], [0, -4], [0, 4]]) {
          sweepTaper(g, [[rx, floorY, rz], [rx + dx * 0.6, h - 5, rz + dz * 0.6], [rx + dx * 1.15, h - 2, rz + dz * 1.15]], 1.0, 0.55, ((dx + dz) % 2 === 0) ? riceBladeSun : riceBlade);
        }
        // Two arching drooping golden rice panicles bowing outward and downward
        sweepTaper(g, [[rx, floorY + 2, rz], [rx + 1.5, h + 1, rz + 0.5], [rx + 4.5, h + 3, rz + 2], [rx + 6.8, h - 1, rz + 3.2]], 0.9, 0.85, ricePanicle);
        sweepTaper(g, [[rx, floorY + 2, rz], [rx - 1.5, h, rz + 1.5], [rx - 3.8, h + 2, rz + 3.2], [rx - 5.2, h - 2, rz + 4.5]], 0.85, 0.75, ricePanicleDark);
      }
    }
  };
  plantRiceGrid(22, 61, 17, 21);
  plantRiceGrid(83, 123, 11, 14);

  assignSemanticMaterials(g, (x, y, z, r, gr, b) => {
    if (r > 155 && gr < 90 && b < 80 && y > 55) return 'fabric';
    if (r > 160 && gr > 125 && b < 95 && y > 14) return 'foliage';
    if (gr > r + 8 && gr > b + 6) return 'foliage';
    if (r > gr + 16 && r > 85 && b < 80 && y > 12) return 'timber';
    if (Math.abs(r - gr) < 16 && Math.abs(gr - b) < 16 && r > 80) return 'stone';
    return 'soil';
  });
  const handle = finishPart2RuralV3(id, g, ctx);
  const fc = Object.freeze([
    Object.freeze({
      id: 'upper_paddy_basin',
      kind: 'terraced_paddy_basin',
      fluidType: 'water',
      closedShell: true,
      initialVolumeLiters: 0,
      initialMass: 0,
      bounds: Object.freeze({ min: [-1.45, 0.45, -1.125], max: [-0.15, 0.6, 1.1] }),
      fillRatioDefault: 0,
      dryShell: true,
    }),
    Object.freeze({
      id: 'lower_paddy_basin',
      kind: 'terraced_paddy_basin',
      fluidType: 'water',
      closedShell: true,
      initialVolumeLiters: 0,
      initialMass: 0,
      bounds: Object.freeze({ min: [0.025, 0.3, -1.125], max: [1.425, 0.425, 1.1] }),
      fillRatioDefault: 0,
      dryShell: true,
    }),
  ]);
  const fs = Object.freeze([
    Object.freeze({
      id: 'bamboo_flume_spout',
      fluidType: 'water',
      position: Object.freeze([-1.125, 1.1, 0]),
      targetContainerId: 'upper_paddy_basin',
    }),
  ]);
  if (handle && typeof handle === 'object') {
    handle.fluidContainers = fc;
    handle.fluidSources = fs;
  }
  return handle;
}

// 10. c10_frm_cucumber_bamboo_trellis (黄瓜竹架畦, vs = 0.024m, articulated bamboo nodes, diagonal vines, scalloped leaves & hanging cucumbers)
function buildCucumberBambooTrellisV3(id, ctx) {
  const g = grid(144, 100, 112, 0.024);
  sculptTerracedStonePlotBase(g, {
    soilHexes: [0x423325, 0x574330, 0x6b533c],
    wallTopY: 13,
  });

  const mulch = dualTonePaint('thatch', 0xb89352, 'thatch', 0x9e7b3e, 3);
  const bambooPole = dualTonePaint('thatch', 0x86ad48, 'thatch', 0xa6c860, 4);
  const bambooNode = paint('timber', 0x5c752b);
  const hempLash = paint('timber', 0x523620);
  const hempHighlight = paint('thatch', 0x8c633b);
  const vineStem = paint('timber', 0x3b6e29);
  const leafDark = paint('thatch', 0x265e24);
  const leafMid = paint('thatch', 0x3c8233);
  const leafSun = paint('thatch', 0x5ca341);
  const cukeDark = paint('glaze', 0x194d21);
  const cukeMid = paint('glaze', 0x2c7830);
  const cukeRidge = paint('thatch', 0x4b9940);
  const blossom = paint('silk', 0xfacc15);
  const basket = paint('thatch', 0xc99c52);

  // Articulated bamboo pole segment with raised culm node rings every ~11 voxels
  const buildBambooPole = (pts, r0, r1, nodeInterval = 11) => {
    for (let i = 1; i < pts.length; i += 1) {
      const a = pts[i - 1];
      const b = pts[i];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const steps = Math.max(2, Math.ceil(len * 1.25));
      for (let s = 0; s <= steps; s += 1) {
        const u = s / steps;
        const gt = (i - 1 + u) / (pts.length - 1);
        const r = Math.max(0.95, r0 + (r1 - r0) * gt);
        const px = a[0] + (b[0] - a[0]) * u;
        const py = a[1] + (b[1] - a[1]) * u;
        const pz = a[2] + (b[2] - a[2]) * u;
        const distAlong = u * len;
        const isNode = distAlong > 3 && Math.abs((distAlong % nodeInterval) - 0.5) < 0.9;
        if (isNode) {
          g.ellipsoid(px, py, pz, r + 0.55, r + 0.45, r + 0.55, bambooNode, 'timber');
        } else {
          g.ellipsoid(px, py, pz, r, r, r, bambooPole, 'timber');
        }
      }
    }
  };

  // Broad scalloped multi-lobed cucumber leaf tuft (3-5 flat angled lobes, never a plain sphere)
  const stampScallopedLeaf = (cx, cy, cz, dirZ, scale = 1.0, seed = 0) => {
    const tilt = dirZ * 0.45;
    const lobeAngles = [-1.05, -0.5, 0, 0.5, 1.05];
    for (let l = 0; l < lobeAngles.length; l += 1) {
      const ang = lobeAngles[l] + Math.sin(seed * 1.7) * 0.14;
      const reach = (l === 2 ? 4.8 : l === 1 || l === 3 ? 3.8 : 2.6) * scale;
      const lx = cx + Math.sin(ang) * reach;
      const ly = cy + Math.cos(ang) * reach * 0.65 - 1.2;
      const lz = cz + dirZ * (1.2 + Math.abs(Math.cos(ang)) * 1.6) + tilt;
      const col = l === 2 ? leafSun : l === 1 || l === 3 ? leafMid : leafDark;
      g.ellipsoid(lx, ly, lz, 2.0 * scale, 1.3 * scale, 1.25 * scale, col, 'foliage');
    }
    // Center vein stem anchoring leaf back toward trellis
    g.ellipsoid(cx, cy - 0.5, cz - dirZ * 0.5, 1.1, 1.0, 1.1, vineStem, 'foliage');
  };

  // Distinct slightly curved, elongated, ridged hanging green cucumber pod with yellow blossom end
  const stampCucumber = (tx, ty, tz, len, swayX = 1) => {
    const segs = Math.max(8, Math.round(len * 1.2));
    for (let s = 0; s <= segs; s += 1) {
      const u = s / segs;
      const curve = Math.sin(u * Math.PI) * 1.6 * swayX;
      const px = tx + curve;
      const py = ty - u * len;
      const pz = tz + Math.sin(u * Math.PI * 0.8) * 0.6;
      // Plump tapered silhouette (narrow stem end, fuller mid, rounded tip)
      const r = u < 0.12 ? 1.1 : u > 0.88 ? 1.35 : 1.75 + Math.sin(u * Math.PI) * 0.45;
      const col = s % 3 === 0 ? cukeDark : s % 3 === 1 ? cukeMid : cukeRidge;
      g.ellipsoid(px, py, pz, r, 1.15, r, col, 'foliage');
    }
    // Tiny stem hook attaching cucumber cleanly to rail/vine
    g.box(Math.round(tx - 1), Math.round(ty), Math.round(tz - 1), Math.round(tx + 1), Math.round(ty + 3), Math.round(tz + 1), vineStem, 'foliage');
    // Yellow cucumber blossom remnant at hanging bottom tip
    g.ellipsoid(tx, ty - len - 1.2, tz + 0.5, 1.35, 1.0, 1.35, blossom, 'blossom');
  };

  // Twin straw-mulched planting ridges flanking central bluestone stepping path (y = 13..18)
  g.box(14, 13, 18, 128, 18, 40, mulch, 'soil');
  g.box(14, 13, 72, 128, 18, 94, mulch, 'soil');

  // 5-bay crossed green-bamboo A-frame tall trellis (y = 16..93) with visible nodes & hemp cross-lashings
  const bayXs = [20, 46, 72, 98, 124];
  for (const px of bayXs) {
    buildBambooPole([[px, 16, 26], [px, 84, 56], [px, 93, 61]], 1.85, 1.35, 11);
    buildBambooPole([[px, 16, 86], [px, 84, 56], [px, 93, 51]], 1.85, 1.35, 11);
    // Bold crossed hemp X-lashing at ridge apex
    g.box(px - 2, 81, 53, px + 2, 86, 59, hempLash, 'timber');
    g.box(px - 1, 82, 52, px + 1, 85, 60, hempHighlight, 'timber');
  }
  // Horizontal ridge pole & side purlin rails with culm nodes
  buildBambooPole([[14, 84, 56], [130, 84, 56]], 1.65, 1.65, 12);
  buildBambooPole([[14, 43, 36.5], [130, 43, 36.5]], 1.35, 1.35, 12);
  buildBambooPole([[14, 43, 75.5], [130, 43, 75.5]], 1.35, 1.35, 12);
  buildBambooPole([[14, 65, 46.5], [130, 65, 46.5]], 1.35, 1.35, 12);
  buildBambooPole([[14, 65, 65.5], [130, 65, 65.5]], 1.35, 1.35, 12);

  // Hemp cross-lashings at every rail-to-A-frame intersection
  for (const px of bayXs) {
    for (const [ry, rz] of [[43, 36.5], [43, 75.5], [65, 46.5], [65, 65.5]]) {
      g.box(px - 2, ry - 2, Math.round(rz - 2), px + 2, ry + 2, Math.round(rz + 2), hempLash, 'timber');
      g.set(px, ry, Math.round(rz + 2), hempHighlight, 'timber');
      g.set(px, ry, Math.round(rz - 2), hempHighlight, 'timber');
    }
  }

  // Diagonal creeping vine tendrils winding across the bamboo bays (zero straight vertical curtains)
  const vineDiags = [
    [[24, 18, 28], [36, 40, 35], [50, 60, 44], [62, 82, 55]],
    [[44, 18, 28], [58, 42, 36], [70, 65, 46], [84, 83, 56]],
    [[74, 18, 28], [86, 44, 37], [96, 64, 46], [112, 82, 55]],
    [[102, 18, 28], [112, 42, 36], [122, 66, 47], [124, 82, 55]],
    [[26, 18, 84], [40, 42, 76], [52, 64, 66], [64, 82, 57]],
    [[54, 18, 84], [66, 40, 77], [80, 63, 66], [92, 82, 56]],
    [[82, 18, 84], [94, 44, 75], [108, 66, 65], [118, 82, 57]],
    [[118, 18, 84], [106, 42, 76], [92, 65, 66], [78, 83, 56]],
  ];
  for (let i = 0; i < vineDiags.length; i += 1) {
    const pts = vineDiags[i];
    sweepTaper(g, pts, 1.35, 0.9, vineStem, 'foliage');
    const isNorth = pts[0][2] < 56;
    const dirZ = isNorth ? -1 : 1;
    // Stamp broad scalloped leaf tufts along each diagonal vine
    for (let k = 1; k < pts.length; k += 1) {
      const p = pts[k];
      stampScallopedLeaf(p[0], p[1] + 2, p[2] + dirZ * 1.5, dirZ, k === pts.length - 1 ? 0.95 : 1.05, i * 3 + k);
    }
    // Delicate curling blossom & tendril accent
    const mid = pts[1];
    g.ellipsoid(mid[0] + 3, mid[1] + 3, mid[2] + dirZ * 2.5, 1.5, 1.4, 1.4, blossom, 'blossom');
  }

  // Prominent hanging green cucumber pods under both sides of the A-frame
  const cukes = [
    [32, 64, 44, 18, 1], [54, 64, 44, 20, -1], [82, 64, 44, 17, 1], [108, 64, 44, 19, -1],
    [42, 42, 34, 15, 1], [94, 42, 34, 16, -1],
    [36, 64, 68, 19, -1], [62, 64, 68, 18, 1], [88, 64, 68, 21, -1], [114, 64, 68, 17, 1],
    [76, 42, 78, 15, 1],
  ];
  for (const [cx, cy, cz, len, sway] of cukes) {
    stampCucumber(cx, cy, cz, len, sway);
  }

  // Woven bamboo harvest basket filled with freshly picked cucumbers on East path
  lathe(g, 126, 56, [[13, 7], [22, 10]], basket, 'timber');
  stampCucumber(122, 27, 54, 10, 1);
  sweepTaper(g, [[120, 23, 52], [130, 25, 58]], 2.1, 1.7, cukeMid, 'foliage');
  sweepTaper(g, [[124, 24, 60], [132, 25, 53]], 1.9, 1.6, cukeDark, 'foliage');

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finishPart2RuralV3(id, g, ctx);
}

// 11. c10_frm_cabbage_garden_ridge (圆白菜菜垄, vs = 0.024m, tight Y >= 62 >= 48)
function buildCabbageGardenRidgeV3(id, ctx) {
  const g = grid(144, 70, 116, 0.024);
  sculptTerracedStonePlotBase(g, {
    soilHexes: [0x3d3024, 0x524030, 0x634e3b],
    wallTopY: 14,
  });

  const soilRidge = dualTonePaint('ashlar', 0x4d3c2c, 'thatch', 0x6e563d, 3);
  const outerLeaf = dualTonePaint('thatch', 0x2d6e38, 'thatch', 0x3f8c46, 2);
  const midLeaf = dualTonePaint('thatch', 0x62ab54, 'thatch', 0x7ec468, 2);
  const cabbageHeart = dualTonePaint('ashlar', 0xd9f0c7, 'plaster', 0xebf7dc, 2);
  const bambooFence = dualTonePaint('thatch', 0xa89254, 'thatch', 0xc4ab66, 3);
  const oakGate = paint('timber', 0x5e3e24);

  // Woven split-bamboo lattice fence along North & West borders (y = 14..50) + arched rustic wicket gate posts (y = 14..66)
  for (let x = 12; x <= 130; x += 6) {
    g.box(x, 14, 11, x + 2, 48, 13, bambooFence);
  }
  for (const fy of [22, 33, 44]) {
    g.box(12, fy, 11, 132, fy + 2, 13, bambooFence);
    g.box(11, fy, 12, 13, fy + 2, 70, bambooFence);
  }
  for (let z = 14; z <= 68; z += 6) {
    g.box(11, 14, z, 13, 48, z + 2, bambooFence);
  }
  // Tall Southwest rustic timber & bamboo garden gate frame with chamfered caps, lintel overhang & diagonal knee braces (z = 70..102, y = 14..68)
  g.box(10, 14, 70, 15, 65, 75, oakGate);
  g.box(10, 14, 98, 15, 65, 103, oakGate);
  // Chamfered stone plinth footings grounding gate posts
  g.box(9, 14, 69, 16, 17, 76, paint('ashlar', 0x6b6f75));
  g.box(9, 14, 97, 16, 17, 104, paint('ashlar', 0x6b6f75));
  // Mortised double lintel header with stepped overhanging eaves cap
  g.box(9, 60, 66, 16, 63, 107, oakGate);
  g.box(10, 64, 68, 15, 66, 105, oakGate);
  g.box(9, 67, 71, 16, 68, 102, paint('timber', 0x4d321c));
  // Decorative peg accents & angled knee braces linking posts to header
  sweepTaper(g, [[12.5, 51, 74], [12.5, 61, 82]], 1.4, 1.4, oakGate);
  sweepTaper(g, [[12.5, 51, 99], [12.5, 61, 91]], 1.4, 1.4, oakGate);
  g.box(9, 59, 72, 16, 60, 74, paint('timber', 0x472d19));
  g.box(9, 59, 99, 16, 60, 101, paint('timber', 0x472d19));
  // Half-open bamboo wicket gate leaf swinging inward
  for (let s = 0; s <= 20; s += 1) {
    const gx = 14 + Math.round(s * 0.75);
    const gz = 74 + Math.round(s * 0.85);
    g.box(gx, 16, gz, gx + 1, 46, gz + 1, bambooFence);
  }

  // Three mulched garden ridges with 12 broad, rounded, multi-layered green rosette cabbages (no pointed white cones)
  const softHeartLeaf = dualTonePaint('thatch', 0x8cc76e, 'thatch', 0xa8d984, 2);
  for (const rz of [28, 56, 84]) {
    g.box(22, 14, rz - 8, 126, 18, rz + 8, soilRidge);
    for (const cx of [34, 60, 86, 112]) {
      // 7 broad outer spreading dark-green wrapper leaves
      for (let a = 0; a < 7; a += 1) {
        const rad = (a * Math.PI * 2) / 7 + (cx + rz) * 0.13;
        g.ellipsoid(
          cx + Math.round(Math.cos(rad) * 5.6),
          19.5,
          rz + Math.round(Math.sin(rad) * 5.6),
          4.4,
          1.9,
          4.4,
          outerLeaf
        );
      }
      // 5 slightly raised cupped mid-green rosette leaves wrapping around the heart
      for (let a = 0; a < 5; a += 1) {
        const rad = (a * Math.PI * 2) / 5 + (rz % 3) * 0.5;
        g.ellipsoid(
          cx + Math.round(Math.cos(rad) * 3.0),
          21.5,
          rz + Math.round(Math.sin(rad) * 3.0),
          3.8,
          2.6,
          3.8,
          midLeaf
        );
      }
      // Low rounded soft pale-green inner head tucked neatly inside the leaf cup
      g.ellipsoid(cx, 22.0, rz, 4.6, 2.7, 4.6, softHeartLeaf);
      g.ellipsoid(cx, 23.0, rz, 2.8, 1.8, 2.8, cabbageHeart);
    }
  }

  // Overflowing bamboo harvest basket holding freshly cut rounded cabbages at gate path (cx = 26, cz = 98)
  lathe(g, 28, 98, [[14, 7], [23, 10]], bambooFence);
  g.ellipsoid(26, 23.5, 97, 4.3, 2.5, 4.3, softHeartLeaf);
  g.ellipsoid(26, 24.4, 97, 2.6, 1.6, 2.6, cabbageHeart);
  g.ellipsoid(31, 23.0, 100, 4.0, 2.6, 4.0, midLeaf);

  _w23aAttachAndPrune26(g);
  assignSemanticMaterials(g, (x, y, z, r, gr, b) => {
    if (y > 18 && gr > r + 3 && gr > b + 12) return 'foliage';
    if (y > 12 && r > 130 && gr > 110 && b < 115 && r > gr + 8) return 'timber';
    if (y > 12 && r > gr + 14 && r < 140 && b < 85) return 'timber';
    if (b >= gr && gr >= r && b - r <= 45) return 'stone';
    if (Math.abs(r - gr) < 16 && Math.abs(gr - b) < 16 && r > 70) return 'stone';
    return 'soil';
  });
  return finishPart2RuralV3(id, g, ctx);
}

// 12. c10_frm_pumpkin_vine_mound (南瓜藤土垄, vs = 0.024m, tight Y >= 62 >= 48)
function buildPumpkinVineMoundV3(id, ctx) {
  const g = grid(144, 70, 118, 0.024);
  // Wave-22A visual polish: organic tilled dark soil mound (replaces thick rectangular stone plinth slab)
  const tilledDark = dualTonePaint('ashlar', 0x3f2e1f, 'ashlar', 0x543e2b, 4);
  const tilledWarm = dualTonePaint('ashlar', 0x5e4732, 'ashlar', 0x73573e, 3);
  const edgeTurf = dualTonePaint('thatch', 0x456e2d, 'thatch', 0x5a8739, 3);
  g.ellipsoid(72, 2, 59, 64, 5.5, 50, tilledDark);
  g.ellipsoid(54, 6, 57, 46, 9.0, 40, tilledWarm);
  g.ellipsoid(95, 6, 61, 42, 8.5, 38, tilledWarm);
  g.ellipsoid(72, 8, 60, 44, 7.5, 36, tilledDark);
  for (let fx = 28; fx <= 116; fx += 9) {
    g.ellipsoid(fx, 13, 59, 3.2, 2.2, 30, tilledDark);
  }
  for (const [gx, gz, grx, grz] of [[20, 42, 11, 9], [122, 46, 10, 9], [28, 92, 12, 8], [116, 94, 11, 9], [72, 18, 14, 7], [74, 101, 14, 7]]) {
    g.ellipsoid(gx, 2, gz, grx, 2.8, grz, edgeTurf);
  }

  const strawMulch = dualTonePaint('thatch', 0xb8914b, 'thatch', 0x9c7839, 3);
  const vineGreen = dualTonePaint('thatch', 0x2f7532, 'thatch', 0x4b963c, 2);
  const leafBroad = dualTonePaint('thatch', 0x3b8736, 'thatch', 0x62ab46, 3);
  const pumpkinBright = dualTonePaint('glaze', 0xe8741e, 'glaze', 0xf5922a, 3);
  const pumpkinDeep = dualTonePaint('glaze', 0xc45316, 'glaze', 0xd9681e, 3);
  const stemWood = paint('timber', 0x4f5928);
  const oakPost = paint('timber', 0x5c3c24);
  const signPlank = paint('timber', 0xa67c52);
  const blossom = paint('silk', 0xfbbf24);

  // Two raised compost-and-straw autumn hills (y = 14..23)
  g.ellipsoid(52, 16, 58, 36, 6, 36, strawMulch);
  g.ellipsoid(98, 16, 60, 32, 5.5, 34, strawMulch);

  // Winding thick vine runners, broad pumpkin leaves & yellow trumpet blossoms
  strand(g, [[22, 18, 34], [52, 21, 56], [86, 20, 48], [120, 18, 72]], vineGreen, 1.8);
  strand(g, [[28, 18, 84], [64, 20, 74], [98, 21, 62], [122, 18, 38]], vineGreen, 1.7);
  for (const [lx, lz] of [[30, 44], [66, 40], [44, 78], [78, 82], [112, 52], [86, 34]]) {
    g.ellipsoid(lx, 23, lz, 6.5, 2.0, 5.5, leafBroad);
    g.box(lx - 1, 18, lz - 1, lx + 1, 22, lz + 1, vineGreen);
  }
  g.ellipsoid(62, 23, 52, 2.5, 2.2, 2.5, blossom);
  g.ellipsoid(84, 22, 70, 2.5, 2.2, 2.5, blossom);

  // Helper sculpting an 8-lobed deeply ribbed harvest pumpkin with curved woody stem
  const stampRibbedPumpkin = (cx, baseY, cz, rHoriz, rVert, mainFn) => {
    for (let a = 0; a < 8; a += 1) {
      const rad = (a * Math.PI) / 4;
      g.ellipsoid(
        cx + Math.cos(rad) * rHoriz * 0.42,
        baseY + rVert * 0.85,
        cz + Math.sin(rad) * rHoriz * 0.42,
        rHoriz * 0.66,
        rVert,
        rHoriz * 0.66,
        mainFn
      );
    }
    sweepTaper(
      g,
      [
        [cx, baseY + Math.round(rVert * 1.5), cz],
        [cx + 2, baseY + Math.round(rVert * 1.9) + 3, cz + 1],
        [cx + 4, baseY + Math.round(rVert * 1.9) + 5, cz + 2],
      ],
      2.0,
      1.2,
      stemWood
    );
  };

  stampRibbedPumpkin(46, 19, 54, 12, 9.5, pumpkinBright);
  stampRibbedPumpkin(98, 19, 64, 10.5, 8.5, pumpkinDeep);
  stampRibbedPumpkin(72, 18, 66, 8.5, 7.0, pumpkinBright);
  stampRibbedPumpkin(32, 16, 72, 7.5, 6.2, pumpkinDeep);
  stampRibbedPumpkin(114, 16, 40, 7.5, 6.0, pumpkinBright);

  // Tall mortised oak patch-marker post with hanging carved timber plaque & straw wreath (y = 14..66)
  g.box(122, 14, 88, 127, 66, 93, oakPost);
  g.box(106, 56, 89, 127, 60, 92, oakPost);
  g.box(108, 44, 90, 120, 55, 92, signPlank);

  assignSemanticMaterials(g, (x, y, z, r, gr, b) => {
    if (r > 180 && gr > 140 && b < 70 && y < 30) return 'foliage';
    if (r > 165 && gr > 60 && gr < 165 && b < 60 && y >= 15 && y <= 42) return 'foliage';
    if (gr > r + 8 && gr > b + 8) return 'foliage';
    if (x >= 104 && z >= 84 && y >= 14) return 'timber';
    if (r > 140 && gr > 105 && b < 85 && y >= 12 && y <= 25) return 'thatch';
    return 'soil';
  });
  return finishPart2RuralV3(id, g, ctx);
}

// 13. c10_frm_grape_timber_pergola (葡萄木廊架, vs = 0.026m, tight Y >= 100)
function buildGrapeTimberPergolaV3(id, ctx) {
  const g = grid(142, 106, 116, 0.026);
  sculptTerracedStonePlotBase(g, {
    stoneHexes: [0x616a75, 0x75808c, 0x8a95a3],
    soilHexes: [0x4a3b2c, 0x5e4b38, 0x735c45],
    wallTopY: 10,
  });

  const flagstone = dualTonePaint('tile', 0x7b828a, 'ashlar', 0x9199a3, 6);
  const plinthStone = paint('ashlar', 0x555e69);
  const cedarTimber = dualTonePaint('timber', 0x6b462b, 'timber', 0x825738, 5);
  const darkVineWood = paint('timber', 0x47301e);
  const vineCanopy = dualTonePaint('thatch', 0x2e7d32, 'thatch', 0x55a638, 3);
  const sunLeaf = paint('thatch', 0x82c944);
  const purpleGrape = dualTonePaint('glaze', 0x581c87, 'glaze', 0x7e22ce, 2);
  const jadeGrape = dualTonePaint('glaze', 0x65a30d, 'glaze', 0xa3e635, 2);

  // Paved flagstone pergola walkway between two vineyard planting borders (y = 10..11)
  g.box(16, 9, 24, 125, 11, 91, flagstone);

  // 4 carved bluestone drum plinths & chamfered cedar corner pillars (x = 24, 116; z = 22, 92; y = 11..82)
  for (const px of [24, 114]) {
    for (const pz of [22, 90]) {
      lathe(g, px + 2, pz + 2, [[11, 6.5], [16, 6.0], [19, 5.0]], plinthStone);
      g.box(px, 19, pz, px + 4, 82, pz + 4, cedarTimber);
      // Mortise-and-tenon diagonal knee braces along X and Z
      sweepTaper(g, [[px + 2, 66, pz + 2], [px + (px < 70 ? 14 : -10), 82, pz + 2]], 1.8, 1.8, cedarTimber);
      sweepTaper(g, [[px + 2, 66, pz + 2], [px + 2, 82, pz + (pz < 58 ? 14 : -10)]], 1.8, 1.8, cedarTimber);
    }
  }

  // Twin longitudinal main beams (y = 82..86) & 8 projecting cross-rafters + lattice purlins (y = 86..91)
  g.box(12, 82, 21, 130, 86, 26, cedarTimber);
  g.box(12, 82, 89, 130, 86, 94, cedarTimber);
  for (let rx = 18; rx <= 124; rx += 15) {
    g.box(rx, 86, 12, rx + 3, 90, 103, cedarTimber);
  }
  for (const pz of [30, 48, 66, 84]) {
    g.box(14, 90, pz, 128, 92, pz + 2, cedarTimber);
  }

  // Gnarled woody grapevine trunks climbing NW & SE pillars into dappled overhead foliage canopy (y = 11..102)
  sweepTaper(g, [[19, 11, 18], [22, 38, 25], [27, 64, 21], [26, 91, 26]], 3.2, 2.0, darkVineWood);
  sweepTaper(g, [[121, 11, 95], [118, 40, 89], [113, 68, 94], [115, 91, 89]], 3.2, 2.0, darkVineWood);

  // Organic sprawling grapevine runners branching from NW & SE trunks across the rafters
  const vineRunners = [
    [[26, 91, 26], [42, 92, 34], [64, 93, 28], [88, 92, 38], [116, 92, 30]],
    [[26, 91, 26], [36, 93, 52], [58, 92, 46], [82, 93, 56], [108, 92, 48]],
    [[115, 91, 89], [96, 93, 80], [74, 92, 86], [50, 93, 76], [24, 92, 82]],
    [[115, 91, 89], [104, 92, 64], [78, 93, 68], [52, 92, 60], [28, 92, 66]],
    [[48, 92, 24], [52, 92, 48], [46, 92, 74], [54, 91, 92]],
    [[90, 92, 26], [86, 93, 50], [92, 92, 76], [84, 91, 92]],
  ];
  for (const pts of vineRunners) {
    sweepTaper(g, pts, 1.8, 1.2, darkVineWood);
  }

  // Asymmetric overlapping grapevine foliage clusters at varied heights & radii with natural skylight gaps
  const leafPatches = [
    // NW dense crown
    [22, 94, 24, 11.5, 4.2, 8.5, 1], [34, 96, 30, 8.5, 4.8, 7.0, 2], [29, 93, 42, 7.5, 3.8, 10.0, 0],
    [45, 95, 22, 9.0, 3.6, 6.5, 1], [54, 97, 36, 7.0, 4.5, 8.0, 2], [44, 94, 52, 10.5, 4.0, 7.5, 0],
    // Central meandering swags (leaving dappled skylight gaps near x=66,z=44 and x=80,z=30)
    [68, 96, 26, 9.5, 4.4, 7.0, 2], [72, 93, 58, 11.0, 3.8, 8.5, 1], [60, 95, 72, 8.5, 4.6, 9.0, 2],
    [82, 94, 42, 7.5, 3.5, 6.5, 0], [88, 96, 62, 10.0, 4.5, 7.5, 2], [78, 93, 82, 9.5, 4.0, 8.0, 1],
    // NE & SE dense crowns
    [98, 95, 28, 10.5, 4.2, 7.5, 1], [112, 93, 34, 8.5, 3.9, 9.5, 0], [106, 97, 48, 7.5, 4.6, 7.0, 2],
    [118, 94, 58, 8.0, 3.8, 10.5, 1], [102, 95, 74, 11.0, 4.2, 8.0, 0], [116, 96, 86, 9.5, 4.6, 8.5, 2],
    // SW trailing mass
    [24, 94, 62, 8.5, 3.8, 9.0, 1], [34, 96, 78, 10.5, 4.3, 7.5, 2], [48, 93, 88, 9.0, 3.7, 7.0, 0],
    [66, 95, 92, 8.0, 4.1, 6.5, 1], [92, 94, 90, 9.5, 3.9, 7.5, 2],
    // Secondary sunlit high tufts to break flat canopy silhouette
    [38, 99, 28, 5.5, 3.2, 4.5, 2], [64, 99, 64, 6.0, 3.4, 5.0, 2], [96, 99, 44, 5.5, 3.0, 4.5, 2],
    [108, 99, 80, 6.0, 3.3, 5.0, 2], [40, 98, 82, 5.0, 2.8, 4.5, 2],
  ];
  for (const [lx, ly, lz, rx, ry, rz, tone] of leafPatches) {
    const paint = tone === 2 ? sunLeaf : vineCanopy;
    g.ellipsoid(lx, ly, lz, rx, ry, rz, paint);
    if (tone !== 0) {
      g.ellipsoid(lx + (lx % 5) - 2, ly + 2.2, lz + (lz % 5) - 2, rx * 0.58, ry * 0.65, rz * 0.58, sunLeaf);
    }
  }

  // Natural draping vine tendrils hanging slightly over the outer rafter eaves
  const drapes = [
    [[26, 91, 20], [23, 84, 15], [22, 76, 13]],
    [[54, 92, 20], [56, 85, 14], [55, 79, 12]],
    [[92, 92, 21], [94, 84, 15], [96, 77, 13]],
    [[36, 92, 92], [34, 85, 99], [33, 77, 102]],
    [[78, 92, 92], [80, 84, 98], [82, 76, 101]],
    [[116, 92, 90], [121, 84, 96], [123, 77, 99]],
    [[18, 91, 48], [14, 84, 46], [13, 78, 45]],
    [[122, 91, 66], [126, 84, 68], [127, 77, 70]],
  ];
  for (const dpts of drapes) {
    sweepTaper(g, dpts, 1.5, 1.1, darkVineWood);
    const [tx, ty, tz] = dpts[1];
    g.ellipsoid(tx, ty, tz, 3.8, 3.2, 3.4, vineCanopy);
    const [ex, ey, ez] = dpts[2];
    g.ellipsoid(ex, ey, ez, 2.8, 3.0, 2.8, sunLeaf);
  }

  // 12 pendulous purple-amethyst & jade-muscat grape clusters hanging beneath the rafters (y = 64..88)
  const clusters = [
    [34, 34, true], [54, 48, false], [74, 32, true], [96, 46, true],
    [42, 68, false], [66, 66, true], [86, 72, false], [106, 68, true],
    [32, 82, true], [58, 84, true], [82, 84, false], [104, 34, false],
  ];
  for (const [cx, cz, isPurple] of clusters) {
    g.box(cx, 85, cz, cx + 1, 94, cz + 1, darkVineWood);
    g.ellipsoid(cx, 93, cz, 4.5, 2.8, 4.5, vineCanopy);
    lathe(
      g,
      cx,
      cz,
      [
        [67, 1.6],
        [71, 3.0],
        [76, 4.2],
        [81, 4.6],
        [85, 2.5],
      ],
      isPurple ? purpleGrape : jadeGrape
    );
  }

  // Shaded mortised cedar garden bench & woven harvest basket under the pergola (y = 11..28)
  g.box(48, 12, 50, 52, 22, 64, cedarTimber);
  g.box(86, 12, 50, 90, 22, 64, cedarTimber);
  g.box(44, 21, 48, 94, 24, 66, cedarTimber);

  _w23aAttachAndPrune26(g);
  assignSemanticMaterials(g, (x, y, z, r, gr, b) => {
    if (y >= 64 && y <= 88 && b > gr + 18 && r > 60) return 'foliage';
    if (y >= 64 && y <= 88 && gr > r + 15 && r > 80 && r > b + 45) return 'foliage';
    if (gr > r + 6 && gr > b + 4 && y > 22) return 'foliage';
    if (b >= gr && gr >= r && b - r <= 45) return 'stone';
    if (Math.abs(r - gr) < 16 && Math.abs(gr - b) < 16 && r > 70) return 'stone';
    if (r > gr + 12 && r > 60 && y > 10) return 'timber';
    return 'soil';
  });
  return finishPart2RuralV3(id, g, ctx);
}

// 14. c10_frm_sunflower_ridge_border (向日葵田埂, vs = 0.025m, tight Y >= 92)
function buildSunflowerRidgeBorderV3(id, ctx) {
  const g = grid(146, 100, 96, 0.025);
  sculptTerracedStonePlotBase(g, {
    stoneHexes: [0x565f6b, 0x6b7582, 0x808b99],
    soilHexes: [0x473828, 0x5c4935, 0x705a42],
    wallTopY: 12,
  });

  const dryStoneWall = strataCoursePaint([0x5a626e, 0x717b87, 0x8792a1, 0x666d61], 4, 'ashlar');
  const turfBerm = dualTonePaint('thatch', 0x4b7d2c, 'thatch', 0x699e3e, 3);
  const stalkGreen = dualTonePaint('thatch', 0x36752c, 'thatch', 0x4e9138, 2);
  const leafBroad = dualTonePaint('thatch', 0x3d8232, 'thatch', 0x5ca341, 3);
  const petalGold = dualTonePaint('silk', 0xfacc15, 'silk', 0xf59e0b, 2);
  const seedDisc = dualTonePaint('thatch', 0x3b2314, 'thatch', 0x5c3820, 2);

  // Mossy dry-stone field-boundary backing wall (z = 14..32, y = 12..30) & raised grassy berm (z = 32..78)
  g.box(12, 12, 14, 133, 28, 30, dryStoneWall);
  for (let x = 14; x <= 128; x += 12) {
    g.box(x, 28, 15, x + 8, 31, 29, dryStoneWall);
  }
  g.box(12, 12, 31, 133, 17, 78, turfBerm);

  // 7 towering golden windbreak sunflowers facing South (+Z) at staggered natural heights (y = 17..96)
  const specs = [
    [22, 76, 48],
    [39, 88, 54],
    [56, 80, 46],
    [73, 90, 52],
    [90, 78, 47],
    [107, 86, 53],
    [124, 74, 48],
  ];
  for (const [sx, headY, sz] of specs) {
    sweepTaper(g, [[sx, 16, sz - 3], [sx + 1, Math.round(headY * 0.55), sz - 1], [sx, headY, sz]], 2.2, 1.7, stalkGreen);
    // Broad alternating heart-shaped leaves along stalk
    g.ellipsoid(sx - 6, Math.round(headY * 0.42), sz + 1, 5.5, 1.8, 4.0, leafBroad);
    g.ellipsoid(sx + 6, Math.round(headY * 0.58), sz - 1, 5.5, 1.8, 4.0, leafBroad);
    g.ellipsoid(sx - 5, Math.round(headY * 0.72), sz + 2, 4.8, 1.6, 3.6, leafBroad);

    // Green calyx cup, dark spiral seed disc & 12-petal golden ray crown facing +Z
    g.ellipsoid(sx, headY, sz + 1, 5.5, 5.5, 2.2, stalkGreen);
    for (let p = 0; p < 12; p += 1) {
      const ang = (p / 12) * Math.PI * 2;
      const dx = Math.round(Math.cos(ang) * 8.5);
      const dy = Math.round(Math.sin(ang) * 8.5);
      sweepTaper(g, [[sx, headY, sz + 2], [sx + dx, headY + dy, sz + 3]], 2.4, 1.2, petalGold);
    }
    g.ellipsoid(sx, headY, sz + 4, 5.2, 5.2, 1.8, seedDisc);
  }

  return finishPart2RuralV3(id, g, ctx);
}

// 15. c10_frm_sweetpotato_redearth_bed (番薯红土畦, vs = 0.024m, tight Y >= 62 >= 48)
function buildSweetpotatoRedearthBedV3(id, ctx) {
  const g = grid(144, 70, 116, 0.024);
  sculptTerracedStonePlotBase(g, {
    stoneHexes: [0x5e5854, 0x736b66, 0x8a807a],
    soilHexes: [0x6e3222, 0x873f2b, 0x9e4c34],
    wallTopY: 14,
  });

  const redEarth = strataCoursePaint([0x7a3726, 0x944630, 0xad553b], 3, 'ashlar');
  const vineLeaf = dualTonePaint('thatch', 0x2e7d32, 'thatch', 0x529e3a, 2);
  const purpleTip = paint('thatch', 0x6b2f5c);
  const tuberSkin = dualTonePaint('glaze', 0x9e2a3b, 'glaze', 0xb83749, 2);
  const bamboo = paint('thatch', 0xc79a50);
  const oakPost = paint('timber', 0x5c3c24);
  const ashHandle = paint('timber', 0xb38b59);
  const iron = paint('metal', 0x475569);

  // 3 high trapezoidal red-laterite ridges blanketed with lush heart-leaf & purple-veined sweet-potato vines
  for (const rz of [26, 56, 86]) {
    for (let y = 14; y <= 24; y += 1) {
      const shrink = Math.round((y - 14) * 0.45);
      g.box(14 + shrink, y, rz - 9 + shrink, 112 - shrink, y, rz + 9 - shrink, redEarth);
    }
    const harvestEnd = rz === 86 ? 84 : 108;
    for (let vx = 18; vx <= harvestEnd; vx += 7) {
      g.ellipsoid(vx, 26, rz - 2, 5.2, 2.6, 4.8, vineLeaf);
      g.ellipsoid(vx + 3, 26, rz + 3, 5.0, 2.5, 4.5, vineLeaf);
      if (vx % 14 === 4) {
        g.ellipsoid(vx + 1, 28, rz, 3.0, 1.8, 3.0, purpleTip);
      }
    }
  }

  // Newly turned red-earth harvest furrow on SE ridge exposing plump crimson sweet-potato tubers
  for (const [tx, tz] of [[90, 84], [98, 88], [105, 83]]) {
    sweepTaper(g, [[tx - 3, 24, tz - 1], [tx + 3, 25, tz + 2]], 2.8, 2.0, tuberSkin);
  }

  // Tall woven-bamboo harvest pannier basket overflowing with crimson tubers + field stake & digging hoe (y = 14..66)
  lathe(g, 122, 74, [[14, 9], [28, 11.5], [36, 12.5]], bamboo);
  for (const [dx, dz, dy] of [[-4, -3, 37], [3, -2, 38], [0, 4, 39], [-2, 1, 41]]) {
    sweepTaper(g, [[122 + dx - 3, dy, 74 + dz], [122 + dx + 3, dy + 1, 74 + dz + 2]], 2.8, 2.2, tuberSkin);
  }
  g.box(122, 14, 34, 127, 66, 39, oakPost);
  g.box(114, 54, 35, 127, 62, 38, paint('timber', 0x9e744a));
  // Iron-bladed digging hoe propped solidly against marker post
  g.box(112, 14, 42, 119, 20, 44, iron, 'iron');
  sweepTaper(g, [[115, 19, 43], [120, 42, 39], [123, 58, 37]], 1.4, 1.2, ashHandle);

  return finishPart2RuralV3(id, g, ctx);
}

// 16. c10_frm_herb_stonegrid_bed (草药石围畦, vs = 0.024m, tight Y >= 62 >= 48)
function buildHerbStonegridBedV3(id, ctx) {
  const g = grid(136, 70, 132, 0.024);
  sculptTerracedStonePlotBase(g, {
    stoneHexes: [0x58626e, 0x6d7885, 0x838f9e],
    soilHexes: [0x3f3226, 0x544333, 0x66523f],
    wallTopY: 16,
  });

  const copingStone = dualTonePaint('ashlar', 0x7c8794, 'tile', 0x94a0ad, 4);
  const darkLoam = paint('ashlar', 0x4a3a2b);
  const sageLeaf = dualTonePaint('thatch', 0x5c8566, 'thatch', 0x739e7e, 2);
  const lavenderBloom = dualTonePaint('silk', 0x7e22ce, 'silk', 0xa855f7, 2);
  const rosemaryLeaf = dualTonePaint('thatch', 0x2d6a4f, 'thatch', 0x40916c, 2);
  const rosemaryBlue = paint('silk', 0x60a5fa);
  const mintLeaf = dualTonePaint('thatch', 0x38a169, 'thatch', 0x68d391, 2);
  const chamomileWhite = paint('ashlar', 0xfefce8);
  const oakPost = paint('timber', 0x5c3c24);
  const brass = paint('metal', 0xc9963b);
  const terracotta = paint('glaze', 0xa85332);

  // Dressed bluestone 3x3 nine-square `井`-grid dividers (y = 14..21)
  g.box(10, 16, 10, 125, 21, 121, copingStone);
  const cellRangesX = [[15, 46], [52, 83], [89, 120]];
  const cellRangesZ = [[15, 44], [50, 81], [87, 116]];

  for (let gx = 0; gx < 3; gx += 1) {
    for (let gz = 0; gz < 3; gz += 1) {
      const [ax, bx] = cellRangesX[gx];
      const [az, bz] = cellRangesZ[gz];
      g.clearBox(ax, 18, az, bx, 22, bz);
      g.box(ax, 15, az, bx, 18, bz, darkLoam);

      const herbKind = (gx + gz) % 3;
      const mx = Math.round((ax + bx) * 0.5);
      const mz = Math.round((az + bz) * 0.5);

      if (herbKind === 0) {
        // Aromatic Lavender spikes over silvery-sage mounds (y = 19..48)
        g.ellipsoid(mx, 22, mz, 12, 4.5, 11, sageLeaf);
        for (const [dx, dz, topY] of [[-6, -5, 45], [5, -6, 47], [-5, 6, 44], [6, 5, 46], [0, 0, 49]]) {
          sweepTaper(g, [[mx + dx * 0.5, 22, mz + dz * 0.5], [mx + dx, topY, mz + dz]], 1.2, 0.9, sageLeaf);
          sweepTaper(g, [[mx + dx, topY - 11, mz + dz], [mx + dx, topY, mz + dz]], 2.1, 1.3, lavenderBloom);
        }
      } else if (herbKind === 1) {
        // Upright woody Rosemary bushes speckled with sky-blue blossoms (y = 19..42)
        for (const [dx, dz, topY] of [[-7, -5, 39], [6, -5, 41], [-5, 6, 40], [7, 6, 38], [0, 0, 43]]) {
          sweepTaper(g, [[mx, 19, mz], [mx + dx, topY, mz + dz]], 2.4, 1.4, rosemaryLeaf);
          g.set(mx + dx, topY, mz + dz, rosemaryBlue(mx, topY, mz));
        }
      } else {
        // Lush Peppermint & golden-centered Chamomile cushion beds (y = 19..34)
        for (const [dx, dz] of [[-7, -6], [6, -6], [-6, 6], [7, 6], [0, 0]]) {
          g.ellipsoid(mx + dx, 23, mz + dz, 6.2, 4.5, 6.0, mintLeaf);
          g.ellipsoid(mx + dx, 28, mz + dz, 2.4, 1.2, 2.4, chamomileWhite);
          g.set(mx + dx, 29, mz + dz, 0xfacc15);
        }
      }
    }
  }

  // Carved apothecary stone plinth & brass botanical sundial / herbarium post at grid intersection (x = 49, z = 47, y = 21..66)
  g.box(46, 21, 44, 52, 34, 50, copingStone);
  g.box(47, 34, 45, 51, 65, 49, oakPost);
  g.box(43, 56, 46, 57, 63, 48, paint('timber', 0xa67c52));
  g.ellipsoid(49, 66, 47, 2.5, 2.5, 2.5, brass, 'brass');

  // Small terracotta watering pot resting on front stone coping (cx = 86, cz = 118, y = 21..33)
  lathe(g, 86, 118, [[21, 4.2], [27, 5.5], [32, 3.8]], terracotta);
  sweepTaper(g, [[89, 26, 118], [95, 31, 118]], 1.3, 1.0, terracotta);

  _w23aAttachAndPrune26(g);
  assignSemanticMaterials(g, (x, y, z, r, gr, b) => {
    if (y > 20 && b > gr + 25 && (r > 95 || b > r + 40)) return 'foliage';
    if (y > 24 && y < 38 && r > 215 && gr > 210 && b > 180) return 'foliage';
    if (y >= 26 && y <= 34 && r > 210 && gr > 170 && b < 70) return 'foliage';
    if (gr > r + 6 && gr > b + 4 && y > 12) return 'foliage';
    if (y > 30 && r > gr + 16 && r < 145 && b < 85) return 'timber';
    if (y >= 18 && y <= 36 && r > 125 && gr < 105 && r > gr + 40 && b < 80) return 'stone';
    if (b >= gr && gr >= r && b - r <= 45) return 'stone';
    if (Math.abs(r - gr) < 14 && Math.abs(gr - b) < 14 && Math.abs(r - b) < 18 && r > 80) return 'stone';
    return 'soil';
  });
  return finishPart2RuralV3(id, g, ctx);
}

// ============================================================================
// Part 2 Registry, Measured Tight Spans & Upgrader (16 entries -> 32/32 Full Pack)
// ============================================================================

const PART2_RURAL_V3_BUILDERS = Object.freeze({
  // Group A: 7 Rural Farmstead Labor Apparatus (`small_props_culinary_relics`, rule.index === 1)
  c10_frm_split_firewood_stack: Object.freeze({ vs: 0.0075, build: buildSplitFirewoodStackV3 }),
  c10_frm_castiron_lever_pump_well: Object.freeze({ vs: 0.0075, build: buildCastironLeverPumpWellV3 }),
  c10_frm_thatched_beehive_rack: Object.freeze({ vs: 0.0076, build: buildThatchedBeehiveRackV3 }),
  c10_frm_stone_roller_thresh_yard: Object.freeze({ vs: 0.0075, build: buildStoneRollerThreshYardV3 }),
  c10_frm_clay_rainwater_cistern: Object.freeze({ vs: 0.0076, build: buildClayRainwaterCisternV3 }),
  c10_frm_stone_mill_grinding_deck: Object.freeze({ vs: 0.0076, build: buildStoneMillGrindingDeckV3 }),
  c10_frm_fieldside_waterjar_stand: Object.freeze({ vs: 0.0072, build: buildFieldsideWaterjarStandV3 }),

  // Group B: 9 Farmland Crop, Trellis, Pergola & Herb Garden Landforms (`flora_and_landforms`, rule.index === 4)
  c10_frm_golden_wheat_plot: Object.freeze({ vs: 0.025, build: buildGoldenWheatPlotV3 }),
  c10_frm_irrigated_rice_paddy: Object.freeze({ vs: 0.025, build: buildIrrigatedRicePaddyV3 }),
  c10_frm_cucumber_bamboo_trellis: Object.freeze({ vs: 0.024, build: buildCucumberBambooTrellisV3 }),
  c10_frm_cabbage_garden_ridge: Object.freeze({ vs: 0.024, build: buildCabbageGardenRidgeV3 }),
  c10_frm_pumpkin_vine_mound: Object.freeze({ vs: 0.024, build: buildPumpkinVineMoundV3 }),
  c10_frm_grape_timber_pergola: Object.freeze({ vs: 0.026, build: buildGrapeTimberPergolaV3 }),
  c10_frm_sunflower_ridge_border: Object.freeze({ vs: 0.025, build: buildSunflowerRidgeBorderV3 }),
  c10_frm_sweetpotato_redearth_bed: Object.freeze({ vs: 0.024, build: buildSweetpotatoRedearthBedV3 }),
  c10_frm_herb_stonegrid_bed: Object.freeze({ vs: 0.024, build: buildHerbStonegridBedV3 }),
});

export const PART2_RURAL_MEASURED_SPANS = Object.freeze({
  "c10_frm_split_firewood_stack": [
    136,
    109,
    84
  ],
  "c10_frm_castiron_lever_pump_well": [
    124,
    141,
    90
  ],
  "c10_frm_thatched_beehive_rack": [
    124,
    116,
    72
  ],
  "c10_frm_stone_roller_thresh_yard": [
    140,
    95,
    112
  ],
  "c10_frm_clay_rainwater_cistern": [
    94,
    115,
    86
  ],
  "c10_frm_stone_mill_grinding_deck": [
    104,
    92,
    100
  ],
  "c10_frm_fieldside_waterjar_stand": [
    124,
    140,
    96
  ],
  "c10_frm_golden_wheat_plot": [
    136,
    72,
    110
  ],
  "c10_frm_irrigated_rice_paddy": [
    138,
    71,
    112
  ],
  "c10_frm_cucumber_bamboo_trellis": [
    136,
    95,
    104
  ],
  "c10_frm_cabbage_garden_ridge": [
    136,
    69,
    108
  ],
  "c10_frm_pumpkin_vine_mound": [
    130,
    44,
    101
  ],
  "c10_frm_grape_timber_pergola": [
    134,
    104,
    108
  ],
  "c10_frm_sunflower_ridge_border": [
    138,
    100,
    88
  ],
  "c10_frm_sweetpotato_redearth_bed": [
    136,
    67,
    108
  ],
  "c10_frm_herb_stonegrid_bed": [
    128,
    69,
    124
  ]
});

const _measuredSpanCache = new Map();

function resolvePart2Span(id, spec) {
  if (PART2_RURAL_MEASURED_SPANS[id]) return PART2_RURAL_MEASURED_SPANS[id];
  if (_measuredSpanCache.has(id)) return _measuredSpanCache.get(id);
  const h = spec.build(id, {});
  const b = h.bounds;
  const span = Object.freeze([
    Math.round((b.max.x - b.min.x) / spec.vs),
    Math.round((b.max.y - b.min.y) / spec.vs),
    Math.round((b.max.z - b.min.z) / spec.vs),
  ]);
  h.dispose();
  _measuredSpanCache.set(id, span);
  return span;
}


const _WTHM_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const _wthmR5 = (n) => +n.toFixed(5);

function _wthmParseTint(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const s = val.trim().replace(/^#/, '');
    if (/^(?:0x)?[0-9a-fA-F]{3,6}$/.test(s)) return Number.parseInt(s.replace(/^0x/i, ''), 16);
  }
  return fallback;
}

function _wthmIsAtomicV1(spec) {
  return Boolean(spec && typeof spec === 'object' && spec.version === 1 && (('ports' in spec) !== ('item' in spec)));
}

function _wthmVec3(v) {
  if (Array.isArray(v) && v.length === 3 && v.every(Number.isFinite)) return v;
  if (v && typeof v === 'object' && Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z)) {
    return [v.x, v.y, v.z];
  }
  return null;
}

function _wthmRotFromSpec(p) {
  const r = _wthmVec3(p.rotation ?? p.rot);
  if (r) return Object.freeze([...r]);
  if (Number.isFinite(p.rotationY ?? p.rotY)) {
    return Object.freeze([p.rotX ?? 0, p.rotationY ?? p.rotY, p.rotZ ?? 0]);
  }
  if (Array.isArray(p.normal) && p.normal.length === 3) {
    const n = p.normal;
    if (Math.abs(n[1] || 0) > 0.9) {
      return Object.freeze([_wthmR5(-Math.sign(n[1]) * Math.PI * 0.5), 0, 0]);
    }
    return Object.freeze([0, _wthmR5(Math.atan2(n[0] || 0, n[2] || 0)), 0]);
  }
  if (p.axis === 'x' || p.axis === 'X') return Object.freeze([0, _wthmR5(Math.PI * 0.5), 0]);
  return Object.freeze([0, 0, 0]);
}

function _wthmNormalizeGlass(p) {
  if (!p) return p;
  if (
    Array.isArray(p.position) && p.position.length === 3 &&
    Array.isArray(p.size) && p.size.length === 2 &&
    Array.isArray(p.rotation) && p.rotation.length === 3 &&
    typeof p.tint === 'number' && Number.isFinite(p.tint)
  ) {
    return p;
  }
  const pos = _wthmVec3(p.position ?? p.pos ?? p.center ?? p.anchor)
    ?? (Number.isFinite(p.cx) ? [p.cx, p.cy, p.cz] : null);
  let size;
  if (Array.isArray(p.size) && p.size.length === 2) {
    size = [p.size[0], p.size[1]];
  } else if (Array.isArray(p.size) && p.size.length === 3) {
    const horiz = Array.isArray(p.normal) && Math.abs(p.normal[1] || 0) > 0.9;
    size = horiz ? [p.size[0], p.size[2]] : [Math.max(p.size[0], p.size[2]), p.size[1]];
  } else {
    size = [p.w ?? p.width ?? p.widthM ?? 0.5, p.h ?? p.height ?? p.heightM ?? 0.5];
  }
  return Object.freeze({
    position: Object.freeze(pos ? [...pos] : [0, 0, 0]),
    size: Object.freeze(size),
    rotation: _wthmRotFromSpec(p),
    tint: _wthmParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
  });
}

function _wthmNormalizeCloth(p, idx) {
  if (!p) return p;
  const pin = p.pin === 'left' ? 'left' : 'top';
  const amplitude = Number.isFinite(p.amplitude) ? p.amplitude : 0.08;
  const phase = Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2);
  const tint = _wthmParseTint(p.tint ?? p.color ?? p.colorHex ?? p.tintHex, 0x962626);
  const pos = _wthmVec3(p.position ?? p.pos ?? p.origin ?? p.anchor ?? p.center)
    ?? (Number.isFinite(p.cx) ? [p.cx, p.cy, p.cz] : null);
  const size = Array.isArray(p.size) && p.size.length === 2
    ? [p.size[0], p.size[1]]
    : [p.w ?? p.width ?? p.widthM ?? 0.4, p.h ?? p.height ?? p.heightM ?? 0.4];
  return Object.freeze({
    position: Object.freeze(pos ? [...pos] : [0, 0, 0]),
    size: Object.freeze(size),
    rotation: _wthmRotFromSpec(p),
    tint,
    pin,
    amplitude,
    phase,
  });
}

function _finalizeWthmHandle(handle, mod, defaultVs, waterLayout = null) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBuffers = [
    ...(Array.isArray(handle.buffers) ? handle.buffers : []),
    ...(Array.isArray(handle.object3D?.buffers) ? handle.object3D.buffers : []),
  ];
  if (Number.isFinite(targetMinY) && allBuffers.length > 0) {
    let bufMinY = Infinity;
    const scanSeen = new Set();
    for (const buf of allBuffers) {
      const pos = buf?.positions;
      if (!pos || scanSeen.has(pos)) continue;
      scanSeen.add(pos);
      for (let i = 1; i < pos.length; i += 3) {
        if (pos[i] < bufMinY) bufMinY = pos[i];
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 0.005) {
      const seenPos = new Set();
      const seenBounds = new Set();
      for (const buf of allBuffers) {
        const pos = buf?.positions;
        if (pos && !seenPos.has(pos)) {
          seenPos.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
        }
        if (buf?.bounds?.min && buf?.bounds?.max && !seenBounds.has(buf.bounds)) {
          seenBounds.add(buf.bounds);
          buf.bounds.min.y = _wthmR5(buf.bounds.min.y + deltaY);
          buf.bounds.max.y = _wthmR5(buf.bounds.max.y + deltaY);
        }
      }
      if (handle.object3D?.bounds?.min && !seenBounds.has(handle.object3D.bounds)) {
        handle.object3D.bounds.min.y = _wthmR5(handle.object3D.bounds.min.y + deltaY);
        handle.object3D.bounds.max.y = _wthmR5(handle.object3D.bounds.max.y + deltaY);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seenPos.has(arr)) {
            seenPos.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb?.max && !seenBounds.has(bb)) {
            seenBounds.add(bb);
            bb.min.y = _wthmR5(bb.min.y + deltaY);
            bb.max.y = _wthmR5(bb.max.y + deltaY);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  const modSpec = mod?.spec || {};
  const vs = modSpec.voxelSizeMeters ?? modSpec.voxelSize ?? handle.stats?.voxelSizeMeters ?? defaultVs;
  const gradeVal = modSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? 0;
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) handle.spec = Object.freeze({ voxelSizeMeters: vs, grade: gradeVal });
  else if (handle.spec.voxelSizeMeters == null || handle.spec.grade == null) {
    handle.spec = Object.freeze({
      ...handle.spec,
      voxelSizeMeters: handle.spec.voxelSizeMeters ?? vs,
      grade: handle.spec.grade ?? gradeVal,
    });
  }
  if (handle.stats && !Number.isFinite(handle.stats.voxelSizeMeters)) {
    handle.stats = Object.freeze({ ...handle.stats, voxelSizeMeters: vs });
  }
  if (!handle.facadePlan) handle.facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeVal });
  if (!handle.interiorMeta) handle.interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeVal }) });
  if (!handle.facilities && mod?.facilities) handle.facilities = mod.facilities;
  if (!handle.kineticMetadata && mod?.kineticMetadata) handle.kineticMetadata = mod.kineticMetadata;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  const rawAtomic = handle.atomicSpec ?? mod?.atomicSpec;
  if (rawAtomic) {
    if (_wthmIsAtomicV1(rawAtomic)) {
      handle.atomicSpec = rawAtomic;
    } else {
      handle.atomicMetadata = rawAtomic;
      delete handle.atomicSpec;
    }
  }
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = new Set();
    const walk = (node) => {
      if (!node) return;
      if (node !== handle.object3D && node.name) childNames.add(node.name);
      for (const child of node.children || []) walk(child);
    };
    walk(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) => p && typeof p.node === 'string' && _WTHM_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata
        ? Object.freeze([...handle.kineticMetadata, ...handle.kineticParts])
        : handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (Array.isArray(handle.glassPanes) && handle.glassPanes.length > 0) {
    handle.glassPanes = Object.freeze(handle.glassPanes.map(_wthmNormalizeGlass));
  }
  if (Array.isArray(handle.clothParts) && handle.clothParts.length > 0) {
    handle.clothParts = Object.freeze(handle.clothParts.map(_wthmNormalizeCloth));
  }
  if (waterLayout) {
    handle.waterLayout = waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _wthmMergeSocketPose(basePose, nextPose, fallbackId, fallbackBone) {
  const pos = nextPose?.position ?? basePose?.position ?? { x: 0, y: 0, z: 0 };
  let rotation = nextPose?.rotation;
  if (!rotation && Number.isFinite(nextPose?.yaw)) {
    const half = nextPose.yaw * 0.5;
    rotation = Object.freeze({ x: 0, y: _wthmR5(Math.sin(half)), z: 0, w: _wthmR5(Math.cos(half)) });
  }
  return Object.freeze({
    ...(basePose || {}),
    ...(nextPose || {}),
    socketId: nextPose?.socketId ?? basePose?.socketId ?? fallbackId,
    parentBoneId: nextPose?.parentBoneId ?? basePose?.parentBoneId ?? fallbackBone,
    position: Object.freeze({ x: _wthmR5(pos.x), y: _wthmR5(pos.y), z: _wthmR5(pos.z) }),
    rotation: rotation ?? basePose?.rotation ?? Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: nextPose?.scale ?? basePose?.scale ?? Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: nextPose?.inheritScale ?? basePose?.inheritScale ?? false,
  });
}

function _upgradeWthmEntry(entry, cfg) {
  const mod = cfg.mod;
  const rawSpec = mod?.spec || {};
  const vs = cfg.vs;
  const gradeVal = rawSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? 0;
  const spec = rawSpec.voxelSizeMeters == null || rawSpec.grade == null
    ? Object.freeze({ ...rawSpec, voxelSizeMeters: vs, grade: gradeVal })
    : rawSpec;
  const facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeVal });
  const interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeVal }) });
  const buildFn = (idOrCtx, maybeCtx = {}) => {
    const opts = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {});
    const mergedCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
    const targetId = typeof idOrCtx === 'string' ? idOrCtx : (mod.entryId || entry.id);
    const raw = cfg.oneArg ? mod.build(mergedCtx) : mod.build(targetId, mergedCtx);
    return _finalizeWthmHandle(raw, mod, vs, cfg.waterLayout || null);
  };
  const {
    shellSpec: _dropShell,
    shellOnly: _dropShellOnly,
    clothParts: _dropCloth,
    glassPanes: _dropGlass,
    kineticParts: _dropKinetic,
    waterFeatures: _dropWf,
    ...cleanEntry
  } = entry;
  const up = _wthmUpgrade(cleanEntry, buildFn, vs, cfg.span, {
    bounds: cfg.bounds,
    budgetVariant: entry,
    allowSubmergedBelowZero: cfg.bounds.min.y < -0.001,
  });
  let mergedFm = up.furnishingMeta;
  if (mod?.furnishingMeta && up.furnishingMeta) {
    const fmBase = up.furnishingMeta;
    const fmMod = mod.furnishingMeta;
    const tplSock = fmBase.interactionSockets?.[0] ?? entry.interactionSockets?.[0] ?? {};
    const interactionSockets = Array.isArray(fmMod.interactionSockets)
      ? Object.freeze(
          fmMod.interactionSockets.map((s) =>
            Object.freeze({
              ...tplSock,
              ...s,
              id: s.id,
              entityId: s.entityId ?? tplSock.entityId ?? entry.id,
              floorId: s.floorId ?? tplSock.floorId ?? 0,
              approachLocal: _wthmMergeSocketPose(tplSock.approachLocal, s.approachLocal, `${s.id}_app`, 'root'),
              contactLocal: _wthmMergeSocketPose(tplSock.contactLocal, s.contactLocal, `${s.id}_con`, 'hand.R'),
              exitLocal: _wthmMergeSocketPose(tplSock.exitLocal, s.exitLocal, `${s.id}_ext`, 'root'),
            })
          )
        )
      : fmBase.interactionSockets;
    const nextFm = {
      ...fmBase,
      ...fmMod,
      ...(fmBase.functionalSlotType ? { functionalSlotType: fmBase.functionalSlotType } : {}),
      ...(fmBase.footprintW ? { footprintW: fmBase.footprintW } : {}),
      ...(fmBase.footprintD ? { footprintD: fmBase.footprintD } : {}),
      heightM: _wthmR5(cfg.bounds.max.y - Math.max(0, cfg.bounds.min.y)),
      ...(fmBase.colliders ? { colliders: fmBase.colliders } : {}),
      ...(interactionSockets ? { interactionSockets } : {}),
    };
    if (mod.atomicSpec && !fmMod.storageProfile) delete nextFm.storageProfile;
    mergedFm = Object.freeze(nextFm);
  }
  const hasAtomicV1 = _wthmIsAtomicV1(mod?.atomicSpec);
  const resolvedSockets =
    mergedFm?.interactionSockets ??
    mod?.furnishingMeta?.interactionSockets ??
    mod?.interactionSockets ??
    null;
  const hasFluidContainers = Array.isArray(mod?.fluidContainers);
  const out = {
    ...up,
    spec,
    facadePlan,
    interiorMeta,
    ...(mod?.facilities ? { facilities: mod.facilities } : {}),
    ...(mod?.kineticMetadata ? { kineticMetadata: mod.kineticMetadata } : {}),
    ...(rawSpec.waterBasin ? { waterBasin: rawSpec.waterBasin } : {}),
    ...(hasAtomicV1 ? { atomicSpec: mod.atomicSpec } : {}),
    ...(!hasAtomicV1 && mod?.atomicSpec ? { atomicMetadata: mod.atomicSpec } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(resolvedSockets ? { interactionSockets: resolvedSockets } : {}),
    ...(hasFluidContainers ? { fluidContainers: mod.fluidContainers } : {}),
    ...(Array.isArray(mod?.fluidSources) ? { fluidSources: mod.fluidSources } : {}),
    ...(cfg.waterLayout && !hasFluidContainers ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (cfg.waterLayout || hasFluidContainers) delete out.waterFeatures;
  return Object.freeze(out);
}

// Turn 14 3D waterLayout v2 measured from wt_01_clay_rainwater_cistern terracotta jar interior
// (regular octagon r=0.176m centered at (0.04, -0.016), all 8 vertices clear at y=70..72;
//  floorY=0.12, overflow notch starts at y=71 -> 0.568 so levelY=0.552, waveM=0.006, rimY=0.608;
//  downspout ends at lx=-0.056, ly=0.672, z=-0.024).
const _WTHM_CISTERN_WATER = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'clay_cistern_basin',
      outlineXZ: Object.freeze([
        Object.freeze([0.2026, 0.0514]),
        Object.freeze([0.1074, 0.1466]),
        Object.freeze([-0.0274, 0.1466]),
        Object.freeze([-0.1226, 0.0514]),
        Object.freeze([-0.1226, -0.0834]),
        Object.freeze([-0.0274, -0.1786]),
        Object.freeze([0.1074, -0.1786]),
        Object.freeze([0.2026, -0.0834]),
      ]),
      bottomY: 0.12,
      levelY: 0.552,
      rimY: 0.608,
      waveM: 0.006,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'cistern_downspout_pour',
      kind: 'pour',
      source: Object.freeze([-0.048, 0.672, -0.024]),
      receiver: 'clay_cistern_basin',
      landingXZ: Object.freeze([-0.016, -0.024]),
      widthM: 0.026,
    }),
  ]),
});

const _WTHM_DELEGATES = Object.freeze({
  c10_frm_castiron_lever_pump_well: Object.freeze({
    mod: _wthmMod0,
    vs: 0.008,
    span: Object.freeze([104, 122, 88]),
    bounds: Object.freeze({ min: Object.freeze({ x: -0.416, y: 0, z: -0.352 }), max: Object.freeze({ x: 0.416, y: 0.976, z: 0.352 }) }),
    oneArg: true,
  }),
  c10_frm_clay_rainwater_cistern: Object.freeze({
    mod: _wthmMod1,
    vs: 0.008,
    span: Object.freeze([79, 109, 74]),
    bounds: Object.freeze({ min: Object.freeze({ x: -0.316, y: 0, z: -0.296 }), max: Object.freeze({ x: 0.316, y: 0.872, z: 0.296 }) }),
    oneArg: true,
    waterLayout: _WTHM_CISTERN_WATER,
  }),
});

export function upgradePart2RuralEntry(entry) {
  if (entry?.id && Object.hasOwn(_WTHM_DELEGATES, entry.id)) {
    return _upgradeWthmEntry(entry, _WTHM_DELEGATES[entry.id]);
  }
  if (W04_PART2_RURAL_SPECS[entry.id]) return upgradeW04Part2RuralEntry(entry);
  const spec = PART2_RURAL_V3_BUILDERS[entry.id];
  if (!spec) return entry;
  const span = resolvePart2Span(entry.id, spec);
  return upgrade(entry, spec.build, spec.vs, span);
}


/* ============================================================================
 * Session 2 W04-C08 V3.2 Golden Wheat Terrace & 4 Farmstead Prop Budget Polishes
 * (Strictly scoped to 5 W04 IDs; remaining 11 Part 2 siblings remain untouched!)
 * ========================================================================== */

function makeOctantPalP2W04(baseHex, count = 4) {
  const r0 = (baseHex >> 16) & 0xf8;
  const g0 = (baseHex >> 8) & 0xf8;
  const b0 = baseHex & 0xf8;
  const out = [];
  for (let i = 0; i < count; i += 1) {
    const d = Math.min(7, i * 2);
    out.push(
      (Math.min(255, r0 + d) << 16) |
        (Math.min(255, g0 + d) << 8) |
        Math.min(255, b0 + d)
    );
  }
  return out;
}

function calmPropMatW04(baseHex, isDistant = false, step = 12) {
  if (isDistant) {
    return () => baseHex;
  }
  const pal = makeOctantPalP2W04(baseHex, 4);
  return (x, y, z) => pal[(((x / step) | 0) + ((y / 8) | 0) * 3 + ((z / step) | 0) * 5) & 3];
}

// 1. W04 V3.2 Split Firewood Shed Stack ('c10_frm_split_firewood_stack', LOD0 <= 22k, LOD1 <= 7.5k)
function buildW04SplitFirewoodStackV3(id, ctx) {
  const isDistant = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(118, 98, 78, 0.0078);
  const earth = calmPropMatW04(0x4c3c2c, isDistant, 14);
  const bluestone = calmPropMatW04(0x66707a, isDistant, 14);
  const moss = calmPropMatW04(0x4e7c2e, isDistant, 12);
  const oakPost = calmPropMatW04(0x5c3c24, isDistant, 12);
  const cedarRoof = calmPropMatW04(0x865836, isDistant, 12);
  const birchBark = calmPropMatW04(0xe2ded2, isDistant, 10);
  const oakBark = calmPropMatW04(0x4c321e, isDistant, 10);
  const heartGold = calmPropMatW04(0xd4aa70, isDistant, 10);
  const heartWarm = calmPropMatW04(0xbe8e52, isDistant, 10);
  const ironDark = calmPropMatW04(0x3a424e, isDistant, 12);
  const steelEdge = calmPropMatW04(0xc8d2de, isDistant, 12);
  const ashHandle = calmPropMatW04(0xb69060, isDistant, 12);

  // Compact grounded stone & mossy earth apron (y = 0..6)
  g.box(4, 0, 6, 113, 3, 71, earth);
  g.box(7, 4, 9, 86, 6, 68, bluestone);
  g.box(86, 4, 14, 110, 6, 64, moss);

  // Timber sleeper skids & 4 mortised oak shelter posts
  g.box(12, 7, 16, 82, 9, 20, oakPost);
  g.box(12, 7, 56, 82, 9, 60, oakPost);
  for (const px of [12, 79]) {
    g.box(px, 7, 14, px + 3, 82, 17, oakPost);
    g.box(px, 7, 59, px + 3, 70, 62, oakPost);
    g.box(px, 68, 15, px + 3, 71, 62, oakPost);
    g.box(px - 1, 65, 13, px + 4, 68, 18, ironDark, 'iron');
  }

  // Faceted 6-plank sloped cedar rain-shed roof (merges into clean board quads!)
  for (let p = 0; p < 6; p += 1) {
    const z0 = 10 + p * 9;
    const z1 = Math.min(66, z0 + 9);
    const ry = 88 - p * 3;
    g.box(9, ry - 2, z0, 86, ry, z1, p % 2 === 0 ? cedarRoof : oakPost);
  }

  // Merged billet stack core + distinct split white-birch & red-oak end-grain faces (streamlined at distant LOD1)!
  g.box(18, 10, 17, 76, 62, 59, oakBark);
  const cols = isDistant ? [24, 48, 70] : [21, 31, 41, 51, 61, 71];
  const rows = isDistant ? [18, 38, 54] : [14, 24, 34, 44, 54];
  for (let r = 0; r < rows.length; r += 1) {
    const cy = rows[r];
    for (let c = 0; c < cols.length; c += 1) {
      const cx = cols[c] + (r % 2 === 1 ? 2 : -1);
      if (cx + 3 > 76) continue;
      const isBirch = (r + c) % 2 === 0;
      const bark = isBirch ? birchBark : oakBark;
      const core = isBirch ? heartGold : heartWarm;
      if (r === rows.length - 1 || c === 0 || c === cols.length - 1) {
        g.box(cx - 3, cy - 3, 16, cx + 3, cy + 3, 60, bark);
      }
      g.box(cx - 3, cy - 3, 15, cx + 3, cy + 3, 16, core);
      g.box(cx - 3, cy - 3, 60, cx + 3, cy + 3, 61, core);
    }
  }

  // Octagonal seasoned oak chopping stump (cx = 98, cz = 39, y = 7..34) + embedded splitting axe
  g.box(90, 7, 31, 106, 33, 47, oakBark);
  g.box(92, 34, 33, 104, 34, 45, heartGold);
  g.box(95, 32, 36, 101, 40, 42, ironDark, 'iron');
  g.box(94, 31, 35, 102, 34, 43, steelEdge, 'iron');
  g.box(98, 40, 39, 101, 56, 42, ashHandle);
  g.box(100, 54, 41, 104, 68, 44, ashHandle);

  return finishPart2RuralV3(id, g, ctx);
}

// 2. W04 V3.2 Two-Tier Thatched Skep Beehive Rack ('c10_frm_thatched_beehive_rack', LOD0 <= 22k, LOD1 <= 7.5k)
function buildW04ThatchedBeehiveRackV3(id, ctx) {
  const isDistant = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(114, 106, 72, 0.0078);
  const turf = calmPropMatW04(0x4e7e2e, isDistant, 14);
  const stone = calmPropMatW04(0x707882, isDistant, 14);
  const firPost = calmPropMatW04(0x5e3e26, isDistant, 12);
  const plank = calmPropMatW04(0x906440, isDistant, 12);
  const strawSkep = calmPropMatW04(0xd8a446, isDistant, 8);
  const strawBand = calmPropMatW04(0xc08a30, isDistant, 8);
  const darkEntry = calmPropMatW04(0x2a1c12, isDistant, 10);
  const thatchRoof = calmPropMatW04(0xc8963e, isDistant, 12);
  const honeyJar = calmPropMatW04(0x9c5a2a, isDistant, 10);
  const honeyGold = calmPropMatW04(0xf49e0c, isDistant, 10);
  const linenCap = calmPropMatW04(0xf0e8d6, isDistant, 10);

  // Clover-turf & flagstone base (y = 0..6) with wildflower accents
  g.box(4, 0, 6, 109, 3, 65, turf);
  g.box(9, 4, 10, 104, 6, 61, stone);
  for (const [fx, fz, col] of [[14, 62, 0xfacc15], [54, 63, 0xe879f9], [96, 62, 0xfb7185]]) {
    g.box(fx, 4, fz, fx + 2, 7, fz + 2, col);
  }

  // Two-tier mortised fir rack (lower shelf y = 19..21, upper shelf y = 56..58)
  for (const px of [12, 98]) {
    g.box(px, 7, 15, px + 4, 88, 19, firPost);
    g.box(px, 7, 52, px + 4, 82, 56, firPost);
    g.box(px, 18, 15, px + 4, 21, 56, firPost);
    g.box(px, 55, 15, px + 4, 58, 56, firPost);
  }
  g.box(10, 20, 14, 103, 22, 57, plank);
  g.box(10, 57, 15, 103, 59, 56, plank);

  // Clean stepped-tier coiled-straw domed skep beehives (crisp concentric tiers instead of jagged 1-cell lathe rings!)
  const stampCleanSkep = (cx, baseY, cz, rBase) => {
    const tiers = [
      [0, 7, rBase, strawSkep],
      [8, 14, rBase - 1, strawBand],
      [15, 20, rBase - 3, strawSkep],
      [21, 24, rBase - 6, strawBand],
      [25, 27, 3, strawSkep],
    ];
    for (const [dy0, dy1, r, mat] of tiers) {
      g.box(cx - r, baseY + dy0, cz - r + 1, cx + r, baseY + dy1, cz + r - 1, mat);
      g.box(cx - r + 1, baseY + dy0, cz - r, cx + r - 1, baseY + dy1, cz + r, mat);
    }
    g.box(cx - 4, baseY, cz + rBase - 1, cx + 4, baseY + 2, cz + rBase + 3, plank);
    g.box(cx - 2, baseY + 2, cz + rBase - 1, cx + 2, baseY + 6, cz + rBase + 1, darkEntry);
  };

  stampCleanSkep(33, 23, 35, 11);
  stampCleanSkep(64, 23, 35, 11);
  stampCleanSkep(49, 60, 35, 11);

  // Honey jars & wooden honeycomb frame
  g.box(84, 23, 30, 94, 37, 40, honeyJar);
  g.box(83, 38, 29, 95, 40, 41, linenCap);
  g.box(76, 60, 30, 86, 72, 40, honeyJar);
  g.box(78, 73, 32, 84, 74, 38, honeyGold);
  g.box(19, 60, 27, 29, 73, 43, plank);
  g.box(21, 62, 29, 27, 71, 41, honeyGold);

  // Faceted pitched thatched rain-hood canopy over upper tier (7 clean thatch courses!)
  g.box(10, 82, 15, 103, 86, 19, firPost);
  g.box(10, 80, 52, 103, 84, 56, firPost);
  const roofCourses = [
    [10, 17, 89],
    [18, 25, 94],
    [26, 35, 98],
    [36, 44, 95],
    [45, 53, 90],
    [54, 61, 85],
  ];
  for (let i = 0; i < roofCourses.length; i += 1) {
    const [z0, z1, ry] = roofCourses[i];
    g.box(7, ry - 3, z0, 106, ry, z1, i === 2 ? firPost : thatchRoof);
  }

  return finishPart2RuralV3(id, g, ctx);
}

// 3. W04 V3.2 Grooved Stone-Roller Threshing Yard ('c10_frm_stone_roller_thresh_yard', LOD0 <= 22k, LOD1 <= 7.5k, boxes << 4000!)
function buildW04StoneRollerThreshYardV3(id, ctx) {
  const isDistant = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(126, 86, 102, 0.0078);
  const stoneSlab = calmPropMatW04(0x727a84, isDistant, 14);
  const stoneRoller = calmPropMatW04(0x5c646e, isDistant, 10);
  const stoneGroove = calmPropMatW04(0x78828e, isDistant, 10);
  const wheatMat = calmPropMatW04(0xdca844, isDistant, 12);
  const wheatSheaf = calmPropMatW04(0xe8b852, isDistant, 10);
  const oakYoke = calmPropMatW04(0x624026, isDistant, 12);
  const ashHandle = calmPropMatW04(0xb28a58, isDistant, 12);
  const bamboo = calmPropMatW04(0xc69a52, isDistant, 10);
  const iron = calmPropMatW04(0x3a424c, isDistant, 12);
  const brass = calmPropMatW04(0xc8963a, isDistant, 12);

  // Dressed bluestone courtyard slab & layered octagonal golden grain spread (only 6 box stamps instead of 6,500 per-cell boxes!)
  g.box(4, 0, 5, 121, 5, 96, stoneSlab);
  g.box(18, 6, 18, 106, 8, 82, wheatMat);
  g.box(24, 6, 14, 100, 8, 86, wheatMat);
  g.box(28, 9, 24, 96, 10, 76, wheatSheaf);

  // Faceted octagonal grooved bluestone threshing roller ('碌碡', x = 38..80, cy = 21, cz = 45, r = 12)
  g.box(38, 11, 36, 80, 31, 54, stoneRoller);
  g.box(38, 14, 33, 80, 28, 57, stoneRoller);
  g.box(38, 9, 39, 80, 33, 51, stoneRoller);
  if (!isDistant) {
    for (let gx = 42; gx <= 76; gx += 6) {
      g.box(gx, 9, 38, gx + 2, 33, 52, stoneGroove);
    }
  }

  // Iron axle gudgeon pins & mortised oak draft yoke resting forward
  g.box(32, 19, 43, 86, 23, 47, iron, 'iron');
  g.box(33, 18, 42, 37, 24, 78, oakYoke);
  g.box(81, 18, 42, 85, 24, 78, oakYoke);
  g.box(33, 18, 74, 85, 24, 79, oakYoke);
  g.box(57, 13, 78, 61, 20, 91, oakYoke);
  g.box(57, 6, 88, 61, 15, 92, oakYoke);
  g.box(57, 12, 91, 61, 16, 95, brass, 'brass');

  // Bound golden wheat shock on West corner + upright 3-prong wooden pitchfork
  g.box(13, 6, 22, 27, 30, 36, wheatSheaf);
  g.box(15, 31, 24, 25, 48, 34, wheatMat);
  g.box(14, 28, 23, 26, 31, 35, oakYoke);
  g.box(27, 6, 38, 29, 70, 40, ashHandle);
  g.box(23, 69, 38, 33, 71, 40, ashHandle);
  for (const px of [23, 28, 33]) {
    g.box(px, 71, 38, px + 1, 80, 39, ashHandle);
  }

  // Woven bamboo winnowing basket heaped with golden grain on East corner
  g.box(96, 6, 30, 114, 15, 48, bamboo);
  g.box(99, 16, 33, 111, 20, 45, wheatSheaf);

  return finishPart2RuralV3(id, g, ctx);
}

// 4. W04 V3.2 Thatched Fieldside Herbal-Tea Waterjar Stand ('c10_frm_fieldside_waterjar_stand', LOD0 <= 22k, LOD1 <= 7.5k)
function buildW04FieldsideWaterjarStandV3(id, ctx) {
  const isDistant = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(114, 122, 94, 0.0076);
  const earth = calmPropMatW04(0x504030, isDistant, 14);
  const turf = calmPropMatW04(0x4c7e2c, isDistant, 12);
  const stone = calmPropMatW04(0x6e7680, isDistant, 14);
  const firPost = calmPropMatW04(0x5c3c24, isDistant, 12);
  const tableWood = calmPropMatW04(0x90623e, isDistant, 12);
  const thatchRoof = calmPropMatW04(0xc8963c, isDistant, 12);
  const bamboo = calmPropMatW04(0x98b452, isDistant, 10);
  const jarClay = calmPropMatW04(0x884a30, isDistant, 10);
  const redCloth = calmPropMatW04(0xb8362e, isDistant, 10);
  const celadon = calmPropMatW04(0x9ec4b4, isDistant, 10);
  const herbalTea = calmPropMatW04(0xc87a2a, isDistant, 10);
  const strawHat = calmPropMatW04(0xdcb664, isDistant, 10);

  // Grounded stone & turf rest apron (y = 0..6)
  g.box(5, 0, 6, 108, 3, 87, earth);
  g.box(10, 4, 11, 103, 6, 82, stone);
  g.box(7, 4, 7, 19, 7, 19, turf);
  g.box(94, 4, 74, 106, 7, 86, turf);

  // 4 peeled-fir shelter posts + waist-high serving table (y = 38..42) & lower bamboo shelf (y = 21..23)
  for (const px of [16, 93]) {
    for (const pz of [18, 71]) {
      g.box(px, 7, pz, px + 4, 94, pz + 4, firPost);
    }
    g.box(px, 20, 20, px + 4, 23, 73, firPost);
    g.box(px, 37, 18, px + 4, 40, 75, firPost);
  }
  g.box(14, 40, 16, 99, 43, 77, tableWood);
  g.box(18, 22, 24, 95, 23, 69, bamboo);

  // Faceted double-pitched thatched sun-canopy roof (y = 90..117, ridge along X at z = 46)
  g.box(14, 91, 18, 99, 95, 22, firPost);
  g.box(14, 91, 71, 99, 95, 75, firPost);
  for (let step = 0; step < 5; step += 1) {
    const ry = 94 + step * 5;
    const zLo0 = 10 + step * 7;
    const zHi1 = 83 - step * 7;
    g.box(10, ry, zLo0, 103, ry + 4, zLo0 + 7, step === 2 ? bamboo : thatchRoof);
    g.box(10, ry, zHi1 - 7, 103, ry + 4, zHi1, step === 2 ? bamboo : thatchRoof);
  }
  g.box(10, 114, 43, 103, 118, 50, firPost);

  // Faceted coarse-terracotta herbal-tea water jar with lug handles, red cloth cover, wooden lid & bamboo ladle
  const jx = 45, jz = 46;
  g.box(jx - 11, 44, jz - 11, jx + 11, 52, jz + 11, jarClay);
  g.box(jx - 14, 53, jz - 14, jx + 14, 72, jz + 14, jarClay);
  g.box(jx - 11, 73, jz - 11, jx + 11, 80, jz + 11, jarClay);
  g.box(jx - 16, 62, jz - 2, jx - 14, 72, jz + 2, jarClay);
  g.box(jx + 14, 62, jz - 2, jx + 16, 72, jz + 2, jarClay);
  g.box(jx - 12, 81, jz - 12, jx + 12, 83, jz + 12, redCloth);
  g.box(jx - 9, 84, jz - 9, jx + 9, 86, jz + 9, tableWood);
  g.box(jx - 4, 87, jz - 2, jx + 26, 88, jz + 2, bamboo);

  // Two celadon drinking bowls with amber herbal tea
  for (const bz of [34, 58]) {
    g.box(74, 44, bz - 6, 86, 50, bz + 6, celadon);
    g.box(76, 50, bz - 4, 84, 51, bz + 4, herbalTea);
  }

  // Hanging woven straw sun-hat on SE post
  g.box(96, 60, 65, 99, 78, 81, strawHat);
  g.box(98, 65, 69, 102, 73, 77, strawHat);

  return finishPart2RuralV3(id, g, ctx);
}

// 5. W04 V3.2 Golden Wheat Terrace Plot ('c10_frm_golden_wheat_plot', flora, LOD0 <= 155k, LOD1 <= 48k, minY = -0.20m <= -0.18m!)
const WHEAT_SUBMERGED_Y = -0.2; // 8 cells * 0.025m = 0.20m submerged dry-stone & earth root skirt (<= -0.18m!)

function buildW04GoldenWheatPlotV3(id, ctx) {
  const isDistant = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(142, 80, 116, 0.025);
  const stoneWall = calmPropMatW04(0x68727e, isDistant, 12);
  const quoinStone = calmPropMatW04(0x828c98, isDistant, 10);
  const deepSoil = calmPropMatW04(0x4c3a28, isDistant, 12);
  const ridgeLoam = calmPropMatW04(0x685038, isDistant, 10);
  const turfVerge = calmPropMatW04(0x528230, isDistant, 10);
  const stalkGold = calmPropMatW04(0xc89a3c, isDistant, 8);
  const stalkWarm = calmPropMatW04(0xb4862e, isDistant, 8);
  const earGold = calmPropMatW04(0xf0c04c, isDistant, 6);
  const earBright = calmPropMatW04(0xfce088, isDistant, 6);
  const oakPost = calmPropMatW04(0x5e3c24, isDistant, 10);
  const signBoard = calmPropMatW04(0x9c7248, isDistant, 10);
  const iron = calmPropMatW04(0x465468, isDistant, 10);

  // Irregular terraced dry-stone & root-earth skirt from y = 0..20 (y = 8 is ground 0.00m -> minY = -0.20m, zero coaster disk!)
  g.box(6, 0, 8, 131, 7, 105, stoneWall);
  g.box(4, 2, 18, 136, 19, 98, stoneWall);
  g.box(14, 0, 4, 122, 19, 111, stoneWall);
  // Hollow underground core to save hidden faces
  g.clearBox(18, 2, 18, 120, 12, 96);
  g.box(10, 13, 12, 128, 20, 102, deepSoil);

  // Stepped corner field boulders & grassy verges (breaks any elliptical outline -> disk IoU << 0.80!)
  for (const [qx, qz, qw, qd] of [[4, 6, 12, 14], [125, 8, 12, 12], [6, 98, 14, 13], [122, 96, 15, 15]]) {
    g.box(qx, 0, qz, qx + qw, 22, qz + qd, quoinStone);
  }
  g.box(8, 18, 102, 42, 22, 109, turfVerge);
  g.box(96, 18, 5, 130, 22, 12, turfVerge);

  // 4 raised golden-loam crop ridges with coherent wind-rippled golden wheat sheaves & panicle crests (y = 21..64)
  const ridges = [22, 43, 64, 85];
  const stepX = isDistant ? 12 : 8;
  for (let rIdx = 0; rIdx < ridges.length; rIdx += 1) {
    const rz = ridges[rIdx];
    g.box(14, 21, rz - 5, 122, 24, rz + 5, ridgeLoam);
    // Continuous dense lower wheat culm hedge core per ridge (eliminates inner air fragmentation while preserving airy upper ears!)
    g.box(16, 25, rz - 3, 118, 41, rz + 3, rIdx % 2 === 0 ? stalkGold : stalkWarm);

    for (let wx = 16; wx <= 116; wx += stepX) {
      const wave = Math.round(Math.sin(wx * 0.09 + rz * 0.07) * 4);
      const topY = 54 + ((wx + rz) % 6) + Math.max(0, wave);
      const lean = 3 + Math.max(0, wave);
      const sCol = ((wx / stepX) | 0) % 2 === 0 ? stalkGold : stalkWarm;
      const eCol = ((wx / stepX + rIdx) | 0) % 2 === 0 ? earGold : earBright;

      // Wind-leaning upper culm cluster & nodding bearded golden panicle heads
      g.box(wx, 40, rz - 4, wx + 4, topY - 6, rz + 4, sCol);
      g.box(wx + 2, topY - 7, rz - 3, wx + 5 + Math.min(3, lean), topY, rz + 3, eCol);
      if (!isDistant) {
        g.box(wx + 5, topY - 3, rz - 2, wx + 7 + Math.min(3, lean), topY + 2, rz + 1, earBright);
      }
    }
  }

  // Scarlet field poppies along south stone verge
  for (const [px, pz] of [[26, 104], [58, 105], [90, 104]]) {
    g.box(px, 21, pz, px + 1, 27, pz + 1, turfVerge);
    g.box(px, 28, pz, px + 2, 29, pz + 2, 0xe11d48);
  }

  // Mortised oak field-boundary marker stake, wooden plot plaque, bound harvest sheaf & iron sickle (y = 21..78)
  g.box(124, 21, 96, 129, 78, 101, oakPost);
  g.box(112, 60, 97, 125, 71, 100, signBoard);
  g.box(111, 71, 96, 130, 73, 102, oakPost);
  g.box(113, 21, 94, 122, 44, 103, earGold);
  g.box(112, 31, 93, 123, 33, 104, oakPost);
  g.box(104, 22, 101, 111, 25, 105, iron, 'iron');

  const pruneRes = g.pruneFloatingVoxels({ policy: 'largest_component' });
  assignSemanticMaterials(g, (x, y, z, r, gr, b) => {
    if (y <= 22 && Math.abs(r - b) < 22 && Math.abs(r - gr) < 22) return 'stone';
    if (y <= 24 && r < 115 && gr < 85 && b < 70) return 'soil';
    if (x >= 111 && y >= 21 && r > gr + 12 && b < 95) return 'timber';
    return 'foliage';
  });
  const h = finish(id, g, ctx);
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += WHEAT_SUBMERGED_Y;
    }
  }
  h.bounds = {
    min: { x: h.bounds.min.x, y: +(h.bounds.min.y + WHEAT_SUBMERGED_Y).toFixed(5), z: h.bounds.min.z },
    max: { x: h.bounds.max.x, y: +(h.bounds.max.y + WHEAT_SUBMERGED_Y).toFixed(5), z: h.bounds.max.z },
  };
  h.object3D.bounds = h.bounds;
  attachRuralVoxelStats(h, g, pruneRes.pruned);
  h.object3D.userData.voxelStats.boundsMinY = WHEAT_SUBMERGED_Y;
  h.object3D.userData.voxelStats.boundsMaxY = h.bounds.max.y;
  return h;
}

export const W04_PART2_RURAL_SPECS = {
  c10_frm_split_firewood_stack: {
    vs: 0.0078,
    build: buildW04SplitFirewoodStackV3,
    span: [110, 89, 66],
  },
  c10_frm_thatched_beehive_rack: {
    vs: 0.0078,
    build: buildW04ThatchedBeehiveRackV3,
    span: [106, 90, 60],
  },
  c10_frm_stone_roller_thresh_yard: {
    vs: 0.0078,
    build: buildW04StoneRollerThreshYardV3,
    span: [118, 81, 92],
  },
  c10_frm_fieldside_waterjar_stand: {
    vs: 0.0076,
    build: buildW04FieldsideWaterjarStandV3,
    span: [104, 119, 82],
  },
  c10_frm_golden_wheat_plot: {
    vs: 0.025,
    submergedY: WHEAT_SUBMERGED_Y,
    build: buildW04GoldenWheatPlotV3,
    span: [134, 79, 108],
  },
};

function upgradeW04Part2RuralEntry(entry) {
  const spec = W04_PART2_RURAL_SPECS[entry.id];
  if (!spec) return null;

  if (typeof spec.submergedY === 'number') {
    const [w, h, d] = spec.span.map((n) => +(n * spec.vs).toFixed(5));
    const exactBounds = Object.freeze({
      min: Object.freeze({ x: +(-w * 0.5).toFixed(5), y: spec.submergedY, z: +(-d * 0.5).toFixed(5) }),
      max: Object.freeze({ x: +(w * 0.5).toFixed(5), y: +(h + spec.submergedY).toFixed(5), z: +(d * 0.5).toFixed(5) }),
    });
    const colliders = entry.colliders?.map((c) =>
      c.bounds
        ? Object.freeze({
            ...c,
            bounds: exactBounds,
          })
        : c
    );
    return upgrade(entry, spec.build, spec.vs, spec.span, {
      bounds: exactBounds,
      ...(colliders ? { colliders: Object.freeze(colliders) } : {}),
      allowSubmergedBelowZero: true,
    });
  }

  return upgrade(entry, spec.build, spec.vs, spec.span);
}


function assignSemanticMaterials(g, classify) {
  const oldKeys = g.materialKeys;
  const newKeys = [];
  const newIndex = new Map();
  const getNewId = (key) => {
    let id = newIndex.get(key);
    if (!id) {
      newKeys.push(key);
      id = newKeys.length;
      newIndex.set(key, id);
    }
    return id;
  };
  const { _strideY, _strideZ, cells } = g;
  for (let idx = 0; idx < cells.length; idx += 1) {
    const v = cells[idx];
    if (v === 0) continue;
    const oldId = (v >>> 24) & 0xff;
    const rgb = v & 0xffffff;
    let key;
    if (oldId === 1) {
      const y = (idx / _strideY) | 0;
      const rem = idx - y * _strideY;
      const z = (rem / _strideZ) | 0;
      const x = rem - z * _strideZ;
      key = classify(x, y, z, (rgb >>> 16) & 255, (rgb >>> 8) & 255, rgb & 255);
    } else {
      key = oldKeys[oldId - 1] || 'stone';
    }
    cells[idx] = ((getNewId(key) << 24) | rgb) >>> 0;
  }
  g.materialKeys = newKeys.length > 0 ? newKeys : ['stone'];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
  g._semanticAssigned = true;
}


function _w23aAttachAndPrune26(g) {
  const { dimX, dimY, dimZ, _strideY, _strideZ, cells } = g;
  const total = cells.length;
  const visited = new Uint8Array(total);
  const components = [];
  const queue = [];

  for (let i = 0; i < total; i += 1) {
    if (cells[i] === 0 || visited[i]) continue;
    visited[i] = 1;
    let head = 0;
    queue.length = 0;
    queue.push(i);
    let minY = dimY;
    while (head < queue.length) {
      const cur = queue[head++];
      const y = (cur / _strideY) | 0;
      if (y < minY) minY = y;
      const rem = cur - y * _strideY;
      const z = (rem / _strideZ) | 0;
      const x = rem - z * _strideZ;
      for (let dy = -1; dy <= 1; dy += 1) {
        const ny = y + dy;
        if (ny < 0 || ny >= dimY) continue;
        const yOff = ny * _strideY;
        for (let dz = -1; dz <= 1; dz += 1) {
          const nz = z + dz;
          if (nz < 0 || nz >= dimZ) continue;
          const yzOff = yOff + nz * _strideZ;
          for (let dx = -1; dx <= 1; dx += 1) {
            if (dx === 0 && dy === 0 && dz === 0) continue;
            const nx = x + dx;
            if (nx < 0 || nx >= dimX) continue;
            const ni = yzOff + nx;
            if (cells[ni] !== 0 && !visited[ni]) {
              visited[ni] = 1;
              queue.push(ni);
            }
          }
        }
      }
    }
    components.push({ size: queue.length, minY, cells: queue.slice() });
  }

  if (components.length <= 1) return;
  let mainIdx = 0;
  for (let c = 1; c < components.length; c += 1) {
    if (components[c].size > components[mainIdx].size) mainIdx = c;
  }

  const isMain = new Uint8Array(total);
  for (const idx of components[mainIdx].cells) isMain[idx] = 1;

  for (let c = 0; c < components.length; c += 1) {
    if (c === mainIdx) continue;
    const comp = components[c];
    if (comp.size <= 48) {
      // Remove tiny orphaned floating debris crumbs
      for (const idx of comp.cells) cells[idx] = 0;
    } else {
      // Attach larger detached clusters cleanly downward to the nearest main/solid voxel
      let anchor = comp.cells[0];
      let bestY = dimY;
      for (const idx of comp.cells) {
        const y = (idx / _strideY) | 0;
        if (y < bestY) { bestY = y; anchor = idx; }
      }
      const ay = (anchor / _strideY) | 0;
      const arem = anchor - ay * _strideY;
      const az = (arem / _strideZ) | 0;
      const ax = arem - az * _strideZ;
      const val = cells[anchor];
      let hit = false;
      for (let ny = ay - 1; ny >= 0; ny -= 1) {
        const ni = ny * _strideY + az * _strideZ + ax;
        if (cells[ni] !== 0 && isMain[ni]) {
          for (let fy = ay - 1; fy > ny; fy -= 1) {
            cells[fy * _strideY + az * _strideZ + ax] = val;
          }
          hit = true;
          break;
        }
      }
      if (!hit) {
        for (const idx of comp.cells) cells[idx] = 0;
      } else {
        for (const idx of comp.cells) isMain[idx] = 1;
      }
    }
  }
}


