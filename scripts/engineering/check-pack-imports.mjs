#!/usr/bin/env node
/**
 * @file scripts/engineering/check-pack-imports.mjs
 * Read-only CLI for Turn 22 A9 single-pack cold-import counting, three-phase
 * (`import`, `register`, `load`) meshing attribution, source-digest and
 * `descriptorMetrics.json` verification, base-vs-override diffing, and optional
 * explicit `--measure` dual-LOD offline extraction.
 *
 * Guarantees:
 * - Strictly read-only in `--pack` mode (never writes files anywhere).
 * - Each `--pack` runs in a fresh isolated Node child process so the ESM module
 *   cache starts cold and the parent process prototype is never mutated.
 * - `--self-check` validates isolated fixture packs under `os.tmpdir()` and
 *   removes the temporary directory unconditionally in `finally`.
 * - Exit codes:
 *     0: `--help`, passing `--self-check`, or all selected packs passed
 *     1: probe/gate failure (over-limit calls, unknown/disabled pack, stale or
 *        invalid descriptorMetrics.json, contract/phase/measure/restore error)
 *     2: invalid CLI arguments, empty/duplicate selection, or bad manifest
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import {
  PACK_IMPORTS_PROBE_SENTINEL,
  PACK_IMPORTS_SCHEMA_VERSION,
  computeEntryInputDigest,
  computePackSourceSummary,
  formatPackImportsReport,
  inspectPackImports,
  probePackImportsInProcess,
} from './lib/pack-imports.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const DEFAULT_MANIFEST_PATH = path.resolve(REPO_ROOT, 'src/content/packs/manifest.json');
const KERNEL_URL = pathToFileURL(path.resolve(REPO_ROOT, 'src/core/VoxelCraftKernel.js')).href;
const DEFAULT_TIMEOUT_MS = 60000;

const USAGE = [
  'Usage: node scripts/engineering/check-pack-imports.mjs [options]',
  '  --pack <id>           Exact enabled packId to inspect in a cold child process (repeatable)',
  '  --self-check          Run deterministic isolated fixture self-check (no repo writes)',
  '  --measure             Explicitly run dual-LOD (0 and 1) base/final build measurement',
  '  --id <entryId>        Exact entryId filter for --measure (repeatable, single --pack only)',
  '  --manifest <file>     Custom pack manifest.json path (default: src/content/packs/manifest.json)',
  '  --metrics-file <file> Explicit descriptorMetrics.json path (single --pack only, must exist)',
  '  --require-metrics     Fail if descriptorMetrics.json is absent for a selected pack',
  '  --max-import <n>      Max allowed meshWithBakedAO calls during import (default: 0)',
  '  --max-register <n>    Max allowed meshWithBakedAO calls during register (default: 0)',
  '  --max-load <n>        Max allowed meshWithBakedAO calls during load (default: 0)',
  '  --timeout-ms <n>      Child process timeout in ms (default: 60000)',
  '  --json                Emit machine-readable JSON to stdout',
  '  --help                Show this help text',
].join('\n');

function emit(payload, asJson) {
  if (asJson) {
    process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
  } else {
    process.stdout.write(`${formatPackImportsReport(payload)}\n`);
  }
}

function parseIntFlag(raw, name, { min, defaultValue }) {
  if (raw === undefined) return { ok: true, value: defaultValue };
  const trimmed = String(raw).trim();
  if (!/^(?:0|[1-9][0-9]*)$/.test(trimmed)) {
    return { ok: false, reason: `invalid_${name}`, error: `Flag --${name.replaceAll('_', '-')} must be an integer >= ${min}` };
  }
  const num = Number(trimmed);
  if (!Number.isSafeInteger(num) || num < min) {
    return { ok: false, reason: `invalid_${name}`, error: `Flag --${name.replaceAll('_', '-')} must be an integer >= ${min}` };
  }
  return { ok: true, value: num };
}

function readJsonFile(filePath, label) {
  const abs = path.resolve(filePath);
  let stat;
  try {
    stat = fs.statSync(abs);
  } catch {
    return { ok: false, reason: `${label}_not_found`, error: `${label} not found: ${filePath}` };
  }
  if (!stat.isFile()) {
    return { ok: false, reason: `${label}_not_file`, error: `${label} is not a file: ${filePath}` };
  }
  try {
    return { ok: true, abs, data: JSON.parse(fs.readFileSync(abs, 'utf8')) };
  } catch (err) {
    return {
      ok: false,
      reason: `${label}_invalid_json`,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

async function loadRegistry(manifestPath) {
  const absManifest = manifestPath ? path.resolve(manifestPath) : DEFAULT_MANIFEST_PATH;
  const loaded = readJsonFile(absManifest, 'manifest');
  if (!loaded.ok) return loaded;
  const { PackRegistry } = await import('../../src/content/packs/PackRegistry.js');
  try {
    const registry = new PackRegistry({
      manifest: loaded.data,
      baseUrl: pathToFileURL(absManifest).href,
    });
    return { ok: true, registry, absManifest, packsRoot: path.dirname(absManifest) };
  } catch (err) {
    return {
      ok: false,
      reason: 'invalid_manifest',
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

function writeSentinel(payload) {
  process.stdout.write(`\n${PACK_IMPORTS_PROBE_SENTINEL}${JSON.stringify(payload)}\n`);
}

async function runInternalPackProbe(values) {
  const packId = String(values['internal-probe-pack'] ?? '').trim();
  const maxImportR = parseIntFlag(values['max-import'], 'max_import', { min: 0, defaultValue: 0 });
  const maxRegisterR = parseIntFlag(values['max-register'], 'max_register', { min: 0, defaultValue: 0 });
  const maxLoadR = parseIntFlag(values['max-load'], 'max_load', { min: 0, defaultValue: 0 });
  for (const r of [maxImportR, maxRegisterR, maxLoadR]) {
    if (!r.ok) {
      writeSentinel({
        ok: false,
        schemaVersion: PACK_IMPORTS_SCHEMA_VERSION,
        reason: r.reason,
        error: r.error,
        packId,
        pid: process.pid,
        probeRestored: true,
      });
      process.exitCode = 2;
      return;
    }
  }

  const regLoaded = await loadRegistry(values.manifest);
  if (!regLoaded.ok) {
    writeSentinel({
      ok: false,
      schemaVersion: PACK_IMPORTS_SCHEMA_VERSION,
      reason: regLoaded.reason,
      error: regLoaded.error,
      packId,
      pid: process.pid,
      probeRestored: true,
    });
    process.exitCode = 1;
    return;
  }

  const { packSources, selectSources } = await import('../../src/core/asset_runtime/PackSources.js');
  let record;
  try {
    const enabled = packSources(regLoaded.registry);
    record = selectSources(enabled, packId)[0];
  } catch (err) {
    writeSentinel({
      ok: false,
      schemaVersion: PACK_IMPORTS_SCHEMA_VERSION,
      reason: 'unknown_or_disabled_pack',
      error: err instanceof Error ? err.message : String(err),
      packId,
      pid: process.pid,
      probeRestored: true,
    });
    process.exitCode = 1;
    return;
  }

  const sourceSummary = computePackSourceSummary(record, {
    repoRoot: REPO_ROOT,
    packsRoot: regLoaded.packsRoot,
    metricsFile: values['metrics-file'],
  });

  const ids = Array.isArray(values.id) ? values.id.map((x) => String(x)) : [];
  const result = await probePackImportsInProcess(record, {
    repoRoot: REPO_ROOT,
    packsRoot: regLoaded.packsRoot,
    sourceSummary,
    isolatedChild: true,
    measure: Boolean(values.measure),
    requireMetrics: Boolean(values['require-metrics']),
    metricsFile: values['metrics-file'],
    maxImport: maxImportR.value,
    maxRegister: maxRegisterR.value,
    maxLoad: maxLoadR.value,
    ids,
  });

  if (result.descriptorMetrics?.status === 'missing' && sourceSummary.sourceDigest) {
    result.descriptorMetrics.expectedDigests = Object.fromEntries(
      result.descriptorMetrics.missingIds.map((id) => [id, computeEntryInputDigest(sourceSummary, id)])
    );
  }

  writeSentinel(result);
  if (!result.ok) process.exitCode = 1;
}

function writeFiles(rootDir, files) {
  for (const [rel, content] of Object.entries(files)) {
    const abs = path.join(rootDir, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, 'utf8');
  }
}

function makeFixtureHelperSource() {
  return [
    `import { VoxelCraftGrid, buildCraftAssetHandle } from ${JSON.stringify(KERNEL_URL)};`,
    'export function buildCube(id, size, color, lodLevel = 0) {',
    '  const g = new VoxelCraftGrid(size, size, size, { voxelSizeMeters: 0.1 });',
    '  for (let x = 0; x < size; x += 1) {',
    '    for (let y = 0; y < size; y += 1) {',
    '      for (let z = 0; z < size; z += 1) g.set(x, y, z, color, "matte_voxel");',
    '    }',
    '  }',
    '  return buildCraftAssetHandle(id, g, { lodLevel });',
    '}',
    'export function makeEntry(id, opts = {}) {',
    '  const size = opts.size ?? 2;',
    '  const half = Number(((size * 0.1) / 2).toFixed(4));',
    '  const height = Number((size * 0.1).toFixed(4));',
    '  const bounds = opts.bounds ?? { min: { x: -half, y: 0, z: -half }, max: { x: half, y: height, z: half } };',
    '  const color = opts.color ?? 0x8a6d3b;',
    '  const entry = {',
    '    id,',
    '    i18nKey: `pack.sc.${id}.name`,',
    '    i18nLoreKey: `pack.sc.${id}.lore`,',
    '    name: "自检样本",',
    '    nameEn: "Self Check Item",',
    '    lore: "用于冷导入探针自检的合成条目。",',
    '    category: "prop",',
    '    domain: "weapons_tools",',
    '    baseClass: "IsekaiRelicAndGuildArtifactBase",',
    '    tags: ["self_check"],',
    '    units: "meter",',
    '    upAxis: "+Y",',
    '    forwardAxis: "+Z",',
    '    pivotOrigin: "feet_bottom_center",',
    '    pivot: { x: 0, y: 0, z: 0 },',
    '    bounds,',
    '    budget: {',
    '      category: "prop",',
    '      geometryMode: "greedy_micro_voxel",',
    '      maxPrimitives: 64,',
    '      declaredPrimitives: opts.declaredPrimitives ?? 6,',
    '      maxVertices: 3200,',
    '      declaredVertices: opts.declaredVertices ?? 24,',
    '      maxDrawCalls: 2,',
    '      declaredDrawCalls: 1,',
    '      sharedMaterialKeys: ["matte_voxel"],',
    '      instanced: false,',
    '      voxelSizeMeters: 0.1,',
    '      usesSmoothPrimitives: false,',
    '      geometryPrimitives: ["greedy_voxel_quads"],',
    '    },',
    '    iconRecipe: {',
    '      recipeId: `icon_${id}`,',
    '      assetId: id,',
    '      track: "atlas",',
    '      projection: "orthographic",',
    '      geometryId: `geo_${id}`,',
    '      azimuthDeg: 35,',
    '      elevationDeg: 30,',
    '      bakeResolutionPx: 128,',
    '      outputSizePx: 128,',
    '      cameraFramingRatio: 0.85,',
    '      safePaddingRatio: 0.08,',
    '      tintChannels: ["fixed"],',
    '      fixedMaterialIds: ["matte_voxel"],',
    '      primaryMaterialIds: [],',
    '      secondaryMaterialIds: [],',
    '    },',
    '    colliders: [{',
    '      id: `col_${id}`,',
    '      kind: "aabb",',
    '      layerMask: 1,',
    '      isTrigger: false,',
    '      ownerId: id,',
    '      floorId: 0,',
    '      revision: 1,',
    '      tag: "prop",',
    '      bounds,',
    '    }],',
    '    createInstance() {',
    '      if (opts.meshOnRegister) {',
    '        const h = buildCube(`${id}_reg`, 2, color, 0);',
    '        h.dispose();',
    '      }',
    '      return { id, name: "自检样本", tags: ["self_check"], icon: `icon_${id}`, lore: "ok" };',
    '    },',
    '    buildVisual(ctx = {}) {',
    '      return buildCube(id, size, color, ctx.lodLevel ?? 0);',
    '    },',
    '  };',
    '  return entry;',
    '}',
  ].join('\n');
}

async function runSelfCheck() {
  const { VoxelCraftGrid } = await import('../../src/core/VoxelCraftKernel.js');
  const originalMesh = VoxelCraftGrid.prototype.meshWithBakedAO;
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'pack-imports-self-check-'));
  const checks = [];
  const record = (name, ok, detail) => checks.push({ name, ok: Boolean(ok), detail });

  try {
    const packsDir = path.join(tmpRoot, 'src/content/packs');
    const manifestPath = path.join(packsDir, 'manifest.json');
    const manifest = {
      schemaVersion: 1,
      contractVersion: 1,
      packs: [
        { packId: 'sc_clean', domain: 'weapons_tools', modulePath: './sc_clean/index.js' },
        { packId: 'sc_eager', domain: 'weapons_tools', modulePath: './sc_eager/index.js' },
        { packId: 'sc_override', domain: 'weapons_tools', modulePath: './sc_override/index.js' },
        { packId: 'sc_load_throw', domain: 'weapons_tools', modulePath: './sc_load_throw/index.js' },
        { packId: 'sc_proxy', domain: 'weapons_tools', modulePath: './sc_proxy/index.js' },
        { packId: 'sc_getter', domain: 'weapons_tools', modulePath: './sc_getter/index.js' },
        { packId: 'sc_dup', domain: 'weapons_tools', modulePath: './sc_dup/index.js' },
        { packId: 'sc_disabled', domain: 'weapons_tools', modulePath: './sc_clean/index.js', enabled: false },
      ],
    };

    writeFiles(packsDir, {
      'manifest.json': JSON.stringify(manifest, null, 2),
      'sc_shared_helper.js': makeFixtureHelperSource(),
      'sc_clean/spec.js': 'export const CLEAN_ITEMS = ["sc_item_alpha", "sc_item_beta"];\n',
      'sc_clean/index.js': [
        'import { makeEntry } from "../sc_shared_helper.js";',
        'import { CLEAN_ITEMS } from "./spec.js";',
        'import metrics from "./descriptorMetrics.json" with { type: "json" };',
        'const entries = Object.freeze(CLEAN_ITEMS.map((id) => Object.freeze(makeEntry(id))));',
        'export const pack = Object.freeze({',
        '  contractVersion: 1, packId: "sc_clean", packVersion: "1.0.0", domain: "weapons_tools",',
        '  lazyLoadable: true, baseClassesUsed: ["IsekaiRelicAndGuildArtifactBase"], entries,',
        '  async load() {',
        '    void metrics.version;',
        '    return { packId: "sc_clean", entries, instances: entries.map((e) => e.createInstance()), dispose() {} };',
        '  },',
        '});',
      ].join('\n'),
      'sc_eager/sneakyMap.js': [
        'import { buildCube } from "../sc_shared_helper.js";',
        'export function warmTwice(ids) {',
        '  return ids.map((id) => { const h = buildCube(id, 2, 0xb04020, 0); const v = h.stats.vertexCount; h.dispose(); return v; });',
        '}',
      ].join('\n'),
      'sc_eager/index.js': [
        'import { buildCube, makeEntry } from "../sc_shared_helper.js";',
        'import { warmTwice } from "./sneakyMap.js";',
        'const ids = ["sc_e_1", "sc_e_2"];',
        'const verts = warmTwice(ids);',
        'const entries = Object.freeze(ids.map((id, i) => Object.freeze(makeEntry(id, { declaredVertices: verts[i] }))));',
        'export const pack = Object.freeze({',
        '  contractVersion: 1, packId: "sc_eager", packVersion: "1.0.0", domain: "weapons_tools",',
        '  lazyLoadable: true, baseClassesUsed: ["IsekaiRelicAndGuildArtifactBase"], entries,',
        '  async load() {',
        '    const leaked = buildCube("sc_e_load", 2, 0x2040b0, 0);',
        '    leaked.dispose();',
        '    return { packId: "sc_eager", entries, instances: entries.map((e) => e.createInstance()), dispose() {} };',
        '  },',
        '});',
      ].join('\n'),
      'sc_override/index.js': [
        'import { makeEntry } from "../sc_shared_helper.js";',
        'const base = Object.freeze(makeEntry("sc_ov_1", { size: 2, color: 0x334455 }));',
        'const finalEntry = Object.freeze({ ...makeEntry("sc_ov_1", { size: 4, color: 0xaa8822 }), craftTier: "v3_mastercraft", budgetVariant: base });',
        'export const pack = Object.freeze({',
        '  contractVersion: 1, packId: "sc_override", packVersion: "1.0.0", domain: "weapons_tools",',
        '  lazyLoadable: true, baseClassesUsed: ["IsekaiRelicAndGuildArtifactBase"], entries: Object.freeze([finalEntry]),',
        '  async load() { return { packId: "sc_override", entries: [finalEntry], instances: [finalEntry.createInstance()], dispose() {} }; },',
        '});',
      ].join('\n'),
      'sc_load_throw/index.js': [
        'import { buildCube, makeEntry } from "../sc_shared_helper.js";',
        'const entries = Object.freeze([Object.freeze(makeEntry("sc_lt_1"))]);',
        'export const pack = Object.freeze({',
        '  contractVersion: 1, packId: "sc_load_throw", packVersion: "1.0.0", domain: "weapons_tools",',
        '  lazyLoadable: true, baseClassesUsed: ["IsekaiRelicAndGuildArtifactBase"], entries,',
        '  async load() {',
        '    const h = buildCube("sc_lt_1", 2, 0x448844, 0);',
        '    h.dispose();',
        '    throw new Error("simulated_load_crash");',
        '  },',
        '});',
      ].join('\n'),
      'sc_proxy/index.js': [
        'import { makeEntry } from "../sc_shared_helper.js";',
        'const raw = { contractVersion: 1, packId: "sc_proxy", packVersion: "1.0.0", domain: "weapons_tools", lazyLoadable: true, baseClassesUsed: ["IsekaiRelicAndGuildArtifactBase"], entries: [makeEntry("sc_p_1")] };',
        'export const pack = new Proxy(raw, {});',
      ].join('\n'),
      'sc_getter/index.js': [
        'import { buildCube, makeEntry } from "../sc_shared_helper.js";',
        'const e = makeEntry("sc_g_1");',
        'const saved = e.bounds;',
        'delete e.bounds;',
        'Object.defineProperty(e, "bounds", { enumerable: true, get() { const h = buildCube("sc_g_1", 2, 0x555555, 0); h.dispose(); return saved; } });',
        'export const pack = { contractVersion: 1, packId: "sc_getter", packVersion: "1.0.0", domain: "weapons_tools", lazyLoadable: true, baseClassesUsed: ["IsekaiRelicAndGuildArtifactBase"], entries: [e] };',
      ].join('\n'),
      'sc_dup/index.js': [
        'import { makeEntry } from "../sc_shared_helper.js";',
        'export const pack = { contractVersion: 1, packId: "sc_dup", packVersion: "1.0.0", domain: "weapons_tools", lazyLoadable: true, baseClassesUsed: ["IsekaiRelicAndGuildArtifactBase"], entries: [makeEntry("sc_d_1"), makeEntry("sc_d_1")] };',
      ].join('\n'),
    });

    // Stamp valid descriptorMetrics.json for sc_clean (must exist before importing sc_clean).
    const cleanRecord = {
      packId: 'sc_clean',
      resolvedUrl: pathToFileURL(path.join(packsDir, 'sc_clean/index.js')).href,
    };
    const cleanMetricsPath = path.join(packsDir, 'sc_clean/descriptorMetrics.json');
    fs.writeFileSync(cleanMetricsPath, '{"version":1,"packId":"sc_clean","rows":[]}\n', 'utf8');
    const cleanSrc1 = computePackSourceSummary(cleanRecord, { repoRoot: tmpRoot, packsRoot: packsDir });
    const validMetrics = {
      version: 1,
      packId: 'sc_clean',
      rows: ['sc_item_alpha', 'sc_item_beta'].map((id) => ({
        id,
        inputDigest: computeEntryInputDigest(cleanSrc1, id),
        metrics: { declaredVertices: 24, declaredPrimitives: 6 },
      })),
    };
    fs.writeFileSync(cleanMetricsPath, JSON.stringify(validMetrics, null, 2), 'utf8');
    // Unimported artifact must not change sourceDigest; self-reference must be excluded.
    writeFiles(path.join(packsDir, 'sc_clean'), { 'dist/ignored.js': 'export const x = 1;\n' });
    const cleanSrc2 = computePackSourceSummary(cleanRecord, { repoRoot: tmpRoot, packsRoot: packsDir });
    const selfExcluded = cleanSrc2.excludedFiles.some((f) => f.path === 'descriptorMetrics.json' && f.reason === 'self_reference');
    const cleanRes = inspectPackImports('sc_clean', { manifestPath, requireMetrics: true });
    record(
      'clean_pack_with_valid_metrics',
      cleanRes.ok &&
        cleanRes.counts.total === 0 &&
        cleanRes.isolated &&
        cleanRes.cold &&
        !cleanRes.sameProcess &&
        cleanRes.probeRestored &&
        cleanRes.descriptorMetrics?.status === 'valid' &&
        cleanSrc1.sourceDigest === cleanSrc2.sourceDigest &&
        selfExcluded,
      `ok=${cleanRes.ok} calls=${cleanRes.counts?.total} metrics=${cleanRes.descriptorMetrics?.status} selfExcluded=${selfExcluded}`
    );

    // Indirect map (2 in import) + load (1 in load) + 0 in register, with distinct call stacks.
    const eagerRes = inspectPackImports('sc_eager', { manifestPath });
    const impStackOk = Boolean(eagerRes.phases?.import?.events?.[0]?.stack?.some((s) => s.includes('sneakyMap.js')));
    const loadStackOk = Boolean(eagerRes.phases?.load?.events?.[0]?.stack?.some((s) => s.includes('sc_eager/index.js')));
    record(
      'indirect_map_and_load_split',
      !eagerRes.ok &&
        eagerRes.counts?.import === 2 &&
        eagerRes.counts?.register === 0 &&
        eagerRes.counts?.load === 1 &&
        eagerRes.counts?.total === 3 &&
        impStackOk &&
        loadStackOk &&
        eagerRes.probeRestored,
      `counts=${JSON.stringify(eagerRes.counts)} impStack=${impStackOk} loadStack=${loadStackOk}`
    );

    // Warmup isolation: pre-import sc_eager in parent, then inspect in fresh child process.
    await import(pathToFileURL(path.join(packsDir, 'sc_eager/index.js')).href);
    const afterWarmRes = inspectPackImports('sc_eager', { manifestPath });
    const inProcRec = {
      packId: 'sc_clean',
      domain: 'weapons_tools',
      modulePath: './sc_clean/index.js',
      resolvedUrl: pathToFileURL(path.join(packsDir, 'sc_clean/index.js')).href,
    };
    await probePackImportsInProcess(inProcRec, { repoRoot: tmpRoot, packsRoot: packsDir });
    const secondInProc = await probePackImportsInProcess(inProcRec, { repoRoot: tmpRoot, packsRoot: packsDir });
    const warmFlagged = secondInProc.violations.some((v) => v.code === 'warm_module_cache_detected');
    record(
      'warmup_isolation',
      afterWarmRes.counts?.import === 2 && afterWarmRes.cold === true && warmFlagged && !secondInProc.cold,
      `childImportAfterParentWarm=${afterWarmRes.counts?.import} inProcWarmFlagged=${warmFlagged}`
    );

    // Override diff & dual-LOD measurement (base vs final separation).
    const ovPlain = inspectPackImports('sc_override', { manifestPath });
    const ovMeas = inspectPackImports('sc_override', { manifestPath, measure: true });
    const ovEntry = ovMeas.entries?.[0];
    const ovHashDiff = Boolean(ovEntry?.measurement?.overrideDiff?.lod0?.buildHashChanged);
    const ovMeasuredBase = ovEntry?.measurement?.measuredFrom === 'base';
    record(
      'override_diff_and_dual_lod',
      ovPlain.ok &&
        ovPlain.measured === false &&
        ovPlain.entries?.[0]?.overridden === true &&
        ovPlain.entries?.[0]?.overrideDiff?.buildVisualChanged === true &&
        ovMeas.ok &&
        ovMeas.measured === true &&
        ovMeasuredBase &&
        ovHashDiff &&
        ovEntry?.measurement?.base?.lods?.['0']?.disposed === true,
      `plainMeasured=${ovPlain.measured} measuredFrom=${ovEntry?.measurement?.measuredFrom} hashDiff=${ovHashDiff}`
    );

    // Stale digest rejection when a source spec changes.
    fs.writeFileSync(path.join(packsDir, 'sc_clean/spec.js'), 'export const CLEAN_ITEMS = ["sc_item_alpha", "sc_item_beta"]; // edit\n', 'utf8');
    const staleRes = inspectPackImports('sc_clean', { manifestPath, requireMetrics: true });
    record(
      'stale_digest_rejected',
      !staleRes.ok && staleRes.descriptorMetrics?.status === 'stale' && staleRes.descriptorMetrics?.staleIds?.length === 2,
      `status=${staleRes.descriptorMetrics?.status} staleCount=${staleRes.descriptorMetrics?.staleIds?.length}`
    );

    // Exception during load preserves pre-throw count and restores probe.
    const crashRes = inspectPackImports('sc_load_throw', { manifestPath });
    record(
      'exception_restores_probe',
      !crashRes.ok &&
        crashRes.counts?.load === 1 &&
        crashRes.phases?.load?.ok === false &&
        crashRes.probeRestored === true &&
        VoxelCraftGrid.prototype.meshWithBakedAO === originalMesh,
      `loadCalls=${crashRes.counts?.load} loadOk=${crashRes.phases?.load?.ok} restored=${crashRes.probeRestored}`
    );

    // Proxy and getter deferral rejection.
    const proxyRes = inspectPackImports('sc_proxy', { manifestPath });
    const getterRes = inspectPackImports('sc_getter', { manifestPath });
    record(
      'proxy_and_getter_rejected',
      !proxyRes.ok &&
        proxyRes.violations?.some((v) => v.code === 'proxy_descriptor_detected') &&
        !getterRes.ok &&
        getterRes.violations?.some((v) => v.code === 'getter_descriptor_detected') &&
        (getterRes.counts?.import ?? 0) >= 1,
      `proxyViol=${proxyRes.violations?.some((v) => v.code === 'proxy_descriptor_detected')} getterImportCalls=${getterRes.counts?.import}`
    );

    // Unknown, disabled, duplicate entry ID, and missing required metrics rejected.
    const unknownRes = inspectPackImports('sc_missing_pack', { manifestPath });
    const disabledRes = inspectPackImports('sc_disabled', { manifestPath });
    const dupRes = inspectPackImports('sc_dup', { manifestPath });
    const reqMetricsRes = inspectPackImports('sc_override', { manifestPath, requireMetrics: true });
    record(
      'missing_disabled_duplicate_rejected',
      !unknownRes.ok &&
        unknownRes.reason === 'unknown_or_disabled_pack' &&
        !disabledRes.ok &&
        disabledRes.reason === 'unknown_or_disabled_pack' &&
        !dupRes.ok &&
        dupRes.duplicateEntryIds?.includes('sc_d_1') &&
        !reqMetricsRes.ok &&
        reqMetricsRes.descriptorMetrics?.status === 'missing',
      `unknown=${unknownRes.reason} disabled=${disabledRes.reason} dup=${dupRes.duplicateEntryIds?.length} reqMetrics=${reqMetricsRes.descriptorMetrics?.status}`
    );
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }

  const passed = checks.filter((c) => c.ok).length;
  const ok = passed === checks.length && VoxelCraftGrid.prototype.meshWithBakedAO === originalMesh;
  return {
    ok,
    mode: 'self_check',
    schemaVersion: PACK_IMPORTS_SCHEMA_VERSION,
    passed,
    total: checks.length,
    checks,
  };
}

async function main() {
  let values;
  try {
    ({ values } = parseArgs({
      options: {
        pack: { type: 'string', multiple: true },
        'self-check': { type: 'boolean' },
        measure: { type: 'boolean' },
        id: { type: 'string', multiple: true },
        manifest: { type: 'string' },
        'metrics-file': { type: 'string' },
        'require-metrics': { type: 'boolean' },
        'max-import': { type: 'string' },
        'max-register': { type: 'string' },
        'max-load': { type: 'string' },
        'timeout-ms': { type: 'string' },
        json: { type: 'boolean' },
        help: { type: 'boolean' },
        'internal-probe-pack': { type: 'string' },
      },
      strict: true,
      allowPositionals: false,
    }));
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (process.argv.includes('--json')) {
      emit({ ok: false, schemaVersion: PACK_IMPORTS_SCHEMA_VERSION, reason: 'invalid_arguments', error: message }, true);
    } else {
      process.stderr.write(`${message}\n${USAGE}\n`);
    }
    process.exitCode = 2;
    return;
  }

  if (values['internal-probe-pack'] !== undefined) {
    await runInternalPackProbe(values);
    return;
  }

  if (values.help) {
    process.stdout.write(`${USAGE}\n`);
    return;
  }

  const asJson = Boolean(values.json);
  const failArg = (reason, error) => {
    emit({ ok: false, schemaVersion: PACK_IMPORTS_SCHEMA_VERSION, reason, error }, asJson);
    if (!asJson) process.stderr.write(`${USAGE}\n`);
    process.exitCode = 2;
  };

  const hasSelfCheck = Boolean(values['self-check']);
  const rawPacks = Array.isArray(values.pack) ? values.pack : [];
  const rawIds = Array.isArray(values.id) ? values.id : [];
  const hasMeasure = Boolean(values.measure);
  const hasScopeFlags =
    rawPacks.length > 0 ||
    rawIds.length > 0 ||
    hasMeasure ||
    values.manifest !== undefined ||
    values['metrics-file'] !== undefined ||
    Boolean(values['require-metrics']) ||
    values['max-import'] !== undefined ||
    values['max-register'] !== undefined ||
    values['max-load'] !== undefined ||
    values['timeout-ms'] !== undefined;

  if (hasSelfCheck) {
    if (hasScopeFlags) {
      failArg('self_check_disallows_scope_flags', '--self-check cannot be combined with scope or threshold flags');
      return;
    }
    const selfReport = await runSelfCheck();
    emit(selfReport, asJson);
    if (!selfReport.ok) process.exitCode = 1;
    return;
  }

  if (rawPacks.length === 0) {
    failArg('empty_pack_selection', 'At least one --pack <id> is required (or pass --self-check)');
    return;
  }

  const packIds = [];
  const seenPacks = new Set();
  for (let i = 0; i < rawPacks.length; i += 1) {
    const trimmed = String(rawPacks[i] ?? '').trim();
    if (!trimmed) {
      failArg('empty_pack_selection', '--pack value must not be empty');
      return;
    }
    if (/\s/.test(trimmed) || trimmed.includes('\0')) {
      failArg('invalid_pack_id', `Invalid packId: ${JSON.stringify(rawPacks[i])}`);
      return;
    }
    if (seenPacks.has(trimmed)) {
      failArg('duplicate_pack_selection', `Duplicate --pack selection: ${trimmed}`);
      return;
    }
    seenPacks.add(trimmed);
    packIds.push(trimmed);
  }

  if (values['metrics-file'] !== undefined && packIds.length > 1) {
    failArg('metrics_file_requires_single_pack', '--metrics-file can only be used with a single --pack');
    return;
  }

  const entryIds = [];
  if (rawIds.length > 0) {
    if (!hasMeasure) {
      failArg('id_requires_measure', '--id filter requires --measure');
      return;
    }
    if (packIds.length > 1) {
      failArg('id_requires_single_pack', '--id filter can only be used with a single --pack');
      return;
    }
    const seenIds = new Set();
    for (let i = 0; i < rawIds.length; i += 1) {
      const trimmed = String(rawIds[i] ?? '').trim();
      if (!trimmed || /\s/.test(trimmed) || trimmed.includes('\0')) {
        failArg('invalid_entry_id', `Invalid --id value: ${JSON.stringify(rawIds[i])}`);
        return;
      }
      if (seenIds.has(trimmed)) {
        failArg('duplicate_entry_id_selection', `Duplicate --id selection: ${trimmed}`);
        return;
      }
      seenIds.add(trimmed);
      entryIds.push(trimmed);
    }
  }

  const maxImportR = parseIntFlag(values['max-import'], 'max_import', { min: 0, defaultValue: 0 });
  const maxRegisterR = parseIntFlag(values['max-register'], 'max_register', { min: 0, defaultValue: 0 });
  const maxLoadR = parseIntFlag(values['max-load'], 'max_load', { min: 0, defaultValue: 0 });
  const timeoutR = parseIntFlag(values['timeout-ms'], 'timeout_ms', { min: 1, defaultValue: DEFAULT_TIMEOUT_MS });
  for (const r of [maxImportR, maxRegisterR, maxLoadR, timeoutR]) {
    if (!r.ok) {
      failArg(r.reason, r.error);
      return;
    }
  }

  if (values.manifest !== undefined) {
    const checkManifest = readJsonFile(values.manifest, 'manifest');
    if (!checkManifest.ok) {
      failArg(checkManifest.reason, checkManifest.error);
      return;
    }
  }

  const results = [];
  const totals = { import: 0, register: 0, load: 0, total: 0 };
  for (let i = 0; i < packIds.length; i += 1) {
    const res = inspectPackImports(packIds[i], {
      cliPath: __filename,
      manifestPath: values.manifest,
      measure: hasMeasure,
      requireMetrics: Boolean(values['require-metrics']),
      metricsFile: values['metrics-file'],
      maxImport: maxImportR.value,
      maxRegister: maxRegisterR.value,
      maxLoad: maxLoadR.value,
      timeoutMs: timeoutR.value,
      ids: entryIds,
    });
    results.push(res);
    if (res.counts) {
      totals.import += res.counts.import || 0;
      totals.register += res.counts.register || 0;
      totals.load += res.counts.load || 0;
      totals.total += res.counts.total || 0;
    }
  }

  const passedCount = results.filter((r) => r.ok).length;
  const report = {
    ok: passedCount === results.length,
    mode: 'inspect',
    schemaVersion: PACK_IMPORTS_SCHEMA_VERSION,
    measure: hasMeasure,
    manifest: values.manifest ? path.resolve(values.manifest) : DEFAULT_MANIFEST_PATH,
    limits: {
      import: maxImportR.value,
      register: maxRegisterR.value,
      load: maxLoadR.value,
    },
    passedCount,
    failedCount: results.length - passedCount,
    totals,
    packs: results,
  };

  emit(report, asJson);
  if (!report.ok) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  await main();
}
