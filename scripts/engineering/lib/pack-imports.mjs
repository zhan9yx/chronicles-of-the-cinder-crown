/**
 * @file scripts/engineering/lib/pack-imports.mjs
 * Read-only cold-import counter, three-phase (`import`, `register`, `load`)
 * meshing probe, deterministic source-digest calculator, `descriptorMetrics.json`
 * validator, base-vs-override differ, and optional dual-LOD offline measurer
 * for Turn 22 A9 (`docs/TURN22_CORE_ENGINE_CONSOLIDATION_PLAN.md` section 3.3).
 *
 * Guarantees:
 * - Never writes files to the repository.
 * - Executes `inspectPackImports` in a fresh isolated Node child process so the
 *   ESM module cache starts cold and the caller's `VoxelCraftGrid.prototype` is
 *   never mutated.
 * - Always calls the real `VoxelCraftGrid.prototype.meshWithBakedAO` (never a
 *   stub mesh) and always restores the exact property descriptor in `finally`.
 * - Separates base-factory (`budgetVariant` / module `entries`) metrics from
 *   final overridden entry metrics without substituting override geometry.
 * - Only runs dual-LOD `buildVisual` measurement when `measure: true` is
 *   explicitly requested.
 */

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import { types } from 'node:util';

import { scanModuleImports } from './world-cost.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const DEFAULT_CLI_PATH = path.resolve(__dirname, '../check-pack-imports.mjs');

export const PACK_IMPORTS_SCHEMA_VERSION = 1;
export const PACK_IMPORTS_PROBE_SENTINEL = '__PACK_IMPORTS_PROBE__=';

const MEASURE_ALGORITHM_VERSION = 1;
const SOURCE_DIGEST_ALGORITHM = 'pack-imports-source-v1';
const ENTRY_DIGEST_ALGORITHM = 'pack-imports-entry-v1';
const DEFAULT_METRICS_FILENAME = 'descriptorMetrics.json';
const DEFAULT_MAX_METRICS_BYTES = 16 * 1024 * 1024;
const DEFAULT_TIMEOUT_MS = 60000;
const MAX_RECORDED_EVENTS_PER_PHASE = 256;
const MAX_STACK_FRAMES = 24;
const BOUNDS_EPSILON = 1e-4;
const VOXEL_SIZE_EPSILON = 1e-6;
const SHA256_HEX_RE = /^[0-9a-f]{64}$/;

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const METRICS_TOP_KEYS = new Set(['version', 'packId', 'rows']);
const METRICS_ROW_KEYS = new Set(['id', 'inputDigest', 'metrics']);
const SOURCE_EXTENSIONS = new Set(['.js', '.mjs', '.json']);
const PACK_INFRA_FILES = new Set([
  'manifest.json',
  'PackRegistry.js',
  'PackLoader.js',
  'index.js',
  'phase2Wire.js',
]);
const ARTIFACT_DIR_SEGMENTS = new Set([
  'dist',
  'dist-pages',
  'node_modules',
  'build',
  'out',
  'coverage',
  'evidence',
  'renders',
  'previews',
  'artifacts',
  'tmp',
  '__pycache__',
]);

const DESCRIPTOR_PUBLIC_FIELDS = Object.freeze([
  'id',
  'i18nKey',
  'i18nLoreKey',
  'name',
  'nameEn',
  'lore',
  'category',
  'domain',
  'baseClass',
  'polityId',
  'familyId',
  'craftTier',
  'units',
  'upAxis',
  'forwardAxis',
  'pivotOrigin',
  'pivot',
  'bounds',
  'budget',
  'colliders',
  'interactionSockets',
  'anchors',
  'attachmentProfile',
  'gripSockets',
  'furnishingMeta',
  'buildingMeta',
  'interiorMeta',
  'layout',
  'architecture',
  'facilities',
  'facadePlan',
  'roomKit',
  'garmentMeta',
  'hybridRenderHints',
  'monsterForgeMeta',
  'visualCraftMeta',
  'discoveryMeta',
  'iconRecipe',
  'atomicSpec',
  'creatureMeta',
  'creatureFamily',
  'kineticParts',
  'kineticMetadata',
  'clothParts',
  'glassPanes',
  'waterLayout',
  'waterFeatures',
  'allowSubmergedBelowZero',
  'tags',
  'spec',
]);

const METADATA_INSPECT_FIELDS = Object.freeze([
  'bounds',
  'budget',
  'colliders',
  'iconRecipe',
  'discoveryMeta',
  'furnishingMeta',
  'buildingMeta',
  'interiorMeta',
  'layout',
  'architecture',
  'atomicSpec',
  'creatureMeta',
  'garmentMeta',
  'monsterForgeMeta',
  'interactionSockets',
  'anchors',
  'tags',
]);

const PROBED_URLS = new Set();

function compareStrings(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function toPosix(filePath) {
  return String(filePath || '').split(path.sep).join('/');
}

function sha256(data) {
  return createHash('sha256').update(data).digest('hex');
}

function isPlainObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isInsideDir(dirAbs, targetAbs) {
  const rel = path.relative(dirAbs, targetAbs);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

function tryRealpath(filePath) {
  if (!filePath) return null;
  try {
    return fs.realpathSync(filePath);
  } catch {
    return path.resolve(filePath);
  }
}

function hasArtifactSegment(relPosix) {
  const parts = relPosix.split('/');
  for (let i = 0; i < parts.length; i += 1) {
    const seg = parts[i];
    if (!seg || seg === '.' || seg === '..') continue;
    if (seg.startsWith('.') || ARTIFACT_DIR_SEGMENTS.has(seg)) return true;
  }
  return false;
}

function canonicalize(value, seen = new WeakSet()) {
  if (value === null || value === undefined) return null;
  const t = typeof value;
  if (t === 'boolean' || t === 'string') return value;
  if (t === 'number') {
    if (!Number.isFinite(value)) return null;
    return Object.is(value, -0) ? 0 : value;
  }
  if (t === 'bigint') return String(value);
  if (t === 'function' || t === 'symbol') return undefined;
  if (ArrayBuffer.isView(value)) {
    return {
      typedArray: value.constructor?.name ?? 'TypedArray',
      length: value.length ?? value.byteLength,
      sha256: sha256(Buffer.from(value.buffer, value.byteOffset, value.byteLength)),
    };
  }
  if (seen.has(value)) return '[Circular]';
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      const out = [];
      for (let i = 0; i < value.length; i += 1) {
        const item = canonicalize(value[i], seen);
        out.push(item === undefined ? null : item);
      }
      return out;
    }
    if (value instanceof Set) {
      return canonicalize(Array.from(value), seen);
    }
    if (value instanceof Map) {
      const pairs = [];
      for (const [k, v] of value.entries()) {
        pairs.push([String(k), canonicalize(v, seen)]);
      }
      pairs.sort((a, b) => compareStrings(a[0], b[0]));
      return Object.fromEntries(pairs.filter(([, v]) => v !== undefined));
    }
    const keys = Object.keys(value).sort(compareStrings);
    const out = {};
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      if (DANGEROUS_KEYS.has(k) || k === 'budgetVariant') continue;
      const v = canonicalize(value[k], seen);
      if (v !== undefined) out[k] = v;
    }
    return out;
  } finally {
    seen.delete(value);
  }
}

function canonicalJson(value) {
  return JSON.stringify(canonicalize(value));
}

function normalizeBounds(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const min = raw.min;
  const max = raw.max;
  if (!min || !max || typeof min !== 'object' || typeof max !== 'object') return null;
  const nums = [min.x, min.y, min.z, max.x, max.y, max.z];
  if (!nums.every((n) => typeof n === 'number' && Number.isFinite(n))) return null;
  const clean = (n) => (Object.is(n, -0) ? 0 : n);
  return {
    min: { x: clean(min.x), y: clean(min.y), z: clean(min.z) },
    max: { x: clean(max.x), y: clean(max.y), z: clean(max.z) },
  };
}

function maxBoundsDelta(a, b) {
  const na = normalizeBounds(a);
  const nb = normalizeBounds(b);
  if (!na || !nb) return null;
  return Math.max(
    Math.abs(na.min.x - nb.min.x),
    Math.abs(na.min.y - nb.min.y),
    Math.abs(na.min.z - nb.min.z),
    Math.abs(na.max.x - nb.max.x),
    Math.abs(na.max.y - nb.max.y),
    Math.abs(na.max.z - nb.max.z)
  );
}

function finiteOrNull(value) {
  return typeof value === 'number' && Number.isFinite(value) ? (Object.is(value, -0) ? 0 : value) : null;
}

function boolOrNull(value) {
  return typeof value === 'boolean' ? value : null;
}

function validatePureJsonValue(value, jsonPath, errors) {
  if (value === null) return;
  const t = typeof value;
  if (t === 'string' || t === 'boolean') return;
  if (t === 'number') {
    if (!Number.isFinite(value)) {
      errors.push({ code: 'non_finite_metric', path: jsonPath, message: 'Metric number must be finite' });
    }
    return;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      validatePureJsonValue(value[i], `${jsonPath}[${i}]`, errors);
    }
    return;
  }
  if (!isPlainObject(value)) {
    errors.push({
      code: 'non_plain_metric_value',
      path: jsonPath,
      message: `Metric value must be pure JSON data, received ${t}`,
    });
    return;
  }
  const names = Object.getOwnPropertyNames(value);
  for (let i = 0; i < names.length; i += 1) {
    const key = names[i];
    if (DANGEROUS_KEYS.has(key)) {
      errors.push({
        code: 'dangerous_key',
        path: `${jsonPath}.${key}`,
        message: `Forbidden key "${key}" in descriptorMetrics.json`,
      });
      continue;
    }
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (desc && (typeof desc.get === 'function' || typeof desc.set === 'function')) {
      errors.push({
        code: 'accessor_in_metrics',
        path: `${jsonPath}.${key}`,
        message: 'Accessor property forbidden in descriptorMetrics.json',
      });
      continue;
    }
    validatePureJsonValue(value[key], `${jsonPath}.${key}`, errors);
  }
}

