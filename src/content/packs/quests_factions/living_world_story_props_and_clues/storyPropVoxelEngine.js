/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/storyPropVoxelEngine.js
 * V2 Sculpted Ultra-Fine (0.009m - 0.020m) Micro-Voxel Physical Clue Engine
 * (`VoxelCraftGrid` + `buildCraftAssetHandle`, `craftTier: 'v2_sculpted'`, `hasBakedAO: true`)
 * and Multi-Branch Story Descriptor Factory for `pack_c11_living_world_story_props_and_clues`.
 *
 * Strict 4-level relative import isolation & hygiene compliance:
 * - Only imports `../../../../core/VoxelCraftKernel.js`, `../../../../registry/PolymorphicBaseClasses.js`,
 *   `../../../../contracts/validators.js`, and `./descriptorMetrics.json`.
 * - Zero Unicode emoji, zero middle-dot characters, zero Mithril (uses Veinsilver),
 *   zero high-risk external IP, zero smooth Three.js primitives or smooth tokens.
 * - Zero top-level Three.js instantiation.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  InterconnectedSagaThreadNodeBase,
  IsekaiRelicAndGuildArtifactBase,
  QuestChainGraphBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS } from '../../../../contracts/validators.js';
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };

const STORY_CLUE_PACK_ID = 'pack_c11_living_world_story_props_and_clues';
const DESCRIPTOR_METRICS_SHA256_RE = /^[0-9a-f]{64}$/;
const VOXEL_SIZE_EPSILON = 1e-6;
const METRICS_TOP_KEYS = new Set(['version', 'packId', 'rows']);
const METRICS_ROW_KEYS = new Set(['id', 'inputDigest', 'metrics']);
const METRICS_BOUNDS_KEYS = new Set(['min', 'max']);
const METRICS_AXES = Object.freeze(['x', 'y', 'z']);
const METRICS_AXIS_KEYS = new Set(METRICS_AXES);
const METRICS_FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

let _visualScopeSeq = 0;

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
    throw new Error(`Missing required property "${label}" in ${STORY_CLUE_PACK_ID} descriptorMetrics.json`);
  }
  if (typeof desc.get === 'function' || typeof desc.set === 'function') {
    throw new TypeError(`Accessor property "${label}" is forbidden in ${STORY_CLUE_PACK_ID} descriptorMetrics.json`);
  }
  return desc.value;
}

function assertSafeMetricsObject(obj, label, allowedKeys = null) {
  if (!isPlainMetricsObject(obj)) {
    throw new TypeError(`Expected plain object "${label}" in ${STORY_CLUE_PACK_ID} descriptorMetrics.json`);
  }
  if (Object.getOwnPropertySymbols(obj).length > 0) {
    throw new TypeError(`Symbol property is forbidden on "${label}" in ${STORY_CLUE_PACK_ID} descriptorMetrics.json`);
  }
  const keys = Object.getOwnPropertyNames(obj);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (METRICS_FORBIDDEN_KEYS.has(key)) {
      throw new TypeError(`Forbidden key "${label}.${key}" in ${STORY_CLUE_PACK_ID} descriptorMetrics.json`);
    }
    if (allowedKeys && !allowedKeys.has(key)) {
      throw new TypeError(`Unexpected key "${label}.${key}" in ${STORY_CLUE_PACK_ID} descriptorMetrics.json`);
    }
    const desc = Object.getOwnPropertyDescriptor(obj, key);
    if (!desc || typeof desc.get === 'function' || typeof desc.set === 'function') {
      throw new TypeError(`Accessor property "${label}.${key}" is forbidden in ${STORY_CLUE_PACK_ID} descriptorMetrics.json`);
    }
  }
}

function readNonNegativeMetricsInt(obj, key, label) {
  const value = readOwnMetricsData(obj, key, label);
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) {
    throw new TypeError(`Expected non-negative integer "${label}" in ${STORY_CLUE_PACK_ID} descriptorMetrics.json`);
  }
  return value;
}

function freezeMeasuredVec3(raw, label) {
  assertSafeMetricsObject(raw, label, METRICS_AXIS_KEYS);
  const out = {};
  for (let i = 0; i < METRICS_AXES.length; i += 1) {
    const axis = METRICS_AXES[i];
    const value = readOwnMetricsData(raw, axis, `${label}.${axis}`);
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      throw new TypeError(`Non-finite coordinate "${label}.${axis}" in ${STORY_CLUE_PACK_ID} descriptorMetrics.json`);
    }
    out[axis] = normalizeZero(value);
  }
  return Object.freeze(out);
}

function freezeMeasuredBounds(raw, id, label) {
  assertSafeMetricsObject(raw, label, METRICS_BOUNDS_KEYS);
  const minRaw = freezeMeasuredVec3(readOwnMetricsData(raw, 'min', `${label}.min`), `${label}.min`);
  const max = freezeMeasuredVec3(readOwnMetricsData(raw, 'max', `${label}.max`), `${label}.max`);
  const min = Object.freeze({
    x: minRaw.x,
    y: Math.abs(minRaw.y) < 1e-6 ? 0 : minRaw.y,
    z: minRaw.z,
  });
  for (let i = 0; i < METRICS_AXES.length; i += 1) {
    const axis = METRICS_AXES[i];
    if (min[axis] > max[axis]) {
      throw new RangeError(`Inverted bounds for "${id}" on axis "${axis}" in ${STORY_CLUE_PACK_ID} descriptorMetrics.json`);
    }
  }
  return Object.freeze({ min, max });
}

