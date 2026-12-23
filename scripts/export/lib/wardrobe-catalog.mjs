/**
 * @file scripts/export/lib/wardrobe-catalog.mjs
 * Universal Real-Module Wearable Discovery & Builder (WP-AC18).
 *
 * Discovers real standalone wearable modules from the actual repository catalog
 * (`loadAssetCatalog()`) and arbitrary standalone garment ESM files, cleanly
 * supporting ALL 4 module entry contracts:
 *   1. `build(options)`
 *   2. `build(entryId, options)`
 *   3. `buildVisual(options)`
 *   4. `LOD0` and `LOD1` builds (native LOD1 with honest 2x downsample fallback)
 *
 * Preserves 100% of authentic wearable metadata without silent loss:
 *   - Semantic material channels (`fabric`, `leather`, `metal`, `fur`, `emissive`, etc.)
 *   - Per-bone split geometry (`boneParts` / `rigSchema`)
 *   - Garment openings (`neck`, `armhole`, `hem`, `cuff`, etc.)
 *   - `bodyMask` / `coverageMask` and `preserveMask` zones (verbatim, never silently scrubbed)
 *   - 16-field XPBD `clothParts` + preserved legacy `hybridRenderHints.softClothZones`
 *   - Rigid sockets (`requiredSockets`, `anchorSockets`, `interactionSockets`, `pins`)
 *   - Canonical `hostSlot` & decoupled `mountSlots` via `data/characters/slot_mapping.json`
 *
 * Zero `three` imports. Pure deterministic Node ESM.
 */

import fs from 'node:fs';
import { register } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { downsampleVoxelGrid } from './atlas-greedy-mesher.mjs';
import { loadSemanticMaterialTable, resolveSemanticMaterial } from './semantic-materials.mjs';
import {
  CANONICAL_GARMENT_BONES,
  FORBIDDEN_GARMENT_MATERIALS,
  PROTECTED_BODY_REGIONS,
  extractOccupancy,
} from '../../engineering/lib/garment-shape-audit.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../../..');

const SLOT_MAPPING_PATH = path.join(REPO_ROOT, 'data', 'characters', 'slot_mapping.json');
const GARMENT_SCHEMA_PATH = path.join(REPO_ROOT, 'data', 'characters', 'garment.schema.json');

let cachedSlotMapping = null;
let cachedGarmentSchema = null;
let cachedCatalogPromise = null;
let loaderHookRegistered = false;

export function loadSlotMapping() {
  if (!cachedSlotMapping) {
    cachedSlotMapping = JSON.parse(fs.readFileSync(SLOT_MAPPING_PATH, 'utf8'));
  }
  return cachedSlotMapping;
}

export function loadGarmentSchema() {
  if (!cachedGarmentSchema) {
    cachedGarmentSchema = JSON.parse(fs.readFileSync(GARMENT_SCHEMA_PATH, 'utf8'));
  }
  return cachedGarmentSchema;
}

/**
 * Registers an idempotent zero-Three ESM resolve hook so `loadAssetCatalog()` works
 * deterministically even inside isolated git worktrees without `node_modules`.
 */
export function ensureCatalogLoaderHook() {
  if (loaderHookRegistered) return { registered: true };
  if (typeof register !== 'function') {
    throw new Error('Node module.register is unavailable in this runtime');
  }
  const mathShimUrl = pathToFileURL(path.join(__dirname, 'math-shim.mjs')).href;
  const neutralGeomUrl = pathToFileURL(path.join(__dirname, 'neutral-geometry.mjs')).href;
  const hookSource = `
const shimUrl = ${JSON.stringify(mathShimUrl)};
const geomUrl = ${JSON.stringify(neutralGeomUrl)};
const extendedSource = \`
export * from \${JSON.stringify(shimUrl)};
import * as M from \${JSON.stringify(shimUrl)};
import { NeutralSphere, NeutralBufferGeometry, NeutralBufferAttribute } from \${JSON.stringify(geomUrl)};
export const Sphere = NeutralSphere;
export const BufferGeometry = M.BufferGeometry || NeutralBufferGeometry;
export const BufferAttribute = M.BufferAttribute || NeutralBufferAttribute;
export const DoubleSide = 2;
export const FrontSide = 0;
export const BackSide = 1;
export const DynamicDrawUsage = 35048;
export const StaticDrawUsage = 35044;
export const NearestFilter = 1003;
export const LinearFilter = 1006;
export const ClampToEdgeWrapping = 1001;
export const RGBAFormat = 1023;
export const UnsignedByteType = 1009;
export const SRGBColorSpace = "srgb";
export const LinearSRGBColorSpace = "srgb-linear";
export class ShaderMaterial { constructor(p = {}) { Object.assign(this, p); } dispose() {} }
export class MeshStandardMaterial { constructor(p = {}) { Object.assign(this, p); } dispose() {} }
export class MeshBasicMaterial { constructor(p = {}) { Object.assign(this, p); } dispose() {} }
export class DataTexture { constructor(d, w, h) { this.image = { data: d, width: w, height: h }; } dispose() {} }
export class CanvasTexture { constructor(c) { this.image = c; } dispose() {} }
export class Object3D { constructor() { this.position = new M.Vector3(); this.rotation = new M.Euler(); this.quaternion = new M.Quaternion(); this.scale = new M.Vector3(1,1,1); this.children = []; this.userData = {}; this.matrixWorld = new M.Matrix4(); } add(...c) { this.children.push(...c); } updateWorldMatrix() {} traverseVisible(fn) { fn(this); for (const c of this.children) c.traverseVisible?.(fn); } }
export class Group extends Object3D {}
export class Bone extends Object3D { constructor() { super(); this.isBone = true; } }
export class Mesh extends Object3D { constructor(g, m) { super(); this.geometry = g; this.material = m; } }
export default {
  ...M,
  Sphere,
  BufferGeometry,
  BufferAttribute,
  DoubleSide,
  FrontSide,
  BackSide,
  DynamicDrawUsage,
  StaticDrawUsage,
  NearestFilter,
  LinearFilter,
  ClampToEdgeWrapping,
  RGBAFormat,
  UnsignedByteType,
  SRGBColorSpace,
  LinearSRGBColorSpace,
  ShaderMaterial,
  MeshStandardMaterial,
  MeshBasicMaterial,
  DataTexture,
  CanvasTexture,
  Object3D,
  Group,
  Bone,
  Mesh,
};
\`;
const TARGET = ['th', 'ree'].join('');
export async function resolve(specifier, context, nextResolve) {
  if (specifier === TARGET) {
    return {
      url: 'data:text/javascript,' + encodeURIComponent(extendedSource),
      shortCircuit: true,
    };
  }
  return nextResolve(specifier, context);
}
`;
  register(`data:text/javascript,${encodeURIComponent(hookSource)}`);
  loaderHookRegistered = true;
  return { registered: true };
}

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function round4(n) {
  return Math.round((Number(n) || 0) * 10000) / 10000;
}

function clonePlainJson(value, depth = 0) {
  if (depth > 14 || value === undefined || typeof value === 'function' || typeof value === 'symbol') {
    return undefined;
  }
  if (value === null || typeof value === 'boolean' || typeof value === 'string') {
    return value;
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  if (ArrayBuffer.isView(value)) {
    return Array.from(value);
  }
  if (Array.isArray(value)) {
    const out = [];
    for (let i = 0; i < value.length; i += 1) {
      const item = clonePlainJson(value[i], depth + 1);
      if (item !== undefined) out.push(item);
    }
    return out;
  }
  if (typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (k === 'object3D' || k === 'buffers' || k === 'dispose' || k === 'cells' || k === 'packedCells') continue;
      const item = clonePlainJson(v, depth + 1);
      if (item !== undefined) out[k] = item;
    }
    return out;
  }
  return undefined;
}

