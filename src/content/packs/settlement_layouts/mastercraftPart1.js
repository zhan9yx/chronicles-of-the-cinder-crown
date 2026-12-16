/**
 * @file src/content/packs/settlement_layouts/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 02 (Carbon-04) -- Full-Pack 20/20 Mastercraft Sculptures for
 * `pack_c1_settlement_layouts_landmarks`:
 *   - 5 Settlement Hub & Strategic Civic Landmarks (`complex`, 0.0625m)
 *   - 6 Traffic, Maritime & Fortification Infrastructure Landmarks (`building`, 0.0625m)
 *   - 9 Canonical Polity Heraldic Relic Pedestals (`prop`, 0.0075m)
 *
 * Strict hygiene:
 * - Zero middle-dot characters, zero emoji, zero smooth Three.js primitives, zero top-level Three allocations
 * - Pure VoxelV3SurfaceCraft kernel imports via 3-level relative path
 */

import * as THREE from 'three';
import { assembleMonument } from '../../../core/asset_runtime/MonumentalModularAssembler.js';
import {
  drape,
  finish,
  grid,
  lathe,
  lockRoof,
  paint,
  relief,
  strand,
  upgrade,
  windowBay,
} from '../../../core/VoxelV3SurfaceCraft.js';
import * as la11DeepwaterTimberJetty from './la11_deepwater_timber_jetty.js';
import * as la11OctagonalCoastalLighthouse from './la11_octagonal_coastal_lighthouse.js';
import * as la12RoadsideWayfarerPavilion from './la12_roadside_wayfarer_pavilion.js';
import * as la12SteppedPlazaFountainObelisk from './la12_stepped_plaza_fountain_obelisk.js';
import * as la12ThreeArchStoneBridge from './la12_three_arch_stone_bridge.js';
import * as la12TwinTowerBarbicanGatehouse from './la12_twin_tower_barbican_gatehouse.js';

const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_lamp';
const MAT_WATER = 'water_glaze';

const bluestone = paint('ashlar', 0x66717d);
const darkGranite = paint('ashlar', 0x464e58);
const blackBasalt = paint('ashlar', 0x353b44);
const paleAshlar = paint('ashlar', 0xc6bdb0);
const whiteAlabaster = paint('ashlar', 0xe2ded4);
const coralLimestone = paint('ashlar', 0xdcd5c5);
const warmSandstone = paint('ashlar', 0xc9a87b);
const redBrick = paint('ashlar', 0x964b37);
const mossyStone = paint('ashlar', 0x576b5a);
const limePlaster = paint('plaster', 0xe3d8c2);
const ochrePlaster = paint('plaster', 0xd5b689);

const darkOak = paint('timber', 0x4b301f);
const shipTeak = paint('timber', 0x6b472d);
const camphorWood = paint('timber', 0x825331);
const pinePlank = paint('timber', 0xb37e4c);
const birchWood = paint('timber', 0xcfb896);
const cutEndgrain = paint('endgrain', 0xc9965c);
const goldenThatch = paint('thatch', 0xcca149);
const bambooReed = paint('thatch', 0x7d8a56);

const slateTile = paint('tile', 0x455362);
const royalBlueTile = paint('tile', 0x324d6e);
const copperTile = paint('tile', 0x327364);
const emeraldTile = paint('tile', 0x386b54);
const terracottaTile = paint('tile', 0xa85639);

const wroughtIron = paint('metal', 0x353a45);
const brightSteel = paint('metal', 0x8e9aa8);
const giltBronze = paint('metal', 0xdca33c);
const royalGold = paint('metal', 0xebb646);
const burnishedCopper = paint('metal', 0xb86b3d);
const agedVerdigris = paint('metal', 0x467f70);

const royalBlueSilk = paint('silk', 0x2f4f78);
const crimsonSilk = paint('silk', 0x9e2f2c);
const saffronSilk = paint('silk', 0xd38e34);
const creamParchment = paint('silk', 0xe8ddc6);
const emeraldSilk = paint('silk', 0x2f6b53);
const indigoSilk = paint('silk', 0x363e69);

const springWater = paint('glaze', 0x35ab9f);
const deepSeaWater = paint('glaze', 0x235f68);
const jadeElixir = paint('glaze', 0x4fd19c);

const deepFoliage = paint('scale', 0x356134);
const midFoliage = paint('scale', 0x4f8444);
const brightMoss = paint('scale', 0x6fa34f);

function cobblePaver(stoneA, stoneB, mortar, cellX = 8, cellZ = 6) {
  return (x, y, z) => {
    const row = Math.floor(z / cellZ);
    const shift = (row & 1) * Math.floor(cellX / 2);
    const lx = ((x + shift) % cellX + cellX) % cellX;
    const lz = ((z % cellZ) + cellZ) % cellZ;
    if (lx === 0 || lz === 0) return mortar(x, y, z);
    const checker = (Math.floor((x + shift) / cellX) + row) & 1;
    return checker === 0 ? stoneA(x, y, z) : stoneB(x, y, z);
  };
}

const townCobble = cobblePaver(bluestone, paleAshlar, darkGranite, 9, 7);
const royalMarblePaver = cobblePaver(whiteAlabaster, warmSandstone, bluestone, 10, 8);
const fortressGranitePaver = cobblePaver(darkGranite, bluestone, blackBasalt, 9, 7);
const pastoralCobble = cobblePaver(warmSandstone, mossyStone, darkGranite, 8, 6);

function buildPavedPlinth(g, x0, z0, x1, z1, deckY = 5, paver = townCobble) {
  g.box(x0, 0, z0, x1, 2, z1, paver);
  g.box(x0 + 2, 3, z0 + 2, x1 - 2, deckY, z1 - 2, bluestone);
  g.box(x0 + 6, deckY, z0 + 6, x1 - 6, deckY, z1 - 6, paver);

  for (const z of [z0 + 4, z1 - 4]) {
    g.box(x0 + 5, deckY - 1, z, x1 - 5, deckY - 1, z + 1, deepSeaWater, MAT_WATER);
    g.clearBox(x0 + 5, deckY, z, x1 - 5, deckY, z + 1);
    for (let x = x0 + 16; x <= x1 - 22; x += 26) {
      g.box(x, deckY, z, x + 5, deckY, z + 1, wroughtIron, MAT_METAL);
    }
  }
  for (const cx of [x0 + 2, x1 - 4]) {
    for (const cz of [z0 + 2, z1 - 4]) {
      g.box(cx, 3, cz, cx + 2, deckY + 4, cz + 2, paleAshlar);
      g.box(cx, deckY + 5, cz, cx + 2, deckY + 5, cz + 2, giltBronze, MAT_METAL);
    }
  }
  const mx = Math.floor((x0 + x1) / 2);
  g.box(mx - 14, 3, z1 - 1, mx + 14, 3, z1, paleAshlar);
  g.box(mx - 14, 3, z0, mx + 14, 3, z0 + 1, paleAshlar);
  g.box(mx - 12, deckY, z1 - 5, mx + 12, deckY, z1 - 2, paleAshlar);
  g.box(mx - 12, deckY, z0 + 2, mx + 12, deckY, z0 + 5, paleAshlar);
}

function stampTimberColumn(g, cx, cz, yBase, yPlate, wood = darkOak, braceSpan = 8) {
  lathe(g, cx, cz, [[yBase, 4], [yBase + 2, 4], [yBase + 4, 3], [yBase + 6, 2.5]], paleAshlar);
  g.box(cx - 2, yBase + 6, cz - 2, cx + 2, yPlate, cz + 2, wood);
  g.box(cx - 3, yPlate - 3, cz - 3, cx + 3, yPlate, cz + 3, camphorWood);
  if (braceSpan > 0) {
    for (const s of [-1, 1]) {
      strand(g, [[cx + s * 2, yPlate - braceSpan - 2, cz], [cx + s * (braceSpan + 1), yPlate - 2, cz]], camphorWood, 1);
      strand(g, [[cx, yPlate - braceSpan - 2, cz + s * 2], [cx, yPlate - 2, cz + s * (braceSpan + 1)]], camphorWood, 1);
    }
  }
}

function stampPavilionRoof(g, { x0, x1, z0, z1, plate, rise, hip = true, kick = 3, sag = 0, cover = slateTile, over = 6 }) {
  for (const z of [z0, z1 - 3]) {
    g.box(x0, plate - 5, z, x1, plate, z + 3, darkOak);
  }
  for (const x of [x0, x1 - 3]) {
    g.box(x, plate - 5, z0, x + 3, plate, z1, darkOak);
  }
  for (let x = x0 + 4; x <= x1 - 5; x += 12) {
    g.box(x, plate - 3, z0 - over + 2, x + 2, plate - 1, z1 + over - 2, camphorWood);
  }
  for (let z = z0 + 4; z <= z1 - 5; z += 12) {
    g.box(x0 - over + 2, plate - 3, z, x1 + over - 2, plate - 1, z + 2, camphorWood);
  }
  lockRoof(g, { x0, x1, z0, z1, plate, rise, hip, kick, sag, cover, wall: ochrePlaster, over });
  const cz = Math.round((z0 + z1) / 2);
  const ridgeY = plate + 2 + rise;
  if (!hip) {
    g.box(x0 - over, ridgeY, cz - 1, x1 + over, ridgeY + 2, cz + 1, darkGranite);
    for (const rx of [x0 - over + 1, x1 + over - 1]) {
      lathe(g, rx, cz, [[ridgeY + 2, 2], [ridgeY + 5, 1]], giltBronze, MAT_METAL);
    }
  } else if (x1 - x0 >= z1 - z0) {
    const half = Math.max(4, Math.round(((x1 - x0) - (z1 - z0)) * 0.42));
    const cx = Math.round((x0 + x1) / 2);
    g.box(cx - half, ridgeY - 1, cz - 1, cx + half, ridgeY + 2, cz + 1, darkGranite);
    for (const rx of [cx - half, cx + half]) {
      lathe(g, rx, cz, [[ridgeY + 2, 2.5], [ridgeY + 6, 1]], giltBronze, MAT_METAL);
    }
  }
}

function stampStreetLamp(g, x, yBase, z, dirX = 0, dirZ = 1, height = 50) {
  lathe(g, x, z, [[yBase, 3.5], [yBase + 4, 3], [yBase + 8, 2]], darkGranite);
  g.box(x - 1, yBase + 8, z - 1, x + 1, yBase + height - 6, z + 1, wroughtIron, MAT_METAL);
  const tipX = x + dirX * 7;
  const tipZ = z + dirZ * 7;
  strand(
    g,
    [
      [x, yBase + height - 10, z],
      [x + dirX * 4, yBase + height, z + dirZ * 4],
      [tipX, yBase + height - 2, tipZ],
      [tipX, yBase + height - 6, tipZ],
    ],
    wroughtIron,
    1,
    MAT_METAL
  );
  g.box(tipX - 2, yBase + height - 7, tipZ - 2, tipX + 2, yBase + height - 5, tipZ + 2, agedVerdigris, MAT_METAL);
  g.box(tipX - 2, yBase + height - 12, tipZ - 2, tipX + 2, yBase + height - 8, tipZ + 2, 0xffcb68, MAT_GLOW);
  g.box(tipX - 2, yBase + height - 13, tipZ - 2, tipX + 2, yBase + height - 13, tipZ + 2, wroughtIron, MAT_METAL);
}

function fillOctagonLayer(g, cx, cz, y0, y1, rOuter, rInner, matFn, matKey = 1) {
  for (let i = -rOuter - 1; i <= rOuter + 1; i += 1) {
    for (let j = -rOuter - 1; j <= rOuter + 1; j += 1) {
      const oct = Math.max(Math.abs(i), Math.abs(j), Math.round((Math.abs(i) + Math.abs(j)) * 0.71));
      if (oct <= rOuter && oct >= rInner) {
        g.box(cx + i, y0, cz + j, cx + i, y1, cz + j, matFn, matKey);
      }
    }
  }
}

/* ============================================================================
 * A1. c1_settle_planner_pastoral_hamlet (156x112x140 @ 0.0625m)
 * ========================================================================== */
function buildPlannerPastoralHamlet(id, ctx) {
  const g = grid(160, 116, 144, 1 / 16);
  const deckY = 5;
  buildPavedPlinth(g, 4, 4, 155, 139, deckY, pastoralCobble);

  // Low dry-stone & timber pastoral perimeter fence along North/East/West corners
  g.box(12, deckY + 1, 12, 147, deckY + 12, 16, mossyStone);
  for (const fx of [12, 144]) {
    g.box(fx, deckY + 1, 16, fx + 3, deckY + 11, 52, mossyStone);
  }

  // Open-Fronted Half-Timbered Village Elder Assembly Barn & Granary Loft (x = 18..141, z = 20..82)
  g.box(20, deckY + 1, 20, 139, 58, 24, warmSandstone);
  g.box(20, 22, 20, 139, 58, 24, limePlaster);
  windowBay(g, 52, 28, 20, darkOak, 0x4c6e46, -1);
  windowBay(g, 108, 28, 20, darkOak, 0x4c6e46, -1);

  for (const cx of [22, 60, 99, 137]) {
    stampTimberColumn(g, cx, 78, deckY + 1, 58, darkOak, 8);
    stampTimberColumn(g, cx, 22, deckY + 1, 58, darkOak, 6);
  }
  // Steep golden-thatch overhanging barn roof with timber ridge cross-pins
  stampPavilionRoof(g, {
    x0: 20,
    x1: 139,
    z0: 20,
    z1: 80,
    plate: 58,
    rise: 44,
    hip: false,
    kick: 2,
    sag: 4,
    cover: goldenThatch,
    over: 7,
  });
  for (let rx = 24; rx <= 136; rx += 18) {
    strand(g, [[rx, 103, 48], [rx, 109, 50], [rx, 103, 52]], darkOak, 1);
  }

  // Central carved oak Hamlet Topographic Sand-Table inside assembly barn (x = 64..95, z = 40..62)
  g.box(64, deckY + 1, 40, 95, deckY + 14, 62, camphorWood);
  g.box(62, deckY + 14, 38, 97, deckY + 16, 64, pinePlank);
  g.box(65, deckY + 17, 41, 94, deckY + 18, 61, brightMoss);
  g.box(77, deckY + 18, 41, 82, deckY + 18, 61, springWater, MAT_WATER);
  for (const [mx, mz, col] of [[70, 46, goldenThatch], [88, 47, terracottaTile], [71, 55, slateTile], [87, 56, goldenThatch]]) {
    g.box(mx, deckY + 19, mz, mx + 4, deckY + 23, mz + 4, col);
  }

  // Stacked grain sacks & hanging harvest corn garlands in West/East barn wings
  g.box(28, deckY + 1, 30, 46, deckY + 14, 46, goldenThatch);
  g.box(114, deckY + 1, 30, 132, deckY + 16, 46, camphorWood);
  lathe(g, 122, 54, [[deckY + 1, 5], [deckY + 12, 6], [deckY + 14, 5]], pinePlank);

  // Forecourt West: Carved stone village well with iron pulley arch (x = 22..46, z = 98..122)
  fillOctagonLayer(g, 34, 110, deckY + 1, deckY + 13, 10, 7, paleAshlar);
  fillOctagonLayer(g, 34, 110, deckY + 1, deckY + 9, 6, 0, springWater, MAT_WATER);
  g.box(25, deckY + 14, 109, 27, deckY + 32, 111, wroughtIron, MAT_METAL);
  g.box(41, deckY + 14, 109, 43, deckY + 32, 111, wroughtIron, MAT_METAL);
  g.box(25, deckY + 31, 109, 43, deckY + 33, 111, wroughtIron, MAT_METAL);
  lathe(g, 34, 110, [[deckY + 18, 3], [deckY + 23, 3.5]], pinePlank);
  strand(g, [[34, deckY + 24, 110], [34, deckY + 31, 110]], goldenThatch, 0);

  // Forecourt East: Rustic harvest timber hay-cart & village entrance archway post (keeping central clearPassage [58..98, 90..130] open!)
  g.box(112, deckY + 6, 100, 138, deckY + 16, 120, pinePlank);
  g.box(115, deckY + 16, 102, 135, deckY + 23, 118, goldenThatch);
  for (const wz of [99, 121]) {
    g.ellipsoid(125, deckY + 7, wz, 6, 6, 1, darkOak);
    g.box(124, deckY + 1, wz, 126, deckY + 7, wz, darkOak);
  }
  stampStreetLamp(g, 106, deckY + 1, 96, -1, 0, 46);

  return finish(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Pastoral hamlet thatched assembly barn with village topographic sand-table, grain sacks, stone pulley well, and harvest forecourt',
      deck: { x0: 14, x1: 145, z0: 14, z1: 129, y: deckY },
      clearPassage: { x0: 56, x1: 92, y0: deckY + 1, y1: deckY + 42, z0: 92, z1: 128 },
      canopyY: 56,
      focalBox: { x0: 20, x1: 139, y0: deckY + 1, y1: 104, z0: 20, z1: 80 },
    },
  });
}

/* ============================================================================
 * A2. c1_settle_planner_crossroad_market_town (172x132x172 @ 0.0625m)
 * ========================================================================== */
