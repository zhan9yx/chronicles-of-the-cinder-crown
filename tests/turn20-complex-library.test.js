import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import * as THREE from 'three';
import studies from '../docs/voxel_v3/complex_studies.json' with { type: 'json' };
import { readComplexPlan } from '../src/world/architecture/ComplexPlan.js';
import { createComplexSite } from '../src/world/complex/ComplexSite.js';
import { PrototypeLibrary, reviewComplexCompatibility } from '../src/world/complex/PrototypeLibrary.js';
import { ComplexWorld } from '../src/app/ComplexWorld.js';
import { SpatialWorld, SpatialDomainId } from '../src/physics/SpatialWorld.js';
import { createSpatialEvidence } from '../src/app/SpatialEvidence.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../src/core/VoxelCraftKernel.js';
import { computeCanonicalStateHash } from '../src/network/WireProtocol.js';
import { inspectPlans } from '../scripts/engineering/check-complex-plans.mjs';

const CLI = 'scripts/engineering/check-complex-plans.mjs';
const sha = (value) => createHash('sha256').update(value).digest('hex');
const HOTEL_SPEC = studies[0];
const PALACE_SPEC = studies[1];
const HOTEL_PLAN = readComplexPlan(HOTEL_SPEC);
const PALACE_PLAN = readComplexPlan(PALACE_SPEC);
const FLAT_SAMPLE = () => ({ heightM: 0, waterY: null, material: 'cobble' });

function makeCleanGatehouseFixture(digestHex) {
  const spec = {
    version: 1,
    id: 'test_gate_study',
    revision: 1,
    modules: [{ id: 'gate_bay', interfaceId: 'entry_bay', sizeM: [4, 3, 4] }],
    groups: [{ id: 'front', atM: [0, 0, 0], repeat: [1, 1, 1], choices: ['gate_bay'], turn: 0 }],
    streets: [{ group: 'front', index: [0, 0, 0], port: 'street' }],
  };
  const plan = readComplexPlan(spec);
  const planDigest = computeCanonicalStateHash(plan);

  const entry = Object.freeze({
    id: 'cx_test_gate_study_gate_bay',
    name: 'Test Gate Bay',
    pack: 'pack_test_complex',
    category: 'complex_prototype',
    groundOffsetY: 0,
    complexMeta: Object.freeze({
      planId: 'test_gate_study',
      revision: 1,
      moduleId: 'gate_bay',
      interfaceId: 'entry_bay',
      sizeM: Object.freeze([4, 3, 4]),
      portals: Object.freeze([
        Object.freeze({ face: '+Z', centerM: Object.freeze([0, 1.35, 2]), widthM: 1.5, heightM: 2.2, role: 'street' }),
      ]),
      walkSurfaces: Object.freeze(['stone_floor']),
    }),
    build(options = {}) {
      const lod = options?.lodLevel ?? options?.lod ?? 0;
      const vs = lod === 0 ? 0.1 : lod === 1 ? 0.2 : 0.25;
      const dx = Math.round(4 / vs);
      const dy = Math.round(3 / vs);
      const dz = Math.round(4 / vs);
      const g = new VoxelCraftGrid(dx, dy, dz, { voxelSizeMeters: vs, materialKeys: ['matte_voxel'] });
      const wallT = Math.max(1, Math.round(0.4 / vs));
      const floorT = Math.max(1, Math.round(0.2 / vs));
      // Floor & roof
      g.box(0, 0, 0, dx - 1, floorT - 1, dz - 1, 0x808080, 'matte_voxel');
      g.box(0, dy - 1, 0, dx - 1, dy - 1, dz - 1, 0x707070, 'matte_voxel');
      // Four perimeter walls
      g.box(0, floorT, 0, wallT - 1, dy - 2, dz - 1, 0x909090, 'matte_voxel');
      g.box(dx - wallT, floorT, 0, dx - 1, dy - 2, dz - 1, 0x909090, 'matte_voxel');
      g.box(0, floorT, 0, dx - 1, dy - 2, wallT - 1, 0x909090, 'matte_voxel');
      g.box(0, floorT, dz - wallT, dx - 1, dy - 2, dz - 1, 0x909090, 'matte_voxel');
      // Framed doorway centered on +Z (1.5m wide, leaving wide jambs on both sides)
      const doorHalf = Math.max(2, Math.floor((0.75) / vs));
      const cx = Math.floor(dx / 2);
      const doorTop = dy - 2;
      for (let z = dz - wallT; z < dz; z += 1) {
        for (let y = floorT; y <= doorTop; y += 1) {
          for (let x = cx - doorHalf; x < cx + doorHalf; x += 1) {
            g.clear(x, y, z);
          }
        }
      }
      options.inspectGrid?.(g, 'root');
      const handle = buildCraftAssetHandle('cx_test_gate_study_gate_bay', g, { lodLevel: 0 });
      handle.complexMeta = entry.complexMeta;
      handle.kineticParts = [];
      return handle;
    },
  });

  const review = {
    status: 'passed',
    siteId: 'harbour_gate',
    planId: spec.id,
    revision: spec.revision,
    planDigest,
    reviewDigest: sha('review:' + planDigest + ':' + digestHex),
    reviewer: 'independent_auditor',
    author: 'module_author',
    digests: { gate_bay: [digestHex, digestHex, digestHex] },
    findings: [],
  };

  function measure(site) {
    const cell = site.get('front', [0, 0, 0]);
    const wCell = site.worldCell(cell);
    const vs = 0.1;
    const dx = 40;
    const dy = 30;
    const dz = 40;
    const gutter = 16;
    const ox = wCell.position[0] - 2;
    const oy = wCell.position[1] - vs;
    const oz = wCell.position[2] - 2;
    const wallT = 4;
    const floorT = 2;
    const cx = 20;
    const doorHalf = 7;
    const grid = {
      origin: [ox, oy, oz],
      dimX: dx,
      dimY: dy + 1,
      dimZ: dz + gutter,
      cellM: vs,
      solid(x, y, z) {
        if (y === 0) return true;
        if (z >= dz) return false;
        const ly = y - 1;
        if (ly < floorT) return true;
        if (ly === dy - 1) return true;
        const inDoor = z >= dz - wallT && x >= cx - doorHalf && x < cx + doorHalf && ly <= dy - 2;
        if (inDoor) return false;
        return x < wallT || x >= dx - wallT || z < wallT || z >= dz - wallT;
      },
    };
    const streetAt = [wCell.position[0], wCell.position[1], wCell.position[2] + 2.8];
    const centerAt = [wCell.position[0], wCell.position[1] + 0.2, wCell.position[2]];
    return {
      cells: [cell],
      interiors: [{
        cellId: cell.id,
        grid,
        ports: [
          { port: 'street', at: streetAt },
          { port: 'hearth', at: centerAt },
        ],
      }],
      portals: [],
      targets: [JSON.stringify([cell.id, 'hearth'])],
    };
  }

  return { spec, plan, planDigest, entry, review, measure };
}