function parseStackFrames(stackText, ctx) {
  const lines = String(stackText || '').split(/\r?\n/);
  const frames = [];
  const probePosix = toPosix(ctx.probeFile);
  const kernelPosix = toPosix(path.join(ctx.repoRoot, 'src/core/VoxelCraftKernel.js'));

  for (let i = 1; i < lines.length && frames.length < MAX_STACK_FRAMES; i += 1) {
    const rawLine = lines[i].trim();
    if (!rawLine.startsWith('at ')) continue;
    const body = rawLine.slice(3);
    let fnName = '';
    let location = body;
    const parenMatch = /^(.*)\s+\((.+)\)$/.exec(body);
    if (parenMatch) {
      fnName = parenMatch[1].trim();
      location = parenMatch[2].trim();
    }
    const locMatch = /^(.*):(\d+):(\d+)$/.exec(location);
    if (!locMatch) {
      frames.push({
        fn: fnName || null,
        file: location,
        line: null,
        column: null,
        isInternal: location.startsWith('node:'),
        isProbe: false,
        isKernel: false,
        inPacks: false,
        inPackDir: false,
        isMastercraft: false,
        text: fnName ? `${fnName} (${location})` : location,
      });
      continue;
    }
    let rawFile = locMatch[1];
    const line = Number(locMatch[2]);
    const column = Number(locMatch[3]);
    let absFile = null;
    if (rawFile.startsWith('file://')) {
      try {
        absFile = tryRealpath(fileURLToPath(rawFile));
      } catch {
        absFile = null;
      }
    } else if (path.isAbsolute(rawFile)) {
      absFile = tryRealpath(rawFile);
    }
    const absPosix = absFile ? toPosix(absFile) : rawFile;
    const isInternal = rawFile.startsWith('node:');
    const isProbe = absFile !== null && absPosix === probePosix;
    if (isProbe && frames.length === 0) continue;
    const isKernel = absFile !== null && absPosix === kernelPosix;
    const inPacks = absFile !== null && ctx.packsRoot !== null && isInsideDir(ctx.packsRoot, absFile);
    const inPackDir = absFile !== null && ctx.packDir !== null && isInsideDir(ctx.packDir, absFile);

    let displayFile = absPosix;
    if (inPacks && ctx.packsRoot) {
      const rel = toPosix(path.relative(ctx.packsRoot, absFile));
      displayFile = ctx.packsPrefix ? `${ctx.packsPrefix}/${rel}` : rel;
    } else if (absFile && isInsideDir(ctx.repoRoot, absFile)) {
      displayFile = toPosix(path.relative(ctx.repoRoot, absFile));
    }

    const isMastercraft = /mastercraftPart/i.test(path.basename(displayFile));
    const fileLine = `${displayFile}:${line}`;
    const fileLineCol = `${displayFile}:${line}:${column}`;
    frames.push({
      fn: fnName || null,
      file: displayFile,
      line,
      column,
      fileLine,
      fileLineCol,
      isInternal,
      isProbe,
      isKernel,
      inPacks,
      inPackDir,
      isMastercraft,
      text: fnName ? `${fnName} (${fileLineCol})` : fileLineCol,
    });
  }
  return frames;
}

function summarizePhaseEvents(phaseName, state) {
  const bySite = {};
  const byFirstFile = new Map();
  for (let i = 0; i < state.sitesList.length; i += 1) {
    const s = state.sitesList[i];
    bySite[s] = (bySite[s] || 0) + 1;
  }
  const sites = Object.keys(bySite).sort(compareStrings);
  const sortedBySite = {};
  for (let i = 0; i < sites.length; i += 1) {
    sortedBySite[sites[i]] = bySite[sites[i]];
  }
  for (let i = 0; i < state.firstHits.length; i += 1) {
    const hit = state.firstHits[i];
    const key = hit.file;
    const existing = byFirstFile.get(key);
    if (!existing) {
      byFirstFile.set(key, {
        file: hit.file,
        line: hit.line,
        column: hit.column,
        crossPack: hit.crossPack,
        count: 1,
        sampleStack: hit.sampleStack,
      });
    } else {
      existing.count += 1;
    }
  }
  const firstHitByFile = Array.from(byFirstFile.values()).sort((a, b) => compareStrings(a.file, b.file));
  return {
    phase: phaseName,
    calls: state.calls,
    sites,
    bySite: sortedBySite,
    crossPackCalls: state.crossPackCalls,
    firstHitByFile,
    events: state.events,
    truncatedEvents: Math.max(0, state.calls - state.events.length),
    durationMs: state.durationMs,
    completed: state.completed,
    ok: state.ok,
    error: state.error,
  };
}

function createMeshProbe(VoxelCraftGrid, stackCtx) {
  const proto = VoxelCraftGrid.prototype;
  const originalDescriptor = Object.getOwnPropertyDescriptor(proto, 'meshWithBakedAO') ?? null;
  const originalMesh = proto.meshWithBakedAO;
  let activePhase = null;
  let restored = false;

  const newPhaseState = () => ({
    calls: 0,
    crossPackCalls: 0,
    sitesList: [],
    firstHits: [],
    events: [],
    startedAt: 0,
    durationMs: 0,
    completed: false,
    ok: false,
    error: null,
  });

  function wrappedMeshWithBakedAO(...args) {
    if (activePhase) {
      const state = activePhase.state;
      const callIndex = state.calls;
      state.calls += 1;
      const frames = parseStackFrames(new Error().stack, stackCtx);
      const packFrames = frames.filter((f) => f.inPacks && !f.isInternal);
      const firstPack = packFrames[0] ?? null;
      const entryPack = packFrames.length > 0 ? packFrames[packFrames.length - 1] : null;
      let lastMastercraft = null;
      for (let i = packFrames.length - 1; i >= 0; i -= 1) {
        if (packFrames[i].isMastercraft) {
          lastMastercraft = packFrames[i];
          break;
        }
      }
      const firstNonKernel = frames.find((f) => !f.isKernel && !f.isInternal && !f.isProbe) ?? null;
      const siteFrame = lastMastercraft ?? entryPack ?? firstPack ?? firstNonKernel;
      const site = siteFrame?.fileLine ?? siteFrame?.file ?? 'unknown';
      const crossPack = Boolean(firstPack && !firstPack.inPackDir);
      if (crossPack) state.crossPackCalls += 1;
      state.sitesList.push(site);
      const stackLines = frames.map((f) => f.text);
      if (firstPack) {
        state.firstHits.push({
          file: firstPack.file,
          line: firstPack.line,
          column: firstPack.column,
          crossPack,
          sampleStack: stackLines,
        });
      } else if (firstNonKernel) {
        state.firstHits.push({
          file: firstNonKernel.file,
          line: firstNonKernel.line,
          column: firstNonKernel.column,
          crossPack: false,
          sampleStack: stackLines,
        });
      }
      if (state.events.length < MAX_RECORDED_EVENTS_PER_PHASE) {
        const opts = args[0] && typeof args[0] === 'object' ? args[0] : {};
        state.events.push({
          index: callIndex,
          phase: activePhase.name,
          site,
          firstPackFrame: firstPack ? firstPack.fileLineCol : null,
          entryPackFrame: entryPack ? entryPack.fileLineCol : null,
          firstNonKernelFrame: firstNonKernel ? firstNonKernel.fileLineCol : null,
          crossPack,
          grid: {
            dimX: finiteOrNull(this?.dimX),
            dimY: finiteOrNull(this?.dimY),
            dimZ: finiteOrNull(this?.dimZ),
            voxelSizeMeters: finiteOrNull(this?.voxelSizeMeters),
          },
          lodStep: finiteOrNull(opts.lodStep ?? 1),
          stack: stackLines,
        });
      }
    }
    return originalMesh.apply(this, args);
  }

  Object.defineProperty(proto, 'meshWithBakedAO', {
    value: wrappedMeshWithBakedAO,
    writable: true,
    enumerable: originalDescriptor ? originalDescriptor.enumerable : false,
    configurable: true,
  });

  async function runPhase(name, fn) {
    const state = newPhaseState();
    state.startedAt = performance.now();
    const prev = activePhase;
    activePhase = { name, state };
    let value;
    try {
      value = await fn();
      state.completed = true;
      state.ok = true;
    } catch (err) {
      state.completed = false;
      state.ok = false;
      state.error = err instanceof Error ? err.message : String(err);
    } finally {
      state.durationMs = Number((performance.now() - state.startedAt).toFixed(3));
      activePhase = prev;
    }
    return {
      value,
      summary: summarizePhaseEvents(name, state),
    };
  }

  function restore() {
    if (restored) return proto.meshWithBakedAO === originalMesh;
    restored = true;
    try {
      if (originalDescriptor) {
        Object.defineProperty(proto, 'meshWithBakedAO', originalDescriptor);
      } else {
        delete proto.meshWithBakedAO;
      }
    } catch {
      try {
        proto.meshWithBakedAO = originalMesh;
      } catch {
        // Handled by caller checking isRestored().
      }
    }
    return proto.meshWithBakedAO === originalMesh;
  }

  return {
    runPhase,
    restore,
    isRestored: () => proto.meshWithBakedAO === originalMesh,
  };
}

