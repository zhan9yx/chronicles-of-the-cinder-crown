/**
 * @file src/content/packs/subterranean/underdark_fungi_and_crystals/underdarkVoxelMesher.js
 * V2 sculpted 3D voxel cavern grid & dual-material AO-greedy mesher powered by VoxelCraftKernel
 * (26-neighbor 4-corner Baked Vertex AO + directional shading + emissive bioluminescent channel)
 * for `pack_c10_underdark_fungi_and_crystals` (`domain: 'subterranean'`).
 *
 * Strictly zero middle-dot characters, zero smooth primitives, zero dynamic imports,
 * zero external asset loaders, and zero top-level runtime mesh allocations.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const MAT_EMPTY = 0;
export const MAT_ROCK = 1;
export const MAT_GLOW_CRYSTAL = 2;

const UNDERDARK_PACK_ID = 'pack_c10_underdark_fungi_and_crystals';
const UDK_METRICS_SHA256_RE = /^[0-9a-f]{64}$/;
const UDK_METRICS_TOP_KEYS = new Set(['version', 'packId', 'rows']);
const UDK_METRICS_ROW_KEYS = new Set(['id', 'inputDigest', 'metrics']);
const UDK_METRICS_BOUNDS_KEYS = new Set(['min', 'max']);
const UDK_METRICS_SUBMERGED_KEYS = new Set(['bounds', 'span']);
const UDK_METRICS_AXES = Object.freeze(['x', 'y', 'z']);
const UDK_METRICS_AXIS_KEYS = new Set(UDK_METRICS_AXES);
const UDK_METRICS_FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const UDK_LOD_INT_KEYS = Object.freeze([
  'vertexCount',
  'triangleCount',
  'quadCount',
  'primitiveCount',
  'drawCalls',
  'solidVoxels',
  'distinctColorCount',
  'distinctColors',
  'exposedColorCount',
]);

let _underdarkVisualScopeSeq = 0;

function isPlainMetricsObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function readOwnMetricsData(obj, key, label) {
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) {
    throw new Error(`Missing required property "${label}" in ${UNDERDARK_PACK_ID} descriptorMetrics.json`);
  }
  if (typeof desc.get === 'function' || typeof desc.set === 'function') {
    throw new TypeError(`Accessor property "${label}" is forbidden in ${UNDERDARK_PACK_ID} descriptorMetrics.json`);
  }
  return desc.value;
}

function assertCleanMetricsKeys(obj, allowedKeys, label) {
  if (Object.getOwnPropertySymbols(obj).length > 0) {
    throw new TypeError(`Symbol key is forbidden in "${label}" of ${UNDERDARK_PACK_ID} descriptorMetrics.json`);
  }
  const keys = Object.getOwnPropertyNames(obj);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (UDK_METRICS_FORBIDDEN_KEYS.has(key)) {
      throw new TypeError(`Forbidden key "${label}.${key}" in ${UNDERDARK_PACK_ID} descriptorMetrics.json`);
    }
    if (allowedKeys && !allowedKeys.has(key)) {
      throw new TypeError(`Unexpected key "${label}.${key}" in ${UNDERDARK_PACK_ID} descriptorMetrics.json`);
    }
    const desc = Object.getOwnPropertyDescriptor(obj, key);
    if (!desc || typeof desc.get === 'function' || typeof desc.set === 'function') {
      throw new TypeError(`Accessor property "${label}.${key}" is forbidden in ${UNDERDARK_PACK_ID} descriptorMetrics.json`);
    }
  }
}

function freezeMeasuredVec3(raw, label) {
  if (!isPlainMetricsObject(raw)) {
    throw new TypeError(`Invalid vector "${label}" in ${UNDERDARK_PACK_ID} descriptorMetrics.json`);
  }
  assertCleanMetricsKeys(raw, UDK_METRICS_AXIS_KEYS, label);
  const out = {};
  for (let i = 0; i < UDK_METRICS_AXES.length; i += 1) {
    const axis = UDK_METRICS_AXES[i];
    const val = readOwnMetricsData(raw, axis, `${label}.${axis}`);
    if (typeof val !== 'number' || !Number.isFinite(val)) {
      throw new TypeError(`Non-finite coordinate "${label}.${axis}" in ${UNDERDARK_PACK_ID} descriptorMetrics.json`);
    }
    out[axis] = val === 0 ? 0 : val;
  }
  return Object.freeze(out);
}

function freezeMeasuredBounds(raw, label, entryId) {
  if (!isPlainMetricsObject(raw)) {
    throw new TypeError(`Invalid bounds "${label}" in ${UNDERDARK_PACK_ID} descriptorMetrics.json`);
  }
  assertCleanMetricsKeys(raw, UDK_METRICS_BOUNDS_KEYS, label);
  const min = freezeMeasuredVec3(readOwnMetricsData(raw, 'min', `${label}.min`), `${label}.min`);
  const max = freezeMeasuredVec3(readOwnMetricsData(raw, 'max', `${label}.max`), `${label}.max`);
  for (let i = 0; i < UDK_METRICS_AXES.length; i += 1) {
    const axis = UDK_METRICS_AXES[i];
    if (min[axis] > max[axis]) {
      throw new RangeError(
        `Inverted bounds for "${entryId}" on axis "${axis}" at "${label}" in ${UNDERDARK_PACK_ID} descriptorMetrics.json`
      );
    }
  }
  return Object.freeze({ min, max });
}

function readNonNegativeMetricsInt(obj, key, label) {
  const val = readOwnMetricsData(obj, key, label);
  if (typeof val !== 'number' || !Number.isSafeInteger(val) || val < 0) {
    throw new TypeError(`Invalid integer "${label}" in ${UNDERDARK_PACK_ID} descriptorMetrics.json`);
  }
  return val === 0 ? 0 : val;
}

function readPositiveMetricsNumber(obj, key, label) {
  const val = readOwnMetricsData(obj, key, label);
  if (typeof val !== 'number' || !Number.isFinite(val) || val <= 0) {
    throw new TypeError(`Invalid ${key} at "${label}" in ${UNDERDARK_PACK_ID} descriptorMetrics.json`);
  }
  return val;
}

function freezeMeasuredLod(raw, label, entryId) {
  if (!isPlainMetricsObject(raw)) {
    throw new TypeError(`Invalid LOD payload "${label}" in ${UNDERDARK_PACK_ID} descriptorMetrics.json`);
  }
  assertCleanMetricsKeys(raw, null, label);
  const bounds = freezeMeasuredBounds(readOwnMetricsData(raw, 'bounds', `${label}.bounds`), `${label}.bounds`, entryId);
  const buildHash = readOwnMetricsData(raw, 'buildHash', `${label}.buildHash`);
  if (typeof buildHash !== 'string' || !UDK_METRICS_SHA256_RE.test(buildHash)) {
    throw new TypeError(`Invalid buildHash at "${label}.buildHash" in ${UNDERDARK_PACK_ID} descriptorMetrics.json`);
  }
  const out = { bounds, buildHash };
  for (let i = 0; i < UDK_LOD_INT_KEYS.length; i += 1) {
    const key = UDK_LOD_INT_KEYS[i];
    if (Object.prototype.hasOwnProperty.call(raw, key)) {
      out[key] = readNonNegativeMetricsInt(raw, key, `${label}.${key}`);
    }
  }
  if (Object.prototype.hasOwnProperty.call(raw, 'voxelSizeMeters')) {
    out.voxelSizeMeters = readPositiveMetricsNumber(raw, 'voxelSizeMeters', `${label}.voxelSizeMeters`);
  }
  return Object.freeze(out);
}

function freezeSubmergedMeta(raw, label, entryId) {
  if (!isPlainMetricsObject(raw)) {
    throw new TypeError(`Invalid submergedMeta at "${label}" in ${UNDERDARK_PACK_ID} descriptorMetrics.json`);
  }
  assertCleanMetricsKeys(raw, UDK_METRICS_SUBMERGED_KEYS, label);
  const bounds = freezeMeasuredBounds(
    readOwnMetricsData(raw, 'bounds', `${label}.bounds`),
    `${label}.bounds`,
    entryId
  );
  const rawSpan = readOwnMetricsData(raw, 'span', `${label}.span`);
  if (!Array.isArray(rawSpan) || rawSpan.length !== 3) {
    throw new TypeError(`Invalid submergedMeta span at "${label}.span" in ${UNDERDARK_PACK_ID} descriptorMetrics.json`);
  }
  const span = new Array(3);
  for (let i = 0; i < 3; i += 1) {
    const v = readOwnMetricsData(rawSpan, String(i), `${label}.span[${i}]`);
    if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < 1) {
      throw new TypeError(`Invalid submergedMeta span[${i}] at "${label}.span[${i}]" in ${UNDERDARK_PACK_ID} descriptorMetrics.json`);
    }
    span[i] = v;
  }
  return Object.freeze({ bounds, span: Object.freeze(span) });
}

export function buildUnderdarkDescriptorMetricsIndex(doc) {
  if (!isPlainMetricsObject(doc)) {
    throw new TypeError(`${UNDERDARK_PACK_ID} descriptorMetrics.json root must be a plain object`);
  }
  assertCleanMetricsKeys(doc, UDK_METRICS_TOP_KEYS, '$');
  const version = readOwnMetricsData(doc, 'version', '$.version');
  if (version !== 1) {
    throw new Error(`Unsupported ${UNDERDARK_PACK_ID} descriptorMetrics.json version: ${JSON.stringify(version)}`);
  }
  const packId = readOwnMetricsData(doc, 'packId', '$.packId');
  if (packId !== UNDERDARK_PACK_ID) {
    throw new Error(
      `Mismatched descriptorMetrics.json packId: expected "${UNDERDARK_PACK_ID}", got ${JSON.stringify(packId)}`
    );
  }
  const rows = readOwnMetricsData(doc, 'rows', '$.rows');
  if (!Array.isArray(rows)) {
    throw new TypeError(`${UNDERDARK_PACK_ID} descriptorMetrics.json rows must be an array`);
  }
  const metricsById = new Map();
  let prevId = null;
  for (let i = 0; i < rows.length; i += 1) {
    const rowPath = `$.rows[${i}]`;
    const row = readOwnMetricsData(rows, String(i), rowPath);
    if (!isPlainMetricsObject(row)) {
      throw new TypeError(`${UNDERDARK_PACK_ID} descriptorMetrics.json ${rowPath} must be a plain object`);
    }
    assertCleanMetricsKeys(row, UDK_METRICS_ROW_KEYS, rowPath);
    const id = readOwnMetricsData(row, 'id', `${rowPath}.id`);
    if (typeof id !== 'string' || id.length === 0 || id !== id.trim() || /\s/.test(id)) {
      throw new TypeError(`Invalid entry id at ${rowPath}.id in ${UNDERDARK_PACK_ID} descriptorMetrics.json`);
    }
    if (metricsById.has(id)) {
      throw new Error(`Duplicate descriptorMetrics.json row id "${id}" in ${UNDERDARK_PACK_ID}`);
    }
    if (prevId !== null && prevId > id) {
      throw new Error(`Unsorted descriptorMetrics.json rows in ${UNDERDARK_PACK_ID}: "${id}" after "${prevId}"`);
    }
    prevId = id;
    const inputDigest = readOwnMetricsData(row, 'inputDigest', `${rowPath}.inputDigest`);
    if (typeof inputDigest !== 'string' || !UDK_METRICS_SHA256_RE.test(inputDigest)) {
      throw new TypeError(`Invalid inputDigest for "${id}" in ${UNDERDARK_PACK_ID} descriptorMetrics.json`);
    }
    const metrics = readOwnMetricsData(row, 'metrics', `${rowPath}.metrics`);
    if (!isPlainMetricsObject(metrics)) {
      throw new TypeError(`Invalid metrics payload for "${id}" in ${UNDERDARK_PACK_ID} descriptorMetrics.json`);
    }
    assertCleanMetricsKeys(metrics, null, `${rowPath}.metrics`);
    const bounds = Object.prototype.hasOwnProperty.call(metrics, 'bounds')
      ? freezeMeasuredBounds(metrics.bounds, `${rowPath}.metrics.bounds`, id)
      : null;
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
    const voxelSizeMeters = readPositiveMetricsNumber(
      metrics,
      'voxelSizeMeters',
      `${rowPath}.metrics.voxelSizeMeters`
    );
    const lod0 = freezeMeasuredLod(readOwnMetricsData(metrics, 'lod0', `${rowPath}.metrics.lod0`), `${rowPath}.metrics.lod0`, id);
    const lod1 = freezeMeasuredLod(readOwnMetricsData(metrics, 'lod1', `${rowPath}.metrics.lod1`), `${rowPath}.metrics.lod1`, id);
    const submergedMeta = Object.prototype.hasOwnProperty.call(metrics, 'submergedMeta')
      ? freezeSubmergedMeta(metrics.submergedMeta, `${rowPath}.metrics.submergedMeta`, id)
      : null;
    metricsById.set(
      id,
      Object.freeze({
        id,
        inputDigest,
        bounds,
        declaredVertices,
        declaredPrimitives,
        declaredDrawCalls,
        voxelSizeMeters,
        lod0,
        lod1,
        submergedMeta,
      })
    );
  }
  return metricsById;
}

export const UDK_SHARED_MATERIAL_KEYS = Object.freeze([
  'c10_udk_cavern_rock_mycelium_vtx',
  'c10_udk_biolume_crystal_water_vtx',
]);

const INTERNAL_CRAFT_MAT_KEYS = Object.freeze([
  'c10_udk_cavern_rock_mycelium_vtx',
  'c10_udk_emissive_biolume_crystal_water_vtx',
]);

export const UDK_PALETTE = Object.freeze({
  // Wet cavern bedrock & mineral strata (matte AO-shaded)
  basaltDeep: 0x1e222b,
  basaltBase: 0x2d3340,
  slateWet: 0x414b5c,
  shaleGrey: 0x586373,
  limestoneDark: 0x6e6a61,
  limestoneWarm: 0x918a7b,
  calciteCream: 0xc9c0ab,
  calciteIvory: 0xe6dec8,
  travertineGold: 0xc4a268,
  magnetiteBlack: 0x181c24,
  magnetiteSilver: 0x7d8796,

  // Fungal stems, bark, driftwood & wrought iron/bronze (matte AO-shaded)
  stemIvory: 0xd9d2c5,
  stemTaupe: 0xa69b8a,
  capIndigo: 0x2c2e54,
  capVioletDark: 0x4a295e,
  capVioletMid: 0x6e3d85,
  woodearBrown: 0x59342e,
  woodearRusset: 0x824c3e,
  puffballAsh: 0x736c62,
  fungalTimber: 0x4f3a2c,
  fungalPlank: 0x73553f,
  drowWroughtIron: 0x2a2d38,
  duergarCastIron: 0x454852,
  agedBronze: 0xa87939,

  // Bioluminescent gills, spore sacs, translucent crystals & dark-river water (emissive)
  glowCyanDeep: 0x1e7a8c,
  glowCyanBright: 0x45d6e0,
  glowAquaMint: 0x7ef2d4,
  glowVioletBright: 0xb05cff,
  glowMagentaPink: 0xe06ca8,
  glowLanternAmber: 0xe6952e,
  glowGoldVein: 0xf7cf52,
  glowEmeraldSpore: 0x49db7a,
  glowAzureMoss: 0x2f7be0,
  amethystDeep: 0x5d288a,
  amethystLight: 0x9e63d4,
  fluoriteGreen: 0x32b87a,
  fluoriteTeal: 0x3aa6b8,
  moonWhiteCrystal: 0xeaf4fc,
  gypsumFrost: 0xd5e4f0,
  amberResinDeep: 0xb8621b,
  amberResinBright: 0xf0a235,
  darkRiverDeep: 0x142838,
  darkRiverRipple: 0x27516b,
  crimsonRuneLamp: 0xd63c3c,
});

function matKeyForBucket(bucket) {
  return bucket === MAT_GLOW_CRYSTAL ? INTERNAL_CRAFT_MAT_KEYS[1] : INTERNAL_CRAFT_MAT_KEYS[0];
}

export class UnderdarkVoxelGrid {
  constructor(rawSx, rawSy, rawSz, voxelSize = 0.032, scaleOverride = null) {
    const scale = scaleOverride !== null ? scaleOverride : (voxelSize <= 0.020 ? 0.52 : 0.54);
    this._scale = scale;
    this.sx = Math.max(18, Math.ceil(rawSx * scale) + 2);
    this.sy = Math.max(18, Math.ceil(rawSy * scale) + 2);
    this.sz = Math.max(18, Math.ceil(rawSz * scale) + 2);
    this.voxelSize = voxelSize;
    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    this.craftGrid = new VoxelCraftGrid(this.sx, this.sy, this.sz, {
      voxelSizeMeters: voxelSize,
      materialKeys: [...INTERNAL_CRAFT_MAT_KEYS],
    });
  }

  _sc(v) {
    return v * this._scale;
  }

  _sr(v) {
    return Math.max(0.75, v * this._scale);
  }

  inBounds(vx, vy, vz) {
    return vx >= 0 && vx < this.sx && vy >= 0 && vy < this.sy && vz >= 0 && vz < this.sz;
  }

  _setRaw(ix, iy, iz, bucket, hexColor) {
    if (!this.inBounds(ix, iy, iz)) return;
    if (bucket === MAT_EMPTY) {
      this.craftGrid.clear(ix, iy, iz);
      return;
    }
    this.craftGrid.set(ix, iy, iz, (hexColor >>> 0) & 0xffffff, matKeyForBucket(bucket));
  }

  set(vx, vy, vz, bucket, hexColor) {
    this._setRaw(
      Math.round(this._sc(vx)),
      Math.round(this._sc(vy)),
      Math.round(this._sc(vz)),
      bucket,
      hexColor
    );
  }

  clear(vx, vy, vz) {
    this.set(vx, vy, vz, MAT_EMPTY, 0);
  }

  hasNeighbor6Raw(ix, iy, iz) {
    const g = this.craftGrid;
    return (
      g.isSolid(ix - 1, iy, iz) ||
      g.isSolid(ix + 1, iy, iz) ||
      g.isSolid(ix, iy - 1, iz) ||
      g.isSolid(ix, iy + 1, iz) ||
      g.isSolid(ix, iy, iz - 1) ||
      g.isSolid(ix, iy, iz + 1)
    );
  }

  dabOnSurface(vx, vy, vz, bucket, hexColor) {
    const x = Math.max(0, Math.min(this.sx - 1, Math.round(this._sc(vx))));
    let y = Math.max(0, Math.min(this.sy - 1, Math.round(this._sc(vy))));
    const z = Math.max(0, Math.min(this.sz - 1, Math.round(this._sc(vz))));
    while (y > 0 && !this.craftGrid.isSolid(x, y, z) && !this.hasNeighbor6Raw(x, y, z)) {
      y -= 1;
    }
    this._setRaw(x, y, z, bucket, hexColor);
  }

  box(x0, y0, z0, x1, y1, z1, bucket, hexColor) {
    const sx0 = Math.round(this._sc(Math.min(x0, x1)));
    const sx1 = Math.max(sx0, Math.round(this._sc(Math.max(x0, x1))));
    const sy0 = Math.round(this._sc(Math.min(y0, y1)));
    const sy1 = Math.max(sy0, Math.round(this._sc(Math.max(y0, y1))));
    const sz0 = Math.round(this._sc(Math.min(z0, z1)));
    const sz1 = Math.max(sz0, Math.round(this._sc(Math.max(z0, z1))));

    const ax0 = Math.max(0, sx0);
    const ax1 = Math.min(this.sx - 1, sx1);
    const ay0 = Math.max(0, sy0);
    const ay1 = Math.min(this.sy - 1, sy1);
    const az0 = Math.max(0, sz0);
    const az1 = Math.min(this.sz - 1, sz1);
    for (let vy = ay0; vy <= ay1; vy += 1) {
      for (let vz = az0; vz <= az1; vz += 1) {
        for (let vx = ax0; vx <= ax1; vx += 1) {
          this._setRaw(vx, vy, vz, bucket, hexColor);
        }
      }
    }
  }

  octagonalLayer(cx, cz, y0, y1, rx, rz, wallThick, bucket, hexColor) {
    const icx = Math.round(this._sc(cx));
    const icz = Math.round(this._sc(cz));
    const arx = Math.max(1, Math.round(this._sr(rx)));
    const arz = Math.max(1, Math.round(this._sr(rz)));
    const swall = wallThick > 0 ? Math.max(1, Math.round(wallThick * this._scale)) : 0;
    const irx = swall > 0 ? Math.max(0, arx - swall) : 0;
    const irz = swall > 0 ? Math.max(0, arz - swall) : 0;
    const outerCut = Math.max(2, Math.round((arx + arz) * 0.74));
    const innerCut = Math.max(1, Math.round((irx + irz) * 0.74));
    const ay0 = Math.max(0, Math.round(this._sc(y0)));
    const ay1 = Math.min(this.sy - 1, Math.max(ay0, Math.round(this._sc(y1))));

    for (let vy = ay0; vy <= ay1; vy += 1) {
      for (let dz = -arz; dz <= arz; dz += 1) {
        for (let dx = -arx; dx <= arx; dx += 1) {
          const adx = Math.abs(dx);
          const adz = Math.abs(dz);
          if (adx + adz > outerCut) continue;
          const hollow =
            swall > 0 &&
            irx > 0 &&
            irz > 0 &&
            adx <= irx &&
            adz <= irz &&
            adx + adz <= innerCut;
          if (!hollow) {
            this._setRaw(icx + dx, vy, icz + dz, bucket, hexColor);
          }
        }
      }
    }
  }

  /**
   * Sculpts a richly stratified wet subterranean karst/basalt bedrock plinth
   * exposing 7 distinct mineral, moss, and seepage tones.
   */
  sculptCavernBedrock(
    cx,
    cz,
    rx,
    rz,
    accentMossHex = UDK_PALETTE.glowAzureMoss,
    seepHex = UDK_PALETTE.darkRiverDeep
  ) {
    this.octagonalLayer(cx, cz, 0, 1, rx, rz, 0, MAT_ROCK, UDK_PALETTE.basaltDeep);
    this.octagonalLayer(cx, cz, 2, 2, Math.max(2, rx - 1), Math.max(2, rz - 1), 0, MAT_ROCK, UDK_PALETTE.basaltBase);
    this.octagonalLayer(cx, cz, 3, 4, Math.max(2, rx - 2), Math.max(2, rz - 2), 0, MAT_ROCK, UDK_PALETTE.slateWet);
    this.box(cx - rx + 2, 1, cz - 2, cx - rx + 4, 3, cz + 2, MAT_ROCK, UDK_PALETTE.shaleGrey);
    this.box(cx + rx - 4, 1, cz - 2, cx + rx - 2, 3, cz + 2, MAT_GLOW_CRYSTAL, seepHex);
    this.box(cx - 3, 3, cz + rz - 4, cx + 3, 4, cz + rz - 2, MAT_GLOW_CRYSTAL, accentMossHex);
    this.box(cx - 2, 3, cz - rz + 2, cx + 2, 4, cz - rz + 4, MAT_ROCK, UDK_PALETTE.limestoneDark);
  }

  /**
   * Sculpts an organic curved tapered stalk, vine, root, or karst arch along control points
   * `[{ x, y, z, r }]` using 3 clean color bands for efficient AO greedy meshing.
   */
  sculptTaperedStalk(points, bucket, hexBase, hexMid = hexBase, hexTip = hexMid) {
    const scaled = points.map((pt) => ({
      x: this._sc(pt.x),
      y: this._sc(pt.y),
      z: this._sc(pt.z),
      r: this._sr(pt.r ?? 1.5),
    }));
    this.craftGrid.sculptTaperedSpine(scaled, {
      color: hexBase,
      stepsPerSeg: 12,
      colorFn: (_x, _y, _z, globalT) => (globalT < 0.35 ? hexBase : globalT < 0.72 ? hexMid : hexTip),
      matKey: matKeyForBucket(bucket),
    });
  }

  /**
   * Sculpts a domed 3D bioluminescent mushroom umbrella with overhanging scalloped skirt,
   * radial glowing underside gill blades (`MAT_GLOW_CRYSTAL`), multi-tier cap dome,
   * and luminous cap spots!
   */
  sculptRadialGillMushroomCap(
    cx,
    cz,
    gillY,
    rx,
    rz,
    domeH,
    gillHexA,
    gillHexB,
    capDarkHex,
    capMidHex,
    capCrownHex,
    spotHex = null
  ) {
    const icx = Math.round(this._sc(cx));
    const icz = Math.round(this._sc(cz));
    const igy = Math.round(this._sc(gillY));
    const arx = Math.max(2, Math.round(this._sr(rx)));
    const arz = Math.max(2, Math.round(this._sr(rz)));
    const ah = Math.max(2, Math.round(this._sr(domeH)));

    for (let dz = -arz; dz <= arz; dz += 1) {
      const nz = dz / arz;
      for (let dx = -arx; dx <= arx; dx += 1) {
        const nx = dx / arx;
        const r2 = nx * nx + nz * nz;
        if (r2 > 1.0) continue;
        if (r2 > 0.80) {
          this._setRaw(icx + dx, igy, icz + dz, MAT_ROCK, capDarkHex);
        } else {
          const sector = Math.floor(((Math.atan2(dz, dx) + Math.PI) / (Math.PI * 2)) * 8);
          const isBlade = (sector & 1) === 0;
          this._setRaw(
            icx + dx,
            igy,
            icz + dz,
            MAT_GLOW_CRYSTAL,
            isBlade ? gillHexA : gillHexB
          );
        }
      }
    }

    for (let dy = 1; dy <= ah; dy += 1) {
      const t = dy / ah;
      const layerScale = Math.sqrt(Math.max(0.10, 1.0 - t * t * 0.88));
      const lrx = arx * layerScale;
      const lrz = arz * layerScale;
      const isCrown = t > 0.72;
      const domeBucket = isCrown ? MAT_GLOW_CRYSTAL : MAT_ROCK;
      const domeCol = t < 0.36 ? capDarkHex : !isCrown ? capMidHex : capCrownHex;

      for (let dz = -Math.ceil(lrz); dz <= Math.ceil(lrz); dz += 1) {
        for (let dx = -Math.ceil(lrx); dx <= Math.ceil(lrx); dx += 1) {
          const d2 = (dx * dx) / Math.max(1, lrx * lrx) + (dz * dz) / Math.max(1, lrz * lrz);
          if (d2 <= 1.0) {
            this._setRaw(icx + dx, igy + dy, icz + dz, domeBucket, domeCol);
          }
        }
      }
    }

    if (spotHex !== null) {
      const spotY = igy + Math.max(1, Math.round(ah * 0.55));
      const spotR = Math.max(1, Math.round(Math.min(arx, arz) * 0.55));
      for (const [ox, oz] of [
        [spotR, 0],
        [-spotR, 0],
        [0, spotR],
        [0, -spotR],
      ]) {
        let py = spotY + 2;
        while (py > igy && !this.craftGrid.isSolid(icx + ox, py, icz + oz) && !this.hasNeighbor6Raw(icx + ox, py, icz + oz)) {
          py -= 1;
        }
        this._setRaw(icx + ox, py, icz + oz, MAT_GLOW_CRYSTAL, spotHex);
      }
    }
  }

  sculptGlowingMushroomCap(cx, cz, gillY, rx, rz, gillHexA, gillHexB, capDarkHex, capMidHex, capCrownHex) {
    this.sculptRadialGillMushroomCap(
      cx,
      cz,
      gillY,
      rx,
      rz,
      Math.max(4, Math.round(Math.min(rx, rz) * 0.55)),
      gillHexA,
      gillHexB,
      capDarkHex,
      capMidHex,
      capCrownHex,
      gillHexB
    );
  }

  /**
   * Sculpts a slanted or vertical 6-sided hexagonal crystal prism with faceted pyramidal tip!
   */
  sculptHexCrystalPrism(cx, cz, y0, y1, radius, tiltX, tiltZ, bucket, baseHex, midHex, tipHex) {
    const iy0 = Math.max(0, Math.round(this._sc(y0)));
    const iy1 = Math.min(this.sy - 1, Math.max(iy0 + 2, Math.round(this._sc(y1))));
    const scx = this._sc(cx);
    const scz = this._sc(cz);
    const srad = this._sr(radius);
    const stx = this._sc(tiltX);
    const stz = this._sc(tiltZ);
    const span = Math.max(1, iy1 - iy0);
    const tipStart = Math.max(iy0 + 1, iy1 - Math.max(2, Math.round(srad * 1.5)));

    for (let vy = iy0; vy <= iy1; vy += 1) {
      const t = (vy - iy0) / span;
      const curX = scx + stx * t;
      const curZ = scz + stz * t;
      const taper = vy < tipStart ? 1.0 : Math.max(0.25, 1.0 - (vy - tipStart) / Math.max(1, iy1 - tipStart + 0.6));
      const r = Math.max(0.65, srad * taper);
      const col = t < 0.32 ? baseHex : vy < tipStart ? midHex : tipHex;

      const xMin = Math.max(0, Math.floor(curX - r - 1));
      const xMax = Math.min(this.sx - 1, Math.ceil(curX + r + 1));
      const zMin = Math.max(0, Math.floor(curZ - r - 1));
      const zMax = Math.min(this.sz - 1, Math.ceil(curZ + r + 1));
      for (let vz = zMin; vz <= zMax; vz += 1) {
        const adz = Math.abs(vz - curZ);
        for (let vx = xMin; vx <= xMax; vx += 1) {
          const adx = Math.abs(vx - curX);
          if (Math.max(adx, adx * 0.5 + adz * 0.866) <= r + 0.14) {
            this._setRaw(vx, vy, vz, bucket, col);
          }
        }
      }
    }
  }

  /**
   * Sculpts an organic ellipsoidal dome boulder, puffball, or mineral mound with 3-band gradient.
   */
  sculptDomeMound(cx, cy, cz, rx, ry, rz, bucket, baseHex, topHex = baseHex) {
    const midHex = lerpColorHex(baseHex, topHex, 0.5);
    const scx = this._sc(cx);
    const scy = this._sc(cy);
    const scz = this._sc(cz);
    const srx = Math.max(1.0, this._sr(rx));
    const sry = Math.max(1.0, this._sr(ry));
    const srz = Math.max(1.0, this._sr(rz));

    const x0 = Math.max(0, Math.floor(scx - srx));
    const x1 = Math.min(this.sx - 1, Math.ceil(scx + srx));
    const y0 = Math.max(0, Math.floor(scy - sry));
    const y1 = Math.min(this.sy - 1, Math.ceil(scy + sry));
    const z0 = Math.max(0, Math.floor(scz - srz));
    const z1 = Math.min(this.sz - 1, Math.ceil(scz + srz));
    const invY = 1 / Math.max(1, y1 - y0);

    for (let vy = y0; vy <= y1; vy += 1) {
      const ny = (vy - scy) / sry;
      const t = (vy - y0) * invY;
      const col = t < 0.35 ? baseHex : t < 0.72 ? midHex : topHex;
      for (let vz = z0; vz <= z1; vz += 1) {
        const nz = (vz - scz) / srz;
        for (let vx = x0; vx <= x1; vx += 1) {
          const nx = (vx - scx) / srx;
          if (nx * nx + ny * ny + nz * nz <= 1.02) {
            this._setRaw(vx, vy, vz, bucket, col);
          }
        }
      }
    }
  }

  steppedColumn6Connected(x0, y0, z0, x1, y1, z1, padX, padZ, bucket, hexBase, hexTip = hexBase) {
    const r = Math.max(1.0, (Math.max(1, padX) + Math.max(1, padZ)) * 0.65);
    this.sculptTaperedStalk(
      [
        { x: x0, y: y0, z: z0, r: r * 1.15 },
        { x: (x0 + x1) * 0.5, y: (y0 + y1) * 0.5, z: (z0 + z1) * 0.5, r },
        { x: x1, y: y1, z: z1, r: Math.max(0.75, r * 0.75) },
      ],
      bucket,
      hexBase,
      lerpColorHex(hexBase, hexTip, 0.5),
      hexTip
    );
  }

  normalizeGroundBase() {
    const cells = this.craftGrid.cells;
    let minVy = this.sy;
    for (let vy = 0; vy < this.sy; vy += 1) {
      const yOff = vy * this.strideY;
      let found = false;
      for (let i = 0; i < this.strideY; i += 1) {
        if (cells[yOff + i] !== 0) {
          found = true;
          break;
        }
      }
      if (found) {
        minVy = vy;
        break;
      }
    }
    if (minVy === 0 || minVy >= this.sy) return;

    for (let vy = minVy; vy < this.sy; vy += 1) {
      const srcBase = vy * this.strideY;
      const dstBase = (vy - minVy) * this.strideY;
      for (let i = 0; i < this.strideY; i += 1) {
        cells[dstBase + i] = cells[srcBase + i];
      }
    }
    for (let vy = this.sy - minVy; vy < this.sy; vy += 1) {
      const dstBase = vy * this.strideY;
      for (let i = 0; i < this.strideY; i += 1) {
        cells[dstBase + i] = 0;
      }
    }
  }

  pruneFloatingFromGround() {
    const cells = this.craftGrid.cells;
    const total = cells.length;
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    for (let vz = 0; vz < this.sz; vz += 1) {
      const zOff = vz * this.strideZ;
      for (let vx = 0; vx < this.sx; vx += 1) {
        const idx = zOff + vx;
        if (cells[idx] !== 0) {
          visited[idx] = 1;
          queue[tail] = idx;
          tail += 1;
        }
      }
    }

    while (head < tail) {
      const curr = queue[head];
      head += 1;
      const vy = (curr / this.strideY) | 0;
      const rem = curr - vy * this.strideY;
      const vz = (rem / this.strideZ) | 0;
      const vx = rem - vz * this.strideZ;

      if (vx > 0) {
        const n = curr - 1;
        if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
      }
      if (vx + 1 < this.sx) {
        const n = curr + 1;
        if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
      }
      if (vz > 0) {
        const n = curr - this.strideZ;
        if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
      }
      if (vz + 1 < this.sz) {
        const n = curr + this.strideZ;
        if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
      }
      if (vy > 0) {
        const n = curr - this.strideY;
        if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
      }
      if (vy + 1 < this.sy) {
        const n = curr + this.strideY;
        if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
      }
    }

    let pruned = 0;
    for (let i = 0; i < total; i += 1) {
      if (cells[i] !== 0 && !visited[i]) {
        cells[i] = 0;
        pruned += 1;
      }
    }
    return pruned;
  }

  auditConnectivityAndPalette() {
    const cells = this.craftGrid.cells;
    const total = cells.length;
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    let rockCount = 0;
    let glowCrystalCount = 0;
    const colorSet = new Set();

    for (let vy = 0; vy < this.sy; vy += 1) {
      for (let vz = 0; vz < this.sz; vz += 1) {
        for (let vx = 0; vx < this.sx; vx += 1) {
          const idx = vx + vz * this.strideZ + vy * this.strideY;
          const v = cells[idx];
          if (v === 0) continue;
          const matId = (v >>> 24) & 0xff;
          if (matId === MAT_GLOW_CRYSTAL) glowCrystalCount += 1;
          else rockCount += 1;
          colorSet.add(v & 0xffffff);
          if (vy === 0) {
            visited[idx] = 1;
            queue[tail] = idx;
            tail += 1;
          }
        }
      }
    }

    while (head < tail) {
      const curr = queue[head];
      head += 1;
      const vy = (curr / this.strideY) | 0;
      const rem = curr - vy * this.strideY;
      const vz = (rem / this.strideZ) | 0;
      const vx = rem - vz * this.strideZ;

      const tryPush = (nx, ny, nz) => {
        if (nx < 0 || nx >= this.sx || ny < 0 || ny >= this.sy || nz < 0 || nz >= this.sz) return;
        const nIdx = nx + nz * this.strideZ + ny * this.strideY;
        if (visited[nIdx] === 0 && cells[nIdx] !== 0) {
          visited[nIdx] = 1;
          queue[tail] = nIdx;
          tail += 1;
        }
      };

      tryPush(vx + 1, vy, vz);
      tryPush(vx - 1, vy, vz);
      tryPush(vx, vy + 1, vz);
      tryPush(vx, vy - 1, vz);
      tryPush(vx, vy, vz + 1);
      tryPush(vx, vy, vz - 1);
    }

    const solidCount = rockCount + glowCrystalCount;
    return {
      rockCount,
      glowCrystalCount,
      solidCount,
      groundedCount: tail,
      floatingCount: solidCount - tail,
      distinctColors: colorSet.size,
    };
  }
}