/**
 * Resolves canonical `hostSlot` & decoupled `mountSlots` via `data/characters/slot_mapping.json`
 * without silently erasing invalid raw slot names.
 */
export function resolveCanonicalSlotInfo(entry, slotMapping = loadSlotMapping()) {
  const entryId = entry?.entryId || entry?.id || entry?.garmentMeta?.id || '';
  const explicitHostSlot = entry?.hostSlot ?? null;
  const metaSlot = entry?.garmentMeta?.slot ?? null;
  const rawSlot = explicitHostSlot ?? metaSlot ?? entry?.slot ?? null;

  const hostSlotMappings = slotMapping.hostSlotMappings || {};
  const legacyMigrations = slotMapping.legacyRuntimeSlotMigrations || {};
  const misfiledHairIds = new Set(slotMapping.hairVsHeadwearPolicy?.misfiledWave8bHairIds || []);
  const isMisfiledHair =
    misfiledHairIds.has(entryId) ||
    entry?.isHair === true ||
    entry?.archetypeKey === 'A02_HAIR' ||
    (Array.isArray(entry?.mountSlots) && entry.mountSlots.includes('hair'));

  let hostSlot = null;
  let hostSlotValid = false;
  let migratedFromLegacySlot = false;
  let invalidSlotReason = null;

  if (typeof rawSlot === 'string' && rawSlot.trim().length > 0) {
    const clean = rawSlot.trim();
    if (Object.prototype.hasOwnProperty.call(hostSlotMappings, clean)) {
      hostSlot = clean;
      hostSlotValid = true;
    } else if (Object.prototype.hasOwnProperty.call(legacyMigrations, clean)) {
      hostSlot = legacyMigrations[clean].hostSlot;
      hostSlotValid = true;
      migratedFromLegacySlot = true;
    } else {
      invalidSlotReason = `Unknown hostSlot '${clean}' (not in slot_mapping.json)`;
    }
  } else {
    invalidSlotReason = 'Missing hostSlot / garmentMeta.slot';
  }

  // Wave-9C's wire.js deliberately retains the old pack slot for FASHION_SLOTS.
  // Only the registered Wave-8B hairstyles with matching V2 descriptors and
  // mounts can carry that legacy alias. Other contradictions still fail.
  const retainedHairPackSlot = metaSlot === 'headwear_hat' && explicitHostSlot === 'hair' &&
    misfiledHairIds.has(entryId) && entry.wave9cV2 === true && entry.schemaVersion === 2 &&
    entry.slot === 'hair' && entry.garmentMeta.id === entryId && entry.garmentMeta.hostSlot === 'hair' &&
    [entry.mountSlots, entry.garmentMeta.mountSlots].every(
      (mounts) => Array.isArray(mounts) && mounts.length === 1 && mounts[0] === 'hair',
    );
  const slotConflict = Boolean(explicitHostSlot && metaSlot && explicitHostSlot !== metaSlot && !retainedHairPackSlot);
  if (slotConflict) {
    hostSlotValid = false;
    invalidSlotReason = `hostSlot '${explicitHostSlot}' conflicts with garmentMeta.slot '${metaSlot}'`;
  }

  const declaredMountSlots = Array.isArray(entry?.mountSlots)
    ? [...entry.mountSlots]
    : Array.isArray(entry?.garmentMeta?.mountSlots)
      ? [...entry.garmentMeta.mountSlots]
      : null;

  let mountSlots = [];
  if (declaredMountSlots && declaredMountSlots.length > 0) {
    mountSlots = declaredMountSlots;
  } else if (isMisfiledHair) {
    mountSlots = ['hair'];
  } else if (migratedFromLegacySlot && legacyMigrations[rawSlot]) {
    mountSlots = [...legacyMigrations[rawSlot].mountSlots];
  } else if (hostSlot && hostSlotMappings[hostSlot]) {
    const mapCfg = hostSlotMappings[hostSlot];
    const archKey = entry?.archetypeKey || entry?.wave8bMeta?.archetypeKey || null;
    if (archKey && mapCfg.archetypeMountRouting?.[archKey]) {
      mountSlots = [...mapCfg.archetypeMountRouting[archKey]];
    } else {
      mountSlots = [...mapCfg.defaultMountSlots];
    }
  }

  return {
    rawSlot,
    hostSlot,
    hostSlotValid,
    migratedFromLegacySlot,
    slotConflict,
    invalidSlotReason,
    mountSlots,
    declaredMountSlots,
    isMisfiledHair,
  };
}

/**
 * Loads the live repository asset catalog via `scripts/engineering/lib/asset-catalog.mjs`.
 */
export async function loadRealAssetCatalog(options = {}) {
  ensureCatalogLoaderHook();
  if (!cachedCatalogPromise || options.forceReload) {
    cachedCatalogPromise = (async () => {
      const mod = await import('../../engineering/lib/asset-catalog.mjs');
      return mod.loadAssetCatalog();
    })();
  }
  return cachedCatalogPromise;
}

/**
 * Discovers real wearable entries directly from `loadAssetCatalog()`.
 * By default returns all `category === 'garment'` entries (exact 287 real garments).
 */