function buildPlannerCrossroadMarketTown(id, ctx) {
  const g = grid(176, 136, 176, 1 / 16);
  const deckY = 6;
  buildPavedPlinth(g, 4, 4, 171, 171, deckY, royalMarblePaver);

  // Orthogonal crossroad stone avenues across the square
  g.box(74, deckY, 10, 101, deckY, 165, townCobble);
  g.box(10, deckY, 74, 165, deckY, 101, townCobble);

  // 4-Way Arched Crossroad Market Guild Rotunda (x = 30..145, z = 30..145)
  g.box(30, deckY + 1, 30, 145, 62, 145, coralLimestone);
  g.clearBox(36, deckY + 1, 36, 139, 60, 139);

  // Corner rusticated octagonal piers
  for (const px of [30, 139]) {
    for (const pz of [30, 139]) {
      g.box(px - 2, deckY + 1, pz - 2, px + 8, 64, pz + 8, bluestone);
    }
  }

  // Carve 4 grand semicircular cardinal market archways (+Z, -Z, +X, -X, width = 34 cells = 2.125m, crown y = 50)
  for (let u = 71; u <= 104; u += 1) {
    const du = Math.abs(u - 87.5);
    const archY = 38 + Math.round(Math.sqrt(Math.max(0, 289 - du * du)) * 0.72);
    g.clearBox(u, deckY + 1, 28, u, archY, 38);
    g.clearBox(u, deckY + 1, 137, u, archY, 147);
    g.clearBox(28, deckY + 1, u, 38, archY, u);
    g.clearBox(137, deckY + 1, u, 147, archY, u);
    g.box(u, archY + 1, 29, u, archY + 3, 36, paleAshlar);
    g.box(u, archY + 1, 139, u, archY + 3, 146, paleAshlar);
    g.box(29, archY + 1, u, 36, archY + 3, u, paleAshlar);
    g.box(139, archY + 1, u, 146, archY + 3, u, paleAshlar);
  }
  // Flanking merchant arcade windows on all 4 facades
  for (const wx of [52, 123]) {
    windowBay(g, wx, 26, 145, darkOak, 0x8f342d, 1);
    windowBay(g, wx, 26, 30, darkOak, 0x8f342d, -1);
  }

  // Central Market Town Sand-Table Map & Corner Guild Stalls inside the rotunda (leaving South archway clearPassage [73..102, 104..148] open!)
  g.box(74, deckY + 1, 68, 101, deckY + 15, 95, darkOak);
  g.box(72, deckY + 15, 66, 103, deckY + 17, 97, warmSandstone);
  g.box(85, deckY + 18, 68, 90, deckY + 18, 95, paleAshlar);
  g.box(74, deckY + 18, 79, 101, deckY + 18, 84, paleAshlar);
  lathe(g, 87, 81, [[deckY + 18, 4], [deckY + 24, 2], [deckY + 27, 1]], giltBronze, MAT_METAL);

  for (const [sx, sz, cloth] of [[42, 42, crimsonSilk], [116, 42, saffronSilk], [42, 114, emeraldSilk], [116, 114, royalBlueSilk]]) {
    g.box(sx, deckY + 1, sz, sx + 16, deckY + 13, sz + 14, camphorWood);
    g.box(sx + 2, deckY + 13, sz + 2, sx + 14, deckY + 16, sz + 12, cloth);
  }

  // Hipped slate market hall roof + octagonal copper clock-and-bell cupola spire (y = 64..133)
  stampPavilionRoof(g, {
    x0: 30,
    x1: 145,
    z0: 30,
    z1: 145,
    plate: 62,
    rise: 38,
    hip: true,
    kick: 3,
    cover: slateTile,
    over: 7,
  });
  fillOctagonLayer(g, 88, 88, 92, 114, 16, 0, ochrePlaster);
  for (const [dx, dz] of [[0, 16], [0, -16], [16, 0], [-16, 0]]) {
    g.box(88 + dx - 3, 100, 88 + dz - 1, 88 + dx + 3, 108, 88 + dz + 1, 0xffcf70, MAT_GLOW);
  }
  for (let s = 0; s < 12; s += 1) {
    fillOctagonLayer(g, 88, 88, 115 + s, 115 + s, Math.max(2, 18 - Math.floor(s * 1.4)), 0, copperTile);
  }
  lathe(g, 88, 88, [[127, 3], [131, 1.5], [133, 0.8]], giltBronze, MAT_METAL);

  // 4 corner plaza streetlamps
  for (const [lx, lz] of [[18, 18], [157, 18], [18, 157], [157, 157]]) {
    stampStreetLamp(g, lx, deckY + 1, lz, lx < 88 ? 1 : -1, 0, 50);
  }

  return finish(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Four-way arched crossroad market guild rotunda with cardinal carriage portals, town sand-table, corner stalls, and clock cupola',
      deck: { x0: 14, x1: 161, z0: 14, z1: 161, y: deckY },
      clearPassage: { x0: 73, x1: 102, y0: deckY + 1, y1: 44, z0: 104, z1: 152 },
      canopyY: 60,
      focalBox: { x0: 70, x1: 106, y0: deckY + 1, y1: 132, z0: 66, z1: 104 },
    },
  });
}

/* ============================================================================
 * A3. c1_settle_planner_concentric_royal_capital (196x156x164 @ 0.0625m)
 * ========================================================================== */
function buildPlannerConcentricRoyalCapital(id, ctx) {
  const g = grid(200, 160, 168, 1 / 16);
  const deckY = 7;
  buildPavedPlinth(g, 4, 4, 195, 163, deckY, royalMarblePaver);

  // 4 Corner Concentric Octagonal Bastion Turrets with royal blue-and-gold banners
  for (const [tx, tz] of [[20, 20], [179, 20], [20, 147], [179, 147]]) {
    fillOctagonLayer(g, tx, tz, deckY + 1, 52, 11, 0, whiteAlabaster);
    fillOctagonLayer(g, tx, tz, 53, 56, 12, 9, paleAshlar);
    for (let s = 0; s < 10; s += 1) {
      fillOctagonLayer(g, tx, tz, 57 + s, 57 + s, Math.max(2, 11 - s), 0, royalBlueTile);
    }
    lathe(g, tx, tz, [[67, 2], [72, 1]], royalGold, MAT_METAL);
  }

  // Grand Royal Chancery Colonnade Hall (x = 34..165, z = 20..114)
  g.box(36, deckY + 1, 20, 163, 66, 25, whiteAlabaster);
  for (const wx of [62, 100, 138]) {
    windowBay(g, wx, 28, 20, darkOak, 0x2f4f78, -1);
  }
  for (const cx of [38, 70, 130, 162]) {
    lathe(g, cx, 110, [[deckY + 1, 5], [deckY + 6, 3.5], [60, 3.2], [65, 5]], whiteAlabaster);
    lathe(g, cx, 66, [[deckY + 1, 4.5], [deckY + 5, 3.2], [60, 3], [65, 4.5]], whiteAlabaster);
  }
  // Royal blue silk ceremonial drapes on outer front pillars
  for (const bx of [44, 156]) {
    drape(g, 8, 26, (u, v) => [bx - 4 + u, 56 - v, 113 + (v % 4 === 0 ? 1 : 0)], royalBlueSilk);
  }

  // Concentric Royal Capital Relief Sand-Table on central marble dais (x = 76..123, z = 44..82)
  g.box(74, deckY + 1, 42, 125, deckY + 15, 84, whiteAlabaster);
  g.box(72, deckY + 15, 40, 127, deckY + 17, 86, royalGold, MAT_METAL);
  fillOctagonLayer(g, 100, 63, deckY + 18, deckY + 20, 20, 17, paleAshlar);
  fillOctagonLayer(g, 100, 63, deckY + 18, deckY + 23, 13, 10, warmSandstone);
  lathe(g, 100, 63, [[deckY + 18, 6], [deckY + 27, 4], [deckY + 33, 1.5]], royalGold, MAT_METAL);

  // Colonnade hip roof + Tall Clerestory Drum & Ribbed Gilded Sunburst Crown Dome (y = 66..157)
  stampPavilionRoof(g, {
    x0: 36,
    x1: 163,
    z0: 20,
    z1: 112,
    plate: 66,
    rise: 32,
    hip: true,
    kick: 4,
    cover: royalBlueTile,
    over: 7,
  });
  fillOctagonLayer(g, 100, 66, 86, 112, 26, 0, whiteAlabaster);
  for (let a = 0; a < 8; a += 1) {
    const ang = (a / 8) * Math.PI * 2;
    const wx = Math.round(100 + Math.cos(ang) * 25);
    const wz = Math.round(66 + Math.sin(ang) * 25);
    g.box(wx - 2, 94, wz - 2, wx + 2, 106, wz + 2, 0xffe082, MAT_GLOW);
  }
  // Hemispherical copper & gold-ribbed dome + radiant Morningstar crown finial
  for (let dy = 0; dy <= 28; dy += 1) {
    const t = dy / 28;
    const rad = Math.max(2, Math.round(Math.sqrt(Math.max(0, 1 - t * t)) * 27));
    lathe(g, 100, 66, [[113 + dy, rad], [113 + dy, rad]], dy % 6 === 0 ? royalGold : royalBlueTile);
  }
  for (let r = 0; r < 8; r += 1) {
    const ang = (r / 8) * Math.PI * 2;
    const pts = [];
    for (let s = 0; s <= 7; s += 1) {
      const t = s / 7;
      const rad = Math.sqrt(Math.max(0, 1 - t * t)) * 27.5;
      pts.push([100 + Math.cos(ang) * rad, 113 + t * 28, 66 + Math.sin(ang) * rad]);
    }
    strand(g, pts, royalGold, 1, MAT_METAL);
  }
  lathe(g, 100, 66, [[141, 5], [147, 3], [153, 4], [157, 1]], royalGold, MAT_METAL);

  return finish(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Concentric royal capital chancery sun-dome pavilion with marble colonnade, corner bastion turrets, and three-ring relief sand-table',
      deck: { x0: 16, x1: 183, z0: 16, z1: 151, y: deckY },
      clearPassage: { x0: 76, x1: 123, y0: deckY + 1, y1: 54, z0: 96, z1: 148 },
      canopyY: 64,
      focalBox: { x0: 72, x1: 128, y0: deckY + 1, y1: 156, z0: 40, z1: 92 },
    },
  });
}

/* ============================================================================
 * A4. c1_settle_planner_coastal_harbor_port (182x146x134 @ 0.0625m)
 * ========================================================================== */
function buildPlannerCoastalHarborPort(id, ctx) {
  const g = grid(186, 148, 138, 1 / 16);
  const deckY = 6;

  // Seaward water apron on South edge (z = 114..133, y = 0..5) + coral-limestone Harbor Quay Esplanade (z = 6..113, y = 0..6)
  g.box(4, 0, 4, 181, 2, 133, townCobble);
  g.box(6, 3, 114, 179, 5, 131, deepSeaWater, MAT_WATER);
  g.box(6, 3, 6, 179, deckY, 113, coralLimestone);
  g.box(10, deckY, 10, 175, deckY, 110, townCobble);

  // Quay seawall bollards, harbor chain capstan & moored cargo crates on South esplanade flanks (keeping p0 [40..145, 82..112] clear!)
  for (let bx = 18; bx <= 168; bx += 30) {
    g.box(bx, deckY + 1, 111, bx + 3, deckY + 8, 113, wroughtIron, MAT_METAL);
  }
  lathe(g, 24, 98, [[deckY + 1, 5], [deckY + 8, 3.5], [deckY + 12, 6]], shipTeak);
  g.box(154, deckY + 1, 92, 170, deckY + 12, 106, pinePlank);

  // Ground-floor Admiralty Customs Arcaded Building (x = 34..166, z = 14..78, y = 7..56)
  g.box(34, deckY + 1, 14, 166, 56, 78, coralLimestone);
  // Central vaulted customs port passage (clearPassage [82..114, 7..46, 12..80])
  for (let x = 82; x <= 114; x += 1) {
    const dx = Math.abs(x - 98);
    const archY = 38 + Math.round(Math.sqrt(Math.max(0, 289 - dx * dx)) * 0.65);
    g.clearBox(x, deckY + 1, 12, x, archY, 80);
  }
  for (const wx of [54, 142]) {
    windowBay(g, wx, 24, 78, shipTeak, 0x325b69, 1);
    windowBay(g, wx, 24, 14, shipTeak, 0x325b69, -1);
  }

  // Exterior West stone quay stair climbing from z = 90 (y = 7) up to upper Admiralty Chart Terrace (y = 56, z = 26)
  for (let step = 0; step < 17; step += 1) {
    const sy = 7 + step * 3;
    const sz1 = 88 - step * 4;
    const sz0 = Math.max(16, sz1 - 5);
    g.box(16, 7, sz0, 33, sy, sz1, paleAshlar);
    g.box(15, sy + 1, sz0, 17, sy + 11, sz1, bluestone);
  }
  g.box(16, 7, 14, 33, 56, 28, coralLimestone);

  // Upper Admiralty Chart Deck (y = 56): South half z = 46..76 is open panoramic harbor terrace p1 [38..162, 46..77]!
  g.box(34, 56, 14, 166, 56, 78, royalMarblePaver);
  g.box(34, 65, 77, 166, 67, 78, shipTeak);
  for (let x = 36; x <= 164; x += 8) g.box(x, 57, 77, x + 2, 65, 78, paleAshlar);

  // North Upper Harbor-Master Navigation Cabin (x = 40..142, z = 16..44, y = 57..100) + Teak Semaphore Signal Mast (x = 152, z = 28, y = 57..145)
  g.box(40, 57, 16, 142, 98, 44, limePlaster);
  g.clearBox(46, 57, 22, 136, 94, 38);
  g.clearBox(82, 57, 38, 100, 86, 46);
  windowBay(g, 60, 68, 44, shipTeak, 0x325b69, 1);
  windowBay(g, 122, 68, 44, shipTeak, 0x325b69, 1);
  stampPavilionRoof(g, {
    x0: 40,
    x1: 142,
    z0: 16,
    z1: 44,
    plate: 98,
    rise: 28,
    hip: true,
    kick: 3,
    cover: copperTile,
    over: 5,
  });

  // Soaring Teak Semaphore Signal Mast, Yardarms, Naval Signal Flags & Harbor Beacon Lantern (y = 57..145)
  g.box(150, 57, 26, 156, 70, 32, bluestone);
  lathe(g, 153, 29, [[70, 3.5], [110, 2.5], [142, 1.5]], shipTeak);
  g.box(136, 118, 28, 170, 120, 30, shipTeak);
  g.box(142, 132, 28, 164, 134, 30, shipTeak);
  drape(g, 10, 12, (u, v) => [138 + u, 117 - v, 29 + (u % 3 === 0 ? 1 : 0)], emeraldSilk);
  drape(g, 8, 10, (u, v) => [160 + u, 117 - v, 29 + (v % 3 === 0 ? 1 : 0)], saffronSilk);
  g.box(150, 142, 26, 156, 146, 32, 0x7ef9ff, MAT_GLOW);

  return finish(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'tower_belfry_scaffold',
      purpose: 'Two-level crescent harbor admiralty customhouse with stone quay esplanade, vaulted port arch, upper chart terrace, and semaphore signal mast',
      platforms: [
        { x0: 40, x1: 145, z0: 80, z1: 111, y: deckY },
        { x0: 38, x1: 160, z0: 45, z1: 76, y: 56 },
      ],
      clearPassage: { x0: 84, x1: 112, y0: deckY + 1, y1: 44, z0: 16, z1: 76 },
    },
  });
}

/* ============================================================================
 * A5. c1_settle_planner_mountain_bastion_citadel (164x162x148 @ 0.0625m)
 * ========================================================================== */
function buildPlannerMountainBastionCitadel(id, ctx) {
  const g = grid(168, 166, 152, 1 / 16);
  const deckY = 6;
  buildPavedPlinth(g, 4, 4, 163, 147, deckY, fortressGranitePaver);

  // Battered Dark-Granite Star-Bastion Lower Fortress Redoubt (x = 22..145, z = 16..96, y = 7..60)
  for (let y = 7; y <= 60; y += 1) {
    const b = Math.floor((y - 7) / 14);
    g.box(24 + b, y, 16 + b, 143 - b, y, 96 - b, y % 12 === 0 ? paleAshlar : darkGranite);
  }
  // Angled Star-Bastion V-Prows projecting East & West
  for (let s = 0; s < 16; s += 1) {
    g.box(10 + s, 7, 40 + s, 26, 60, 72 - s, blackBasalt);
    g.box(141, 7, 40 + s, 157 - s, 60, 72 - s, blackBasalt);
  }

  // Vaulted Central Sally-Port Tunnel (clearPassage [70..97, 7..46, 18..94]) with raised iron portcullis teeth
  for (let x = 70; x <= 97; x += 1) {
    const dx = Math.abs(x - 83.5);
    const archY = 40 + Math.round(Math.sqrt(Math.max(0, 196 - dx * dx)) * 0.65);
    g.clearBox(x, 7, 14, x, archY, 98);
    if (x % 5 === 0) g.box(x, 48, 92, x + 1, 56, 93, wroughtIron, MAT_METAL);
  }

  // Exterior East armored rampart staircase climbing from z = 100 (y = 7) to upper rampart y = 60
  for (let step = 0; step < 18; step += 1) {
    const sy = 7 + step * 3;
    const sz1 = 104 - step * 4;
    const sz0 = Math.max(24, sz1 - 5);
    g.box(142, 7, sz0, 156, sy, sz1, darkGranite);
  }

  // Upper Crenellated Command Rampart Deck (y = 60, South terrace p1 [30..136, 58..92] has 100% open headroom!)
  g.box(26, 60, 18, 141, 60, 94, fortressGranitePaver);
  for (let mx = 26; mx <= 136; mx += 10) {
    g.box(mx, 61, 93, mx + 6, 70, 95, blackBasalt);
    g.box(mx + 2, 70, 93, mx + 4, 73, 95, wroughtIron, MAT_METAL);
  }

  // Towering Northern Ironthorn Watch-Keep & Steep Slate Bastion Spire (x = 44..123, z = 18..54, y = 61..163)
  g.box(44, 61, 18, 123, 118, 54, darkGranite);
  for (const qx of [44, 118]) {
    for (let y = 61; y <= 116; y += 8) g.box(qx - 1, y, 17, qx + 5, y + 4, 55, paleAshlar);
  }
  windowBay(g, 66, 82, 54, darkOak, 0x3b444f, 1);
  windowBay(g, 102, 82, 54, darkOak, 0x3b444f, 1);
  stampPavilionRoof(g, {
    x0: 44,
    x1: 123,
    z0: 18,
    z1: 54,
    plate: 118,
    rise: 38,
    hip: true,
    kick: 2,
    cover: slateTile,
    over: 5,
  });
  lathe(g, 84, 36, [[156, 3], [160, 1.5], [163, 0.8]], wroughtIron, MAT_METAL);

  // Twin forged-iron war braziers on South parade forecourt flanks (keeping p0 [32..134, 102..138] clear!)
  for (const bx of [20, 146]) {
    lathe(g, bx, 120, [[deckY + 1, 5], [deckY + 12, 3.5], [deckY + 17, 7]], wroughtIron, MAT_METAL);
    g.ellipsoid(bx, deckY + 19, 120, 5, 3, 5, 0xff6b22, MAT_GLOW);
  }

  return finish(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'tower_belfry_scaffold',
      purpose: 'Star-bastion mountain citadel command keep with battered granite prows, vaulted sally-port, upper crenellated rampart, and watch-keep spire',
      platforms: [
        { x0: 32, x1: 134, z0: 102, z1: 138, y: deckY },
        { x0: 30, x1: 136, z0: 58, z1: 91, y: 60 },
      ],
      clearPassage: { x0: 74, x1: 93, y0: deckY + 1, y1: 43, z0: 20, z1: 92 },
    },
  });
}

/* ============================================================================
 * V3.2 W04 Carbon-06 Landmark Foundation, Octagon-Span & Monument Helpers
 * (Strictly scoped to the 6 infrastructure landmarks; 5 planners & 9 polities untouched)
 * ========================================================================== */