test('CLI preserves legacy plans output and --prototypes inventories 22 entries without building', () => {
  const legacyRun = spawnSync(process.execPath, [CLI], { encoding: 'utf8' });
  assert.equal(legacyRun.status, 0, legacyRun.stderr);
  assert.deepEqual(JSON.parse(legacyRun.stdout), inspectPlans(studies));

  const protoRun = spawnSync(process.execPath, [CLI, '--prototypes'], { encoding: 'utf8' });
  assert.equal(protoRun.status, 0, protoRun.stderr);
  const report = JSON.parse(protoRun.stdout);
  assert.equal(report.mode, 'read_only_inventory');
  assert.equal(report.totalEntries, 22);
  assert.equal(report.builtCount, 0);
  assert.deepEqual(report.invalidEntries, []);
  assert.deepEqual(report.duplicates, []);
  assert.deepEqual(report.orphanEntries, []);
  assert.equal(report.plans.length, 2);

  for (const plan of report.plans) {
    assert.equal(plan.requiredModules, 11);
    assert.equal(plan.matchedModules, 11);
    assert.equal(plan.missingModules, 0);
    assert.equal(plan.mismatchedModules, 0);
    assert.equal(plan.duplicateModules, 0);
    assert.equal(plan.builtModules, 0);
    assert.equal(plan.metadataStatus, 'passed');
    assert.equal(plan.status, 'unverified');
    assert.equal(plan.geometry, 'unverified');
    assert.equal(plan.grid, 'unverified');
    assert.equal(plan.compatibility.ok, false);
    assert.equal(plan.compatibility.reason, 'untested');
    assert.ok(plan.entries.every((e) => e.built === false && e.matched === true));
  }

  const strictRun = spawnSync(process.execPath, [CLI, '--prototypes', '--strict'], { encoding: 'utf8' });
  assert.equal(strictRun.status, 1);
});

test('PrototypeLibrary loads lazily, deduplicates concurrent loads, and never calls build on inspect', async (t) => {
  let loadCalls = 0;
  let buildCalls = 0;
  let resolveLoader;
  const fixture = makeCleanGatehouseFixture(sha('lazy'));
  const spyEntry = Object.freeze({
    ...fixture.entry,
    build(opts) {
      buildCalls += 1;
      return fixture.entry.build(opts);
    },
  });
  const lib = new PrototypeLibrary({
    loadEntries() {
      loadCalls += 1;
      return new Promise((resolve) => { resolveLoader = () => resolve([spyEntry]); });
    },
  });
  t.after(() => lib.dispose());

  assert.equal(lib.loaded, false);
  assert.equal(loadCalls, 0);
  assert.equal(lib.inspectPlan(fixture.plan).findings[0].code, 'not_loaded');

  const p1 = lib.load();
  const p2 = lib.load();
  assert.equal(loadCalls, 1);
  resolveLoader();
  const [r1, r2] = await Promise.all([p1, p2]);
  assert.equal(r1.ok, true);
  assert.equal(r2.ok, true);
  assert.equal(lib.loaded, true);

  const inspected = lib.inspectPlan(fixture.plan);
  assert.equal(inspected.metadataStatus, 'passed');
  assert.equal(inspected.status, 'unverified');
  assert.equal(buildCalls, 0);
  assert.equal(lib.builtCount, 0);

  lib.dispose();
  assert.equal(lib.disposed, true);
  assert.equal((await lib.load()).reason, 'disposed');
  assert.equal(lib.getEntry('test_gate_study', 1, 'gate_bay').reason, 'disposed');
  lib.dispose();
});