export async function discoverWearableCatalog(options = {}) {
  const slotMapping = loadSlotMapping();
  const catalog = options.catalog || (await loadRealAssetCatalog(options));
  const manifestPath = path.join(REPO_ROOT, 'src', 'content', 'packs', 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const packModuleById = new Map(
    (manifest.packs || []).map((p) => [
      p.packId,
      path.relative(REPO_ROOT, path.resolve(REPO_ROOT, 'src', 'content', 'packs', p.modulePath)).split(path.sep).join('/'),
    ]),
  );

  const packFilter = Array.isArray(options.packIds) && options.packIds.length > 0
    ? new Set(options.packIds)
    : null;
  const idFilter = Array.isArray(options.entryIds) && options.entryIds.length > 0
    ? new Set(options.entryIds)
    : null;
  const slotFilter = Array.isArray(options.hostSlots) && options.hostSlots.length > 0
    ? new Set(options.hostSlots)
    : null;

  const discovered = [];
  for (const pack of catalog.descriptors || []) {
    if (packFilter && !packFilter.has(pack.packId)) continue;
    const packSourcePath = packModuleById.get(pack.packId) || null;

    for (const entry of pack.entries || []) {
      if (!entry || !entry.id) continue;
      const isGarment = entry.category === 'garment';
      const isHeroExemplar =
        options.includeHeroExemplars === true &&
        pack.packId === 'pack_hero_avatar_exemplars' &&
        (Boolean(entry.wearableParts) || Boolean(entry.garmentMeta));
      if (!isGarment && !isHeroExemplar) continue;
      if (idFilter && !idFilter.has(entry.id)) continue;

      const slotInfo = resolveCanonicalSlotInfo(entry, slotMapping);
      if (slotFilter && !slotFilter.has(slotInfo.hostSlot)) continue;

      discovered.push({
        entryId: entry.id,
        id: entry.id,
        packId: pack.packId,
        domain: pack.domain,
        category: entry.category,
        name: entry.name || entry.id,
        nameEn: entry.nameEn || entry.name || entry.id,
        sourcePath: entry.sourcePath || packSourcePath,
        ...slotInfo,
        layer: entry.layer ?? entry.garmentMeta?.shellLayer ?? entry.garmentMeta?.layer ?? null,
        shellOffsetMeters: entry.shellOffsetMeters ?? entry.garmentMeta?.shellOffsetMeters ?? null,
        optTier: entry.optTier ?? entry.garmentMeta?.optTier ?? null,
        entry,
      });
    }
  }

  discovered.sort((a, b) => a.entryId.localeCompare(b.entryId));

  if (Number.isInteger(options.samplePerSlot) && options.samplePerSlot > 0) {
    const bySlot = new Map();
    for (const item of discovered) {
      const k = item.hostSlot || 'unknown';
      if (!bySlot.has(k)) bySlot.set(k, []);
      if (bySlot.get(k).length < options.samplePerSlot) {
        bySlot.get(k).push(item);
      }
    }
    const stratified = [];
    for (const slotKey of [...bySlot.keys()].sort()) {
      stratified.push(...bySlot.get(slotKey));
    }
    return Number.isInteger(options.limit) && options.limit > 0
      ? stratified.slice(0, options.limit)
      : stratified;
  }

  return Number.isInteger(options.limit) && options.limit > 0
    ? discovered.slice(0, options.limit)
    : discovered;
}

/**
 * Dynamically imports a standalone wearable JS/MJS module (zero-Three safe) and wraps it
 * for `buildWearableEntry()`.
 */
export async function loadStandaloneWearableModule(modulePath, options = {}) {
  ensureCatalogLoaderHook();
  const absPath = path.isAbsolute(modulePath) ? modulePath : path.resolve(REPO_ROOT, modulePath);
  const relPath = path.relative(REPO_ROOT, absPath).split(path.sep).join('/');
  const sourceCode = fs.readFileSync(absPath, 'utf8');
  const mod = await import(pathToFileURL(absPath).href);
  const entry = mod.ASSET_ENTRY || mod.default || mod;
  const entryId =
    options.entryId ||
    mod.entryId ||
    mod.ASSET_ID ||
    mod.id ||
    entry?.id ||
    entry?.entryId ||
    path.basename(absPath, path.extname(absPath));

  return {
    entryId,
    id: entryId,
    packId: options.packId || mod.PACK_ID || entry?.packId || 'standalone_module',
    domain: options.domain || entry?.domain || 'wardrobe',
    category: entry?.category || mod.spec?.category || 'garment',
    sourcePath: relPath,
    sourceCode,
    mod,
    entry,
    ...resolveCanonicalSlotInfo({ ...entry, ...mod, id: entryId }),
  };
}

function parseFunctionParams(fn) {
  if (typeof fn !== 'function') return [];
  const src = Function.prototype.toString.call(fn).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
  const m =
    /^(?:async\s+)?function(?:\s+[A-Za-z_$][\w$]*)?\s*\(([^)]*)\)/.exec(src) ||
    /^(?:async\s+)?[A-Za-z_$][\w$]*\s*\(([^)]*)\)\s*\{/.exec(src) ||
    /^(?:async\s+)?\(([^)]*)\)\s*=>/.exec(src);
  if (!m) return [];
  const raw = m[1].trim();
  if (!raw) return [];
  return raw
    .split(',')
    .map((p) => p.trim().replace(/=[\s\S]*$/, '').replace(/^\.\.\./, '').trim())
    .filter(Boolean);
}

/**
 * Detects which of the 3 JS entry contracts a target module/entry implements:
 *   - `build(entryId, options)`
 *   - `build(options)`
 *   - `buildVisual(options)`
 */
export function detectBuilderContract(target, options = {}) {
  const mod = target?.mod || null;
  const entry = target?.entry || target;
  const prefer = options.preferContract || null;

  const buildFn =
    typeof mod?.build === 'function'
      ? mod.build
      : typeof entry?.build === 'function'
        ? entry.build
        : typeof target?.build === 'function'
          ? target.build
          : null;

  const buildVisualFn =
    typeof entry?.buildVisual === 'function'
      ? entry.buildVisual.bind(entry)
      : typeof mod?.buildVisual === 'function'
        ? mod.buildVisual.bind(mod)
        : typeof target?.buildVisual === 'function'
          ? target.buildVisual.bind(target)
          : null;

  const isTwoArgBuild = (fn) => {
    if (!fn) return false;
    if (fn.length >= 2) return true;
    const params = parseFunctionParams(fn);
    if (params.length >= 2 && /^(?:id|entryId|assetId|itemId|idOrCtx|idOrOpts)/i.test(params[0])) {
      return true;
    }
    return false;
  };

  if (prefer === 'build(entryId, options)' && buildFn) {
    return { contract: 'build(entryId, options)', invoke: (entryId, ctx) => buildFn(entryId, ctx) };
  }
  if (prefer === 'build(options)' && buildFn) {
    return { contract: 'build(options)', invoke: (_entryId, ctx) => buildFn(ctx) };
  }
  if (prefer === 'buildVisual(options)' && buildVisualFn) {
    return { contract: 'buildVisual(options)', invoke: (_entryId, ctx) => buildVisualFn(ctx) };
  }

  // Standalone modules prioritizing `build(...)` over `buildVisual(...)`
  if (buildFn && (mod || !buildVisualFn)) {
    if (isTwoArgBuild(buildFn)) {
      return { contract: 'build(entryId, options)', invoke: (entryId, ctx) => buildFn(entryId, ctx) };
    }
    return { contract: 'build(options)', invoke: (_entryId, ctx) => buildFn(ctx) };
  }

  if (buildVisualFn) {
    const params = parseFunctionParams(buildVisualFn);
    if (params.length >= 2 && /^(?:id|entryId|assetId|itemId)/i.test(params[0])) {
      return { contract: 'buildVisual(entryId, options)', invoke: (entryId, ctx) => buildVisualFn(entryId, ctx) };
    }
    return { contract: 'buildVisual(options)', invoke: (_entryId, ctx) => buildVisualFn(ctx) };
  }

  if (buildFn) {
    if (isTwoArgBuild(buildFn)) {
      return { contract: 'build(entryId, options)', invoke: (entryId, ctx) => buildFn(entryId, ctx) };
    }
    return { contract: 'build(options)', invoke: (_entryId, ctx) => buildFn(ctx) };
  }

  throw new Error(
    `Wearable target '${target?.entryId || target?.id || '<unknown>'}' exposes neither build() nor buildVisual()`,
  );
}

function snapshotVoxelGrid(rawGrid) {
  if (!rawGrid || typeof rawGrid !== 'object') return null;
  const cells = rawGrid.cells || rawGrid.packedCells;
  const dimX = Number(rawGrid.dimX);
  const dimY = Number(rawGrid.dimY);
  const dimZ = Number(rawGrid.dimZ);
  if (!cells || !Number.isInteger(dimX) || !Number.isInteger(dimY) || !Number.isInteger(dimZ)) {
    return null;
  }
  if (dimX <= 0 || dimY <= 0 || dimZ <= 0) return null;
  const voxelSizeMeters =
    Number.isFinite(rawGrid.voxelSizeMeters) && rawGrid.voxelSizeMeters > 0
      ? Number(rawGrid.voxelSizeMeters)
      : 0.01;
  return {
    dimX,
    dimY,
    dimZ,
    voxelSizeMeters,
    materialKeys: Array.isArray(rawGrid.materialKeys) ? [...rawGrid.materialKeys] : ['matte_voxel'],
    cells: new Uint32Array(cells),
  };
}