function resolveImportTarget(fromFile, specifier) {
  if (typeof specifier !== 'string') return { kind: 'bare', specifier };
  if (specifier.startsWith('node:')) return { kind: 'builtin', specifier };
  if (specifier.startsWith('file://')) {
    try {
      return { kind: 'file', absPath: fileURLToPath(specifier) };
    } catch {
      return { kind: 'unresolved', specifier };
    }
  }
  if (!specifier.startsWith('./') && !specifier.startsWith('../') && !path.isAbsolute(specifier)) {
    return { kind: 'bare', specifier };
  }
  const cleanSpec = specifier.split(/[?#]/, 1)[0];
  const candidate = path.isAbsolute(cleanSpec)
    ? path.resolve(cleanSpec)
    : path.resolve(path.dirname(fromFile), cleanSpec);
  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return { kind: 'file', absPath: candidate };
  }
  for (const ext of ['.js', '.mjs', '.json']) {
    const withExt = candidate + ext;
    if (fs.existsSync(withExt) && fs.statSync(withExt).isFile()) {
      return { kind: 'file', absPath: withExt };
    }
  }
  return { kind: 'unresolved', specifier };
}

/**
 * Compute a deterministic, self-reference-free source digest covering the pack
 * entry module and its transitive pack-local static and literal-dynamic imports.
 * Excludes `descriptorMetrics.json` (and any explicit `metricsFile`), artifact
 * or hidden directories, and core/infrastructure files outside the pack (which
 * are still recorded under `externalFiles` for auditability).
 */
export function computePackSourceSummary(record, options = {}) {
  if (!record || typeof record !== 'object' || typeof record.packId !== 'string' || !record.packId.trim()) {
    throw new TypeError('computePackSourceSummary requires a pack record with packId');
  }
  const repoRoot = tryRealpath(options.repoRoot ? path.resolve(options.repoRoot) : REPO_ROOT);
  let entryFile = null;
  if (typeof record.resolvedUrl === 'string' && record.resolvedUrl.startsWith('file://')) {
    entryFile = tryRealpath(fileURLToPath(record.resolvedUrl));
  } else if (typeof options.entryFile === 'string' && options.entryFile.trim()) {
    entryFile = tryRealpath(path.resolve(options.entryFile));
  }
  if (!entryFile || !fs.existsSync(entryFile) || !fs.statSync(entryFile).isFile()) {
    return {
      ok: false,
      reason: 'entry_file_not_found',
      algorithm: SOURCE_DIGEST_ALGORITHM,
      entryAlgorithm: ENTRY_DIGEST_ALGORITHM,
      measureVersion: MEASURE_ALGORITHM_VERSION,
      packId: record.packId,
      entryFile: entryFile ? toPosix(entryFile) : null,
      sourceDigest: null,
      files: [],
      excludedFiles: [],
      externalFiles: [],
      unresolvedImports: [],
      dynamicExpressions: [],
    };
  }

  const packDir = path.dirname(entryFile);
  const packsRoot = tryRealpath(options.packsRoot ? path.resolve(options.packsRoot) : path.dirname(packDir));
  const excludedTargets = new Set([tryRealpath(path.resolve(packDir, DEFAULT_METRICS_FILENAME))]);
  if (typeof options.metricsFile === 'string' && options.metricsFile.trim()) {
    excludedTargets.add(tryRealpath(path.resolve(options.metricsFile)));
  }

  const visited = new Set();
  const queue = [entryFile];
  const files = [];
  const excludedMap = new Map();
  const externalMap = new Map();
  const unresolvedImports = [];
  const dynamicExpressions = [];

  const recordExcluded = (displayPath, reason) => {
    if (!excludedMap.has(displayPath)) excludedMap.set(displayPath, { path: displayPath, reason });
  };

  while (queue.length > 0) {
    const currentAbs = tryRealpath(path.resolve(queue.shift()));
    if (visited.has(currentAbs)) continue;
    visited.add(currentAbs);

    const ext = path.extname(currentAbs).toLowerCase();
    const inPackDir = isInsideDir(packDir, currentAbs);
    const inPacksRoot = isInsideDir(packsRoot, currentAbs);
    const relFromPack = inPackDir ? toPosix(path.relative(packDir, currentAbs)) : null;
    const relFromPacks = inPacksRoot ? toPosix(path.relative(packsRoot, currentAbs)) : null;
    const displayPath = inPackDir
      ? relFromPack
      : inPacksRoot
        ? `packs:${relFromPacks}`
        : isInsideDir(repoRoot, currentAbs)
          ? toPosix(path.relative(repoRoot, currentAbs))
          : toPosix(currentAbs);

    if (excludedTargets.has(currentAbs)) {
      recordExcluded(displayPath, 'self_reference');
      continue;
    }

    if (inPackDir && hasArtifactSegment(relFromPack)) {
      recordExcluded(displayPath, 'artifact_or_hidden');
      continue;
    }

    if (!SOURCE_EXTENSIONS.has(ext)) {
      recordExcluded(displayPath, 'non_source_extension');
      continue;
    }

    const isPackInfra = inPacksRoot && !relFromPacks.includes('/') && PACK_INFRA_FILES.has(relFromPacks);
    if (!inPacksRoot || isPackInfra) {
      if (!externalMap.has(displayPath)) {
        try {
          const buf = fs.readFileSync(currentAbs);
          externalMap.set(displayPath, {
            path: displayPath,
            kind: isPackInfra ? 'pack_infrastructure' : 'external_module',
            sha256: sha256(buf),
            bytes: buf.byteLength,
          });
        } catch {
          externalMap.set(displayPath, {
            path: displayPath,
            kind: isPackInfra ? 'pack_infrastructure' : 'external_module',
            sha256: null,
            bytes: null,
          });
        }
      }
      continue;
    }

    const buf = fs.readFileSync(currentAbs);
    files.push({
      path: displayPath,
      scope: inPackDir ? 'pack_local' : 'cross_pack',
      sha256: sha256(buf),
      bytes: buf.byteLength,
    });

    if (ext === '.js' || ext === '.mjs') {
      const scanned = scanModuleImports(buf.toString('utf8'));
      const specifiers = [...scanned.staticImports, ...scanned.dynamicImports];
      for (let i = 0; i < specifiers.length; i += 1) {
        const spec = specifiers[i];
        const target = resolveImportTarget(currentAbs, spec);
        if (target.kind === 'file') {
          if (!visited.has(path.resolve(target.absPath))) {
            queue.push(target.absPath);
          }
        } else if (target.kind === 'unresolved') {
          unresolvedImports.push({ from: displayPath, specifier: spec });
        }
      }
      for (let i = 0; i < scanned.dynamicExpressions.length; i += 1) {
        dynamicExpressions.push({
          from: displayPath,
          expression: scanned.dynamicExpressions[i].expression,
        });
      }
    }
  }

  files.sort((a, b) => compareStrings(a.path, b.path));
  const excludedFiles = Array.from(excludedMap.values()).sort((a, b) => compareStrings(a.path, b.path));
  const externalFiles = Array.from(externalMap.values()).sort((a, b) => compareStrings(a.path, b.path));
  unresolvedImports.sort((a, b) => compareStrings(a.from, b.from) || compareStrings(a.specifier, b.specifier));
  dynamicExpressions.sort((a, b) => compareStrings(a.from, b.from) || compareStrings(a.expression, b.expression));

  const digestPayload = JSON.stringify({
    algorithm: SOURCE_DIGEST_ALGORITHM,
    measureVersion: MEASURE_ALGORITHM_VERSION,
    packId: record.packId,
    files: files.map((f) => [f.path, f.sha256]),
  });

  return {
    ok: unresolvedImports.length === 0,
    reason: unresolvedImports.length > 0 ? 'unresolved_source_import' : null,
    algorithm: SOURCE_DIGEST_ALGORITHM,
    entryAlgorithm: ENTRY_DIGEST_ALGORITHM,
    measureVersion: MEASURE_ALGORITHM_VERSION,
    packId: record.packId,
    packDir: toPosix(packDir),
    entryFile: toPosix(path.relative(packDir, entryFile)),
    sourceDigest: sha256(digestPayload),
    fileCount: files.length,
    files,
    excludedFiles,
    externalFiles,
    unresolvedImports,
    dynamicExpressions,
  };
}

/**
 * Compute the deterministic per-entry `inputDigest` stored in each row of
 * `descriptorMetrics.json` (`{ version: 1, packId, rows: [{ id, inputDigest, metrics }] }`).
 */
export function computeEntryInputDigest(sourceSummary, entryId) {
  if (
    !sourceSummary ||
    typeof sourceSummary !== 'object' ||
    typeof sourceSummary.sourceDigest !== 'string' ||
    !SHA256_HEX_RE.test(sourceSummary.sourceDigest)
  ) {
    throw new TypeError('computeEntryInputDigest requires a valid sourceSummary with a sha256 sourceDigest');
  }
  if (typeof entryId !== 'string' || entryId.trim().length === 0) {
    throw new TypeError('computeEntryInputDigest requires a non-empty entryId');
  }
  const measureVersion = Number.isInteger(sourceSummary.measureVersion)
    ? sourceSummary.measureVersion
    : MEASURE_ALGORITHM_VERSION;
  return sha256(
    JSON.stringify({
      algorithm: ENTRY_DIGEST_ALGORITHM,
      measureVersion,
      packId: sourceSummary.packId,
      id: entryId,
      sourceDigest: sourceSummary.sourceDigest,
    })
  );
}

function inspectDescriptorStructure(pack) {
  const proxyPaths = [];
  const getterPaths = [];

  const checkObj = (obj, label, recurseMeta) => {
    if (obj === null || typeof obj !== 'object') return;
    if (types.isProxy(obj)) {
      proxyPaths.push(label);
      return;
    }
    const keys = Object.getOwnPropertyNames(obj);
    for (let i = 0; i < keys.length; i += 1) {
      const key = keys[i];
      const desc = Object.getOwnPropertyDescriptor(obj, key);
      if (desc && typeof desc.get === 'function') {
        getterPaths.push(`${label}.${key}`);
      }
    }
    if (recurseMeta) {
      for (let i = 0; i < METADATA_INSPECT_FIELDS.length; i += 1) {
        const field = METADATA_INSPECT_FIELDS[i];
        const desc = Object.getOwnPropertyDescriptor(obj, field);
        if (!desc || typeof desc.get === 'function') continue;
        const val = desc.value;
        if (val !== null && typeof val === 'object') {
          if (types.isProxy(val)) {
            proxyPaths.push(`${label}.${field}`);
          } else if (!Array.isArray(val)) {
            const subKeys = Object.getOwnPropertyNames(val);
            for (let j = 0; j < subKeys.length; j += 1) {
              const sk = subKeys[j];
              const sdesc = Object.getOwnPropertyDescriptor(val, sk);
              if (sdesc && typeof sdesc.get === 'function') {
                getterPaths.push(`${label}.${field}.${sk}`);
              }
            }
          }
        }
      }
    }
  };

  checkObj(pack, 'pack', false);
  const entriesDesc = pack && typeof pack === 'object' ? Object.getOwnPropertyDescriptor(pack, 'entries') : null;
  if (entriesDesc && typeof entriesDesc.get !== 'function' && Array.isArray(entriesDesc.value)) {
    const entries = entriesDesc.value;
    if (types.isProxy(entries)) {
      proxyPaths.push('pack.entries');
    } else {
      for (let i = 0; i < entries.length; i += 1) {
        const entry = entries[i];
        const idDesc = entry && typeof entry === 'object' ? Object.getOwnPropertyDescriptor(entry, 'id') : null;
        const idLabel = idDesc && typeof idDesc.get !== 'function' && typeof idDesc.value === 'string'
          ? idDesc.value
          : `#${i}`;
        checkObj(entry, `entries[${idLabel}]`, true);
      }
    }
  }

  return {
    proxyPaths: proxyPaths.sort(compareStrings),
    getterPaths: getterPaths.sort(compareStrings),
  };
}

function unwrapBudgetVariant(entry) {
  let cur = entry;
  const seen = new Set();
  while (
    cur &&
    typeof cur === 'object' &&
    cur.budgetVariant &&
    typeof cur.budgetVariant === 'object' &&
    cur.budgetVariant !== cur &&
    !seen.has(cur.budgetVariant)
  ) {
    seen.add(cur);
    cur = cur.budgetVariant;
  }
  return cur === entry ? null : cur;
}

function snapshotPublicFields(entry) {
  if (!entry || typeof entry !== 'object') return {};
  const out = {};
  for (let i = 0; i < DESCRIPTOR_PUBLIC_FIELDS.length; i += 1) {
    const field = DESCRIPTOR_PUBLIC_FIELDS[i];
    if (!Object.prototype.hasOwnProperty.call(entry, field)) continue;
    const val = canonicalize(entry[field]);
    if (val !== undefined) out[field] = val;
  }
  return out;
}

function computeDescriptorOverrideDiff(baseEntry, finalEntry) {
  if (!baseEntry || baseEntry === finalEntry) return null;
  const baseSnap = snapshotPublicFields(baseEntry);
  const finalSnap = snapshotPublicFields(finalEntry);
  const allKeys = Array.from(new Set([...Object.keys(baseSnap), ...Object.keys(finalSnap)])).sort(compareStrings);
  const changedFields = [];
  const diffs = {};
  for (let i = 0; i < allKeys.length; i += 1) {
    const key = allKeys[i];
    const hasBase = Object.prototype.hasOwnProperty.call(baseSnap, key);
    const hasFinal = Object.prototype.hasOwnProperty.call(finalSnap, key);
    if (!hasBase || !hasFinal || JSON.stringify(baseSnap[key]) !== JSON.stringify(finalSnap[key])) {
      changedFields.push(key);
      diffs[key] = {
        base: hasBase ? baseSnap[key] : null,
        final: hasFinal ? finalSnap[key] : null,
      };
    }
  }
  const buildVisualChanged = baseEntry.buildVisual !== finalEntry.buildVisual;
  const createInstanceChanged = baseEntry.createInstance !== finalEntry.createInstance;
  return {
    changedFields,
    changedCount: changedFields.length,
    buildVisualChanged,
    createInstanceChanged,
    boundsDelta: maxBoundsDelta(baseEntry.bounds, finalEntry.bounds),
    diffs,
  };
}

function hashGeometryHandle(entryId, lodLevel, handle, bounds, stats) {
  const hash = createHash('sha256');
  hash.update(JSON.stringify([entryId, lodLevel, canonicalize(bounds), canonicalize(stats)]));
  const rawLodNode =
    lodLevel === 1
      ? handle?.lod1 ?? handle?.object3D?.lod1
      : handle?.lod0 ?? handle?.object3D?.lod0;
  const lodNode = rawLodNode && typeof rawLodNode === 'object' ? rawLodNode : null;
  const hasLodBuffers = Boolean(lodNode && (lodNode.attributes?.position || lodNode.indices));
  if (!(lodLevel === 1 && hasLodBuffers)) {
    const buffers = Array.isArray(handle?.object3D?.buffers)
      ? handle.object3D.buffers
      : Array.isArray(handle?.buffers)
        ? handle.buffers
        : [];
    for (let i = 0; i < buffers.length; i += 1) {
      const buf = buffers[i];
      if (!buf || typeof buf !== 'object') continue;
      hash.update(String(buf.materialKey ?? buf.name ?? i));
      for (const key of ['positions', 'indices', 'colors']) {
        const view = buf[key];
        if (ArrayBuffer.isView(view)) {
          hash.update(Buffer.from(view.buffer, view.byteOffset, view.byteLength));
        }
      }
    }
  }
  if (lodNode) {
    for (const view of [lodNode.attributes?.position, lodNode.attributes?.color, lodNode.indices]) {
      if (ArrayBuffer.isView(view)) {
        hash.update(Buffer.from(view.buffer, view.byteOffset, view.byteLength));
      }
    }
  }
  if (handle?.joints && typeof handle.joints === 'object') {
    const jointNames = Object.keys(handle.joints).sort(compareStrings);
    for (let i = 0; i < jointNames.length; i += 1) {
      const name = jointNames[i];
      const joint = handle.joints[name];
      if (!joint || typeof joint !== 'object') continue;
      hash.update(JSON.stringify([name, joint.parentId ?? null, canonicalize(joint.rotation), canonicalize(joint.position)]));
      for (const buf of Array.isArray(joint.buffers) ? joint.buffers : []) {
        if (!buf || typeof buf !== 'object') continue;
        hash.update(String(buf.materialKey ?? ''));
        for (const key of ['positions', 'indices', 'colors']) {
          const view = buf[key];
          if (ArrayBuffer.isView(view)) {
            hash.update(Buffer.from(view.buffer, view.byteOffset, view.byteLength));
          }
        }
      }
    }
  }
  return hash.digest('hex');
}

async function measureEntryLod(entry, lodLevel, probe, ResourceScope, getBuildInspection) {
  const scope = new ResourceScope(`pack-imports-measure:${entry.id}:lod${lodLevel}`);
  let handle = null;
  let inspectedGrid = null;
  let handleDisposeCalled = false;
  let disposeError = null;
  let result = null;
  try {
    const res = await probe.runPhase('measure', async () => {
      const ctx = {
        lodLevel,
        lod: lodLevel,
        scope,
        inspectGrid(g, key = 'root') {
          if (key === 'root' && !inspectedGrid) inspectedGrid = g;
        },
      };
      if (Object.prototype.hasOwnProperty.call(entry, 'roomKit')) {
        const buildInspectionVisual = await getBuildInspection();
        return { raw: buildInspectionVisual(entry, ctx) };
      }
      return { raw: entry.buildVisual(ctx) };
    });
    if (!res.summary.ok) {
      result = {
        ok: false,
        lodLevel,
        meshCalls: res.summary.calls,
        error: res.summary.error || 'build_visual_failed',
        disposed: false,
        scopeDisposed: false,
        disposeError: null,
      };
      return result;
    }
    handle = res.value?.raw ?? null;
    if (handle && typeof handle.then === 'function') {
      handle.then(undefined, () => {});
      handle = null;
      result = {
        ok: false,
        lodLevel,
        meshCalls: res.summary.calls,
        error: 'async_build_visual_unsupported',
        disposed: false,
        scopeDisposed: false,
        disposeError: null,
      };
      return result;
    }
    if (!handle || typeof handle !== 'object') {
      result = {
        ok: false,
        lodLevel,
        meshCalls: res.summary.calls,
        error: 'empty_build_visual_handle',
        disposed: false,
        scopeDisposed: false,
        disposeError: null,
      };
      return result;
    }

    const rawLodNode =
      lodLevel === 1
        ? handle.lod1 ?? handle.object3D?.lod1
        : lodLevel === 0
          ? handle.lod0 ?? handle.object3D?.lod0
          : null;
    const lodNode = rawLodNode && typeof rawLodNode === 'object' ? rawLodNode : null;
    const rawStats = handle.stats && typeof handle.stats === 'object'
      ? handle.stats
      : handle.object3D?.stats && typeof handle.object3D.stats === 'object'
        ? handle.object3D.stats
        : {};
    const rawVoxelStats = handle.object3D?.userData?.voxelStats;
    const voxelStats = rawVoxelStats && typeof rawVoxelStats === 'object' ? canonicalize(rawVoxelStats) : null;

    const pickNum = (key) => {
      if (lodNode) {
        const fromLod = finiteOrNull(lodNode[key]);
        if (fromLod !== null) return fromLod;
        if (lodLevel === 1) return null;
      }
      return finiteOrNull(rawStats[key]);
    };

    const bounds = normalizeBounds(lodNode?.bounds ?? handle.bounds ?? handle.object3D?.bounds);
    const buffers = Array.isArray(handle.object3D?.buffers)
      ? handle.object3D.buffers
      : Array.isArray(handle.buffers)
        ? handle.buffers
        : [];
    const children = Array.isArray(handle.object3D?.children)
      ? handle.object3D.children
      : Array.isArray(handle.children)
        ? handle.children
        : [];
    const materials = Array.from(
      new Set(
        buffers
          .map((b) => (b && typeof b.materialKey === 'string' ? b.materialKey : null))
          .filter(Boolean)
      )
    ).sort(compareStrings);
    const jointNames = handle.joints && typeof handle.joints === 'object'
      ? Object.keys(handle.joints).sort(compareStrings)
      : [];

    const stats = {
      vertexCount: pickNum('vertexCount'),
      triangleCount: pickNum('triangleCount'),
      quadCount: pickNum('quadCount'),
      primitiveCount: pickNum('primitiveCount'),
      rawExposedFaceCount: pickNum('rawExposedFaceCount'),
      drawCalls: pickNum('drawCalls') ?? (lodLevel === 1 && lodNode ? null : buffers.length > 0 ? buffers.length : null),
      solidVoxels: pickNum('solidVoxels'),
      distinctColorCount: pickNum('distinctColorCount'),
      distinctColors: finiteOrNull(voxelStats?.distinctColors) ?? pickNum('distinctColors'),
      exposedColorCount: pickNum('exposedColorCount'),
      voxelSizeMeters: pickNum('voxelSizeMeters') ?? finiteOrNull(inspectedGrid?.voxelSizeMeters),
      hasBakedAO: boolOrNull(rawStats.hasBakedAO),
    };

    const buildHash = hashGeometryHandle(entry.id, lodLevel, handle, bounds, stats);
    result = {
      ok: true,
      lodLevel,
      meshCalls: res.summary.calls,
      durationMs: res.summary.durationMs,
      craftTier: typeof handle.craftTier === 'string' ? handle.craftTier : null,
      bounds,
      stats,
      voxelStats,
      bufferCount: buffers.length,
      childCount: children.length,
      materials,
      jointCount: jointNames.length,
      jointNames,
      buildHash,
      disposed: false,
      scopeDisposed: false,
      disposeError: null,
    };
    return result;
  } finally {
    if (handle && typeof handle.dispose === 'function') {
      try {
        handle.dispose();
        handleDisposeCalled = true;
      } catch (err) {
        disposeError = err instanceof Error ? err.message : String(err);
      }
    } else {
      handleDisposeCalled = true;
    }
    try {
      scope.dispose();
    } catch (err) {
      if (!disposeError) disposeError = err instanceof Error ? err.message : String(err);
    }
    if (result) {
      result.scopeDisposed = Boolean(scope.disposed);
      result.disposed = Boolean(scope.disposed && handleDisposeCalled && !disposeError);
      result.disposeError = disposeError;
    }
    handle = null;
  }
}

async function measureEntryPair(entry, probe, ResourceScope, getBuildInspection) {
  const lod0 = await measureEntryLod(entry, 0, probe, ResourceScope, getBuildInspection);
  const lod1 = await measureEntryLod(entry, 1, probe, ResourceScope, getBuildInspection);
  return {
    ok: Boolean(lod0.ok && lod1.ok && !lod0.disposeError && !lod1.disposeError),
    totalMeshCalls: (lod0.meshCalls || 0) + (lod1.meshCalls || 0),
    lods: {
      '0': lod0,
      '1': lod1,
    },
  };
}

function diffMeasuredLod(baseLod, finalLod) {
  if (!baseLod?.ok || !finalLod?.ok) return null;
  const delta = (key) => {
    const bv = baseLod.stats?.[key];
    const fv = finalLod.stats?.[key];
    return typeof bv === 'number' && typeof fv === 'number' ? fv - bv : null;
  };
  return {
    buildHashChanged: baseLod.buildHash !== finalLod.buildHash,
    boundsDelta: maxBoundsDelta(baseLod.bounds, finalLod.bounds),
    craftTierChanged: baseLod.craftTier !== finalLod.craftTier,
    voxelSizeMetersChanged: baseLod.stats?.voxelSizeMeters !== finalLod.stats?.voxelSizeMeters,
    vertexCountDelta: delta('vertexCount'),
    triangleCountDelta: delta('triangleCount'),
    quadCountDelta: delta('quadCount'),
    primitiveCountDelta: delta('primitiveCount'),
    drawCallsDelta: delta('drawCalls'),
    solidVoxelsDelta: delta('solidVoxels'),
    distinctColorCountDelta: delta('distinctColorCount'),
    distinctColorsDelta: delta('distinctColors'),
    exposedColorCountDelta: delta('exposedColorCount'),
  };
}

function buildCompactLodMetric(lod) {
  if (!lod || !lod.ok) return null;
  const out = {};
  if (lod.bounds) out.bounds = lod.bounds;
  if (lod.buildHash) out.buildHash = lod.buildHash;
  const statKeys = [
    'vertexCount',
    'triangleCount',
    'quadCount',
    'primitiveCount',
    'drawCalls',
    'solidVoxels',
    'distinctColorCount',
    'distinctColors',
    'exposedColorCount',
    'voxelSizeMeters',
  ];
  for (let i = 0; i < statKeys.length; i += 1) {
    const k = statKeys[i];
    if (lod.stats && lod.stats[k] !== null && lod.stats[k] !== undefined) {
      out[k] = lod.stats[k];
    }
  }
  return out;
}

function buildSuggestedMetrics(sourceEntry, sourceMeasurement) {
  const out = {};
  const bounds = normalizeBounds(sourceMeasurement?.lods?.['0']?.bounds ?? sourceEntry?.bounds);
  if (bounds) out.bounds = bounds;
  if (sourceEntry?.budget && typeof sourceEntry.budget === 'object') {
    const dv = finiteOrNull(sourceEntry.budget.declaredVertices);
    const dp = finiteOrNull(sourceEntry.budget.declaredPrimitives);
    const dd = finiteOrNull(sourceEntry.budget.declaredDrawCalls);
    const vs = finiteOrNull(sourceEntry.budget.voxelSizeMeters);
    if (dv !== null) out.declaredVertices = dv;
    if (dp !== null) out.declaredPrimitives = dp;
    if (dd !== null) out.declaredDrawCalls = dd;
    if (vs !== null) out.voxelSizeMeters = vs;
  }
  const lod0 = buildCompactLodMetric(sourceMeasurement?.lods?.['0']);
  const lod1 = buildCompactLodMetric(sourceMeasurement?.lods?.['1']);
  if (lod0) out.lod0 = lod0;
  if (lod1) out.lod1 = lod1;
  return out;
}

function checkNumericDrift(errors, entryId, fieldPath, expected, actual, epsilon = 0) {
  if (typeof expected !== 'number' || !Number.isFinite(expected)) return;
  if (typeof actual !== 'number' || !Number.isFinite(actual)) return;
  if (Math.abs(expected - actual) > epsilon) {
    errors.push({
      code: 'metrics_drift',
      id: entryId,
      path: fieldPath,
      expected,
      actual,
      message: `Metric drift for ${entryId}.${fieldPath}: stored=${expected}, observed=${actual}`,
    });
  }
}

function checkBoundsDrift(errors, entryId, fieldPath, stored, observed) {
  const ns = normalizeBounds(stored);
  const no = normalizeBounds(observed);
  if (!ns || !no) return;
  const delta = maxBoundsDelta(ns, no);
  if (delta !== null && delta > BOUNDS_EPSILON) {
    errors.push({
      code: 'metrics_drift',
      id: entryId,
      path: fieldPath,
      delta,
      expected: ns,
      actual: no,
      message: `Bounds drift for ${entryId}.${fieldPath}: maxDelta=${delta.toFixed(6)}`,
    });
  }
}

function checkRowMetricsDrift(errors, row, sourceEntry, sourceMeasurement) {
  const m = row.metrics;
  const id = row.id;
  if (m.bounds !== undefined) {
    if (sourceEntry?.bounds) checkBoundsDrift(errors, id, 'bounds', m.bounds, sourceEntry.bounds);
    if (sourceMeasurement?.lods?.['0']?.bounds) {
      checkBoundsDrift(errors, id, 'bounds(measured.lod0)', m.bounds, sourceMeasurement.lods['0'].bounds);
    }
  }
  const budget = sourceEntry?.budget && typeof sourceEntry.budget === 'object' ? sourceEntry.budget : null;
  if (budget) {
    checkNumericDrift(errors, id, 'declaredVertices', m.declaredVertices, budget.declaredVertices);
    checkNumericDrift(errors, id, 'declaredPrimitives', m.declaredPrimitives, budget.declaredPrimitives);
    checkNumericDrift(errors, id, 'declaredDrawCalls', m.declaredDrawCalls, budget.declaredDrawCalls);
    checkNumericDrift(errors, id, 'voxelSizeMeters', m.voxelSizeMeters, budget.voxelSizeMeters, VOXEL_SIZE_EPSILON);
    if (isPlainObject(m.budget)) {
      checkNumericDrift(errors, id, 'budget.declaredVertices', m.budget.declaredVertices, budget.declaredVertices);
      checkNumericDrift(errors, id, 'budget.declaredPrimitives', m.budget.declaredPrimitives, budget.declaredPrimitives);
      checkNumericDrift(errors, id, 'budget.declaredDrawCalls', m.budget.declaredDrawCalls, budget.declaredDrawCalls);
      checkNumericDrift(
        errors,
        id,
        'budget.voxelSizeMeters',
        m.budget.voxelSizeMeters,
        budget.voxelSizeMeters,
        VOXEL_SIZE_EPSILON
      );
      if (typeof m.budget.category === 'string' && typeof budget.category === 'string' && m.budget.category !== budget.category) {
        errors.push({
          code: 'metrics_drift',
          id,
          path: 'budget.category',
          expected: m.budget.category,
          actual: budget.category,
          message: `Category drift for ${id}: stored=${m.budget.category}, observed=${budget.category}`,
        });
      }
    }
  }

  if (!sourceMeasurement) return;
  const scalarKeys = [
    'vertexCount',
    'triangleCount',
    'quadCount',
    'primitiveCount',
    'drawCalls',
    'solidVoxels',
    'distinctColorCount',
    'distinctColors',
    'exposedColorCount',
  ];
  const lod0 = sourceMeasurement.lods?.['0'];
  const lod1 = sourceMeasurement.lods?.['1'];
  if (lod0?.ok) {
    for (let i = 0; i < scalarKeys.length; i += 1) {
      const k = scalarKeys[i];
      checkNumericDrift(errors, id, k, m[k], lod0.stats?.[k]);
    }
    const obsVerifiedColors = finiteOrNull(lod0.voxelStats?.distinctColors) ?? lod0.stats?.distinctColorCount;
    const obsVerifiedVerts = finiteOrNull(lod0.voxelStats?.vertexCount) ?? lod0.stats?.vertexCount;
    checkNumericDrift(errors, id, 'verifiedColors', m.verifiedColors, obsVerifiedColors);
    checkNumericDrift(errors, id, 'verifiedVertices', m.verifiedVertices, obsVerifiedVerts);
  }
  for (const [label, obs] of [
    ['lod0', lod0],
    ['lod1', lod1],
  ]) {
    const storedLod = m[label];
    if (!isPlainObject(storedLod) || !obs?.ok) continue;
    if (storedLod.bounds !== undefined) {
      checkBoundsDrift(errors, id, `${label}.bounds`, storedLod.bounds, obs.bounds);
    }
    for (let i = 0; i < scalarKeys.length; i += 1) {
      const k = scalarKeys[i];
      checkNumericDrift(errors, id, `${label}.${k}`, storedLod[k], obs.stats?.[k]);
    }
    checkNumericDrift(
      errors,
      id,
      `${label}.voxelSizeMeters`,
      storedLod.voxelSizeMeters,
      obs.stats?.voxelSizeMeters,
      VOXEL_SIZE_EPSILON
    );
    if (typeof storedLod.buildHash === 'string' && typeof obs.buildHash === 'string' && storedLod.buildHash !== obs.buildHash) {
      errors.push({
        code: 'metrics_drift',
        id,
        path: `${label}.buildHash`,
        expected: storedLod.buildHash,
        actual: obs.buildHash,
        message: `Build hash drift for ${id}.${label}`,
      });
    }
  }
}

function validateDescriptorMetricsFile({
  metricsPath,
  explicitPath,
  requireMetrics,
  packId,
  sourceSummary,
  entryRecordsById,
  measurementsById,
  maxBytes,
}) {
  const displayPath = toPosix(metricsPath);
  let stat;
  try {
    stat = fs.statSync(metricsPath);
  } catch {
    if (requireMetrics || explicitPath) {
      return {
        status: 'missing',
        ok: false,
        path: displayPath,
        rowCount: 0,
        missingIds: Array.from(entryRecordsById.keys()).sort(compareStrings),
        extraIds: [],
        staleIds: [],
        errors: [
          {
            code: 'missing_metrics_file',
            path: displayPath,
            message: `Required descriptorMetrics file not found: ${displayPath}`,
          },
        ],
      };
    }
    return {
      status: 'absent',
      ok: true,
      path: displayPath,
      rowCount: 0,
      missingIds: [],
      extraIds: [],
      staleIds: [],
      errors: [],
    };
  }

  if (!stat.isFile()) {
    return {
      status: 'invalid',
      ok: false,
      path: displayPath,
      rowCount: 0,
      missingIds: [],
      extraIds: [],
      staleIds: [],
      errors: [{ code: 'metrics_not_file', path: displayPath, message: 'descriptorMetrics path is not a file' }],
    };
  }
  if (stat.size > maxBytes) {
    return {
      status: 'invalid',
      ok: false,
      path: displayPath,
      rowCount: 0,
      missingIds: [],
      extraIds: [],
      staleIds: [],
      errors: [
        {
          code: 'metrics_file_too_large',
          path: displayPath,
          message: `descriptorMetrics file exceeds ${maxBytes} bytes (${stat.size})`,
        },
      ],
    };
  }

  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(metricsPath, 'utf8'));
  } catch (err) {
    return {
      status: 'invalid',
      ok: false,
      path: displayPath,
      rowCount: 0,
      missingIds: [],
      extraIds: [],
      staleIds: [],
      errors: [
        {
          code: 'invalid_metrics_json',
          path: displayPath,
          message: err instanceof Error ? err.message : String(err),
        },
      ],
    };
  }

  const errors = [];
  const staleIds = [];
  const missingIds = [];
  const extraIds = [];

  if (!isPlainObject(parsed)) {
    errors.push({ code: 'invalid_metrics_schema', path: '$', message: 'Root must be a JSON object' });
    return { status: 'invalid', ok: false, path: displayPath, rowCount: 0, missingIds, extraIds, staleIds, errors };
  }

  const topKeys = Object.getOwnPropertyNames(parsed);
  for (let i = 0; i < topKeys.length; i += 1) {
    const k = topKeys[i];
    if (DANGEROUS_KEYS.has(k)) {
      errors.push({ code: 'dangerous_key', path: `$.${k}`, message: `Forbidden root key "${k}"` });
    } else if (!METRICS_TOP_KEYS.has(k)) {
      errors.push({ code: 'unexpected_metrics_key', path: `$.${k}`, message: `Unexpected root key "${k}"` });
    }
  }
  for (const req of METRICS_TOP_KEYS) {
    if (!Object.prototype.hasOwnProperty.call(parsed, req)) {
      errors.push({ code: 'missing_metrics_key', path: `$.${req}`, message: `Missing required root key "${req}"` });
    }
  }

  if (parsed.version !== 1) {
    errors.push({
      code: 'invalid_metrics_version',
      path: '$.version',
      message: `Expected version 1, received ${JSON.stringify(parsed.version)}`,
    });
  }
  if (parsed.packId !== packId) {
    errors.push({
      code: 'metrics_pack_id_mismatch',
      path: '$.packId',
      message: `Expected packId "${packId}", received ${JSON.stringify(parsed.packId)}`,
    });
  }
  if (!Array.isArray(parsed.rows)) {
    errors.push({ code: 'invalid_metrics_rows', path: '$.rows', message: 'rows must be an array' });
    return { status: 'invalid', ok: false, path: displayPath, rowCount: 0, missingIds, extraIds, staleIds, errors };
  }

  const seenIds = new Set();
  let prevId = null;
  let unsortedReported = false;
  const canCheckDigest = Boolean(sourceSummary?.sourceDigest && SHA256_HEX_RE.test(sourceSummary.sourceDigest));

  for (let i = 0; i < parsed.rows.length; i += 1) {
    const row = parsed.rows[i];
    const rowPath = `$.rows[${i}]`;
    if (!isPlainObject(row)) {
      errors.push({ code: 'invalid_metrics_row', path: rowPath, message: 'Row must be a plain object' });
      continue;
    }
    const rKeys = Object.getOwnPropertyNames(row);
    for (let j = 0; j < rKeys.length; j += 1) {
      const k = rKeys[j];
      if (DANGEROUS_KEYS.has(k)) {
        errors.push({ code: 'dangerous_key', path: `${rowPath}.${k}`, message: `Forbidden row key "${k}"` });
      } else if (!METRICS_ROW_KEYS.has(k)) {
        errors.push({ code: 'unexpected_metrics_row_key', path: `${rowPath}.${k}`, message: `Unexpected row key "${k}"` });
      }
    }
    for (const req of METRICS_ROW_KEYS) {
      if (!Object.prototype.hasOwnProperty.call(row, req)) {
        errors.push({ code: 'missing_metrics_row_key', path: `${rowPath}.${req}`, message: `Missing row key "${req}"` });
      }
    }

    const validId = typeof row.id === 'string' && row.id.trim().length > 0 && row.id === row.id.trim() && !/\s/.test(row.id);
    if (!validId) {
      errors.push({ code: 'invalid_metrics_row_id', path: `${rowPath}.id`, message: 'Row id must be a non-empty token' });
      continue;
    }

    if (seenIds.has(row.id)) {
      errors.push({
        code: 'duplicate_metrics_row_id',
        path: `${rowPath}.id`,
        id: row.id,
        message: `Duplicate metrics row id "${row.id}"`,
      });
    } else {
      seenIds.add(row.id);
    }

    if (prevId !== null && compareStrings(prevId, row.id) > 0 && !unsortedReported) {
      unsortedReported = true;
      errors.push({
        code: 'unsorted_metrics_rows',
        path: `${rowPath}.id`,
        id: row.id,
        prevId,
        message: `rows must be stably sorted by id ascending ("${row.id}" after "${prevId}")`,
      });
    }
    prevId = row.id;

    if (typeof row.inputDigest !== 'string' || !SHA256_HEX_RE.test(row.inputDigest)) {
      errors.push({
        code: 'invalid_input_digest',
        path: `${rowPath}.inputDigest`,
        id: row.id,
        message: 'inputDigest must be a 64-character lowercase hex sha256 digest',
      });
    } else if (canCheckDigest) {
      const expectedDigest = computeEntryInputDigest(sourceSummary, row.id);
      if (row.inputDigest !== expectedDigest) {
        staleIds.push(row.id);
        errors.push({
          code: 'stale_input_digest',
          path: `${rowPath}.inputDigest`,
          id: row.id,
          expected: expectedDigest,
          actual: row.inputDigest,
          message: `Stale inputDigest for "${row.id}"`,
        });
      }
    }

    if (!isPlainObject(row.metrics)) {
      errors.push({
        code: 'invalid_metrics_payload',
        path: `${rowPath}.metrics`,
        id: row.id,
        message: 'row.metrics must be a plain JSON object',
      });
      continue;
    }
    validatePureJsonValue(row.metrics, `${rowPath}.metrics`, errors);

    if (!entryRecordsById.has(row.id)) {
      extraIds.push(row.id);
      errors.push({
        code: 'extra_metrics_row',
        path: `${rowPath}.id`,
        id: row.id,
        message: `Metrics row "${row.id}" does not exist in pack entries`,
      });
    } else {
      const rec = entryRecordsById.get(row.id);
      const sourceEntry = rec.baseEntry ?? rec.finalEntry;
      const sourceMeas = measurementsById.get(row.id) ?? null;
      checkRowMetricsDrift(errors, row, sourceEntry, sourceMeas);
    }
  }

  for (const id of Array.from(entryRecordsById.keys()).sort(compareStrings)) {
    if (!seenIds.has(id)) {
      missingIds.push(id);
      errors.push({
        code: 'missing_metrics_row',
        path: '$.rows',
        id,
        message: `Missing descriptorMetrics row for entry "${id}"`,
      });
    }
  }

  staleIds.sort(compareStrings);
  extraIds.sort(compareStrings);
  let status = 'valid';
  if (errors.length > 0) {
    if (staleIds.length > 0 && errors.every((e) => e.code === 'stale_input_digest')) {
      status = 'stale';
    } else if ((missingIds.length > 0 || extraIds.length > 0) && errors.every((e) => e.code === 'missing_metrics_row' || e.code === 'extra_metrics_row')) {
      status = 'incomplete';
    } else {
      status = 'invalid';
    }
  }

  return {
    status,
    ok: errors.length === 0,
    path: displayPath,
    rowCount: parsed.rows.length,
    missingIds,
    extraIds,
    staleIds,
    errors,
  };
}

