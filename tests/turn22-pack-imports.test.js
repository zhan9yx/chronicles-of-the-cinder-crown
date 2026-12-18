import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import {
  PACK_IMPORTS_SCHEMA_VERSION,
  computeEntryInputDigest,
  computePackSourceSummary,
  formatPackImportsReport,
  inspectPackImports,
  probePackImportsInProcess,
} from '../scripts/engineering/lib/pack-imports.mjs';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const CLI_PATH = path.join(REPO_ROOT, 'scripts/engineering/check-pack-imports.mjs');
const KERNEL_URL = pathToFileURL(path.join(REPO_ROOT, 'src/core/VoxelCraftKernel.js')).href;

function runCli(args) {
  return spawnSync(process.execPath, [CLI_PATH, ...args], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    timeout: 60000,
    maxBuffer: 32 * 1024 * 1024,
  });
}

function parseCliJson(res) {
  assert.ok(res.stdout.trim().length > 0, `Expected JSON stdout, stderr=${res.stderr}`);
  return JSON.parse(res.stdout);
}

function withTempDir(prefix, fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  let done;
  try {
    done = fn(dir);
  } catch (err) {
    fs.rmSync(dir, { recursive: true, force: true });
    throw err;
  }
  if (done && typeof done.then === 'function') {
    return done.finally(() => {
      fs.rmSync(dir, { recursive: true, force: true });
    });
  }
  fs.rmSync(dir, { recursive: true, force: true });
  return done;
}

function writeFiles(rootDir, files) {
  for (const [rel, content] of Object.entries(files)) {
    const abs = path.join(rootDir, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, 'utf8');
  }
}

function helperSource() {
  return [
    `import { VoxelCraftGrid, buildCraftAssetHandle } from ${JSON.stringify(KERNEL_URL)};`,
    'export function buildBox(id, size, color, lodLevel = 0) {',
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
    '  const color = opts.color ?? 0x775533;',
    '  return {',
    '    id,',
    '    i18nKey: `pack.t.${id}.name`,',
    '    i18nLoreKey: `pack.t.${id}.lore`,',
    '    name: "测试样本",',
    '    nameEn: "Test Sample",',
    '    lore: "用于单包冷导入测试的合成条目。",',
    '    category: "prop",',
    '    domain: opts.domain ?? "weapons_tools",',
    '    baseClass: "IsekaiRelicAndGuildArtifactBase",',
    '    tags: ["test_fixture"],',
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
    '      if (opts.onCreateInstance) opts.onCreateInstance();',
    '      return { id, name: "测试样本", tags: ["test_fixture"], icon: `icon_${id}`, lore: "ok" };',
    '    },',
    '    buildVisual: opts.buildVisual ?? ((ctx = {}) => buildBox(id, size, color, ctx.lodLevel ?? 0)),',
    '  };',
    '}',
  ].join('\n');
}