test('plan-scoped identity isolates hotel and palace stairs and rejects duplicates, mismatches, and accessors', async (t) => {
  const realLib = new PrototypeLibrary();
  t.after(() => realLib.dispose());
  await realLib.load();

  const hotelStair = realLib.getEntry('courtyard_hotel', 1, 'stair');
  const palaceStair = realLib.getEntry('palace_precinct', 1, 'stair');
  assert.equal(hotelStair.ok, true);
  assert.equal(palaceStair.ok, true);
  assert.equal(hotelStair.id, 'cx_courtyard_hotel_stair');
  assert.equal(palaceStair.id, 'cx_palace_precinct_stair');
  assert.notEqual(hotelStair.id, palaceStair.id);
  assert.ok(hotelStair.meta.portals.some((p) => p.face === '+Y'));
  assert.ok(!palaceStair.meta.portals.some((p) => p.face === '+Y'));
  assert.equal(realLib.getEntry('courtyard_hotel', 2, 'stair').reason, 'missing_prototype');

  // Foreign-plan substitution must fail and report foreignCandidates without matching
  const swappedLib = new PrototypeLibrary({ entries: [palaceStair.entry] });
  t.after(() => swappedLib.dispose());
  const swappedHit = swappedLib.getEntry('courtyard_hotel', 1, 'stair');
  assert.equal(swappedHit.ok, false);
  assert.equal(swappedHit.reason, 'missing_prototype');
  assert.equal(swappedHit.findings[0].detail, 'foreign_plan_or_revision_only');
  assert.equal(swappedHit.findings[0].measured.foreignCandidates[0].planId, 'palace_precinct');

  // Duplicate key, interface mismatch, size mismatch, getter-backed complexMeta
  const dupA = { ...hotelStair.entry, id: 'cx_hotel_stair_a' };
  const dupB = { ...hotelStair.entry, id: 'cx_hotel_stair_b' };
  const dupLib = new PrototypeLibrary({ entries: [dupA, dupB] });
  t.after(() => dupLib.dispose());
  assert.equal(dupLib.getEntry('courtyard_hotel', 1, 'stair').reason, 'duplicate_prototype');

  const wrongIface = {
    ...hotelStair.entry,
    complexMeta: { ...hotelStair.meta, interfaceId: 'wrong_iface' },
  };
  const wrongSize = {
    ...hotelStair.entry,
    complexMeta: { ...hotelStair.meta, sizeM: [8, 3, 8] },
  };
  const getterEntry = { id: 'cx_getter', build: () => ({}) };
  Object.defineProperty(getterEntry, 'complexMeta', {
    enumerable: true,
    get() { throw new Error('getter must not execute'); },
  });
  const badLib = new PrototypeLibrary({ entries: [wrongIface, getterEntry] });
  t.after(() => badLib.dispose());
  assert.equal(badLib.inspectPlans([HOTEL_SPEC]).invalidEntries.length, 1);
  assert.equal(badLib.inspectPlan(HOTEL_PLAN).modules.find((m) => m.moduleId === 'stair').findings[0].code, 'interface_mismatch');
  assert.equal(badLib.buildModule(HOTEL_PLAN, 'stair').reason, 'interface_mismatch');

  const sizeLib = new PrototypeLibrary({ entries: [wrongSize] });
  t.after(() => sizeLib.dispose());
  assert.equal(sizeLib.buildModule(HOTEL_PLAN, 'stair').reason, 'size_mismatch');
});

function makeBadGridFixture(kind, sizeM = [8, 4, 8]) {
  const [sx, sy, sz] = sizeM;
  const spec = {
    version: 1,
    id: `bad_fixture_${kind}`,
    revision: 1,
    modules: [{ id: 'bay', interfaceId: 'entry_bay', sizeM }],
    groups: [{ id: 'front', atM: [0, 0, 0], repeat: [1, 1, 1], choices: ['bay'], turn: 0 }],
    streets: [{ group: 'front', index: [0, 0, 0], port: 'street' }],
  };
  const plan = readComplexPlan(spec);
  const entry = Object.freeze({
    id: `cx_bad_${kind}_bay`,
    name: `Bad Fixture ${kind}`,
    pack: 'pack_test_complex_bad',
    category: 'complex_prototype',
    groundOffsetY: 0,
    complexMeta: Object.freeze({
      planId: spec.id,
      revision: 1,
      moduleId: 'bay',
      interfaceId: 'entry_bay',
      sizeM: Object.freeze([...sizeM]),
      portals: Object.freeze([
        Object.freeze({ face: '+Z', centerM: Object.freeze([0, 1.4, sz / 2]), widthM: 1.8, heightM: 2.4, role: 'street' }),
        ...(kind === 'no_crossing' || kind === 'unframed_entry'
          ? [Object.freeze({ face: '-Z', centerM: Object.freeze([0, 1.4, -sz / 2]), widthM: 1.4, heightM: 2.4, role: 'inner' })]
          : []),
      ]),
      walkSurfaces: Object.freeze(['stone_floor']),
    }),
    build(options = {}) {
      const lod = options?.lodLevel ?? options?.lod ?? 0;
      const isClamp = kind === 'lod2_clamp' && lod === 2;
      const vs = isClamp ? 0.4 : lod === 0 ? 0.1 : lod === 1 ? 0.2 : 0.25;
      const dx = Math.round(sx / vs);
      const dy = Math.round(sy / vs);
      const dz = Math.round(sz / vs);
      const materialKeys = kind === 'multi_channel' && lod === 0
        ? ['matte_voxel', 'metal']
        : ['matte_voxel'];
      const g = new VoxelCraftGrid(dx, dy, dz, { voxelSizeMeters: vs, materialKeys });
      if (isClamp) g.voxelSizeMeters = 0.4;
      const wallT = Math.max(1, Math.round(0.4 / vs));
      const floorT = Math.max(1, Math.round(0.2 / vs));
      g.box(0, 0, 0, dx - 1, floorT - 1, dz - 1, 0x808080, 'matte_voxel');
      g.box(0, dy - 1, 0, dx - 1, dy - 1, dz - 1, 0x707070, 'matte_voxel');
      g.box(0, floorT, 0, wallT - 1, dy - 2, dz - 1, 0x909090, 'matte_voxel');
      g.box(dx - wallT, floorT, 0, dx - 1, dy - 2, dz - 1, 0x909090, 'matte_voxel');
      g.box(0, floorT, 0, dx - 1, dy - 2, wallT - 1, 0x909090, 'matte_voxel');
      if (kind !== 'unframed_entry') {
        g.box(0, floorT, dz - wallT, dx - 1, dy - 2, dz - 1, 0x909090, 'matte_voxel');
      }
      if (kind === 'unframed_entry') {
        const innerHalf = Math.max(2, Math.floor(0.7 / vs));
        const cx = Math.floor(dx / 2);
        for (let z = 0; z < wallT; z += 1) {
          for (let y = floorT; y <= dy - 2; y += 1) {
            for (let x = cx - innerHalf; x < cx + innerHalf; x += 1) {
              g.clear(x, y, z);
            }
          }
        }
      }
      const blockDoor = (kind === 'lod2_blocked' && lod === 2) || kind === 'no_crossing';
      if (!blockDoor && kind !== 'unframed_entry') {
        const doorHalf = Math.max(2, Math.floor(0.9 / vs));
        const cx = Math.floor(dx / 2);
        for (let z = dz - wallT; z < dz; z += 1) {
          for (let y = floorT; y <= dy - 2; y += 1) {
            for (let x = cx - doorHalf; x < cx + doorHalf; x += 1) {
              g.clear(x, y, z);
            }
          }
        }
      }
      if (kind === 'multi_channel' && lod === 0) {
        g.box(wallT, floorT + 1, wallT, wallT + 2, floorT + 3, wallT, 0x99ccff, 'metal');
      }
      if (kind === 'wrong_tag') {
        options.inspectGrid?.(g, `lod${lod}`);
      } else if (kind === 'duplicate_inspect') {
        options.inspectGrid?.(g, 'root');
        options.inspectGrid?.(g, 'root');
      } else if (kind !== 'missing_grid') {
        options.inspectGrid?.(g, 'root');
      }
      if (kind === 'mutated_after_inspect' && lod === 0) {
        g.set(wallT + 1, floorT, wallT + 1, 0x606060, 'matte_voxel');
      }
      const handle = buildCraftAssetHandle(entry.id, g, { lodLevel: 0 });
      handle.complexMeta = entry.complexMeta;
      handle.kineticParts = [];
      return handle;
    },
  });
  return { spec, plan, entry };
}