function fillOctagonSpan(g, cx, cz, y0, y1, rOuter, rInner, matFn, matKey = 1) {
  for (let j = -rOuter; j <= rOuter; j += 1) {
    let outLo = null;
    let outHi = null;
    let inLo = null;
    let inHi = null;
    for (let i = -rOuter; i <= rOuter; i += 1) {
      const oct = Math.max(Math.abs(i), Math.abs(j), Math.round((Math.abs(i) + Math.abs(j)) * 0.71));
      if (oct <= rOuter) {
        if (outLo === null) outLo = i;
        outHi = i;
        if (rInner > 0 && oct < rInner) {
          if (inLo === null) inLo = i;
          inHi = i;
        }
      }
    }
    if (outLo === null) continue;
    if (rInner <= 0 || inLo === null) {
      g.box(cx + outLo, y0, cz + j, cx + outHi, y1, cz + j, matFn, matKey);
    } else {
      if (outLo <= inLo - 1) {
        g.box(cx + outLo, y0, cz + j, cx + inLo - 1, y1, cz + j, matFn, matKey);
      }
      if (inHi + 1 <= outHi) {
        g.box(cx + inHi + 1, y0, cz + j, cx + outHi, y1, cz + j, matFn, matKey);
      }
    }
  }
}

function makeLandmarkMapper(g, vs, gradeCells) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    const baseY = y * g._strideY;
    for (let z = 0; z < g.dimZ; z += 1) {
      const base = baseY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[base + x] !== 0) {
          if (x < minVX) minVX = x;
          if (y < minVY) minVY = y;
          if (z < minVZ) minVZ = z;
          if (x > maxVX) maxVX = x;
          if (y > maxVY) maxVY = y;
          if (z > maxVZ) maxVZ = z;
        }
      }
    }
  }
  const offX = -((minVX + maxVX + 1) * 0.5) * vs;
  const offY = -(minVY * vs) - gradeCells * vs;
  const offZ = -((minVZ + maxVZ + 1) * 0.5) * vs;
  return {
    toX: (gx) => +(offX + gx * vs).toFixed(4),
    toY: (gy) => +(offY + gy * vs).toFixed(4),
    toZ: (gz) => +(offZ + gz * vs).toFixed(4),
  };
}

function finalizeLandmarkHandleV32(id, g, ctx, vs, gradeCells, extra = {}) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const yShift = -(gradeCells * vs);
  const h = finish(id, g, ctx, extra);
  const seen = new Set();
  for (const buf of h.object3D?.buffers || []) {
    const pos = buf?.positions;
    if (pos && !seen.has(pos)) {
      seen.add(pos);
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] = +(pos[i] + yShift).toFixed(5);
      }
    }
  }
  for (const child of h.object3D?.children || []) {
    const arr = child?.geometry?.attributes?.position?.array;
    if (arr && !seen.has(arr)) {
      seen.add(arr);
      for (let i = 1; i < arr.length; i += 3) {
        arr[i] = +(arr[i] + yShift).toFixed(5);
      }
    }
    if (child?.geometry?.attributes?.position) {
      child.geometry.attributes.position.needsUpdate = true;
      child.geometry.computeBoundingBox?.();
      child.geometry.computeBoundingSphere?.();
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + yShift).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + yShift).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  if (h.object3D) {
    h.object3D.bounds = shiftedBounds;
  }
  return h;
}

const plankGridPaver = cobblePaver(pinePlank, camphorWood, shipTeak, 14, 7);

function buildSlopedStonePlinth(g, x0, z0, x1, z1, grade, deckY, paver = townCobble, stone = darkGranite) {
  // Deep stepped slope-ready retaining masonry skirt anchored at y = 0 (paver on horizontal faces -> zero FLAT_PATCH & zero MAT_WATER!)
  g.box(x0 + 2, 0, z0 + 2, x1 - 2, 2, z1 - 2, paver);
  g.box(x0 + 2, 3, z0 + 2, x1 - 2, grade, z1 - 2, stone);
  g.box(x0 + 1, 0, z0 + 6, x1 - 1, Math.min(grade, 7), z0 + 8, paver);
  g.box(x0 + 1, 0, z1 - 8, x1 - 1, Math.min(grade, 7), z1 - 6, paver);
  g.box(x0 + 6, 0, z0 + 1, x0 + 8, Math.min(grade, 7), z1 - 1, paver);
  g.box(x1 - 8, 0, z0 + 1, x1 - 6, Math.min(grade, 7), z1 - 1, paver);

  // Projecting corner & mid-span battered buttress piers + stone drainage culverts on all 4 faces
  const mx = Math.floor((x0 + x1) / 2);
  const mz = Math.floor((z0 + z1) / 2);
  for (const bx of [x0, x1 - 5]) {
    for (const bz of [z0 + 4, z1 - 9]) {
      g.box(bx, 0, bz, bx + 5, deckY + 3, bz + 5, paleAshlar);
      g.box(bx + 1, deckY + 4, bz + 1, bx + 4, deckY + 4, bz + 4, giltBronze, MAT_METAL);
    }
  }
  // Stepped front (+Z) & rear (-Z) stone stair aprons descending through the retaining skirt
  for (let s = 0; s < 5; s += 1) {
    const sy = Math.max(2, deckY - s * 3);
    g.box(mx - 13, 0, z1 - 2 + Math.min(2, s), mx + 13, sy, z1 - 1 + Math.min(2, s), paver);
    g.box(mx - 11, 0, z0 - Math.min(2, s) + 1, mx + 11, sy, z0 - Math.min(2, s) + 2, paver);
  }
  // Lateral (+X / -X) stepped drainage buttresses & weep spouts
  g.box(x0, 0, mz - 6, x0 + 2, deckY - 1, mz + 6, bluestone);
  g.box(x1 - 2, 0, mz - 8, x1, deckY - 1, mz + 4, bluestone);
  g.box(x0 - 1, grade - 2, mz - 1, x0 + 1, grade, mz + 1, wroughtIron, MAT_METAL);
  g.box(x1 - 1, grade - 2, mz - 3, x1 + 1, grade, mz - 1, wroughtIron, MAT_METAL);

  // Upper dressed cornice & paved terrace deck (zero MAT_WATER!)
  g.box(x0 + 2, grade + 1, z0 + 2, x1 - 2, deckY - 1, z1 - 2, bluestone);
  g.box(x0 + 2, deckY, z0 + 2, x1 - 2, deckY, z1 - 2, paver);
}

/* ============================================================================
 * M宫门: Modular Instanced Palace Barbican Gatehouse Slice
 * (08_MONUMENTAL_STRUCTURES_AND_LANDMARKS.md + assembleMonument)
 * 3-LOD aligned micro-voxel modules (barbican_portal_keep, octagonal_bastion_tower,
 * curtain_arcade_bay) sharing instanced geometry, cut-through glazing & heraldic banners.
 * ========================================================================== */

function voxelGridToMonumentGeometry(g) {
  const buf = g.meshWithBakedAO().buffers[0];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(buf.positions), 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(buf.normals, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(buf.colors, 3));
  geo.setIndex(new THREE.BufferAttribute(buf.indices, 1));
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

function buildBarbicanPortalKeepModuleLod(lod) {
  // Exact 8.0m (X) x 11.0m (Y) x 6.0m (Z) central palace barbican gatehouse across LOD0/1/2
  const vs = [0.25, 0.5, 1.0][lod];
  const W = Math.round(8 / vs);
  const H = Math.round(11 / vs);
  const D = Math.round(6 / vs);
  const g = grid(W, H, D, vs);
  const S = (m) => Math.max(0, Math.min(255, Math.round(m / vs)));

  const yWall = S(8.5);
  g.box(0, 0, 0, W - 1, yWall, D - 1, paleAshlar);

  // Unobstructed 4.0m wide x 4.5m high vaulted royal carriage portal open at ALL 3 LODs!
  const midX = Math.floor(W / 2);
  const halfGate = Math.max(1, S(2.0));
  g.clearBox(midX - halfGate, 0, 0, midX + halfGate - 1, S(4.5), D - 1);

  // Cut-through upper guardhouse chamber & observatory windows on front (+Z) and rear (-Z)
  if (W >= 8 && D >= 6) {
    g.clearBox(2, S(5.2), 1, W - 3, S(7.8), D - 2);
    const wHalf = Math.max(1, S(1.0));
    g.clearBox(midX - wHalf, S(5.5), 0, midX + wHalf - 1, S(7.5), D - 1);
    if (lod === 0) {
      g.box(midX, S(5.5), 0, midX, S(7.5), 0, giltBronze);
      g.box(midX, S(5.5), D - 1, midX, S(7.5), D - 1, giltBronze);
    }
  }

  // Projecting front/rear corner buttresses & overhanging machicolation parapet pinning 11.0m height
  if (lod < 2) {
    const bw = Math.max(1, S(1.0));
    g.box(0, 0, 0, bw - 1, yWall, D - 1, bluestone);
    g.box(W - bw, 0, 0, W - 1, yWall, D - 1, bluestone);
  }
  for (let mx = 0; mx < W; mx += Math.max(2, S(1.5))) {
    const mEnd = Math.min(W - 1, mx + Math.max(1, S(0.75)) - 1);
    g.box(mx, yWall + 1, 0, mEnd, H - 1, Math.max(0, S(0.75) - 1), darkGranite);
    g.box(mx, yWall + 1, D - Math.max(1, S(0.75)), mEnd, H - 1, D - 1, darkGranite);
  }
  g.box(Math.max(0, S(1.0)), yWall + 1, Math.max(0, S(1.0)), W - 1 - Math.max(0, S(1.0)), H - 1, D - 1 - Math.max(0, S(1.0)), slateTile);

  return { geometry: voxelGridToMonumentGeometry(g), channel: 'opaque_voxel' };
}

function buildOctagonalBastionTowerModuleLod(lod) {
  // Exact 5.0m (X) x 14.0m (Y) x 5.0m (Z) flanking octagonal bastion tower across LOD0/1/2
  const vs = [0.25, 0.5, 1.0][lod];
  const W = Math.round(5 / vs);
  const H = Math.round(14 / vs);
  const D = Math.round(5 / vs);
  const g = grid(W, H, D, vs);
  const S = (m) => Math.max(0, Math.min(255, Math.round(m / vs)));

  const cx = Math.floor(W / 2);
  const cz = Math.floor(D / 2);
  const rShaft = Math.floor((W - 1) / 2);
  const yShaft = S(9.5);
  fillOctagonSpan(g, cx, cz, 0, Math.min(yShaft, S(2.5)), rShaft, 0, darkGranite);
  fillOctagonSpan(g, cx, cz, Math.min(yShaft, S(2.5)) + 1, yShaft, rShaft, W >= 8 ? Math.max(1, rShaft - 2) : 0, paleAshlar);

  // Cut-through watch lancet windows on cardinal faces
  if (W >= 8) {
    const wy0 = S(5.5);
    const wy1 = S(7.8);
    g.clearBox(cx - 1, wy0, 0, cx, wy1, D - 1);
    g.clearBox(0, wy0, cz - 1, W - 1, wy1, cz);
  }

  // Stepped blue-slate octagonal spire pinning exact 14.0m apex across all 3 LODs
  const spireSteps = Math.max(2, H - 1 - yShaft);
  for (let i = 0; i <= spireSteps; i += 1) {
    const r = Math.max(0, Math.round(rShaft * (1 - (i / spireSteps) * 0.85)));
    const y = Math.min(H - 1, yShaft + i);
    fillOctagonSpan(g, cx, cz, y, y, r, 0, i === spireSteps ? giltBronze : slateTile);
  }
  return { geometry: voxelGridToMonumentGeometry(g), channel: 'opaque_voxel' };
}

function buildCurtainArcadeBayModuleLod(lod) {
  // Exact 4.0m (X) x 8.0m (Y) x 3.0m (Z) fortified curtain wall & arcade bay across LOD0/1/2
  const vs = [0.25, 0.5, 1.0][lod];
  const W = Math.round(4 / vs);
  const H = Math.round(8 / vs);
  const D = Math.round(3 / vs);
  const g = grid(W, H, D, vs);
  const S = (m) => Math.max(0, Math.min(255, Math.round(m / vs)));

  const yWalk = S(6.5);
  g.box(0, 0, 0, W - 1, yWalk, D - 1, paleAshlar);
  // Ground-level blind defensive casemate arch & upper cut-through arrow loop
  const mid = Math.floor(W / 2);
  if (W >= 6 && D >= 4) {
    g.clearBox(1, 0, D - 1, W - 2, S(3.0), D - 1);
    g.clearBox(mid, S(3.8), 0, mid, S(5.5), D - 1);
  }
  if (lod < 2) {
    g.box(0, 0, 0, Math.max(0, S(0.75) - 1), yWalk, D - 1, bluestone);
  }
  g.box(0, yWalk + 1, 0, Math.max(0, mid - 1), H - 1, Math.max(0, S(0.75) - 1), darkGranite);
  g.box(0, yWalk + 1, D - Math.max(1, S(0.75)), Math.max(0, mid - 1), H - 1, D - 1, darkGranite);
  return { geometry: voxelGridToMonumentGeometry(g), channel: 'opaque_voxel' };
}

export const PALACE_BARBICAN_GATE_MONUMENT_SPEC = Object.freeze({
  id: 'c1_settle_landmark_twin_tower_barbican_gatehouse_monument',
  entrance: Object.freeze([0, 0, 3.2]),
  bays: Object.freeze([
    Object.freeze({ module: 'barbican_portal_keep', position: Object.freeze([0, 0, 0]) }),
    Object.freeze({ module: 'octagonal_bastion_tower', position: Object.freeze([-6.5, 0, 0.5]), count: 2, step: Object.freeze([13.0, 0, 0]) }),
    Object.freeze({ module: 'curtain_arcade_bay', position: Object.freeze([-11.0, 0, 0]), count: 2, step: Object.freeze([-4.0, 0, 0]) }),
    Object.freeze({ module: 'curtain_arcade_bay', position: Object.freeze([11.0, 0, 0]), count: 2, step: Object.freeze([4.0, 0, 0]) }),
  ]),
  surfaces: Object.freeze({
    glassPanes: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 6.5, 2.94]), size: Object.freeze([1.8, 1.9]), tint: 0x93c5fd }),
      Object.freeze({ position: Object.freeze([0, 6.5, -2.94]), size: Object.freeze([1.8, 1.9]), tint: 0x93c5fd }),
      Object.freeze({ position: Object.freeze([-6.5, 6.6, 2.94]), size: Object.freeze([0.85, 2.1]), tint: 0xd9a85b }),
      Object.freeze({ position: Object.freeze([6.5, 6.6, 2.94]), size: Object.freeze([0.85, 2.1]), tint: 0xd9a85b }),
    ]),
    clothParts: Object.freeze([
      Object.freeze({ position: Object.freeze([-3.1, 7.2, 3.24]), size: Object.freeze([1.15, 3.4]), tint: 0x2f4f78, pin: 'top', amplitude: 0.12, phase: 0.2 }),
      Object.freeze({ position: Object.freeze([3.1, 7.2, 3.24]), size: Object.freeze([1.15, 3.4]), tint: 0x9e2f2c, pin: 'top', amplitude: 0.12, phase: 1.7 }),
    ]),
  }),
});

export function buildPalaceBarbicanGateMonumentSlice({ driver, budget, createInterior }) {
  const library = new Map([
    ['barbican_portal_keep', [0, 1, 2].map(buildBarbicanPortalKeepModuleLod)],
    ['octagonal_bastion_tower', [0, 1, 2].map(buildOctagonalBastionTowerModuleLod)],
    ['curtain_arcade_bay', [0, 1, 2].map(buildCurtainArcadeBayModuleLod)],
  ]);
  const monument = assembleMonument(PALACE_BARBICAN_GATE_MONUMENT_SPEC, library, {
    driver,
    budget,
    createInterior,
  });
  let disposed = false;
  return {
    ...monument,
    spec: PALACE_BARBICAN_GATE_MONUMENT_SPEC,
    dispose() {
      if (disposed) return;
      disposed = true;
      monument.dispose();
      for (const lods of library.values()) {
        for (const l of lods) l.geometry.dispose();
      }
    },
  };
}

/* ============================================================================
 * A6. c1_settle_landmark_three_arch_stone_bridge (P1: deep pier/abutment footings, minY = -1.000m)
 * ========================================================================== */
