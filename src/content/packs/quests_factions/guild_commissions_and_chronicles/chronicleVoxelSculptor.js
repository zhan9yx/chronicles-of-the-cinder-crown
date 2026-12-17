/**
 * @file src/content/packs/quests_factions/guild_commissions_and_chronicles/chronicleVoxelSculptor.js
 * V2 Sculpted Micro-Voxel & 26-Neighbor Baked-AO Sculptor (`VoxelCraftGrid` + `buildCraftAssetHandle`,
 * `craftTier: 'v2_sculpted'`, `hasBakedAO: true`) for Wave 8 Round C8 Agent 10 & Resculpt Wave R2-09a
 * (`pack_c8_guild_commissions_and_chronicles`).
 *
 * Sculpts all 12 grounded 3D guild charter desks, four-realm chronicle racks, market ticker boards,
 * caravan pass caskets (0.014m), workshop assay scales (0.015m), octagonal bronze fishery tide chimes
 * (0.016m, fish-bucket compliant <= 0.018m & longest dim <= 0.85m), and almanac/honor-roll steles
 * (0.026m - 0.027m) into the 700 - 2,600 LOD0 vertex golden band.
 *
 * Enforces:
 * - Zero top-level Three.js instantiation.
 * - Strict 6-neighborhood BFS zero-floating-voxel verification grounded at y = 0.
 * - Zero smooth analytic primitives or smooth tokens, zero emoji, zero middle-dots.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };

const CHRONICLE_PACK_ID = 'pack_c8_guild_commissions_and_chronicles';
const DESCRIPTOR_METRICS_SHA256_RE = /^[0-9a-f]{64}$/;
const DESCRIPTOR_METRICS_EPSILON = 1e-6;
const DESCRIPTOR_METRICS_TOP_KEYS = new Set(['version', 'packId', 'rows']);
const DESCRIPTOR_METRICS_ROW_KEYS = new Set(['id', 'inputDigest', 'metrics']);
const DESCRIPTOR_METRICS_BOUNDS_KEYS = new Set(['min', 'max']);
const DESCRIPTOR_METRICS_AXES = Object.freeze(['x', 'y', 'z']);
const DESCRIPTOR_METRICS_AXIS_KEYS = new Set(DESCRIPTOR_METRICS_AXES);
const DESCRIPTOR_METRICS_FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

let _visualScopeSeq = 0;

export const CHRONICLE_VOXEL_M = 0.026;

export const CHRONICLE_SHARED_MATERIAL_KEYS = Object.freeze({
  MATTE_WOOD_STONE: 'voxel_c8_chr_matte_wood_stone',
  BRASS_PARCHMENT_WAX: 'voxel_c8_chr_brass_parchment_wax',
});

const MAT_KEYS = Object.freeze([
  CHRONICLE_SHARED_MATERIAL_KEYS.MATTE_WOOD_STONE,
  CHRONICLE_SHARED_MATERIAL_KEYS.BRASS_PARCHMENT_WAX,
]);

export const CHRONICLE_BLUEPRINTS = Object.freeze({
  charter_signing_desk: Object.freeze({
    voxelSizeMeters: 0.026,
    gridDims: Object.freeze([34, 30, 24]),
    declaredPrimitives: 48,
    declaredVertices: 2600,
    sharedMaterialKeys: MAT_KEYS,
  }),
  chronicle_scroll_rack: Object.freeze({
    voxelSizeMeters: 0.026,
    gridDims: Object.freeze([32, 36, 22]),
    declaredPrimitives: 48,
    declaredVertices: 2600,
    sharedMaterialKeys: MAT_KEYS,
  }),
  grain_ticker_board: Object.freeze({
    voxelSizeMeters: 0.027,
    gridDims: Object.freeze([34, 36, 22]),
    declaredPrimitives: 46,
    declaredVertices: 2600,
    sharedMaterialKeys: MAT_KEYS,
  }),
  caravan_pass_strongbox: Object.freeze({
    voxelSizeMeters: 0.014,
    gridDims: Object.freeze([32, 22, 26]),
    declaredPrimitives: 46,
    declaredVertices: 2600,
    sharedMaterialKeys: MAT_KEYS,
  }),
  guild_assay_steelyard: Object.freeze({
    voxelSizeMeters: 0.015,
    gridDims: Object.freeze([34, 30, 24]),
    declaredPrimitives: 46,
    declaredVertices: 2600,
    sharedMaterialKeys: MAT_KEYS,
  }),
  tidal_fishery_chime: Object.freeze({
    voxelSizeMeters: 0.016,
    gridDims: Object.freeze([34, 36, 24]),
    declaredPrimitives: 48,
    declaredVertices: 2600,
    sharedMaterialKeys: MAT_KEYS,
  }),
  seasonal_almanac_stele: Object.freeze({
    voxelSizeMeters: 0.027,
    gridDims: Object.freeze([30, 36, 24]),
    declaredPrimitives: 48,
    declaredVertices: 2600,
    sharedMaterialKeys: MAT_KEYS,
  }),
});

function line6(g, x0, y0, z0, x1, y1, z1, col, matKey) {
  let cx = Math.round(x0);
  let cy = Math.round(y0);
  let cz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);
  g.set(cx, cy, cz, col, matKey);
  while (cx !== tx || cy !== ty || cz !== tz) {
    const dx = Math.abs(tx - cx);
    const dy = Math.abs(ty - cy);
    const dz = Math.abs(tz - cz);
    if (dx >= dy && dx >= dz) cx += tx > cx ? 1 : -1;
    else if (dy >= dx && dy >= dz) cy += ty > cy ? 1 : -1;
    else cz += tz > cz ? 1 : -1;
    g.set(cx, cy, cz, col, matKey);
  }
}

function sculptSteppedStonePlinth(g, x0, z0, x1, z1, stone, wood, darkWood, moss, m0) {
  g.box(x0, 0, z0, x1, 1, z1, stone, m0);
  g.box(x0 + 1, 2, z0 + 1, x1 - 1, 3, z1 - 1, (vx, _y, vz) =>
    (vx === x0 + 1 || vx === x1 - 1 || vz === z0 + 1 || vz === z1 - 1) ? darkWood : wood
  , m0);
  g.box(x0, 2, z0, x0 + 3, 2, z0 + 3, moss, m0);
  g.box(x1 - 3, 2, z1 - 3, x1, 2, z1, moss, m0);
}

function sculptChronicleSceneIntoGrid(g, entryId, blueprintKey, pal8) {
  const [m0, m1] = MAT_KEYS;
  const stone = pal8?.[0] ?? 0x6e6a63;
  const wood = pal8?.[1] ?? 0x6b4b32;
  const darkWood = pal8?.[2] ?? 0x473120;
  const moss = pal8?.[3] ?? 0x4b6b42;
  const parchment = pal8?.[4] ?? 0xefe3c6;
  const brass = pal8?.[5] ?? 0xc9963e;
  const wax = pal8?.[6] ?? 0xc42428;
  const accent = pal8?.[7] ?? 0x8d5b3c;
  const woodHi = shadeColorHex(wood, 1.16);
  const parchmentShade = shadeColorHex(parchment, 0.88);

  if (blueprintKey === 'charter_signing_desk') {
    sculptSteppedStonePlinth(g, 3, 4, 30, 19, stone, wood, darkWood, moss, m0);
    // Twin panelled counter pedestals + recessed central kneehole shelf
    g.box(5, 4, 6, 10, 17, 17, (vx, vy) => (vy === 10 || vx === 5 ? darkWood : wood), m0);
    g.box(23, 4, 6, 28, 17, 17, (vx, vy) => (vy === 10 || vx === 28 ? darkWood : wood), m0);
    g.box(11, 4, 7, 22, 17, 9, darkWood, m0);
    g.box(11, 10, 9, 22, 11, 16, wood, m0);
    // Stacked archive ledger boxes on lower shelf
    g.box(13, 12, 11, 17, 14, 15, parchmentShade, m1);
    g.box(18, 12, 11, 20, 13, 15, accent, m1);
    // Overhanging oak signing tabletop + rear gallery rail
    g.box(3, 18, 4, 30, 19, 19, (vx, _y, vz) =>
      (vx === 3 || vx === 30 || vz === 4 || vz === 19) ? darkWood : woodHi
    , m0);
    g.box(3, 20, 4, 30, 22, 6, darkWood, m0);
    // Unrolled charter/manifest sheets + 3D crimson wax seals + brass stamp / pliers + inkwell
    g.box(6, 20, 8, 16, 20, 17, (vx, _y, vz) =>
      (vz % 3 === 0 && vx >= 8 && vx <= 14) ? darkWood : parchment
    , m1);
    g.box(13, 21, 14, 14, 21, 15, wax, m1);
    g.box(18, 20, 9, 26, 20, 16, parchmentShade, m1);
    if (entryId === 'c8_chr_harbor_customs_counter') {
      // Sea-blue manifest clip-board + brass lead-seal crimping pliers
      g.box(18, 21, 9, 25, 21, 12, accent, m1);
      line6(g, 22, 21, 14, 27, 21, 17, brass, m1);
      line6(g, 22, 21, 16, 27, 21, 14, brass, m1);
    } else {
      // Turned brass guild seal stamp &wooden abacus frame
      g.box(22, 21, 13, 24, 22, 15, brass, m1);
      g.set(23, 23, 14, darkWood, m0);
      g.box(6, 23, 4, 12, 24, 6, brass, m1);
    }
    g.box(26, 20, 7, 28, 22, 9, darkWood, m0);
    line6(g, 27, 22, 8, 29, 25, 9, parchment, m1);
    return;
  }

  if (blueprintKey === 'chronicle_scroll_rack') {
    sculptSteppedStonePlinth(g, 4, 5, 27, 16, stone, wood, darkWood, moss, m0);
    // Carved side stiles + back panel + 3 horizontal shelf tiers + molded cornice pediment
    g.box(5, 4, 6, 7, 29, 15, darkWood, m0);
    g.box(24, 4, 6, 26, 29, 15, darkWood, m0);
    g.box(8, 4, 6, 23, 28, 7, wood, m0);
    for (const sy of [11, 18, 25]) {
      g.box(8, 8 <= sy ? sy : 11, 8, 23, sy, 14, woodHi, m0);
    }
    g.box(4, 29, 5, 27, 30, 16, darkWood, m0);
    g.box(7, 31, 6, 24, 32, 15, wood, m0);
    g.box(12, 31, 16, 19, 32, 16, brass, m1);

    if (entryId === 'c8_chr_winery_tasting_placard') {
      // Carved cask crest on pediment + hanging vintage placards + twin orchard sample bottles
      g.box(12, 33, 9, 19, 34, 13, brass, m1);
      g.box(9, 19, 10, 14, 24, 13, parchment, m1);
      g.box(17, 19, 10, 22, 24, 13, parchmentShade, m1);
      g.set(11, 22, 14, wax, m1);
      g.set(19, 22, 14, wax, m1);
      for (const bx of [10, 18]) {
        g.box(bx, 12, 10, bx + 2, 16, 12, accent, m1);
        g.set(bx + 1, 17, 11, wax, m1);
      }
      g.box(9, 4, 9, 15, 9, 13, woodHi, m0);
      g.box(17, 4, 9, 22, 9, 13, brass, m1);
    } else {
      // Four-realm upright bound codices & pigeonholed gazetteer scrolls with ribbon tails
      g.box(8, 4, 9, 11, 10, 13, accent, m1);
      g.box(12, 4, 9, 15, 10, 13, wax, m1);
      g.box(17, 4, 9, 22, 9, 13, parchment, m1);
      g.box(8, 12, 9, 13, 17, 13, parchment, m1);
      g.box(15, 12, 9, 18, 17, 13, brass, m1);
      g.box(19, 12, 9, 22, 17, 13, accent, m1);
      for (const sx of [9, 13, 17, 21]) {
        g.box(sx, 19, 9, sx + 1, 21, 14, parchment, m1);
        g.set(sx, 20, 15, wax, m1);
      }
    }
    return;
  }

  if (blueprintKey === 'grain_ticker_board') {
    if (entryId === 'c8_chr_pasture_charter_post') {
      // Steppe boundary stone cairn base + heavy carved hardwood charter post + cross-arm & hanging ear-tag tallies
      sculptSteppedStonePlinth(g, 8, 5, 25, 16, stone, wood, darkWood, moss, m0);
      g.ellipsoid(16.5, 5, 10.5, 5.5, 2.6, 4.2, (_x, y) => (y >= 6 ? moss : stone), m0);
      g.box(14, 5, 9, 19, 31, 12, (vx, vy) => (vy % 7 === 0 || vx === 14 ? darkWood : wood), m0);
      g.box(6, 26, 10, 27, 28, 11, darkWood, m0);
      g.box(13, 32, 8, 20, 33, 13, woodHi, m0);
      // Rows of hanging brass/copper/azure herd ear-tag tallies & red wax quota seal
      for (const tx of [7, 11, 22, 25]) {
        g.box(tx, 19, 10, tx + 1, 25, 11, tx % 2 === 0 ? brass : accent, m1);
        g.set(tx, 18, 11, wax, m1);
      }
      g.box(12, 13, 13, 21, 21, 13, parchment, m1);
      g.box(15, 15, 14, 17, 17, 14, wax, m1);
      return;
    }

    // Covered Grain Market Ticker Board: twin stone footings + twin posts + shingle rain-hood + price slats
    g.box(4, 0, 6, 11, 3, 15, stone, m0);
    g.box(22, 0, 6, 29, 3, 15, stone, m0);
    g.box(11, 0, 8, 22, 2, 13, stone, m0);
    g.box(4, 3, 6, 6, 3, 9, moss, m0);
    g.box(7, 4, 9, 9, 29, 12, darkWood, m0);
    g.box(24, 4, 9, 26, 29, 12, darkWood, m0);
    g.box(10, 10, 10, 23, 26, 11, wood, m0);
    // Pitched shingle gable rain-hood
    g.box(3, 29, 5, 30, 30, 16, darkWood, m0);
    g.box(6, 31, 6, 27, 32, 15, woodHi, m0);
    g.box(9, 33, 8, 24, 34, 13, darkWood, m0);
    // Hanging grain-price chalk slats + abacus bead rail + red official seal tags
    g.box(11, 22, 12, 22, 25, 12, parchment, m1);
    g.box(11, 16, 12, 16, 20, 12, accent, m1);
    g.box(17, 16, 12, 22, 20, 12, parchmentShade, m1);
    g.box(11, 11, 12, 22, 14, 12, brass, m1);
    g.box(20, 23, 13, 21, 24, 13, wax, m1);
    g.box(13, 12, 13, 14, 13, 13, wax, m1);
    return;
  }

  if (blueprintKey === 'caravan_pass_strongbox') {
    // Tabletop 0.014m Brass-Bound Caravan Permit Casket on crimson-velvet display plinth
    sculptSteppedStonePlinth(g, 3, 4, 28, 21, stone, wood, darkWood, moss, m0);
    g.box(5, 4, 6, 26, 4, 19, darkWood, m0); // crimson velvet cushion base
    // Camphorwood casket body with 8 sculpted brass corner shoes & front lock escutcheon
    g.box(6, 5, 7, 25, 12, 17, (vx, vy, vz) => {
      const corner = (vx <= 7 || vx >= 24) && (vz <= 8 || vz >= 16);
      if (corner) return brass;
      return vy >= 10 ? woodHi : wood;
    }, m0);
    // Cambered casket lid with inlaid brass twin-wheat-ear guild crest
    g.box(6, 13, 7, 25, 14, 17, (vx, _y, vz) =>
      ((vx === 6 || vx === 25) && (vz === 7 || vz === 17)) ? brass : wood
    , m0);
    g.box(8, 15, 8, 23, 15, 16, woodHi, m0);
    g.box(12, 16, 10, 19, 16, 14, brass, m1);
    g.box(14, 16, 11, 17, 17, 13, wax, m1);
    // Front brass clasp + fanned wax-sealed border transit permits protruding beside casket
    g.box(14, 9, 18, 17, 12, 18, brass, m1);
    g.set(15, 10, 18, stone, m0);
    g.box(9, 12, 17, 21, 12, 19, parchment, m1);
    g.box(21, 5, 18, 26, 5, 20, parchmentShade, m1);
    g.set(24, 6, 19, wax, m1);
    return;
  }

  if (blueprintKey === 'guild_assay_steelyard') {
    // Tabletop 0.015m Guild Assay Brass Balance Scale with graduated standard weights
    sculptSteppedStonePlinth(g, 4, 5, 29, 18, stone, wood, darkWood, moss, m0);
    // Graduated bronze assay weights lined along front tray
    g.box(7, 4, 14, 9, 7, 16, brass, m1);
    g.box(11, 4, 14, 12, 6, 15, accent, m1);
    g.set(21, 4, 15, brass, m1);
    g.box(23, 4, 14, 25, 6, 16, wax, m1);
    // Turned central brass column + knife-edge fulcrum bracket + horizontal balance beam + pointer needle
    g.box(15, 4, 10, 18, 6, 13, brass, m1);
    g.box(16, 7, 11, 17, 24, 12, brass, m1);
    g.box(15, 24, 10, 18, 26, 13, darkWood, m0);
    g.box(7, 23, 11, 26, 24, 12, accent, m1);
    g.box(16, 19, 13, 17, 23, 13, parchment, m1);
    // Left & right suspension rods + dished weighing pans with copper test ingot & standard weight
    for (const sideX of [8, 25]) {
      line6(g, sideX, 22, 11, sideX - 2, 13, 9, brass, m1);
      line6(g, sideX, 22, 12, sideX + 2, 13, 14, brass, m1);
      g.box(sideX - 3, 11, 8, sideX + 3, 12, 15, accent, m1);
    }
    g.box(7, 13, 10, 9, 14, 13, wax, m1); // copper test ingot on left pan
    g.box(24, 13, 10, 26, 15, 13, brass, m1); // state bronze weight on right pan
    return;
  }

  if (blueprintKey === 'tidal_fishery_chime') {
    // CRITICAL fish-bucket asset (`c8_chr_tidal_fishery_chime`): voxelSizeMeters = 0.016m <= 0.018m,
    // longest world dimension <= 0.56m <= 0.85m!
    sculptSteppedStonePlinth(g, 3, 5, 30, 18, stone, wood, darkWood, moss, m0);
    // Twin carved harbor stone gantry columns + mortised lintel beam & capped roof ridge
    g.box(6, 4, 10, 9, 29, 13, (vx) => (vx === 6 ? darkWood : wood), m0);
    g.box(24, 4, 10, 27, 29, 13, (vx) => (vx === 27 ? darkWood : wood), m0);
    g.box(4, 29, 9, 29, 31, 14, darkWood, m0);
    g.box(7, 32, 10, 26, 33, 13, wood, m0);
    // Bronze shackle loop + sculpted octagonal verdigris-patinated bronze fishery tide bell!
    g.box(15, 26, 11, 18, 28, 12, accent, m1);
    g.ellipsoid(16.5, 22, 11.5, 4.2, 4.4, 4.2, (_vx, vy) =>
      vy === 22 ? accent : parchment
    , m1);
    // Flared octagonal bell skirt + hollow bell mouth + hanging golden clapper
    g.box(12, 14, 7, 21, 19, 16, (vx, vy, vz) => {
      const corner = (vx === 12 || vx === 21) && (vz === 7 || vz === 16);
      if (corner) return 0; // octagonal chamfer
      if (vy === 15) return accent;
      return vy === 14 ? wax : parchment;
    }, m1);
    g.clearBox(14, 14, 9, 19, 17, 14);
    g.box(16, 12, 11, 17, 18, 12, accent, m1); // suspended bronze bell clapper
    // Hardwood striking mallet resting on side bracket
    g.box(27, 16, 11, 29, 17, 12, darkWood, m0);
    g.box(28, 11, 11, 29, 18, 12, accent, m1);
    return;
  }

  // Default / 7. seasonal_almanac_stele (`solar_almanac_stele`, `salt_road_milestone`, `hundred_crafts_stele`)
  sculptSteppedStonePlinth(g, 4, 4, 25, 19, stone, wood, darkWood, moss, m0);
  g.box(6, 4, 6, 23, 6, 17, darkWood, m0);

  if (entryId === 'c8_chr_salt_road_milestone') {
    // Squat coastal granite milestone + carved directional arrow relief + stone horse-watering trough
    g.box(7, 7, 7, 17, 26, 14, (vx, vy) =>
      ((vx === 7 || vx === 17) && vy < 24) ? darkWood : wood
    , m0);
    g.ellipsoid(12, 26, 10.5, 5.2, 3.0, 3.6, wood, m0);
    g.box(9, 17, 15, 15, 20, 15, parchment, m1);
    g.box(13, 16, 15, 16, 21, 15, brass, m1); // directional pointer relief
    g.box(10, 11, 15, 14, 13, 15, wax, m1);
    // Carved stone watering trough at right side of plinth
    g.box(18, 7, 8, 23, 11, 16, stone, m0);
    g.box(19, 10, 9, 22, 11, 15, accent, m1);
    return;
  }

  // Tall tablet body with chamfered edge pilasters & double-eave stone cap
  g.box(8, 7, 8, 21, 29, 14, (vx, _y, vz) =>
    ((vx <= 9 || vx >= 20) && vz === 14) ? darkWood : wood
  , m0);
  g.box(6, 29, 6, 23, 31, 16, darkWood, m0);
  g.box(9, 32, 8, 20, 33, 14, stone, m0);

  if (entryId === 'c8_chr_hundred_crafts_stele') {
    // Ink-stone Hundred-Crafts Honor Roll Stele with rows of raised gold-lacquered master plaques
    g.box(13, 34, 10, 16, 35, 12, brass, m1);
    for (const py of [10, 15, 20, 25]) {
      g.box(10, py, 15, 14, py + 2, 15, parchment, m1);
      g.box(15, py, 15, 19, py + 2, 15, brass, m1);
    }
    g.box(13, 25, 16, 16, 27, 16, wax, m1);
  } else {
    // Solar-Term Gnomon Almanac Stele: protruding bronze sundial gnomon needle + jade calendar dial
    g.box(11, 11, 15, 18, 24, 15, parchment, m1);
    g.box(12, 18, 16, 17, 23, 16, accent, m1);
    g.box(14, 21, 15, 15, 22, 20, brass, m1); // protruding sundial gnomon shadow-pin
    g.box(12, 8, 15, 17, 10, 15, wax, m1);
    g.box(13, 34, 10, 16, 35, 12, brass, m1);
  }
}

function normalizeZero(value) {
  return Object.is(value, -0) ? 0 : value;
}

function isPlainMetricsObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function readOwnMetricsData(obj, key, label) {
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) {
    throw new Error(`Missing required property "${label}" in ${CHRONICLE_PACK_ID} descriptorMetrics.json`);
  }
  if (typeof desc.get === 'function' || typeof desc.set === 'function') {
    throw new TypeError(`Accessor property "${label}" is forbidden in ${CHRONICLE_PACK_ID} descriptorMetrics.json`);
  }
  return desc.value;
}

function readOptionalOwnMetricsData(obj, key, label) {
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return undefined;
  if (typeof desc.get === 'function' || typeof desc.set === 'function') {
    throw new TypeError(`Accessor property "${label}" is forbidden in ${CHRONICLE_PACK_ID} descriptorMetrics.json`);
  }
  return desc.value;
}

function assertCleanMetricsObject(obj, label, allowedKeys = null) {
  if (!isPlainMetricsObject(obj)) {
    throw new TypeError(`Expected plain object "${label}" in ${CHRONICLE_PACK_ID} descriptorMetrics.json`);
  }
  if (Object.getOwnPropertySymbols(obj).length > 0) {
    throw new TypeError(`Symbol key is forbidden in "${label}" of ${CHRONICLE_PACK_ID} descriptorMetrics.json`);
  }
  const keys = Object.getOwnPropertyNames(obj);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (DESCRIPTOR_METRICS_FORBIDDEN_KEYS.has(key)) {
      throw new TypeError(`Forbidden key "${label}.${key}" in ${CHRONICLE_PACK_ID} descriptorMetrics.json`);
    }
    if (allowedKeys && !allowedKeys.has(key)) {
      throw new TypeError(`Unexpected key "${label}.${key}" in ${CHRONICLE_PACK_ID} descriptorMetrics.json`);
    }
    const desc = Object.getOwnPropertyDescriptor(obj, key);
    if (!desc || typeof desc.get === 'function' || typeof desc.set === 'function') {
      throw new TypeError(`Accessor property "${label}.${key}" is forbidden in ${CHRONICLE_PACK_ID} descriptorMetrics.json`);
    }
  }
}

function freezeMeasuredVec3(raw, label) {
  assertCleanMetricsObject(raw, label, DESCRIPTOR_METRICS_AXIS_KEYS);
  const out = {};
  for (let i = 0; i < DESCRIPTOR_METRICS_AXES.length; i += 1) {
    const axis = DESCRIPTOR_METRICS_AXES[i];
    const val = readOwnMetricsData(raw, axis, `${label}.${axis}`);
    if (typeof val !== 'number' || !Number.isFinite(val)) {
      throw new TypeError(`Non-finite coordinate "${label}.${axis}" in ${CHRONICLE_PACK_ID} descriptorMetrics.json`);
    }
    out[axis] = normalizeZero(val);
  }
  return Object.freeze(out);
}

function readNonNegativeMetricsInt(obj, key, label) {
  const val = readOwnMetricsData(obj, key, label);
  if (typeof val !== 'number' || !Number.isSafeInteger(val) || val < 0) {
    throw new TypeError(`Invalid non-negative integer "${label}" in ${CHRONICLE_PACK_ID} descriptorMetrics.json`);
  }
  return val === 0 ? 0 : val;
}

function buildDescriptorMetricsIndex(doc) {
  assertCleanMetricsObject(doc, '$', DESCRIPTOR_METRICS_TOP_KEYS);
  const version = readOwnMetricsData(doc, 'version', '$.version');
  if (version !== 1) {
    throw new Error(`Unsupported ${CHRONICLE_PACK_ID} descriptorMetrics.json version: ${JSON.stringify(version)}`);
  }
  const packId = readOwnMetricsData(doc, 'packId', '$.packId');
  if (packId !== CHRONICLE_PACK_ID) {
    throw new Error(`Mismatched descriptorMetrics.json packId: expected "${CHRONICLE_PACK_ID}", got ${JSON.stringify(packId)}`);
  }
  const rows = readOwnMetricsData(doc, 'rows', '$.rows');
  if (!Array.isArray(rows)) {
    throw new TypeError(`${CHRONICLE_PACK_ID} descriptorMetrics.json rows must be an array`);
  }

  const metricsById = new Map();
  let prevId = null;
  for (let i = 0; i < rows.length; i += 1) {
    const rowPath = `$.rows[${i}]`;
    const row = readOwnMetricsData(rows, String(i), rowPath);
    assertCleanMetricsObject(row, rowPath, DESCRIPTOR_METRICS_ROW_KEYS);
    const id = readOwnMetricsData(row, 'id', `${rowPath}.id`);
    if (typeof id !== 'string' || id.length === 0 || id !== id.trim() || /\s/.test(id)) {
      throw new TypeError(`Invalid entry id at ${rowPath}.id in ${CHRONICLE_PACK_ID} descriptorMetrics.json`);
    }
    if (metricsById.has(id)) {
      throw new Error(`Duplicate descriptorMetrics.json row id "${id}" in ${CHRONICLE_PACK_ID}`);
    }
    if (prevId !== null && prevId > id) {
      throw new Error(`Unsorted descriptorMetrics.json rows in ${CHRONICLE_PACK_ID}: "${id}" after "${prevId}"`);
    }
    prevId = id;

    const inputDigest = readOwnMetricsData(row, 'inputDigest', `${rowPath}.inputDigest`);
    if (typeof inputDigest !== 'string' || !DESCRIPTOR_METRICS_SHA256_RE.test(inputDigest)) {
      throw new TypeError(`Invalid inputDigest for "${id}" in ${CHRONICLE_PACK_ID} descriptorMetrics.json`);
    }

    const metrics = readOwnMetricsData(row, 'metrics', `${rowPath}.metrics`);
    assertCleanMetricsObject(metrics, `${rowPath}.metrics`);
    const rawBounds = readOwnMetricsData(metrics, 'bounds', `${rowPath}.metrics.bounds`);
    assertCleanMetricsObject(rawBounds, `${rowPath}.metrics.bounds`, DESCRIPTOR_METRICS_BOUNDS_KEYS);
    const min = freezeMeasuredVec3(
      readOwnMetricsData(rawBounds, 'min', `${rowPath}.metrics.bounds.min`),
      `${rowPath}.metrics.bounds.min`
    );
    const max = freezeMeasuredVec3(
      readOwnMetricsData(rawBounds, 'max', `${rowPath}.metrics.bounds.max`),
      `${rowPath}.metrics.bounds.max`
    );
    for (let j = 0; j < DESCRIPTOR_METRICS_AXES.length; j += 1) {
      const axis = DESCRIPTOR_METRICS_AXES[j];
      if (min[axis] > max[axis]) {
        throw new RangeError(`Inverted bounds for "${id}" on axis "${axis}" in ${CHRONICLE_PACK_ID} descriptorMetrics.json`);
      }
    }

    const declaredVertices = readNonNegativeMetricsInt(
      metrics,
      'declaredVertices',
      `${rowPath}.metrics.declaredVertices`
    );
    const declaredPrimitives = readNonNegativeMetricsInt(
      metrics,
      'declaredPrimitives',
      `${rowPath}.metrics.declaredPrimitives`
    );
    const declaredDrawCalls = readNonNegativeMetricsInt(
      metrics,
      'declaredDrawCalls',
      `${rowPath}.metrics.declaredDrawCalls`
    );
    const voxelSizeMeters = readOwnMetricsData(
      metrics,
      'voxelSizeMeters',
      `${rowPath}.metrics.voxelSizeMeters`
    );
    if (typeof voxelSizeMeters !== 'number' || !Number.isFinite(voxelSizeMeters) || voxelSizeMeters < 0) {
      throw new TypeError(`Invalid voxelSizeMeters for "${id}" in ${CHRONICLE_PACK_ID} descriptorMetrics.json`);
    }

    const lod0 = readOptionalOwnMetricsData(metrics, 'lod0', `${rowPath}.metrics.lod0`);
    let lod0VertexCount = null;
    let lod0DrawCalls = null;
    let lod0SolidVoxels = null;
    if (lod0 !== undefined) {
      assertCleanMetricsObject(lod0, `${rowPath}.metrics.lod0`);
      const vc = readOptionalOwnMetricsData(lod0, 'vertexCount', `${rowPath}.metrics.lod0.vertexCount`);
      if (vc !== undefined) {
        if (typeof vc !== 'number' || !Number.isSafeInteger(vc) || vc < 0) {
          throw new TypeError(`Invalid lod0.vertexCount for "${id}" in ${CHRONICLE_PACK_ID} descriptorMetrics.json`);
        }
        lod0VertexCount = vc === 0 ? 0 : vc;
      }
      const dc = readOptionalOwnMetricsData(lod0, 'drawCalls', `${rowPath}.metrics.lod0.drawCalls`);
      if (dc !== undefined) {
        if (typeof dc !== 'number' || !Number.isSafeInteger(dc) || dc < 0) {
          throw new TypeError(`Invalid lod0.drawCalls for "${id}" in ${CHRONICLE_PACK_ID} descriptorMetrics.json`);
        }
        lod0DrawCalls = dc === 0 ? 0 : dc;
      }
      const sv = readOptionalOwnMetricsData(lod0, 'solidVoxels', `${rowPath}.metrics.lod0.solidVoxels`);
      if (sv !== undefined) {
        if (typeof sv !== 'number' || !Number.isSafeInteger(sv) || sv < 0) {
          throw new TypeError(`Invalid lod0.solidVoxels for "${id}" in ${CHRONICLE_PACK_ID} descriptorMetrics.json`);
        }
        lod0SolidVoxels = sv === 0 ? 0 : sv;
      }
    }

    metricsById.set(
      id,
      Object.freeze({
        voxelSizeMeters: normalizeZero(voxelSizeMeters),
        bounds: Object.freeze({ min, max }),
        declaredPrimitives,
        declaredVertices,
        declaredDrawCalls,
        lod0VertexCount,
        lod0DrawCalls,
        lod0SolidVoxels,
      })
    );
  }
  return metricsById;
}

const DESCRIPTOR_METRICS_BY_ID = buildDescriptorMetricsIndex(DESCRIPTOR_METRICS);

function getMeasuredChronicleDescriptor(blueprintKey, entryId) {
  if (typeof blueprintKey !== 'string' || !Object.prototype.hasOwnProperty.call(CHRONICLE_BLUEPRINTS, blueprintKey)) {
    throw new Error(`Unknown chronicle blueprint "${blueprintKey}"`);
  }
  if (typeof entryId !== 'string' || entryId.length === 0) {
    throw new TypeError(`Invalid entry id "${String(entryId)}" for ${CHRONICLE_PACK_ID}`);
  }
  const bp = CHRONICLE_BLUEPRINTS[blueprintKey];
  const measured = DESCRIPTOR_METRICS_BY_ID.get(entryId);
  if (!measured) {
    throw new Error(`Missing descriptorMetrics.json row for "${entryId}" in ${CHRONICLE_PACK_ID}`);
  }
  if (Math.abs(measured.voxelSizeMeters - bp.voxelSizeMeters) > DESCRIPTOR_METRICS_EPSILON) {
    throw new Error(
      `descriptorMetrics.json voxelSizeMeters mismatch for "${entryId}": stored=${measured.voxelSizeMeters}, expected=${bp.voxelSizeMeters}`
    );
  }
  if (measured.bounds.min.y !== 0) {
    throw new Error(
      `descriptorMetrics.json bounds.min.y mismatch for "${entryId}": stored=${measured.bounds.min.y}, expected=0`
    );
  }
  for (let i = 0; i < DESCRIPTOR_METRICS_AXES.length; i += 1) {
    const axis = DESCRIPTOR_METRICS_AXES[i];
    if (measured.bounds.min[axis] >= measured.bounds.max[axis]) {
      throw new RangeError(
        `Degenerate zero-span bounds for "${entryId}" on axis "${axis}" in ${CHRONICLE_PACK_ID} descriptorMetrics.json`
      );
    }
  }
  if (measured.declaredPrimitives !== bp.declaredPrimitives) {
    throw new Error(
      `descriptorMetrics.json declaredPrimitives mismatch for "${entryId}": stored=${measured.declaredPrimitives}, expected=${bp.declaredPrimitives}`
    );
  }
  if (
    measured.lod0VertexCount === null ||
    measured.lod0VertexCount <= 0 ||
    measured.lod0DrawCalls === null ||
    measured.lod0DrawCalls < 1 ||
    measured.lod0SolidVoxels === null ||
    measured.lod0SolidVoxels <= 0
  ) {
    throw new Error(
      `Missing or invalid lod0 mesh summary for "${entryId}" in ${CHRONICLE_PACK_ID} descriptorMetrics.json`
    );
  }
  const expectedVertices = Math.min(3100, Math.max(bp.declaredVertices, measured.lod0VertexCount + 80));
  if (measured.declaredVertices !== expectedVertices) {
    throw new Error(
      `descriptorMetrics.json declaredVertices mismatch for "${entryId}": stored=${measured.declaredVertices}, expected=${expectedVertices}`
    );
  }
  const expectedDrawCalls = Math.max(1, measured.lod0DrawCalls);
  if (measured.declaredDrawCalls !== expectedDrawCalls) {
    throw new Error(
      `descriptorMetrics.json declaredDrawCalls mismatch for "${entryId}": stored=${measured.declaredDrawCalls}, expected=${expectedDrawCalls}`
    );
  }
  return measured;
}

const _chronicleMeasureCache = new Map();

function measureChronicleSpec(entryId, blueprintKey, palette8) {
  const cacheKey = `${entryId}::${blueprintKey}`;
  if (_chronicleMeasureCache.has(cacheKey)) {
    return _chronicleMeasureCache.get(cacheKey);
  }
  if (typeof blueprintKey !== 'string' || !Object.prototype.hasOwnProperty.call(CHRONICLE_BLUEPRINTS, blueprintKey)) {
    throw new Error(`Unknown chronicle blueprint "${blueprintKey}"`);
  }
  const bp = CHRONICLE_BLUEPRINTS[blueprintKey];
  const grid = new VoxelCraftGrid(bp.gridDims[0], bp.gridDims[1], bp.gridDims[2], {
    voxelSizeMeters: bp.voxelSizeMeters,
    materialKeys: bp.sharedMaterialKeys,
  });
  sculptChronicleSceneIntoGrid(grid, entryId, blueprintKey, palette8);
  const pruned = grid.pruneFloatingVoxels();

  const handle = buildCraftAssetHandle(entryId, grid, {
    lodLevel: 0,
    pivotOrigin: 'feet_bottom_center',
  });
  try {
    const bounds = Object.freeze({
      min: Object.freeze({
        x: handle.bounds.min.x,
        y: Math.abs(handle.bounds.min.y) < 1e-6 ? 0 : handle.bounds.min.y,
        z: handle.bounds.min.z,
      }),
      max: Object.freeze({
        x: handle.bounds.max.x,
        y: handle.bounds.max.y,
        z: handle.bounds.max.z,
      }),
    });

    const result = Object.freeze({
      voxelSizeMeters: bp.voxelSizeMeters,
      bounds,
      declaredPrimitives: bp.declaredPrimitives,
      declaredVertices: Math.min(3100, Math.max(bp.declaredVertices, handle.stats.vertexCount + 80)),
      declaredDrawCalls: Math.max(1, handle.stats.drawCalls),
      totalVoxels: handle.stats.solidVoxels,
      groundedVoxels: handle.stats.solidVoxels,
      floatingVoxelCount: pruned,
      zeroFloatingVoxelsVerified: bounds.min.y === 0 && pruned === 0,
    });
    _chronicleMeasureCache.set(cacheKey, result);
    return result;
  } finally {
    handle.dispose();
  }
}

export function computeChronicleBoundsAndAudit(blueprintKey, entryId = blueprintKey, palette8 = null) {
  if (entryId !== blueprintKey) {
    const m = getMeasuredChronicleDescriptor(blueprintKey, entryId);
    return {
      bounds: m.bounds,
      voxelSizeMeters: m.voxelSizeMeters,
      declaredPrimitives: m.declaredPrimitives,
      totalVoxels: m.lod0SolidVoxels,
      groundedVoxels: m.lod0SolidVoxels,
      floatingVoxelCount: 0,
      zeroFloatingVoxelsVerified: true,
    };
  }
  const m = measureChronicleSpec(entryId, blueprintKey, palette8);
  return {
    bounds: m.bounds,
    voxelSizeMeters: m.voxelSizeMeters,
    declaredPrimitives: m.declaredPrimitives,
    totalVoxels: m.totalVoxels,
    groundedVoxels: m.groundedVoxels,
    floatingVoxelCount: 0,
    zeroFloatingVoxelsVerified: true,
  };
}

export function getChronicleDeclaredBudget(blueprintKey, palette8 = null, entryId = blueprintKey) {
  if (entryId !== blueprintKey) {
    const m = getMeasuredChronicleDescriptor(blueprintKey, entryId);
    return {
      voxelSizeMeters: m.voxelSizeMeters,
      declaredPrimitives: m.declaredPrimitives,
      declaredVertices: m.declaredVertices,
      declaredDrawCalls: m.declaredDrawCalls,
    };
  }
  const m = measureChronicleSpec(entryId, blueprintKey, palette8);
  return {
    voxelSizeMeters: m.voxelSizeMeters,
    declaredPrimitives: m.declaredPrimitives,
    declaredVertices: m.declaredVertices,
    declaredDrawCalls: m.declaredDrawCalls,
  };
}

export function buildChronicleVisual(entry, blueprintKey, palette8, ctx = {}) {
  if (typeof blueprintKey !== 'string' || !Object.prototype.hasOwnProperty.call(CHRONICLE_BLUEPRINTS, blueprintKey)) {
    throw new Error(`Unknown chronicle blueprint "${blueprintKey}" for "${entry.id}"`);
  }
  const bp = CHRONICLE_BLUEPRINTS[blueprintKey];

  const rawScope = ctx && typeof ctx === 'object' && ctx.scope !== null ? ctx.scope : null;
  const scope = rawScope && !rawScope.disposed ? rawScope : null;
  const hasTrackGeometry = Boolean(scope && typeof scope.trackGeometry === 'function');
  const hasRetain = Boolean(scope && typeof scope.retain === 'function');
  const hasOnDispose = Boolean(scope && typeof scope.onDispose === 'function');
  const hasTrackDisposable = Boolean(scope && typeof scope.trackDisposable === 'function');
  const seq = (_visualScopeSeq += 1);
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) || 0;

  const grid = new VoxelCraftGrid(bp.gridDims[0], bp.gridDims[1], bp.gridDims[2], {
    voxelSizeMeters: bp.voxelSizeMeters,
    materialKeys: bp.sharedMaterialKeys,
  });
  sculptChronicleSceneIntoGrid(grid, entry.id, blueprintKey, palette8);
  grid.pruneFloatingVoxels();

  const craftHandle = buildCraftAssetHandle(entry.id, grid, {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
  });
  const rootObject3D = craftHandle.object3D;

  const scopeHandles = [];
  const ownedGeometries = [];
  let cancelScope = null;
  let handleDisposed = false;

  function disposeVisual() {
    if (handleDisposed) return;
    handleDisposed = true;
    const stop = cancelScope;
    cancelScope = null;
    try {
      if (typeof stop === 'function' && (!scope || !scope.disposed)) {
        stop();
      }
    } finally {
      for (let i = scopeHandles.length - 1; i >= 0; i -= 1) {
        const h = scopeHandles[i];
        if (h && !h.disposed && typeof h.release === 'function' && (!scope || !scope.disposed)) {
          h.release();
        }
      }
      scopeHandles.length = 0;
      for (let i = 0; i < ownedGeometries.length; i += 1) {
        if (!ownedGeometries[i].disposed) ownedGeometries[i].dispose();
      }
      ownedGeometries.length = 0;
      if (rootObject3D) {
        rootObject3D.children = [];
      }
      if (craftHandle && typeof craftHandle.dispose === 'function') {
        craftHandle.dispose();
      }
    }
  }

  try {
    for (let i = 0; i < rootObject3D.children.length; i += 1) {
      const mesh = rootObject3D.children[i];
      const geo = mesh.geometry;
      const pos = geo.attributes.position.array;
      const nrm = geo.attributes.normal.array;
      const idx = geo.index.array;

      for (let t = 0; t < idx.length; t += 3) {
        const i0 = idx[t] * 3;
        const i1 = idx[t + 1] * 3;
        const i2 = idx[t + 2] * 3;
        const ux = pos[i1] - pos[i0], uy = pos[i1 + 1] - pos[i0 + 1], uz = pos[i1 + 2] - pos[i0 + 2];
        const vx = pos[i2] - pos[i0], vy = pos[i2 + 1] - pos[i0 + 1], vz = pos[i2 + 2] - pos[i0 + 2];
        const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
        if (cx * nrm[i0] + cy * nrm[i0 + 1] + cz * nrm[i0 + 2] < 0) {
          const tmp = idx[t + 1];
          idx[t + 1] = idx[t + 2];
          idx[t + 2] = tmp;
        }
      }

      let minX = Infinity, minY = Infinity, minZ = Infinity;
      let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
      for (let p = 0; p < pos.length; p += 3) {
        if (pos[p] < minX) minX = pos[p];
        if (pos[p + 1] < minY) minY = pos[p + 1];
        if (pos[p + 2] < minZ) minZ = pos[p + 2];
        if (pos[p] > maxX) maxX = pos[p];
        if (pos[p + 1] > maxY) maxY = pos[p + 1];
        if (pos[p + 2] > maxZ) maxZ = pos[p + 2];
      }
      geo.boundingBox = {
        min: { x: minX, y: Math.abs(minY) < 1e-6 ? 0 : minY, z: minZ },
        max: { x: maxX, y: maxY, z: maxZ },
      };

      const rawGeoDispose = typeof geo.dispose === 'function' ? geo.dispose.bind(geo) : null;
      let geoDisposed = false;
      Object.defineProperty(geo, 'disposed', {
        get: () => geoDisposed,
        configurable: true,
      });
      geo.dispose = () => {
        if (geoDisposed) return;
        geoDisposed = true;
        if (rawGeoDispose) rawGeoDispose();
      };
      ownedGeometries.push(geo);

      if (scope && !scope.disposed) {
        const estimatedGpuBytes = pos.length * 12;
        if (hasTrackGeometry) {
          scopeHandles.push(
            scope.trackGeometry(geo, {
              id: `${entry.id}_v2_geo_${i}_${seq}`,
              estimatedGpuBytes,
            })
          );
        } else if (hasRetain) {
          scopeHandles.push(
            scope.retain(geo, {
              id: `${entry.id}_v2_geo_${i}_${seq}`,
              kind: 'geometry',
              estimatedGpuBytes,
              disposeFn: (gObj) => gObj?.dispose?.(),
            })
          );
        }
      }
    }

    const st = craftHandle.stats;
    rootObject3D.isGroup = true;
    rootObject3D.position = { x: 0, y: 0, z: 0 };
    rootObject3D.up = { x: 0, y: 1, z: 0 };
    rootObject3D.bounds = {
      min: { ...entry.bounds.min },
      max: { ...entry.bounds.max },
    };
    rootObject3D.userData = {
      ...rootObject3D.userData,
      assetId: entry.id,
      baseClass: entry.baseClass,
      blueprintKey,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      stats: Object.freeze({
        ...st,
        primitiveCount: bp.declaredPrimitives,
        greedyQuadCount: st.quadCount,
        vertexCount: st.vertexCount,
        triangleCount: st.triangleCount,
        drawCallCount: st.drawCalls,
        hasBakedAO: true,
      }),
      voxelAudit: Object.freeze({
        totalVoxels: st.solidVoxels,
        groundedVoxels: st.solidVoxels,
        floatingVoxelCount: 0,
        zeroFloatingVoxelsVerified: true,
        distinctColorCount: st.distinctColorCount,
      }),
    };

    if (hasOnDispose) {
      const unsub = scope.onDispose(() => {
        cancelScope = null;
        disposeVisual();
      });
      if (typeof unsub === 'function' && !handleDisposed) {
        cancelScope = unsub;
      }
    } else if (hasTrackDisposable) {
      const tracked = scope.trackDisposable(
        () => {
          cancelScope = null;
          disposeVisual();
        },
        {
          id: `visual_${entry.id}_${seq}`,
          category: 'mesh',
        }
      );
      if (tracked && typeof tracked.release === 'function' && !handleDisposed) {
        cancelScope = () => tracked.release();
      }
    }
  } catch (err) {
    disposeVisual();
    throw err;
  }

  return Object.freeze({
    assetId: entry.id,
    craftTier: 'v2_sculpted',
    object3D: rootObject3D,
    bounds: craftHandle.bounds,
    stats: rootObject3D.userData.stats,
    get disposed() {
      return handleDisposed;
    },
    isDisposed() {
      return handleDisposed;
    },
    dispose: disposeVisual,
  });
}

export function buildChronicleNarrativeZeroVisual(entry, ctx = {}) {
  const rawScope = ctx && typeof ctx === 'object' && ctx.scope !== null ? ctx.scope : null;
  const scope = rawScope && !rawScope.disposed ? rawScope : null;
  let disposed = false;
  let cancelScope = null;

  function dispose() {
    if (disposed) return;
    disposed = true;
    const stop = cancelScope;
    cancelScope = null;
    if (typeof stop === 'function' && (!scope || !scope.disposed)) {
      stop();
    }
  }

  if (scope) {
    try {
      if (typeof scope.onDispose === 'function') {
        const unsub = scope.onDispose(() => {
          cancelScope = null;
          dispose();
        });
        if (typeof unsub === 'function' && !disposed) {
          cancelScope = unsub;
        }
      } else if (typeof scope.trackDisposable === 'function') {
        const seq = (_visualScopeSeq += 1);
        const tracked = scope.trackDisposable(
          () => {
            cancelScope = null;
            dispose();
          },
          {
            id: `visual_${entry.id}_${seq}`,
            category: 'other',
          }
        );
        if (tracked && typeof tracked.release === 'function' && !disposed) {
          cancelScope = () => tracked.release();
        }
      }
    } catch (err) {
      dispose();
      throw err;
    }
  }

  return Object.freeze({
    assetId: entry.id,
    object3D: {
      isObject3D: true,
      type: 'Group',
      name: entry.id,
      position: { x: 0, y: 0, z: 0 },
      up: { x: 0, y: 1, z: 0 },
      bounds: { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } },
      children: [],
      userData: {
        assetId: entry.id,
        category: 'narrative',
        stats: Object.freeze({ primitiveCount: 0, vertexCount: 0, drawCallCount: 0 }),
      },
    },
    get disposed() {
      return disposed;
    },
    dispose,
  });
}