test('isolated bad fixtures preserve all historical prototype and address rejections', async (t) => {
  const clampFx = makeBadGridFixture('lod2_clamp', [8, 4, 8]);
  const blockedLod2Fx = makeBadGridFixture('lod2_blocked', [4, 3, 4]);
  const missingGridFx = makeBadGridFixture('missing_grid', [4, 3, 4]);
  const multiChannelFx = makeBadGridFixture('multi_channel', [4, 3, 4]);
  const noCrossingFx = makeBadGridFixture('no_crossing', [4, 3, 4]);
  const unframedFx = makeBadGridFixture('unframed_entry', [8, 4, 8]);
  const wrongTagFx = makeBadGridFixture('wrong_tag', [4, 3, 4]);
  const dupInspectFx = makeBadGridFixture('duplicate_inspect', [4, 3, 4]);
  const mutatedFx = makeBadGridFixture('mutated_after_inspect', [4, 3, 4]);

  const allFixtures = [
    clampFx, blockedLod2Fx, missingGridFx, multiChannelFx,
    noCrossingFx, wrongTagFx, dupInspectFx, mutatedFx,
  ];
  const digests = Object.fromEntries([...allFixtures, unframedFx].map((fx) => [fx.entry.id, sha(fx.entry.id)]));
  const lib = new PrototypeLibrary({ entries: [...allFixtures, unframedFx].map((fx) => fx.entry), digests });
  t.after(() => lib.dispose());

  // 0.4m LOD2 post-write clamp (replaces historical hotel/palace 0.4m rejection)
  const clampRep = lib.buildModule(clampFx.plan, 'bay');
  assert.equal(clampRep.ok, false);
  assert.ok(clampRep.lods.every((l) => l.hasGrid === true));
  const clampFinding = clampRep.lods[2].findings.find((f) => f.code === 'voxel_size_exceeds_kernel_clamp');
  assert.ok(clampFinding, 'LOD2 0.4m must report voxel_size_exceeds_kernel_clamp');
  assert.equal(clampFinding.measured.voxelSizeMeters, 0.4);
  assert.equal(clampFinding.measured.kernelClampedM, 0.25);
  assert.deepEqual(clampFinding.measured.gridSpanM, [8, 4, 8]);
  assert.deepEqual(clampFinding.measured.clampedSpanM, [5, 2.5, 5]);

  // LOD2 walkability regression (open in LOD0/1, plugged in LOD2)
  const walkRep = lib.buildModule(blockedLod2Fx.plan, 'bay');
  assert.equal(walkRep.ok, false);
  assert.ok(walkRep.findings.some((f) => f.code === 'lod_walkability_mismatch' && f.lod === 2));

  // Missing options.inspectGrid callback across all 3 LODs
  const missingRep = lib.buildModule(missingGridFx.plan, 'bay');
  assert.equal(missingRep.ok, false);
  assert.ok(missingRep.lods.every((l) => l.hasGrid === false));
  assert.ok(missingRep.lods.every((l) => l.findings.some((f) => f.code === 'missing_grid')));

  // Multi-channel LOD0 (opaque + glass)
  const multiRep = lib.buildModule(multiChannelFx.plan, 'bay');
  assert.equal(multiRep.ok, false);
  assert.ok(multiRep.lods[0].findings.some((f) => f.code === 'multi_channel_lod'));

  // Blocked street doorway (no frame) and closed doorway produce exact travel/portal rejections
  const crossingRep = lib.measureAddress({
    plan: noCrossingFx.plan,
    siteId: 'bad_crossing_probe',
    seed: 1,
    group: 'front',
    index: [0, 0, 0],
    sample: FLAT_SAMPLE,
  });
  assert.equal(crossingRep.ok, false);
  assert.ok(crossingRep.findings.some((f) => f.code === 'portal_blocked'));

  // Open unframed front facade reproduces historical no_door_crossing during measureAddress
  const unframedRep = lib.measureAddress({
    plan: unframedFx.plan,
    siteId: 'bad_unframed_probe',
    seed: 1,
    group: 'front',
    index: [0, 0, 0],
    sample: FLAT_SAMPLE,
  });
  assert.equal(unframedRep.ok, false);
  assert.ok(unframedRep.travel?.findings.some((f) => f.code === 'no_door_crossing'),
    JSON.stringify(unframedRep.travel?.findings));

  // Unexpected inspectGrid tag, duplicate inspectGrid call, and post-inspect mutation
  const tagRep = lib.buildModule(wrongTagFx.plan, 'bay');
  assert.equal(tagRep.ok, false);
  assert.ok(tagRep.findings.some((f) => f.code === 'unexpected_grid_tag'));

  const dupRep = lib.buildModule(dupInspectFx.plan, 'bay');
  assert.equal(dupRep.ok, false);
  assert.ok(dupRep.findings.some((f) => f.code === 'duplicate_grid_inspection'));

  const mutRep = lib.buildModule(mutatedFx.plan, 'bay');
  assert.equal(mutRep.ok, false);
  assert.ok(mutRep.findings.some((f) => f.code === 'grid_mutated_after_inspect'));

  // None of these failing fixtures may enter a verified render library
  for (const fx of allFixtures) {
    const exported = lib.toRenderLibrary(fx.plan, { requireVerified: true });
    assert.equal(exported.ok, false, `${fx.entry.id} must be rejected by toRenderLibrary`);
    assert.equal(exported.library.size, 0);
  }
});