function emptyPhase(phase) {
  return {
    phase,
    calls: 0,
    sites: [],
    bySite: {},
    crossPackCalls: 0,
    firstHitByFile: [],
    events: [],
    truncatedEvents: 0,
    durationMs: 0,
    completed: false,
    ok: false,
    error: null,
  };
}

/**
 * Probe a single pack's `import`, `register`, and `load` phases in the current
 * process (restoring `VoxelCraftGrid.prototype.meshWithBakedAO` in `finally`).
 * Prefer `inspectPackImports` for guaranteed cold isolated child-process runs.
 */
export async function probePackImportsInProcess(record, options = {}) {
  if (!record || typeof record !== 'object' || typeof record.packId !== 'string' || !record.packId.trim()) {
    return {
      ok: false,
      schemaVersion: PACK_IMPORTS_SCHEMA_VERSION,
      measureVersion: MEASURE_ALGORITHM_VERSION,
      reason: 'invalid_pack_record',
      pid: process.pid,
      probeRestored: true,
    };
  }

  const opts = isPlainObject(options) ? options : {};
  const repoRoot = opts.repoRoot ? path.resolve(opts.repoRoot) : REPO_ROOT;
  const entryAbs =
    typeof record.resolvedUrl === 'string' && record.resolvedUrl.startsWith('file://')
      ? fileURLToPath(record.resolvedUrl)
      : null;
  const packDir = entryAbs ? path.dirname(entryAbs) : null;
  const packsRoot = opts.packsRoot ? path.resolve(opts.packsRoot) : packDir ? path.dirname(packDir) : null;
  const packsPrefix =
    packsRoot && isInsideDir(repoRoot, packsRoot)
      ? toPosix(path.relative(repoRoot, packsRoot))
      : 'src/content/packs';
  const limits = {
    import: Number.isInteger(opts.maxImport) && opts.maxImport >= 0 ? opts.maxImport : 0,
    register: Number.isInteger(opts.maxRegister) && opts.maxRegister >= 0 ? opts.maxRegister : 0,
    load: Number.isInteger(opts.maxLoad) && opts.maxLoad >= 0 ? opts.maxLoad : 0,
  };
  const measure = opts.measure === true;
  const filterIds = Array.isArray(opts.ids) && opts.ids.length > 0 ? [...opts.ids] : null;
  const isolated = opts.isolatedChild === true;
  const useRealImport = typeof opts.loadModule !== 'function';
  const cacheKey = useRealImport && typeof record.resolvedUrl === 'string' ? record.resolvedUrl : null;
  const wasSeen = cacheKey !== null && PROBED_URLS.has(cacheKey);
  if (cacheKey !== null) PROBED_URLS.add(cacheKey);

  const sourceSummary =
    opts.sourceSummary !== undefined
      ? opts.sourceSummary
      : entryAbs
        ? computePackSourceSummary(record, {
            repoRoot,
            packsRoot,
            metricsFile: opts.metricsFile,
          })
        : null;

  const violations = [];
  if (wasSeen) {
    violations.push({
      code: 'warm_module_cache_detected',
      message: `Module "${record.resolvedUrl}" was already imported in process ${process.pid}; rerun in a fresh isolated process`,
    });
  }
  if (sourceSummary && !sourceSummary.ok) {
    violations.push({
      code: sourceSummary.reason || 'source_summary_failed',
      message: 'Failed to compute complete source summary for pack',
    });
  }

  const [
    { VoxelCraftGrid },
    { packSource },
    { PackRegistry },
    { PackLoader, registerIntoWorldContentRegistry },
    { ResourceScope },
    { WorldContentRegistry },
    { validateAssetPackDescriptor },
  ] = await Promise.all([
    import('../../../src/core/VoxelCraftKernel.js'),
    import('../../../src/core/asset_runtime/PackSources.js'),
    import('../../../src/content/packs/PackRegistry.js'),
    import('../../../src/content/packs/PackLoader.js'),
    import('../../../src/core/ResourceScope.js'),
    import('../../../src/registry/PolymorphicBaseClasses.js'),
    import('../../../src/contracts/validators.js'),
  ]);

  let buildInspectionCache = null;
  const getBuildInspection = async () => {
    if (!buildInspectionCache) {
      const mod = await import('../../../src/world/architecture/BuildingVisual.js');
      buildInspectionCache = mod.buildInspectionVisual;
    }
    return buildInspectionCache;
  };

  const probe = createMeshProbe(VoxelCraftGrid, {
    repoRoot: tryRealpath(repoRoot),
    packsRoot: tryRealpath(packsRoot),
    packDir: tryRealpath(packDir),
    packsPrefix,
    probeFile: tryRealpath(__filename),
  });

  let importPhase = emptyPhase('import');
  let registerPhase = emptyPhase('register');
  let loadPhase = emptyPhase('load');
  let loadedMod = null;
  let descriptor = null;
  let contractValidation = { ok: false, errorCount: 0, errors: [] };
  let structureAudit = { proxyPaths: [], getterPaths: [] };
  let registeredCount = null;
  let loadedInstanceCount = null;
  let loadDisposed = false;
  let entriesReport = [];
  let entryRecordsById = new Map();
  let measurementsById = new Map();
  let measureSummary = null;
  let suggestedDescriptorMetrics = null;
  let metricsFileReport = null;
  let duplicateEntryIds = [];
  let missingEntryIdIndices = [];
  let probeRestored = false;

  try {
    // Phase 1: Cold import + descriptor identity + Proxy/getter audit + contract validation.
    const imp = await probe.runPhase('import', async () => {
      const mod = useRealImport
        ? await packSource(record.modulePath, record)
        : await opts.loadModule(record);
      loadedMod = mod;
      const pack = mod?.pack ?? mod?.default ?? mod;
      if (!pack || typeof pack !== 'object') {
        throw new Error(`Descriptor missing for ${record.packId}`);
      }
      structureAudit = inspectDescriptorStructure(pack);
      if (pack.packId !== record.packId || pack.domain !== record.domain || !Array.isArray(pack.entries)) {
        throw new Error(`Descriptor mismatch for ${record.packId}`);
      }
      // Touch own metadata fields so any getter-deferred meshing triggers inside import.
      for (let i = 0; i < pack.entries.length; i += 1) {
        const entry = pack.entries[i];
        if (!entry || typeof entry !== 'object') continue;
        for (let j = 0; j < DESCRIPTOR_PUBLIC_FIELDS.length; j += 1) {
          const field = DESCRIPTOR_PUBLIC_FIELDS[j];
          if (Object.prototype.hasOwnProperty.call(entry, field)) {
            void entry[field];
          }
        }
      }
      contractValidation = (() => {
        const res = validateAssetPackDescriptor(pack);
        return {
          ok: Boolean(res.ok),
          errorCount: Array.isArray(res.errors) ? res.errors.length : 0,
          errors: Array.isArray(res.errors) ? res.errors.slice(0, 20) : [],
        };
      })();
      return pack;
    });
    importPhase = imp.summary;
    descriptor = imp.value ?? null;

    if (!importPhase.ok) {
      violations.push({
        code: 'descriptor_import_failed',
        message: importPhase.error || 'Pack import failed',
      });
    }
    if (structureAudit.proxyPaths.length > 0) {
      violations.push({
        code: 'proxy_descriptor_detected',
        paths: structureAudit.proxyPaths,
        message: `Proxy descriptor detected at ${structureAudit.proxyPaths.join(', ')}`,
      });
    }
    if (structureAudit.getterPaths.length > 0) {
      violations.push({
        code: 'getter_descriptor_detected',
        paths: structureAudit.getterPaths,
        message: `Getter accessor detected on descriptor at ${structureAudit.getterPaths.join(', ')}`,
      });
    }
    if (descriptor && !contractValidation.ok) {
      violations.push({
        code: 'contract_validation_failed',
        errorCount: contractValidation.errorCount,
        message: `validateAssetPackDescriptor failed with ${contractValidation.errorCount} error(s)`,
      });
    }

    if (descriptor && Array.isArray(descriptor.entries)) {
      const seenEntryIds = new Set();
      const modBaseEntriesById = new Map();
      if (Array.isArray(loadedMod?.entries) && loadedMod.entries !== descriptor.entries) {
        for (let i = 0; i < loadedMod.entries.length; i += 1) {
          const be = loadedMod.entries[i];
          if (be && typeof be.id === 'string' && be.id && !modBaseEntriesById.has(be.id)) {
            modBaseEntriesById.set(be.id, be);
          }
        }
      }

      for (let i = 0; i < descriptor.entries.length; i += 1) {
        const entry = descriptor.entries[i];
        const id = entry && typeof entry.id === 'string' ? entry.id.trim() : '';
        if (!id || id !== entry.id) {
          missingEntryIdIndices.push(i);
          continue;
        }
        if (seenEntryIds.has(id)) {
          duplicateEntryIds.push(id);
          continue;
        }
        seenEntryIds.add(id);
        const budgetBase = unwrapBudgetVariant(entry);
        const modBase = modBaseEntriesById.get(id) ?? null;
        const distinctModBase = modBase && modBase !== entry ? modBase : null;
        const baseEntry = budgetBase ?? distinctModBase;
        let overrideSource = 'none';
        if (budgetBase && distinctModBase) overrideSource = 'both';
        else if (budgetBase) overrideSource = 'budgetVariant';
        else if (distinctModBase) overrideSource = 'module_entries';
        entryRecordsById.set(id, {
          id,
          finalEntry: entry,
          baseEntry,
          overridden: baseEntry !== null,
          overrideSource,
        });
      }

      duplicateEntryIds = Array.from(new Set(duplicateEntryIds)).sort(compareStrings);
      if (missingEntryIdIndices.length > 0) {
        violations.push({
          code: 'missing_entry_id',
          indices: missingEntryIdIndices,
          message: `Missing entry.id at index(es): ${missingEntryIdIndices.join(', ')}`,
        });
      }
      if (duplicateEntryIds.length > 0) {
        violations.push({
          code: 'duplicate_entry_id',
          ids: duplicateEntryIds,
          message: `Duplicate entry.id(s): ${duplicateEntryIds.join(', ')}`,
        });
      }

      // Phase 2: Registration into WorldContentRegistry (independent counter).
      const reg = await probe.runPhase('register', () => {
        const worldRegistry = new WorldContentRegistry();
        return registerIntoWorldContentRegistry(descriptor, worldRegistry);
      });
      registerPhase = reg.summary;
      if (registerPhase.ok && reg.value) {
        registeredCount = reg.value.registeredCount;
        if (registeredCount !== descriptor.entries.length) {
          violations.push({
            code: 'register_count_mismatch',
            expected: descriptor.entries.length,
            actual: registeredCount,
            message: `registerInto registered ${registeredCount} of ${descriptor.entries.length} entries`,
          });
        }
      } else {
        violations.push({
          code: 'register_phase_failed',
          message: registerPhase.error || 'Pack registration failed',
        });
      }

      // Phase 3: PackLoader load() with isolated ResourceScope (reusing imported module).
      const loadScope = new ResourceScope(`pack-imports-load:${record.packId}`);
      let loadDisposeError = null;
      const ld = await probe.runPhase('load', async () => {
        const singleRegistry = new PackRegistry({
          manifest: {
            schemaVersion: 1,
            contractVersion: descriptor.contractVersion ?? 1,
            packs: [
              {
                packId: record.packId,
                domain: record.domain,
                modulePath: record.modulePath,
                loader: async () => loadedMod,
              },
            ],
          },
        });
        const loader = new PackLoader({
          registry: singleRegistry,
          resourceScope: loadScope,
          sessionId: 'pack-imports-probe',
          onError: () => {},
        });
        try {
          const loadedRecord = await loader.loadPack(record.packId);
          return {
            instanceCount: Array.isArray(loadedRecord.loaded?.instances)
              ? loadedRecord.loaded.instances.length
              : null,
          };
        } finally {
          try {
            loader.dispose();
          } catch (err) {
            loadDisposeError = err instanceof Error ? err.message : String(err);
          }
          try {
            loadScope.dispose();
          } catch (err) {
            if (!loadDisposeError) loadDisposeError = err instanceof Error ? err.message : String(err);
          }
          loadDisposed = Boolean(loadScope.disposed);
        }
      });
      loadPhase = ld.summary;
      if (loadPhase.ok && ld.value) {
        loadedInstanceCount = ld.value.instanceCount;
        const expectedInstances =
          typeof descriptor.load === 'function'
            ? descriptor.entries.length
            : descriptor.entries.filter((e) => typeof e?.createInstance === 'function').length;
        if (loadedInstanceCount !== null && loadedInstanceCount !== expectedInstances) {
          violations.push({
            code: 'load_instance_count_mismatch',
            expected: expectedInstances,
            actual: loadedInstanceCount,
            message: `pack.load returned ${loadedInstanceCount} instances, expected ${expectedInstances}`,
          });
        }
      } else {
        violations.push({
          code: 'load_phase_failed',
          message: loadPhase.error || 'Pack load failed',
        });
      }
      if (loadDisposeError) {
        violations.push({
          code: 'load_dispose_failed',
          message: loadDisposeError,
        });
      }

      // Check per-phase limits and completeness.
      for (const [phaseKey, phaseObj] of [
        ['import', importPhase],
        ['register', registerPhase],
        ['load', loadPhase],
      ]) {
        if (!Number.isInteger(phaseObj.calls) || phaseObj.calls < 0) {
          violations.push({
            code: 'incomplete_phase_count',
            phase: phaseKey,
            message: `Invalid call count for phase "${phaseKey}"`,
          });
        } else if (phaseObj.calls > limits[phaseKey]) {
          violations.push({
            code: `exceeded_${phaseKey}_limit`,
            phase: phaseKey,
            calls: phaseObj.calls,
            limit: limits[phaseKey],
            sites: phaseObj.sites,
            message: `Phase "${phaseKey}" triggered ${phaseObj.calls} meshWithBakedAO call(s) (limit ${limits[phaseKey]})`,
          });
        }
      }

      // Optional explicit dual-LOD measurement.
      let selectedIdSet = null;
      if (measure && filterIds) {
        selectedIdSet = new Set(filterIds);
        const unknownIds = filterIds.filter((id) => !entryRecordsById.has(id)).sort(compareStrings);
        if (unknownIds.length > 0) {
          violations.push({
            code: 'unknown_entry_id',
            ids: unknownIds,
            message: `Unknown entry id(s) requested for --measure: ${unknownIds.join(', ')}`,
          });
        }
      }

      const sortedIds = Array.from(entryRecordsById.keys()).sort(compareStrings);
      const canComputeDigest = Boolean(sourceSummary?.sourceDigest && SHA256_HEX_RE.test(sourceSummary.sourceDigest));
      let measuredEntries = 0;
      let failedEntries = 0;
      let baseMeasuredEntries = 0;
      let finalMeasuredEntries = 0;
      let skippedNoBuildVisual = 0;
      let measureTotalMeshCalls = 0;
      const suggestedRows = [];

      for (let i = 0; i < sortedIds.length; i += 1) {
        const id = sortedIds[i];
        const rec = entryRecordsById.get(id);
        const { finalEntry, baseEntry, overridden, overrideSource } = rec;
        const inputDigest = canComputeDigest ? computeEntryInputDigest(sourceSummary, id) : null;
        const publicFields = snapshotPublicFields(finalEntry);
        const descriptorDigest = sha256(canonicalJson(publicFields));
        const overrideDiff = overridden ? computeDescriptorOverrideDiff(baseEntry, finalEntry) : null;

        const row = {
          id,
          inputDigest,
          category: typeof finalEntry.category === 'string' ? finalEntry.category : null,
          domain: typeof finalEntry.domain === 'string' ? finalEntry.domain : null,
          baseClass: typeof finalEntry.baseClass === 'string' ? finalEntry.baseClass : null,
          craftTier: typeof finalEntry.craftTier === 'string' ? finalEntry.craftTier : null,
          hasBuildVisual: typeof finalEntry.buildVisual === 'function',
          hasBaseBuildVisual: Boolean(baseEntry && typeof baseEntry.buildVisual === 'function'),
          overridden,
          overrideSource,
          descriptorDigest,
          descriptor: publicFields,
          overrideDiff,
          measurement: null,
        };

        if (measure && (!selectedIdSet || selectedIdSet.has(id))) {
          if (typeof finalEntry.buildVisual !== 'function') {
            skippedNoBuildVisual += 1;
            row.measurement = {
              measurable: false,
              reason: 'no_build_visual',
              measuredFrom: null,
              base: null,
              final: null,
              overrideDiff: null,
            };
          } else {
            measuredEntries += 1;
            const finalMeas = await measureEntryPair(finalEntry, probe, ResourceScope, getBuildInspection);
            finalMeasuredEntries += 1;
            measureTotalMeshCalls += finalMeas.totalMeshCalls;

            const hasDistinctBaseFactory = Boolean(
              overridden &&
                baseEntry &&
                typeof baseEntry.buildVisual === 'function' &&
                baseEntry.buildVisual !== finalEntry.buildVisual
            );
            let baseMeas = null;
            if (hasDistinctBaseFactory) {
              baseMeas = await measureEntryPair(baseEntry, probe, ResourceScope, getBuildInspection);
              baseMeasuredEntries += 1;
              measureTotalMeshCalls += baseMeas.totalMeshCalls;
            }

            const entryOk = Boolean(finalMeas.ok && (!baseMeas || baseMeas.ok));
            if (!entryOk) {
              failedEntries += 1;
              violations.push({
                code: 'measure_build_failed',
                id,
                message: `Dual-LOD build failed for "${id}"`,
                finalErrors: {
                  lod0: finalMeas.lods['0'].ok ? null : finalMeas.lods['0'].error,
                  lod1: finalMeas.lods['1'].ok ? null : finalMeas.lods['1'].error,
                },
                baseErrors: baseMeas
                  ? {
                      lod0: baseMeas.lods['0'].ok ? null : baseMeas.lods['0'].error,
                      lod1: baseMeas.lods['1'].ok ? null : baseMeas.lods['1'].error,
                    }
                  : null,
              });
            }

            const sourceMeas = baseMeas ?? finalMeas;
            measurementsById.set(id, sourceMeas);
            const measuredFrom = baseMeas ? 'base' : 'final';
            const measOverrideDiff = baseMeas
              ? {
                  lod0: diffMeasuredLod(baseMeas.lods['0'], finalMeas.lods['0']),
                  lod1: diffMeasuredLod(baseMeas.lods['1'], finalMeas.lods['1']),
                }
              : null;

            row.measurement = {
              measurable: true,
              ok: entryOk,
              measuredFrom,
              baseSameFactoryAsFinal: Boolean(overridden && !hasDistinctBaseFactory),
              base: baseMeas,
              final: finalMeas,
              overrideDiff: measOverrideDiff,
            };

            if (inputDigest) {
              suggestedRows.push({
                id,
                inputDigest,
                metrics: buildSuggestedMetrics(baseEntry ?? finalEntry, sourceMeas),
              });
            }
          }
        }
        entriesReport.push(row);
      }

      if (measure) {
        measureSummary = {
          totalEntries: sortedIds.length,
          selectedEntries: selectedIdSet ? sortedIds.filter((id) => selectedIdSet.has(id)).length : sortedIds.length,
          filteredById: Boolean(selectedIdSet),
          measuredEntries,
          failedEntries,
          baseMeasuredEntries,
          finalMeasuredEntries,
          skippedNoBuildVisual,
          totalMeshCalls: measureTotalMeshCalls,
        };
        suggestedDescriptorMetrics = selectedIdSet
          ? null
          : {
              version: 1,
              packId: record.packId,
              rows: suggestedRows,
            };
      }

      // Validate descriptorMetrics.json (whenever present, or when explicitly required).
      const explicitMetricsPath = typeof opts.metricsFile === 'string' && opts.metricsFile.trim().length > 0;
      const metricsPath = explicitMetricsPath
        ? path.resolve(opts.metricsFile)
        : packDir
          ? path.join(packDir, DEFAULT_METRICS_FILENAME)
          : null;
      if (metricsPath) {
        metricsFileReport = validateDescriptorMetricsFile({
          metricsPath,
          explicitPath: explicitMetricsPath,
          requireMetrics: opts.requireMetrics === true,
          packId: record.packId,
          sourceSummary,
          entryRecordsById,
          measurementsById,
          maxBytes:
            Number.isInteger(opts.maxMetricsBytes) && opts.maxMetricsBytes > 0
              ? opts.maxMetricsBytes
              : DEFAULT_MAX_METRICS_BYTES,
        });
        if (!metricsFileReport.ok) {
          violations.push({
            code: `descriptor_metrics_${metricsFileReport.status}`,
            errorCount: metricsFileReport.errors.length,
            message: `descriptorMetrics.json check failed (${metricsFileReport.status}, ${metricsFileReport.errors.length} error(s))`,
          });
        }
      }
    }
  } finally {
    probeRestored = probe.restore();
  }

  if (!probeRestored) {
    violations.push({
      code: 'probe_not_restored',
      message: 'VoxelCraftGrid.prototype.meshWithBakedAO was not restored after probing',
    });
  }

  const overriddenEntries = entriesReport.filter((e) => e.overridden);
  const overrideSummary = {
    totalEntries: entriesReport.length,
    overriddenCount: overriddenEntries.length,
    overriddenIds: overriddenEntries.map((e) => e.id),
    entriesWithDescriptorDiff: overriddenEntries.filter((e) => (e.overrideDiff?.changedCount || 0) > 0).length,
    entriesWithDistinctBuildVisual: overriddenEntries.filter((e) => e.overrideDiff?.buildVisualChanged).length,
  };

  const counts = {
    import: importPhase.calls,
    register: registerPhase.calls,
    load: loadPhase.calls,
    total: importPhase.calls + registerPhase.calls + loadPhase.calls,
  };
  const countsComplete = Boolean(importPhase.completed && registerPhase.completed && loadPhase.completed && probeRestored);
  if (!countsComplete && violations.length === 0) {
    violations.push({
      code: 'incomplete_phase_count',
      message: 'Not all three phases (import, register, load) completed cleanly',
    });
  }

  return {
    ok: violations.length === 0 && probeRestored && countsComplete,
    schemaVersion: PACK_IMPORTS_SCHEMA_VERSION,
    measureVersion: MEASURE_ALGORITHM_VERSION,
    packId: record.packId,
    domain: descriptor?.domain ?? record.domain ?? null,
    modulePath: record.modulePath ?? null,
    pid: process.pid,
    isolated,
    cold: !wasSeen,
    probeRestored,
    measured: measure,
    instrumentedTarget: 'VoxelCraftGrid.prototype.meshWithBakedAO',
    scope: 'meshWithBakedAO_only',
    provenance: {
      meshWithBakedAO: 'observed',
      buildGreedyVoxelGeometry: 'unknown',
      fastBuildGreedyGeometry: 'unknown',
    },
    limits,
    counts,
    countsComplete,
    entryCount: Array.isArray(descriptor?.entries) ? descriptor.entries.length : 0,
    uniqueEntryCount: entryRecordsById.size,
    duplicateEntryIds,
    missingEntryIdIndices,
    registeredCount,
    loadedInstanceCount,
    loadDisposed,
    contractValidation,
    structureAudit,
    phases: {
      import: importPhase,
      register: registerPhase,
      load: loadPhase,
    },
    sourceSummary,
    descriptorMetrics: metricsFileReport,
    overrideSummary,
    measureSummary,
    entries: entriesReport,
    suggestedDescriptorMetrics,
    violations,
  };
}