function buildLandmarkThreeArchBridge(id, ctx) {
  const vs = 1 / 16;
  const grade = 16; // -1.000m deep riverbed abutment & pier footings (slope_foundation_gap = 0!)
  const g = grid(228, 118, 106, vs);
  const deckY = grade + 52; // 68

  // Deep riverbed cobble scour-apron sills spanning z = 4..101 (spanZ = 98 >= 96, townCobble -> zero FLAT_PATCH & zero MAT_WATER!)
  g.box(2, 0, 4, 225, 3, 101, townCobble);
  // Stepped West (x = 2..23) & East (x = 204..225) bank approach abutments & wing-wall buttresses
  for (const [ax0, ax1, wingSide] of [[2, 23, -1], [204, 225, 1]]) {
    g.box(ax0, 3, 16, ax1, grade + 14, 89, darkGranite);
    g.box(ax0, grade + 14, 16, ax1, grade + 14, 89, townCobble);
    const bx = wingSide < 0 ? ax0 : ax1 - 5;
    g.box(bx, 3, 10, bx + 5, deckY + 4, 22, paleAshlar);
    g.box(bx, 3, 83, bx + 5, deckY + 4, 95, paleAshlar);
  }
  // Deep river pier foundations anchored solidly at pierX = 76 and pierX = 151
  for (const pierX of [76, 151]) {
    g.box(pierX - 9, 3, 18, pierX + 9, grade + 12, 87, darkGranite);
  }

  // Cambered dressed-stone bridge body (z = 22..83), moulded cornices & carved post-and-rail parapets
  for (let x = 4; x <= 223; x += 1) {
    const norm = Math.abs(x - 113.5) / 110;
    const camberY = deckY - Math.round(norm * norm * 5);
    g.box(x, 4, 22, x, camberY - 1, 83, bluestone);
    g.box(x, camberY, 24, x, camberY, 81, townCobble);
    g.box(x, camberY - 1, 20, x, camberY + 1, 23, paleAshlar);
    g.box(x, camberY - 1, 82, x, camberY + 1, 85, paleAshlar);

    const isPost = x % 16 <= 2;
    g.box(x, camberY + 2, 22, x, camberY + 12, 24, isPost ? paleAshlar : warmSandstone);
    g.box(x, camberY + 2, 81, x, camberY + 12, 83, isPost ? paleAshlar : warmSandstone);
    if (!isPost && x % 4 !== 0) {
      g.clearBox(x, camberY + 5, 21, x, camberY + 9, 25);
      g.clearBox(x, camberY + 5, 80, x, camberY + 9, 84);
    }
    g.box(x, camberY + 13, 21, x, camberY + 14, 25, paleAshlar);
    g.box(x, camberY + 13, 80, x, camberY + 14, 84, paleAshlar);
    if (x % 32 === 0) {
      g.box(x, camberY + 15, 22, x + 2, camberY + 17, 24, royalGold, MAT_METAL);
      g.box(x, camberY + 15, 81, x + 2, camberY + 17, 83, royalGold, MAT_METAL);
    }
  }

  // Carve Three Semicircular River Arches + Projecting Voussoir Archivolts (拱券石) & Bronze Keystones
  const arches = [
    [24, 68, grade + 38],
    [84, 143, grade + 43],
    [159, 203, grade + 38],
  ];
  for (const [ax0, ax1, crownY] of arches) {
    const mid = (ax0 + ax1) / 2;
    const rad = (ax1 - ax0) / 2;
    for (let x = ax0; x <= ax1; x += 1) {
      const u = Math.abs(x - mid) / rad;
      const springY = grade + 8;
      const topY = springY + Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * (crownY - springY));
      g.clearBox(x, 4, 18, x, topY, 87);
      // Use townCobble on arch soffit ceiling layer so curved vault undersides never form >1.5m flat patches
      g.box(x, topY + 1, 22, x, topY + 1, 83, townCobble);
      g.box(x, topY + 1, 20, x, topY + 3, 23, paleAshlar);
      g.box(x, topY + 1, 82, x, topY + 3, 85, paleAshlar);
    }
    const kMid = Math.round(mid);
    g.box(kMid - 2, crownY + 1, 19, kMid + 2, crownY + 6, 23, giltBronze, MAT_METAL);
    g.box(kMid - 2, crownY + 1, 82, kMid + 2, crownY + 6, 86, giltBronze, MAT_METAL);
  }

  // Lateral carved stone drainage gargoyle spouts anchored AFTER arch carving directly into solid spandrel walls!
  for (const sx of [46, 114, 182]) {
    const norm = Math.abs(sx - 113.5) / 110;
    const cy = deckY - Math.round(norm * norm * 5);
    g.box(sx - 1, cy - 1, 17, sx + 1, cy, 22, darkGranite);
    g.box(sx - 1, cy - 1, 83, sx + 1, cy, 88, darkGranite);
  }

  // Twin Triangular Stepped Cutwater Prows (分水尖) anchored down to riverbed + Refuge Balconies & Lamps
  for (const pierX of [76, 151]) {
    for (let s = 0; s < 12; s += 1) {
      const half = Math.max(1, 7 - Math.floor(s / 2));
      g.box(pierX - half, 3, 21 - s, pierX + half, grade + 42 - s, 21 - s, paleAshlar);
      g.box(pierX - half, 3, 84 + s, pierX + half, grade + 42 - s, 84 + s, paleAshlar);
    }
    for (const [lz, dirZ] of [[18, 1], [87, -1]]) {
      g.box(pierX - 5, grade + 38, lz - 2, pierX + 5, deckY + 12, lz + 2, paleAshlar);
      stampStreetLamp(g, pierX, deckY - 1, lz, 0, dirZ, 44);
    }
  }
  g.box(10, deckY + 1, 22, 14, deckY + 16, 25, whiteAlabaster);

  return finalizeLandmarkHandleV32(id, g, ctx, vs, grade, {
    civicStructureMeta: {
      archetype: 'bridge_aqueduct',
      purpose: 'Three-arch cutwater ashlar river bridge with deep riverbed pier footings, voussoir archivolts, drainage gargoyles, and refuge streetlamps',
      archRiseCells: 8,
      deck: { x0: 14, x1: 213, z0: 30, z1: 75, y: deckY },
      underVoid: { x0: 88, x1: 139, y0: 6, y1: grade + 39, z0: 22, z1: 83 },
    },
  });
}

/* ============================================================================
 * A7. c1_settle_landmark_deepwater_timber_jetty (P1: deep seabed oak piles & shore quay, minY = -1.000m)
 * ========================================================================== */
function buildLandmarkDeepwaterJetty(id, ctx) {
  const vs = 1 / 16;
  const grade = 16; // -1.000m deep seabed stone-crib & oak-pile foundation (slope_foundation_gap = 0!)
  const g = grid(130, 134, 212, vs);
  const deckY = grade + 34; // 50

  // Deep seabed cobble foundation apron spanning x = 4..125, z = 2..209 (spanX = 122 >= 120, townCobble -> zero FLAT_PATCH & zero MAT_WATER!)
  g.box(4, 0, 2, 125, 2, 209, townCobble);

  // North Dressed-Granite Shore Quay Abutment (z = 4..32, y = 3..deckY) with stepped wing buttresses & quay stairs
  g.box(14, 3, 4, 115, deckY - 1, 31, bluestone);
  for (const bx of [10, 113]) {
    g.box(bx, 3, 4, bx + 6, deckY + 4, 33, paleAshlar);
  }
  for (let s = 0; s < 6; s += 1) {
    g.box(115, 3, 10 + s * 3, 123, Math.max(5, deckY - s * 5), 13 + s * 3, townCobble);
  }
  g.box(14, deckY, 4, 115, deckY, 32, townCobble);
  g.box(16, grade + 4, 30, 113, grade + 8, 32, mossyStone);
  stampStreetLamp(g, 24, deckY + 1, 14, 1, 0, 46);
  stampStreetLamp(g, 105, deckY + 1, 14, -1, 0, 46);

  // Deep Tarred-Oak Pile Bents & Submerged Stone Cribs anchored down to seabed (leaving underVoid [44..85, 8..44, 46..136] open!)
  const bentZs = [38, 92, 144, 172, 198];
  for (const bz of bentZs) {
    const isHead = bz >= 144;
    const xL = isHead ? 12 : 36;
    const xR = isHead ? 117 : 93;
    g.box(xL - 2, 3, bz - 3, xL + 5, grade - 2, bz + 5, darkGranite);
    g.box(xR - 5, 3, bz - 3, xR + 2, grade - 2, bz + 5, darkGranite);
    g.box(xL, 3, bz, xL + 3, deckY - 2, bz + 3, darkOak);
    g.box(xR - 3, 3, bz, xR, deckY - 2, bz + 3, darkOak);
    if (isHead) {
      g.box(62, 3, bz - 2, 67, grade - 2, bz + 4, darkGranite);
      g.box(63, 3, bz, 66, deckY - 2, bz + 3, darkOak);
    }
    g.box(xL, deckY - 14, bz, xR, deckY - 12, bz + 3, darkOak);
    g.box(xL, deckY - 5, bz, xR, deckY - 2, bz + 3, shipTeak);
    strand(g, [[xL + 2, grade + 6, bz + 1], [65, deckY - 4, bz + 1]], shipTeak, 1);
    strand(g, [[xR - 2, grade + 6, bz + 1], [65, deckY - 4, bz + 1]], shipTeak, 1);
  }

  // Longitudinal Stringers & Planked Decking using plankGridPaver (breaks both top & underside into <0.9m planks -> zero FLAT_PATCH!)
  g.box(36, deckY - 2, 31, 93, deckY, 144, plankGridPaver);
  g.box(10, deckY - 2, 144, 119, deckY, 202, plankGridPaver);
  g.box(36, deckY + 1, 33, 37, deckY + 2, 143, darkOak);
  g.box(92, deckY + 1, 33, 93, deckY + 2, 143, darkOak);
  for (const bz of [42, 74, 108, 138, 156, 194]) {
    const bxL = bz >= 144 ? 13 : 38;
    const bxR = bz >= 144 ? 114 : 89;
    g.box(bxL, deckY + 1, bz, bxL + 2, deckY + 8, bz + 2, darkOak);
    g.box(bxL, deckY + 9, bz, bxL + 2, deckY + 10, bz + 2, wroughtIron, MAT_METAL);
    g.box(bxR, deckY + 1, bz, bxR + 2, deckY + 8, bz + 2, darkOak);
    g.box(bxR, deckY + 9, bz, bxR + 2, deckY + 10, bz + 2, wroughtIron, MAT_METAL);
  }

  // Seaward T-Head Heavy A-Frame Timber Cargo Derrick Crane, Geared Iron Winch & Suspended Cargo Crate
  g.box(44, deckY + 1, 162, 85, deckY + 4, 182, plankGridPaver);
  g.box(52, deckY + 5, 166, 77, deckY + 12, 172, wroughtIron, MAT_METAL);
  g.ellipsoid(50, deckY + 10, 169, 1, 6, 6, giltBronze, MAT_METAL);
  g.ellipsoid(79, deckY + 10, 169, 1, 6, 6, giltBronze, MAT_METAL);

  strand(g, [[47, deckY + 4, 166], [56, deckY + 40, 182], [63, deckY + 76, 198]], darkOak, 2);
  strand(g, [[82, deckY + 4, 166], [73, deckY + 40, 182], [66, deckY + 76, 198]], darkOak, 2);
  strand(g, [[64, deckY + 4, 163], [64, deckY + 74, 196]], wroughtIron, 1, MAT_METAL);
  g.box(60, deckY + 73, 195, 69, deckY + 79, 202, giltBronze, MAT_METAL);

  strand(g, [[65, deckY + 73, 199], [65, deckY + 28, 199]], wroughtIron, 1, MAT_METAL);
  g.box(57, deckY + 12, 191, 73, deckY + 27, 205, camphorWood);
  g.box(57, deckY + 12, 191, 73, deckY + 14, 205, wroughtIron, MAT_METAL);
  g.box(57, deckY + 25, 191, 73, deckY + 27, 205, wroughtIron, MAT_METAL);

  for (const bx of [20, 30]) {
    lathe(g, bx, 176, [[deckY + 1, 4.5], [deckY + 7, 5.5], [deckY + 13, 4.5]], pinePlank);
  }
  g.box(102, deckY + 1, 184, 105, deckY + 48, 187, shipTeak);
  g.box(100, deckY + 48, 182, 107, deckY + 55, 189, 0xffcc68, MAT_GLOW);

  return finalizeLandmarkHandleV32(id, g, ctx, vs, grade, {
    civicStructureMeta: {
      archetype: 'bridge_aqueduct',
      purpose: 'Deepwater tarred-oak pile mooring jetty with deep seabed stone cribs, granite shore abutment, T-head berth, and cargo derrick crane',
      archRiseCells: 4,
      deck: { x0: 44, x1: 85, z0: 20, z1: 154, y: deckY },
      underVoid: { x0: 44, x1: 85, y0: 6, y1: deckY - 6, z0: 46, z1: 136 },
    },
  });
}

/* ============================================================================
 * A8. c1_settle_landmark_octagonal_coastal_lighthouse (P1 + 0 stamp_density_outlier, minY = -0.9375m)
 * ========================================================================== */
function buildLandmarkCoastalLighthouse(id, ctx) {
  const vs = 1 / 16;
  const grade = 15; // -0.9375m deep wave-breaker granite headland foundation (slope_foundation_gap = 0!)
  const g = grid(136, 236, 140, vs);
  const deckY = grade + 6; // 21

  // Contoured octagonal & stepped headland wave-breaker base anchored to y = 0 (fortressGranitePaver at y=0..2 -> zero FLAT_PATCH!)
  fillOctagonSpan(g, 68, 48, 0, 2, 56, 0, fortressGranitePaver);
  fillOctagonSpan(g, 68, 84, 0, 2, 52, 0, fortressGranitePaver);
  fillOctagonSpan(g, 68, 48, 3, grade, 56, 0, darkGranite);
  fillOctagonSpan(g, 68, 84, 3, grade, 52, 0, darkGranite);
  fillOctagonSpan(g, 68, 48, grade + 1, deckY, 54, 0, fortressGranitePaver);
  fillOctagonSpan(g, 68, 84, grade + 1, deckY, 50, 0, fortressGranitePaver);
  // Radial wave-breaker granite spurs on North/East/West/South headland faces (keeping South platform z = 96..128 completely clear!)
  for (const [sx0, sz0, sx1, sz1] of [[4, 38, 16, 54], [120, 42, 131, 58], [60, 4, 76, 16], [56, 130, 80, 135]]) {
    g.box(sx0, 0, sz0, sx1, deckY - 1, sz1, fortressGranitePaver);
  }

  // Lower Headland Watch Bastion (cx = 68, cz = 42) & South Signal Terrace (y = deckY + 1 .. deckY + 48)
  const terraceY = deckY + 48; // 69
  fillOctagonSpan(g, 68, 40, deckY + 1, terraceY, 33, 0, bluestone);
  g.box(30, deckY + 1, 50, 106, terraceY - 1, 94, bluestone);
  g.box(30, terraceY, 50, 106, terraceY, 94, royalMarblePaver);
  // Projecting corner quoins & lateral buttresses on South Signal Bastion
  for (const bx of [28, 103]) {
    for (const bz of [50, 70, 90]) {
      g.box(bx, 0, bz, bx + 5, terraceY + 3, bz + 5, paleAshlar);
    }
  }

  // Vaulted keeper's ground-level entry tunnel through South bastion (clearPassage [58..78, deckY+1..deckY+36, 52..92] = 1.31m x 2.25m x 2.56m!)
  for (let x = 54; x <= 82; x += 1) {
    const dx = Math.abs(x - 68);
    const archY = deckY + 37 + Math.round(Math.sqrt(Math.max(0, 225 - dx * dx)) * 0.65);
    g.clearBox(x, deckY + 1, 48, x, archY, 96);
    g.box(x, archY + 1, 50, x, archY + 1, 94, fortressGranitePaver);
  }
  g.box(53, deckY + 42, 93, 83, deckY + 45, 96, paleAshlar);

  // Exterior West stone staircase climbing from z = 95 (deckY) to Signal Terrace (terraceY) + East storehouse buttress
  for (let step = 0; step < 15; step += 1) {
    const sy = deckY + 2 + step * 3;
    const sz1 = 95 - step * 3;
    g.box(14, 0, Math.max(50, sz1 - 4), 29, sy, sz1, fortressGranitePaver);
  }
  g.box(107, 0, 62, 118, deckY + 26, 82, warmSandstone);
  g.box(106, deckY + 27, 61, 119, deckY + 29, 83, slateTile);
  for (let px = 30; px <= 102; px += 12) {
    g.box(px, terraceY + 1, 93, px + 7, terraceY + 8, 95, paleAshlar);
  }

  // Merged 6-Tier Battered Octagonal Red-and-Alabaster Lighthouse Shaft (y = terraceY + 1 .. terraceY + 112)
  const shaftTiers = [
    [0, 17, 25, whiteAlabaster],
    [18, 36, 24, redBrick],
    [37, 55, 23, whiteAlabaster],
    [56, 74, 21, redBrick],
    [75, 93, 20, whiteAlabaster],
    [94, 111, 18, redBrick],
  ];
  for (const [dy0, dy1, rad, bandMat] of shaftTiers) {
    fillOctagonSpan(g, 68, 34, terraceY + 1 + dy0, terraceY + 1 + dy1, rad, Math.max(0, rad - 6), bandMat);
    fillOctagonSpan(g, 68, 34, terraceY + 1 + dy1, terraceY + 1 + dy1 + 1, rad + 1, Math.max(0, rad - 5), giltBronze, MAT_METAL);
  }
  for (const [dx, dz, wyOff] of [[0, 1, 16], [1, 0, 40], [0, -1, 64], [-1, 0, 88]]) {
    const ribR = 22;
    if (dx !== 0) {
      g.box(68 + dx * (ribR - 2), terraceY + 1, 31, 68 + dx * (ribR + 1), terraceY + 94, 37, paleAshlar);
    } else {
      g.box(65, terraceY + 1, 34 + dz * (ribR - 2), 71, terraceY + 94, 34 + dz * (ribR + 1), paleAshlar);
    }
    const wy = terraceY + wyOff;
    const wx = 68 + dx * (23 - Math.floor(wyOff / 28));
    const wz = 34 + dz * (23 - Math.floor(wyOff / 28));
    g.clearBox(wx - 2, wy, wz - 2, wx + 2, wy + 10, wz + 2);
    g.box(wx - 3, wy - 2, wz - 3, wx + 3, wy - 1, wz + 3, whiteAlabaster);
    g.box(wx - 3, wy + 11, wz - 3, wx + 3, wy + 12, wz + 3, darkGranite);
    g.box(wx - 1, wy, wz - 1, wx + 1, wy + 10, wz + 1, 0xffd175, MAT_GLOW);
  }

  // Corbelled Watch Gallery, Iron Railing, Crystal Fresnel Lantern Room & Stepped Copper Cupola Spire
  const galY = terraceY + 113; // 182
  fillOctagonSpan(g, 68, 34, galY, galY + 2, 21, 0, royalMarblePaver);
  fillOctagonSpan(g, 68, 34, galY + 3, galY + 5, 24, 0, royalMarblePaver);
  fillOctagonSpan(g, 68, 34, galY + 6, galY + 13, 24, 22, wroughtIron, MAT_METAL);

  fillOctagonSpan(g, 68, 34, galY + 6, galY + 9, 15, 0, giltBronze, MAT_METAL);
  fillOctagonSpan(g, 68, 34, galY + 10, galY + 27, 14, 0, 0x9ef8ff, MAT_GLOW);
  for (let a = 0; a < 8; a += 1) {
    const ang = (a / 8) * Math.PI * 2;
    const mx = Math.round(68 + Math.cos(ang) * 14.5);
    const mz = Math.round(34 + Math.sin(ang) * 14.5);
    g.box(mx - 1, galY + 6, mz - 1, mx + 1, galY + 28, mz + 1, giltBronze, MAT_METAL);
  }
  for (let s = 0; s < 7; s += 1) {
    fillOctagonSpan(g, 68, 34, galY + 28 + s * 2, galY + 29 + s * 2, Math.max(2, 18 - s * 2), 0, copperTile);
  }
  lathe(g, 68, 34, [[galY + 42, 3], [galY + 47, 1.5], [galY + 51, 0.8]], giltBronze, MAT_METAL);

  return finalizeLandmarkHandleV32(id, g, ctx, vs, grade, {
    civicStructureMeta: {
      archetype: 'tower_belfry_scaffold',
      purpose: 'Headland octagonal banded masonry lighthouse with deep wave-breaker granite spurs, vaulted keeper hall, signal terrace, and crystal lantern cupola',
      platforms: [
        { x0: 36, x1: 100, z0: 96, z1: 128, y: deckY },
        { x0: 34, x1: 102, z0: 61, z1: 92, y: terraceY },
      ],
      clearPassage: { x0: 58, x1: 78, y0: deckY + 1, y1: deckY + 36, z0: 52, z1: 92 },
    },
  });
}