test('targeted real prototypes across both plans pass native 3 LODs, bounds, single channel, grids, and disposal', async (t) => {
  const lib = new PrototypeLibrary();
  t.after(() => lib.dispose());
  await lib.load();

  const hotelLobby = lib.buildModule(HOTEL_PLAN, 'lobby');
  const hotelStair = lib.buildModule(HOTEL_PLAN, 'stair');
  const hotelAccessible = lib.buildModule(HOTEL_PLAN, 'accessible');
  const palaceGate = lib.buildModule(PALACE_PLAN, 'gate');
  const palaceStair = lib.buildModule(PALACE_PLAN, 'stair');
  const palaceCorner = lib.buildModule(PALACE_PLAN, 'corner');

  // Only the 6 targeted prototypes were built, never all 22
  assert.equal(lib.builtCount, 6);

  const expectedVs = [0.1, 0.2, 0.25];
  const expectedDims = [[80, 40, 80], [40, 20, 40], [32, 16, 32]];
  for (const rep of [hotelLobby, hotelStair, hotelAccessible, palaceGate, palaceStair, palaceCorner]) {
    assert.equal(rep.ok, true, `${rep.entryId} failed: ${JSON.stringify(rep.findings)}`);
    assert.equal(rep.status, 'passed');
    assert.deepEqual(rep.findings, []);
    for (const lod of [0, 1, 2]) {
      const lr = rep.lods[lod];
      assert.equal(lr.built, true);
      assert.equal(lr.hasGrid, true, `${rep.entryId} lod${lod} must expose root grid`);
      assert.equal(lr.voxelSizeMeters, expectedVs[lod], `${rep.entryId} lod${lod} voxelSizeMeters`);
      assert.deepEqual(lr.gridDims, expectedDims[lod], `${rep.entryId} lod${lod} gridDims`);
      assert.equal(lr.channel, 'opaque_voxel', `${rep.entryId} lod${lod} single channel`);
      assert.ok(lr.vertexCount > 0, `${rep.entryId} lod${lod} vertices`);
      assert.ok(lr.triangleCount > 0, `${rep.entryId} lod${lod} triangles`);
      assert.deepEqual(lr.bounds.min, [-4, 0, -4], `${rep.entryId} lod${lod} min`);
      assert.deepEqual(lr.bounds.max, [4, 4, 4], `${rep.entryId} lod${lod} max`);
      assert.deepEqual(lr.bounds.extent, [8, 4, 8], `${rep.entryId} lod${lod} extent`);
      assert.equal(lr.handleDisposed, true);
      assert.deepEqual(lr.findings, []);
    }
  }

  // Partial plan build without source digests still cannot enter a verified render library
  const exported = lib.toRenderLibrary(HOTEL_PLAN, { requireVerified: true });
  assert.equal(exported.ok, false);
  assert.equal(exported.library.size, 0);

  // Owned BufferGeometry disposal is tracked and idempotent
  const disposeCounts = [0, 0, 0];
  for (const lod of [0, 1, 2]) {
    const geo = lib.getGeometry('courtyard_hotel', 1, 'stair', lod);
    assert.ok(geo?.isBufferGeometry, `stair lod${lod} geometry`);
    geo.addEventListener('dispose', () => { disposeCounts[lod] += 1; });
  }
  assert.equal(lib.releaseModule('courtyard_hotel', 1, 'stair'), true);
  assert.equal(lib.releaseModule('courtyard_hotel', 1, 'stair'), false);
  assert.deepEqual(disposeCounts, [1, 1, 1]);
  assert.equal(lib.builtCount, 5);
  assert.equal(lib.getGeometry('courtyard_hotel', 1, 'stair', 0), null);

  lib.dispose();
  assert.equal(lib.builtCount, 0);
  assert.equal(lib.activeGeometryCount, 0);
  assert.equal(lib.activeGridCount, 0);
  assert.deepEqual(disposeCounts, [1, 1, 1]);
});