function buildFixtureTree(tmpRoot) {
  const packsDir = path.join(tmpRoot, 'src/content/packs');
  const manifestPath = path.join(packsDir, 'manifest.json');
  const manifest = {
    schemaVersion: 1,
    contractVersion: 1,
    packs: [
      { packId: 'fx_clean', domain: 'weapons_tools', modulePath: './fx_clean/index.js' },
      { packId: 'fx_map_load', domain: 'weapons_tools', modulePath: './fx_map_load/index.js' },
      { packId: 'fx_register_eager', domain: 'weapons_tools', modulePath: './fx_register_eager/index.js' },
      { packId: 'fx_register_short', domain: 'weapons_tools', modulePath: './fx_register_short/index.js' },
      { packId: 'fx_load_short', domain: 'weapons_tools', modulePath: './fx_load_short/index.js' },
      { packId: 'fx_shared_a', domain: 'weapons_tools', modulePath: './fx_shared_a/index.js' },
      { packId: 'fx_shared_b', domain: 'weapons_tools', modulePath: './fx_shared_b/index.js' },
      { packId: 'fx_import_throw', domain: 'weapons_tools', modulePath: './fx_import_throw/index.js' },
      { packId: 'fx_register_throw', domain: 'weapons_tools', modulePath: './fx_register_throw/index.js' },
      { packId: 'fx_load_throw', domain: 'weapons_tools', modulePath: './fx_load_throw/index.js' },
      { packId: 'fx_override', domain: 'weapons_tools', modulePath: './fx_override/index.js' },
      { packId: 'fx_mod_entries_ov', domain: 'weapons_tools', modulePath: './fx_mod_entries_ov/index.js' },
      { packId: 'fx_obj3d_lod', domain: 'weapons_tools', modulePath: './fx_obj3d_lod/index.js' },
      { packId: 'fx_no_build_on_plain', domain: 'weapons_tools', modulePath: './fx_no_build_on_plain/index.js' },
      { packId: 'fx_async_build', domain: 'weapons_tools', modulePath: './fx_async_build/index.js' },
      { packId: 'fx_dispose_throw', domain: 'weapons_tools', modulePath: './fx_dispose_throw/index.js' },
      { packId: 'fx_proxy_pack', domain: 'weapons_tools', modulePath: './fx_proxy_pack/index.js' },
      { packId: 'fx_proxy_bounds', domain: 'weapons_tools', modulePath: './fx_proxy_bounds/index.js' },
      { packId: 'fx_getter_mesh', domain: 'weapons_tools', modulePath: './fx_getter_mesh/index.js' },
      { packId: 'fx_dup_id', domain: 'weapons_tools', modulePath: './fx_dup_id/index.js' },
      { packId: 'fx_missing_id', domain: 'weapons_tools', modulePath: './fx_missing_id/index.js' },
      { packId: 'fx_mismatch_id', domain: 'weapons_tools', modulePath: './fx_mismatch_id/index.js' },
      { packId: 'fx_disabled', domain: 'weapons_tools', modulePath: './fx_clean/index.js', enabled: false },
    ],
  };

  writeFiles(packsDir, {
    'manifest.json': JSON.stringify(manifest, null, 2),
    'fx_helper.js': helperSource(),
    'shared_eager.js': [
      'import { buildBox } from "./fx_helper.js";',
      'const h = buildBox("shared_eager_box", 2, 0xaa3333, 0);',
      'export const SHARED_VERTS = h.stats.vertexCount;',
      'h.dispose();',
    ].join('\n'),
    'fx_clean/specs.js': 'export const IDS = ["fx_alpha", "fx_beta"];\n',
    'fx_clean/descriptorMetrics.json': '{"version":1,"packId":"fx_clean","rows":[]}\n',
    'fx_clean/index.js': [
      'import { makeEntry } from "../fx_helper.js";',
      'import { IDS } from "./specs.js";',
      'import metrics from "./descriptorMetrics.json" with { type: "json" };',
      'const entries = Object.freeze(IDS.map((id) => Object.freeze(makeEntry(id))));',
      'export const pack = Object.freeze({',
      '  contractVersion: 1, packId: "fx_clean", packVersion: "1.0.0", domain: "weapons_tools",',
      '  lazyLoadable: true, baseClassesUsed: ["IsekaiRelicAndGuildArtifactBase"], entries,',
      '  async load() { void metrics.version; return { packId: "fx_clean", entries, instances: entries.map((e) => e.createInstance()), dispose() {} }; },',
      '});',
    ].join('\n'),
    'fx_map_load/indirectMap.js': [
      'import { buildBox } from "../fx_helper.js";',
      'export function eagerMapBuild(ids) {',
      '  return ids.map((id) => { const h = buildBox(id, 2, 0xcc4411, 0); const v = h.stats.vertexCount; h.dispose(); return v; });',
      '}',
    ].join('\n'),
    'fx_map_load/index.js': [
      'import { buildBox, makeEntry } from "../fx_helper.js";',
      'import { eagerMapBuild } from "./indirectMap.js";',
      'const ids = ["ml_one", "ml_two"];',
      'const counts = eagerMapBuild(ids);',
      'const entries = Object.freeze(ids.map((id, i) => Object.freeze(makeEntry(id, { declaredVertices: counts[i] }))));',
      'export const pack = Object.freeze({',
      '  contractVersion: 1, packId: "fx_map_load", packVersion: "1.0.0", domain: "weapons_tools",',
      '  lazyLoadable: true, baseClassesUsed: ["IsekaiRelicAndGuildArtifactBase"], entries,',
      '  async load() {',
      '    const h = buildBox("ml_load", 2, 0x1144cc, 0);',
      '    h.dispose();',
      '    return { packId: "fx_map_load", entries, instances: entries.map((e) => e.createInstance()), dispose() {} };',
      '  },',
      '});',
    ].join('\n'),
    'fx_register_eager/index.js': [
      'import { buildBox, makeEntry } from "../fx_helper.js";',
      'const entries = Object.freeze([Object.freeze(makeEntry("re_one"))]);',
      'export const pack = Object.freeze({',
      '  contractVersion: 1, packId: "fx_register_eager", packVersion: "1.0.0", domain: "weapons_tools",',
      '  lazyLoadable: true, baseClassesUsed: ["IsekaiRelicAndGuildArtifactBase"], entries,',
      '  registerInto(registry) {',
      '    const h = buildBox("re_one", 2, 0x229944, 0); h.dispose();',
      '    for (const e of entries) registry.registerIsekaiRelicOrArtifact(e.createInstance());',
      '    return entries.length;',
      '  },',
      '});',
    ].join('\n'),
    'fx_register_short/index.js': [
      'import { makeEntry } from "../fx_helper.js";',
      'const entries = Object.freeze([Object.freeze(makeEntry("rs_one")), Object.freeze(makeEntry("rs_two"))]);',
      'export const pack = Object.freeze({',
      '  contractVersion: 1, packId: "fx_register_short", packVersion: "1.0.0", domain: "weapons_tools",',
      '  lazyLoadable: true, baseClassesUsed: ["IsekaiRelicAndGuildArtifactBase"], entries,',
      '  registerInto(registry) { registry.registerIsekaiRelicOrArtifact(entries[0].createInstance()); return 1; },',
      '});',
    ].join('\n'),
    'fx_load_short/index.js': [
      'import { makeEntry } from "../fx_helper.js";',
      'const entries = Object.freeze([Object.freeze(makeEntry("ls_one")), Object.freeze(makeEntry("ls_two"))]);',
      'export const pack = Object.freeze({',
      '  contractVersion: 1, packId: "fx_load_short", packVersion: "1.0.0", domain: "weapons_tools",',
      '  lazyLoadable: true, baseClassesUsed: ["IsekaiRelicAndGuildArtifactBase"], entries,',
      '  async load() { return { packId: "fx_load_short", entries, instances: [entries[0].createInstance()], dispose() {} }; },',
      '});',
    ].join('\n'),
    'fx_shared_a/index.js': [
      'import { makeEntry } from "../fx_helper.js";',
      'import { SHARED_VERTS } from "../shared_eager.js";',
      'const entries = Object.freeze([Object.freeze(makeEntry("sa_one", { declaredVertices: SHARED_VERTS }))]);',
      'export const pack = Object.freeze({ contractVersion: 1, packId: "fx_shared_a", packVersion: "1.0.0", domain: "weapons_tools", lazyLoadable: true, baseClassesUsed: ["IsekaiRelicAndGuildArtifactBase"], entries });',
    ].join('\n'),
    'fx_shared_b/index.js': [
      'import { makeEntry } from "../fx_helper.js";',
      'import { SHARED_VERTS } from "../shared_eager.js";',
      'const entries = Object.freeze([Object.freeze(makeEntry("sb_one", { declaredVertices: SHARED_VERTS }))]);',
      'export const pack = Object.freeze({ contractVersion: 1, packId: "fx_shared_b", packVersion: "1.0.0", domain: "weapons_tools", lazyLoadable: true, baseClassesUsed: ["IsekaiRelicAndGuildArtifactBase"], entries });',
    ].join('\n'),
    'fx_import_throw/index.js': [
      'import { buildBox } from "../fx_helper.js";',
      'const h = buildBox("it_boom", 2, 0x992222, 0); h.dispose();',
      'throw new Error("import_phase_boom");',
    ].join('\n'),
    'fx_register_throw/index.js': [
      'import { buildBox, makeEntry } from "../fx_helper.js";',
      'const entries = Object.freeze([Object.freeze(makeEntry("rt_one"))]);',
      'export const pack = Object.freeze({',
      '  contractVersion: 1, packId: "fx_register_throw", packVersion: "1.0.0", domain: "weapons_tools",',
      '  lazyLoadable: true, baseClassesUsed: ["IsekaiRelicAndGuildArtifactBase"], entries,',
      '  registerInto() { const h = buildBox("rt_boom", 2, 0x992222, 0); h.dispose(); throw new Error("register_phase_boom"); },',
      '});',
    ].join('\n'),
    'fx_load_throw/index.js': [
      'import { buildBox, makeEntry } from "../fx_helper.js";',
      'const entries = Object.freeze([Object.freeze(makeEntry("lt_one"))]);',
      'export const pack = Object.freeze({',
      '  contractVersion: 1, packId: "fx_load_throw", packVersion: "1.0.0", domain: "weapons_tools",',
      '  lazyLoadable: true, baseClassesUsed: ["IsekaiRelicAndGuildArtifactBase"], entries,',
      '  async load() { const h = buildBox("lt_boom", 2, 0x992222, 0); h.dispose(); throw new Error("load_phase_boom"); },',
      '});',
    ].join('\n'),
    'fx_override/index.js': [
      'import { makeEntry } from "../fx_helper.js";',
      'const baseA = Object.freeze(makeEntry("ov_alpha", { size: 2, color: 0x335577 }));',
      'const finalA = Object.freeze({ ...makeEntry("ov_alpha", { size: 4, color: 0xddaa22 }), craftTier: "v3_mastercraft", budgetVariant: baseA });',
      'const plainB = Object.freeze(makeEntry("ov_beta", { size: 2, color: 0x557733 }));',
      'export const pack = Object.freeze({',
      '  contractVersion: 1, packId: "fx_override", packVersion: "1.0.0", domain: "weapons_tools",',
      '  lazyLoadable: true, baseClassesUsed: ["IsekaiRelicAndGuildArtifactBase"], entries: Object.freeze([finalA, plainB]),',
      '});',
    ].join('\n'),
    'fx_mod_entries_ov/index.js': [
      'import { makeEntry } from "../fx_helper.js";',
      'const base = Object.freeze(makeEntry("me_one", { size: 2, color: 0x223344 }));',
      'export const entries = Object.freeze([base]);',
      'const finalEntry = Object.freeze({ ...makeEntry("me_one", { size: 4, color: 0x884422 }), craftTier: "v3_mastercraft" });',
      'export const pack = Object.freeze({',
      '  contractVersion: 1, packId: "fx_mod_entries_ov", packVersion: "1.0.0", domain: "weapons_tools",',
      '  lazyLoadable: true, baseClassesUsed: ["IsekaiRelicAndGuildArtifactBase"], entries: Object.freeze([finalEntry]),',
      '});',
    ].join('\n'),
    'fx_obj3d_lod/index.js': [
      'import { makeEntry } from "../fx_helper.js";',
      'const e = Object.freeze(makeEntry("ol_one", {',
      '  buildVisual() {',
      '    let disposed = false;',
      '    const pos0 = new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]);',
      '    const pos1 = new Float32Array([0, 0, 0, 0.5, 0, 0]);',
      '    return {',
      '      craftTier: "v2_sculpted",',
      '      bounds: { min: { x: -0.1, y: 0, z: -0.1 }, max: { x: 0.1, y: 0.2, z: 0.1 } },',
      '      stats: { vertexCount: 24, quadCount: 6, triangleCount: 12, primitiveCount: 4, solidVoxels: 8, drawCalls: 1, voxelSizeMeters: 0.1, hasBakedAO: true },',
      '      object3D: {',
      '        isObject3D: true,',
      '        buffers: [{ materialKey: "matte_voxel", positions: pos0 }],',
      '        children: [],',
      '        lod0: { vertexCount: 24, quadCount: 6, triangleCount: 12, primitiveCount: 4, voxelSizeMeters: 0.1, bounds: { min: { x: -0.1, y: 0, z: -0.1 }, max: { x: 0.1, y: 0.2, z: 0.1 } }, attributes: { position: pos0 } },',
      '        lod1: { vertexCount: 10, quadCount: 3, triangleCount: 6, primitiveCount: 2, voxelSizeMeters: 0.2, bounds: { min: { x: -0.1, y: 0, z: -0.1 }, max: { x: 0.1, y: 0.2, z: 0.1 } }, attributes: { position: pos1 } },',
      '        userData: { voxelStats: { distinctColors: 5, vertexCount: 24 } },',
      '      },',
      '      get disposed() { return disposed; },',
      '      dispose() { disposed = true; },',
      '    };',
      '  },',
      '}));',
      'export const pack = Object.freeze({ contractVersion: 1, packId: "fx_obj3d_lod", packVersion: "1.0.0", domain: "weapons_tools", lazyLoadable: true, baseClassesUsed: ["IsekaiRelicAndGuildArtifactBase"], entries: Object.freeze([e]) });',
    ].join('\n'),
    'fx_no_build_on_plain/index.js': [
      'import { makeEntry } from "../fx_helper.js";',
      'const e = Object.freeze(makeEntry("nb_one", { buildVisual() { throw new Error("build_visual_must_not_run_without_measure"); } }));',
      'export const pack = Object.freeze({ contractVersion: 1, packId: "fx_no_build_on_plain", packVersion: "1.0.0", domain: "weapons_tools", lazyLoadable: true, baseClassesUsed: ["IsekaiRelicAndGuildArtifactBase"], entries: Object.freeze([e]) });',
    ].join('\n'),
    'fx_async_build/index.js': [
      'import { makeEntry } from "../fx_helper.js";',
      'const e = Object.freeze(makeEntry("ab_one", { buildVisual: async () => ({}) }));',
      'export const pack = Object.freeze({ contractVersion: 1, packId: "fx_async_build", packVersion: "1.0.0", domain: "weapons_tools", lazyLoadable: true, baseClassesUsed: ["IsekaiRelicAndGuildArtifactBase"], entries: Object.freeze([e]) });',
    ].join('\n'),
    'fx_dispose_throw/index.js': [
      'import { makeEntry } from "../fx_helper.js";',
      'const e = Object.freeze(makeEntry("dt_one", { buildVisual() { return { stats: { vertexCount: 24 }, bounds: { min: { x: -0.1, y: 0, z: -0.1 }, max: { x: 0.1, y: 0.2, z: 0.1 } }, dispose() { throw new Error("dispose_boom"); } }; } }));',
      'export const pack = Object.freeze({ contractVersion: 1, packId: "fx_dispose_throw", packVersion: "1.0.0", domain: "weapons_tools", lazyLoadable: true, baseClassesUsed: ["IsekaiRelicAndGuildArtifactBase"], entries: Object.freeze([e]) });',
    ].join('\n'),
    'fx_proxy_pack/index.js': [
      'import { makeEntry } from "../fx_helper.js";',
      'export const pack = new Proxy({ contractVersion: 1, packId: "fx_proxy_pack", packVersion: "1.0.0", domain: "weapons_tools", lazyLoadable: true, baseClassesUsed: ["IsekaiRelicAndGuildArtifactBase"], entries: [makeEntry("pp_one")] }, {});',
    ].join('\n'),
    'fx_proxy_bounds/index.js': [
      'import { makeEntry } from "../fx_helper.js";',
      'const e = makeEntry("pb_one");',
      'e.bounds = new Proxy(e.bounds, {});',
      'export const pack = { contractVersion: 1, packId: "fx_proxy_bounds", packVersion: "1.0.0", domain: "weapons_tools", lazyLoadable: true, baseClassesUsed: ["IsekaiRelicAndGuildArtifactBase"], entries: [e] };',
    ].join('\n'),
    'fx_getter_mesh/index.js': [
      'import { buildBox, makeEntry } from "../fx_helper.js";',
      'const e = makeEntry("gm_one");',
      'const saved = e.bounds;',
      'delete e.bounds;',
      'Object.defineProperty(e, "bounds", { enumerable: true, get() { const h = buildBox("gm_one", 2, 0x333333, 0); h.dispose(); return saved; } });',
      'export const pack = { contractVersion: 1, packId: "fx_getter_mesh", packVersion: "1.0.0", domain: "weapons_tools", lazyLoadable: true, baseClassesUsed: ["IsekaiRelicAndGuildArtifactBase"], entries: [e] };',
    ].join('\n'),
    'fx_dup_id/index.js': [
      'import { makeEntry } from "../fx_helper.js";',
      'export const pack = { contractVersion: 1, packId: "fx_dup_id", packVersion: "1.0.0", domain: "weapons_tools", lazyLoadable: true, baseClassesUsed: ["IsekaiRelicAndGuildArtifactBase"], entries: [makeEntry("dup_x"), makeEntry("dup_x")] };',
    ].join('\n'),
    'fx_missing_id/index.js': [
      'import { makeEntry } from "../fx_helper.js";',
      'const bad = makeEntry("tmp"); delete bad.id;',
      'export const pack = { contractVersion: 1, packId: "fx_missing_id", packVersion: "1.0.0", domain: "weapons_tools", lazyLoadable: true, baseClassesUsed: ["IsekaiRelicAndGuildArtifactBase"], entries: [bad] };',
    ].join('\n'),
    'fx_mismatch_id/index.js': [
      'import { makeEntry } from "../fx_helper.js";',
      'export const pack = { contractVersion: 1, packId: "wrong_pack_id", packVersion: "1.0.0", domain: "weapons_tools", lazyLoadable: true, baseClassesUsed: ["IsekaiRelicAndGuildArtifactBase"], entries: [makeEntry("mm_one")] };',
    ].join('\n'),
  });

  return { packsDir, manifestPath };
}