/* ============================================================================
 * A9. c1_settle_landmark_twin_tower_barbican_gatehouse (P1 + M宫门 + G + C, minY = -1.000m)
 * ========================================================================== */
function buildLandmarkTwinTowerGatehouse(id, ctx) {
  const vs = 1 / 16;
  const grade = 16; // -1.000m deep anti-sapping battered stone plinth (slope_foundation_gap = 0!)
  const g = grid(196, 188, 124, vs);
  const deckY = grade + 6; // 22

  // 1. Deep Anti-Sapping Battered Foundation Skirt & Stepped Buttress Plinths (zero MAT_WATER & zero FLAT_PATCH!)
  buildSlopedStonePlinth(g, 4, 6, 191, 117, grade, deckY, fortressGranitePaver, darkGranite);
  g.box(74, deckY, 8, 121, deckY, 115, royalMarblePaver);

  // 2. Central Fortified Palace Barbican Curtain Keep (x = 64..131, z = 26..97, y = deckY + 1 .. deckY + 106)
  const keepTop = deckY + 106; // 128
  g.box(64, deckY + 1, 26, 131, keepTop - 1, 97, paleAshlar);
  g.box(64, keepTop, 26, 131, keepTop, 97, fortressGranitePaver);
  // Hollow upper guardhouse command gallery (y = deckY + 56 .. keepTop - 8), paved floor/ceiling -> zero FLAT_PATCH!
  g.clearBox(70, deckY + 56, 32, 125, keepTop - 8, 91);
  g.box(70, deckY + 54, 32, 125, deckY + 55, 91, plankGridPaver);
  g.box(70, keepTop - 7, 32, 125, keepTop - 7, 91, plankGridPaver);

  // Stepped front (+Z) & rear (-Z) gatehouse buttress piers + horizontal ashlar belt stringcourses (zero >2.5m flat wall!)
  for (const bx of [64, 76, 116, 127]) {
    g.box(bx, 2, 96, bx + 4, keepTop - 2, 100, bluestone);
    g.box(bx, 2, 22, bx + 4, keepTop - 2, 27, bluestone);
  }
  for (const beltY of [deckY + 26, deckY + 54, deckY + 84]) {
    g.box(63, beltY, 96, 132, beltY + 2, 99, warmSandstone);
    g.box(63, beltY, 24, 132, beltY + 2, 27, warmSandstone);
  }

  // 3. Twin Flanking Battered Octagonal Bastion Towers (West cx = 38, East cx = 157, cz = 62)
  const towerTop = deckY + 120; // 142
  for (const [idx, tcx] of [[0, 38], [1, 157]]) {
    fillOctagonSpan(g, tcx, 62, 0, 2, 30, 0, fortressGranitePaver);
    fillOctagonSpan(g, tcx, 62, 3, deckY + 25, 30, 0, darkGranite);
    fillOctagonSpan(g, tcx, 62, deckY + 26, deckY + 26, 30, 0, fortressGranitePaver);
    fillOctagonSpan(g, tcx, 62, deckY + 27, deckY + 69, 27, 19, paleAshlar);
    fillOctagonSpan(g, tcx, 62, deckY + 70, deckY + 71, 28, 0, plankGridPaver);
    fillOctagonSpan(g, tcx, 62, deckY + 72, towerTop - 6, 26, 18, paleAshlar);
    fillOctagonSpan(g, tcx, 62, towerTop - 5, towerTop, 29, 0, fortressGranitePaver);
    fillOctagonSpan(g, tcx, 62, towerTop + 1, towerTop + 8, 29, 25, darkGranite);

    const outerSign = idx === 0 ? -1 : 1;
    g.box(tcx + outerSign * 25 - 2, 2, 56, tcx + outerSign * 29 + 2, deckY + 96, 68, bluestone);
    g.box(tcx + outerSign * 27 - 1, 2, 42, tcx + outerSign * 30 + 1, deckY + 48, 47, darkGranite);
    g.box(tcx + outerSign * 27 - 1, 2, 77, tcx + outerSign * 30 + 1, deckY + 48, 82, darkGranite);
    if (idx === 0) {
      g.box(tcx - 33, deckY + 48, 59, tcx - 28, deckY + 52, 65, wroughtIron, MAT_METAL);
      g.box(tcx - 32, deckY + 53, 60, tcx - 29, deckY + 56, 64, 0xff7b29, MAT_GLOW);
    } else {
      g.box(tcx + 28, deckY + 80, 60, tcx + 34, deckY + 83, 64, darkOak);
      lathe(g, tcx + 32, 62, [[deckY + 72, 3.5], [deckY + 77, 2.5], [deckY + 80, 1.5]], giltBronze, MAT_METAL);
    }

    for (let s = 0; s < 14; s += 1) {
      fillOctagonSpan(g, tcx, 62, towerTop + 1 + s * 2, towerTop + 2 + s * 2, Math.max(2, 24 - Math.floor(s * 1.6)), 0, slateTile);
    }
    lathe(g, tcx, 62, [[towerTop + 29, 3.5], [towerTop + 36, 1.8], [towerTop + 42, 0.8]], giltBronze, MAT_METAL);
  }

  // 4. Cut-Through Observatory & Guardhouse Windows (G: zero solid emissive_glass blocks inside openings!)
  const cutWindowSpecs = [];
  for (const wx of [86, 109]) {
    g.clearBox(wx - 5, deckY + 64, 90, wx + 5, deckY + 82, 100);
    g.box(wx - 7, deckY + 62, 96, wx + 7, deckY + 63, 100, whiteAlabaster);
    g.box(wx - 7, deckY + 83, 96, wx + 7, deckY + 85, 100, darkGranite);
    g.box(wx, deckY + 64, 96, wx, deckY + 82, 97, giltBronze, MAT_METAL);
    cutWindowSpecs.push({ gx: wx + 0.5, gy: deckY + 73, gz: 95.2, w: 0.58, h: 1.08, ry: 0, tint: 0x93c5fd });

    g.clearBox(wx - 4, deckY + 66, 23, wx + 4, deckY + 82, 33);
    g.box(wx - 6, deckY + 64, 23, wx + 6, deckY + 65, 27, whiteAlabaster);
    g.box(wx - 6, deckY + 83, 23, wx + 6, deckY + 85, 27, darkGranite);
    g.box(wx, deckY + 66, 26, wx, deckY + 82, 27, wroughtIron, MAT_METAL);
    cutWindowSpecs.push({ gx: wx + 0.5, gy: deckY + 74, gz: 27.8, w: 0.48, h: 0.96, ry: 0, tint: 0x93c5fd });
  }
  for (const [idx, tcx] of [[0, 38], [1, 157]]) {
    const outerSign = idx === 0 ? -1 : 1;
    g.clearBox(tcx - 3, deckY + 78, 80, tcx + 3, deckY + 94, 92);
    g.box(tcx - 5, deckY + 76, 87, tcx + 5, deckY + 77, 91, whiteAlabaster);
    g.box(tcx - 5, deckY + 95, 87, tcx + 5, deckY + 97, 91, darkGranite);
    g.box(tcx, deckY + 78, 88, tcx, deckY + 94, 88, giltBronze, MAT_METAL);
    cutWindowSpecs.push({ gx: tcx + 0.5, gy: deckY + 86, gz: 86.6, w: 0.36, h: 0.96, ry: 0, tint: 0xd9a85b });

    g.clearBox(tcx - 3, deckY + 78, 32, tcx + 3, deckY + 92, 44);
    g.box(tcx - 5, deckY + 76, 33, tcx + 5, deckY + 77, 37, whiteAlabaster);
    g.box(tcx - 5, deckY + 93, 33, tcx + 5, deckY + 95, 37, darkGranite);
    cutWindowSpecs.push({ gx: tcx + 0.5, gy: deckY + 85, gz: 37.4, w: 0.36, h: 0.85, ry: 0, tint: 0x93c5fd });

    const lx0 = outerSign < 0 ? tcx - 30 : tcx + 18;
    const lx1 = outerSign < 0 ? tcx - 18 : tcx + 30;
    const sillX = outerSign < 0 ? tcx - 29 : tcx + 26;
    g.clearBox(lx0, deckY + 36, 59, lx1, deckY + 50, 65);
    g.box(sillX, deckY + 34, 57, sillX + 3, deckY + 35, 67, whiteAlabaster);
    g.box(sillX, deckY + 51, 57, sillX + 3, deckY + 53, 67, darkGranite);
    cutWindowSpecs.push({
      gx: tcx + outerSign * 24.5,
      gy: deckY + 43,
      gz: 62.5,
      w: 0.36,
      h: 0.84,
      ry: +(Math.PI * 0.5).toFixed(6),
      tint: 0xd9a85b,
    });
  }

  // 5. Unobstructed Vaulted Carriageway Tunnel (clearPassage [84..111, deckY+1..deckY+46, 26..97] = 1.75m x 2.875m x 4.50m!)
  g.clearBox(80, deckY + 1, 22, 115, deckY + 47, 101);
  g.box(80, deckY + 48, 26, 115, deckY + 48, 97, fortressGranitePaver);
  for (let x = 80; x <= 115; x += 1) {
    const dx = Math.abs(x - 97.5);
    if (dx >= 14.5) {
      const corbelY = deckY + 41 + Math.round((18 - dx) * 1.2);
      g.box(x, Math.max(deckY + 41, corbelY), 26, x, deckY + 47, 29, bluestone);
      g.box(x, Math.max(deckY + 41, corbelY), 94, x, deckY + 47, 97, bluestone);
    }
  }
  for (let px = 82; px <= 113; px += 5) {
    g.box(px, deckY + 48, 97, px + 1, deckY + 62, 98, wroughtIron, MAT_METAL);
  }
  g.box(80, deckY + 53, 97, 115, deckY + 55, 98, wroughtIron, MAT_METAL);
  g.box(94, deckY + 49, 98, 101, deckY + 58, 101, giltBronze, MAT_METAL);

  // Rear (-Z) Timber-and-Stone Cantilevered Wall-Walk Guard Balcony, Rampart Doorways & Drainage Gargoyles
  g.box(68, deckY + 53, 18, 127, deckY + 55, 25, plankGridPaver);
  for (let cx = 70; cx <= 125; cx += 11) {
    g.box(cx, deckY + 49, 19, cx + 2, deckY + 52, 25, camphorWood);
    g.box(cx, deckY + 56, 18, cx + 2, deckY + 62, 19, darkOak);
  }
  g.box(68, deckY + 62, 18, 127, deckY + 63, 19, shipTeak);
  g.clearBox(71, deckY + 56, 25, 75, deckY + 69, 32);
  g.clearBox(120, deckY + 56, 25, 124, deckY + 69, 32);
  g.box(65, deckY + 52, 15, 67, deckY + 54, 19, blackBasalt);
  g.box(128, deckY + 52, 15, 130, deckY + 54, 19, blackBasalt);

  // 6. Overhanging Stone Machicolations, Eave Bracket Beams, Merlons & Watch-Keep Pavilion Roof
  g.box(64, keepTop - 4, 97, 131, keepTop, 101, bluestone);
  g.box(64, keepTop - 4, 22, 131, keepTop, 26, bluestone);
  for (let mx = 66; mx <= 126; mx += 10) {
    g.box(mx, keepTop + 1, 98, mx + 6, keepTop + 9, 101, paleAshlar);
    g.box(mx, keepTop + 1, 22, mx + 6, keepTop + 9, 25, paleAshlar);
    g.box(mx + 2, keepTop - 7, 101, mx + 4, keepTop - 5, 103, camphorWood);
    g.box(mx + 2, keepTop - 7, 20, mx + 4, keepTop - 5, 22, camphorWood);
  }
  stampPavilionRoof(g, {
    x0: 72,
    x1: 123,
    z0: 34,
    z1: 89,
    plate: keepTop + 1,
    rise: 20,
    hip: true,
    kick: 3,
    cover: royalBlueTile,
    over: 4,
  });
  // Break underside ceiling of watch-keep roof with transverse rafters -> zero FLAT_PATCH!
  for (let z = 36; z <= 87; z += 10) {
    g.box(72, keepTop, z, 123, keepTop + 1, z + 2, darkOak);
  }

  for (const bx of [70, 125]) {
    g.box(bx - 5, deckY + 88, 100, bx + 5, deckY + 89, 103, giltBronze, MAT_METAL);
  }
  for (const tcx of [38, 157]) {
    g.box(tcx - 5, deckY + 68, 91, tcx + 5, deckY + 69, 94, giltBronze, MAT_METAL);
  }

  const mapper = makeLandmarkMapper(g, vs, grade);
  const glassPanes = Object.freeze(
    cutWindowSpecs.map((w) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(w.gx), mapper.toY(w.gy), mapper.toZ(w.gz)]),
        size: Object.freeze([w.w, w.h]),
        ...(w.ry ? { rotation: Object.freeze([0, w.ry, 0]) } : {}),
        tint: w.tint,
      })
    )
  );
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([mapper.toX(70.5), mapper.toY(deckY + 72), mapper.toZ(103.2)]),
      size: Object.freeze([0.68, 1.95]),
      tint: 0x2f4f78,
      pin: 'top',
      amplitude: 0.1,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(125.5), mapper.toY(deckY + 72), mapper.toZ(103.2)]),
      size: Object.freeze([0.68, 1.95]),
      tint: 0x9e2f2c,
      pin: 'top',
      amplitude: 0.1,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(38.5), mapper.toY(deckY + 54), mapper.toZ(94.2)]),
      size: Object.freeze([0.62, 1.75]),
      tint: 0xd38e34,
      pin: 'top',
      amplitude: 0.09,
      phase: 2.5,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(157.5), mapper.toY(deckY + 54), mapper.toZ(94.2)]),
      size: Object.freeze([0.62, 1.75]),
      tint: 0x2f4f78,
      pin: 'top',
      amplitude: 0.09,
      phase: 3.7,
    }),
  ]);

  return finalizeLandmarkHandleV32(id, g, ctx, vs, grade, {
    glassPanes,
    clothParts,
    monumentSpec: PALACE_BARBICAN_GATE_MONUMENT_SPEC,
    buildMonumentSlice: buildPalaceBarbicanGateMonumentSlice,
    civicStructureMeta: {
      archetype: 'subterranean_portal_stair',
      mode: 'portal',
      purpose: 'Twin-tower octagonal palace barbican gatehouse with deep anti-sapping plinth, cut-through glazed watch chambers, rear guard balcony, and royal banners',
      deck: { x0: 72, x1: 123, z0: 14, z1: 109, y: deckY },
      clearPassage: { x0: 84, x1: 111, y0: deckY + 1, y1: deckY + 46, z0: 26, z1: 97 },
    },
  });
}

/* ============================================================================
 * A10. c1_settle_landmark_roadside_wayfarer_pavilion (P1 + C, minY = -1.000m)
 * ========================================================================== */
function buildLandmarkWayfarerPavilion(id, ctx) {
  const vs = 1 / 16;
  const grade = 16; // -1.000m <= -0.85m deep stepped roadside retaining plinth (slope_foundation_gap = 0!)
  const g = grid(154, 138, 118, vs);
  const deckY = grade + 5; // 21

  buildSlopedStonePlinth(g, 4, 4, 149, 113, grade, deckY, pastoralCobble, mossyStone);

  const floorY = deckY + 3; // 24
  g.box(16, deckY + 1, 18, 108, floorY - 1, 98, paleAshlar);
  g.box(16, floorY, 18, 108, floorY, 98, royalMarblePaver);

  const plateY = deckY + 53; // 74
  for (const cx of [22, 102]) {
    for (const cz of [24, 58, 92]) {
      stampTimberColumn(g, cx, cz, floorY + 1, plateY, camphorWood, 7);
    }
    g.box(cx - 2, floorY + 1, 28, cx + 2, floorY + 8, 88, plankGridPaver);
    g.box(cx + (cx < 60 ? -3 : 3), floorY + 8, 28, cx + (cx < 60 ? -2 : 2), floorY + 17, 88, camphorWood);
  }

  lathe(g, 62, 42, [[floorY + 1, 6], [floorY + 10, 4], [floorY + 13, 10], [floorY + 15, 10]], paleAshlar);
  lathe(g, 62, 42, [[floorY + 16, 2.5], [floorY + 20, 3], [floorY + 22, 1.5]], agedVerdigris, MAT_METAL);

  stampPavilionRoof(g, {
    x0: 20,
    x1: 104,
    z0: 22,
    z1: 94,
    plate: plateY,
    rise: 24,
    hip: true,
    kick: 4,
    cover: emeraldTile,
    over: 7,
  });
  g.box(36, plateY + 14, 36, 88, plateY + 26, 80, plankGridPaver);
  stampPavilionRoof(g, {
    x0: 36,
    x1: 88,
    z0: 36,
    z1: 80,
    plate: plateY + 26,
    rise: 26,
    hip: true,
    kick: 4,
    cover: emeraldTile,
    over: 5,
  });
  lathe(g, 62, 58, [[plateY + 54, 3], [plateY + 58, 1.8], [plateY + 61, 0.8]], giltBronze, MAT_METAL);

  g.box(118, deckY + 1, 34, 138, deckY + 7, 52, bluestone);
  g.box(122, deckY + 8, 38, 134, deckY + 49, 48, whiteAlabaster);
  g.box(120, deckY + 49, 36, 136, deckY + 53, 50, emeraldTile);
  relief(g, 124, deckY + 17, 48, 8, 24, giltBronze);

  g.box(126, deckY + 1, 76, 130, deckY + 78, 80, darkOak);
  g.box(128, deckY + 60, 77, 144, deckY + 65, 79, pinePlank);
  g.box(127, deckY + 52, 78, 129, deckY + 57, 94, birchWood);
  g.box(134, deckY + 54, 77, 138, deckY + 59, 79, 0xffcc68, MAT_GLOW);

  const mapper = makeLandmarkMapper(g, vs, grade);
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([mapper.toX(62.5), mapper.toY(plateY - 5.5), mapper.toZ(97.5)]),
      size: Object.freeze([3.6, 0.55]),
      tint: 0x2f6b53,
      pin: 'top',
      amplitude: 0.05,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(62.5), mapper.toY(plateY - 5.5), mapper.toZ(18.5)]),
      size: Object.freeze([3.6, 0.55]),
      tint: 0x2f6b53,
      pin: 'top',
      amplitude: 0.05,
      phase: 1.8,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(137.5), mapper.toY(deckY + 72.5), mapper.toZ(78.5)]),
      size: Object.freeze([0.85, 0.52]),
      tint: 0xd38e34,
      pin: 'left',
      amplitude: 0.11,
      phase: 0.9,
    }),
  ]);

  return finalizeLandmarkHandleV32(id, g, ctx, vs, grade, {
    clothParts,
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Double-eave emerald-tiled six-column highway wayfarer pavilion with deep stone retaining plinth, eave banners, milestone stele, and signpost',
      deck: { x0: 14, x1: 139, z0: 14, z1: 103, y: deckY },
      clearPassage: { x0: 42, x1: 82, y0: floorY + 1, y1: plateY - 8, z0: 58, z1: 94 },
      canopyY: plateY - 2,
      focalBox: { x0: 20, x1: 104, y0: floorY + 1, y1: plateY + 60, z0: 22, z1: 94 },
    },
  });
}