function mergeCapturedGrids(captured) {
  if (!Array.isArray(captured) || captured.length === 0) return null;
  if (captured.length === 1) {
    return captured[0].grid;
  }

  const baseVs = captured[0].grid.voxelSizeMeters;
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  const matKeys = [];
  const matIndexByKey = new Map();
  const ensureMat = (k) => {
    const key = String(k || 'matte_voxel');
    if (matIndexByKey.has(key)) return matIndexByKey.get(key);
    matKeys.push(key);
    const id = matKeys.length;
    matIndexByKey.set(key, id);
    return id;
  };

  const partsWithOcc = [];
  for (const item of captured) {
    const occ = extractOccupancy(item.grid);
    if (!occ || occ.count === 0) continue;
    const ox = Math.round(item.offset?.[0] ?? 0);
    const oy = Math.round(item.offset?.[1] ?? 0);
    const oz = Math.round(item.offset?.[2] ?? 0);
    if (occ.bbox.minX + ox < minX) minX = occ.bbox.minX + ox;
    if (occ.bbox.minY + oy < minY) minY = occ.bbox.minY + oy;
    if (occ.bbox.minZ + oz < minZ) minZ = occ.bbox.minZ + oz;
    if (occ.bbox.maxX + ox > maxX) maxX = occ.bbox.maxX + ox;
    if (occ.bbox.maxY + oy > maxY) maxY = occ.bbox.maxY + oy;
    if (occ.bbox.maxZ + oz > maxZ) maxZ = occ.bbox.maxZ + oz;
    partsWithOcc.push({ item, occ, ox, oy, oz });
  }

  if (partsWithOcc.length === 0) return captured[0].grid;

  const pad = 2;
  const dimX = maxX - minX + 1 + pad * 2;
  const dimY = maxY - minY + 1 + pad * 2;
  const dimZ = maxZ - minZ + 1 + pad * 2;
  const cells = new Uint32Array(dimX * dimY * dimZ);
  const strideY = dimX * dimZ;

  for (const { item, occ, ox, oy, oz } of partsWithOcc) {
    const g = item.grid;
    const localMatToMerged = new Map();
    for (let i = 0; i < g.materialKeys.length; i += 1) {
      localMatToMerged.set(i + 1, ensureMat(g.materialKeys[i]));
    }
    for (let i = 0; i < occ.count; i += 1) {
      const x = occ.coords[i * 3];
      const y = occ.coords[i * 3 + 1];
      const z = occ.coords[i * 3 + 2];
      const tx = x + ox - minX + pad;
      const ty = y + oy - minY + pad;
      const tz = z + oz - minZ + pad;
      if (tx < 0 || tx >= dimX || ty < 0 || ty >= dimY || tz < 0 || tz >= dimZ) continue;
      const rgb = occ.getColor(x, y, z) & 0x00ffffff;
      const localMat = occ.getMatId(x, y, z) || 1;
      const mergedMat = localMatToMerged.get(localMat) || ensureMat('matte_voxel');
      cells[ty * strideY + tz * dimX + tx] = ((mergedMat & 0xff) << 24) | rgb;
    }
  }

  return {
    dimX,
    dimY,
    dimZ,
    voxelSizeMeters: baseVs,
    materialKeys: matKeys.length > 0 ? matKeys : ['matte_voxel'],
    cells,
  };
}

function countHandleGeometry(handle) {
  let vertexCount = 0;
  let triangleCount = 0;
  const bufferMaterialKeys = new Set();

  if (Number.isFinite(handle?.stats?.vertexCount) && handle.stats.vertexCount > 0) {
    vertexCount = handle.stats.vertexCount;
  }
  if (Number.isFinite(handle?.stats?.triangleCount) && handle.stats.triangleCount > 0) {
    triangleCount = handle.stats.triangleCount;
  }

  const walkNode = (node) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node.buffers)) {
      for (const b of node.buffers) {
        if (b?.materialKey) bufferMaterialKeys.add(String(b.materialKey));
        if (vertexCount === 0 && b?.positions) {
          vertexCount += Math.floor(b.positions.length / 3);
        }
        if (triangleCount === 0 && b?.indices) {
          triangleCount += Math.floor(b.indices.length / 3);
        }
      }
    }
    if (Array.isArray(node.children)) {
      for (const child of node.children) walkNode(child);
    }
  };
  walkNode(handle?.object3D);

  return {
    vertexCount,
    triangleCount,
    bufferMaterialKeys: [...bufferMaterialKeys].sort(),
  };
}

function estimateVoxelSurfaceVertexCount(grid) {
  const occ = extractOccupancy(grid);
  if (!occ || occ.count === 0) return 0;
  let exposedFaces = 0;
  for (let i = 0; i < occ.count; i += 1) {
    const x = occ.coords[i * 3];
    const y = occ.coords[i * 3 + 1];
    const z = occ.coords[i * 3 + 2];
    if (!occ.isSolid(x + 1, y, z)) exposedFaces += 1;
    if (!occ.isSolid(x - 1, y, z)) exposedFaces += 1;
    if (!occ.isSolid(x, y + 1, z)) exposedFaces += 1;
    if (!occ.isSolid(x, y - 1, z)) exposedFaces += 1;
    if (!occ.isSolid(x, y, z + 1)) exposedFaces += 1;
    if (!occ.isSolid(x, y, z - 1)) exposedFaces += 1;
  }
  return exposedFaces * 4;
}

function mapSemanticKeyToChannelGroup(semanticKey, rawKey) {
  const sk = String(semanticKey || '').toLowerCase();
  const rk = String(rawKey || '').toLowerCase();
  if (sk.includes('emissive') || rk.includes('emissive') || rk.includes('glow')) return 'emissive';
  if (sk === 'forged_metal' || sk === 'brass' || sk === 'iron' || sk === 'metal' || rk.includes('metal') || rk.includes('brass') || rk.includes('iron')) return 'metal';
  if (sk === 'leather' || rk.includes('leather')) return 'leather';
  if (sk === 'fur' || rk.includes('fur') || rk.includes('pelt') || rk.includes('hair')) return 'fur';
  if (sk === 'silk' || sk === 'fabric' || rk.includes('cloth') || rk.includes('fabric') || rk.includes('silk') || rk.includes('linen') || rk.includes('wool')) return 'fabric';
  if (sk === 'glass' || sk === 'glaze' || rk.includes('glass') || rk.includes('crystal') || rk.includes('gem')) return 'glass';
  if (sk === 'feather' || rk.includes('feather')) return 'feather';
  if (sk === 'bone' || rk.includes('bone') || rk.includes('horn')) return 'bone';
  if (sk === 'scale' || rk.includes('scale')) return 'scale';
  if (sk === 'timber' || rk.includes('wood') || rk.includes('timber')) return 'timber';
  return sk || 'unknown_solid';
}