/**
 * Inspect a single pack in a fresh isolated Node child process so the ESM
 * module cache starts strictly cold and the caller's prototype is untouched.
 */
export function inspectPackImports(packId, options = {}) {
  if (typeof packId !== 'string' || !packId.trim() || /\s/.test(packId)) {
    return {
      ok: false,
      schemaVersion: PACK_IMPORTS_SCHEMA_VERSION,
      measureVersion: MEASURE_ALGORITHM_VERSION,
      reason: 'invalid_pack_id',
      packId,
      isolated: true,
      parentPid: process.pid,
    };
  }
  const opts = isPlainObject(options) ? options : {};
  const cliPath = typeof opts.cliPath === 'string' && opts.cliPath.trim() ? path.resolve(opts.cliPath) : DEFAULT_CLI_PATH;
  const args = [cliPath, '--internal-probe-pack', packId];
  if (typeof opts.manifestPath === 'string' && opts.manifestPath.trim()) {
    args.push('--manifest', path.resolve(opts.manifestPath));
  }
  if (opts.measure === true) args.push('--measure');
  if (opts.requireMetrics === true) args.push('--require-metrics');
  if (typeof opts.metricsFile === 'string' && opts.metricsFile.trim()) {
    args.push('--metrics-file', path.resolve(opts.metricsFile));
  }
  if (Number.isInteger(opts.maxImport) && opts.maxImport >= 0) args.push('--max-import', String(opts.maxImport));
  if (Number.isInteger(opts.maxRegister) && opts.maxRegister >= 0) args.push('--max-register', String(opts.maxRegister));
  if (Number.isInteger(opts.maxLoad) && opts.maxLoad >= 0) args.push('--max-load', String(opts.maxLoad));
  if (Array.isArray(opts.ids)) {
    for (let i = 0; i < opts.ids.length; i += 1) {
      args.push('--id', String(opts.ids[i]));
    }
  }

  const timeoutMs = Number.isInteger(opts.timeoutMs) && opts.timeoutMs > 0 ? opts.timeoutMs : DEFAULT_TIMEOUT_MS;
  const child = spawnSync(process.execPath, args, {
    cwd: opts.cwd || REPO_ROOT,
    encoding: 'utf8',
    timeout: timeoutMs,
    maxBuffer: 64 * 1024 * 1024,
  });

  if (child.error) {
    return {
      ok: false,
      schemaVersion: PACK_IMPORTS_SCHEMA_VERSION,
      measureVersion: MEASURE_ALGORITHM_VERSION,
      reason: child.error.code === 'ETIMEDOUT' ? 'probe_subprocess_timeout' : 'probe_subprocess_error',
      packId,
      isolated: true,
      parentPid: process.pid,
      error: child.error.message,
    };
  }

  const lines = String(child.stdout || '').split(/\r?\n/);
  let payloadLine = null;
  for (let i = lines.length - 1; i >= 0; i -= 1) {
    if (lines[i].startsWith(PACK_IMPORTS_PROBE_SENTINEL)) {
      payloadLine = lines[i].slice(PACK_IMPORTS_PROBE_SENTINEL.length);
      break;
    }
  }
  if (!payloadLine) {
    return {
      ok: false,
      schemaVersion: PACK_IMPORTS_SCHEMA_VERSION,
      measureVersion: MEASURE_ALGORITHM_VERSION,
      reason: 'probe_subprocess_failed',
      packId,
      isolated: true,
      parentPid: process.pid,
      exitCode: child.status,
      signal: child.signal,
      stderr: String(child.stderr || '').trim().slice(0, 1200),
    };
  }

  let parsed;
  try {
    parsed = JSON.parse(payloadLine);
  } catch (err) {
    return {
      ok: false,
      schemaVersion: PACK_IMPORTS_SCHEMA_VERSION,
      measureVersion: MEASURE_ALGORITHM_VERSION,
      reason: 'probe_output_invalid_json',
      packId,
      isolated: true,
      parentPid: process.pid,
      error: err instanceof Error ? err.message : String(err),
    };
  }

  return Object.assign({}, parsed, {
    isolated: true,
    parentPid: process.pid,
    childPid: parsed.pid ?? null,
    sameProcess: parsed.pid === process.pid,
  });
}