function countExposedColorsAcrossBuffers(buffers) {
  const seen = new Set();
  for (const buf of buffers) {
    const col = buf.colors;
    for (let i = 0; i + 2 < col.length; i += 3) {
      const r = Math.round(col[i] * 255);
      const g = Math.round(col[i + 1] * 255);
      const b = Math.round(col[i + 2] * 255);
      seen.add((r << 16) | (g << 8) | b);
    }
  }
  return seen.size;
}

export function createUnderdarkWonderStamper(spec) {
  return function stampWonder(painter, wx = 0, wy = 0, wz = 0) {
    const grid = spec.sculptFn();
    grid.normalizeGroundBase();
    grid.pruneFloatingFromGround();
    const vs = grid.voxelSize;
    const halfX = (grid.sx * vs) * 0.5;
    const halfZ = (grid.sz * vs) * 0.5;
    const cells = grid.craftGrid.cells;

    for (let vy = 0; vy < grid.sy; vy += 1) {
      for (let vz = 0; vz < grid.sz; vz += 1) {
        for (let vx = 0; vx < grid.sx; vx += 1) {
          const idx = vx + vz * grid.strideZ + vy * grid.strideY;
          const v = cells[idx];
          if (v === 0) continue;
          const matId = (v >>> 24) & 0xff;
          const rec = {
            x: Math.round((wx - halfX + vx * vs) * 1000) / 1000,
            y: Math.round((wy + vy * vs) * 1000) / 1000,
            z: Math.round((wz - halfZ + vz * vs) * 1000) / 1000,
            colorHex: v & 0xffffff,
            emissive: matId === MAT_GLOW_CRYSTAL,
          };
          if (Array.isArray(painter)) {
            painter.push(rec);
          } else if (painter && typeof painter.setVoxel === 'function') {
            painter.setVoxel(rec.x, rec.y, rec.z, rec.colorHex, rec.emissive);
          }
        }
      }
    }
  };
}