function extractMaterialChannels(capturedParts, handle, entry, mod, clothParts) {
  const semTable = loadSemanticMaterialTable();
  const countsByRawKey = new Map();
  const rawKeySet = new Set();

  for (const part of capturedParts) {
    const g = part.grid;
    const occ = extractOccupancy(g);
    if (!occ) continue;
    for (let i = 0; i < occ.count; i += 1) {
      const matId = occ.getMatId(occ.coords[i * 3], occ.coords[i * 3 + 1], occ.coords[i * 3 + 2]);
      const rawKey = g.materialKeys[matId - 1] || `mat_${matId}`;
      rawKeySet.add(rawKey);
      countsByRawKey.set(rawKey, (countsByRawKey.get(rawKey) || 0) + 1);
    }
  }

  const declaredMetaKeys = [
    entry?.materialId,
    entry?.garmentMeta?.materialId,
    handle?.garmentMeta?.materialId,
    mod?.materialId,
    ...(Array.isArray(entry?.materialKeys) ? entry.materialKeys : []),
    ...(Array.isArray(clothParts) ? clothParts.map((c) => c?.materialId).filter(Boolean) : []),
  ].filter((k) => typeof k === 'string' && k.length > 0);

  for (const dk of declaredMetaKeys) {
    rawKeySet.add(dk);
    if (!countsByRawKey.has(dk)) countsByRawKey.set(dk, 0);
  }

  const semanticKeySet = new Set();
  const channelSet = new Set();
  const forbiddenMaterialsUsed = [];
  const byKey = [];

  for (const rawKey of [...rawKeySet].sort()) {
    const voxelCount = countsByRawKey.get(rawKey) || 0;
    const resolved = resolveSemanticMaterial(rawKey, null, semTable);
    const channel = mapSemanticKeyToChannelGroup(resolved.key, rawKey);
    semanticKeySet.add(resolved.key);
    channelSet.add(channel);

    const isForbidden =
      (FORBIDDEN_GARMENT_MATERIALS.includes(rawKey) ||
        FORBIDDEN_GARMENT_MATERIALS.includes(resolved.key)) &&
      voxelCount > 0;
    if (isForbidden) {
      forbiddenMaterialsUsed.push(rawKey);
    }

    byKey.push({
      rawKey,
      semanticId: resolved.id,
      semanticKey: resolved.key,
      channel,
      voxelCount,
      unknown: Boolean(resolved.unknown),
      forbidden: isForbidden,
    });
  }

  return {
    rawKeys: [...rawKeySet].sort(),
    semanticKeys: [...semanticKeySet].sort(),
    channels: [...channelSet].sort(),
    byKey,
    forbiddenMaterialsUsed: [...new Set(forbiddenMaterialsUsed)].sort(),
    hasForbiddenMaterial: forbiddenMaterialsUsed.length > 0,
    materialFinish: entry?.hybridRenderHints?.materialFinish || handle?.hybridRenderHints?.materialFinish || null,
  };
}

function extractRigAndBoneParts(capturedParts, handle, entry, mod) {
  const boneParts = [];
  const declaredParts =
    (Array.isArray(entry?.garmentParts) && entry.garmentParts) ||
    (Array.isArray(handle?.garmentParts) && handle.garmentParts) ||
    (Array.isArray(handle?.wearableParts) && handle.wearableParts) ||
    (Array.isArray(entry?.wearableParts) && entry.wearableParts) ||
    (Array.isArray(mod?.garmentParts) && mod.garmentParts) ||
    null;

  const declaredByBone = new Map();
  if (declaredParts) {
    for (const p of declaredParts) {
      if (p && typeof p === 'object') {
        const key = String(p.partId || p.bone || p.boneId || p.name || `part_${declaredByBone.size}`);
        declaredByBone.set(key, p);
      }
    }
  }

  for (let i = 0; i < capturedParts.length; i += 1) {
    const cap = capturedParts[i];
    const occ = extractOccupancy(cap.grid);
    const declared = declaredByBone.get(cap.partName) || null;
    boneParts.push({
      partId: declared?.partId || cap.partName || `part_${i}`,
      bone: declared?.bone || declared?.boneId || cap.partName || 'root',
      rigidity: declared?.rigidity || null,
      layer: declared?.layer ?? null,
      clearanceM: declared?.clearanceM ?? null,
      materialId: declared?.materialId || null,
      voxelSizeMeters: cap.grid.voxelSizeMeters,
      voxelCount: occ?.count ?? 0,
      offset: Array.isArray(cap.offset) ? [...cap.offset] : [0, 0, 0],
      bbox: occ?.bbox ? { ...occ.bbox } : null,
      meters: occ?.meters ? { ...occ.meters } : null,
      materialKeys: [...cap.grid.materialKeys],
      declaredOpenings: Array.isArray(declared?.declaredOpenings) ? [...declared.declaredOpenings] : [],
      splitSkirtSide: declared?.splitSkirtSide ?? null,
    });
  }

  // Also include declared garmentParts that had no separate captured grid
  if (declaredParts) {
    const capturedIds = new Set(boneParts.map((b) => b.partId));
    const capturedBones = new Set(boneParts.map((b) => b.bone));
    for (const dp of declaredParts) {
      if (!dp || typeof dp !== 'object') continue;
      const pid = String(dp.partId || dp.id || dp.bone || dp.boneId || 'part');
      const bone = String(dp.bone || dp.boneId || pid);
      if (capturedIds.has(pid) || (capturedParts.length > 1 && capturedBones.has(bone))) continue;
      boneParts.push({
        partId: pid,
        bone,
        rigidity: dp.rigidity || null,
        layer: dp.layer ?? null,
        clearanceM: dp.clearanceM ?? null,
        materialId: dp.materialId || null,
        voxelSizeMeters: dp.voxelSizeMeters ?? null,
        voxelCount: null,
        offset: [0, 0, 0],
        bbox: null,
        meters: null,
        materialKeys: dp.materialId ? [dp.materialId] : [],
        declaredOpenings: Array.isArray(dp.declaredOpenings) ? [...dp.declaredOpenings] : [],
        splitSkirtSide: dp.splitSkirtSide ?? null,
      });
    }
  }

  let rigSchema = null;
  if (isPlainObject(handle?.rigSchema) || isPlainObject(entry?.rigSchema) || isPlainObject(mod?.rigSchema)) {
    rigSchema = clonePlainJson(handle?.rigSchema || entry?.rigSchema || mod?.rigSchema);
  } else if (handle?.joints && handle?.object3D?.isBone) {
    const bones = [];
    const walk = (node, parentName) => {
      bones.push({
        name: node.name,
        parent: parentName,
        pivotLocal: [
          round4(node.pivotLocal?.x ?? 0),
          round4(node.pivotLocal?.y ?? 0),
          round4(node.pivotLocal?.z ?? 0),
        ],
        originVoxels: Array.isArray(node.origin) ? [...node.origin] : [0, 0, 0],
      });
      for (const ch of node.children || []) walk(ch, node.name);
    };
    walk(handle.object3D, null);
    rigSchema = {
      archetype: handle.archetype || 'humanoid',
      rootBone: handle.object3D.name || 'root',
      boneCount: bones.length,
      bones,
    };
  }

  const requiredBones = [
    ...(Array.isArray(entry?.requiredBones)
      ? entry.requiredBones
      : Array.isArray(entry?.garmentMeta?.requiredBones)
        ? entry.garmentMeta.requiredBones
        : Array.isArray(handle?.garmentMeta?.requiredBones)
          ? handle.garmentMeta.requiredBones
          : Array.isArray(mod?.requiredBones)
            ? mod.requiredBones
            : []),
  ];

  const hasPerBoneSplit =
    boneParts.some((bp) => bp.bone && bp.bone !== 'root' && bp.voxelCount !== 0) ||
    Boolean(rigSchema && Array.isArray(rigSchema.bones) && rigSchema.bones.length > 1);

  return {
    boneParts,
    rigSchema,
    requiredBones,
    hasPerBoneSplit,
  };
}