test('real address binding measures hotel entry, stair-landing seam, palace gate, and preserves site immutability', async (t) => {
  const lib = new PrototypeLibrary();
  t.after(() => lib.dispose());
  await lib.load();

  // Hotel entry without terrain sample fails closed with missing_street_terrain
  const hotelNoTerrain = lib.measureAddress({
    plan: HOTEL_PLAN,
    siteId: 'hotel_probe',
    seed: 1,
    group: 'south_entry',
    index: [0, 0, 0],
  });
  assert.equal(hotelNoTerrain.ok, false);
  assert.ok(hotelNoTerrain.findings.some((f) => f.code === 'missing_street_terrain'));

  // Hotel entry with flat terrain passes real ComplexSite.travel on the real 3-LOD voxel grid
  const hotelEntry = lib.measureAddress({
    plan: HOTEL_PLAN,
    siteId: 'hotel_probe',
    seed: 1,
    group: 'south_entry',
    index: [0, 0, 0],
    sample: FLAT_SAMPLE,
  });
  assert.equal(hotelEntry.ok, true, JSON.stringify(hotelEntry.findings));
  assert.equal(hotelEntry.status, 'passed');
  assert.ok(hotelEntry.travel !== null);
  assert.equal(hotelEntry.travel.status, 'passed');
  assert.ok(hotelEntry.travel.paths.length >= 1);
  assert.deepEqual(hotelEntry.travel.findings, []);
  assert.deepEqual(hotelEntry.findings, []);

  // Real adjacent stair + landing pair in courtyard_hotel produces a passing verifyPortal proof
  // while remaining unverified as an isolated slice with no street cell
  const stairLanding = lib.measureAddress({
    plan: HOTEL_PLAN,
    siteId: 'hotel_probe',
    seed: 1,
    group: 'west_core',
    index: [0, 0, 0],
    neighbors: [{ group: 'nw_landing', index: [0, 0, 0] }],
    sample: FLAT_SAMPLE,
  });
  assert.equal(stairLanding.ok, false);
  assert.equal(stairLanding.status, 'unverified');
  assert.ok(stairLanding.findings.every((f) => f.code === 'missing_streets'));
  assert.equal(stairLanding.travel.proofs.length, 1, 'expected one real stair-landing seam proof');
  assert.equal(stairLanding.travel.proofs[0].status, 'passed');

  // Palace gate alone passes; palace gate + approach produces a passing seam proof and has no missing_grid
  // or 0.4m clamp, while honestly reporting the preserved intermediate arch alcove as unlisted_room
  const palaceGateOnly = lib.measureAddress({
    plan: PALACE_PLAN,
    siteId: 'palace_probe',
    seed: 1,
    group: 'south_gate',
    index: [0, 0, 0],
    sample: FLAT_SAMPLE,
  });
  assert.equal(palaceGateOnly.ok, true, JSON.stringify(palaceGateOnly.findings));
  assert.equal(palaceGateOnly.travel.status, 'passed');

  const palacePair = lib.measureAddress({
    plan: PALACE_PLAN,
    siteId: 'palace_probe',
    seed: 1,
    group: 'south_gate',
    index: [0, 0, 0],
    neighbors: [{ group: 'approach', index: [0, 0, 9] }],
    sample: FLAT_SAMPLE,
  });
  assert.equal(palacePair.ok, false);
  assert.ok(!palacePair.findings.some((f) => f.code === 'missing_grid'));
  assert.ok(!palacePair.findings.some((f) => f.code === 'voxel_size_exceeds_kernel_clamp'));
  assert.ok(palacePair.travel.proofs.some((p) => p.status === 'passed'), 'expected passing gate-court seam proof');
  assert.ok(palacePair.findings.some((f) => f.code === 'unlisted_room'));

  // measureAddress does not mutate caller-supplied site when testing an alternate pin
  const { site } = createComplexSite({ plan: HOTEL_PLAN, siteId: 'pin_probe', seed: 1, sample: FLAT_SAMPLE });
  const before = site.snapshot();
  const originalModule = site.get('north_floor', [0, 0, 0]).module;
  const altPin = originalModule === 'twin' ? 'accessible' : 'twin';
  lib.measureAddress({ site, group: 'north_floor', index: [0, 0, 0], pin: altPin, lods: [0] });
  assert.deepEqual(site.snapshot(), before);
  assert.equal(site.get('north_floor', [0, 0, 0]).module, originalModule);
});

