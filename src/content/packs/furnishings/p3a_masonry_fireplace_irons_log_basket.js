/**
 * @file src/content/packs/furnishings/p3a_masonry_fireplace_irons_log_basket.js
 * Phase 3 Wave P3A07 (HM Hearth Rework - missing_glow fix):
 * `c5_furn_masonry_fireplace_irons_log_basket`
 * (切石壁炉配锻铁火钳与桦木柴篮 / Cut-Stone Parlor Fireplace with Wrought-Iron Tools and Birch Log Basket).
 *
 * Warm parlor cut-limestone fireplace grounded at y = 0:
 * - Dressed slate-and-limestone hearthstone apron with a low brass fender curb.
 * - Cut-limestone surround with chamfered jambs, paneled lintel and keystone, recessed
 *   firebox housing a cast-iron relief fireback, forged-iron log grate, brass-topped
 *   andiron dogs, burning charred birch logs, glowing ember bed, and roaring flame tongues
 *   (`emissive_lamp`, >= 2x2x2 even-aligned fire core preserved in both LOD0 and LOD1 for
 *   vivid moonlight visibility).
 * - Carved dentil cornice mantelpiece adorned with a walnut-and-brass mantel clock and a
 *   pair of turned brass candlesticks (`emissive_lamp` flame tips).
 * - Wrought-iron 4-tool hearth stand (tongs, poker, shovel, brush) on the left apron and
 *   a woven willow wicker basket stacked with white-bark birch firewood on the right apron.
 * - Stepped ashlar chimney breast containing a TRUE hollow unobstructed vertical chimney
 *   flue straight from the firebox throat through the open crown
 *   (`interiorMeta.flueChannels`, `facilities.hearths` with `flueTopPos`).
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../core/authoring/PortDeclarations.js';

export const ITEM_ID = 'c5_furn_masonry_fireplace_irons_log_basket';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.02; // 20mm furnishings_and_interiors standard
const DIM_X = 112; // 2.24m
const DIM_Y = 136; // 2.72m
const DIM_Z = 56; // 1.12m

const CX = 56;
const CZ = 28;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const FLUE_TOP_POS = localNominal(CX, 132, 18);

export const facadePlan = Object.freeze({
  a: 14,
  b: 97,
  c: 6,
  d: 44,
  grade: 0,
  plate: 132,
});

const FLUE_CHANNEL = Object.freeze({
  id: 'parlor_masonry_hearth_flue',
  hearthBoundsVoxels: Object.freeze({ x0: 34, x1: 77, y0: 6, y1: 42, z0: 14, z1: 35 }),
  boundsVoxels: Object.freeze({ x0: 50, x1: 61, y0: 26, y1: 132, z0: 15, z1: 22 }),
  flueTopPos: FLUE_TOP_POS,
  hollow: true,
  openTop: true,
  unobstructed: true,
  hearthFloors: Object.freeze([0]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(132 * VOXEL_SIZE)]),
  rooms: Object.freeze([]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
  flueChannels: Object.freeze([FLUE_CHANNEL]),
  hasHollowChimneyFlue: true,
});

export const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'parlor_cutstone_fireplace_hearth',
      kind: 'parlor_masonry_fireplace',
      flueChannelId: FLUE_CHANNEL.id,
      fireboxBoundsVoxels: FLUE_CHANNEL.hearthBoundsVoxels,
      flueBoundsVoxels: FLUE_CHANNEL.boundsVoxels,
      hearthPos: localNominal(CX, 11, 24),
      flueTopPos: FLUE_TOP_POS,
      topOutlet: FLUE_TOP_POS,
      mantelHeightM: r4(57 * VOXEL_SIZE),
      fuelType: 'white_birch',
      liveShaderFire: true,
      liveShaderSmoke: true,
      emissiveFireGlow: true,
    }),
  ]),
});

const FRONT_PARLOR_SOCKET = Object.freeze({
  id: 'front_parlor_hearth',
  actionId: 'light',
  actorAnchor: 'feet',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: 1.04 }),
    yaw: Math.PI,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: 0.72 }),
    yaw: Math.PI,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: 1.1 }),
    yaw: Math.PI,
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([FRONT_PARLOR_SOCKET]),
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze(
  hostSpec(
    Object.freeze({
      id: 'parlor_hearth_station',
      kind: 'station',
      domain: 'heating',
      socket: 'front_parlor_hearth',
      at: localNominal(CX, 13, 28),
    }),
    Object.freeze({
      id: 'parlor_hearth_light',
      kind: 'light',
      socket: 'front_parlor_hearth',
      at: localNominal(CX, 13, 28),
    }),
    Object.freeze({
      id: 'birch_firewood_fuel',
      kind: 'fuel',
      socket: 'front_parlor_hearth',
      at: localNominal(CX, 13, 25),
      slots: 6,
      accepts: Object.freeze(['birch_log', 'firewood', 'fuel']),
    }),
    Object.freeze({
      id: 'birch_log_basket_storage',
      kind: 'storage',
      socket: 'front_parlor_hearth',
      at: localNominal(98, 16, 42),
      slots: 4,
      accepts: Object.freeze(['birch_log', 'firewood', 'kindling']),
    }),
  ),
);

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '切石壁炉配锻铁火钳与桦木柴篮',
  nameZh: '切石壁炉配锻铁火钳与桦木柴篮',
  nameEn: 'Cut-Stone Parlor Fireplace with Wrought-Iron Tools and Birch Log Basket',
  lore: '暖色切块石灰石砌筑的客厅壁炉，内凹炉膛柴架上桦木原木熊熊燃烧、炽炭红焰映亮炉口，架上陈列黄铜座钟与成对明烛，左右分置四件套锻铁火具立架与白皮桦木柴篮，上方直通阶梯切石中空烟道。',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  polityId: 'kingdom_morningstar',
  grade: 0,
  footprintW: r3(104 * VOXEL_SIZE),
  footprintD: r3(48 * VOXEL_SIZE),
  totalHeightM: r3(133 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['parlor', 'fireplace', 'hearth', 'birch_basket', 'fire_irons', 'furnishing']),
});

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 6) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addBrassCandlestick(g, cx, yBase, cz, P) {
  clampBox(g, cx - 2, yBase, cz - 2, cx + 2, yBase + 1, cz + 2, P.brassMid, 'brass');
  clampBox(g, cx - 1, yBase + 2, cz - 1, cx + 1, yBase + 2, cz + 1, P.brassBright, 'brass');
  clampBox(g, cx, yBase + 3, cz, cx + 1, yBase + 7, cz + 1, P.brassMid, 'brass');
  clampBox(g, cx - 1, yBase + 8, cz - 1, cx + 1, yBase + 8, cz + 1, P.brassBright, 'brass');
  clampBox(g, cx, yBase + 9, cz, cx + 1, yBase + 13, cz + 1, P.candleIvory, 'plaster');
  // 2x2x2 even-friendly glowing candle flame tip (`emissive_rune`)
  clampBox(g, cx, yBase + 14, cz, cx + 1, yBase + 15, cz + 1, P.flameGold, 'emissive_rune');
}

function addBirchLog(g, x0, y0, z0, x1, y1, z1, P) {
  clampBox(g, x0, y0, z0, x1, y1, z1, P.birchBark, 'timber');
  clampBox(g, x0, y0, z0, x1, y0, z1, P.birchHeart, 'endgrain');
  clampBox(g, x0 + 1, y0 + 1, z0, x1 - 1, y1 - 1, z0, P.birchHeart, 'endgrain');
  clampBox(g, x0 + 1, y0 + 1, z1, x1 - 1, y1 - 1, z1, P.birchHeart, 'endgrain');
  for (let z = z0 + 2; z <= z1 - 2; z += 3) {
    clampBox(g, x0, y1, z, x0 + 1, y1, z, P.birchLenticel, 'timber');
    clampBox(g, x1 - 1, y1 - 1, z + 1, x1, y1 - 1, z + 1, P.birchLenticel, 'timber');
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    stoneDark: coarsePaint('ashlar', 0x9f927e, 6),
    stoneBody: coarsePaint('ashlar', 0xc8baa2, 6),
    stoneTrim: 0xddd1bc,
    stoneLight: 0xebe2d0,
    slateDark: 0x454a4f,
    slateMid: 0x5c6369,
    firebrickSoot: 0x2a2626,
    charcoalLog: 0x201c1a,
    emberDeep: 0xff440a,
    flameOrange: 0xff7018,
    flameGold: 0xffb030,
    castIron: 0x30343a,
    ironDark: 0x262a2f,
    ironLight: 0x4e545c,
    brassMid: 0xb68d3a,
    brassBright: 0xe3bf5d,
    walnutClock: 0x4c2f1d,
    clockDial: 0xf2ece0,
    candleIvory: 0xf1ebd9,
    brushBristle: 0xa48554,
    willowLight: 0xbd975f,
    willowMid: 0x947141,
    willowDark: 0x6b4f2b,
    birchBark: 0xedeae1,
    birchLenticel: 0x2f2d2a,
    birchHeart: 0xc99c62,
  };

  // =========================================================================
  // 1. GROUNDED PARLOR HEARTHSTONE APRON & BRASS FENDER CURB (y = 0..8)
  // =========================================================================
  clampBox(g, 4, 0, 4, 107, 4, 51, P.slateDark, 'stone');
  clampBox(g, 4, 5, 4, 107, 5, 51, P.stoneTrim, 'ashlar');
  clampBox(g, 18, 5, 35, 93, 5, 48, P.slateMid, 'stone');
  clampBox(g, 24, 6, 48, 87, 7, 49, P.brassMid, 'brass');
  clampBox(g, 24, 6, 37, 25, 7, 49, P.brassMid, 'brass');
  clampBox(g, 86, 6, 37, 87, 7, 49, P.brassMid, 'brass');
  for (const [fx, fz] of [
    [24, 48],
    [87, 48],
    [24, 37],
    [87, 37],
  ]) {
    clampBox(g, fx - 1, 8, fz - 1, fx + 1, 9, fz + 1, P.brassBright, 'brass');
  }

  // =========================================================================
  // 2. WARM CUT-LIMESTONE FIREPLACE SURROUND & CHAMFERED JAMBS (y = 6..52)
  // =========================================================================
  clampBox(g, 20, 6, 6, 91, 51, 36, P.stoneBody, 'ashlar');
  clampBox(g, 19, 6, 34, 35, 11, 38, P.stoneDark, 'ashlar');
  clampBox(g, 76, 6, 34, 92, 11, 38, P.stoneDark, 'ashlar');
  clampBox(g, 19, 12, 34, 35, 13, 38, P.stoneTrim, 'ashlar');
  clampBox(g, 76, 12, 34, 92, 13, 38, P.stoneTrim, 'ashlar');
  for (const px of [23, 27, 84, 88]) {
    clampBox(g, px, 14, 37, px + 1, 46, 37, P.stoneTrim, 'ashlar');
  }

  g.clearBox(34, 6, 14, 77, 40, 38);
  for (let s = 0; s < 3; s += 1) {
    clampBox(g, 33 + s, 6, 36 - s, 33 + s, 39, 36 - s, P.stoneTrim, 'ashlar');
    clampBox(g, 78 - s, 6, 36 - s, 78 - s, 39, 36 - s, P.stoneTrim, 'ashlar');
  }
  clampBox(g, 32, 40, 35, 79, 44, 37, P.stoneTrim, 'ashlar');
  clampBox(g, 52, 40, 36, 60, 46, 39, P.stoneLight, 'ashlar');
  clampBox(g, 53, 47, 36, 59, 48, 39, P.stoneTrim, 'ashlar');

  // Soot-darkened firebox floor & inner firebrick sides
  clampBox(g, 34, 5, 13, 77, 5, 35, P.firebrickSoot, 'stone');
  clampBox(g, 33, 6, 13, 33, 41, 32, P.firebrickSoot, 'stone');
  clampBox(g, 78, 6, 13, 78, 41, 32, P.firebrickSoot, 'stone');
  clampBox(g, 34, 6, 12, 77, 44, 13, P.firebrickSoot, 'stone');

  // Cast-iron arched relief fireback plate inside rear of firebox (z = 14..15)
  clampBox(g, 41, 7, 14, 70, 31, 15, P.castIron, 'forged_metal');
  for (let dx = -14; dx <= 14; dx += 1) {
    const h = Math.round(Math.sqrt(Math.max(0, 14 * 14 - dx * dx)) * 0.45);
    clampBox(g, CX + dx, 31, 14, CX + dx, 31 + h, 15, P.castIron, 'forged_metal');
  }
  clampBox(g, 43, 9, 16, 68, 10, 16, P.ironLight, 'forged_metal');
  clampBox(g, 43, 9, 16, 44, 30, 16, P.ironLight, 'forged_metal');
  clampBox(g, 67, 9, 16, 68, 30, 16, P.ironLight, 'forged_metal');
  clampBox(g, CX - 4, 19, 16, CX + 4, 25, 16, P.ironLight, 'forged_metal');

  // Forged-iron log grate basket & brass-topped andiron dogs
  clampBox(g, 43, 9, 19, 68, 10, 20, P.ironDark, 'forged_metal');
  clampBox(g, 43, 9, 29, 68, 10, 30, P.ironDark, 'forged_metal');
  for (let gx = 45; gx <= 67; gx += 4) {
    clampBox(g, gx, 10, 19, gx + 1, 11, 30, P.ironDark, 'forged_metal');
  }
  for (const ax of [40, 71]) {
    clampBox(g, ax - 1, 6, 20, ax + 1, 8, 33, P.ironDark, 'forged_metal');
    clampBox(g, ax - 1, 9, 31, ax + 1, 17, 33, P.ironDark, 'forged_metal');
    clampBox(g, ax - 1, 18, 31, ax + 1, 20, 33, P.brassBright, 'brass');
  }

  // =========================================================================
  // 2B. BURNING LOGS, GLOWING COALS & ROARING HEARTH FLAMES (`emissive_rune`)
  //     Even-aligned >= 2x2x2 thick fire core on & beneath the iron log grate
  //     so warm parlor firelight glows vividly in BOTH LOD0 and LOD1.
  //     Above y = 25, flames stay south of the vertical flue (z >= 23).
  // =========================================================================
  // Glowing red-orange coal & ash ember bed directly beneath and across the grate
  clampBox(g, 44, 6, 20, 67, 8, 31, P.emberDeep, 'emissive_rune');
  clampBox(g, 46, 8, 22, 65, 9, 29, P.flameOrange, 'emissive_rune');

  // Two charred burning birch logs stacked across the grate with glowing undersides
  clampBox(g, 44, 12, 22, 67, 15, 25, P.charcoalLog, 'endgrain');
  clampBox(g, 45, 11, 26, 66, 14, 29, P.charcoalLog, 'endgrain');
  // Bright glowing ember cracks & burning log cores (`emissive_rune`)
  clampBox(g, 46, 11, 22, 65, 12, 29, P.emberDeep, 'emissive_rune');
  clampBox(g, 48, 12, 24, 63, 15, 29, P.flameOrange, 'emissive_rune');
  clampBox(g, 50, 14, 24, 61, 17, 29, P.flameGold, 'emissive_rune');

  // Three sculpted roaring flame tongues rising cleanly in the firebox opening (y = 18..31)
  // Central tall golden flame core
  clampBox(g, 52, 18, 24, 59, 25, 29, P.flameGold, 'emissive_rune');
  clampBox(g, 54, 26, 24, 57, 31, 29, P.flameOrange, 'emissive_rune');
  // Left & right dancing orange flame tongues
  clampBox(g, 46, 16, 24, 51, 23, 29, P.flameOrange, 'emissive_rune');
  clampBox(g, 48, 24, 24, 51, 27, 27, P.emberDeep, 'emissive_rune');
  clampBox(g, 60, 16, 24, 65, 23, 29, P.flameOrange, 'emissive_rune');
  clampBox(g, 60, 24, 24, 63, 27, 27, P.emberDeep, 'emissive_rune');
  // Front-lip radiant embers visible from low parlor camera angles
  clampBox(g, 48, 10, 30, 63, 11, 31, P.emberDeep, 'emissive_rune');

  // Tapered internal smoke-throat funneling cleanly from firebox into vertical chimney flue (y = 41..54)
  for (let y = 41; y <= 54; y += 1) {
    const t = (y - 41) / 13;
    const x0 = Math.round(35 + t * 15);
    const x1 = Math.round(76 - t * 15);
    const z1 = Math.round(33 - t * 11);
    g.clearBox(x0, y, 15, x1, y, z1);
  }

  // =========================================================================
  // 3. CARVED CORNICE MANTELPIECE, BRASS CLOCK & CANDLESTICKS (y = 46..74)
  // =========================================================================
  for (const kx of [22, 34, 77, 89]) {
    clampBox(g, kx - 2, 46, 36, kx + 2, 51, 39, P.stoneDark, 'ashlar');
    clampBox(g, kx - 2, 49, 36, kx + 2, 52, 41, P.stoneTrim, 'ashlar');
  }
  clampBox(g, 17, 51, 6, 94, 54, 40, P.stoneBody, 'ashlar');
  clampBox(g, 14, 55, 6, 97, 57, 43, P.stoneLight, 'ashlar');
  for (let dx = 20; dx <= 90; dx += 5) {
    clampBox(g, dx, 52, 41, dx + 2, 53, 41, P.stoneLight, 'ashlar');
  }

  clampBox(g, 47, 58, 34, 65, 60, 40, P.brassMid, 'brass');
  clampBox(g, 48, 61, 34, 64, 69, 39, P.walnutClock, 'timber');
  clampBox(g, 50, 70, 35, 62, 71, 39, P.walnutClock, 'timber');
  clampBox(g, 52, 72, 35, 60, 72, 38, P.brassBright, 'brass');
  clampBox(g, 55, 73, 36, 57, 74, 37, P.brassBright, 'brass');
  clampBox(g, 52, 62, 40, 60, 68, 40, P.brassBright, 'brass');
  clampBox(g, 53, 63, 40, 59, 67, 40, P.clockDial, 'glaze');
  clampBox(g, 56, 65, 40, 58, 66, 40, P.ironDark, 'forged_metal');
  clampBox(g, 54, 65, 40, 56, 65, 40, P.ironDark, 'forged_metal');

  addBrassCandlestick(g, 24, 58, 38, P);
  addBrassCandlestick(g, 86, 58, 38, P);

  // =========================================================================
  // 4. WROUGHT-IRON 4-TOOL STAND (LEFT APRON: tongs, poker, shovel, brush)
  // =========================================================================
  const TX = 12;
  const TZ = 42;
  clampBox(g, TX - 5, 6, TZ - 4, TX + 5, 7, TZ + 4, P.ironDark, 'forged_metal');
  clampBox(g, TX - 4, 6, TZ - 5, TX + 4, 7, TZ + 5, P.ironDark, 'forged_metal');
  clampBox(g, TX, 8, TZ, TX + 1, 37, TZ + 1, P.ironDark, 'forged_metal');
  clampBox(g, TX - 1, 38, TZ - 1, TX + 1, 40, TZ + 1, P.brassBright, 'brass');
  clampBox(g, TX - 4, 33, TZ, TX + 4, 34, TZ, P.ironLight, 'forged_metal');
  clampBox(g, TX, 33, TZ - 4, TX, 34, TZ + 4, P.ironLight, 'forged_metal');

  clampBox(g, TX - 3, 24, TZ, TX - 3, 33, TZ, P.ironDark, 'forged_metal');
  clampBox(g, TX - 4, 10, TZ, TX - 4, 23, TZ, P.ironLight, 'forged_metal');
  clampBox(g, TX - 2, 10, TZ, TX - 2, 23, TZ, P.ironLight, 'forged_metal');
  clampBox(g, TX + 3, 10, TZ, TX + 3, 33, TZ, P.ironLight, 'forged_metal');
  clampBox(g, TX + 4, 12, TZ, TX + 5, 13, TZ, P.ironDark, 'forged_metal');
  clampBox(g, TX, 14, TZ - 3, TX, 33, TZ - 3, P.ironDark, 'forged_metal');
  clampBox(g, TX - 2, 9, TZ - 4, TX + 2, 14, TZ - 3, P.ironLight, 'forged_metal');
  clampBox(g, TX, 14, TZ + 3, TX, 33, TZ + 3, P.ironDark, 'forged_metal');
  clampBox(g, TX - 2, 9, TZ + 2, TX + 2, 13, TZ + 4, P.brushBristle, 'thatch');

  // =========================================================================
  // 5. WOVEN WILLOW LOG BASKET WITH WHITE-BARK BIRCH FIREWOOD (RIGHT APRON)
  // =========================================================================
  const BX = 98;
  const BZ = 42;
  for (let y = 6; y <= 21; y += 1) {
    const t = (y - 6) / 15;
    const rx = 6.8 + t * 1.4;
    const rz = 6.0 + t * 1.2;
    for (let dz = -9; dz <= 9; dz += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        const norm = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        const inner =
          (dx * dx) / ((rx - 1.6) * (rx - 1.6)) + (dz * dz) / ((rz - 1.6) * (rz - 1.6));
        if (y <= 7 && norm <= 1) {
          clampBox(g, BX + dx, y, BZ + dz, BX + dx, y, BZ + dz, P.willowDark, 'thatch');
        } else if (norm <= 1 && inner >= 1) {
          const weave = (Math.floor(y / 2) + Math.floor((dx + dz) / 2)) % 2 === 0;
          const col = y >= 20 ? P.willowDark : weave ? P.willowLight : P.willowMid;
          clampBox(g, BX + dx, y, BZ + dz, BX + dx, y, BZ + dz, col, 'thatch');
        }
      }
    }
  }
  clampBox(g, BX - 9, 19, BZ - 2, BX - 8, 22, BZ + 2, P.willowDark, 'thatch');
  clampBox(g, BX + 8, 19, BZ - 2, BX + 9, 22, BZ + 2, P.willowDark, 'thatch');

  addBirchLog(g, 93, 9, 37, 97, 13, 47, P);
  addBirchLog(g, 99, 9, 37, 103, 13, 47, P);
  addBirchLog(g, 94, 14, 36, 98, 18, 48, P);
  addBirchLog(g, 99, 14, 36, 103, 18, 48, P);
  addBirchLog(g, 93, 19, 37, 97, 23, 47, P);
  addBirchLog(g, 98, 19, 36, 102, 23, 48, P);
  addBirchLog(g, 96, 23, 37, 100, 27, 47, P);

  // =========================================================================
  // 6. STEPPED ASHLAR CHIMNEY BREAST & CROWN CORNICE (y = 58..132)
  // =========================================================================
  clampBox(g, 24, 58, 8, 87, 88, 33, P.stoneBody, 'ashlar');
  clampBox(g, 33, 65, 33, 78, 84, 34, P.stoneTrim, 'ashlar');
  g.clearBox(36, 68, 32, 75, 81, 34);
  clampBox(g, 36, 68, 31, 75, 81, 31, P.stoneDark, 'ashlar');
  clampBox(g, 23, 88, 7, 88, 89, 34, P.stoneLight, 'ashlar');
  clampBox(g, 27, 90, 8, 84, 91, 31, P.stoneTrim, 'ashlar');

  clampBox(g, 30, 92, 8, 81, 114, 29, P.stoneBody, 'ashlar');
  for (let qy = 94; qy <= 110; qy += 8) {
    clampBox(g, 29, qy, 26, 33, qy + 3, 30, P.stoneTrim, 'ashlar');
    clampBox(g, 78, qy, 26, 82, qy + 3, 30, P.stoneTrim, 'ashlar');
  }
  clampBox(g, 29, 113, 7, 82, 114, 30, P.stoneLight, 'ashlar');

  clampBox(g, 35, 115, 9, 76, 128, 26, P.stoneBody, 'ashlar');
  clampBox(g, 34, 128, 8, 77, 130, 27, P.stoneTrim, 'ashlar');
  clampBox(g, 33, 131, 7, 78, 132, 28, P.stoneLight, 'ashlar');

  // =========================================================================
  // 7. FINAL TRUE HOLLOW VERTICAL CHIMNEY FLUE CARVE (UNOBSTRUCTED TO SKY)
  // =========================================================================
  g.clearBox(50, 26, 15, 61, DIM_Y - 1, 22);

  return finish(ITEM_ID, g, { ...ctx, lodLevel: lod }, {
    spec,
    facadePlan,
    interiorMeta,
    facilities,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  ITEM_ID,
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  facilities,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
});