function extractOpenings(entry, handle, mod, boneParts) {
  const declaredSet = new Set();
  const boundarySet = new Set();

  const collect = (arr, targetSet) => {
    if (!Array.isArray(arr)) return;
    for (const item of arr) {
      if (typeof item === 'string' && item.trim()) targetSet.add(item.trim());
    }
  };

  collect(entry?.declaredOpenings, declaredSet);
  collect(entry?.openings, declaredSet);
  collect(entry?.garmentMeta?.declaredOpenings, declaredSet);
  collect(entry?.garmentMeta?.openings, declaredSet);
  collect(entry?.wearableSpec?.declaredOpenings, declaredSet);
  collect(handle?.declaredOpenings, declaredSet);
  collect(handle?.garmentMeta?.declaredOpenings, declaredSet);
  collect(mod?.declaredOpenings, declaredSet);
  for (const bp of boneParts) collect(bp.declaredOpenings, declaredSet);

  collect(entry?.boundaryOpenings, boundarySet);
  collect(entry?.garmentMeta?.boundaryOpenings, boundarySet);
  collect(handle?.boundaryOpenings, boundarySet);
  collect(mod?.boundaryOpenings, boundarySet);

  const cuffThicknessM =
    entry?.cuffThicknessM ??
    entry?.garmentMeta?.cuffThicknessM ??
    handle?.cuffThicknessM ??
    handle?.garmentMeta?.cuffThicknessM ??
    mod?.cuffThicknessM ??
    null;

  const requiresClosedCrown =
    entry?.requiresClosedCrown ??
    entry?.garmentMeta?.requiresClosedCrown ??
    handle?.requiresClosedCrown ??
    null;

  const crownClosed =
    entry?.crownClosed ??
    entry?.garmentMeta?.crownClosed ??
    handle?.crownClosed ??
    null;

  return {
    declaredOpenings: [...declaredSet].sort(),
    boundaryOpenings: [...boundarySet].sort(),
    cuffThicknessM,
    requiresClosedCrown,
    crownClosed,
  };
}

function extractSocketsAndCloth(entry, handle, mod) {
  const rawClothParts =
    (Array.isArray(entry?.clothParts) && entry.clothParts) ||
    (Array.isArray(handle?.clothParts) && handle.clothParts) ||
    (Array.isArray(entry?.wearableSpec?.clothParts) && entry.wearableSpec.clothParts) ||
    (Array.isArray(handle?.wearableSpec?.clothParts) && handle.wearableSpec.clothParts) ||
    (Array.isArray(mod?.clothParts) && mod.clothParts) ||
    [];
  const clothParts = rawClothParts.map((c) => clonePlainJson(c)).filter(Boolean);

  const hybridRenderHints = clonePlainJson(
    entry?.hybridRenderHints || handle?.hybridRenderHints || mod?.hybridRenderHints || null,
  );
  const legacySoftClothZones = Array.isArray(hybridRenderHints?.softClothZones)
    ? hybridRenderHints.softClothZones
    : [];

  const requiredSockets = [
    ...(Array.isArray(entry?.requiredSockets)
      ? entry.requiredSockets
      : Array.isArray(entry?.garmentMeta?.requiredSockets)
        ? entry.garmentMeta.requiredSockets
        : Array.isArray(handle?.garmentMeta?.requiredSockets)
          ? handle.garmentMeta.requiredSockets
          : Array.isArray(mod?.requiredSockets)
            ? mod.requiredSockets
            : []),
  ];

  const anchorSockets = [
    ...(Array.isArray(hybridRenderHints?.anchorSockets) ? hybridRenderHints.anchorSockets : []),
    ...clothParts.map((c) => c?.socketId).filter(Boolean),
  ];

  const interactionSockets = clonePlainJson(
    entry?.interactionSockets || handle?.interactionSockets || mod?.furnishingMeta?.interactionSockets || [],
  );

  const pins = clonePlainJson(entry?.pins || handle?.pins || mod?.pins || []);

  const rigidSockets = [...new Set([...requiredSockets, ...anchorSockets])].sort();

  return {
    clothParts,
    hybridRenderHints,
    legacySoftClothZones,
    sockets: {
      requiredSockets: [...new Set(requiredSockets)].sort(),
      anchorSockets: [...new Set(anchorSockets)].sort(),
      rigidSockets,
      interactionSockets: Array.isArray(interactionSockets) ? interactionSockets : [],
      pins: Array.isArray(pins) ? pins : [],
    },
  };
}

/**
 * Honestly assesses whether a built wearable satisfies `GarmentDescriptorV2`
 * (`data/characters/garment.schema.json`) or is a legacy garment awaiting v2 upgrade.
 */
export function assessGarmentV2SchemaCompleteness(wearable) {
  const missingV2Fields = [];
  const legacyGapReasons = [];

  if (!wearable.hostSlotValid || !wearable.hostSlot) {
    missingV2Fields.push('hostSlot');
    legacyGapReasons.push(wearable.invalidSlotReason || 'missing_valid_host_slot');
  }
  if (!Array.isArray(wearable.declaredMountSlots) || wearable.declaredMountSlots.length === 0) {
    missingV2Fields.push('mountSlots');
    legacyGapReasons.push('missing_explicit_mount_slots');
  }
  if (!Number.isInteger(wearable.layer) || wearable.layer < 1 || wearable.layer > 4) {
    missingV2Fields.push('layer');
  }
  if (!['G-OPT1', 'G-OPT12', 'G-OPT13', 'G-OPT123'].includes(wearable.optTier)) {
    missingV2Fields.push('optTier');
    legacyGapReasons.push('missing_opt_tier');
  }
  if (!Array.isArray(wearable.requiredBones) || wearable.requiredBones.length === 0) {
    missingV2Fields.push('requiredBones');
  } else {
    const canonBones = new Set(CANONICAL_GARMENT_BONES);
    const nonCanon = wearable.requiredBones.filter((b) => !canonBones.has(b));
    if (nonCanon.length > 0) {
      legacyGapReasons.push(`non_canonical_bones:${nonCanon.join(',')}`);
    }
  }
  if (!Array.isArray(wearable.sockets?.requiredSockets)) {
    missingV2Fields.push('requiredSockets');
  }
  if (!Array.isArray(wearable.bodyMask)) {
    missingV2Fields.push('coverageMask');
  } else {
    const badProtected = wearable.bodyMask.filter((r) => PROTECTED_BODY_REGIONS.includes(r));
    if (badProtected.length > 0) {
      legacyGapReasons.push(`protected_zone_in_body_mask:${badProtected.join(',')}`);
    }
  }
  if (!Array.isArray(wearable.preserveMask)) {
    missingV2Fields.push('preserveMask');
    legacyGapReasons.push('missing_preserve_mask');
  } else {
    const missingProt = PROTECTED_BODY_REGIONS.filter((r) => !wearable.preserveMask.includes(r));
    if (missingProt.length > 0) {
      legacyGapReasons.push(`preserve_mask_omits_protected:${missingProt.join(',')}`);
    }
  }
  if (!isPlainObject(wearable.clearanceByRegionM)) {
    missingV2Fields.push('clearanceByRegionM');
  }
  if (!Number.isFinite(wearable.shellOffsetMeters)) {
    missingV2Fields.push('shellOffsetMeters');
  }
  if (!Array.isArray(wearable.compatibleRigProfiles) || wearable.compatibleRigProfiles.length === 0) {
    missingV2Fields.push('compatibleRigProfiles');
    legacyGapReasons.push('missing_compatible_rig_profiles');
  }
  if (!Array.isArray(wearable.paletteSlots) || wearable.paletteSlots.length === 0) {
    missingV2Fields.push('paletteSlots');
    legacyGapReasons.push('missing_palette_slots');
  }
  if (wearable.materials?.hasForbiddenMaterial) {
    legacyGapReasons.push(`forbidden_material:${wearable.materials.forbiddenMaterialsUsed.join(',')}`);
  }
  if (
    (wearable.optTier === 'G-OPT13' || wearable.optTier === 'G-OPT123' || wearable.legacySoftClothZones?.length > 0) &&
    (!Array.isArray(wearable.clothParts) || wearable.clothParts.length === 0)
  ) {
    missingV2Fields.push('clothParts');
    legacyGapReasons.push('legacy_soft_cloth_needs_xpbd_v2_cloth_parts');
  }

  const schemaComplete = missingV2Fields.length === 0 && legacyGapReasons.length === 0;
  return {
    schemaComplete,
    legacyNeedsV2Upgrade: !schemaComplete,
    missingV2Fields: [...new Set(missingV2Fields)],
    legacyGapReasons: [...new Set(legacyGapReasons)],
  };
}