export function buildUnderdarkVisualHandle(spec, grid, ctx = {}) {
  grid.normalizeGroundBase();
  grid.pruneFloatingFromGround();
  const audit = grid.auditConnectivityAndPalette();

  const craftHandle = buildCraftAssetHandle(spec.id, grid.craftGrid, {
    lodLevel: ctx?.lodLevel ?? 0,
    aoStrength: 0.94,
    heightGroundShade: 0.12,
    pivotOrigin: 'feet_bottom_center',
  });

  const rawScope =
    ctx && typeof ctx.scope === 'object' && ctx.scope !== null ? ctx.scope : null;
  const scope = rawScope && !rawScope.disposed ? rawScope : null;
  const hasRetain = Boolean(scope && typeof scope.retain === 'function');
  const hasOnDispose = Boolean(scope && typeof scope.onDispose === 'function');
  const hasTrackDisposable = Boolean(scope && typeof scope.trackDisposable === 'function');
  const shared =
    ctx && ctx.sharedMaterials && typeof ctx.sharedMaterials === 'object'
      ? ctx.sharedMaterials
      : null;

  const buffers = [];
  const subMeshes = [];
  const children = [];
  const ownedFallbackDisposables = [];
  const retainedHandles = [];
  let disposed = false;
  let cancelScopeHook = null;
  let object3D = null;

  function disposeVisual() {
    if (disposed) return;
    disposed = true;

    const stop = cancelScopeHook;
    cancelScopeHook = null;
    try {
      if (typeof stop === 'function' && (!scope || !scope.disposed)) {
        stop();
      }
    } finally {
      for (let i = retainedHandles.length - 1; i >= 0; i -= 1) {
        const h = retainedHandles[i];
        if (h && typeof h.release === 'function' && !h.disposed && (!scope || !scope.disposed)) {
          h.release();
        }
      }
      retainedHandles.length = 0;

      for (let i = ownedFallbackDisposables.length - 1; i >= 0; i -= 1) {
        const d = ownedFallbackDisposables[i];
        if (d && typeof d.dispose === 'function') {
          d.dispose();
        }
      }
      ownedFallbackDisposables.length = 0;

      buffers.length = 0;
      children.length = 0;
      subMeshes.length = 0;
      if (object3D && object3D.userData) {
        object3D.userData.disposed = true;
      }
      craftHandle.dispose();
    }
  }

  let voxelStats;
  try {
    for (const rawBuf of craftHandle.object3D.buffers) {
      const isEmissiveLayer = rawBuf.materialKey === INTERNAL_CRAFT_MAT_KEYS[1];
      const matIdx = isEmissiveLayer ? 1 : 0;
      const matKey = UDK_SHARED_MATERIAL_KEYS[matIdx];
      rawBuf.materialKey = matKey;
      buffers.push(rawBuf);

      let geomDisposed = false;
      const geometry = {
        isBufferGeometry: true,
        name: `${spec.id}_${matKey}_geo`,
        attributes: {
          position: { array: rawBuf.positions, itemSize: 3, count: rawBuf.vertexCount },
          normal: { array: rawBuf.normals, itemSize: 3, count: rawBuf.vertexCount },
          color: { array: rawBuf.colors, itemSize: 3, count: rawBuf.vertexCount },
        },
        index: { array: rawBuf.indices, itemSize: 1, count: rawBuf.indices.length },
        vertexCount: rawBuf.vertexCount,
        quadCount: rawBuf.quadCount,
        get disposed() {
          return geomDisposed;
        },
        dispose() {
          geomDisposed = true;
        },
      };

      if (hasRetain) {
        try {
          retainedHandles.push(
            scope.retain(geometry, {
              kind: 'geometry',
              estimatedGpuBytes:
                rawBuf.positions.byteLength +
                rawBuf.normals.byteLength +
                rawBuf.colors.byteLength +
                rawBuf.indices.byteLength,
            })
          );
        } catch (err) {
          geometry.dispose();
          throw err;
        }
      } else {
        ownedFallbackDisposables.push(geometry);
      }

      let material = shared && shared[matKey] ? shared[matKey] : null;
      if (!material) {
        let matDisposed = false;
        const createdMaterial = {
          isMaterial: true,
          key: matKey,
          vertexColors: true,
          roughness: matIdx === 1 ? 0.22 : 0.84,
          metalness: matIdx === 1 ? 0.16 : 0.06,
          emissiveIntensity: matIdx === 1 ? 0.72 : 0.0,
          get disposed() {
            return matDisposed;
          },
          dispose() {
            matDisposed = true;
          },
        };
        if (hasRetain) {
          let matHandle;
          try {
            matHandle = scope.retain(createdMaterial, {
              kind: 'material',
              sharedKey: `${spec.id}:${matKey}`,
            });
          } catch (err) {
            createdMaterial.dispose();
            throw err;
          }
          retainedHandles.push(matHandle);
          if (matHandle && matHandle.value && matHandle.value !== createdMaterial) {
            createdMaterial.dispose();
            material = matHandle.value;
          } else {
            material = (matHandle && matHandle.value) || createdMaterial;
          }
        } else {
          ownedFallbackDisposables.push(createdMaterial);
          material = createdMaterial;
        }
      }

      children.push({
        isObject3D: true,
        isMesh: true,
        type: 'Mesh',
        name: `${spec.id}_${matKey}`,
        materialKey: matKey,
        sharedMaterialKey: matKey,
        layerRole: matIdx === 1 ? 'biolume_crystal_water' : 'cavern_rock_mycelium',
        geometry,
        material,
        castShadow: true,
        receiveShadow: true,
      });

      subMeshes.push({
        materialKey: matKey,
        layerRole: matIdx === 1 ? 'biolume_crystal_water' : 'cavern_rock_mycelium',
        primitiveKind: 'greedy_voxel_quads',
        quadCount: rawBuf.quadCount,
        vertexCount: rawBuf.vertexCount,
        positions: rawBuf.positions,
        normals: rawBuf.normals,
        colors: rawBuf.colors,
        indices: rawBuf.indices,
      });
    }

    const exposedDistinctColors = countExposedColorsAcrossBuffers(buffers);
    voxelStats = Object.freeze({
      ...craftHandle.stats,
      voxelSizeMeters: grid.voxelSize,
      rockVoxelCount: audit.rockCount,
      emissiveVoxelCount: audit.glowCrystalCount,
      solidVoxels: audit.solidCount,
      groundedVoxels: audit.groundedCount,
      floatingVoxels: audit.floatingCount,
      distinctColors: audit.distinctColors,
      exposedDistinctColors,
      vertexCount: craftHandle.stats.vertexCount,
      quadCount: craftHandle.stats.quadCount,
      triangleCount: craftHandle.stats.triangleCount,
      drawCalls: buffers.length,
      hasBakedAO: true,
      boundsMinY: craftHandle.bounds.min.y,
      boundsMaxY: craftHandle.bounds.max.y,
    });

    object3D = {
      isObject3D: true,
      isGroup: true,
      type: 'Group',
      name: spec.id,
      assetId: spec.id,
      craftTier: 'v2_sculpted',
      pivotOrigin: 'feet_bottom_center',
      category: 'biome_wonder',
      domain: 'subterranean',
      discoveryMeta: spec.discoveryMeta,
      position: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      bounds: craftHandle.bounds,
      buffers,
      children,
      stats: voxelStats,
      voxelStats,
      mesh: {
        geometryMode: 'greedy_micro_voxel',
        usesSmoothPrimitives: false,
        voxelSizeMeters: grid.voxelSize,
        totalQuads: voxelStats.quadCount,
        totalVertices: voxelStats.vertexCount,
        drawCallCount: voxelStats.drawCalls,
        subMeshes,
      },
      sharedMaterialKeys: [...UDK_SHARED_MATERIAL_KEYS],
      userData: {
        assetId: spec.id,
        craftTier: 'v2_sculpted',
        hasBakedAO: true,
        discoveryMeta: spec.discoveryMeta,
        stats: voxelStats,
        voxelStats,
        disposed: false,
      },
      get disposed() {
        return disposed;
      },
      dispose: disposeVisual,
    };

    if (hasOnDispose) {
      const unsub = scope.onDispose(() => {
        cancelScopeHook = null;
        disposeVisual();
      });
      if (typeof unsub === 'function' && !disposed) {
        cancelScopeHook = unsub;
      }
    } else if (hasTrackDisposable) {
      _underdarkVisualScopeSeq += 1;
      const tracked = scope.trackDisposable(
        () => {
          cancelScopeHook = null;
          disposeVisual();
        },
        {
          id: `underdark_visual_${spec.id}_${_underdarkVisualScopeSeq}`,
          category: 'mesh',
        }
      );
      if (tracked && typeof tracked.release === 'function' && !disposed) {
        cancelScopeHook = () => tracked.release();
      }
    }
  } catch (err) {
    disposeVisual();
    throw err;
  }

  return Object.freeze({
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    bounds: craftHandle.bounds,
    object3D,
    stats: voxelStats,
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose: disposeVisual,
  });
}