function parseMeasuredMetricsRow(row, rowPath) {
  assertSafeMetricsObject(row, rowPath, METRICS_ROW_KEYS);
  const id = readOwnMetricsData(row, 'id', `${rowPath}.id`);
  if (typeof id !== 'string' || id.length === 0 || id !== id.trim() || /\s/.test(id)) {
    throw new TypeError(`Invalid entry id at ${rowPath}.id in ${STORY_CLUE_PACK_ID} descriptorMetrics.json`);
  }
  const inputDigest = readOwnMetricsData(row, 'inputDigest', `${rowPath}.inputDigest`);
  if (typeof inputDigest !== 'string' || !DESCRIPTOR_METRICS_SHA256_RE.test(inputDigest)) {
    throw new TypeError(`Invalid inputDigest for "${id}" in ${STORY_CLUE_PACK_ID} descriptorMetrics.json`);
  }
  const metricsPath = `${rowPath}.metrics`;
  const metrics = readOwnMetricsData(row, 'metrics', metricsPath);
  assertSafeMetricsObject(metrics, metricsPath);

  const bounds = freezeMeasuredBounds(
    readOwnMetricsData(metrics, 'bounds', `${metricsPath}.bounds`),
    id,
    `${metricsPath}.bounds`
  );
  const lod0Path = `${metricsPath}.lod0`;
  const lod0 = readOwnMetricsData(metrics, 'lod0', lod0Path);
  assertSafeMetricsObject(lod0, lod0Path);
  const vertexCount = readNonNegativeMetricsInt(lod0, 'vertexCount', `${lod0Path}.vertexCount`);
  const drawCalls = readNonNegativeMetricsInt(lod0, 'drawCalls', `${lod0Path}.drawCalls`);
  const declaredVertices = readNonNegativeMetricsInt(metrics, 'declaredVertices', `${metricsPath}.declaredVertices`);
  const declaredPrimitives = readNonNegativeMetricsInt(metrics, 'declaredPrimitives', `${metricsPath}.declaredPrimitives`);
  const declaredDrawCalls = readNonNegativeMetricsInt(metrics, 'declaredDrawCalls', `${metricsPath}.declaredDrawCalls`);
  const voxelSizeMeters = readOwnMetricsData(metrics, 'voxelSizeMeters', `${metricsPath}.voxelSizeMeters`);
  if (typeof voxelSizeMeters !== 'number' || !Number.isFinite(voxelSizeMeters) || voxelSizeMeters <= 0) {
    throw new TypeError(`Invalid voxelSizeMeters for "${id}" in ${STORY_CLUE_PACK_ID} descriptorMetrics.json`);
  }

  return {
    id,
    record: Object.freeze({
      bounds,
      vertexCount,
      drawCalls,
      declaredVertices,
      declaredPrimitives,
      declaredDrawCalls,
      voxelSizeMeters: normalizeZero(voxelSizeMeters),
    }),
  };
}

function buildDescriptorMetricsIndex(doc) {
  assertSafeMetricsObject(doc, '$', METRICS_TOP_KEYS);
  const version = readOwnMetricsData(doc, 'version', '$.version');
  if (version !== 1) {
    throw new Error(`Unsupported ${STORY_CLUE_PACK_ID} descriptorMetrics.json version: ${JSON.stringify(version)}`);
  }
  const packId = readOwnMetricsData(doc, 'packId', '$.packId');
  if (packId !== STORY_CLUE_PACK_ID) {
    throw new Error(`Mismatched descriptorMetrics.json packId: expected "${STORY_CLUE_PACK_ID}", got ${JSON.stringify(packId)}`);
  }
  const rows = readOwnMetricsData(doc, 'rows', '$.rows');
  if (!Array.isArray(rows)) {
    throw new TypeError(`${STORY_CLUE_PACK_ID} descriptorMetrics.json rows must be an array`);
  }
  const byId = new Map();
  let prevId = null;
  for (let i = 0; i < rows.length; i += 1) {
    const rowPath = `$.rows[${i}]`;
    const row = readOwnMetricsData(rows, String(i), rowPath);
    const { id, record } = parseMeasuredMetricsRow(row, rowPath);
    if (byId.has(id)) {
      throw new Error(`Duplicate descriptorMetrics.json row id "${id}" in ${STORY_CLUE_PACK_ID}`);
    }
    if (prevId !== null && prevId > id) {
      throw new Error(`Unsorted descriptorMetrics.json rows in ${STORY_CLUE_PACK_ID}: "${id}" after "${prevId}"`);
    }
    prevId = id;
    byId.set(id, record);
  }
  return byId;
}

const DESCRIPTOR_METRICS_BY_ID = buildDescriptorMetricsIndex(DESCRIPTOR_METRICS);

function getMeasuredClueDescriptorMetrics(entryId) {
  const record = DESCRIPTOR_METRICS_BY_ID.get(entryId);
  if (!record) {
    throw new Error(`Missing descriptorMetrics.json row for "${entryId}" in ${STORY_CLUE_PACK_ID}`);
  }
  return record;
}

export const MAT_MATTE = 0;
export const MAT_EMISSIVE = 1;

export const CLUE_MATERIAL_KEYS = Object.freeze([
  'story_clue_surface_matte',
  'story_clue_glint_emissive',
]);

/**
 * 26-pigment physical evidence & heirloom micro-voxel palette:
 * aged parchment, crimson sealing wax, toothed brass, antique silver, Veinsilver cyan,
 * mud splatter, sea-glass, celadon jade, walnut wood, greysail canvas, and candle/clue glint.
 */