function stampValidCleanMetrics(tmpRoot, packsDir, extraPerRow = {}) {
  const cleanRec = {
    packId: 'fx_clean',
    resolvedUrl: pathToFileURL(path.join(packsDir, 'fx_clean/index.js')).href,
  };
  const summary = computePackSourceSummary(cleanRec, { repoRoot: tmpRoot, packsRoot: packsDir });
  const payload = {
    version: 1,
    packId: 'fx_clean',
    rows: ['fx_alpha', 'fx_beta'].map((id) => ({
      id,
      inputDigest: computeEntryInputDigest(summary, id),
      metrics: {
        bounds: { min: { x: -0.1, y: 0, z: -0.1 }, max: { x: 0.1, y: 0.2, z: 0.1 } },
        declaredVertices: 24,
        declaredPrimitives: 6,
        declaredDrawCalls: 1,
        voxelSizeMeters: 0.1,
        ...(extraPerRow[id] ?? {}),
      },
    })),
  };
  fs.writeFileSync(path.join(packsDir, 'fx_clean/descriptorMetrics.json'), JSON.stringify(payload, null, 2), 'utf8');
  return { summary, payload };
}

test('CLI rejects invalid arguments, empty/duplicate selections, and conflicting flags with exit 2', () => {
  const help = runCli(['--help']);
  assert.equal(help.status, 0);
  assert.match(help.stdout, /--pack <id>/);

  const cases = [
    [[], 'empty_pack_selection'],
    [['--pack', ''], 'empty_pack_selection'],
    [['--pack', '   '], 'empty_pack_selection'],
    [['--pack', 'a b'], 'invalid_pack_id'],
    [['--pack', 'fx_clean', '--pack', 'fx_clean'], 'duplicate_pack_selection'],
    [['--self-check', '--pack', 'fx_clean'], 'self_check_disallows_scope_flags'],
    [['--self-check', '--measure'], 'self_check_disallows_scope_flags'],
    [['--pack', 'fx_clean', '--id', 'fx_alpha'], 'id_requires_measure'],
    [['--pack', 'fx_clean', '--pack', 'fx_override', '--measure', '--id', 'fx_alpha'], 'id_requires_single_pack'],
    [['--pack', 'fx_clean', '--measure', '--id', ''], 'invalid_entry_id'],
    [['--pack', 'fx_clean', '--measure', '--id', 'fx_alpha', '--id', 'fx_alpha'], 'duplicate_entry_id_selection'],
    [['--pack', 'fx_clean', '--pack', 'fx_override', '--metrics-file', 'm.json'], 'metrics_file_requires_single_pack'],
    [['--pack', 'fx_clean', '--max-import=-1'], 'invalid_max_import'],
    [['--pack', 'fx_clean', '--max-import', '-1'], 'invalid_arguments'],
    [['--pack', 'fx_clean', '--max-register', '1.5'], 'invalid_max_register'],
    [['--pack', 'fx_clean', '--max-load', 'nope'], 'invalid_max_load'],
    [['--pack', 'fx_clean', '--timeout-ms', '0'], 'invalid_timeout_ms'],
    [['--pack', 'fx_clean', '--manifest', '/nonexistent/manifest.json'], 'manifest_not_found'],
  ];

  for (const [args, expectedReason] of cases) {
    const res = runCli([...args, '--json']);
    assert.equal(res.status, 2, `args=${JSON.stringify(args)} stdout=${res.stdout} stderr=${res.stderr}`);
    const body = parseCliJson(res);
    assert.equal(body.ok, false);
    assert.equal(body.schemaVersion, PACK_IMPORTS_SCHEMA_VERSION);
    assert.equal(body.reason, expectedReason, `args=${JSON.stringify(args)}`);
  }

  assert.equal(runCli(['--bogus-flag']).status, 2);
  assert.equal(runCli(['positional_arg']).status, 2);
});