function formatSinglePack(pack) {
  const status = pack.ok ? 'PASS' : 'FAIL';
  const lines = [];
  if (!pack.counts) {
    lines.push(
      `[${status}] ${pack.packId ?? 'unknown'} | reason=${pack.reason ?? 'failed'} | error=${pack.error ?? ''}`
    );
    return lines;
  }
  const digestShort = pack.sourceSummary?.sourceDigest ? pack.sourceSummary.sourceDigest.slice(0, 12) : 'none';
  const metricsStatus = pack.descriptorMetrics ? pack.descriptorMetrics.status : 'none';
  lines.push(
    `[${status}] ${pack.packId} | import=${pack.counts.import}/${pack.limits.import} register=${pack.counts.register}/${pack.limits.register} load=${pack.counts.load}/${pack.limits.load} | entries=${pack.entryCount} overrides=${pack.overrideSummary?.overriddenCount ?? 0} | metrics=${metricsStatus} | source=${digestShort} | cold=${pack.cold} restored=${pack.probeRestored}`
  );
  if (pack.measureSummary) {
    const ms = pack.measureSummary;
    lines.push(
      `  measure: selected=${ms.selectedEntries}/${ms.totalEntries} measured=${ms.measuredEntries} base=${ms.baseMeasuredEntries} final=${ms.finalMeasuredEntries} failed=${ms.failedEntries} meshCalls=${ms.totalMeshCalls}`
    );
  }
  for (const phaseKey of ['import', 'register', 'load']) {
    const ph = pack.phases?.[phaseKey];
    if (!ph) continue;
    if (ph.calls > 0) {
      const siteSummary = ph.sites.map((s) => `${s}(${ph.bySite[s]})`).join(', ');
      lines.push(`  phase.${phaseKey}: calls=${ph.calls} sites=[${siteSummary}]`);
      const sample = ph.events?.[0];
      if (sample && Array.isArray(sample.stack) && sample.stack.length > 0) {
        lines.push(`    stack[0]: ${sample.stack.slice(0, 4).join(' <- ')}`);
      }
    }
    if (!ph.ok && ph.error) {
      lines.push(`  phase.${phaseKey}.error: ${ph.error}`);
    }
  }
  if (Array.isArray(pack.violations)) {
    for (let i = 0; i < pack.violations.length; i += 1) {
      const v = pack.violations[i];
      lines.push(`  violation[${v.code}]: ${v.message}`);
    }
  }
  if (pack.descriptorMetrics && !pack.descriptorMetrics.ok) {
    const errs = pack.descriptorMetrics.errors.slice(0, 10);
    for (let i = 0; i < errs.length; i += 1) {
      const e = errs[i];
      lines.push(`  metrics[${e.code}] ${e.path}: ${e.message}`);
    }
    if (pack.descriptorMetrics.errors.length > 10) {
      lines.push(`  metrics: ... ${pack.descriptorMetrics.errors.length - 10} more error(s)`);
    }
  }
  return lines;
}