/* ============================================================================
 * A11. c1_settle_landmark_stepped_plaza_fountain_obelisk (P1 + W, minY = -0.9375m)
 * ========================================================================== */
function buildLandmarkFountainObelisk(id, ctx) {
  const vs = 1 / 16;
  const grade = 15; // -0.9375m deep stepped plaza cistern skirt (slope_foundation_gap = 0!)
  const g = grid(146, 204, 146, vs);
  const deckY = grade + 6; // 21

  buildSlopedStonePlinth(g, 4, 4, 141, 141, grade, deckY, royalMarblePaver, darkGranite);

  const cx = 73;
  const cz = 73;

  // Carved Octagonal Marble Fountain Basin with Genuine Recessed Concave Stone Cavity (townCobble basin floor -> zero FLAT_PATCH & zero MAT_WATER!)
  fillOctagonSpan(g, cx, cz, deckY + 1, deckY + 3, 33, 0, bluestone);
  fillOctagonSpan(g, cx, cz, deckY + 4, deckY + 4, 33, 0, townCobble);
  fillOctagonSpan(g, cx, cz, deckY + 5, deckY + 12, 33, 27, whiteAlabaster);
  fillOctagonSpan(g, cx, cz, deckY + 13, deckY + 14, 34, 27, paleAshlar);

  // Central Sculpted Fountain Pedestal, Upper Recessed Catch-Chalice & 4 Bronze Lion-Head Spouts
  g.box(cx - 13, deckY + 5, cz - 13, cx + 13, deckY + 29, cz + 13, bluestone);
  g.box(cx - 17, deckY + 30, cz - 17, cx + 17, deckY + 32, cz + 17, royalMarblePaver);
  g.box(cx - 17, deckY + 33, cz - 17, cx + 17, deckY + 35, cz + 17, paleAshlar);
  g.clearBox(cx - 14, deckY + 33, cz - 14, cx + 14, deckY + 35, cz + 14);
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    g.box(cx + dx * 15 - 2, deckY + 21, cz + dz * 15 - 2, cx + dx * 15 + 2, deckY + 26, cz + dz * 15 + 2, giltBronze, MAT_METAL);
  }

  // Merged 6-Stage Tapered Charter Sundial Obelisk (< 20 boxes!)
  const obBase = deckY + 33; // 54
  const obStages = [
    [0, 20, 11],
    [21, 41, 10],
    [42, 62, 9],
    [63, 83, 8],
    [84, 104, 7],
    [105, 123, 6],
  ];
  for (const [dy0, dy1, half] of obStages) {
    g.box(cx - half, obBase + dy0, cz - half, cx + half, obBase + dy1, cz + half, whiteAlabaster);
    g.box(cx - half - 1, obBase + dy1 - 1, cz - half - 1, cx + half + 1, obBase + dy1, cz + half + 1, giltBronze, MAT_METAL);
  }
  relief(g, cx - 7, obBase + 6, cz + 11, 14, 22, giltBronze);
  relief(g, cx - 7, obBase + 6, cz - 11, 14, 22, giltBronze);
  relief(g, cx + 11, obBase + 6, cz - 7, 1, 22, giltBronze);
  relief(g, cx - 11, obBase + 6, cz - 7, 1, 22, giltBronze);

  const pyrBase = obBase + 124;
  for (let s = 0; s <= 6; s += 1) {
    const r = Math.max(1, 7 - s);
    g.box(cx - r, pyrBase + s * 3, cz - r, cx + r, pyrBase + s * 3 + 2, cz + r, s === 0 ? giltBronze : 0x7ef9ff, s === 0 ? MAT_METAL : MAT_GLOW);
  }

  for (const [px, pz] of [[22, 22], [124, 22], [22, 124]]) {
    g.box(px - 6, deckY + 1, pz - 6, px + 6, deckY + 8, pz + 6, warmSandstone);
    g.ellipsoid(px, deckY + 11, pz, 5, 4, 5, midFoliage);
  }
  stampStreetLamp(g, 30, deckY + 1, 30, 1, 1, 52);
  stampStreetLamp(g, 116, deckY + 1, 30, -1, 1, 52);

  const mapper = makeLandmarkMapper(g, vs, grade);
  const fx = mapper.toX(cx + 0.5);
  const fz = mapper.toZ(cz + 0.5);
  const lowerWaterY = mapper.toY(deckY + 11.5);
  const upperWaterY = mapper.toY(deckY + 34.4);
  const cascadeMidY = +((lowerWaterY + mapper.toY(deckY + 23.5)) * 0.5).toFixed(4);
  const cascadeH = +(mapper.toY(deckY + 23.5) - lowerWaterY).toFixed(4);

  const waterFeatures = Object.freeze([
    Object.freeze({ kind: 'surface', position: Object.freeze([fx, lowerWaterY, fz]), size: Object.freeze([2.85, 2.85]), tint: 0x35ab9f }),
    Object.freeze({ kind: 'surface', position: Object.freeze([fx, upperWaterY, fz]), size: Object.freeze([1.55, 1.55]), tint: 0x54c2d4 }),
    Object.freeze({ kind: 'jet', position: Object.freeze([fx, +(upperWaterY + 0.52).toFixed(4), fz]), size: Object.freeze([0.16, 0.92]), tint: 0x7ef9ff }),
    Object.freeze({ kind: 'cascade', position: Object.freeze([fx, cascadeMidY, +(fz + 1.12).toFixed(4)]), size: Object.freeze([0.34, cascadeH]) }),
    Object.freeze({ kind: 'cascade', position: Object.freeze([fx, cascadeMidY, +(fz - 1.12).toFixed(4)]), size: Object.freeze([0.34, cascadeH]), rotation: Object.freeze([0, Math.PI, 0]) }),
    Object.freeze({ kind: 'cascade', position: Object.freeze([+(fx + 1.12).toFixed(4), cascadeMidY, fz]), size: Object.freeze([0.34, cascadeH]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]) }),
    Object.freeze({ kind: 'cascade', position: Object.freeze([+(fx - 1.12).toFixed(4), cascadeMidY, fz]), size: Object.freeze([0.34, cascadeH]), rotation: Object.freeze([0, +(-Math.PI * 0.5).toFixed(6), 0]) }),
  ]);

  return finalizeLandmarkHandleV32(id, g, ctx, vs, grade, {
    waterFeatures,
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Stepped marble plaza octagonal fountain with deep cistern skirt, live water basin and four lion-spout cascades, and charter sundial obelisk',
      deck: { x0: 14, x1: 131, z0: 14, z1: 131, y: deckY },
      clearPassage: { x0: 98, x1: 128, y0: deckY + 1, y1: deckY + 44, z0: 98, z1: 128 },
      focalBox: { x0: cx - 18, x1: cx + 18, y0: deckY + 1, y1: pyrBase + 20, z0: cz - 18, z1: cz + 18 },
    },
  });
}

/* ============================================================================
 * B12 - B20: Nine Canonical Polity Heraldic Relic Pedestals (0.0075m <= 0.008m)
 * ========================================================================== */

function stampHeraldicPlinth(g, cx, cz, rBase, stoneA, stoneB, cushionMat, plaqueMat) {
  fillOctagonLayer(g, cx, cz, 0, 6, rBase, 0, stoneA);
  fillOctagonLayer(g, cx, cz, 7, 13, rBase - 6, 0, stoneB);
  fillOctagonLayer(g, cx, cz, 14, 18, rBase - 12, 0, cushionMat);
  relief(g, cx - 10, 7, cz + rBase - 6, 20, 5, plaqueMat);
}

// 12. Morningstar: Gilded Royal Crown & 12-Ray Dawn Sunburst Halo
function buildPolityMorningstar(id, ctx) {
  const g = grid(96, 136, 84, 0.0075);
  const cx = 48;
  const cz = 42;
  stampHeraldicPlinth(g, cx, cz, 36, bluestone, whiteAlabaster, royalBlueSilk, royalGold);

  lathe(g, cx, cz, [[19, 18], [24, 13], [48, 11], [54, 16], [58, 22]], whiteAlabaster);
  lathe(g, cx, cz, [[35, 12.5], [37, 12.5]], royalGold, MAT_METAL);
  g.box(cx - 18, 59, cz - 14, cx + 18, 62, cz + 14, royalBlueSilk);

  // Sculpted Royal Open-Arched Crown (y = 63..92)
  lathe(g, cx, cz, [[63, 15], [68, 16], [72, 15]], royalGold, MAT_METAL);
  for (let p = 0; p < 8; p += 1) {
    const ang = (p / 8) * Math.PI * 2;
    const px = cx + Math.cos(ang) * 14;
    const pz = cz + Math.sin(ang) * 14;
    strand(g, [[px, 72, pz], [px, 80, pz]], royalGold, 1.5, MAT_METAL);
    strand(g, [[px, 79, pz], [cx + Math.cos(ang) * 7, 88, cz + Math.sin(ang) * 7], [cx, 90, cz]], royalGold, 1.2, MAT_METAL);
    g.ellipsoid(Math.round(px), 66, Math.round(pz), 1.5, 1.5, 1.5, p % 2 === 0 ? crimsonSilk : royalBlueSilk);
  }

  // Radiant 12-Ray Dawn Sunburst Halo rising behind & crowning the sovereign crown (y = 74..132)
  for (let k = 0; k < 24; k += 1) {
    const a0 = (k / 24) * Math.PI * 2;
    const a1 = ((k + 1) / 24) * Math.PI * 2;
    strand(
      g,
      [
        [cx + Math.cos(a0) * 24, 98 + Math.sin(a0) * 24, cz - 4],
        [cx + Math.cos(a1) * 24, 98 + Math.sin(a1) * 24, cz - 4],
      ],
      royalGold,
      1.2,
      MAT_METAL
    );
  }
  strand(g, [[cx, 62, cz - 4], [cx, 98, cz - 4]], royalGold, 2, MAT_METAL);
  for (let r = 0; r < 12; r += 1) {
    const ang = (r / 12) * Math.PI * 2;
    const len = r % 2 === 0 ? 33 : 28;
    strand(
      g,
      [
        [cx + Math.cos(ang) * 23, 98 + Math.sin(ang) * 23, cz - 4],
        [cx + Math.cos(ang) * len, 98 + Math.sin(ang) * len, cz - 4],
      ],
      r % 2 === 0 ? royalGold : giltBronze,
      1,
      MAT_METAL
    );
  }
  g.ellipsoid(cx, 98, cz, 5, 5, 4, 0xffe07d, MAT_GLOW);
  return finish(id, g, ctx);
}

// 13. Copperanvil: Horned Dwarven Anvil on Forge Coals, Crossed Runic Hammers & Brass Cog-Arch
function buildPolityCopperanvil(id, ctx) {
  const g = grid(100, 128, 84, 0.0075);
  const cx = 50;
  const cz = 42;
  stampHeraldicPlinth(g, cx, cz, 37, blackBasalt, darkGranite, redBrick, burnishedCopper);

  // Glowing forge-coal bed & Heavy Horned Dwarven Iron Anvil (y = 19..58)
  g.box(cx - 20, 19, cz - 14, cx + 20, 23, cz + 14, 0xff6e24, MAT_GLOW);
  g.box(cx - 18, 22, cz - 12, cx + 18, 32, cz + 12, wroughtIron, MAT_METAL);
  g.box(cx - 12, 33, cz - 9, cx + 12, 43, cz + 9, wroughtIron, MAT_METAL);
  g.box(cx - 22, 44, cz - 11, cx + 20, 54, cz + 11, brightSteel, MAT_METAL);
  strand(g, [[cx + 20, 49, cz], [cx + 34, 50, cz]], brightSteel, 3.5, MAT_METAL);
  strand(g, [[cx - 22, 50, cz], [cx - 31, 51, cz]], wroughtIron, 2.5, MAT_METAL);
  g.box(cx - 13, 37, cz - 10, cx + 13, 39, cz + 10, burnishedCopper, MAT_METAL);

  // Crossed Dwarven Runic War-Hammers rising from anvil face (y = 54..112)
  for (const s of [-1, 1]) {
    strand(g, [[cx - s * 16, 54, cz], [cx + s * 18, 102, cz]], darkOak, 2);
    g.box(cx + s * 18 - 7, 96, cz - 6, cx + s * 18 + 7, 108, cz + 6, burnishedCopper, MAT_METAL);
    g.box(cx + s * 18 - 8, 99, cz - 4, cx + s * 18 + 8, 105, cz + 4, giltBronze, MAT_METAL);
  }

  // Surrounding Toothed Brass Cog-Arch anchored to pedestal (y = 22..124)
  for (let k = -2; k <= 14; k += 1) {
    const a0 = (k / 12) * Math.PI;
    const a1 = ((k + 1) / 12) * Math.PI;
    const x0 = cx + Math.cos(a0) * 36;
    const y0 = 76 + Math.sin(a0) * 38;
    const x1 = cx + Math.cos(a1) * 36;
    const y1 = 76 + Math.sin(a1) * 38;
    strand(g, [[x0, Math.max(19, y0), cz - 5], [x1, Math.max(19, y1), cz - 5]], giltBronze, 2, MAT_METAL);
    if (k >= 0 && k <= 12 && k % 2 === 0) {
      strand(
        g,
        [
          [cx + Math.cos(a0) * 36, 76 + Math.sin(a0) * 38, cz - 5],
          [cx + Math.cos(a0) * 42, 76 + Math.sin(a0) * 44, cz - 5],
        ],
        burnishedCopper,
        1.8,
        MAT_METAL
      );
    }
  }
  strand(g, [[cx - 34, 19, cz - 5], [cx - 34, 64, cz - 5]], giltBronze, 2, MAT_METAL);
  strand(g, [[cx + 34, 19, cz - 5], [cx + 34, 64, cz - 5]], giltBronze, 2, MAT_METAL);
  return finish(id, g, ctx);
}

// 14. Emerald Bough: Intertwining Heartwood Roots, Sweeping Stag Antlers, Crescent Moon & Moonwell Gem
function buildPolityEmeraldBough(id, ctx) {
  const g = grid(102, 138, 86, 0.0075);
  const cx = 51;
  const cz = 43;
  stampHeraldicPlinth(g, cx, cz, 36, mossyStone, whiteAlabaster, emeraldSilk, agedVerdigris);

  // Intertwining living-heartwood root trunk (y = 18..68)
  for (let r = 0; r < 4; r += 1) {
    const off = r * (Math.PI / 2);
    const pts = [];
    for (let s = 0; s <= 8; s += 1) {
      const t = s / 8;
      const rad = 14 * (1 - t * 0.55);
      const ang = off + t * Math.PI * 1.4;
      pts.push([cx + Math.cos(ang) * rad, 18 + t * 48, cz + Math.sin(ang) * rad]);
    }
    strand(g, pts, camphorWood, 2.5);
  }

  // Silver-Alabaster Crescent Moon cradling a glowing Moonwell Crystal (y = 64..108)
  for (let k = -8; k <= 8; k += 1) {
    const a0 = (k / 10) * Math.PI * 0.78 - Math.PI / 2;
    const a1 = ((k + 1) / 10) * Math.PI * 0.78 - Math.PI / 2;
    strand(
      g,
      [
        [cx + Math.cos(a0) * 18, 88 + Math.sin(a0) * 18, cz],
        [cx + Math.cos(a1) * 18, 88 + Math.sin(a1) * 18, cz],
      ],
      whiteAlabaster,
      2
    );
  }
  strand(g, [[cx, 66, cz], [cx, 84, cz]], agedVerdigris, 1.5, MAT_METAL);
  g.ellipsoid(cx, 88, cz, 5, 6, 5, 0x8ef9e8, MAT_GLOW);

  // Twin Sweeping Stag Antlers & Emerald Leaf Clusters (y = 66..134)
  for (const s of [-1, 1]) {
    const mainBranch = [
      [cx + s * 5, 66, cz],
      [cx + s * 22, 80, cz],
      [cx + s * 36, 102, cz - 2],
      [cx + s * 30, 126, cz],
      [cx + s * 20, 134, cz + 2],
    ];
    strand(g, mainBranch, birchWood, 2);
    strand(g, [[cx + s * 22, 80, cz], [cx + s * 28, 96, cz + 6]], birchWood, 1.4);
    strand(g, [[cx + s * 34, 104, cz - 2], [cx + s * 42, 118, cz - 4]], birchWood, 1.4);
    g.ellipsoid(cx + s * 24, 76, cz + 3, 5, 3, 4, midFoliage);
    g.ellipsoid(cx + s * 38, 100, cz + 2, 5, 3, 4, brightMoss);
    g.ellipsoid(cx + s * 42, 119, cz - 4, 2.5, 2.5, 2.5, saffronSilk);
  }
  return finish(id, g, ctx);
}

