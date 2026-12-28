/**
 * @file tests/turn22-complex-probe.test.js
 * Turn 22 WP-22K (A8): verifies separation of CX metadata inventory,
 * explicit 3-LOD module build probe, and whole-site/independent-review admission,
 * plus exact CLI filtering, strict rejections, stale evidence, and failure release.
 * Uses small synthetic fixtures and at most one targeted real module (never all 22).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import studies from '../docs/voxel_v3/complex_studies.json' with { type: 'json' };
import { readComplexPlan } from '../src/world/architecture/ComplexPlan.js';
import { PrototypeLibrary, reviewComplexCompatibility } from '../src/world/complex/PrototypeLibrary.js';
import { SpatialWorld } from '../src/physics/SpatialWorld.js';
import { createSpatialEvidence } from '../src/app/SpatialEvidence.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../src/core/VoxelCraftKernel.js';
import { computeCanonicalStateHash } from '../src/network/WireProtocol.js';
import { inspectPlans } from '../scripts/engineering/check-complex-plans.mjs';

const CLI = resolve('scripts/engineering/check-complex-plans.mjs');
const KERNEL_URL = pathToFileURL(resolve('src/core/VoxelCraftKernel.js')).href;
const FLAT_SAMPLE = () => ({ heightM: 0, waterY: null, material: 'cobble' });
const sha = (value) => createHash('sha256').update(value).digest('hex');

function makeSmallRoomPlan(planId = 'tiny_study', modules = null, groups = null, streets = null, revision = 1) {
  return {
    version: 1,
    id: planId,
    revision,
    modules: modules ?? [{ id: 'room_a', interfaceId: 'bay', sizeM: [4, 3, 4] }],
    groups: groups ?? [{ id: 'front', atM: [0, 0, 0], repeat: [1, 1, 1], choices: ['room_a'], turn: 0 }],
    streets: streets ?? [{ group: 'front', index: [0, 0, 0], port: 'street' }],
  };
}

function makeRoomEntry(opts = {}) {
  const {
    id = 'cx_tiny_study_room_a',
    planId = 'tiny_study',
    revision = 1,
    moduleId = 'room_a',
    interfaceId = 'bay',
    sizeM = [4, 3, 4],
    portals = [{ face: '+Z', centerM: [0, 1.35, 2], widthM: 1.6, heightM: 2.2, role: 'street' }],
    voxelSizes = [0.1, 0.2, 0.25],
    floorHeightM = 0.2,
    blockDoorLods = [],
    blockInteriorBehindLods = [],
    omitInspectGridLods = [],
    inspectTag = 'root',
    duplicateInspectLods = [],
    mutateAfterInspectLods = [],
    secondMaterialLods = [],
    swapMaterialLods = {},
    throwOnLods = [],
    throwOnIsSolidLods = [],
    throwOnDisposeLods = [],
    incompleteDisposeLods = [],
    omitDisposeLods = [],
    tamperSolidStatsLods = [],
    tamperVsStatsLods = [],
    overrideVoxelSize = false,
    onBuild = null,
    onDispose = null,
  } = opts;

  const complexMeta = Object.freeze({
    planId,
    revision,
    moduleId,
    interfaceId,
    sizeM: Object.freeze([...sizeM]),
    portals: Object.freeze(portals.map((p) => Object.freeze({ ...p, centerM: Object.freeze([...p.centerM]) }))),
    walkSurfaces: Object.freeze(['stone_floor']),
  });

  return Object.freeze({
    id,
    name: id,
    pack: 'pack_test_complex',
    category: 'complex_prototype',
    groundOffsetY: 0,
    complexMeta,
    build(options = {}) {
      const lod = options?.lodLevel ?? options?.lod ?? 0;
      onBuild?.(lod);
      if (throwOnLods.includes(lod)) {
        throw new Error(`injected_build_failure_lod_${lod}`);
      }
      const vs = voxelSizes[lod];
      const dx = Math.max(2, Math.round(sizeM[0] / vs));
      const dy = Math.max(2, Math.round(sizeM[1] / vs));
      const dz = Math.max(2, Math.round(sizeM[2] / vs));
      const primaryMat = swapMaterialLods[lod] ?? 'matte_voxel';
      const mats = secondMaterialLods.includes(lod) ? [primaryMat, 'metallic_forged'] : [primaryMat];
      const g = new VoxelCraftGrid(dx, dy, dz, { voxelSizeMeters: Math.min(0.25, vs), materialKeys: mats });
      if (overrideVoxelSize) g.voxelSizeMeters = vs;

      const wallT = Math.max(1, Math.round(0.4 / vs));
      const floorT = Math.max(1, Math.round(floorHeightM / vs));
      g.box(0, 0, 0, dx - 1, floorT - 1, dz - 1, 0x808080, primaryMat);
      g.box(0, dy - 1, 0, dx - 1, dy - 1, dz - 1, 0x707070, primaryMat);
      g.box(0, floorT, 0, wallT - 1, dy - 2, dz - 1, 0x909090, primaryMat);
      g.box(dx - wallT, floorT, 0, dx - 1, dy - 2, dz - 1, 0x909090, primaryMat);
      g.box(0, floorT, 0, dx - 1, dy - 2, wallT - 1, 0x909090, primaryMat);
      g.box(0, floorT, dz - wallT, dx - 1, dy - 2, dz - 1, 0x909090, primaryMat);

      if (secondMaterialLods.includes(lod)) {
        g.set(wallT, floorT, wallT, 0xd0a040, 'metallic_forged');
      }

      const cx = Math.floor(dx / 2);
      const cz = Math.floor(dz / 2);
      if (!blockDoorLods.includes(lod)) {
        for (const p of portals) {
          const half = Math.max(2, Math.floor((p.widthM * 0.5) / vs));
          const doorTop = dy - 2;
          if (p.face === '+Z') {
            g.clearBox(cx - half, floorT, dz - wallT, cx + half - 1, doorTop, dz - 1);
            if (blockInteriorBehindLods.includes(lod)) {
              const stepIn = Math.max(1, Math.ceil(0.3 / vs));
              g.box(1, floorT, Math.max(1, dz - 1 - stepIn - 1), dx - 2, doorTop, dz - 1 - stepIn, 0x555555, primaryMat);
            }
          } else if (p.face === '-Z') {
            g.clearBox(cx - half, floorT, 0, cx + half - 1, doorTop, wallT - 1);
          } else if (p.face === '+X') {
            g.clearBox(dx - wallT, floorT, cz - half, dx - 1, doorTop, cz + half - 1);
          } else if (p.face === '-X') {
            g.clearBox(0, floorT, cz - half, wallT - 1, doorTop, cz + half - 1);
          }
        }
      }

      let inspectTarget = g;
      if (throwOnIsSolidLods.includes(lod)) {
        inspectTarget = {
          dimX: g.dimX,
          dimY: g.dimY,
          dimZ: g.dimZ,
          voxelSizeMeters: g.voxelSizeMeters,
          isSolid() { throw new Error('injected_is_solid_throw'); },
        };
      }

      if (!omitInspectGridLods.includes(lod)) {
        const tag = typeof inspectTag === 'function' ? inspectTag(lod) : inspectTag;
        options.inspectGrid?.(inspectTarget, tag);
        if (duplicateInspectLods.includes(lod)) {
          options.inspectGrid?.(inspectTarget, tag);
        }
      }
      if (mutateAfterInspectLods.includes(lod)) {
        g.set(cx, floorT, cz, 0xff0000, primaryMat);
      }

      const baseHandle = buildCraftAssetHandle(id, g, { lodLevel: 0 });
      const stats = {
        ...baseHandle.stats,
        ...(tamperSolidStatsLods.includes(lod) ? { solidVoxels: baseHandle.stats.solidVoxels + 1 } : {}),
        ...(tamperVsStatsLods.includes(lod) ? { voxelSizeMeters: 0.1 } : {}),
      };
      let disposed = false;
      const handle = {
        assetId: id,
        craftTier: baseHandle.craftTier,
        object3D: baseHandle.object3D,
        bounds: baseHandle.bounds,
        stats,
        complexMeta,
        kineticParts: [],
        get disposed() { return disposed; },
        isDisposed() { return disposed; },
        dispose() {
          onDispose?.(lod);
          baseHandle.dispose();
          if (throwOnDisposeLods.includes(lod)) {
            throw new Error(`injected_dispose_throw_lod_${lod}`);
          }
          if (!incompleteDisposeLods.includes(lod)) {
            disposed = true;
          }
        },
      };
      if (omitDisposeLods.includes(lod)) {
        delete handle.dispose;
      }
      return handle;
    },
  });
}

function runCliWithFixture(t, plans, entriesSource, cliArgs) {
  const dir = mkdtempSync(join(tmpdir(), 'turn22-cx-probe-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const planPath = join(dir, 'plans.json');
  const fixturePath = join(dir, 'fixture.mjs');
  const loaderPath = join(dir, 'loader.mjs');
  const registerPath = join(dir, 'register.mjs');
  const logPath = join(dir, 'build-log.json');

  writeFileSync(planPath, JSON.stringify(plans, null, 2));
  writeFileSync(logPath, '[]');
  writeFileSync(fixturePath, `
import { readFileSync, writeFileSync } from 'node:fs';
import { VoxelCraftGrid, buildCraftAssetHandle } from ${JSON.stringify(KERNEL_URL)};
const LOG_PATH = ${JSON.stringify(logPath)};
function recordBuild(id, lod) {
  const rows = JSON.parse(readFileSync(LOG_PATH, 'utf8'));
  rows.push({ id, lod });
  writeFileSync(LOG_PATH, JSON.stringify(rows));
}
${entriesSource}
export default COMPLEX_PROTOTYPE_ENTRIES;
`);
  writeFileSync(loaderPath, `
export async function resolve(specifier, context, nextResolve) {
  if (specifier.endsWith('complex_prototypes/index.js')) {
    return { url: ${JSON.stringify(pathToFileURL(fixturePath).href)}, shortCircuit: true };
  }
  return nextResolve(specifier, context);
}
`);
  writeFileSync(registerPath, `
import { register } from 'node:module';
register(${JSON.stringify(pathToFileURL(loaderPath).href)});
`);

  const run = spawnSync(
    process.execPath,
    ['--import', pathToFileURL(registerPath).href, CLI, '--file', planPath, ...cliArgs],
    { encoding: 'utf8' },
  );
  const buildLog = JSON.parse(readFileSync(logPath, 'utf8'));
  return { run, json: run.stdout.trim() ? JSON.parse(run.stdout) : null, buildLog };
}

const SHARED_ROOM_BUILDER_SRC = `
function makeBoxRoom({
  id, planId, moduleId, interfaceId = 'bay', sizeM = [4, 3, 4],
  portals = [{ face: '+Z', centerM: [0, 1.35, 2], widthM: 1.6, heightM: 2.2, role: 'street' }],
  floorHeightM = 0.2,
  omitGrid = false,
  blockDoor = false,
  dualChannel = false,
  throwDispose = false,
  omitDispose = false,
  voxelSizes = [0.1, 0.2, 0.25],
  overrideVs = false,
  inspectTag = 'root',
}) {
  const complexMeta = Object.freeze({
    planId, revision: 1, moduleId, interfaceId, sizeM, portals, walkSurfaces: ['stone_floor'],
  });
  return Object.freeze({
    id, name: id, pack: 'pack_test', category: 'complex_prototype', groundOffsetY: 0, complexMeta,
    build(options = {}) {
      const lod = options?.lodLevel ?? options?.lod ?? 0;
      recordBuild(id, lod);
      const vs = voxelSizes[lod];
      const dx = Math.round(sizeM[0] / vs);
      const dy = Math.round(sizeM[1] / vs);
      const dz = Math.round(sizeM[2] / vs);
      const mats = dualChannel ? ['matte_voxel', 'metallic_forged'] : ['matte_voxel'];
      const g = new VoxelCraftGrid(dx, dy, dz, { voxelSizeMeters: Math.min(0.25, vs), materialKeys: mats });
      if (overrideVs) g.voxelSizeMeters = vs;
      const wallT = Math.max(1, Math.round(0.4 / vs));
      const floorT = Math.max(1, Math.round(floorHeightM / vs));
      g.box(0, 0, 0, dx - 1, floorT - 1, dz - 1, 0x808080, 'matte_voxel');
      g.box(0, dy - 1, 0, dx - 1, dy - 1, dz - 1, 0x707070, 'matte_voxel');
      g.box(0, floorT, 0, wallT - 1, dy - 2, dz - 1, 0x909090, 'matte_voxel');
      g.box(dx - wallT, floorT, 0, dx - 1, dy - 2, dz - 1, 0x909090, 'matte_voxel');
      g.box(0, floorT, 0, dx - 1, dy - 2, wallT - 1, 0x909090, 'matte_voxel');
      g.box(0, floorT, dz - wallT, dx - 1, dy - 2, dz - 1, 0x909090, 'matte_voxel');
      if (dualChannel) g.set(wallT, floorT, wallT, 0xd0a040, 'metallic_forged');
      const cx = Math.floor(dx / 2);
      const cz = Math.floor(dz / 2);
      if (!blockDoor) {
        for (const p of portals) {
          const half = Math.max(2, Math.floor((p.widthM * 0.5) / vs));
          const top = dy - 2;
          if (p.face === '+Z') g.clearBox(cx - half, floorT, dz - wallT, cx + half - 1, top, dz - 1);
          if (p.face === '-Z') g.clearBox(cx - half, floorT, 0, cx + half - 1, top, wallT - 1);
          if (p.face === '+X') g.clearBox(dx - wallT, floorT, cz - half, dx - 1, top, cz + half - 1);
          if (p.face === '-X') g.clearBox(0, floorT, cz - half, wallT - 1, top, cz + half - 1);
        }
      }
      if (!omitGrid) options.inspectGrid?.(g, inspectTag);
      const h = buildCraftAssetHandle(id, g, { lodLevel: 0 });
      h.complexMeta = complexMeta;
      h.kineticParts = [];
      if (omitDispose) {
        delete h.dispose;
      } else if (throwDispose) {
        const orig = h.dispose.bind(h);
        h.dispose = () => { orig(); throw new Error('dispose_boom'); };
      }
      return h;
    },
  });
}
`;

test('CLI preserves legacy and metadata-only modes and rejects invalid, ambiguous, duplicate, or unknown filters', (t) => {
  const legacy = spawnSync(process.execPath, [CLI], { encoding: 'utf8' });
  assert.equal(legacy.status, 0, legacy.stderr);
  assert.deepEqual(JSON.parse(legacy.stdout), inspectPlans(studies));

  const meta = spawnSync(process.execPath, [CLI, '--prototypes'], { encoding: 'utf8' });
  assert.equal(meta.status, 0, meta.stderr);
  const metaJson = JSON.parse(meta.stdout);
  assert.equal(metaJson.mode, 'read_only_inventory');
  assert.equal(metaJson.totalEntries, 22);
  assert.equal(metaJson.builtCount, 0);
  assert.equal(metaJson.wholeSite.status, 'unverified');
  assert.equal(metaJson.independentReview.status, 'unverified');
  assert.equal(metaJson.admission.ok, false);

  const metaStrict = spawnSync(process.execPath, [CLI, '--prototypes', '--strict'], { encoding: 'utf8' });
  assert.equal(metaStrict.status, 1);

  const metaSingle = spawnSync(process.execPath, [CLI, '--prototypes', '--plan', 'courtyard_hotel', '--module', 'lobby'], { encoding: 'utf8' });
  assert.equal(metaSingle.status, 0, metaSingle.stderr);
  const metaSingleJson = JSON.parse(metaSingle.stdout);
  assert.equal(metaSingleJson.builtCount, 0);
  assert.equal(metaSingleJson.plans.length, 1);
  assert.equal(metaSingleJson.plans[0].entries.length, 1);
  assert.equal(metaSingleJson.plans[0].entries[0].moduleId, 'lobby');
  assert.equal(metaSingleJson.plans[0].entries[0].built, false);

  const badArgCases = [
    [['--build'], 'build_requires_prototypes'],
    [['--plan', 'courtyard_hotel'], 'filter_requires_prototypes'],
    [['--prototypes', '--build', '--module', 'stair'], 'module_filter_requires_plan'],
    [['--prototypes', '--plan', 'courtyard_hotel', '--plan', 'palace_precinct'], 'duplicate_flag'],
    [['--prototypes', '--plan', 'courtyard_hotel', '--module', 'lobby', '--module', 'stair'], 'duplicate_flag'],
    [['--prototypes', '--plan', ''], 'empty_filter'],
    [['--prototypes', '--plan', '  '], 'empty_filter'],
    [['--prototypes', '--plan', 'courtyard_hotel', '--module', 'cx_courtyard_hotel_stair.js'], 'invalid_filter_id'],
    [['--prototypes', '--plan', 'courtyard_hotel', '--module', 'stair*'], 'invalid_filter_id'],
    [['--prototypes', '--plan', 'CourtyardHotel'], 'invalid_filter_id'],
    [['--prototypes', '--unknown-flag'], 'invalid_arguments'],
    [['--prototypes', 'extra_positional'], 'invalid_arguments'],
  ];
  for (const [args, expectedError] of badArgCases) {
    const res = spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8' });
    assert.equal(res.status, 2, `expected exit 2 for ${args.join(' ')}, got ${res.status}: ${res.stdout}`);
    assert.equal(JSON.parse(res.stdout).error, expectedError, args.join(' '));
  }

  const unknownPlan = spawnSync(process.execPath, [CLI, '--prototypes', '--build', '--plan', 'no_such_plan'], { encoding: 'utf8' });
  assert.equal(unknownPlan.status, 1);
  const upJson = JSON.parse(unknownPlan.stdout);
  assert.equal(upJson.reason, 'unknown_plan');
  assert.equal(upJson.selection.matchedPlans, 0);
  assert.equal(upJson.admission.ok, false);

  const unknownMod = spawnSync(process.execPath, [CLI, '--prototypes', '--build', '--plan', 'courtyard_hotel', '--module', 'no_such_mod'], { encoding: 'utf8' });
  assert.equal(unknownMod.status, 1);
  assert.equal(JSON.parse(unknownMod.stdout).reason, 'unknown_module');

  const entryIdAsMod = spawnSync(process.execPath, [CLI, '--prototypes', '--build', '--plan', 'courtyard_hotel', '--module', 'cx_courtyard_hotel_stair'], { encoding: 'utf8' });
  assert.equal(entryIdAsMod.status, 1);
  assert.equal(JSON.parse(entryIdAsMod.stdout).reason, 'unknown_module');

  const dir = mkdtempSync(join(tmpdir(), 'turn22-cx-badfile-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const emptyPath = join(dir, 'empty.json');
  writeFileSync(emptyPath, '[]');
  const emptyRes = spawnSync(process.execPath, [CLI, '--prototypes', '--build', '--file', emptyPath], { encoding: 'utf8' });
  assert.equal(emptyRes.status, 2);
  assert.equal(JSON.parse(emptyRes.stdout).error, 'invalid_plan_spec');

  const missingRes = spawnSync(process.execPath, [CLI, '--prototypes', '--file', join(dir, 'missing.json')], { encoding: 'utf8' });
  assert.equal(missingRes.status, 2);
  assert.equal(JSON.parse(missingRes.stdout).error, 'invalid_plan_file');
});

test('single-module --prototypes --build verifies only selected module 3 LODs, leaves admission unverified, and enforces --strict', (t) => {
  const plan = makeSmallRoomPlan(
    'tiny_study',
    [
      { id: 'room_clean', interfaceId: 'bay', sizeM: [4, 3, 4] },
      { id: 'room_broken', interfaceId: 'bay', sizeM: [4, 3, 4] },
    ],
    [{ id: 'row', atM: [0, 0, 0], repeat: [1, 1, 1], choices: ['room_clean', 'room_broken'], turn: 0 }],
    [{ group: 'row', index: [0, 0, 0], port: 'street' }],
  );
  const src = `
${SHARED_ROOM_BUILDER_SRC}
export const COMPLEX_PROTOTYPE_ENTRIES = Object.freeze([
  makeBoxRoom({ id: 'cx_tiny_study_room_clean', planId: 'tiny_study', moduleId: 'room_clean' }),
  makeBoxRoom({ id: 'cx_tiny_study_room_broken', planId: 'tiny_study', moduleId: 'room_broken', omitGrid: true }),
]);
`;
  const { run, json, buildLog } = runCliWithFixture(t, [plan], src, [
    '--prototypes', '--build', '--plan', 'tiny_study', '--module', 'room_clean',
  ]);
  assert.equal(run.status, 0, run.stdout + run.stderr);
  assert.equal(json.mode, 'prototype_build_probe');
  assert.equal(json.ok, true);
  assert.equal(json.probeStatus, 'passed');
  assert.equal(json.scope, 'module');
  assert.equal(json.builtCountAfter, 0);
  assert.equal(json.libraryDisposed, true);
  assert.equal(json.release.status, 'passed');
  assert.equal(json.release.activeGeometriesAfter, 0);
  assert.equal(json.release.activeGridsAfter, 0);

  // Only room_clean was built across LOD 0, 1, 2; room_broken was never built
  assert.deepEqual(buildLog, [
    { id: 'cx_tiny_study_room_clean', lod: 0 },
    { id: 'cx_tiny_study_room_clean', lod: 1 },
    { id: 'cx_tiny_study_room_clean', lod: 2 },
  ]);

  const p = json.plans[0];
  assert.deepEqual(p.selection.unselectedModules, ['room_broken']);
  assert.equal(p.entries.length, 1);
  assert.equal(p.wholeSite.status, 'unverified');
  assert.equal(p.wholeSite.executed, false);
  assert.equal(p.wholeSite.reason, 'not_run_in_single_module_scope');
  assert.equal(p.independentReview.status, 'unverified');
  assert.equal(p.admission.ok, false);
  assert.equal(p.admission.status, 'unverified');
  assert.equal(json.admission.ok, false);

  const e = p.entries[0];
  assert.equal(e.buildStatus, 'passed');
  assert.equal(e.channels.singleChannelAllLods, true);
  assert.equal(e.channels.consistentAcrossLods, true);
  assert.equal(e.channels.channel, 'opaque_voxel');
  assert.equal(e.connectivity.status, 'passed');
  assert.equal(e.connectivity.consistentAcrossLods, true);
  assert.equal(e.budget.source, 'observed');
  assert.ok(e.budget.totalVertices > 0);
  assert.ok(e.budget.totalTriangles > 0);
  assert.ok(e.budget.totalBufferBytes > 0);
  assert.equal(e.release.status, 'passed');
  assert.equal(e.release.ownedGeometriesCreated, 3);
  assert.equal(e.release.ownedGeometriesDisposed, 3);
  assert.equal(e.release.cacheReleased, true);
  assert.equal(e.addressProbe.executed, true);
  assert.equal(e.addressProbe.terrainSupplied, false);
  assert.equal(e.addressProbe.spatialSupplied, false);
  assert.equal(e.addressProbe.internalStatus, 'passed');
  assert.deepEqual(e.lods.map((l) => l.dimensions.expectedVoxelSizeMeters), [0.1, 0.2, 0.25]);
  assert.deepEqual(e.lods.map((l) => l.dimensions.expectedGridDims), [[40, 30, 40], [20, 15, 20], [16, 12, 16]]);
  assert.deepEqual(e.lods.map((l) => l.dimensions.gridDims), [[40, 30, 40], [20, 15, 20], [16, 12, 16]]);
  assert.ok(e.lods.every((l) => l.inspectGridCalls === 1 && l.inspectGridTags[0] === 'root'));
  assert.ok(e.lods.every((l) => l.release.handleDisposed === true && l.budget.ownedGeometryBytes > 0));

  // Same single-module command with --strict fails because wholeSite and independentReview are unverified
  const strictRes = runCliWithFixture(t, [plan], src, [
    '--prototypes', '--build', '--strict', '--plan', 'tiny_study', '--module', 'room_clean',
  ]);
  assert.equal(strictRes.run.status, 1);
  assert.equal(strictRes.json.ok, false);
  assert.equal(strictRes.json.probeStatus, 'passed');
  assert.equal(strictRes.json.admission.ok, false);
});

test('missing grid, blocked door, and dual-channel match metadata, fail --build, and release all caches', (t) => {
  const plan = makeSmallRoomPlan(
    'defect_study',
    [
      { id: 'no_grid', interfaceId: 'bay', sizeM: [4, 3, 4] },
      { id: 'blocked_door', interfaceId: 'bay', sizeM: [4, 3, 4] },
      { id: 'dual_chan', interfaceId: 'bay', sizeM: [4, 3, 4] },
      { id: 'missing_entry', interfaceId: 'bay', sizeM: [4, 3, 4] },
    ],
    [{ id: 'row', atM: [0, 0, 0], repeat: [1, 1, 1], choices: ['no_grid', 'blocked_door', 'dual_chan', 'missing_entry'], turn: 0 }],
    [{ group: 'row', index: [0, 0, 0], port: 'street' }],
  );
  const src = `
${SHARED_ROOM_BUILDER_SRC}
export const COMPLEX_PROTOTYPE_ENTRIES = Object.freeze([
  makeBoxRoom({ id: 'cx_defect_no_grid', planId: 'defect_study', moduleId: 'no_grid', omitGrid: true }),
  makeBoxRoom({ id: 'cx_defect_blocked', planId: 'defect_study', moduleId: 'blocked_door', blockDoor: true }),
  makeBoxRoom({ id: 'cx_defect_dual', planId: 'defect_study', moduleId: 'dual_chan', dualChannel: true }),
]);
`;

  // Metadata matches no_grid, blocked_door, dual_chan without building
  const meta = runCliWithFixture(t, [plan], src, ['--prototypes', '--plan', 'defect_study', '--module', 'blocked_door']);
  assert.equal(meta.run.status, 0);
  assert.equal(meta.json.builtCount, 0);
  assert.equal(meta.json.plans[0].entries[0].matched, true);
  assert.deepEqual(meta.buildLog, []);

  // Missing grid -> unverified -> exit 1, 3 geometries created & disposed
  const ng = runCliWithFixture(t, [plan], src, ['--prototypes', '--build', '--plan', 'defect_study', '--module', 'no_grid']);
  assert.equal(ng.run.status, 1);
  assert.equal(ng.json.probeStatus, 'unverified');
  assert.ok(ng.json.plans[0].entries[0].findings.every((f) => f.code === 'missing_grid'));
  assert.equal(ng.json.plans[0].entries[0].release.ownedGeometriesDisposed, 3);
  assert.equal(ng.json.builtCountAfter, 0);
  assert.equal(ng.json.release.status, 'passed');

  // Blocked door across all 3 LODs -> failed -> exit 1, 3 geometries created & disposed
  const bd = runCliWithFixture(t, [plan], src, ['--prototypes', '--build', '--plan', 'defect_study', '--module', 'blocked_door']);
  assert.equal(bd.run.status, 1);
  assert.equal(bd.json.probeStatus, 'failed');
  assert.equal(bd.json.plans[0].entries[0].findings.filter((f) => f.code === 'portal_blocked').length, 3);
  assert.equal(bd.json.plans[0].entries[0].release.ownedGeometriesDisposed, 3);
  assert.equal(bd.json.builtCountAfter, 0);
  assert.equal(bd.json.release.activeGeometriesAfter, 0);

  // Dual channel -> multi_channel_lod -> unverified -> exit 1
  const dc = runCliWithFixture(t, [plan], src, ['--prototypes', '--build', '--plan', 'defect_study', '--module', 'dual_chan']);
  assert.equal(dc.run.status, 1);
  assert.equal(dc.json.probeStatus, 'unverified');
  assert.equal(dc.json.plans[0].entries[0].findings.filter((f) => f.code === 'multi_channel_lod').length, 3);
  assert.equal(dc.json.plans[0].entries[0].channels.singleChannelAllLods, false);
  assert.equal(dc.json.builtCountAfter, 0);

  // Missing entry in barrel -> exit 1, connectivity is not falsely passed
  const me = runCliWithFixture(t, [plan], src, ['--prototypes', '--build', '--plan', 'defect_study', '--module', 'missing_entry']);
  assert.equal(me.run.status, 1);
  assert.equal(me.json.plans[0].entries[0].matched, false);
  assert.notEqual(me.json.plans[0].entries[0].connectivity.status, 'passed');
  assert.equal(me.json.builtCountAfter, 0);
});

test('PrototypeLibrary enforces inspectGrid contract, 0.10/0.20/0.25 tiers, portal stance, and cross-LOD consistency', (t) => {
  const plan = readComplexPlan(makeSmallRoomPlan());
  const runCase = (entryOpts, buildOpts = {}) => {
    const lib = new PrototypeLibrary({ entries: [makeRoomEntry(entryOpts)] });
    t.after(() => lib.dispose());
    return { lib, rep: lib.buildModule(plan, 'room_a', buildOpts) };
  };

  // Wrong inspectGrid tag (e.g. lod0)
  const wrongTag = runCase({ inspectTag: (lod) => `lod${lod}` });
  assert.equal(wrongTag.rep.ok, false);
  assert.equal(wrongTag.rep.findings.filter((f) => f.code === 'unexpected_grid_tag').length, 3);
  assert.ok(wrongTag.rep.lods.every((l) => l.hasGrid === true));

  // Duplicate inspectGrid call
  const dupCall = runCase({ duplicateInspectLods: [1] });
  assert.equal(dupCall.rep.ok, false);
  assert.ok(dupCall.rep.findings.some((f) => f.code === 'duplicate_grid_inspection' && f.lod === 1));

  // Grid mutated after inspectGrid callback
  const mutated = runCase({ mutateAfterInspectLods: [0] });
  assert.equal(mutated.rep.ok, false);
  assert.ok(mutated.rep.findings.some((f) => f.code === 'grid_mutated_after_inspect' && f.lod === 0));

  // LOD2 reusing LOD0 voxel size (0.10 instead of 0.25)
  const reusedNear = runCase({ voxelSizes: [0.1, 0.2, 0.1] });
  assert.equal(reusedNear.rep.ok, false);
  assert.ok(reusedNear.rep.findings.some((f) => f.code === 'lod_voxel_size_mismatch' && f.lod === 2));

  // LOD2 overridden to 0.40 m -> kernel clamp + tier mismatch + step exceeds capsule max
  const clamp04 = runCase({ voxelSizes: [0.1, 0.2, 0.4], overrideVoxelSize: true });
  assert.equal(clamp04.rep.ok, false);
  assert.ok(clamp04.rep.findings.some((f) => f.code === 'voxel_size_exceeds_kernel_clamp' && f.lod === 2));
  assert.ok(clamp04.rep.findings.some((f) => f.code === 'lod_voxel_size_mismatch' && f.lod === 2));
  assert.ok(clamp04.rep.findings.some((f) => f.code === 'voxel_step_exceeds_capsule_max' && f.lod === 2));

  // Mesh stats disagree with inspected grid
  const badSolid = runCase({ tamperSolidStatsLods: [2] });
  assert.ok(badSolid.rep.findings.some((f) => f.code === 'mesh_grid_solid_mismatch' && f.lod === 2));
  const badVs = runCase({ tamperVsStatsLods: [2] });
  assert.ok(badVs.rep.findings.some((f) => f.code === 'mesh_grid_voxel_size_mismatch' && f.lod === 2));

  // Non-divisible sizeM ([2.1, 3, 2.1] is not divisible by 0.20 or 0.25)
  const oddPlan = readComplexPlan(makeSmallRoomPlan('odd_study', [{ id: 'room_a', interfaceId: 'bay', sizeM: [2.1, 3, 2.1] }]));
  const oddLib = new PrototypeLibrary({ entries: [makeRoomEntry({ planId: 'odd_study', sizeM: [2.1, 3, 2.1], portals: [] })] });
  t.after(() => oddLib.dispose());
  const oddRep = oddLib.buildModule(oddPlan, 'room_a');
  assert.ok(oddRep.findings.some((f) => f.code === 'grid_size_not_divisible'));

  // Open doorway face but blocked right behind -> portal_no_stance
  const noStance = runCase({ blockInteriorBehindLods: [0, 1, 2] }, { cacheFailed: false });
  assert.equal(noStance.rep.ok, false);
  assert.ok(noStance.rep.findings.some((f) => f.code === 'portal_no_stance'));
  assert.equal(noStance.lib.builtCount, 0);
  assert.equal(noStance.lib.activeGeometryCount, 0);
  assert.equal(noStance.lib.activeGridCount, 0);

  // Cross-LOD walkability difference (door open on LOD0/1, blocked on LOD2)
  const crossLod = runCase({ blockDoorLods: [2] });
  assert.ok(crossLod.rep.findings.some((f) => f.code === 'lod_walkability_mismatch' && f.lod === 2));
  assert.ok(crossLod.rep.findings.some((f) => f.code === 'portal_blocked' && f.lod === 2));

  // Cross-LOD channel mismatch (LOD0 opaque_voxel, LOD2 metallic_forged)
  const crossChan = runCase({ swapMaterialLods: { 2: 'metallic_forged' } });
  assert.ok(crossChan.rep.findings.some((f) => f.code === 'lod_channel_mismatch' && f.lod === 2));

  // Vertical cap seal (-Y) and upper cross-cell portal (centerM[1] === sizeM[1]) do not falsely trigger portal_blocked
  const capPlan = readComplexPlan(makeSmallRoomPlan('cap_study'));
  const capLib = new PrototypeLibrary({
    entries: [makeRoomEntry({
      planId: 'cap_study',
      portals: [
        { face: '-Y', centerM: [0, 0, 0], widthM: 1.6, heightM: 0.4, role: 'tower_cap_seal' },
        { face: '-Z', centerM: [0, 3, -2], widthM: 1.6, heightM: 2.0, role: 'upper_terrace' },
      ],
      blockDoorLods: [0, 1, 2],
    })],
  });
  t.after(() => capLib.dispose());
  const capRep = capLib.buildModule(capPlan, 'room_a');
  assert.equal(capRep.ok, true, JSON.stringify(capRep.findings));
});

test('over-step profile check invalidates cache cleanly and plan-level CLI seam probes catch high_step', (t) => {
  const plan = readComplexPlan(makeSmallRoomPlan());
  const lib = new PrototypeLibrary({ entries: [makeRoomEntry()] });
  t.after(() => lib.dispose());

  const okRep = lib.buildModule(plan, 'room_a', { profile: { radiusM: 0.3, heightM: 1.75, maxStepM: 0.3 } });
  assert.equal(okRep.ok, true);
  assert.equal(lib.activeGeometryCount, 3);

  const oldGeos = [0, 1, 2].map((l) => lib.getGeometry('tiny_study', 1, 'room_a', l));
  let oldDisposed = 0;
  for (const g of oldGeos) g.addEventListener('dispose', () => { oldDisposed += 1; });

  // Tighter maxStepM=0.20 rejects 0.25m LOD2 without stale cache hit, disposing prior 3 geometries
  const stepRep = lib.buildModule(plan, 'room_a', { profile: { radiusM: 0.3, heightM: 1.75, maxStepM: 0.2 } });
  assert.equal(stepRep.ok, false);
  assert.equal(stepRep.status, 'unverified');
  assert.ok(stepRep.findings.some((f) => f.code === 'voxel_step_exceeds_capsule_max' && f.lod === 2));
  assert.ok(!stepRep.findings.some((f) => f.code === 'voxel_size_exceeds_kernel_clamp'));
  assert.equal(oldDisposed, 3);
  assert.equal(lib.activeGeometryCount, 3);
  lib.releaseModule('tiny_study', 1, 'room_a');
  assert.equal(lib.activeGeometryCount, 0);

  // Two-module plan seam probe: clean aligned floors vs high_step (0.6m rise > 0.30m)
  const seamPlan = makeSmallRoomPlan(
    'seam_study',
    [
      { id: 'west_bay', interfaceId: 'west', sizeM: [4, 3, 4] },
      { id: 'east_bay', interfaceId: 'east', sizeM: [4, 3, 4] },
    ],
    [
      { id: 'west', atM: [0, 0, 0], repeat: [1, 1, 1], choices: ['west_bay'], turn: 0 },
      { id: 'east', atM: [4, 0, 0], repeat: [1, 1, 1], choices: ['east_bay'], turn: 0 },
    ],
    [{ group: 'west', index: [0, 0, 0], port: 'street' }],
  );
  const makeSeamSrc = (eastFloorM) => `
${SHARED_ROOM_BUILDER_SRC}
export const COMPLEX_PROTOTYPE_ENTRIES = Object.freeze([
  makeBoxRoom({
    id: 'cx_seam_west', planId: 'seam_study', moduleId: 'west_bay', interfaceId: 'west',
    floorHeightM: 0.2,
    portals: [
      { face: '+Z', centerM: [0, 1.35, 2], widthM: 1.6, heightM: 2.2, role: 'street' },
      { face: '+X', centerM: [2, 1.35, 0], widthM: 1.6, heightM: 2.2, role: 'hall_link' },
    ],
  }),
  makeBoxRoom({
    id: 'cx_seam_east', planId: 'seam_study', moduleId: 'east_bay', interfaceId: 'east',
    floorHeightM: ${eastFloorM},
    portals: [
      { face: '-X', centerM: [-2, 1.5, 0], widthM: 1.6, heightM: 2.0, role: 'hall_link' },
    ],
  }),
]);
`;

  const aligned = runCliWithFixture(t, [seamPlan], makeSeamSrc(0.2), ['--prototypes', '--build', '--plan', 'seam_study']);
  assert.equal(aligned.run.status, 0, aligned.run.stdout + aligned.run.stderr);
  assert.equal(aligned.json.plans[0].addressProbes.count, 1);
  assert.equal(aligned.json.plans[0].addressProbes.seamStatus, 'passed');
  assert.equal(aligned.json.plans[0].wholeSite.status, 'unverified');
  assert.equal(aligned.json.plans[0].admission.ok, false);
  assert.equal(aligned.json.builtCountAfter, 0);
  assert.equal(aligned.json.release.status, 'passed');

  const alignedStrict = runCliWithFixture(t, [seamPlan], makeSeamSrc(0.2), ['--prototypes', '--build', '--strict', '--plan', 'seam_study']);
  assert.equal(alignedStrict.run.status, 1);
  assert.equal(alignedStrict.json.ok, false);
  assert.equal(alignedStrict.json.probeStatus, 'passed');
  assert.equal(alignedStrict.json.admission.ok, false);

  // Over-step 0.6m vertical drop at seam blocks the capsule seam stance -> missing_portal_sample (unverified) -> exit 1
  const highStep = runCliWithFixture(t, [seamPlan], makeSeamSrc(0.8), ['--prototypes', '--build', '--plan', 'seam_study']);
  assert.equal(highStep.run.status, 1);
  assert.equal(highStep.json.plans[0].addressProbes.seamStatus, 'unverified');
  assert.ok(highStep.json.plans[0].addressProbes.probes[0].findings.some((f) => f.code === 'missing_portal_sample'));
  assert.equal(highStep.json.plans[0].wholeSite.status, 'unverified');
  assert.equal(highStep.json.builtCountAfter, 0);
  assert.equal(highStep.json.release.status, 'passed');
});

test('stale measurements, stale reviews, self-reported receipts, forged booleans, and stale spatial revisions are rejected', async (t) => {
  const digestV1 = sha('room-v1');
  const digestV2 = sha('room-v2');
  const spec = makeSmallRoomPlan();
  const plan = readComplexPlan(spec);
  const planDigest = computeCanonicalStateHash(plan);

  const lib = new PrototypeLibrary({ entries: [makeRoomEntry()], digests: { cx_tiny_study_room_a: digestV1 } });
  t.after(() => lib.dispose());
  const builtV1 = lib.buildModule(plan, 'room_a');
  assert.equal(builtV1.ok, true);

  const validReview = {
    status: 'passed',
    siteId: 's1',
    planId: plan.id,
    revision: plan.revision,
    planDigest,
    reviewDigest: sha('rev:' + planDigest + ':' + digestV1),
    reviewer: 'auditor_a',
    author: 'author_b',
    digests: { room_a: [digestV1, digestV1, digestV1] },
    findings: [],
  };
  assert.equal(reviewComplexCompatibility({
    mode: 'restore', plan, siteId: 's1', world: { generatorVersion: 1 }, review: validReview, prototypeLibrary: lib,
  }).ok, true);

  // Stale measurement digest against library v2
  const libV2 = new PrototypeLibrary({ entries: [makeRoomEntry()], digests: { cx_tiny_study_room_a: digestV2 } });
  t.after(() => libV2.dispose());
  const staleMeas = reviewComplexCompatibility({
    mode: 'restore', plan, siteId: 's1', world: { generatorVersion: 1 },
    review: validReview, prototypeLibrary: libV2, measurements: new Map([['room_a', builtV1]]),
  });
  assert.equal(staleMeas.ok, false);
  assert.ok(staleMeas.gaps.some((g) => g.reason === 'stale_measurement'));

  // Stale measurement revision/planId
  const wrongRevMeas = reviewComplexCompatibility({
    mode: 'restore', plan, siteId: 's1', world: { generatorVersion: 1 },
    review: validReview, prototypeLibrary: lib, measurements: { room_a: { ...builtV1, revision: 99 } },
  });
  assert.equal(wrongRevMeas.ok, false);
  assert.ok(wrongRevMeas.gaps.some((g) => g.reason === 'stale_measurement'));

  // Mutated plan with same revision invalidates planDigest
  const mutatedSpec = structuredClone(spec);
  mutatedSpec.groups[0].atM = [4, 0, 0];
  const mutatedPlan = readComplexPlan(mutatedSpec);
  const mutatedRes = reviewComplexCompatibility({
    mode: 'restore', plan: mutatedPlan, siteId: 's1', world: { generatorVersion: 1 },
    review: validReview, prototypeLibrary: lib,
  });
  assert.equal(mutatedRes.ok, false);
  assert.ok(mutatedRes.gaps.some((g) => g.detail === 'review_plan_or_site_mismatch'));

  // Self-reported review is rejected
  const selfRep = reviewComplexCompatibility({
    mode: 'restore', plan, siteId: 's1', world: { generatorVersion: 1 },
    review: { ...validReview, selfReported: true }, prototypeLibrary: lib,
  });
  assert.equal(selfRep.ok, false);
  assert.ok(selfRep.gaps.some((g) => g.detail === 'self_reported_passed'));

  // Forged boolean review and accessor review are rejected
  const forged = reviewComplexCompatibility({
    mode: 'restore', plan, siteId: 's1', world: { generatorVersion: 1 },
    review: true, prototypeLibrary: lib,
  });
  assert.equal(forged.ok, false);
  assert.ok(forged.gaps.some((g) => g.reason === 'invalid_review'));

  let getterRan = false;
  const getterReview = { ...validReview };
  Object.defineProperty(getterReview, 'status', {
    enumerable: true,
    get() { getterRan = true; return 'passed'; },
  });
  const getterRes = reviewComplexCompatibility({
    mode: 'restore', plan, siteId: 's1', world: { generatorVersion: 1 },
    review: getterReview, prototypeLibrary: lib,
  });
  assert.equal(getterRan, false);
  assert.equal(getterRes.ok, false);
  assert.ok(getterRes.gaps.some((g) => g.reason === 'invalid_review'));

  // Digest change in buildModule evicts and disposes prior geometry cache
  let evictedCount = 0;
  for (const l of [0, 1, 2]) {
    lib.getGeometry(plan.id, plan.revision, 'room_a', l).addEventListener('dispose', () => { evictedCount += 1; });
  }
  lib.buildModule(plan, 'room_a', { digest: digestV2 });
  assert.equal(evictedCount, 3);
  assert.equal(lib.activeGeometryCount, 3);

  // Stale spatial revision mid-probe
  const spatialWorld = new SpatialWorld();
  const baseEvidence = createSpatialEvidence({ spatialWorld });
  t.after(() => baseEvidence.dispose());
  const shiftingEvidence = {
    getRevision: () => baseEvidence.getRevision(),
    createSweepProbe(placement) {
      const entry = baseEvidence.createSweepProbe(placement);
      baseEvidence.invalidate('obstacle_moved');
      return entry;
    },
  };
  const addrRes = lib.measureAddress({
    plan, siteId: 's1', seed: 1, group: 'front', index: [0, 0, 0],
    sample: FLAT_SAMPLE, spatialEvidence: shiftingEvidence,
  });
  assert.equal(addrRes.ok, false);
  assert.equal(addrRes.status, 'unverified');
  assert.ok(addrRes.findings.some((f) => f.code === 'spatial_revision_changed'));

  // Disposed library rejects subsequent operations
  lib.dispose();
  assert.equal(lib.activeGeometryCount, 0);
  assert.equal((await lib.load()).reason, 'disposed');
  assert.equal(lib.buildModule(plan, 'room_a').reason, 'disposed');
  assert.equal(lib.measureAddress({ plan, group: 'front', index: [0, 0, 0] }).reason, 'disposed');
  assert.equal(lib.toRenderLibrary(plan).findings[0].code, 'disposed');
});

test('failure paths dispose handles, catch dispose failures, and drop partial caches when cacheFailed is false', (t) => {
  const plan = readComplexPlan(makeSmallRoomPlan());

  // Throwing isSolid during inspectGrid still disposes returned handle
  const disposedLods = [];
  const solidErrLib = new PrototypeLibrary({
    entries: [makeRoomEntry({
      throwOnIsSolidLods: [1],
      onDispose: (lod) => disposedLods.push(lod),
    })],
  });
  t.after(() => solidErrLib.dispose());
  const solidErrRep = solidErrLib.buildModule(plan, 'room_a', { cacheFailed: false });
  assert.equal(solidErrRep.ok, false);
  assert.equal(solidErrRep.cached, false);
  assert.deepEqual(disposedLods, [0, 1, 2]);
  assert.ok(solidErrRep.lods[1].findings.some((f) => f.code === 'invalid_grid'));
  assert.equal(solidErrLib.builtCount, 0);
  assert.equal(solidErrLib.activeGeometryCount, 0);
  assert.equal(solidErrLib.activeGridCount, 0);

  // Throw on LOD2 after LOD0/1 built -> LOD0/1 geometries disposed when cacheFailed is false
  const partialLib = new PrototypeLibrary({ entries: [makeRoomEntry({ throwOnLods: [2] })] });
  t.after(() => partialLib.dispose());
  const partialRep = partialLib.buildModule(plan, 'room_a', { cacheFailed: false });
  assert.equal(partialRep.ok, false);
  assert.equal(partialRep.lods[0].ownedGeometryCreated, true);
  assert.equal(partialRep.lods[1].ownedGeometryCreated, true);
  assert.ok(partialRep.lods[2].findings.some((f) => f.code === 'build_threw'));
  assert.equal(partialLib.builtCount, 0);
  assert.equal(partialLib.activeGeometryCount, 0);
  assert.equal(partialLib.activeGridCount, 0);

  // Incomplete dispose (isDisposed stays false)
  const incLib = new PrototypeLibrary({ entries: [makeRoomEntry({ incompleteDisposeLods: [0] })] });
  t.after(() => incLib.dispose());
  const incRep = incLib.buildModule(plan, 'room_a');
  assert.equal(incRep.ok, false);
  assert.equal(incRep.lods[0].handleDisposed, false);
  assert.ok(incRep.lods[0].findings.some((f) => f.code === 'dispose_incomplete'));

  // CLI reports release.status === 'failed' when handle.dispose throws or is missing
  const throwDisposeSrc = `
${SHARED_ROOM_BUILDER_SRC}
export const COMPLEX_PROTOTYPE_ENTRIES = Object.freeze([
  makeBoxRoom({ id: 'cx_tiny_study_room_a', planId: 'tiny_study', moduleId: 'room_a', throwDispose: true }),
]);
`;
  const td = runCliWithFixture(t, [makeSmallRoomPlan()], throwDisposeSrc, [
    '--prototypes', '--build', '--plan', 'tiny_study', '--module', 'room_a',
  ]);
  assert.equal(td.run.status, 1);
  assert.equal(td.json.release.status, 'failed');
  assert.equal(td.json.release.allHandlesDisposed, false);
  assert.equal(td.json.builtCountAfter, 0);
  assert.equal(td.json.release.activeGeometriesAfter, 0);

  const omitDisposeSrc = `
${SHARED_ROOM_BUILDER_SRC}
export const COMPLEX_PROTOTYPE_ENTRIES = Object.freeze([
  makeBoxRoom({ id: 'cx_tiny_study_room_a', planId: 'tiny_study', moduleId: 'room_a', omitDispose: true }),
]);
`;
  const od = runCliWithFixture(t, [makeSmallRoomPlan()], omitDisposeSrc, [
    '--prototypes', '--build', '--plan', 'tiny_study', '--module', 'room_a',
  ]);
  assert.equal(od.run.status, 1);
  assert.equal(od.json.release.status, 'failed');
  assert.ok(od.json.plans[0].entries[0].findings.some((f) => f.code === 'missing_dispose'));
  assert.equal(od.json.builtCountAfter, 0);
});

test('targeted single real module (palace_precinct/wall) enforces filter isolation, 32x16x16 LOD2 expectation, and clean release', () => {
  const run = spawnSync(
    process.execPath,
    [CLI, '--prototypes', '--build', '--plan', 'palace_precinct', '--module', 'wall'],
    { encoding: 'utf8' },
  );
  const json = JSON.parse(run.stdout);
  assert.equal(run.status, json.ok ? 0 : 1, run.stderr);
  assert.equal(json.mode, 'prototype_build_probe');
  assert.equal(json.scope, 'module');
  assert.equal(json.plans.length, 1);
  assert.equal(json.plans[0].entries.length, 1);
  assert.equal(json.plans[0].selection.unselectedModules.length, 10);
  assert.equal(json.wholeSite.status, 'unverified');
  assert.equal(json.admission.ok, false);
  assert.equal(json.release.status, 'passed');
  assert.equal(json.builtCountAfter, 0);
  assert.equal(json.release.activeGeometriesAfter, 0);
  assert.equal(json.libraryDisposed, true);

  const entry = json.plans[0].entries[0];
  const lod2 = entry.lods[2];
  assert.equal(entry.moduleId, 'wall');
  assert.deepEqual(lod2.dimensions.expectedGridDims, [32, 16, 16]);
  assert.equal(lod2.dimensions.expectedVoxelSizeMeters, 0.25);
  assert.equal(entry.release.status, 'passed');
  if (lod2.dimensions.voxelSizeMeters > 0.25) {
    assert.equal(json.ok, false);
    assert.ok(lod2.findings.some((f) => f.code === 'voxel_size_exceeds_kernel_clamp'));
    assert.ok(lod2.findings.some((f) => f.code === 'lod_voxel_size_mismatch'));
    assert.ok(lod2.findings.some((f) => f.code === 'voxel_step_exceeds_capsule_max'));
  } else {
    assert.deepEqual(lod2.dimensions.gridDims, [32, 16, 16]);
    assert.ok(!lod2.findings.some((f) => f.code === 'voxel_size_exceeds_kernel_clamp'));
  }
});

test('measureAddress pairs +X/-X seams using spanM[1] (Z) and +Z/-Z seams using spanM[0] (X) with spanV filtering', (t) => {
  // 1. +X/-X (pair.axis === 0) placed at Z = -6 (spanZ = [-8, -4], completely disjoint from spanY = [0, 3]).
  // Before the Turn 22AK fix, reading pair.spanM[0] (Y) clipped [-6.8, -5.2] against [0, 3] and dropped the seam.
  const makeXSeamPlan = (planId, zOffset, yOffset = 0) => readComplexPlan(makeSmallRoomPlan(
    planId,
    [
      { id: 'west_bay', interfaceId: 'west', sizeM: [4, 3, 4] },
      { id: 'east_bay', interfaceId: 'east', sizeM: [4, 3, 4] },
    ],
    [
      { id: 'west', atM: [0, yOffset, zOffset], repeat: [1, 1, 1], choices: ['west_bay'], turn: 0 },
      { id: 'east', atM: [4, yOffset, zOffset], repeat: [1, 1, 1], choices: ['east_bay'], turn: 0 },
    ],
    [{ group: 'west', index: [0, 0, 0], port: 'street' }],
  ));

  for (const [planId, zOffset] of [['x_seam_neg_z', -6], ['x_seam_pos_z', 8]]) {
    const plan = makeXSeamPlan(planId, zOffset);
    const alignedLib = new PrototypeLibrary({
      entries: [
        makeRoomEntry({
          id: `cx_${planId}_west`,
          planId,
          moduleId: 'west_bay',
          interfaceId: 'west',
          floorHeightM: 0.2,
          portals: [
            { face: '+Z', centerM: [0, 1.35, 2], widthM: 1.6, heightM: 2.2, role: 'street' },
            { face: '+X', centerM: [2, 1.35, 0], widthM: 1.6, heightM: 2.2, role: 'hall_link' },
          ],
        }),
        makeRoomEntry({
          id: `cx_${planId}_east`,
          planId,
          moduleId: 'east_bay',
          interfaceId: 'east',
          floorHeightM: 0.2,
          portals: [
            { face: '-X', centerM: [-2, 1.35, 0], widthM: 1.6, heightM: 2.2, role: 'hall_link' },
            { face: '+Z', centerM: [0, 1.35, 2], widthM: 1.6, heightM: 2.2, role: 'east_alcove' },
          ],
        }),
      ],
    });
    t.after(() => alignedLib.dispose());
    const aligned = alignedLib.measureAddress({
      plan,
      siteId: `site_${planId}`,
      seed: 1,
      group: 'west',
      index: [0, 0, 0],
      neighbors: [{ group: 'east', index: [0, 0, 0] }],
      sample: FLAT_SAMPLE,
    });
    assert.equal(aligned.ok, true, `${planId} aligned failed: ${JSON.stringify(aligned.findings)}`);
    assert.equal(aligned.travel?.status, 'passed', `${planId} travel status`);
    assert.equal(aligned.travel?.proofs?.length, 1, `${planId} must pair and prove 1 seam portal across +X/-X`);

    // Misaligned floor rise (0.8m vs 0.2m) at Z = -6 / +8 must be caught at the seam, not silently skipped.
    const stepLib = new PrototypeLibrary({
      entries: [
        makeRoomEntry({
          id: `cx_${planId}_west_step`,
          planId,
          moduleId: 'west_bay',
          interfaceId: 'west',
          floorHeightM: 0.2,
          portals: [
            { face: '+Z', centerM: [0, 1.35, 2], widthM: 1.6, heightM: 2.2, role: 'street' },
            { face: '+X', centerM: [2, 1.35, 0], widthM: 1.6, heightM: 2.2, role: 'hall_link' },
          ],
        }),
        makeRoomEntry({
          id: `cx_${planId}_east_step`,
          planId,
          moduleId: 'east_bay',
          interfaceId: 'east',
          floorHeightM: 0.8,
          portals: [
            { face: '-X', centerM: [-2, 1.5, 0], widthM: 1.6, heightM: 2.0, role: 'hall_link' },
          ],
        }),
      ],
    });
    t.after(() => stepLib.dispose());
    const stepped = stepLib.measureAddress({
      plan,
      siteId: `site_${planId}_step`,
      seed: 1,
      group: 'west',
      index: [0, 0, 0],
      neighbors: [{ group: 'east', index: [0, 0, 0] }],
      sample: FLAT_SAMPLE,
    });
    assert.equal(stepped.ok, false, `${planId} high step must not pass`);
    assert.ok(
      stepped.findings.some((f) => f.code === 'missing_portal_sample' || f.code === 'high_step'),
      `${planId} high step must report seam finding: ${JSON.stringify(stepped.findings)}`,
    );
  }

  // 2. +Z/-Z (pair.axis === 2) placed at X = -6 (spanX = [-8, -4], disjoint from spanY = [0, 3]).
  const zPlan = readComplexPlan(makeSmallRoomPlan(
    'z_seam_neg_x',
    [
      { id: 'north_bay', interfaceId: 'north', sizeM: [4, 3, 4] },
      { id: 'south_bay', interfaceId: 'south', sizeM: [4, 3, 4] },
    ],
    [
      { id: 'north', atM: [-6, 0, 0], repeat: [1, 1, 1], choices: ['north_bay'], turn: 0 },
      { id: 'south', atM: [-6, 0, 4], repeat: [1, 1, 1], choices: ['south_bay'], turn: 0 },
    ],
    [{ group: 'south', index: [0, 0, 0], port: 'street' }],
  ));
  const zLib = new PrototypeLibrary({
    entries: [
      makeRoomEntry({
        id: 'cx_z_seam_north',
        planId: 'z_seam_neg_x',
        moduleId: 'north_bay',
        interfaceId: 'north',
        floorHeightM: 0.2,
        portals: [
          { face: '+Z', centerM: [0, 1.35, 2], widthM: 1.6, heightM: 2.2, role: 'hall_link' },
          { face: '-Z', centerM: [0, 1.35, -2], widthM: 1.6, heightM: 2.2, role: 'rear_alcove' },
        ],
      }),
      makeRoomEntry({
        id: 'cx_z_seam_south',
        planId: 'z_seam_neg_x',
        moduleId: 'south_bay',
        interfaceId: 'south',
        floorHeightM: 0.2,
        portals: [
          { face: '+Z', centerM: [0, 1.35, 2], widthM: 1.6, heightM: 2.2, role: 'street' },
          { face: '-Z', centerM: [0, 1.35, -2], widthM: 1.6, heightM: 2.2, role: 'hall_link' },
        ],
      }),
    ],
  });
  t.after(() => zLib.dispose());
  const zRes = zLib.measureAddress({
    plan: zPlan,
    siteId: 'site_z_seam_neg_x',
    seed: 1,
    group: 'south',
    index: [0, 0, 0],
    neighbors: [{ group: 'north', index: [0, 0, 0] }],
    sample: FLAT_SAMPLE,
  });
  assert.equal(zRes.ok, true, `z_seam_neg_x failed: ${JSON.stringify(zRes.findings)}`);
  assert.equal(zRes.travel?.status, 'passed');
  assert.equal(zRes.travel?.proofs?.length, 1, 'z_seam_neg_x must pair and prove 1 seam portal across +Z/-Z');

  // 3. Elevated +X/-X seam at Y = 4, Z = -6 (spanV = [4, 7], spanU = [-8, -4]) verifies spanV and spanU together.
  const elevPlan = makeXSeamPlan('x_seam_elevated', -6, 4);
  const elevLib = new PrototypeLibrary({
    entries: [
      makeRoomEntry({
        id: 'cx_x_seam_elev_west',
        planId: 'x_seam_elevated',
        moduleId: 'west_bay',
        interfaceId: 'west',
        floorHeightM: 0.2,
        portals: [
          { face: '+Z', centerM: [0, 1.35, 2], widthM: 1.6, heightM: 2.2, role: 'street' },
          { face: '+X', centerM: [2, 1.35, 0], widthM: 1.6, heightM: 2.2, role: 'hall_link' },
        ],
      }),
      makeRoomEntry({
        id: 'cx_x_seam_elev_east',
        planId: 'x_seam_elevated',
        moduleId: 'east_bay',
        interfaceId: 'east',
        floorHeightM: 0.2,
        portals: [
          { face: '-X', centerM: [-2, 1.35, 0], widthM: 1.6, heightM: 2.2, role: 'hall_link' },
          { face: '+Z', centerM: [0, 1.35, 2], widthM: 1.6, heightM: 2.2, role: 'east_alcove' },
        ],
      }),
    ],
  });
  t.after(() => elevLib.dispose());
  const elevRes = elevLib.measureAddress({
    plan: elevPlan,
    siteId: 'site_x_seam_elevated',
    seed: 1,
    group: 'west',
    index: [0, 0, 0],
    neighbors: [{ group: 'east', index: [0, 0, 0] }],
    sample: () => ({ heightM: 4, waterY: null, material: 'cobble' }),
  });
  assert.equal(elevRes.ok, true, `x_seam_elevated failed: ${JSON.stringify(elevRes.findings)}`);
  assert.equal(elevRes.travel?.status, 'passed');
  assert.equal(elevRes.travel?.proofs?.length, 1, 'x_seam_elevated must pair and prove 1 seam portal at Y=4, Z=-6');
});