test('three-phase independent counting splits indirect map, register, and load with original stacks', () => {
  withTempDir('t22-pack-imports-phases-', (tmp) => {
    const { manifestPath } = buildFixtureTree(tmp);

    // Reference exemplar: indirect map builds 2 meshes in import, load triggers 1 mesh, register is 0.
    const res = runCli(['--manifest', manifestPath, '--pack', 'fx_map_load', '--json']);
    assert.equal(res.status, 1);
    const body = parseCliJson(res);
    assert.equal(body.ok, false);
    assert.deepEqual(body.totals, { import: 2, register: 0, load: 1, total: 3 });

    const pack = body.packs[0];
    assert.equal(pack.isolated, true);
    assert.equal(pack.cold, true);
    assert.equal(pack.sameProcess, false);
    assert.equal(pack.probeRestored, true);
    assert.equal(pack.countsComplete, true);
    assert.deepEqual(pack.counts, { import: 2, register: 0, load: 1, total: 3 });
    assert.equal(pack.phases.import.events.length, 2);
    assert.match(pack.phases.import.events[0].firstPackFrame, /fx_helper\.js|indirectMap\.js/);
    assert.ok(pack.phases.import.events[0].stack.some((s) => s.includes('indirectMap.js')));
    assert.ok(pack.phases.import.events[0].stack.some((s) => s.includes('Array.map')));
    assert.equal(pack.phases.register.calls, 0);
    assert.equal(pack.phases.load.calls, 1);
    assert.ok(pack.phases.load.events[0].stack.some((s) => s.includes('fx_map_load/index.js')));
    assert.equal(pack.provenance.meshWithBakedAO, 'observed');
    assert.equal(pack.provenance.buildGreedyVoxelGeometry, 'unknown');
    assert.equal(pack.provenance.fastBuildGreedyGeometry, 'unknown');

    // Exact matching limits pass; one below fails.
    assert.equal(
      runCli(['--manifest', manifestPath, '--pack', 'fx_map_load', '--max-import', '2', '--max-load', '1']).status,
      0
    );
    assert.equal(
      runCli(['--manifest', manifestPath, '--pack', 'fx_map_load', '--max-import', '1', '--max-load', '1']).status,
      1
    );

    // Register-phase eager meshing and count mismatches.
    const regEager = parseCliJson(runCli(['--manifest', manifestPath, '--pack', 'fx_register_eager', '--json'])).packs[0];
    assert.equal(regEager.ok, false);
    assert.deepEqual(regEager.counts, { import: 0, register: 1, load: 0, total: 1 });
    assert.ok(regEager.violations.some((v) => v.code === 'exceeded_register_limit'));

    const regShort = parseCliJson(runCli(['--manifest', manifestPath, '--pack', 'fx_register_short', '--json'])).packs[0];
    assert.equal(regShort.ok, false);
    assert.ok(regShort.violations.some((v) => v.code === 'register_count_mismatch'));

    const loadShort = parseCliJson(runCli(['--manifest', manifestPath, '--pack', 'fx_load_short', '--json'])).packs[0];
    assert.equal(loadShort.ok, false);
    assert.ok(loadShort.violations.some((v) => v.code === 'load_instance_count_mismatch'));
  });
});