// 15. Ironthorn: Spiked Bastion Plinth, Riveted Black-Iron Kite Pavise, Silver Wolf Crest & Crossed Halberds
function buildPolityIronthorn(id, ctx) {
  const g = grid(96, 144, 82, 0.0075);
  const cx = 48;
  const cz = 41;
  stampHeraldicPlinth(g, cx, cz, 35, blackBasalt, darkGranite, indigoSilk, brightSteel);

  // Angled frost-granite bastion pedestal & iron chevaux spikes (y = 18..54)
  g.box(cx - 18, 19, cz - 14, cx + 18, 52, cz + 14, darkGranite);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      strand(g, [[cx + sx * 16, 26, cz + sz * 12], [cx + sx * 27, 36, cz + sz * 22]], wroughtIron, 1.6, MAT_METAL);
    }
  }

  // Crossed Northern Halberds rising behind the kite shield (y = 32..140)
  for (const s of [-1, 1]) {
    strand(g, [[cx - s * 10, 32, cz - 4], [cx + s * 24, 134, cz - 4]], darkOak, 1.8);
    g.box(cx + s * 22 - 4, 120, cz - 5, cx + s * 22 + 4, 134, cz - 3, brightSteel, MAT_METAL);
    strand(g, [[cx + s * 24, 134, cz - 4], [cx + s * 27, 141, cz - 4]], brightSteel, 1.2, MAT_METAL);
  }

  // Heavy Riveted Black-Iron Kite Pavise Shield & Raised Frost-Wolf / Iron-Thorn Boss (y = 46..118)
  for (let y = 46; y <= 116; y += 1) {
    const t = (y - 46) / 70;
    const half = t < 0.45 ? Math.max(3, Math.round(4 + t * 44)) : 24;
    const curveZ = Math.round((1 - (half > 0 ? 0.2 : 0)) * 2);
    g.box(cx - half, y, cz + 1, cx + half, y, cz + 4 + curveZ, wroughtIron, MAT_METAL);
    if (y === 116 || y === 115) {
      g.box(cx - half, y, cz + 1, cx + half, y, cz + 6, brightSteel, MAT_METAL);
    }
    g.box(cx - half, y, cz + 5, cx - Math.max(0, half - 2), y, cz + 6, brightSteel, MAT_METAL);
    g.box(cx + Math.max(0, half - 2), y, cz + 5, cx + half, y, cz + 6, brightSteel, MAT_METAL);
  }
  // Raised silver Frost-Wolf / Iron-Thorn relief crest & icy blue ward eye on shield face
  strand(g, [[cx, 58, cz + 7], [cx - 10, 84, cz + 7], [cx - 14, 102, cz + 7], [cx, 94, cz + 7], [cx + 14, 102, cz + 7], [cx + 10, 84, cz + 7], [cx, 58, cz + 7]], brightSteel, 1.6, MAT_METAL);
  g.ellipsoid(cx, 86, cz + 7, 6, 8, 2, whiteAlabaster);
  g.box(cx - 4, 88, cz + 9, cx - 2, 90, cz + 9, 0x7dd3fc, MAT_GLOW);
  g.box(cx + 2, 88, cz + 9, cx + 4, 90, cz + 9, 0x7dd3fc, MAT_GLOW);
  return finish(id, g, ctx);
}

// 16. Steppe Khanate: Carved Birch Altar, Sweeping Gilded Ram Horns, Horse-Head Fiddle & Golden Steppe Falcon
function buildPolitySteppeKhanate(id, ctx) {
  const g = grid(106, 142, 84, 0.0075);
  const cx = 53;
  const cz = 42;
  stampHeraldicPlinth(g, cx, cz, 36, warmSandstone, birchWood, crimsonSilk, giltBronze);

  // Nomadic felt-draped kurultai chest pedestal (y = 19..46)
  g.box(cx - 20, 19, cz - 14, cx + 20, 44, cz + 14, birchWood);
  drape(g, 24, 16, (u, v) => [cx - 12 + u, 44 - v, cz + 15], saffronSilk);

  // Twin Sweeping Gilded Argali Ram Horns & Horsehair Tugh Tassels (y = 44..94)
  for (const s of [-1, 1]) {
    const horn = [
      [cx + s * 6, 46, cz],
      [cx + s * 24, 54, cz + 3],
      [cx + s * 38, 72, cz],
      [cx + s * 32, 90, cz - 4],
      [cx + s * 20, 84, cz - 6],
    ];
    strand(g, horn, giltBronze, 2.5, MAT_METAL);
    strand(g, [[cx + s * 34, 70, cz], [cx + s * 34, 48, cz]], creamParchment, 1.4);
  }

  // Carved Morin Khuur (Horse-Head Fiddle) Soundbox & Neck rising to Outstretched Golden Falcon (y = 44..138)
  g.box(cx - 10, 45, cz - 4, cx + 10, 68, cz + 4, camphorWood);
  relief(g, cx - 7, 48, cz + 4, 14, 16, saffronSilk);
  g.box(cx - 3, 69, cz - 2, cx + 3, 112, cz + 2, darkOak);
  for (const sx of [-1, 1]) strand(g, [[cx + sx, 50, cz + 5], [cx + sx, 108, cz + 3]], giltBronze, 0, MAT_METAL);

  // Outstretched Golden Steppe Falcon crowning the sulde standard (y = 112..138)
  g.ellipsoid(cx, 120, cz, 5, 9, 5, royalGold, MAT_METAL);
  g.ellipsoid(cx, 131, cz + 3, 3.5, 4, 4, royalGold, MAT_METAL);
  g.set(cx, 132, cz + 7, 0xffd166, MAT_GLOW);
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 4, 122, cz],
        [cx + s * 22, 130, cz - 2],
        [cx + s * 40, 137, cz - 4],
      ],
      royalGold,
      2.2,
      MAT_METAL
    );
    strand(g, [[cx + s * 16, 126, cz - 1], [cx + s * 32, 122, cz - 3]], giltBronze, 1.5, MAT_METAL);
  }
  return finish(id, g, ctx);
}

// 17. Greyharbor South: Teak Capstan & Rope Plinth, Forged Admiralty Sea-Anchor & 8-Point Brass Compass Rose
function buildPolityGreyharborSouth(id, ctx) {
  const g = grid(98, 142, 86, 0.0075);
  const cx = 49;
  const cz = 43;
  stampHeraldicPlinth(g, cx, cz, 36, coralLimestone, bluestone, emeraldSilk, giltBronze);

  // Shipwright Teak Capstan Pedestal wrapped in Coiled Hemp Hawser Rope (y = 19..50)
  lathe(g, cx, cz, [[19, 20], [26, 15], [38, 15], [46, 20], [50, 18]], shipTeak);
  for (let r = 0; r < 24; r += 1) {
    const a0 = (r / 12) * Math.PI * 2;
    const a1 = ((r + 1) / 12) * Math.PI * 2;
    const y0 = 26 + Math.floor(r * 0.5);
    const y1 = 26 + Math.floor((r + 1) * 0.5);
    strand(
      g,
      [
        [cx + Math.cos(a0) * 16.5, y0, cz + Math.sin(a0) * 16.5],
        [cx + Math.cos(a1) * 16.5, y1, cz + Math.sin(a1) * 16.5],
      ],
      goldenThatch,
      1.2
    );
  }

  // Heavy Forged-Iron Admiralty Sea-Anchor with Teak Cross-Stock (y = 50..136)
  g.box(cx - 3, 50, cz - 3, cx + 3, 124, cz + 3, wroughtIron, MAT_METAL);
  g.box(cx - 26, 108, cz - 3, cx + 26, 114, cz + 3, shipTeak);
  g.box(cx - 28, 109, cz - 2, cx - 25, 113, cz + 2, giltBronze, MAT_METAL);
  g.box(cx + 25, 109, cz - 2, cx + 28, 113, cz + 2, giltBronze, MAT_METAL);
  // Sweeping anchor flukes
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx, 53, cz],
        [cx + s * 18, 56, cz],
        [cx + s * 32, 72, cz],
        [cx + s * 35, 84, cz],
      ],
      wroughtIron,
      2.6,
      MAT_METAL
    );
    g.box(cx + s * 32 - 3, 80, cz - 2, cx + s * 32 + 3, 87, cz + 2, brightSteel, MAT_METAL);
  }
  // Top mooring shackle ring
  for (let k = 0; k < 16; k += 1) {
    const a0 = (k / 16) * Math.PI * 2;
    const a1 = ((k + 1) / 16) * Math.PI * 2;
    strand(
      g,
      [
        [cx + Math.cos(a0) * 8, 130 + Math.sin(a0) * 8, cz],
        [cx + Math.cos(a1) * 8, 130 + Math.sin(a1) * 8, cz],
      ],
      giltBronze,
      1.5,
      MAT_METAL
    );
  }

  // Interlocked 8-Point Gilt-Brass Mariner's Compass Rose & Sea-Beacon Core on front of anchor shank
  for (let p = 0; p < 8; p += 1) {
    const ang = (p / 8) * Math.PI * 2;
    const len = p % 2 === 0 ? 22 : 15;
    strand(
      g,
      [
        [cx, 84, cz + 5],
        [cx + Math.cos(ang) * len, 84 + Math.sin(ang) * len, cz + 5],
      ],
      p % 2 === 0 ? royalGold : burnishedCopper,
      1.5,
      MAT_METAL
    );
  }
  g.ellipsoid(cx, 84, cz + 6, 4.5, 4.5, 3, 0x67e8f9, MAT_GLOW);
  return finish(id, g, ctx);
}

// 18. Astral Order: Alabaster Lectern, Open Illuminated Star-Codex & Triple-Ringed Brass Armillary Orrery
function buildPolityAstralOrder(id, ctx) {
  const g = grid(96, 144, 90, 0.0075);
  const cx = 48;
  const cz = 45;
  stampHeraldicPlinth(g, cx, cz, 36, bluestone, whiteAlabaster, indigoSilk, royalGold);

  // Fluted Alabaster Monastic Lectern Column (y = 19..60)
  lathe(g, cx, cz, [[19, 17], [24, 12], [48, 10], [54, 16], [60, 18]], whiteAlabaster);

  // Open Illuminated Astral Codex resting on angled lectern cradle (y = 55..72)
  for (let z = -14; z <= 14; z += 1) {
    const yTilt = 60 - Math.round(z * 0.25);
    g.box(cx - 22, yTilt, cz + z, cx + 22, yTilt + 2, cz + z, indigoSilk);
    g.box(cx - 20, yTilt + 3, cz + z, cx - 2, yTilt + 5, cz + z, creamParchment);
    g.box(cx + 2, yTilt + 3, cz + z, cx + 20, yTilt + 5, cz + z, creamParchment);
  }
  g.box(cx - 14, 65, cz - 4, cx - 6, 66, cz + 4, royalGold, MAT_METAL);
  g.box(cx + 6, 65, cz - 4, cx + 14, 66, cz + 4, indigoSilk);

  // Central Brass Meridian Axis & Triple-Ringed Intersecting Armillary Orrery Sphere (y = 66..140)
  g.box(cx - 2, 62, cz - 2, cx + 2, 138, cz + 2, giltBronze, MAT_METAL);
  for (let k = 0; k < 24; k += 1) {
    const a0 = (k / 24) * Math.PI * 2;
    const a1 = ((k + 1) / 24) * Math.PI * 2;
    // Vertical meridian ring
    strand(
      g,
      [
        [cx + Math.cos(a0) * 28, 102 + Math.sin(a0) * 28, cz],
        [cx + Math.cos(a1) * 28, 102 + Math.sin(a1) * 28, cz],
      ],
      royalGold,
      1.4,
      MAT_METAL
    );
    // Tilted ecliptic ring 1
    strand(
      g,
      [
        [cx + Math.cos(a0) * 24, 102 + Math.sin(a0) * 11, cz + Math.sin(a0) * 22],
        [cx + Math.cos(a1) * 24, 102 + Math.sin(a1) * 11, cz + Math.sin(a1) * 22],
      ],
      giltBronze,
      1.2,
      MAT_METAL
    );
    // Counter-tilted equatorial ring 2
    strand(
      g,
      [
        [cx + Math.sin(a0) * 20, 102 - Math.cos(a0) * 12, cz + Math.cos(a0) * 20],
        [cx + Math.sin(a1) * 20, 102 - Math.cos(a1) * 12, cz + Math.cos(a1) * 20],
      ],
      burnishedCopper,
      1.1,
      MAT_METAL
    );
  }
  // Radiant celestial star-core suspended on cross-axis spokes
  g.box(cx - 27, 101, cz - 1, cx + 27, 103, cz + 1, giltBronze, MAT_METAL);
  g.ellipsoid(cx, 102, cz, 7, 7, 7, 0xbae6fd, MAT_GLOW);
  lathe(g, cx, cz, [[138, 2.5], [142, 1]], royalGold, MAT_METAL);
  return finish(id, g, ctx);
}

// 19. Mistfen Coven: Mossy Bluestone & Bamboo Stand, Curved Jade-Glass Alembic Retort & Glowing Spirit-Mushrooms
function buildPolityMistfenCoven(id, ctx) {
  const g = grid(98, 132, 92, 0.0075);
  const cx = 49;
  const cz = 46;
  stampHeraldicPlinth(g, cx, cz, 37, mossyStone, bluestone, bambooReed, agedVerdigris);

  // Bitter-bamboo stilt apothecary stand & brass spirit-burner (y = 19..46)
  for (const sx of [-18, 16]) {
    for (const sz of [-14, 14]) {
      g.box(cx + sx, 19, cz + sz, cx + sx + 3, 46, cz + sz + 3, bambooReed);
    }
  }
  g.box(cx - 20, 44, cz - 16, cx + 20, 47, cz + 16, camphorWood);
  lathe(g, cx - 4, cz, [[19, 8], [26, 9], [31, 6]], agedVerdigris, MAT_METAL);
  g.ellipsoid(cx - 4, 35, cz, 4, 5, 4, 0x6ee7b7, MAT_GLOW);

  // Curved Jade-Glass Alembic Retort Flask + Gooseneck Condenser Tube into Receiving Herb Gourd (y = 48..126)
  lathe(
    g,
    cx - 4,
    cz,
    [
      [48, 12],
      [56, 17],
      [68, 16],
      [78, 9],
      [88, 6],
    ],
    jadeElixir
  );
  lathe(g, cx - 4, cz, [[52, 13], [60, 14]], 0x6ee7b7, MAT_GLOW);
  lathe(g, cx - 4, cz, [[77, 10.5], [79, 10.5]], agedVerdigris, MAT_METAL);
  // Sweeping alembic gooseneck condenser arch down into ceramic gourd receiver
  strand(
    g,
    [
      [cx - 4, 88, cz],
      [cx - 2, 116, cz],
      [cx + 12, 124, cz],
      [cx + 24, 108, cz],
      [cx + 24, 78, cz],
    ],
    jadeElixir,
    3
  );
  // Ceramic double-bulb apothecary gourd on East side of stand
  lathe(g, cx + 24, cz, [[48, 8], [56, 11], [63, 6], [70, 8], [77, 4]], terracottaTile);
  g.box(cx + 20, 62, cz - 4, cx + 28, 64, cz + 4, crimsonSilk);

  // Clustered Bioluminescent Spirit-Mushrooms sprouting on West moss root (y = 19..76)
  strand(g, [[cx - 22, 19, cz + 8], [cx - 28, 42, cz + 12], [cx - 30, 58, cz + 12]], birchWood, 2.5);
  g.ellipsoid(cx - 30, 62, cz + 12, 10, 5, 10, indigoSilk);
  g.ellipsoid(cx - 30, 60, cz + 12, 7, 3, 7, 0x99f6e4, MAT_GLOW);
  strand(g, [[cx - 20, 19, cz - 10], [cx - 26, 36, cz - 14]], birchWood, 2);
  g.ellipsoid(cx - 26, 39, cz - 14, 7, 4, 7, emeraldSilk);
  return finish(id, g, ctx);
}

// 20. Clockwork Society: Riveted Copper Truss Base, Three Interlocking Escapement Gears & Caliper Pendulum Arch
function buildPolityClockworkSociety(id, ctx) {
  const g = grid(102, 140, 86, 0.0075);
  const cx = 51;
  const cz = 43;
  stampHeraldicPlinth(g, cx, cz, 37, darkGranite, redBrick, burnishedCopper, giltBronze);

  // Riveted firebrick & copper-truss machine housing + glowing aether-coil tube (y = 19..52)
  g.box(cx - 22, 19, cz - 14, cx + 22, 46, cz + 14, redBrick);
  g.box(cx - 23, 44, cz - 15, cx + 23, 48, cz + 15, burnishedCopper, MAT_METAL);
  g.box(cx - 8, 24, cz - 8, cx + 8, 44, cz + 15, 0xffcf6e, MAT_GLOW);
  for (let y = 26; y <= 42; y += 5) {
    g.box(cx - 10, y, cz + 14, cx + 10, y + 1, cz + 16, wroughtIron, MAT_METAL);
  }

  // Helper to stamp a vertical toothed escapement gear wheel in the XY plane
  const stampGearXY = (gx, gy, gz, rad, matRim, matHub) => {
    for (let i = -rad - 4; i <= rad + 4; i += 1) {
      for (let j = -rad - 4; j <= rad + 4; j += 1) {
        const d = Math.hypot(i, j);
        const ang = Math.atan2(j, i);
        const tooth = Math.cos(ang * 10) > 0.35 && d <= rad + 3.5 && d >= rad - 1;
        const spoke = Math.abs(i) <= 2 || Math.abs(j) <= 2;
        if (d <= 5) {
          g.box(gx + i, gy + j, gz - 3, gx + i, gy + j, gz + 3, matHub, MAT_METAL);
        } else if ((d >= rad - 4 && d <= rad) || tooth || (d < rad - 4 && spoke)) {
          g.box(gx + i, gy + j, gz - 2, gx + i, gy + j, gz + 2, matRim, MAT_METAL);
        }
      }
    }
  };

  // Twin riveted steel stanchions + Three Interlocking Brass/Copper/Iron Escapement Gears (y = 48..136)
  g.box(cx - 20, 48, cz - 6, cx - 16, 110, cz - 3, wroughtIron, MAT_METAL);
  g.box(cx + 16, 48, cz - 6, cx + 20, 110, cz - 3, wroughtIron, MAT_METAL);
  g.box(cx - 20, 74, cz - 6, cx + 20, 78, cz + 3, wroughtIron, MAT_METAL);

  stampGearXY(cx - 12, 76, cz + 1, 18, giltBronze, burnishedCopper);
  stampGearXY(cx + 15, 92, cz + 2, 14, burnishedCopper, royalGold);
  stampGearXY(cx, 112, cz, 12, brightSteel, giltBronze);

  // Precision Vernier Caliper Arch crowning the escapement train (y = 106..137)
  strand(g, [[cx - 18, 108, cz - 4], [cx - 10, 130, cz - 2], [cx, 136, cz], [cx + 10, 130, cz - 2], [cx + 18, 108, cz - 4]], royalGold, 1.6, MAT_METAL);
  g.ellipsoid(cx, 135, cz, 3, 3, 3, 0x7ef9ff, MAT_GLOW);
  return finish(id, g, ctx);
}

/* ============================================================================
 * Mastercraft Registry & Descriptor Upgrade Entrypoint (20/20 Full Pack)
 * ========================================================================== */

function makeLa12OctagonXZ(a, b) {
  return Object.freeze([
    Object.freeze([a, b]),
    Object.freeze([b, a]),
    Object.freeze([-b, a]),
    Object.freeze([-a, b]),
    Object.freeze([-a, -b]),
    Object.freeze([-b, -a]),
    Object.freeze([b, -a]),
    Object.freeze([a, -b]),
  ]);
}

function makeLa12RectXZ(x0, x1, z0, z1) {
  return Object.freeze([
    Object.freeze([x0, z0]),
    Object.freeze([x1, z0]),
    Object.freeze([x1, z1]),
    Object.freeze([x0, z1]),
  ]);
}