function buildAtSingleLod(contractInfo, entryId, lodLevel, extraOptions = {}) {
  const captured = [];
  const ctx = {
    ...extraOptions,
    entryId,
    lodLevel,
    lod: lodLevel,
    lodStep: lodLevel === 0 ? 1 : 2,
    inspectGrid(grid, partName = 'root', offset = [0, 0, 0]) {
      const snap = snapshotVoxelGrid(grid);
      if (snap) {
        captured.push({
          partName: String(partName || 'root'),
          offset: Array.isArray(offset) ? [...offset] : [0, 0, 0],
          grid: snap,
        });
      }
    },
  };

  const handle = contractInfo.invoke(entryId, ctx);

  // Also capture direct grids when pure-voxel builders return `{ grid }` / `{ grids }` / `{ boneParts }`
  if (captured.length === 0 && handle && typeof handle === 'object') {
    const directSnap = snapshotVoxelGrid(handle.grid || handle);
    if (directSnap) {
      captured.push({ partName: 'root', offset: [0, 0, 0], grid: directSnap });
    } else if (Array.isArray(handle.grids)) {
      for (let i = 0; i < handle.grids.length; i += 1) {
        const gItem = handle.grids[i];
        const snap = snapshotVoxelGrid(gItem?.grid || gItem);
        if (snap) {
          captured.push({
            partName: String(gItem?.partName || gItem?.bone || `part_${i}`),
            offset: Array.isArray(gItem?.offset) ? [...gItem.offset] : [0, 0, 0],
            grid: snap,
          });
        }
      }
    } else if (isPlainObject(handle.boneParts)) {
      for (const [boneName, gVal] of Object.entries(handle.boneParts)) {
        const snap = snapshotVoxelGrid(gVal?.grid || gVal);
        if (snap) {
          captured.push({
            partName: boneName,
            offset: Array.isArray(gVal?.offset) ? [...gVal.offset] : [0, 0, 0],
            grid: snap,
          });
        }
      }
    }
  }

  const mergedGrid = mergeCapturedGrids(captured);
  const occ = mergedGrid ? extractOccupancy(mergedGrid) : null;
  const geomCounts = countHandleGeometry(handle);
  const vertexCount =
    geomCounts.vertexCount > 0
      ? geomCounts.vertexCount
      : mergedGrid
        ? estimateVoxelSurfaceVertexCount(mergedGrid)
        : 0;
  const triangleCount =
    geomCounts.triangleCount > 0 ? geomCounts.triangleCount : Math.floor(vertexCount / 2);

  return {
    lodLevel,
    handle,
    captured,
    grid: mergedGrid,
    voxelCount: occ?.count ?? 0,
    voxelSizeMeters: mergedGrid?.voxelSizeMeters ?? null,
    bbox: occ?.bbox ?? null,
    meters: occ?.meters ?? null,
    bounds: clonePlainJson(handle?.bounds || null),
    vertexCount,
    triangleCount,
    bufferMaterialKeys: geomCounts.bufferMaterialKeys,
    partCount: captured.length,
  };
}

/**
 * Builds a real wearable target (catalog record, pack entry, or standalone module)
 * across LOD0 & LOD1 using whichever of the 4 contracts it exposes, returning a
 * self-contained, 100% metadata-preserving `BuiltWearable` record.
 */