test('cold isolation prevents warmup false negatives and cross-pack masking', async () => {
  await withTempDir('t22-pack-imports-warm-', async (tmp) => {
    const { packsDir, manifestPath } = buildFixtureTree(tmp);
    stampValidCleanMetrics(tmp, packsDir);

    // Two packs importing the same eager shared module run in separate child processes.
    const multi = runCli(['--manifest', manifestPath, '--pack', 'fx_shared_a', '--pack', 'fx_shared_b', '--json']);
    assert.equal(multi.status, 1);
    const body = parseCliJson(multi);
    assert.equal(body.packs.length, 2);
    assert.equal(body.packs[0].counts.import, 1);
    assert.equal(body.packs[1].counts.import, 1);
    assert.equal(body.packs[0].phases.import.crossPackCalls, 1);
    assert.equal(body.packs[1].phases.import.crossPackCalls, 1);
    assert.notEqual(body.packs[0].childPid, body.packs[1].childPid);

    // Pre-warming fx_map_load in the parent process does not mask child detection.
    await import(pathToFileURL(path.join(packsDir, 'fx_map_load/index.js')).href);
    const afterWarm = inspectPackImports('fx_map_load', { manifestPath });
    assert.equal(afterWarm.counts.import, 2);
    assert.equal(afterWarm.cold, true);
    assert.equal(afterWarm.sameProcess, false);

    // Pre-building a mesh before probePackImportsInProcess does not bleed into a clean pack.
    const preGrid = new VoxelCraftGrid(2, 2, 2);
    preGrid.set(0, 0, 0, 0x112233);
    preGrid.meshWithBakedAO();
    const cleanRec = {
      packId: 'fx_clean',
      domain: 'weapons_tools',
      modulePath: './fx_clean/index.js',
      resolvedUrl: pathToFileURL(path.join(packsDir, 'fx_clean/index.js')).href,
    };
    const first = await probePackImportsInProcess(cleanRec, { repoRoot: tmp, packsRoot: packsDir });
    assert.equal(first.counts.total, 0);
    assert.equal(first.cold, true);

    // Calling probePackImportsInProcess twice on the same real URL flags warm cache.
    const second = await probePackImportsInProcess(cleanRec, { repoRoot: tmp, packsRoot: packsDir });
    assert.equal(second.cold, false);
    assert.equal(second.ok, false);
    assert.ok(second.violations.some((v) => v.code === 'warm_module_cache_detected'));
  });
});