test('reviewComplexCompatibility delegates to reviewSeed and blocks self-review, missing fields, and failed builds', async (t) => {
  const realLib = new PrototypeLibrary();
  t.after(() => realLib.dispose());
  await realLib.load();

  const unreviewed = reviewComplexCompatibility({
    mode: 'create',
    plan: HOTEL_PLAN,
    world: { generatorVersion: 1 },
    prototypeLibrary: realLib,
  });
  assert.equal(unreviewed.ok, false);
  assert.equal(unreviewed.reason, 'untested');
  assert.deepEqual(unreviewed.enabled, []);
  assert.ok(unreviewed.seedReview);

  const digestHex = sha('clean-gate-module');
  const fx = makeCleanGatehouseFixture(digestHex);
  const lib = new PrototypeLibrary({ entries: [fx.entry], digests: { [fx.entry.id]: digestHex } });
  t.after(() => lib.dispose());

  // Unbuilt prototype cannot be passed by external review alone
  const unbuilt = reviewComplexCompatibility({
    mode: 'restore',
    plan: fx.plan,
    siteId: 'harbour_gate',
    world: { generatorVersion: 1, worldSeed: 'seed-1' },
    review: fx.review,
    prototypeLibrary: lib,
  });
  assert.equal(unbuilt.ok, false);
  assert.equal(unbuilt.reason, 'untested');

  // After building all 3 clean LODs, valid review with independent reviewer passes
  const built = lib.buildModule(fx.plan, 'gate_bay');
  assert.equal(built.ok, true, JSON.stringify(built.findings));
  const okRes = reviewComplexCompatibility({
    mode: 'restore',
    plan: fx.plan,
    siteId: 'harbour_gate',
    world: { generatorVersion: 1, worldSeed: 'seed-1' },
    review: fx.review,
    prototypeLibrary: lib,
  });
  assert.equal(okRes.ok, true, JSON.stringify(okRes.gaps));
  assert.ok(okRes.enabled.includes('complex.test_gate_study'));
  assert.ok(okRes.enabled.includes('complex.test_gate_study.gate_bay'));

  // Missing reviewer
  const noReviewer = { ...fx.review };
  delete noReviewer.reviewer;
  assert.equal(reviewComplexCompatibility({
    mode: 'restore', plan: fx.plan, siteId: 'harbour_gate',
    world: { generatorVersion: 1 }, review: noReviewer, prototypeLibrary: lib,
  }).ok, false);

  // Self-review (reviewer === author)
  const selfRev = reviewComplexCompatibility({
    mode: 'restore', plan: fx.plan, siteId: 'harbour_gate',
    world: { generatorVersion: 1 }, review: { ...fx.review, reviewer: fx.review.author }, prototypeLibrary: lib,
  });
  assert.equal(selfRev.ok, false);
  assert.ok(selfRev.gaps.some((g) => g.detail === 'self_reviewed'));

  // Digest mismatch
  const badDigest = reviewComplexCompatibility({
    mode: 'restore', plan: fx.plan, siteId: 'harbour_gate',
    world: { generatorVersion: 1 },
    review: { ...fx.review, digests: { gate_bay: Array(3).fill(sha('other')) } },
    prototypeLibrary: lib,
  });
  assert.equal(badDigest.ok, false);
  assert.ok(badDigest.gaps.some((g) => g.reason === 'digest_mismatch'));

  // Missing generatorVersion
  const noGen = reviewComplexCompatibility({
    mode: 'restore', plan: fx.plan, siteId: 'harbour_gate',
    world: {}, review: fx.review, prototypeLibrary: lib,
  });
  assert.equal(noGen.ok, false);
  assert.equal(noGen.reason, 'missing_version');

  // Unsupported layoutVersion (revision 2 without explicit support)
  const rev2Spec = structuredClone(fx.spec);
  rev2Spec.revision = 2;
  const rev2Plan = readComplexPlan(rev2Spec);
  const rev2Res = reviewComplexCompatibility({
    mode: 'restore', plan: rev2Plan, siteId: 'harbour_gate',
    world: { generatorVersion: 1 }, prototypeLibrary: lib,
  });
  assert.equal(rev2Res.ok, false);
  assert.ok(rev2Res.gaps.some((g) => g.reason === 'unsupported_version' && g.module === 'world.layoutVersion'));

  // External review cannot mask a failed local build (isolated LOD2 0.4m clamp fixture)
  const badClampFx = makeBadGridFixture('lod2_clamp', [8, 4, 8]);
  const badClampDigest = sha('bad-clamp-module');
  const badPlanDigest = computeCanonicalStateHash(badClampFx.plan);
  const badMaskLib = new PrototypeLibrary({ entries: [badClampFx.entry], digests: { [badClampFx.entry.id]: badClampDigest } });
  t.after(() => badMaskLib.dispose());
  assert.equal(badMaskLib.buildModule(badClampFx.plan, 'bay').ok, false);
  const masked = reviewComplexCompatibility({
    mode: 'restore',
    plan: badClampFx.plan,
    siteId: 'p_bad',
    world: { generatorVersion: 1 },
    review: {
      status: 'passed',
      siteId: 'p_bad',
      planId: badClampFx.plan.id,
      revision: 1,
      planDigest: badPlanDigest,
      reviewDigest: sha('attempt-mask'),
      reviewer: 'independent_auditor',
      digests: { bay: [badClampDigest, badClampDigest, badClampDigest] },
      findings: [],
    },
    prototypeLibrary: badMaskLib,
  });
  assert.equal(masked.ok, false);
  assert.ok(masked.gaps.some((g) => g.reason === 'verified_failed'));

  // Real palace gate now passes 3 LODs, still blocks without review, and passes with independent review
  const gateDigest = sha('palace-gate');
  const gateSingleSpec = {
    version: 1,
    id: 'palace_precinct',
    revision: 1,
    modules: [{ id: 'gate', interfaceId: 'gate', sizeM: [8, 4, 8] }],
    groups: [{ id: 'south_gate', atM: [0, 0, 0], repeat: [1, 1, 1], choices: ['gate'], turn: 0 }],
    streets: [{ group: 'south_gate', index: [0, 0, 0], port: 'street' }],
  };
  const gateSinglePlan = readComplexPlan(gateSingleSpec);
  const gateSingleDigest = computeCanonicalStateHash(gateSinglePlan);
  const gateEntry = realLib.getEntry('palace_precinct', 1, 'gate').entry;
  const gateLib = new PrototypeLibrary({ entries: [gateEntry], digests: { [gateEntry.id]: gateDigest } });
  t.after(() => gateLib.dispose());
  assert.equal(gateLib.buildModule(gateSinglePlan, 'gate').ok, true);
  assert.equal(reviewComplexCompatibility({
    mode: 'restore',
    plan: gateSinglePlan,
    siteId: 'p1',
    world: { generatorVersion: 1 },
    prototypeLibrary: gateLib,
  }).ok, false);
  const gateApproved = reviewComplexCompatibility({
    mode: 'restore',
    plan: gateSinglePlan,
    siteId: 'p1',
    world: { generatorVersion: 1 },
    review: {
      status: 'passed',
      siteId: 'p1',
      planId: 'palace_precinct',
      revision: 1,
      planDigest: gateSingleDigest,
      reviewDigest: sha('palace-gate-review'),
      reviewer: 'independent_auditor',
      digests: { gate: [gateDigest, gateDigest, gateDigest] },
      findings: [],
    },
    prototypeLibrary: gateLib,
  });
  assert.equal(gateApproved.ok, true, JSON.stringify(gateApproved.gaps));
});