/**
 * Format a CLI report object as concise, ASCII-safe plain text.
 */
export function formatPackImportsReport(report) {
  if (!report || typeof report !== 'object') return '[check-pack-imports] FAIL invalid report';
  const lines = [];
  const label = report.ok ? 'PASS' : 'FAIL';
  if (report.mode === 'self_check') {
    lines.push(
      `[check-pack-imports] self-check ${label} | passed=${report.passed}/${report.total}`
    );
    for (const c of Array.isArray(report.checks) ? report.checks : []) {
      lines.push(`  [${c.ok ? 'PASS' : 'FAIL'}] ${c.name} | ${c.detail}`);
    }
    return lines.join('\n');
  }
  if (!Array.isArray(report.packs) || report.packs.length === 0) {
    lines.push(
      `[check-pack-imports] ${label} | reason=${report.reason ?? 'unknown'}${report.error ? ` | ${report.error}` : ''}`
    );
    return lines.join('\n');
  }
  const totals = report.totals ?? { import: 0, register: 0, load: 0, total: 0 };
  lines.push(
    `[check-pack-imports] ${label} | packs=${report.passedCount ?? 0}/${report.packs.length} | import=${totals.import} register=${totals.register} load=${totals.load} | measure=${Boolean(report.measure)}`
  );
  for (let i = 0; i < report.packs.length; i += 1) {
    lines.push(...formatSinglePack(report.packs[i]));
  }
  return lines.join('\n');
}