test('exceptions in import, register, and load preserve pre-throw counts and restore prototype', async () => {
  const originalMesh = VoxelCraftGrid.prototype.meshWithBakedAO;
  const originalDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');

  await withTempDir('t22-pack-imports-throw-', async (tmp) => {
    const { manifestPath } = buildFixtureTree(tmp);

    const impThrow = inspectPackImports('fx_import_throw', { manifestPath });
    assert.equal(impThrow.ok, false);
    assert.equal(impThrow.counts.import, 1);
    assert.equal(impThrow.phases.import.ok, false);
    assert.equal(impThrow.probeRestored, true);

    const regThrow = inspectPackImports('fx_register_throw', { manifestPath });
    assert.equal(regThrow.ok, false);
    assert.equal(regThrow.counts.register, 1);
    assert.equal(regThrow.phases.register.ok, false);
    assert.equal(regThrow.probeRestored, true);

    const loadThrow = inspectPackImports('fx_load_throw', { manifestPath });
    assert.equal(loadThrow.ok, false);
    assert.equal(loadThrow.counts.load, 1);
    assert.equal(loadThrow.phases.load.ok, false);
    assert.equal(loadThrow.probeRestored, true);

    // In-process injected throw also restores prototype descriptor identically.
    const stubThrow = await probePackImportsInProcess(
      { packId: 'stub_throw', domain: 'weapons_tools', modulePath: './stub_throw/index.js' },
      {
        loadModule: async () => {
          const g = new VoxelCraftGrid(2, 2, 2);
          g.set(0, 0, 0, 0x445566);
          g.meshWithBakedAO();
          throw new Error('injected_boom');
        },
      }
    );
    assert.equal(stubThrow.ok, false);
    assert.equal(stubThrow.counts.import, 1);
    assert.equal(stubThrow.probeRestored, true);
    assert.equal(VoxelCraftGrid.prototype.meshWithBakedAO, originalMesh);
    assert.deepEqual(Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO'), originalDesc);
  });
});

test('proxy, getter deferral, missing/duplicate/mismatch IDs, and disabled/partial packs are rejected', () => {
  withTempDir('t22-pack-imports-reject-', (tmp) => {
    const { manifestPath } = buildFixtureTree(tmp);

    const proxyPack = inspectPackImports('fx_proxy_pack', { manifestPath });
    assert.equal(proxyPack.ok, false);
    assert.ok(proxyPack.violations.some((v) => v.code === 'proxy_descriptor_detected'));

    const proxyBounds = inspectPackImports('fx_proxy_bounds', { manifestPath });
    assert.equal(proxyBounds.ok, false);
    assert.ok(proxyBounds.violations.some((v) => v.code === 'proxy_descriptor_detected'));

    const getterMesh = inspectPackImports('fx_getter_mesh', { manifestPath });
    assert.equal(getterMesh.ok, false);
    assert.ok(getterMesh.violations.some((v) => v.code === 'getter_descriptor_detected'));
    assert.ok(getterMesh.counts.import >= 1);

    const dupId = inspectPackImports('fx_dup_id', { manifestPath });
    assert.equal(dupId.ok, false);
    assert.deepEqual(dupId.duplicateEntryIds, ['dup_x']);
    assert.ok(dupId.violations.some((v) => v.code === 'duplicate_entry_id'));

    const missingId = inspectPackImports('fx_missing_id', { manifestPath });
    assert.equal(missingId.ok, false);
    assert.deepEqual(missingId.missingEntryIdIndices, [0]);
    assert.ok(missingId.violations.some((v) => v.code === 'missing_entry_id'));

    const mismatch = inspectPackImports('fx_mismatch_id', { manifestPath });
    assert.equal(mismatch.ok, false);
    assert.ok(mismatch.violations.some((v) => v.code === 'descriptor_import_failed'));

    // Exact match only (partial prefix rejected) and disabled pack rejected.
    assert.equal(inspectPackImports('fx_cle', { manifestPath }).reason, 'unknown_or_disabled_pack');
    assert.equal(inspectPackImports('fx_disabled', { manifestPath }).reason, 'unknown_or_disabled_pack');
    assert.equal(inspectPackImports('no_such_pack', { manifestPath }).reason, 'unknown_or_disabled_pack');
  });
});

test('source digest excludes self-reference and artifacts, and descriptorMetrics.json schema/drift checks fail strictly', () => {
  withTempDir('t22-pack-imports-metrics-', (tmp) => {
    const { packsDir, manifestPath } = buildFixtureTree(tmp);
    const { summary: s1, payload: valid } = stampValidCleanMetrics(tmp, packsDir);

    assert.equal(s1.ok, true);
    assert.ok(s1.excludedFiles.some((f) => f.path === 'descriptorMetrics.json' && f.reason === 'self_reference'));

    // Editing descriptorMetrics.json or adding unimported dist/hidden artifacts does not change sourceDigest.
    writeFiles(path.join(packsDir, 'fx_clean'), {
      'dist/bundle.js': 'export const dead = 1;\n',
      '.cache/tmp.json': '{}',
      'la07_routing_manifest.json': '{}',
    });
    fs.writeFileSync(path.join(packsDir, 'fx_clean/descriptorMetrics.json'), JSON.stringify(valid), 'utf8');
    const s2 = computePackSourceSummary(
      { packId: 'fx_clean', resolvedUrl: pathToFileURL(path.join(packsDir, 'fx_clean/index.js')).href },
      { repoRoot: tmp, packsRoot: packsDir }
    );
    assert.equal(s2.sourceDigest, s1.sourceDigest);

    const okRes = inspectPackImports('fx_clean', { manifestPath, requireMetrics: true });
    assert.equal(okRes.ok, true);
    assert.equal(okRes.descriptorMetrics.status, 'valid');

    // Absent descriptorMetrics.json passes without --require-metrics, fails with it.
    const absentOk = inspectPackImports('fx_override', { manifestPath });
    assert.equal(absentOk.ok, true);
    assert.equal(absentOk.descriptorMetrics.status, 'absent');
    const absentFail = inspectPackImports('fx_override', { manifestPath, requireMetrics: true });
    assert.equal(absentFail.ok, false);
    assert.equal(absentFail.descriptorMetrics.status, 'missing');
    assert.ok(typeof absentFail.descriptorMetrics.expectedDigests?.ov_alpha === 'string');

    // Explicit --metrics-file failures (schema, dangerous key, unsorted, duplicate, missing/extra row, drift).
    const writeBad = (name, text) => {
      const p = path.join(tmp, name);
      fs.writeFileSync(p, text, 'utf8');
      return inspectPackImports('fx_clean', { manifestPath, metricsFile: p });
    };

    assert.ok(writeBad('bad_json.json', '{not json').descriptorMetrics.errors.some((e) => e.code === 'invalid_metrics_json'));
    assert.ok(
      writeBad('bad_ver.json', JSON.stringify({ ...valid, version: 2 })).descriptorMetrics.errors.some(
        (e) => e.code === 'invalid_metrics_version'
      )
    );
    assert.ok(
      writeBad('bad_pack.json', JSON.stringify({ ...valid, packId: 'other' })).descriptorMetrics.errors.some(
        (e) => e.code === 'metrics_pack_id_mismatch'
      )
    );
    assert.ok(
      writeBad('extra_key.json', JSON.stringify({ ...valid, extra: 1 })).descriptorMetrics.errors.some(
        (e) => e.code === 'unexpected_metrics_key'
      )
    );
    assert.ok(
      writeBad('proto.json', '{"version":1,"packId":"fx_clean","rows":[],"__proto__":{"polluted":true}}').descriptorMetrics.errors.some(
        (e) => e.code === 'dangerous_key'
      )
    );
    assert.ok(
      writeBad('unsorted.json', JSON.stringify({ ...valid, rows: [valid.rows[1], valid.rows[0]] })).descriptorMetrics.errors.some(
        (e) => e.code === 'unsorted_metrics_rows'
      )
    );
    assert.ok(
      writeBad('dup_row.json', JSON.stringify({ ...valid, rows: [valid.rows[0], valid.rows[0]] })).descriptorMetrics.errors.some(
        (e) => e.code === 'duplicate_metrics_row_id'
      )
    );
    assert.ok(
      writeBad('missing_row.json', JSON.stringify({ ...valid, rows: [valid.rows[0]] })).descriptorMetrics.missingIds.includes('fx_beta')
    );
    assert.ok(
      writeBad(
        'extra_row.json',
        JSON.stringify({
          ...valid,
          rows: [...valid.rows, { id: 'fx_gamma', inputDigest: '0'.repeat(64), metrics: {} }],
        })
      ).descriptorMetrics.extraIds.includes('fx_gamma')
    );
    assert.ok(
      writeBad(
        'drift_verts.json',
        JSON.stringify({
          ...valid,
          rows: [
            { ...valid.rows[0], metrics: { ...valid.rows[0].metrics, declaredVertices: 999 } },
            valid.rows[1],
          ],
        })
      ).descriptorMetrics.errors.some((e) => e.code === 'metrics_drift')
    );

    // Modifying a source spec invalidates inputDigest -> stale.
    fs.writeFileSync(path.join(packsDir, 'fx_clean/specs.js'), 'export const IDS = ["fx_alpha", "fx_beta"]; // changed\n', 'utf8');
    const stale = inspectPackImports('fx_clean', { manifestPath, requireMetrics: true });
    assert.equal(stale.ok, false);
    assert.equal(stale.descriptorMetrics.status, 'stale');
    assert.deepEqual(stale.descriptorMetrics.staleIds, ['fx_alpha', 'fx_beta']);
  });
});

test('explicit --measure runs dual-LOD separately for base and final overrides without touching buildVisual by default', () => {
  withTempDir('t22-pack-imports-measure-', (tmp) => {
    const { packsDir, manifestPath } = buildFixtureTree(tmp);

    // Without --measure, buildVisual is never invoked.
    const plain = inspectPackImports('fx_no_build_on_plain', { manifestPath });
    assert.equal(plain.ok, true);
    assert.equal(plain.measured, false);
    // With --measure, the throwing buildVisual fails cleanly.
    const boom = inspectPackImports('fx_no_build_on_plain', { manifestPath, measure: true });
    assert.equal(boom.ok, false);
    assert.ok(boom.violations.some((v) => v.code === 'measure_build_failed'));

    // Async buildVisual and throwing dispose fail cleanly.
    assert.ok(inspectPackImports('fx_async_build', { manifestPath, measure: true }).violations.some((v) => v.code === 'measure_build_failed'));
    assert.ok(inspectPackImports('fx_dispose_throw', { manifestPath, measure: true }).violations.some((v) => v.code === 'measure_build_failed'));

    // Override pack: descriptor diff without --measure, separate base/final with --measure.
    const ovPlain = inspectPackImports('fx_override', { manifestPath });
    assert.equal(ovPlain.ok, true);
    assert.equal(ovPlain.overrideSummary.overriddenCount, 1);
    const ovAlphaPlain = ovPlain.entries.find((e) => e.id === 'ov_alpha');
    assert.equal(ovAlphaPlain.overridden, true);
    assert.equal(ovAlphaPlain.overrideSource, 'budgetVariant');
    assert.equal(ovAlphaPlain.overrideDiff.buildVisualChanged, true);
    assert.ok(ovAlphaPlain.overrideDiff.changedFields.includes('bounds'));
    assert.ok(ovAlphaPlain.overrideDiff.changedFields.includes('craftTier'));

    const ovMeas = inspectPackImports('fx_override', { manifestPath, measure: true });
    assert.equal(ovMeas.ok, true);
    const ovAlpha = ovMeas.entries.find((e) => e.id === 'ov_alpha');
    assert.equal(ovAlpha.measurement.measuredFrom, 'base');
    assert.ok(ovAlpha.measurement.overrideDiff.lod0.buildHashChanged);
    assert.ok(ovAlpha.measurement.overrideDiff.lod0.boundsDelta > 0.05);
    assert.equal(ovAlpha.measurement.base.lods['0'].disposed, true);
    assert.equal(ovAlpha.measurement.final.lods['0'].disposed, true);
    // suggestedDescriptorMetrics uses base bounds (size 2 -> height 0.2), NOT final override (size 4 -> height 0.4).
    const suggestedAlpha = ovMeas.suggestedDescriptorMetrics.rows.find((r) => r.id === 'ov_alpha');
    assert.equal(suggestedAlpha.metrics.bounds.max.y, 0.2);

    // Writing suggestedDescriptorMetrics validates cleanly with --measure.
    const goodPath = path.join(tmp, 'ov_good.json');
    fs.writeFileSync(goodPath, JSON.stringify(ovMeas.suggestedDescriptorMetrics, null, 2), 'utf8');
    assert.equal(inspectPackImports('fx_override', { manifestPath, measure: true, metricsFile: goodPath }).ok, true);

    // Substituting final override bounds into descriptorMetrics.json is rejected even without --measure.
    const badOverrideMetrics = structuredClone(ovMeas.suggestedDescriptorMetrics);
    badOverrideMetrics.rows[0].metrics.bounds = ovAlpha.measurement.final.lods['0'].bounds;
    const badPath = path.join(tmp, 'ov_bad_bounds.json');
    fs.writeFileSync(badPath, JSON.stringify(badOverrideMetrics, null, 2), 'utf8');
    const badRes = inspectPackImports('fx_override', { manifestPath, metricsFile: badPath });
    assert.equal(badRes.ok, false);
    assert.ok(badRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift' && e.id === 'ov_alpha'));

    // Tampered lod0.vertexCount caught by --measure.
    const badVerts = structuredClone(ovMeas.suggestedDescriptorMetrics);
    badVerts.rows[0].metrics.lod0.vertexCount = 12345;
    const badVertsPath = path.join(tmp, 'ov_bad_verts.json');
    fs.writeFileSync(badVertsPath, JSON.stringify(badVerts, null, 2), 'utf8');
    const badVertsRes = inspectPackImports('fx_override', { manifestPath, measure: true, metricsFile: badVertsPath });
    assert.equal(badVertsRes.ok, false);
    assert.ok(badVertsRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift' && e.path === 'lod0.vertexCount'));

    // --id filter measures only selected entry and rejects unknown ID.
    const filtered = inspectPackImports('fx_override', { manifestPath, measure: true, ids: ['ov_alpha'] });
    assert.equal(filtered.ok, true);
    assert.equal(filtered.measureSummary.selectedEntries, 1);
    assert.equal(filtered.measureSummary.filteredById, true);
    assert.equal(filtered.entries.find((e) => e.id === 'ov_beta').measurement, null);
    assert.ok(
      inspectPackImports('fx_override', { manifestPath, measure: true, ids: ['no_such_id'] }).violations.some(
        (v) => v.code === 'unknown_entry_id'
      )
    );

    // Secondary module_entries override detection when budgetVariant is absent.
    const modOv = inspectPackImports('fx_mod_entries_ov', { manifestPath });
    assert.equal(modOv.entries[0].overrideSource, 'module_entries');
    assert.equal(modOv.entries[0].overridden, true);

    // object3D.lod0 / object3D.lod1 and userData.voxelStats are extracted cleanly without leaking LOD0 into LOD1.
    const objLod = inspectPackImports('fx_obj3d_lod', { manifestPath, measure: true });
    assert.equal(objLod.ok, true);
    const ol = objLod.entries[0].measurement.final;
    assert.equal(ol.lods['0'].stats.vertexCount, 24);
    assert.equal(ol.lods['0'].stats.distinctColors, 5);
    assert.equal(ol.lods['1'].stats.vertexCount, 10);
    assert.equal(ol.lods['1'].stats.solidVoxels, null);
    assert.notEqual(ol.lods['0'].buildHash, ol.lods['1'].buildHash);

    // Read-only guarantee: pack directory file list unchanged after --pack and --measure.
    const beforeFiles = fs.readdirSync(path.join(packsDir, 'fx_override')).sort();
    inspectPackImports('fx_override', { manifestPath, measure: true });
    const afterFiles = fs.readdirSync(path.join(packsDir, 'fx_override')).sort();
    assert.deepEqual(afterFiles, beforeFiles);
  });
});

test('real repository pack smoke checks and text formatter hygiene', () => {
  const originalMesh = VoxelCraftGrid.prototype.meshWithBakedAO;

  // Target Y pack: verify invariant probe/measurement behavior before and after Wave 2 migration.
  const yRes = runCli([
    '--pack',
    'pack_c11_mh_mid_tier_forged_arsenal',
    '--measure',
    '--id',
    'c11_mhg_woodsplitter_tusk_greatsword',
    '--json',
  ]);
  const yBody = parseCliJson(yRes);
  const yPack = yBody.packs[0];
  assert.equal(yRes.status, yBody.ok ? 0 : 1);
  assert.equal(yPack.isolated, true);
  assert.equal(yPack.cold, true);
  assert.equal(yPack.probeRestored, true);
  assert.equal(yPack.countsComplete, true);
  assert.equal(yPack.counts.register, 0);
  assert.equal(yPack.counts.load, 0);
  assert.ok(Number.isInteger(yPack.counts.import) && yPack.counts.import >= 0);
  if (yPack.counts.import > 0) {
    assert.equal(yPack.ok, false);
    assert.ok(yPack.violations.some((v) => v.code === 'exceeded_import_limit'));
  }
  assert.equal(yPack.sourceSummary.ok, true);
  assert.match(yPack.sourceSummary.sourceDigest, /^[0-9a-f]{64}$/);
  assert.ok(yPack.sourceSummary.fileCount >= 26);
  assert.equal(yPack.overrideSummary.overriddenCount, 32);
  const gs = yPack.entries.find((e) => e.id === 'c11_mhg_woodsplitter_tusk_greatsword');
  assert.equal(gs.measurement.measuredFrom, 'base');
  assert.equal(gs.measurement.base.lods['0'].stats.vertexCount, 2260);
  assert.ok(
    gs.measurement.base.lods['1'].stats.vertexCount > 0 && gs.measurement.base.lods['1'].stats.vertexCount !== 2260
  );
  assert.equal(gs.measurement.final.lods['0'].stats.vertexCount, 11332);
  assert.equal(gs.measurement.base.lods['0'].disposed, true);
  assert.equal(gs.measurement.final.lods['0'].disposed, true);
  assert.equal(gs.measurement.overrideDiff.lod0.buildHashChanged, true);

  // Target X pack: 0 import/register; whether pre-fix (throws in load after calls) or post-fix (0 calls), probe restores cleanly.
  const xRes = inspectPackImports('pack_c10_farmlands_pastures_and_fences');
  assert.equal(xRes.isolated, true);
  assert.equal(xRes.cold, true);
  assert.equal(xRes.probeRestored, true);
  assert.equal(xRes.counts.import, 0);
  assert.equal(xRes.counts.register, 0);
  assert.ok(Number.isInteger(xRes.counts.load) && xRes.counts.load >= 0);
  if (!xRes.phases.load.ok) {
    assert.equal(xRes.ok, false);
    assert.ok(xRes.counts.load > 0);
    assert.ok(typeof xRes.phases.load.error === 'string' && xRes.phases.load.error.length > 0);
  } else {
    assert.equal(xRes.counts.load, 0);
  }

  // Enabled real expansion pack passes cold three-phase check with zero eager meshes; unknown packs stay rejected.
  const expRes = inspectPackImports('pack_fauna_creature_families_expansion');
  assert.equal(expRes.ok, true);
  assert.equal(expRes.isolated, true);
  assert.equal(expRes.cold, true);
  assert.equal(expRes.probeRestored, true);
  assert.deepEqual(expRes.counts, { import: 0, register: 0, load: 0, total: 0 });
  const unknownRealRes = inspectPackImports('pack_nonexistent_disabled_probe');
  assert.equal(unknownRealRes.ok, false);
  assert.equal(unknownRealRes.reason, 'unknown_or_disabled_pack');

  // Formatter output contains no spaced middle-dot or emoji.
  const text = formatPackImportsReport(yBody);
  assert.equal(/\s\u00b7|\u00b7\s/.test(text), false);
  assert.equal(/(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u.test(text), false);
  assert.match(text, /pack_c11_mh_mid_tier_forged_arsenal/);

  assert.equal(VoxelCraftGrid.prototype.meshWithBakedAO, originalMesh);
});