test('ComplexWorld mounts verified real-grid prototypes with SpatialEvidence and rejects blocked/unreviewed sites', async (t) => {
  const digestHex = sha('verified-gate-v1');
  const fx = makeCleanGatehouseFixture(digestHex);
  const scene = new THREE.Group();
  const material = new THREE.MeshBasicMaterial();
  const spatialWorld = new SpatialWorld();
  const spatialEvidence = createSpatialEvidence({ spatialWorld });
  t.after(() => { material.dispose(); spatialEvidence.dispose(); });

  const state = { revision: 1 };
  const makeConfig = (overrides = {}) => ({
    siteId: 'harbour_gate',
    spec: fx.spec,
    loadPrototypes: true,
    loadEntries: async () => [fx.entry],
    prototypeDigests: { [fx.entry.id]: digestHex },
    sample: FLAT_SAMPLE,
    scene,
    sectorM: 8,
    materials: new Map([['opaque_voxel', material]]),
    caps: { near: 2, mid: 1, far: 1 },
    frameCaps: { calls: 4, vertices: 100000, bytes: 10000000 },
    review: structuredClone(fx.review),
    world: { generatorVersion: 1, worldSeed: 'world-42' },
    spatialEvidence,
    measure: fx.measure,
    interest: (site, pos) => ({
      box: site.plan,
      revision: state.revision,
      focus: [pos.x, pos.y, pos.z],
      occupied: [site.get('front', [0, 0, 0]).id],
      pinned: [],
      visible: [],
    }),
    otherRoots: () => [],
    async acquire({ cell }) {
      const root = new THREE.Group();
      root.name = cell.id;
      return { root, release() { root.removeFromParent(); } };
    },
    ...overrides,
  });

  const game = { seed: 42, worldPorts: { complexes: [makeConfig()] } };
  const world = new ComplexWorld(game);
  t.after(() => world.dispose());

  // Synchronous restore before async prepare fails closed
  assert.throws(() => world.restore(), /Unprepared complex prototype library/);
  assert.equal(world.active.size, 0);
  assert.ok(world.lastRejection);

  // Lazy prepare without buildModules loads descriptors without building, so restore still rejects
  const lazyPrep = await world.prepare();
  assert.equal(lazyPrep.ok, false);
  assert.equal(lazyPrep.sites[0].loaded, true);
  assert.equal(lazyPrep.sites[0].inspection.builtModules, 0);
  assert.throws(() => world.restore(), /Unverified complex prototypes/);

  // Prepare with buildModules compiles all 3 clean LODs; restore succeeds and streams a real InstancedMesh
  const fullPrep = await world.prepare({ buildModules: true });
  assert.equal(fullPrep.ok, true, JSON.stringify(fullPrep.sites[0].compatibility.gaps));
  world.restore();
  assert.equal(world.active.size, 1);
  assert.equal(world.lastRejection, null);
  assert.equal(world.compatibility.get('harbour_gate').ok, true);

  world.step({ x: 2, y: 0, z: 2 }, false);
  const stepResult = await world.active.get('harbour_gate').pending;
  assert.equal(stepResult.ok, true);
  const instanced = scene.children.find((c) => c.isInstancedMesh);
  assert.ok(instanced, 'expected real InstancedMesh in scene');
  assert.ok(instanced.geometry.attributes.position.count > 0);

  // SpatialEvidence invalidation marks active entry stale on next step
  spatialEvidence.invalidate('door_closed');
  world.step({ x: 2, y: 0, z: 2 }, false);
  assert.equal(world.active.get('harbour_gate').spatialStale, true);

  // Replacing with an unreviewed real hotel plan throws and keeps the active verified gate mounted
  const priorEntry = world.active.get('harbour_gate');
  game.worldPorts.complexes = [{
    ...makeConfig({ siteId: 'unreviewed_hotel', spec: HOTEL_SPEC, review: undefined }),
  }];
  assert.throws(() => world.restore());
  assert.equal(world.active.get('harbour_gate'), priorEntry);
  assert.equal(world.lastRejection.siteId, 'unreviewed_hotel');

  // Blocking collider in SpatialWorld at the street port rejects a fresh mount
  spatialWorld.registerCollider({
    id: 'street_barricade',
    ownerId: 'world',
    kind: 'aabb',
    domainId: SpatialDomainId.OVERWORLD,
    floorId: 0,
    min: { x: 1.5, y: 0.0, z: 4.3 },
    max: { x: 2.5, y: 2.0, z: 5.3 },
  });
  const blockedWorld = new ComplexWorld({ seed: 42, worldPorts: { complexes: [makeConfig()] } });
  t.after(() => blockedWorld.dispose());
  await blockedWorld.prepare({ buildModules: true });
  assert.throws(() => blockedWorld.restore(), /spatial_sweep_blocked/);
  assert.equal(blockedWorld.active.size, 0);

  // Unloaded spatial region fails closed as spatial_sweep_unverified
  const unloadedEvidence = createSpatialEvidence({ spatialWorld: new SpatialWorld(), isLoaded: () => false });
  t.after(() => unloadedEvidence.dispose());
  const unloadedWorld = new ComplexWorld({
    seed: 42,
    worldPorts: { complexes: [makeConfig({ spatialEvidence: unloadedEvidence })] },
  });
  t.after(() => unloadedWorld.dispose());
  await unloadedWorld.prepare({ buildModules: true });
  assert.throws(() => unloadedWorld.restore(), /spatial_sweep_unverified/);
  assert.equal(unloadedWorld.active.size, 0);

  // Disposing releases owned prepared libraries
  assert.equal(world.preparedLibraries.size, 1);
  world.dispose();
  assert.equal(world.preparedLibraries.size, 0);
  assert.equal(world.active.size, 0);
});