export const CLUE_PALETTE = Object.freeze({
  parchmentCream: 0xf1e6cc,
  vellumAged: 0xd8c59e,
  inkCharcoal: 0x2c2927,
  waxCrimson: 0xc4252d,
  ribbonScarlet: 0xd93b43,

  walnutDark: 0x452d1f,
  oakMid: 0x6e4c34,
  pineLight: 0x9e7753,
  mudStain: 0x564838,
  mossPatina: 0x4b6e3d,

  brassBright: 0xd8a83e,
  brassTarnished: 0x9c7832,
  silverAntique: 0xc2cad2,
  veinsilverCyan: 0x7fd4e6,
  ironDark: 0x474b52,
  ironRusted: 0x7a4632,

  glassSea: 0x58a8b8,
  potionViolet: 0x8d5cb5,
  herbEmerald: 0x3b8456,
  jadeCeladon: 0x7cc4a2,
  rubyGem: 0xe0344c,
  petalGold: 0xeab93b,

  clothSlate: 0x5c6773,
  chalkIvory: 0xf5f2ea,

  warmGlint: 0xffcf6e,
  arcaneGlint: 0x86f0ec,
});

export function hashClue3(x, y, z, seed = 1110) {
  let h = (seed ^ Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Ultra-fine V2 micro-voxel volume backed by `VoxelCraftGrid` (0.009m..0.020m)
 * resting directly on ground/table plane y = 0.00m.
 */
export class ClueVoxelVolume {
  constructor(sx, sy, sz, voxelSize = 0.012) {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
    this.voxelSize = voxelSize;
    const total = this.sx * this.sy * this.sz;
    this.colors = new Uint32Array(total);
    this.materials = new Uint8Array(total);
    this.grid = new VoxelCraftGrid(this.sx, this.sy, this.sz, {
      voxelSizeMeters: voxelSize,
      materialKeys: CLUE_MATERIAL_KEYS,
    });
  }

  inBounds(vx, vy, vz) {
    return vx >= 0 && vx < this.sx && vy >= 0 && vy < this.sy && vz >= 0 && vz < this.sz;
  }

  idx(vx, vy, vz) {
    return vx + this.sx * (vz + this.sz * vy);
  }

  get(vx, vy, vz) {
    if (!this.inBounds(vx, vy, vz)) return 0;
    return this.colors[this.idx(vx, vy, vz)];
  }

  set(vx, vy, vz, hexColor, matBucket = MAT_MATTE) {
    const x = vx | 0;
    const y = vy | 0;
    const z = vz | 0;
    if (!this.inBounds(x, y, z)) return;
    const i = this.idx(x, y, z);
    if (!hexColor) {
      this.colors[i] = 0;
      this.materials[i] = 0;
      this.grid.clearBox(x, y, z, x, y, z);
      return;
    }
    const clean = hexColor >>> 0;
    const m = matBucket & 1;
    this.colors[i] = clean;
    this.materials[i] = m;
    this.grid.set(x, y, z, clean, CLUE_MATERIAL_KEYS[m]);
  }

  clearBox(x0, y0, z0, x1, y1, z1) {
    const ax0 = Math.max(0, Math.min(x0, x1) | 0);
    const ay0 = Math.max(0, Math.min(y0, y1) | 0);
    const az0 = Math.max(0, Math.min(z0, z1) | 0);
    const ax1 = Math.min(this.sx - 1, Math.max(x0, x1) | 0);
    const ay1 = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const az1 = Math.min(this.sz - 1, Math.max(z0, z1) | 0);
    for (let vy = ay0; vy <= ay1; vy += 1) {
      for (let vz = az0; vz <= az1; vz += 1) {
        let idx = this.idx(ax0, vy, vz);
        for (let vx = ax0; vx <= ax1; vx += 1) {
          this.colors[idx] = 0;
          this.materials[idx] = 0;
          idx += 1;
        }
      }
    }
    this.grid.clearBox(ax0, ay0, az0, ax1, ay1, az1);
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, matBucket = MAT_MATTE) {
    const ax0 = Math.max(0, Math.min(x0, x1) | 0);
    const ay0 = Math.max(0, Math.min(y0, y1) | 0);
    const az0 = Math.max(0, Math.min(z0, z1) | 0);
    const ax1 = Math.min(this.sx - 1, Math.max(x0, x1) | 0);
    const ay1 = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const az1 = Math.min(this.sz - 1, Math.max(z0, z1) | 0);
    const isFn = typeof colorOrFn === 'function';
    const m = matBucket & 1;
    const matKey = CLUE_MATERIAL_KEYS[m];

    for (let vy = ay0; vy <= ay1; vy += 1) {
      for (let vz = az0; vz <= az1; vz += 1) {
        let idx = this.idx(ax0, vy, vz);
        for (let vx = ax0; vx <= ax1; vx += 1) {
          const c = isFn ? colorOrFn(vx, vy, vz) : colorOrFn;
          if (c === 0) {
            this.colors[idx] = 0;
            this.materials[idx] = 0;
            this.grid.clearBox(vx, vy, vz, vx, vy, vz);
          } else if (c !== null && c !== undefined) {
            const clean = c >>> 0;
            this.colors[idx] = clean;
            this.materials[idx] = m;
            this.grid.set(vx, vy, vz, clean, matKey);
          }
          idx += 1;
        }
      }
    }
  }

  ellipsoid(cx, cy, cz, rx, ry, rz, colorOrFn, matBucket = MAT_MATTE) {
    const x0 = Math.max(0, Math.floor(cx - rx));
    const x1 = Math.min(this.sx - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry));
    const y1 = Math.min(this.sy - 1, Math.ceil(cy + ry));
    const z0 = Math.max(0, Math.floor(cz - rz));
    const z1 = Math.min(this.sz - 1, Math.ceil(cz + rz));
    const invRx = 1 / Math.max(0.25, rx);
    const invRy = 1 / Math.max(0.25, ry);
    const invRz = 1 / Math.max(0.25, rz);
    const isFn = typeof colorOrFn === 'function';

    for (let vy = y0; vy <= y1; vy += 1) {
      const dy = (vy - cy) * invRy;
      for (let vz = z0; vz <= z1; vz += 1) {
        const dz = (vz - cz) * invRz;
        for (let vx = x0; vx <= x1; vx += 1) {
          const dx = (vx - cx) * invRx;
          if (dx * dx + dy * dy + dz * dz <= 1.0) {
            const c = isFn ? colorOrFn(vx, vy, vz) : colorOrFn;
            if (c) this.set(vx, vy, vz, c, matBucket);
          }
        }
      }
    }
  }

  line6(x0, y0, z0, x1, y1, z1, hexColor, matBucket = MAT_MATTE) {
    let cx = Math.round(x0);
    let cy = Math.round(y0);
    let cz = Math.round(z0);
    const tx = Math.round(x1);
    const ty = Math.round(y1);
    const tz = Math.round(z1);
    this.set(cx, cy, cz, hexColor, matBucket);
    while (cx !== tx || cy !== ty || cz !== tz) {
      const dx = Math.abs(tx - cx);
      const dy = Math.abs(ty - cy);
      const dz = Math.abs(tz - cz);
      if (dx >= dy && dx >= dz) cx += tx > cx ? 1 : -1;
      else if (dy >= dx && dy >= dz) cy += ty > cy ? 1 : -1;
      else cz += tz > cz ? 1 : -1;
      this.set(cx, cy, cz, hexColor, matBucket);
    }
  }
}

/* ============================================================================
 * V2 Sculpted Physical Evidence Stamping Helpers (0 Checkerboard, >= 10 Colors)
 * ========================================================================== */

export function stampClueBaseMat(vol, x0, z0, x1, z1, pal = CLUE_PALETTE, seed = 55) {
  const padTone = (seed % 3 === 0)
    ? pal.clothSlate
    : (seed % 3 === 1 ? shadeColorHex(pal.oakMid, 0.92) : shadeColorHex(pal.walnutDark, 1.15));

  vol.box(x0, 0, z0, x1, 0, z1, (vx, _y, vz) => {
    const corner = (vx <= x0 + 1 || vx >= x1 - 1) && (vz <= z0 + 1 || vz >= z1 - 1);
    if (corner) return pal.brassTarnished;
    if (vx === x0 || vx === x1) return pal.ironDark;
    if (vz === z0 || vz === z1) return pal.walnutDark;
    return pal.oakMid;
  });

  vol.box(x0 + 1, 1, z0 + 1, x1 - 1, 1, z1 - 1, (vx, _y, vz) => {
    if ((vx === x0 + 1 || vx === x1 - 1) && (vz === z0 + 1 || vz === z1 - 1)) {
      return pal.brassBright;
    }
    if (vx === x0 + 1 || vx === x1 - 1 || vz === z0 + 1 || vz === z1 - 1) {
      return pal.walnutDark;
    }
    if (vx <= x0 + 3 && vz <= z0 + 3) return pal.mossPatina;
    if (vx >= x1 - 3 && vz <= z0 + 3) return pal.mudStain;
    return padTone;
  });

  vol.box(x1 - 4, 2, z1 - 2, x1 - 2, 2, z1 - 2, pal.vellumAged);
  vol.set(x1 - 2, 2, z1 - 2, pal.warmGlint, MAT_EMISSIVE);
}

export function stampParchmentAndWaxSeal(vol, x0, vy, z0, x1, z1, pal = CLUE_PALETTE, opts = {}) {
  const sealX = opts.sealX ?? ((x0 + x1) >> 1);
  const sealZ = opts.sealZ ?? ((z0 + z1) >> 1);
  const curlRight = opts.curlRight !== false;

  vol.box(x0, vy, z0, x1, vy, z1, pal.vellumAged);
  vol.box(x0 + 1, vy + 1, z0 + 1, x1 - 1, vy + 1, z1 - 1, (vx, _y, vz) => {
    if (vx >= x0 + 3 && vx <= x1 - 3 && vz >= z0 + 2 && vz <= z1 - 3 && ((vz - z0) % 3 === 0)) {
      if (Math.abs(vx - sealX) > 2 || Math.abs(vz - sealZ) > 2) {
        return pal.inkCharcoal;
      }
    }
    return vz <= z0 + 2 ? pal.vellumAged : pal.parchmentCream;
  });

  if (curlRight && x1 - x0 >= 6) {
    vol.box(x1 - 1, vy + 1, z0 + 1, x1, vy + 2, z1 - 1, pal.parchmentCream);
    vol.box(x1, vy + 2, z0 + 2, x1, vy + 3, z1 - 2, pal.vellumAged);
  } else if (x1 - x0 >= 6) {
    vol.box(x0, vy + 1, z0 + 1, x0 + 1, vy + 2, z1 - 1, pal.parchmentCream);
  }

  if (sealZ + 3 < vol.sz) {
    vol.line6(sealX, vy + 2, sealZ, sealX - 1, vy + 1, Math.min(vol.sz - 2, sealZ + 4), pal.ribbonScarlet);
    vol.line6(sealX, vy + 2, sealZ, sealX + 1, vy + 1, Math.min(vol.sz - 2, sealZ + 3), pal.ribbonScarlet);
  }

  vol.box(sealX - 1, vy + 2, sealZ - 1, sealX + 1, vy + 2, sealZ + 1, pal.waxCrimson);
  vol.set(sealX - 2, vy + 2, sealZ, pal.waxCrimson);
  vol.set(sealX + 2, vy + 2, sealZ, pal.waxCrimson);
  vol.set(sealX, vy + 2, sealZ - 2, pal.waxCrimson);
  vol.set(sealX, vy + 2, sealZ + 2, pal.waxCrimson);
  vol.set(sealX, vy + 3, sealZ, pal.brassBright);
  vol.set(sealX - 1, vy + 3, sealZ, pal.waxCrimson);
  vol.set(sealX + 1, vy + 3, sealZ, pal.waxCrimson);
}

export function stampToothedKey(vol, x0, vy, cz, length, pal = CLUE_PALETTE, metalCol = null) {
  const col = metalCol ?? pal.brassBright;
  const darkCol = shadeColorHex(col, 0.76);
  vol.box(x0, vy, cz - 2, x0 + 3, vy + 1, cz + 2, col);
  vol.clearBox(x0 + 1, vy, cz - 1, x0 + 2, vy + 1, cz + 1);
  vol.set(x0 + 1, vy, cz - 1, pal.mudStain);
  vol.box(x0 + 4, vy, cz - 1, x0 + 4, vy + 1, cz + 1, darkCol);
  vol.box(x0 + 5, vy, cz, x0 + length, vy + 1, cz, col);
  vol.box(x0 + length - 3, vy, cz + 1, x0 + length - 3, vy + 1, cz + 2, col);
  vol.box(x0 + length - 1, vy, cz + 1, x0 + length, vy, cz + 3, darkCol);
  vol.set(x0 + length, vy + 1, cz + 2, col);
}

export function stampBoundWoodenBox(vol, x0, y0, z0, x1, y1, z1, pal = CLUE_PALETTE) {
  const lidSplitY = Math.max(y0 + 1, y1 - 2);
  vol.box(x0, y0, z0, x1, y1, z1, (vx, vy, vz) => {
    const onXEdge = vx === x0 || vx === x1;
    const onZEdge = vz === z0 || vz === z1;
    if (onXEdge && onZEdge) return pal.ironDark;
    if ((onXEdge || onZEdge) && (vy === y0 || vy === lidSplitY || vy === y1)) return pal.ironDark;
    if (vy > lidSplitY) return pal.pineLight;
    return vy % 3 === 0 ? pal.walnutDark : pal.oakMid;
  });
  if (x1 - x0 >= 4 && z1 - z0 >= 4) {
    vol.box(x0 + 1, y1 + 1, z0 + 1, x1 - 1, y1 + 1, z1 - 1, pal.oakMid);
    vol.box(x0 + 2, y1 + 1, z0 + 1, x0 + 2, y1 + 1, z1 - 1, pal.ironDark);
    vol.box(x1 - 2, y1 + 1, z0 + 1, x1 - 2, y1 + 1, z1 - 1, pal.ironDark);
  }
  const midX = (x0 + x1) >> 1;
  const lockZ = Math.min(vol.sz - 1, z1 + 1);
  vol.box(midX - 1, Math.max(y0 + 1, lidSplitY - 1), lockZ, midX + 1, Math.min(y1, lidSplitY + 1), lockZ, pal.brassBright);
  vol.set(midX, lidSplitY, lockZ, pal.inkCharcoal);
}

export function stampLeatherCodex(vol, x0, vy, z0, x1, z1, pageRows, pal = CLUE_PALETTE, coverCol = null) {
  const leather = coverCol ?? pal.walnutDark;
  const h = Math.max(2, pageRows);
  vol.box(x0, vy, z0, x1, vy, z1, (vx, _y, vz) => {
    if ((vx >= x1 - 1) && (vz <= z0 + 1 || vz >= z1 - 1)) return pal.brassBright;
    return leather;
  });
  vol.box(x0 + 1, vy + 1, z0 + 1, x1 - 1, vy + h, z1 - 1, (vx, y) =>
    vx >= x1 - 2 ? ((y & 1) === 0 ? pal.parchmentCream : pal.vellumAged) : pal.parchmentCream
  );
  vol.box(x0, vy, z0, x0 + 1, vy + h + 1, z1, (_vx, _y, vz) =>
    ((vz - z0) % 4 === 1) ? shadeColorHex(leather, 1.28) : leather
  );
  vol.box(x0 + 1, vy + h + 1, z0, x1 - 1, vy + h + 1, z1, (vx, _y, vz) => {
    if (vx >= x1 - 2 && (vz <= z0 + 1 || vz >= z1 - 1)) return pal.brassBright;
    return leather;
  });
  const midZ = (z0 + z1) >> 1;
  vol.box(x1 - 1, vy + 1, midZ - 1, x1, vy + h, midZ + 1, pal.brassBright);
}

/* ============================================================================
 * 6-Neighbor BFS Anti-Floating Verifier & V2 Craft Handle Builder
 * ========================================================================== */

export function countUnsupportedFloatingVoxels(vol) {
  const { sx, sy, sz, colors } = vol;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let vz = 0; vz < sz; vz += 1) {
    for (let vx = 0; vx < sx; vx += 1) {
      const idx = vx + sx * vz;
      if (colors[idx] !== 0) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  const plane = sx * sz;
  while (head < tail) {
    const cur = queue[head++];
    const vy = Math.floor(cur / plane);
    const rem = cur - vy * plane;
    const vz = Math.floor(rem / sx);
    const vx = rem - vz * sx;

    if (vx > 0 && colors[cur - 1] !== 0 && !visited[cur - 1]) { visited[cur - 1] = 1; queue[tail++] = cur - 1; }
    if (vx + 1 < sx && colors[cur + 1] !== 0 && !visited[cur + 1]) { visited[cur + 1] = 1; queue[tail++] = cur + 1; }
    if (vz > 0 && colors[cur - sx] !== 0 && !visited[cur - sx]) { visited[cur - sx] = 1; queue[tail++] = cur - sx; }
    if (vz + 1 < sz && colors[cur + sx] !== 0 && !visited[cur + sx]) { visited[cur + sx] = 1; queue[tail++] = cur + sx; }
    if (vy > 0 && colors[cur - plane] !== 0 && !visited[cur - plane]) { visited[cur - plane] = 1; queue[tail++] = cur - plane; }
    if (vy + 1 < sy && colors[cur + plane] !== 0 && !visited[cur + plane]) { visited[cur + plane] = 1; queue[tail++] = cur + plane; }
  }

  let floating = 0;
  for (let i = 0; i < total; i += 1) {
    if (colors[i] !== 0 && visited[i] === 0) floating += 1;
  }
  return floating;
}

export function pruneAndVerifyClueFloatingVoxels(vol) {
  const { sx, sy, sz, colors } = vol;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let vz = 0; vz < sz; vz += 1) {
    for (let vx = 0; vx < sx; vx += 1) {
      const idx = vx + sx * vz;
      if (colors[idx] !== 0) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  const plane = sx * sz;
  while (head < tail) {
    const cur = queue[head++];
    const vy = Math.floor(cur / plane);
    const rem = cur - vy * plane;
    const vz = Math.floor(rem / sx);
    const vx = rem - vz * sx;

    if (vx > 0 && colors[cur - 1] !== 0 && !visited[cur - 1]) { visited[cur - 1] = 1; queue[tail++] = cur - 1; }
    if (vx + 1 < sx && colors[cur + 1] !== 0 && !visited[cur + 1]) { visited[cur + 1] = 1; queue[tail++] = cur + 1; }
    if (vz > 0 && colors[cur - sx] !== 0 && !visited[cur - sx]) { visited[cur - sx] = 1; queue[tail++] = cur - sx; }
    if (vz + 1 < sz && colors[cur + sx] !== 0 && !visited[cur + sx]) { visited[cur + sx] = 1; queue[tail++] = cur + sx; }
    if (vy > 0 && colors[cur - plane] !== 0 && !visited[cur - plane]) { visited[cur - plane] = 1; queue[tail++] = cur - plane; }
    if (vy + 1 < sy && colors[cur + plane] !== 0 && !visited[cur + plane]) { visited[cur + plane] = 1; queue[tail++] = cur + plane; }
  }

  let pruned = 0;
  for (let vy = 0; vy < sy; vy += 1) {
    for (let vz = 0; vz < sz; vz += 1) {
      for (let vx = 0; vx < sx; vx += 1) {
        const idx = vol.idx(vx, vy, vz);
        if (colors[idx] !== 0 && visited[idx] === 0) {
          vol.set(vx, vy, vz, 0);
          pruned += 1;
        }
      }
    }
  }
  return pruned;
}

export function buildClueVisualHandle(assetId, vol, ctx = {}) {
  const prunedFloatingVoxels = pruneAndVerifyClueFloatingVoxels(vol);
  const floatingAfterPrune = countUnsupportedFloatingVoxels(vol);
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) || 0;

  const craftHandle = buildCraftAssetHandle(assetId, vol.grid, {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
  });
  const object3D = craftHandle.object3D;
  const rawObject3DDispose =
    typeof object3D.dispose === 'function' ? object3D.dispose.bind(object3D) : null;

  const scope = ctx && typeof ctx.scope === 'object' ? ctx.scope : null;
  const retainedHandles = [];
  const ownedGeometries = [];
  const colorSet = new Set();
  const buildSeq = (_visualScopeSeq += 1);
  let disposed = false;
  let detachScope = null;

  function disposeHandle() {
    if (disposed) return;
    disposed = true;
    const stopScope = detachScope;
    detachScope = null;
    try {
      if (stopScope) stopScope();
    } finally {
      for (let i = retainedHandles.length - 1; i >= 0; i -= 1) {
        const h = retainedHandles[i];
        if (h && typeof h.release === 'function' && !h.disposed) h.release();
      }
      retainedHandles.length = 0;
      for (const geom of ownedGeometries) {
        if (geom && typeof geom.dispose === 'function') geom.dispose();
      }
      ownedGeometries.length = 0;
      object3D.children.length = 0;
      if (object3D.userData && typeof object3D.userData === 'object') {
        object3D.userData.disposed = true;
      }
      if (rawObject3DDispose) rawObject3DDispose();
      craftHandle.dispose();
    }
  }

  try {
    for (let i = 0; i < object3D.children.length; i += 1) {
      const child = object3D.children[i];
      const geo = child.geometry;
      const pos = geo.attributes.position.array;
      const nrm = geo.attributes.normal.array;
      const col = geo.attributes.color.array;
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

      let gMinX = Infinity, gMinY = Infinity, gMinZ = Infinity;
      let gMaxX = -Infinity, gMaxY = -Infinity, gMaxZ = -Infinity;
      for (let p = 0; p < pos.length; p += 3) {
        const x = pos[p], y = pos[p + 1], z = pos[p + 2];
        if (x < gMinX) gMinX = x;
        if (y < gMinY) gMinY = y;
        if (z < gMinZ) gMinZ = z;
        if (x > gMaxX) gMaxX = x;
        if (y > gMaxY) gMaxY = y;
        if (z > gMaxZ) gMaxZ = z;
      }
      for (let v = 0; v < geo.attributes.position.count; v += 4) {
        const ci = v * 3;
        const r = Math.round(col[ci] * 255);
        const g = Math.round(col[ci + 1] * 255);
        const b = Math.round(col[ci + 2] * 255);
        colorSet.add((r << 16) | (g << 8) | b);
      }

      geo.boundingBox = {
        min: { x: gMinX, y: Math.abs(gMinY) < 1e-6 ? 0 : gMinY, z: gMinZ },
        max: { x: gMaxX, y: gMaxY, z: gMaxZ },
      };
      let geomDisposed = false;
      const origGeoDispose = typeof geo.dispose === 'function' ? geo.dispose.bind(geo) : null;
      Object.defineProperty(geo, 'disposed', {
        get: () => geomDisposed,
        configurable: true,
      });
      geo.dispose = () => {
        if (geomDisposed) return;
        geomDisposed = true;
        if (origGeoDispose) origGeoDispose();
      };
      ownedGeometries.push(geo);

      if (scope && !scope.disposed) {
        if (typeof scope.trackGeometry === 'function') {
          retainedHandles.push(
            scope.trackGeometry(geo, {
              id: `geom:${assetId}:${buildSeq}:${i}`,
              estimatedGpuBytes: pos.length * 12,
            })
          );
        } else if (typeof scope.retain === 'function') {
          retainedHandles.push(scope.retain(geo, () => geo.dispose(), `geom:${assetId}:${buildSeq}:${i}`));
        }
      }
    }

    if (scope && !scope.disposed) {
      if (typeof scope.trackDisposable === 'function') {
        const tracked = scope.trackDisposable(
          () => {
            detachScope = null;
            disposeHandle();
          },
          {
            id: `visual:${assetId}:${buildSeq}`,
            category: 'mesh',
          }
        );
        if (tracked && typeof tracked.release === 'function') {
          detachScope = () => tracked.release();
        }
      } else if (typeof scope.onDispose === 'function') {
        const cancel = scope.onDispose(() => {
          detachScope = null;
          disposeHandle();
        });
        if (typeof cancel === 'function') {
          detachScope = cancel;
        }
      }
    }
  } catch (err) {
    disposeHandle();
    throw err;
  }

  const st = craftHandle.stats;
  const voxelStats = {
    gridDimensions: { sx: vol.sx, sy: vol.sy, sz: vol.sz },
    voxelSizeMeters: vol.voxelSize,
    solidVoxels: st.solidVoxels,
    prunedFloatingVoxels,
    floatingVoxelsAfterPrune: floatingAfterPrune,
    zeroFloatingVoxelsVerified: floatingAfterPrune === 0,
    vertexCount: st.vertexCount,
    triangleCount: st.triangleCount,
    quadCount: st.quadCount,
    drawCalls: st.drawCalls,
    distinctColors: Math.max(st.distinctColorCount, colorSet.size),
    hasBakedAO: true,
    boundsMinY: Math.abs(craftHandle.bounds.min.y) < 1e-6 ? 0 : craftHandle.bounds.min.y,
    boundsMaxY: craftHandle.bounds.max.y,
  };

  object3D.isGroup = true;
  object3D.assetId = assetId;
  object3D.domain = 'quests_factions';
  object3D.position = { x: 0, y: 0, z: 0 };
  object3D.rotation = { x: 0, y: 0, z: 0 };
  object3D.scale = { x: 1, y: 1, z: 1 };
  object3D.voxelStats = voxelStats;
  object3D.sharedMaterialKeys = [...CLUE_MATERIAL_KEYS];
  object3D.userData = {
    ...object3D.userData,
    assetId,
    domain: 'quests_factions',
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    voxelStats,
    stats: voxelStats,
    disposed: false,
  };
  object3D.dispose = disposeHandle;

  return Object.freeze({
    assetId,
    craftTier: 'v2_sculpted',
    object3D,
    bounds: craftHandle.bounds,
    stats: voxelStats,
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose: disposeHandle,
  });
}

/* ============================================================================
 * C11 Living World Story Prop & Multi-Branch Resolution Descriptor Factory
 * ========================================================================== */

export function createLivingStoryClueDescriptor(spec) {
  if (!spec || typeof spec !== 'object' || typeof spec.id !== 'string' || spec.id.length === 0) {
    throw new TypeError('Valid story clue spec with non-empty id is required');
  }
  const cap = ASSET_BUDGETS[spec.category];
  if (!cap) {
    throw new Error(`Unknown asset budget category "${String(spec.category)}" for "${spec.id}"`);
  }
  const vs = spec.voxelSize ?? 0.012;
  if (typeof vs !== 'number' || !Number.isFinite(vs) || vs <= 0) {
    throw new RangeError(`Invalid voxelSize "${String(vs)}" for "${spec.id}"`);
  }

  const measured = getMeasuredClueDescriptorMetrics(spec.id);
  if (Math.abs(measured.voxelSizeMeters - vs) > VOXEL_SIZE_EPSILON) {
    throw new Error(
      `descriptorMetrics.json voxelSizeMeters mismatch for "${spec.id}": stored=${measured.voxelSizeMeters}, expected=${vs}`
    );
  }
  const measuredBounds = measured.bounds;
  const measuredVertices = measured.vertexCount;
  const measuredDrawCalls = Math.max(1, measured.drawCalls);
  const declaredPrimitives = spec.declaredPrimitives ?? 48;

  const declaredVertices = Math.min(
    cap.maxVertices,
    Math.max(spec.declaredVertices ?? 2600, measuredVertices + 64)
  );
  if (measured.declaredVertices !== declaredVertices) {
    throw new Error(
      `descriptorMetrics.json declaredVertices mismatch for "${spec.id}": stored=${measured.declaredVertices}, expected=${declaredVertices}`
    );
  }
  if (measured.declaredPrimitives !== declaredPrimitives) {
    throw new Error(
      `descriptorMetrics.json declaredPrimitives mismatch for "${spec.id}": stored=${measured.declaredPrimitives}, expected=${declaredPrimitives}`
    );
  }
  if (measured.declaredDrawCalls !== measuredDrawCalls) {
    throw new Error(
      `descriptorMetrics.json declaredDrawCalls mismatch for "${spec.id}": stored=${measured.declaredDrawCalls}, expected=${measuredDrawCalls}`
    );
  }

  const i18nKey = `pack.c11.quests_factions.${spec.id}.name`;
  const i18nLoreKey = `pack.c11.quests_factions.${spec.id}.lore`;

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${spec.id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'story_clue_evidence',
      bounds: measuredBounds,
    }),
  ]);

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 36,
    elevationDeg: 32,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([CLUE_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([CLUE_MATERIAL_KEYS[0]]),
    fixedMaterialIds: Object.freeze([CLUE_MATERIAL_KEYS[1]]),
  });

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: measuredDrawCalls,
    sharedMaterialKeys: CLUE_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: vs,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const resolutionBranches = Object.freeze(
    spec.branches.map((br, idx) =>
      Object.freeze({
        branchId: `${spec.id}_br_${idx + 1}`,
        approachTag: br.approachTag,
        labelZh: br.labelZh,
        summaryZh: br.summaryZh,
      })
    )
  );

  const storyClueMeta = Object.freeze({
    clueTheme: spec.clueTheme,
    witnessHintZh: spec.witnessHintZh,
    resolutionBranches,
  });

  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: true,
    rewardCategory: spec.rewardCategory,
    familyId: spec.familyId,
    variantId: `var_${spec.id}`,
    appearanceSignature: spec.appearanceSignature,
    biomeTags: Object.freeze([...spec.biomeTags]),
    cultureTags: Object.freeze([...spec.cultureTags]),
    sourceEventTags: Object.freeze(['multi_branch_living_story']),
    blueprintEligible: false,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });

  function buildVisual(ctx = {}) {
    const vol = new ClueVoxelVolume(spec.sx, spec.sy, spec.sz, vs);
    spec.sculptFn(vol, CLUE_PALETTE, ctx);
    return buildClueVisualHandle(spec.id, vol, ctx);
  }

  function createInstance() {
    if (spec.baseClass === 'QuestChainGraphBase') {
      return new QuestChainGraphBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        regionId: spec.cultureTags[0],
        recommendedLevel: spec.rarityTier + 1,
        yieldsExhibitIds: [`exh_${spec.id}`],
        startStageId: 'stage_discover_clue',
        stages: [
          {
            id: 'stage_discover_clue',
            titleZh: spec.name,
            objectiveZh: spec.witnessHintZh,
            choices: resolutionBranches.map((br) => ({
              choiceId: br.branchId,
              labelZh: br.labelZh,
              approachTag: br.approachTag,
              outcomeZh: br.summaryZh,
            })),
          },
        ],
      });
    }

    if (spec.baseClass === 'InterconnectedSagaThreadNodeBase') {
      return new InterconnectedSagaThreadNodeBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        sagaArcId: `saga_${spec.familyId}`,
        chapterOrder: 1,
        anchorMedium: 'overworld_event',
        regionOrStratumId: spec.biomeTags[0],
        actorOrObjectId: spec.id,
        worldEchoMutations: {
          setFlags: { [`resolved_${spec.id}`]: true },
          yieldsExhibitId: `exh_${spec.id}`,
          rumorBroadcastZh: spec.witnessHintZh,
          echoResonanceGain: 2,
        },
      });
    }

    return new IsekaiRelicAndGuildArtifactBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: iconRecipe.recipeId,
      tags: [...spec.tags],
      artifactCategory: 'unidentified_relic',
      requiredGuildPlateRank: 'E',
      appraisalDifficultyDc: 11 + spec.rarityTier,
      unidentifiedMask: {
        maskedNameZh: '待查验的旧物证',
        maskedLoreZh: spec.witnessHintZh,
        apparentRarity: 'uncommon',
      },
      revealedTrueState: {
        trueNameZh: spec.name,
        trueLoreZh: spec.lore,
        alignmentAspect: 'blessed',
        trueRarity: spec.rarityTier >= 3 ? 'epic' : 'rare',
      },
    });
  }

  return Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'quests_factions',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: false,
    bounds: measuredBounds,
    colliders,
    budget,
    iconRecipe,
    discoveryMeta,
    storyClueMeta,
    storyResolutionBranches: resolutionBranches,
    createInstance,
    buildVisual,
  });
}