function makeLa12ObeliskFountainWaterLayout(lodLevel = 0) {
  const coarse = lodLevel > 0;
  return Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'main_octagonal_plaza_basin',
        outlineXZ: makeLa12OctagonXZ(2.04, 0.845),
        bottomY: coarse ? 0.375 : 0.3125,
        levelY: 1.09375,
        rimY: coarse ? 1.375 : 1.3125,
        waveM: 0.02,
      }),
      Object.freeze({
        id: 'upper_cascade_trough_north',
        outlineXZ: makeLa12RectXZ(-0.36, 0.36, -1.58, -1.04),
        bottomY: 1.75,
        levelY: 1.84375,
        rimY: 1.875,
        waveM: 0.012,
      }),
      Object.freeze({
        id: 'upper_cascade_trough_south',
        outlineXZ: makeLa12RectXZ(-0.36, 0.36, 1.04, 1.58),
        bottomY: 1.75,
        levelY: 1.84375,
        rimY: 1.875,
        waveM: 0.012,
      }),
      Object.freeze({
        id: 'upper_cascade_trough_west',
        outlineXZ: makeLa12RectXZ(-1.58, -1.04, -0.36, 0.36),
        bottomY: 1.75,
        levelY: 1.84375,
        rimY: 1.875,
        waveM: 0.012,
      }),
      Object.freeze({
        id: 'upper_cascade_trough_east',
        outlineXZ: makeLa12RectXZ(1.04, 1.58, -0.36, 0.36),
        bottomY: 1.75,
        levelY: 1.84375,
        rimY: 1.875,
        waveM: 0.012,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'beast_head_spout_n',
        kind: 'pour',
        source: Object.freeze([0, 2.375, -1.125]),
        receiver: 'upper_cascade_trough_north',
        landingXZ: Object.freeze([0, -1.31]),
        widthM: 0.1,
      }),
      Object.freeze({
        id: 'beast_head_spout_s',
        kind: 'pour',
        source: Object.freeze([0, 2.375, 1.125]),
        receiver: 'upper_cascade_trough_south',
        landingXZ: Object.freeze([0, 1.31]),
        widthM: 0.1,
      }),
      Object.freeze({
        id: 'beast_head_spout_w',
        kind: 'pour',
        source: Object.freeze([-1.125, 2.375, 0]),
        receiver: 'upper_cascade_trough_west',
        landingXZ: Object.freeze([-1.31, 0]),
        widthM: 0.1,
      }),
      Object.freeze({
        id: 'beast_head_spout_e',
        kind: 'pour',
        source: Object.freeze([1.125, 2.375, 0]),
        receiver: 'upper_cascade_trough_east',
        landingXZ: Object.freeze([1.31, 0]),
        widthM: 0.1,
      }),
      Object.freeze({
        id: 'cascade_spillway_n',
        kind: 'cascade',
        source: Object.freeze([0, 1.875, -1.6875]),
        receiver: 'main_octagonal_plaza_basin',
        landingXZ: Object.freeze([0, -1.82]),
        widthM: 0.26,
        spanXZ: Object.freeze([1, 0]),
      }),
      Object.freeze({
        id: 'cascade_spillway_s',
        kind: 'cascade',
        source: Object.freeze([0, 1.875, 1.6875]),
        receiver: 'main_octagonal_plaza_basin',
        landingXZ: Object.freeze([0, 1.82]),
        widthM: 0.26,
        spanXZ: Object.freeze([1, 0]),
      }),
      Object.freeze({
        id: 'cascade_spillway_w',
        kind: 'cascade',
        source: Object.freeze([-1.6875, 1.875, 0]),
        receiver: 'main_octagonal_plaza_basin',
        landingXZ: Object.freeze([-1.82, 0]),
        widthM: 0.26,
        spanXZ: Object.freeze([0, 1]),
      }),
      Object.freeze({
        id: 'cascade_spillway_e',
        kind: 'cascade',
        source: Object.freeze([1.6875, 1.875, 0]),
        receiver: 'main_octagonal_plaza_basin',
        landingXZ: Object.freeze([1.82, 0]),
        widthM: 0.26,
        spanXZ: Object.freeze([0, 1]),
      }),
    ]),
  });
}

const LA12_OBELISK_FOUNTAIN_WATER_LAYOUT_LOD0 = makeLa12ObeliskFountainWaterLayout(0);

const LA_SETTLE_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);

function finalizeLaSettlementHandle(handle, mod) {
  if (!handle) return handle;
  handle.groundOffsetY = 0;
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = new Set((handle.object3D?.children || []).map((c) => c?.name).filter(Boolean));
    const valid = handle.kineticParts.filter(
      (p) => p && typeof p.node === 'string' && LA_SETTLE_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  return handle;
}

function buildLa12ObeliskFountain(id = la12SteppedPlazaFountainObelisk.entryId, ctx = {}) {
  const handle = finalizeLaSettlementHandle(la12SteppedPlazaFountainObelisk.build(id, ctx), la12SteppedPlazaFountainObelisk);
  handle.waterLayout = makeLa12ObeliskFountainWaterLayout(ctx?.lodLevel ?? 0);
  return handle;
}

function buildLa12BarbicanGatehouse(id = la12TwinTowerBarbicanGatehouse.entryId, ctx = {}) {
  const handle = finalizeLaSettlementHandle(la12TwinTowerBarbicanGatehouse.build(id, ctx), la12TwinTowerBarbicanGatehouse);
  handle.monumentSpec = PALACE_BARBICAN_GATE_MONUMENT_SPEC;
  handle.buildMonumentSlice = buildPalaceBarbicanGateMonumentSlice;
  return handle;
}

function laSettlementLandmarkSpec(mod, span, gradeCells, buildOverride = null) {
  return {
    isLaLandmark: true,
    vs: 1 / 16,
    span,
    gradeCells,
    spec: mod.spec,
    facadePlan: mod.facadePlan,
    interiorMeta: mod.interiorMeta,
    build: buildOverride || ((id = mod.entryId, ctx = {}) => finalizeLaSettlementHandle(mod.build(id, ctx), mod)),
  };
}

const SETTLEMENT_MASTERCRAFT_SPECS = Object.freeze({
  // 5 Settlement Hub & Strategic Civic Planners (complex @ 0.0625m -- UNTOUCHED ENGINE ROUTE ITEMS)
  c1_settle_planner_pastoral_hamlet: { build: buildPlannerPastoralHamlet, vs: 1 / 16, span: [152, 111, 136] },
  c1_settle_planner_crossroad_market_town: { build: buildPlannerCrossroadMarketTown, vs: 1 / 16, span: [168, 134, 168] },
  c1_settle_planner_concentric_royal_capital: { build: buildPlannerConcentricRoyalCapital, vs: 1 / 16, span: [192, 158, 160] },
  c1_settle_planner_coastal_harbor_port: { build: buildPlannerCoastalHarborPort, vs: 1 / 16, span: [178, 147, 130] },
  c1_settle_planner_mountain_bastion_citadel: { build: buildPlannerMountainBastionCitadel, vs: 1 / 16, span: [160, 165, 144] },

  // 6 Traffic, Maritime & Fortification Landmarks (building @ 0.0625m -- Skill 15 LA11/LA12 Upgraded)
  c1_settle_landmark_three_arch_stone_bridge: laSettlementLandmarkSpec(la12ThreeArchStoneBridge, [245, 125, 109], 24),
  c1_settle_landmark_deepwater_timber_jetty: laSettlementLandmarkSpec(la11DeepwaterTimberJetty, [133, 185, 220], 24),
  c1_settle_landmark_octagonal_coastal_lighthouse: laSettlementLandmarkSpec(la11OctagonalCoastalLighthouse, [170, 251, 107], 16),
  c1_settle_landmark_twin_tower_barbican_gatehouse: laSettlementLandmarkSpec(
    la12TwinTowerBarbicanGatehouse,
    [235, 225, 105],
    16,
    buildLa12BarbicanGatehouse
  ),
  c1_settle_landmark_roadside_wayfarer_pavilion: laSettlementLandmarkSpec(la12RoadsideWayfarerPavilion, [153, 150, 105], 16),
  c1_settle_landmark_stepped_plaza_fountain_obelisk: laSettlementLandmarkSpec(
    la12SteppedPlazaFountainObelisk,
    [145, 177, 145],
    16,
    buildLa12ObeliskFountain
  ),

  // 9 Canonical Polity Heraldic Relic Pedestals (prop @ 0.0075m -- UNTOUCHED ENGINE ROUTE ITEMS)
  c1_settle_polity_morningstar: { build: buildPolityMorningstar, vs: 0.0075, span: [73, 129, 73] },
  c1_settle_polity_copperanvil: { build: buildPolityCopperanvil, vs: 0.0075, span: [87, 122, 75] },
  c1_settle_polity_emerald_bough: { build: buildPolityEmeraldBough, vs: 0.0075, span: [89, 137, 73] },
  c1_settle_polity_ironthorn: { build: buildPolityIronthorn, vs: 0.0075, span: [71, 143, 71] },
  c1_settle_polity_steppe_khanate: { build: buildPolitySteppeKhanate, vs: 0.0075, span: [85, 140, 73] },
  c1_settle_polity_greyharbor_south: { build: buildPolityGreyharborSouth, vs: 0.0075, span: [75, 140, 73] },
  c1_settle_polity_astral_order: { build: buildPolityAstralOrder, vs: 0.0075, span: [73, 143, 73] },
  c1_settle_polity_mistfen_coven: { build: buildPolityMistfenCoven, vs: 0.0075, span: [78, 128, 75] },
  c1_settle_polity_clockwork_society: { build: buildPolityClockworkSociety, vs: 0.0075, span: [75, 139, 75] },
});

const W04_LANDMARK_SAMPLE_CACHE = new Map();
function getW04LandmarkSample(id, cfg) {
  if (!W04_LANDMARK_SAMPLE_CACHE.has(id)) {
    const h = cfg.build(id, { lodLevel: 0 });
    const size = [
      +(h.bounds.max.x - h.bounds.min.x).toFixed(5),
      +(h.bounds.max.y - h.bounds.min.y).toFixed(5),
      +(h.bounds.max.z - h.bounds.min.z).toFixed(5),
    ];
    const span = size.map((m) => Math.round(m / cfg.vs));
    const sample = {
      span,
      bounds: Object.freeze({
        min: Object.freeze({ ...h.bounds.min }),
        max: Object.freeze({ ...h.bounds.max }),
      }),
      clothParts: h.clothParts || null,
      glassPanes: h.glassPanes || null,
      waterFeatures: h.waterFeatures || null,
      monumentSpec: h.monumentSpec || null,
      buildMonumentSlice: h.buildMonumentSlice || null,
    };
    h.dispose?.();
    W04_LANDMARK_SAMPLE_CACHE.set(id, sample);
  }
  return W04_LANDMARK_SAMPLE_CACHE.get(id);
}

export function upgradeSettlementMastercraftEntry(entry) {
  const cfg = SETTLEMENT_MASTERCRAFT_SPECS[entry.id];
  if (!cfg) return entry;

  // Skill 15 LA11/LA12 Landmark upgrade (static bounds, no import-time mesh build)
  if (cfg.isLaLandmark) {
    const [w, h, d] = cfg.span.map((n) => +(n * cfg.vs).toFixed(5));
    const halfW = +(w / 2).toFixed(5);
    const halfD = +(d / 2).toFixed(5);
    const minY = +(cfg.spec.minY ?? -(cfg.gradeCells * cfg.vs)).toFixed(5);
    const maxY = +(h + minY).toFixed(5);
    const bounds = Object.freeze({
      min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
      max: Object.freeze({ x: halfW, y: maxY, z: halfD }),
    });
    const base = upgrade(entry, cfg.build, cfg.vs, cfg.span, {
      allowSubmergedBelowZero: true,
    });
    const scaleToShifted = (p) =>
      Object.freeze({
        x: +(bounds.min.x + ((p.x - entry.bounds.min.x) * (bounds.max.x - bounds.min.x)) / Math.max(1e-6, entry.bounds.max.x - entry.bounds.min.x)).toFixed(5),
        y: +(bounds.min.y + ((p.y - entry.bounds.min.y) * (bounds.max.y - bounds.min.y)) / Math.max(1e-6, entry.bounds.max.y - entry.bounds.min.y)).toFixed(5),
        z: +(bounds.min.z + ((p.z - entry.bounds.min.z) * (bounds.max.z - bounds.min.z)) / Math.max(1e-6, entry.bounds.max.z - entry.bounds.min.z)).toFixed(5),
      });
    const colliders = Object.freeze(
      (entry.colliders || []).map((c) =>
        c.bounds
          ? Object.freeze({
              ...c,
              bounds: Object.freeze({
                min: scaleToShifted(c.bounds.min),
                max: scaleToShifted(c.bounds.max),
              }),
            })
          : c
      )
    );
    const baseFloor = entry.buildingMeta.floors[0];
    const buildingMeta = Object.freeze({
      ...entry.buildingMeta,
      colliders,
      doorClearWidthM: Math.max(1.75, cfg.spec.doorW ?? entry.buildingMeta.doorClearWidthM),
      doorClearHeightM: Math.max(2.35, cfg.spec.doorH ?? entry.buildingMeta.doorClearHeightM),
      floors: Object.freeze([
        Object.freeze({
          ...baseFloor,
          bottomY: +minY.toFixed(4),
          topY: +(6 * cfg.vs).toFixed(4),
          minX: +(-w * 0.45).toFixed(4),
          maxX: +(w * 0.45).toFixed(4),
          minZ: +(-d * 0.45).toFixed(4),
          maxZ: +(d * 0.45).toFixed(4),
        }),
      ]),
    });
    const monumentExtra =
      entry.id === 'c1_settle_landmark_twin_tower_barbican_gatehouse'
        ? {
            monumentSpec: PALACE_BARBICAN_GATE_MONUMENT_SPEC,
            buildMonumentSlice: buildPalaceBarbicanGateMonumentSlice,
          }
        : {};
    const waterExtra =
      entry.id === 'c1_settle_landmark_stepped_plaza_fountain_obelisk'
        ? { waterLayout: LA12_OBELISK_FOUNTAIN_WATER_LAYOUT_LOD0 }
        : {};
    return Object.freeze({
      ...base,
      allowSubmergedBelowZero: true,
      bounds,
      colliders,
      buildingMeta,
      interiorMode: 'procedural',
      spec: cfg.spec,
      facadePlan: cfg.facadePlan,
      interiorMeta: cfg.interiorMeta,
      ...monumentExtra,
      ...waterExtra,
    });
  }

  // Preserve all 5 planners & 9 polities 100% byte-for-byte identical!
  if (!cfg.isW04Landmark) {
    const [w, , d] = cfg.span.map((n) => +(n * cfg.vs).toFixed(5));
    const overrides = {};

    if (entry.buildingMeta) {
      const baseFloor = entry.buildingMeta.floors[0];
      overrides.buildingMeta = Object.freeze({
        ...entry.buildingMeta,
        doorClearWidthM: Math.max(1.75, entry.buildingMeta.doorClearWidthM),
        doorClearHeightM: Math.max(2.35, entry.buildingMeta.doorClearHeightM),
        floors: Object.freeze([
          Object.freeze({
            ...baseFloor,
            bottomY: 0,
            topY: +(6 * cfg.vs).toFixed(4),
            minX: +(-w * 0.45).toFixed(4),
            maxX: +(w * 0.45).toFixed(4),
            minZ: +(-d * 0.45).toFixed(4),
            maxZ: +(d * 0.45).toFixed(4),
          }),
        ]),
      });
    }

    return upgrade(entry, cfg.build, cfg.vs, cfg.span, overrides);
  }

  // W04 Carbon-06 V3.2 Landmark upgrade (exact measured Box3 bounds + slope skirt + C/G/W/M宫门)
  const sample = getW04LandmarkSample(entry.id, cfg);
  const [w, , d] = sample.span.map((n) => +(n * cfg.vs).toFixed(5));
  const yShift = -(cfg.gradeCells * cfg.vs);
  const base = upgrade(entry, cfg.build, cfg.vs, sample.span, {
    allowSubmergedBelowZero: true,
  });

  const scaleToShifted = (p) =>
    Object.freeze({
      x: +(sample.bounds.min.x + ((p.x - entry.bounds.min.x) * (sample.bounds.max.x - sample.bounds.min.x)) / Math.max(1e-6, entry.bounds.max.x - entry.bounds.min.x)).toFixed(5),
      y: +(sample.bounds.min.y + ((p.y - entry.bounds.min.y) * (sample.bounds.max.y - sample.bounds.min.y)) / Math.max(1e-6, entry.bounds.max.y - entry.bounds.min.y)).toFixed(5),
      z: +(sample.bounds.min.z + ((p.z - entry.bounds.min.z) * (sample.bounds.max.z - sample.bounds.min.z)) / Math.max(1e-6, entry.bounds.max.z - entry.bounds.min.z)).toFixed(5),
    });

  const colliders = Object.freeze(
    (entry.colliders || []).map((c) =>
      c.bounds
        ? Object.freeze({
            ...c,
            bounds: Object.freeze({
              min: scaleToShifted(c.bounds.min),
              max: scaleToShifted(c.bounds.max),
            }),
          })
        : c
    )
  );

  const baseFloor = entry.buildingMeta.floors[0];
  const buildingMeta = Object.freeze({
    ...entry.buildingMeta,
    colliders,
    doorClearWidthM: Math.max(1.75, entry.buildingMeta.doorClearWidthM),
    doorClearHeightM: Math.max(2.35, entry.buildingMeta.doorClearHeightM),
    floors: Object.freeze([
      Object.freeze({
        ...baseFloor,
        bottomY: +yShift.toFixed(4),
        topY: +(6 * cfg.vs).toFixed(4),
        minX: +(-w * 0.45).toFixed(4),
        maxX: +(w * 0.45).toFixed(4),
        minZ: +(-d * 0.45).toFixed(4),
        maxZ: +(d * 0.45).toFixed(4),
      }),
    ]),
  });

  return Object.freeze({
    ...base,
    allowSubmergedBelowZero: true,
    bounds: sample.bounds,
    colliders,
    buildingMeta,
    ...(sample.clothParts ? { clothParts: sample.clothParts } : {}),
    ...(sample.glassPanes ? { glassPanes: sample.glassPanes } : {}),
    ...(sample.waterFeatures ? { waterFeatures: sample.waterFeatures } : {}),
    ...(sample.monumentSpec ? { monumentSpec: sample.monumentSpec } : {}),
    ...(sample.buildMonumentSlice ? { buildMonumentSlice: sample.buildMonumentSlice } : {}),
  });
}