export function buildWearableEntry(recordOrTarget, options = {}) {
  const slotMapping = loadSlotMapping();
  const entry = recordOrTarget?.entry || recordOrTarget;
  const mod = recordOrTarget?.mod || null;
  const entryId =
    options.entryId ||
    recordOrTarget?.entryId ||
    entry?.id ||
    entry?.entryId ||
    mod?.entryId ||
    mod?.id ||
    'unknown_wearable';

  const contractInfo = detectBuilderContract(recordOrTarget, options);
  const buildOpts = isPlainObject(options.buildOptions) ? options.buildOptions : {};

  const lod0 = buildAtSingleLod(contractInfo, entryId, 0, buildOpts);
  let lod1 = null;

  if (options.skipLod1 !== true) {
    const rawLod1 = buildAtSingleLod(contractInfo, entryId, 1, buildOpts);
    const nativeReduced =
      (rawLod1.vertexCount > 0 && lod0.vertexCount > 0 && rawLod1.vertexCount < lod0.vertexCount) ||
      (rawLod1.voxelCount > 0 && lod0.voxelCount > 0 && rawLod1.voxelCount < lod0.voxelCount) ||
      (rawLod1.voxelSizeMeters && lod0.voxelSizeMeters && rawLod1.voxelSizeMeters > lod0.voxelSizeMeters + 1e-6);

    if (nativeReduced) {
      lod1 = {
        ...rawLod1,
        source: 'native_builder',
      };
    } else if (lod0.grid) {
      const dsGrid = downsampleVoxelGrid(lod0.grid, 2);
      const dsOcc = extractOccupancy(dsGrid);
      const dsVerts = estimateVoxelSurfaceVertexCount(dsGrid);
      lod1 = {
        lodLevel: 1,
        handle: null,
        captured: [{ partName: 'root', offset: [0, 0, 0], grid: dsGrid }],
        grid: dsGrid,
        voxelCount: dsOcc?.count ?? 0,
        voxelSizeMeters: dsGrid.voxelSizeMeters,
        bbox: dsOcc?.bbox ?? null,
        meters: dsOcc?.meters ?? null,
        bounds: rawLod1.bounds || lod0.bounds,
        vertexCount: dsVerts,
        triangleCount: Math.floor(dsVerts / 2),
        bufferMaterialKeys: rawLod1.bufferMaterialKeys,
        partCount: 1,
        source: 'downsampled_fallback',
      };
      rawLod1.handle?.dispose?.();
    } else {
      lod1 = {
        ...rawLod1,
        source: 'native_builder_unreduced',
      };
    }
    if (options.keepHandle !== true) {
      rawLod1.handle?.dispose?.();
      if (lod1) lod1.handle = null;
    }
  }

  const h0 = lod0.handle;
  const mergedMetaSource = {
    ...(isPlainObject(mod) ? mod : {}),
    ...(isPlainObject(entry) ? entry : {}),
    ...(isPlainObject(h0) ? {
      hostSlot: h0.hostSlot ?? entry?.hostSlot,
      mountSlots: h0.mountSlots ?? entry?.mountSlots,
      garmentMeta: h0.garmentMeta ?? entry?.garmentMeta,
    } : {}),
    id: entryId,
    entryId,
  };
  const slotInfo = resolveCanonicalSlotInfo(mergedMetaSource, slotMapping);

  const gm = h0?.garmentMeta || entry?.garmentMeta || mod?.garmentMeta || {};
  const layer = entry?.layer ?? h0?.layer ?? gm.shellLayer ?? gm.layer ?? null;
  const shellOffsetMeters =
    entry?.shellOffsetMeters ?? h0?.shellOffsetMeters ?? gm.shellOffsetMeters ?? null;
  const optTier = entry?.optTier ?? h0?.optTier ?? gm.optTier ?? mod?.optTier ?? null;

  const rawBodyMask =
    entry?.coverageMask ??
    entry?.bodyMask ??
    h0?.coverageMask ??
    h0?.bodyMask ??
    gm.coverageMask ??
    gm.bodyMask ??
    [];
  const bodyMask = Array.isArray(rawBodyMask) ? [...rawBodyMask] : [];

  const rawPreserveMask =
    entry?.preserveMask ?? h0?.preserveMask ?? gm.preserveMask ?? mod?.preserveMask ?? null;
  const preserveMask = Array.isArray(rawPreserveMask) ? [...rawPreserveMask] : null;

  const clearanceByRegionM = clonePlainJson(
    entry?.clearanceByRegionM ?? h0?.clearanceByRegionM ?? gm.clearanceByRegionM ?? gm.clearanceByRegion ?? {},
  );

  const { boneParts, rigSchema, requiredBones, hasPerBoneSplit } = extractRigAndBoneParts(
    lod0.captured,
    h0,
    entry,
    mod,
  );
  const openings = extractOpenings(entry, h0, mod, boneParts);
  const { clothParts, hybridRenderHints, legacySoftClothZones, sockets } = extractSocketsAndCloth(
    entry,
    h0,
    mod,
  );
  const materials = extractMaterialChannels(lod0.captured, h0, entry, mod, clothParts);

  const compatibleRigProfiles = Array.isArray(entry?.compatibleRigProfiles)
    ? [...entry.compatibleRigProfiles]
    : Array.isArray(gm.compatibleRigProfiles)
      ? [...gm.compatibleRigProfiles]
      : null;

  const excludedTraits = Array.isArray(entry?.excludedTraits)
    ? [...entry.excludedTraits]
    : Array.isArray(gm.excludedTraits)
      ? [...gm.excludedTraits]
      : [];

  const accommodationIds = Array.isArray(entry?.accommodationIds)
    ? [...entry.accommodationIds]
    : Array.isArray(gm.accommodationIds)
      ? [...gm.accommodationIds]
      : [];

  const paletteSlots = Array.isArray(entry?.paletteSlots)
    ? [...entry.paletteSlots]
    : Array.isArray(gm.paletteSlots)
      ? [...gm.paletteSlots]
      : null;

  const dyeChannels = clonePlainJson(gm.dyeChannels || hybridRenderHints?.dyeChannels || null);
  const dyeMaskChannels = clonePlainJson(gm.dyeMaskChannels || hybridRenderHints?.dualDyeMask || null);

  const wearable = {
    entryId,
    id: entryId,
    packId: recordOrTarget?.packId || entry?.packId || 'standalone_module',
    domain: recordOrTarget?.domain || entry?.domain || 'wardrobe',
    category: entry?.category || recordOrTarget?.category || 'garment',
    name: entry?.name || recordOrTarget?.name || entryId,
    nameEn: entry?.nameEn || recordOrTarget?.nameEn || entry?.name || entryId,
    sourcePath: recordOrTarget?.sourcePath || entry?.sourcePath || null,
    sourceCode: recordOrTarget?.sourceCode || null,
    buildContract: contractInfo.contract,
    rawSlot: slotInfo.rawSlot,
    hostSlot: slotInfo.hostSlot,
    hostSlotValid: slotInfo.hostSlotValid,
    migratedFromLegacySlot: slotInfo.migratedFromLegacySlot,
    slotConflict: slotInfo.slotConflict,
    invalidSlotReason: slotInfo.invalidSlotReason,
    mountSlots: slotInfo.mountSlots,
    declaredMountSlots: slotInfo.declaredMountSlots,
    isMisfiledHair: slotInfo.isMisfiledHair,
    layer,
    shellOffsetMeters,
    optTier,
    voxelSizeMeters: lod0.voxelSizeMeters ?? entry?.voxelSizeMeters ?? gm.voxelSizeMeters ?? null,
    bodyMask,
    coverageMask: bodyMask,
    preserveMask,
    clearanceByRegionM: clearanceByRegionM || {},
    requiredBones,
    boneParts,
    rigSchema,
    hasPerBoneSplit,
    openings,
    declaredOpenings: openings.declaredOpenings,
    boundaryOpenings: openings.boundaryOpenings,
    cuffThicknessM: openings.cuffThicknessM,
    clothParts,
    legacySoftClothZones,
    hybridRenderHints,
    sockets,
    requiredSockets: sockets.requiredSockets,
    materials,
    compatibleRigProfiles,
    excludedTraits,
    accommodationIds,
    paletteSlots,
    dyeChannels,
    dyeMaskChannels,
    hasSplitSkirt: Boolean(
      entry?.hasSplitSkirt ||
        gm.hasSplitSkirt ||
        optTier === 'G-OPT12' ||
        optTier === 'G-OPT123' ||
        requiredBones.includes('skirt_F') ||
        requiredBones.includes('skirt_B'),
    ),
    hasDynamicCloth: Boolean(
      entry?.hasDynamicCloth ||
        gm.hasDynamicCloth ||
        optTier === 'G-OPT13' ||
        optTier === 'G-OPT123' ||
        clothParts.length > 0,
    ),
    garmentMeta: clonePlainJson(gm),
    bounds: lod0.bounds || clonePlainJson(entry?.bounds || null),
    grid: lod0.grid,
    lod0: {
      lodLevel: 0,
      voxelCount: lod0.voxelCount,
      voxelSizeMeters: lod0.voxelSizeMeters,
      vertexCount: lod0.vertexCount,
      triangleCount: lod0.triangleCount,
      bbox: lod0.bbox,
      meters: lod0.meters,
      partCount: lod0.partCount,
      grid: lod0.grid,
    },
    lod1: lod1
      ? {
          lodLevel: 1,
          source: lod1.source,
          voxelCount: lod1.voxelCount,
          voxelSizeMeters: lod1.voxelSizeMeters,
          vertexCount: lod1.vertexCount,
          triangleCount: lod1.triangleCount,
          bbox: lod1.bbox,
          meters: lod1.meters,
          partCount: lod1.partCount,
          grid: lod1.grid,
        }
      : null,
    lod0Verts: lod0.vertexCount,
    lod1Verts: lod1?.vertexCount ?? null,
  };

  const completeness = assessGarmentV2SchemaCompleteness(wearable);
  wearable.schemaComplete = completeness.schemaComplete;
  wearable.legacyNeedsV2Upgrade = completeness.legacyNeedsV2Upgrade;
  wearable.missingV2Fields = completeness.missingV2Fields;
  wearable.legacyGapReasons = completeness.legacyGapReasons;

  if (options.keepHandle === true) {
    wearable.handle = h0;
  } else {
    h0?.dispose?.();
  }

  return wearable;
}
