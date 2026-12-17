import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import * as THREE from 'three';
import studies from '../docs/voxel_v3/complex_studies.json' with { type: 'json' };
import { readComplexPlan } from '../src/world/architecture/ComplexPlan.js';
import { walkSurface } from '../src/world/architecture/WalkSurface.js';
import { createComplexSite } from '../src/world/complex/ComplexSite.js';
import { PrototypeLibrary } from '../src/world/complex/PrototypeLibrary.js';
import { ComplexWorld, validateComplexSnapshots } from '../src/app/ComplexWorld.js';
import { SpatialWorld, SpatialDomainId } from '../src/physics/SpatialWorld.js';
import { createSpatialEvidence } from '../src/app/SpatialEvidence.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../src/core/VoxelCraftKernel.js';
import { computeCanonicalStateHash } from '../src/network/WireProtocol.js';
import { walkProfile, endpointKey } from '../src/world/complex/PortalProof.js';

const CLI = 'scripts/engineering/check-complex-plans.mjs';
const sha = (value) => createHash('sha256').update(value).digest('hex');
const HOTEL_SPEC = studies[0];
const PALACE_SPEC = studies[1];
const HOTEL_PLAN = readComplexPlan(HOTEL_SPEC);
const PALACE_PLAN = readComplexPlan(PALACE_SPEC);
const FLAT_SAMPLE = () => ({ heightM: 0, waterY: null, material: 'cobble' });
const PROFILE = walkProfile();

function makeCleanGateFixture({
  planId = 'test_pilot_study',
  revision = 1,
  moduleId = 'gate_bay',
  siteId = 'harbour_gate',
  digestHex = sha('clean-gate-v1'),
  worldId = 'world_alpha',
  worldSeed = 'seed_alpha',
} = {}) {
  const spec = {
    version: 1,
    id: planId,
    revision,
    modules: [{ id: moduleId, interfaceId: 'entry_bay', sizeM: [4, 3, 4] }],
    groups: [{ id: 'front', atM: [0, 0, 0], repeat: [1, 1, 1], choices: [moduleId], turn: 0 }],
    streets: [{ group: 'front', index: [0, 0, 0], port: 'street' }],
  };
  const plan = readComplexPlan(spec);
  const planDigest = computeCanonicalStateHash(plan);

  const entry = Object.freeze({
    id: `cx_${planId}_${moduleId}`,
    name: `Clean ${moduleId}`,
    pack: 'pack_test_complex',
    category: 'complex_prototype',
    groundOffsetY: 0,
    complexMeta: Object.freeze({
      planId,
      revision,
      moduleId,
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
      g.box(0, 0, 0, dx - 1, floorT - 1, dz - 1, 0x808080, 'matte_voxel');
      g.box(0, dy - 1, 0, dx - 1, dy - 1, dz - 1, 0x707070, 'matte_voxel');
      g.box(0, floorT, 0, wallT - 1, dy - 2, dz - 1, 0x909090, 'matte_voxel');
      g.box(dx - wallT, floorT, 0, dx - 1, dy - 2, dz - 1, 0x909090, 'matte_voxel');
      g.box(0, floorT, 0, dx - 1, dy - 2, wallT - 1, 0x909090, 'matte_voxel');
      g.box(0, floorT, dz - wallT, dx - 1, dy - 2, dz - 1, 0x909090, 'matte_voxel');
      const doorHalf = Math.max(2, Math.floor(0.75 / vs));
      const cx = Math.floor(dx / 2);
      for (let z = dz - wallT; z < dz; z += 1) {
        for (let y = floorT; y <= dy - 2; y += 1) {
          for (let x = cx - doorHalf; x < cx + doorHalf; x += 1) {
            g.clear(x, y, z);
          }
        }
      }
      options.inspectGrid?.(g, 'root');
      const handle = buildCraftAssetHandle(entry.id, g, { lodLevel: 0 });
      handle.complexMeta = entry.complexMeta;
      handle.kineticParts = [];
      return handle;
    },
  });

  const review = {
    status: 'passed',
    siteId,
    planId,
    revision,
    planDigest,
    reviewDigest: sha(`review:${siteId}:${planDigest}:${digestHex}`),
    reviewer: 'independent_auditor',
    author: 'module_author',
    worldId,
    worldSeed,
    wholeSite: true,
    digests: { [moduleId]: [digestHex, digestHex, digestHex] },
    findings: [],
  };

  function measure(site, extra = {}) {
    const cell = site.get('front', [0, 0, 0]);
    const wCell = site.worldCell(cell);
    const vs = 0.1;
    const dx = 40;
    const dy = 30;
    const dz = 40;
    const gutter = 16;
    const wallT = 4;
    const floorT = 2;
    const cx = 20;
    const doorHalf = 7;
    const grid = {
      origin: [wCell.position[0] - 2, wCell.position[1] - vs, wCell.position[2] - 2],
      dimX: dx,
      dimY: dy + 1,
      dimZ: dz + gutter,
      cellM: vs,
      solid(x, y, z) {
        if (y === 0) return true;
        if (z >= dz) return false;
        const ly = y - 1;
        if (ly < floorT || ly === dy - 1) return true;
        if (z >= dz - wallT && x >= cx - doorHalf && x < cx + doorHalf && ly <= dy - 2) return false;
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
          { port: 'street', at: streetAt, ...(extra.streetPort ?? {}) },
          { port: 'hearth', at: centerAt, ...(extra.hearthPort ?? {}) },
        ],
        ...(extra.interior ?? {}),
      }],
      portals: extra.portals ?? [],
      targets: [endpointKey(cell.id, 'hearth')],
      ...(extra.top ?? {}),
    };
  }

  return { spec, plan, planDigest, entry, review, measure, siteId, digestHex, worldId, worldSeed };
}

function makeHarness(t, fx, overrides = {}) {
  const scene = new THREE.Group();
  const material = new THREE.MeshBasicMaterial();
  const spatialWorld = new SpatialWorld();
  const spatialEvidence = overrides.spatialEvidence ?? createSpatialEvidence({ spatialWorld });
  const ownedSpatial = overrides.spatialEvidence === undefined;
  const acquired = [];
  const released = [];
  const state = { interestRev: 1 };

  t.after(() => {
    material.dispose();
    if (ownedSpatial) spatialEvidence.dispose();
  });

  const config = {
    siteId: fx.siteId,
    spec: fx.spec,
    worldId: fx.worldId,
    world: { generatorVersion: 1, worldSeed: fx.worldSeed, worldId: fx.worldId },
    loadPrototypes: true,
    loadEntries: async () => [fx.entry],
    prototypeDigests: { [fx.entry.id]: fx.digestHex },
    sample: FLAT_SAMPLE,
    scene,
    sectorM: 8,
    materials: new Map([['opaque_voxel', material]]),
    caps: { near: 2, mid: 1, far: 1 },
    frameCaps: { calls: 8, vertices: 250000, bytes: 20000000 },
    review: structuredClone(fx.review),
    spatialEvidence,
    measure: (site) => fx.measure(site),
    interest: (site, pos) => ({
      box: site.plan,
      revision: state.interestRev,
      focus: [pos.x, pos.y, pos.z],
      occupied: [site.get('front', [0, 0, 0]).id],
      pinned: [],
      visible: [],
    }),
    otherRoots: () => [],
    async acquire({ cell }) {
      const root = new THREE.Group();
      root.name = cell.id;
      acquired.push(root);
      return {
        root,
        release() {
          released.push(root);
          root.removeFromParent();
        },
      };
    },
    ...overrides,
  };

  return { scene, material, spatialWorld, spatialEvidence, config, acquired, released, state };
}

function captureVoxelGrid(entry, lod = 0) {
  let captured = null;
  const handle = entry.build({
    lod,
    lodLevel: lod,
    inspectGrid(g, tag) {
      if (tag !== 'root') return;
      const solid = new Uint8Array(g.dimX * g.dimY * g.dimZ);
      const strideY = g.dimX * g.dimZ;
      for (let y = 0; y < g.dimY; y += 1) {
        const by = y * strideY;
        for (let z = 0; z < g.dimZ; z += 1) {
          const bz = by + z * g.dimX;
          for (let x = 0; x < g.dimX; x += 1) {
            if (g.isSolid(x, y, z)) solid[bz + x] = 1;
          }
        }
      }
      captured = { dimX: g.dimX, dimY: g.dimY, dimZ: g.dimZ, vs: g.voxelSizeMeters, solid };
    },
  });
  handle?.dispose?.();
  return captured;
}

function makeRealSingleCellMeasure(entry, groupId, innerPortName) {
  const snap = captureVoxelGrid(entry, 0);
  const { dimX, dimY, dimZ, vs, solid } = snap;
  const strideY = dimX * dimZ;
  const gutter = 16;
  return (site) => {
    const cell = site.get(groupId, [0, 0, 0]);
    const wCell = site.worldCell(cell);
    const grid = {
      origin: [wCell.position[0] - (dimX * vs) / 2, wCell.position[1] - vs, wCell.position[2] - (dimZ * vs) / 2],
      dimX,
      dimY: dimY + 1,
      dimZ: dimZ + gutter,
      cellM: vs,
      solid(x, y, z) {
        if (y === 0) return true;
        if (z >= dimZ) return false;
        return solid[(y - 1) * strideY + z * dimX + x] === 1;
      },
    };
    const ws = walkSurface(grid, PROFILE);
    const locateAt = (wx, wy, wz) => {
      const node = ws.locate(ws.toCell([wx, wy, wz]));
      assert.ok(node >= 0, `expected walkable stance near [${wx}, ${wy}, ${wz}]`);
      return [...ws.at(node)];
    };
    const streetAt = locateAt(wCell.position[0], wCell.position[1], wCell.position[2] + (dimZ * vs) / 2 + 0.65);
    const innerAt = locateAt(wCell.position[0], wCell.position[1] + 0.2, wCell.position[2] - (dimZ * vs) / 2 + 1.0);
    return {
      cells: [cell],
      interiors: [{
        cellId: cell.id,
        grid,
        ports: [
          { port: 'street', at: streetAt },
          { port: innerPortName, at: innerAt },
        ],
      }],
      portals: [],
      targets: [endpointKey(cell.id, innerPortName)],
    };
  };
}

test('default empty complexes stay closed and dormant or malformed saves cannot grant admission', async (t) => {
  const emptyGame = { seed: 1, activeWorldId: 'world_alpha', worldPorts: {} };
  const world = new ComplexWorld(emptyGame);
  t.after(() => world.dispose());

  const prep = await world.prepare({ buildModules: true });
  assert.equal(prep.ok, true);
  assert.equal(prep.stale, false);
  assert.deepEqual(prep.sites, []);
  assert.equal(world.active.size, 0);

  const dormantRow = { siteId: 'old_hotel', planId: 'courtyard_hotel', revision: 1, changes: [] };
  validateComplexSnapshots(emptyGame, [dormantRow]);
  world.restore([dormantRow]);
  assert.equal(world.active.size, 0);
  assert.deepEqual(world.serialize(), [dormantRow]);

  // Forged approval booleans, extra fields, accessors, dangerous keys, and sparse rows are rejected
  const forgedRows = [
    [{ ...dormantRow, approved: true }],
    [{ ...dormantRow, verified: true }],
    [{ ...dormantRow, review: { status: 'passed' } }],
    Object.assign([], { 1: dormantRow }), // sparse hole at index 0
    'not_an_array',
  ];
  for (const bad of forgedRows) {
    assert.throws(() => validateComplexSnapshots(emptyGame, bad));
    assert.throws(() => world.restore(bad));
  }

  let getterHits = 0;
  const accessorRow = { siteId: 'acc', planId: 'courtyard_hotel', revision: 1 };
  Object.defineProperty(accessorRow, 'changes', {
    enumerable: true,
    get() { getterHits += 1; return []; },
  });
  assert.throws(() => validateComplexSnapshots(emptyGame, [accessorRow]));
  assert.throws(() => world.restore([accessorRow]));
  assert.equal(getterHits, 0);

  const dangerousRow = JSON.parse('{"siteId":"d","planId":"courtyard_hotel","revision":1,"changes":[],"__proto__":{"polluted":true}}');
  assert.throws(() => validateComplexSnapshots(emptyGame, [dangerousRow]));

  // Unmounted siteId keeps ignoring unparsed config spec (preserves turn20-seed-npc-integration contract)
  validateComplexSnapshots({ seed: 1, worldPorts: { complexes: [{ siteId: 'incomplete', spec: {} }] } }, [dormantRow]);

  // Non-array, sparse, or accessor worldPorts.complexes fails closed
  const sparsePorts = [];
  sparsePorts[1] = { siteId: 'x', spec: {} };
  assert.throws(() => new ComplexWorld({ seed: 1, worldPorts: { complexes: {} } }).restore());
  assert.throws(() => new ComplexWorld({ seed: 1, worldPorts: { complexes: sparsePorts } }).restore());
  const accPorts = {};
  Object.defineProperty(accPorts, 'complexes', { enumerable: true, get() { getterHits += 1; return []; } });
  assert.throws(() => new ComplexWorld({ seed: 1, worldPorts: accPorts }).restore());
  assert.equal(getterHits, 0);
});

test('explicit pilot config enforces world binding, reviewSeed, and rejects self-review, forged booleans, and accessors', async (t) => {
  const realLib = new PrototypeLibrary();
  t.after(() => realLib.dispose());
  await realLib.load();

  const lobbyEntry = realLib.getEntry('courtyard_hotel', 1, 'lobby').entry;
  const lobbyDigest = sha('hotel-lobby-real');
  const pilotSpec = {
    version: 1,
    id: 'courtyard_hotel',
    revision: 1,
    modules: [{ id: 'lobby', interfaceId: 'lobby', sizeM: [8, 4, 8] }],
    groups: [{ id: 'south_entry', atM: [0, 0, 0], repeat: [1, 1, 1], choices: ['lobby'], turn: 0 }],
    streets: [{ group: 'south_entry', index: [0, 0, 0], port: 'street' }],
  };
  const pilotPlan = readComplexPlan(pilotSpec);
  const pilotPlanDigest = computeCanonicalStateHash(pilotPlan);
  const pilotReview = {
    status: 'passed',
    siteId: 'hotel_pilot_a',
    planId: 'courtyard_hotel',
    revision: 1,
    planDigest: pilotPlanDigest,
    reviewDigest: sha('hotel-lobby-review'),
    reviewer: 'auditor_ext',
    author: 'builder_a',
    worldId: 'world_alpha',
    worldSeed: 'seed_alpha',
    digests: { lobby: [lobbyDigest, lobbyDigest, lobbyDigest] },
    findings: [],
  };

  const borrowedLib = new PrototypeLibrary({ entries: [lobbyEntry], digests: { [lobbyEntry.id]: lobbyDigest } });
  t.after(() => borrowedLib.dispose());
  assert.equal(borrowedLib.buildModule(pilotPlan, 'lobby').ok, true);

  const spatialWorld = new SpatialWorld();
  const spatialEvidence = createSpatialEvidence({ spatialWorld });
  const scene = new THREE.Group();
  const material = new THREE.MeshBasicMaterial();
  t.after(() => { spatialEvidence.dispose(); material.dispose(); });

  const baseMeasure = makeRealSingleCellMeasure(lobbyEntry, 'south_entry', 'courtyard_link');
  const makePilotConfig = (overrides = {}) => ({
    siteId: 'hotel_pilot_a',
    spec: pilotSpec,
    worldId: 'world_alpha',
    world: { generatorVersion: 1, worldSeed: 'seed_alpha', worldId: 'world_alpha' },
    prototypeLibrary: borrowedLib,
    sample: FLAT_SAMPLE,
    spatialEvidence,
    scene,
    sectorM: 8,
    materials: new Map([['opaque_voxel', material]]),
    caps: { near: 2, mid: 1, far: 1 },
    frameCaps: { calls: 8, vertices: 250000, bytes: 20000000 },
    review: structuredClone(pilotReview),
    measure: baseMeasure,
    interest: (site, pos) => ({
      box: site.plan,
      revision: 1,
      focus: [pos.x, pos.y, pos.z],
      occupied: [site.get('south_entry', [0, 0, 0]).id],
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

  const dummyGeo = new THREE.BoxGeometry();
  t.after(() => dummyGeo.dispose());
  const rawMapLib = new Map([['lobby', [0, 1, 2].map(() => ({
    geometry: dummyGeo,
    channel: 'opaque_voxel',
    digest: lobbyDigest,
  }))]]);

  const rejections = [
    ['missing PrototypeLibrary (raw Map on pilot)', { prototypeLibrary: undefined, library: rawMapLib }],
    ['missing explicit world', { world: undefined }],
    ['missing explicit worldId when activeWorldId set', { worldId: undefined, world: { generatorVersion: 1, worldSeed: 'seed_alpha' } }],
    ['missing world.worldSeed', { world: { generatorVersion: 1, worldId: 'world_alpha' } }],
    ['missing world.generatorVersion', { world: { worldSeed: 'seed_alpha', worldId: 'world_alpha' } }],
    ['missing sample terrain', { sample: undefined }],
    ['missing spatialEvidence', { spatialEvidence: undefined }],
    ['missing review', { review: undefined }],
    ['missing reviewer', { review: { ...pilotReview, reviewer: undefined } }],
    ['self-review (reviewer === author)', { review: { ...pilotReview, reviewer: pilotReview.author } }],
    ['selfReported: true', { review: { ...pilotReview, selfReported: true } }],
    ['selfApproved: true', { review: { ...pilotReview, selfApproved: true } }],
    ['boolean review.status = true', { review: { ...pilotReview, status: true } }],
    ['forged review.passed without status', { review: { ...pilotReview, status: undefined, passed: true } }],
    ['forged config.skipReview', { skipReview: true }],
    ['forged config.skipSpatial', { skipSpatial: true }],
    ['forged config.bypass', { bypass: true }],
    ['forged config.allowUnverified', { allowUnverified: true }],
    ['forged config.approved without review', { review: undefined, approved: true, verified: true }],
    ['supported.requireVerified = false', { supported: { requireVerified: false } }],
    ['untrusted reviewer', { supported: { trustedReviewers: ['other_auditor'] } }],
    ['config.worldId mismatch', { worldId: 'world_beta', world: { generatorVersion: 1, worldSeed: 'seed_alpha', worldId: 'world_beta' } }],
    ['world.worldId mismatch', { world: { generatorVersion: 1, worldSeed: 'seed_alpha', worldId: 'world_beta' } }],
    ['review.worldId mismatch', { review: { ...pilotReview, worldId: 'world_beta' } }],
    ['review.worldSeed mismatch', { review: { ...pilotReview, worldSeed: 'seed_other' } }],
    ['config.version mismatch', { version: 2 }],
    ['config.planDigest mismatch', { planDigest: sha('wrong-plan') }],
    ['conflicting prototypeLibrary and library', { library: rawMapLib }],
    ['non-empty review findings', { review: { ...pilotReview, findings: [{ code: 'open_issue' }] } }],
  ];

  for (const [label, patch] of rejections) {
    const cfg = makePilotConfig(patch);
    const game = { seed: 7, activeWorldId: 'world_alpha', worldPorts: { complexes: [cfg] } };
    const world = new ComplexWorld(game);
    assert.equal(world.review(cfg).ok, false, `review() should reject: ${label}`);
    assert.throws(() => world.restore(), undefined, `restore() should reject: ${label}`);
    assert.equal(world.active.size, 0);
    assert.equal(world.lastRejection.ok, false);
    world.dispose();
  }

  // Non-pilot plan claiming pilot: true is rejected
  const nonPilotFx = makeCleanGateFixture({ planId: 'other_building' });
  const h = makeHarness(t, nonPilotFx, { pilot: true });
  const npWorld = new ComplexWorld({ seed: 1, activeWorldId: 'world_alpha', worldPorts: { complexes: [h.config] } });
  t.after(() => npWorld.dispose());
  assert.equal(npWorld.review(h.config).ok, false);
  const npPrep = await npWorld.prepare({ buildModules: true });
  assert.equal(npPrep.ok, false);
  assert.throws(() => npWorld.restore(), /unsupported_pilot_plan/);

  // Accessor properties must never execute on config, review, world, supported, or spatialOptions
  let getterHits = 0;
  const withGetter = (base, key, val) => {
    const copy = { ...base };
    Object.defineProperty(copy, key, { enumerable: true, get() { getterHits += 1; return val; } });
    return copy;
  };
  for (const badCfg of [
    withGetter(makePilotConfig(), 'worldId', 'world_alpha'),
    makePilotConfig({ review: withGetter(pilotReview, 'status', 'passed') }),
    makePilotConfig({ world: withGetter({ generatorVersion: 1, worldSeed: 'seed_alpha', worldId: 'world_alpha' }, 'worldSeed', 'seed_alpha') }),
    makePilotConfig({ supported: withGetter({}, 'requireVerified', true) }),
    makePilotConfig({ spatialOptions: withGetter({}, 'domainId', 0) }),
  ]) {
    const w = new ComplexWorld({ seed: 7, activeWorldId: 'world_alpha', worldPorts: { complexes: [badCfg] } });
    assert.throws(() => w.restore());
    assert.equal(w.review(badCfg).ok, false);
    w.dispose();
  }
  assert.equal(getterHits, 0);

  // Dangerous own key on config/review rejected
  const protoCfg = makePilotConfig({ review: Object.defineProperty({ ...pilotReview }, 'constructor', { enumerable: true, value: {} }) });
  const pw = new ComplexWorld({ seed: 7, activeWorldId: 'world_alpha', worldPorts: { complexes: [protoCfg] } });
  assert.throws(() => pw.restore());
  pw.dispose();

  // Borrowed library must never be disposed by ComplexWorld
  assert.equal(borrowedLib.disposed, false);
});

test('whole-site verification blocks module-only scope, partial cell coverage, and single-module CLI strict probe', async (t) => {
  const fx = makeCleanGateFixture();
  const h = makeHarness(t, fx);
  const game = { seed: 42, activeWorldId: fx.worldId, worldPorts: { complexes: [h.config] } };

  for (const [label, patch] of [
    ['review.scope = module', { review: { ...fx.review, scope: 'module' } }],
    ['review.scope = partial', { review: { ...fx.review, scope: 'partial' } }],
    ['review.wholeSite = false', { review: { ...fx.review, wholeSite: false } }],
    ['review.admission.ok = false', { review: { ...fx.review, admission: { ok: false } } }],
    ['measured.wholeSite = false', { measure: (site) => fx.measure(site, { top: { wholeSite: false } }) }],
    ['measured.status = unverified', { measure: (site) => fx.measure(site, { top: { status: 'unverified' } }) }],
  ]) {
    const cfg = { ...h.config, ...patch };
    const world = new ComplexWorld({ ...game, worldPorts: { complexes: [cfg] } });
    const prep = await world.prepare({ buildModules: true });
    assert.equal(prep.ok, false, `prepare should reject: ${label}`);
    assert.throws(() => world.restore(), /whole_site_unverified/, `restore should reject: ${label}`);
    assert.equal(world.preparedLibraries.size, 0, `candidate leaked for: ${label}`);
    world.dispose();
  }

  // 2-cell plan where measure only covers 1 cell or omits the 2nd interior or 2nd street fails closed
  const twoCellSpec = {
    version: 1,
    id: 'test_two_cell',
    revision: 1,
    modules: [{ id: 'gate_bay', interfaceId: 'entry_bay', sizeM: [4, 3, 4] }],
    groups: [{ id: 'front', atM: [0, 0, 0], repeat: [2, 1, 1], choices: ['gate_bay'], turn: 0 }],
    streets: [
      { group: 'front', index: [0, 0, 0], port: 'street' },
      { group: 'front', index: [1, 0, 0], port: 'street' },
    ],
  };
  const twoPlan = readComplexPlan(twoCellSpec);
  const twoPlanDigest = computeCanonicalStateHash(twoPlan);
  const twoEntry = Object.freeze({
    ...fx.entry,
    id: 'cx_test_two_cell_gate_bay',
    complexMeta: Object.freeze({ ...fx.entry.complexMeta, planId: 'test_two_cell' }),
  });
  const twoDigest = sha('two-cell-gate');
  const twoReview = {
    ...fx.review,
    planId: 'test_two_cell',
    planDigest: twoPlanDigest,
    reviewDigest: sha('two-cell-review'),
    digests: { gate_bay: [twoDigest, twoDigest, twoDigest] },
  };
  const partialCfg = {
    ...h.config,
    spec: twoCellSpec,
    loadEntries: async () => [twoEntry],
    prototypeDigests: { [twoEntry.id]: twoDigest },
    review: twoReview,
    measure: (site) => fx.measure(site), // only 1 of 2 cells!
  };
  const partialWorld = new ComplexWorld({ ...game, worldPorts: { complexes: [partialCfg] } });
  const pPrep = await partialWorld.prepare({ buildModules: true });
  assert.equal(pPrep.ok, false);
  assert.throws(() => partialWorld.restore(), /whole_site_unverified/);
  partialWorld.dispose();

  // Single-module CLI build probe passes module build, marks wholeSite & admission unverified, and fails --strict
  const probeRun = spawnSync(process.execPath, [CLI, '--prototypes', '--build', '--plan', 'courtyard_hotel', '--module', 'stair'], { encoding: 'utf8' });
  assert.equal(probeRun.status, 0, probeRun.stderr);
  const report = JSON.parse(probeRun.stdout);
  assert.equal(report.ok, true);
  assert.equal(report.probeStatus, 'passed');
  assert.equal(report.release.status, 'passed');
  assert.equal(report.wholeSite.status, 'unverified');
  assert.equal(report.admission.ok, false);

  const strictRun = spawnSync(process.execPath, [CLI, '--prototypes', '--build', '--plan', 'courtyard_hotel', '--module', 'stair', '--strict'], { encoding: 'utf8' });
  assert.equal(strictRun.status, 1);
});

test('async prepare generation supersedes stale calls, disposes failed candidates, and protects borrowed libraries', async (t) => {
  const fx = makeCleanGateFixture({ digestHex: sha('gen-gate') });
  let resolveSlow;
  let loadAttempt = 0;
  const h = makeHarness(t, fx, {
    loadEntries() {
      loadAttempt += 1;
      if (loadAttempt === 1) {
        return new Promise((resolve) => { resolveSlow = () => resolve([fx.entry]); });
      }
      return Promise.resolve([fx.entry]);
    },
  });
  const game = { seed: 42, activeWorldId: fx.worldId, worldPorts: { complexes: [h.config] } };
  const world = new ComplexWorld(game);
  t.after(() => world.dispose());

  // Overlapping prepare: gen 1 hangs while gen 2 completes
  const p1 = world.prepare({ buildModules: true });
  const p2 = world.prepare({ buildModules: true });
  const r2 = await p2;
  assert.equal(r2.ok, true, JSON.stringify(r2.sites));
  assert.equal(r2.stale, false);
  const gen2Lib = world.preparedLibraries.get(fx.siteId);
  assert.ok(gen2Lib && !gen2Lib.disposed);

  resolveSlow();
  const r1 = await p1;
  assert.equal(r1.ok, false);
  assert.equal(r1.stale, true);
  assert.equal(r1.superseded, true);
  assert.equal(r1.reason, 'superseded');
  assert.equal(world.preparedLibraries.get(fx.siteId), gen2Lib);
  assert.equal(gen2Lib.disposed, false);

  // World mounted with gen2Lib
  world.restore();
  assert.equal(world.active.size, 1);

  // Multi-site prepare where site B fails load disposes site A candidate atomically and keeps active site alive
  const fxA = makeCleanGateFixture({ siteId: 'cand_a', digestHex: sha('cand-a') });
  const fxB = makeCleanGateFixture({ siteId: 'cand_b', digestHex: sha('cand-b') });
  const hA = makeHarness(t, fxA);
  const hB = makeHarness(t, fxB, { loadEntries: async () => { throw new Error('boom'); } });
  game.worldPorts.complexes = [hA.config, hB.config];
  const failBatch = await world.prepare({ buildModules: true });
  assert.equal(failBatch.ok, false);
  assert.equal(world.preparedLibraries.has('cand_a'), false);
  assert.equal(world.preparedLibraries.has('cand_b'), false);
  assert.equal(gen2Lib.disposed, false);
  assert.equal(world.active.has(fx.siteId), true);

  // World change during in-flight prepare cancels and returns world_changed
  let resolveWorldChange;
  const hC = makeHarness(t, fxA, {
    loadEntries: () => new Promise((resolve) => { resolveWorldChange = () => resolve([fxA.entry]); }),
  });
  game.worldPorts.complexes = [hC.config];
  const pWorld = world.prepare({ buildModules: true });
  game.activeWorldId = 'world_beta';
  resolveWorldChange();
  const rWorld = await pWorld;
  assert.equal(rWorld.ok, false);
  assert.equal(rWorld.stale, true);
  assert.equal(rWorld.reason, 'world_changed');
  assert.equal(world.preparedLibraries.has('cand_a'), false);
  game.activeWorldId = fx.worldId;

  // Duplicate siteId rejected in prepare and restore
  game.worldPorts.complexes = [hA.config, hA.config];
  const dupPrep = await world.prepare({ buildModules: true });
  assert.equal(dupPrep.ok, false);
  assert.throws(() => world.restore(), /Duplicate complex site/);
  assert.equal(world.preparedLibraries.has('cand_a'), false);

  // Config mutation between prepare() and restore() rejected as stale_preparation and disposes candidate
  const freshWorld = new ComplexWorld({ seed: 42, activeWorldId: fxA.worldId, worldPorts: { complexes: [hA.config] } });
  t.after(() => freshWorld.dispose());
  assert.equal((await freshWorld.prepare({ buildModules: true })).ok, true);
  const stagedLib = freshWorld.preparedLibraries.get('cand_a');
  assert.ok(stagedLib && !stagedLib.disposed);
  hA.config.review.reviewDigest = sha('tampered-after-prepare');
  assert.throws(() => freshWorld.restore(), /stale_preparation/);
  assert.equal(stagedLib.disposed, true);
  assert.equal(freshWorld.preparedLibraries.size, 0);

  // Dispose during in-flight prepare marks stale and disposes candidate
  let resolveDisp;
  const hD = makeHarness(t, fxA, {
    loadEntries: () => new Promise((resolve) => { resolveDisp = () => resolve([fxA.entry]); }),
  });
  const dispWorld = new ComplexWorld({ seed: 42, activeWorldId: fxA.worldId, worldPorts: { complexes: [hD.config] } });
  const pDisp = dispWorld.prepare({ buildModules: true });
  dispWorld.dispose();
  dispWorld.dispose(); // idempotent
  assert.equal(dispWorld.disposed, true);
  resolveDisp();
  const rDisp = await pDisp;
  assert.equal(rDisp.ok, false);
  assert.equal(rDisp.stale, true);
  assert.equal(rDisp.reason, 'disposed');
  assert.throws(() => dispWorld.restore(), /disposed/);
  assert.equal((await dispWorld.prepare()).reason, 'disposed');

  // Caller-borrowed PrototypeLibrary is never disposed by ComplexWorld
  const borrowed = new PrototypeLibrary({ entries: [fxA.entry], digests: { [fxA.entry.id]: fxA.digestHex } });
  t.after(() => borrowed.dispose());
  const hBorrow = makeHarness(t, fxA, { loadPrototypes: false, prototypeLibrary: borrowed });
  const bWorld = new ComplexWorld({ seed: 42, activeWorldId: fxA.worldId, worldPorts: { complexes: [hBorrow.config] } });
  assert.equal((await bWorld.prepare({ buildModules: true })).ok, true);
  bWorld.restore();
  bWorld.dispose();
  assert.equal(borrowed.disposed, false);
});

test('revoking spatial or visibility evidence refuses swap, disposes candidate, and preserves disposable active site', async (t) => {
  const spatialWorld = new SpatialWorld();
  const spatialEvidence = createSpatialEvidence({ spatialWorld });
  let visRev = 3;
  const visListeners = new Set();
  const visibilityEvidence = {
    getRevision: () => visRev,
    subscribe: (fn) => { visListeners.add(fn); return () => visListeners.delete(fn); },
    invalidate(reason) {
      visRev += 1;
      for (const fn of [...visListeners]) fn({ revision: visRev, reason });
    },
  };
  t.after(() => spatialEvidence.dispose());

  const fxV1 = makeCleanGateFixture({ siteId: 'harbour_gate', digestHex: sha('gate-v1') });
  const hV1 = makeHarness(t, fxV1, { spatialEvidence, visibilityEvidence });
  const game = { seed: 42, activeWorldId: fxV1.worldId, worldPorts: { complexes: [hV1.config] } };
  const world = new ComplexWorld(game);

  assert.equal((await world.prepare({ buildModules: true })).ok, true);
  const libV1 = world.preparedLibraries.get('harbour_gate');
  world.restore();
  world.step({ x: 2, y: 0, z: 2 }, false);
  assert.equal((await world.active.get('harbour_gate').pending).ok, true);
  assert.equal(hV1.scene.children.filter((c) => c.isInstancedMesh).length, 1);
  assert.equal(hV1.acquired.length, 1);

  // Stage v2 with a different digest on the same siteId; v1 library stays alive while staged
  const fxV2 = makeCleanGateFixture({ siteId: 'harbour_gate', digestHex: sha('gate-v2') });
  const hV2 = makeHarness(t, fxV2, { spatialEvidence, visibilityEvidence });
  game.worldPorts.complexes = [hV2.config];
  const prepV2 = await world.prepare({ buildModules: true });
  assert.equal(prepV2.ok, true);
  const libV2 = world.preparedLibraries.get('harbour_gate');
  assert.notEqual(libV2, libV1);
  assert.equal(libV1.disposed, false, 'active v1 library must remain alive while v2 is staged');

  // Revoke spatial evidence before restore -> swap rejected, v2 candidate disposed, v1 stays mounted
  spatialEvidence.invalidate('site_revoked');
  assert.equal(world.active.get('harbour_gate').spatialStale, true);
  assert.throws(() => world.restore(), /spatial_revision_changed/);
  assert.equal(libV2.disposed, true, 'rejected v2 candidate library must be disposed');
  assert.equal(libV1.disposed, false, 'active v1 library must stay intact after rejected swap');
  assert.equal(world.preparedLibraries.get('harbour_gate'), libV1);
  assert.equal(world.active.get('harbour_gate').site.siteId, 'harbour_gate');
  assert.equal(hV1.scene.children.filter((c) => c.isInstancedMesh).length, 1);
  assert.equal(world.lastRejection.ok, false);

  // While stale, step() with a new interest revision does not acquire new streaming leases
  hV1.state.interestRev = 2;
  world.step({ x: 2, y: 0, z: 2 }, false);
  assert.equal(hV1.acquired.length, 1);

  // Visibility evidence invalidation between prepare and restore also blocks swap and disposes candidate
  const prepV3 = await world.prepare({ buildModules: true });
  assert.equal(prepV3.ok, true);
  const libV3 = world.preparedLibraries.get('harbour_gate');
  visibilityEvidence.invalidate('visibility_changed');
  assert.throws(() => world.restore(), /visibility_revision_changed/);
  assert.equal(libV3.disposed, true);
  assert.equal(libV1.disposed, false);

  // Spatial evidence changing mid-prepare rejects and disposes candidate
  let resolveMid;
  const hMid = makeHarness(t, fxV2, {
    spatialEvidence,
    visibilityEvidence,
    loadEntries: () => new Promise((resolve) => { resolveMid = () => resolve([fxV2.entry]); }),
  });
  game.worldPorts.complexes = [hMid.config];
  const pMid = world.prepare({ buildModules: true });
  spatialEvidence.invalidate('mid_prepare_change');
  resolveMid();
  const rMid = await pMid;
  assert.equal(rMid.ok, false);
  assert.equal(rMid.sites[0].reason, 'spatial_revision_changed');
  assert.equal(world.preparedLibraries.get('harbour_gate'), libV1);

  // Old site is still cleanly released on dispose()
  world.dispose();
  assert.equal(world.active.size, 0);
  assert.equal(world.preparedLibraries.size, 0);
  assert.equal(libV1.disposed, true);
  assert.equal(hV1.scene.children.length, 0);
  assert.equal(hV1.released.length, 1);
});

test('cross-domain portals, non-boolean probe returns, disposed spatial evidence, and change rollback fail closed', async (t) => {
  const fx = makeCleanGateFixture();
  const spatialWorld = new SpatialWorld();
  const spatialEvidence = createSpatialEvidence({ spatialWorld });
  t.after(() => spatialEvidence.dispose());

  const h = makeHarness(t, fx, { spatialEvidence, spatialOptions: { domainId: SpatialDomainId.OVERWORLD, floorId: 0 } });
  const baseGame = { seed: 42, activeWorldId: fx.worldId };

  // Expected sweep/visibility revision mismatch
  const staleRevCfg = { ...h.config, sweepRevision: spatialEvidence.getRevision() + 10 };
  const wRev = new ComplexWorld({ ...baseGame, worldPorts: { complexes: [staleRevCfg] } });
  assert.equal((await wRev.prepare({ buildModules: true })).ok, false);
  assert.throws(() => wRev.restore(), /stale_spatial_revision/);
  wRev.dispose();

  // Conflicting revision fields
  const conflictCfg = { ...h.config, sweepRevision: 1, spatialRevision: 2 };
  const wConf = new ComplexWorld({ ...baseGame, worldPorts: { complexes: [conflictCfg] } });
  assert.throws(() => wConf.restore(), /spatial_revision_conflict/);
  wConf.dispose();

  // Cross-domain port / room rejection with exact reason code
  const borrowed1 = new PrototypeLibrary({ entries: [fx.entry], digests: { [fx.entry.id]: fx.digestHex } });
  t.after(() => borrowed1.dispose());
  borrowed1.buildModule(fx.plan, fx.entry.complexMeta.moduleId);
  for (const [label, extra] of [
    ['cross-domain street port', { streetPort: { domainId: 99 } }],
    ['cross-domain targetDomainId', { hearthPort: { targetDomainId: 99 } }],
    ['cross-domain room', { interior: { domainId: 99 } }],
  ]) {
    const badCfg = {
      ...h.config,
      loadPrototypes: false,
      prototypeLibrary: borrowed1,
      measure: (site) => fx.measure(site, extra),
    };
    const wDom = new ComplexWorld({ ...baseGame, worldPorts: { complexes: [badCfg] } });
    assert.throws(() => wDom.restore(), /cross_domain_portal/, label);
    wDom.dispose();
  }

  // Real 2-cell passing portal pair with cross-domain or cross-floor tags hits cross_domain_portal / cross_floor_portal
  const twoSpec = {
    version: 1,
    id: 'test_portal_dom',
    revision: 1,
    modules: [{ id: 'bay', interfaceId: 'bay', sizeM: [8, 3, 8] }],
    groups: [{ id: 'rooms', atM: [0, 0, 0], repeat: [2, 1, 1], choices: ['bay'], turn: 0 }],
    streets: [{ group: 'rooms', index: [0, 0, 0], port: 'street' }],
  };
  const twoPlan = readComplexPlan(twoSpec);
  const twoDigest = sha('portal-dom-bay');
  const twoPlanDigest = computeCanonicalStateHash(twoPlan);
  const twoEntry = Object.freeze({
    id: 'cx_test_portal_dom_bay',
    name: 'Portal Dom Bay',
    pack: 'pack_test_complex',
    category: 'complex_prototype',
    groundOffsetY: 0,
    complexMeta: Object.freeze({
      planId: 'test_portal_dom',
      revision: 1,
      moduleId: 'bay',
      interfaceId: 'bay',
      sizeM: Object.freeze([8, 3, 8]),
      portals: Object.freeze([
        Object.freeze({ face: '+Z', centerM: Object.freeze([0, 1.35, 4]), widthM: 1.5, heightM: 2.2, role: 'street' }),
      ]),
      walkSurfaces: Object.freeze(['stone_floor']),
    }),
    build(options = {}) {
      const lod = options?.lodLevel ?? options?.lod ?? 0;
      const vs = lod === 0 ? 0.1 : lod === 1 ? 0.2 : 0.25;
      const dx = Math.round(8 / vs);
      const dy = Math.round(3 / vs);
      const dz = Math.round(8 / vs);
      const g = new VoxelCraftGrid(dx, dy, dz, { voxelSizeMeters: vs, materialKeys: ['matte_voxel'] });
      const wallT = Math.max(1, Math.round(0.4 / vs));
      const floorT = Math.max(1, Math.round(0.2 / vs));
      g.box(0, 0, 0, dx - 1, floorT - 1, dz - 1, 0x808080, 'matte_voxel');
      g.box(0, dy - 1, 0, dx - 1, dy - 1, dz - 1, 0x707070, 'matte_voxel');
      g.box(0, floorT, 0, wallT - 1, dy - 2, dz - 1, 0x909090, 'matte_voxel');
      g.box(dx - wallT, floorT, 0, dx - 1, dy - 2, dz - 1, 0x909090, 'matte_voxel');
      g.box(0, floorT, 0, dx - 1, dy - 2, wallT - 1, 0x909090, 'matte_voxel');
      g.box(0, floorT, dz - wallT, dx - 1, dy - 2, dz - 1, 0x909090, 'matte_voxel');
      const doorHalf = Math.max(2, Math.floor(0.75 / vs));
      const cx = Math.floor(dx / 2);
      for (let z = dz - wallT; z < dz; z += 1) {
        for (let y = floorT; y <= dy - 2; y += 1) {
          for (let x = cx - doorHalf; x < cx + doorHalf; x += 1) g.clear(x, y, z);
        }
      }
      options.inspectGrid?.(g, 'root');
      const handle = buildCraftAssetHandle(twoEntry.id, g, { lodLevel: 0 });
      handle.complexMeta = twoEntry.complexMeta;
      handle.kineticParts = [];
      return handle;
    },
  });
  const borrowed2 = new PrototypeLibrary({ entries: [twoEntry], digests: { [twoEntry.id]: twoDigest } });
  t.after(() => borrowed2.dispose());
  assert.equal(borrowed2.buildModule(twoPlan, 'bay').ok, true);
  const measureTwo = (leftTag, rightTag) => (site) => {
    const cells = site.query(site.plan);
    const at = (x, z) => [(x + 0.5) * 0.25, 0, (z + 0.5) * 0.25];
    const id0 = site.get('rooms', [0, 0, 0]).id;
    const id1 = site.get('rooms', [1, 0, 0]).id;
    const solid = (x, y, z) => {
      if (!y) return true;
      if (x === 3 || x === 60) return z >= 3 && z <= 25;
      if (z === 3 || z === 25) return x >= 3 && x <= 60 && (z === 3 || x < 13 || x > 19);
      return x === 31 && z >= 3 && z <= 25 && (z < 13 || z > 19);
    };
    const grid = { origin: [0, -0.25, 0], dimX: 64, dimY: 14, dimZ: 32, cellM: 0.25, solid };
    return {
      cells,
      interiors: [
        { cellId: id0, grid: { ...grid, dimX: 35 }, ports: [{ port: 'street', at: at(16, 28) }, { port: 'east', at: at(29, 16) }] },
        { cellId: id1, grid, ports: [{ port: 'west', at: at(34, 16) }, { port: 'bed', at: at(48, 16) }] },
      ],
      portals: [{
        left: { cellId: id0, port: 'east', at: [8, 0, 4.125], normal: [1, 0, 0], widthM: 1.5, clearHeightM: 2.5, open: true, walkCells: [29, 30, 31].map((x) => at(x, 16)), ...leftTag },
        right: { cellId: id1, port: 'west', at: [8, 0, 4.125], normal: [-1, 0, 0], widthM: 1.5, clearHeightM: 2.5, open: true, walkCells: [34, 33, 32].map((x) => at(x, 16)), ...rightTag },
      }],
      targets: [endpointKey(id1, 'bed')],
    };
  };
  const makeTwoCfg = (leftTag, rightTag) => ({
    ...h.config,
    siteId: 'portal_dom_site',
    spec: twoSpec,
    loadPrototypes: false,
    prototypeLibrary: borrowed2,
    review: {
      status: 'passed',
      siteId: 'portal_dom_site',
      planId: 'test_portal_dom',
      revision: 1,
      planDigest: twoPlanDigest,
      reviewDigest: sha('portal-dom-review'),
      reviewer: 'independent_auditor',
      author: 'module_author',
      digests: { bay: [twoDigest, twoDigest, twoDigest] },
      findings: [],
    },
    measure: measureTwo(leftTag, rightTag),
    interest: (site, pos) => ({ box: site.plan, revision: 1, focus: [pos.x, pos.y, pos.z], occupied: [site.get('rooms', [0, 0, 0]).id], pinned: [], visible: [] }),
  });
  const wTwoOk = new ComplexWorld({ ...baseGame, worldPorts: { complexes: [makeTwoCfg({}, {})] } });
  wTwoOk.restore();
  assert.equal(wTwoOk.active.size, 1);
  wTwoOk.dispose();

  const wTwoDom = new ComplexWorld({ ...baseGame, worldPorts: { complexes: [makeTwoCfg({ domainId: 0 }, { domainId: 1 })] } });
  assert.throws(() => wTwoDom.restore(), /cross_domain_portal/);
  wTwoDom.dispose();

  const wTwoFl = new ComplexWorld({ ...baseGame, worldPorts: { complexes: [makeTwoCfg({ floorId: 0 }, { floorId: 1 })] } });
  assert.throws(() => wTwoFl.restore(), /cross_floor_portal/);
  wTwoFl.dispose();

  // Probe returning undefined (non-boolean-false) fails closed as spatial_sweep_unverified
  const weirdSpatial = {
    getRevision: () => 1,
    createSweepProbe: () => ({ revision: 1, domainId: 0, floorId: 0, probe: () => undefined }),
  };
  const hWeird = makeHarness(t, fx, { spatialEvidence: weirdSpatial });
  const wWeird = new ComplexWorld({ ...baseGame, worldPorts: { complexes: [hWeird.config] } });
  await wWeird.prepare({ buildModules: true });
  assert.throws(() => wWeird.restore(), /spatial_sweep_unverified/);
  wWeird.dispose();

  // SpatialEvidence missing getRevision fails closed
  const noRevSpatial = { createSweepProbe: () => ({ revision: 1, probe: () => false }) };
  const hNoRev = makeHarness(t, fx, { spatialEvidence: noRevSpatial });
  const wNoRev = new ComplexWorld({ ...baseGame, worldPorts: { complexes: [hNoRev.config] } });
  await wNoRev.prepare({ buildModules: true });
  assert.throws(() => wNoRev.restore(), /invalid_spatial_evidence/);
  wNoRev.dispose();

  // change() rolls back when spatialEvidence is disposed after mount
  const tempSpatial = createSpatialEvidence({ spatialWorld: new SpatialWorld() });
  const hChange = makeHarness(t, fx, { spatialEvidence: tempSpatial });
  const wChange = new ComplexWorld({ ...baseGame, worldPorts: { complexes: [hChange.config] } });
  t.after(() => wChange.dispose());
  assert.equal((await wChange.prepare({ buildModules: true })).ok, true);
  wChange.restore();
  const beforeSnap = wChange.serialize();
  tempSpatial.dispose();
  const ch = wChange.change(fx.siteId, { group: 'front', index: [0, 0, 0], roomId: 'r1', revision: 1 });
  assert.equal(ch.ok, false);
  assert.equal(ch.reason, 'unverified_spatial');
  assert.deepEqual(wChange.serialize(), beforeSnap);

  // Also rejects fresh prepare/restore with already-disposed spatialEvidence
  const wDisp = new ComplexWorld({ ...baseGame, worldPorts: { complexes: [hChange.config] } });
  assert.equal((await wDisp.prepare({ buildModules: true })).ok, false);
  assert.throws(() => wDisp.restore(), /spatial_evidence_disposed/);
  wDisp.dispose();
});

test('real hotel stair-landing, stacked 2-story stair, palace gate-court, wall dims, and X-seam spanM bug evidence', async (t) => {
  const lib = new PrototypeLibrary();
  t.after(() => lib.dispose());
  await lib.load();

  // Hotel stair connects to landing (both Z-normal cores)
  for (const [stairGroup, landingGroup] of [['west_core', 'nw_landing'], ['back_core', 'se_landing']]) {
    const res = lib.measureAddress({
      plan: HOTEL_PLAN,
      siteId: 'hotel_seam',
      seed: 1,
      group: stairGroup,
      index: [0, 0, 0],
      neighbors: [{ group: landingGroup, index: [0, 0, 0] }],
      sample: FLAT_SAMPLE,
    });
    assert.equal(res.travel.proofs.length, 1, `${stairGroup} <-> ${landingGroup}`);
    assert.equal(res.travel.proofs[0].status, 'passed');
    assert.ok(res.findings.every((f) => f.code === 'missing_streets'));
  }

  // Stacked 2-story hotel stair walks continuously across the 4.00 -> 4.20 m inter-story seam at LOD1 & LOD2
  const stairEntry = lib.getEntry('courtyard_hotel', 1, 'stair').entry;
  for (const lod of [1, 2]) {
    const snap = captureVoxelGrid(stairEntry, lod);
    const { dimX, dimY, dimZ, vs, solid } = snap;
    const strideY = dimX * dimZ;
    const stackedGrid = {
      origin: [0, -vs, 0],
      dimX,
      dimY: dimY * 2 + 1,
      dimZ,
      cellM: vs,
      solid(x, y, z) {
        if (y === 0) return true;
        const ly = (y - 1) % dimY;
        return solid[ly * strideY + z * dimX + x] === 1;
      },
    };
    const ws = walkSurface(stackedGrid, PROFILE);
    assert.notEqual(ws.status, 'unverified');
    assert.ok(ws.size > 0);
    const seen = new Uint8Array(ws.size);
    const queue = [];
    let maxY = 0;
    for (let i = 0; i < ws.size; i += 1) {
      if (ws.at(i)[1] <= 0.3) {
        seen[i] = 1;
        queue.push(i);
      }
    }
    assert.ok(queue.length > 0, `expected ground stair nodes at LOD${lod}`);
    for (let head = 0; head < queue.length; head += 1) {
      const cur = queue[head];
      const cy = ws.at(cur)[1];
      if (cy > maxY) maxY = cy;
      for (let d = 0; d < 4; d += 1) {
        const nxt = ws.neighbor(cur, d);
        if (nxt >= 0 && !seen[nxt]) {
          seen[nxt] = 1;
          queue.push(nxt);
        }
      }
    }
    assert.ok(maxY >= 4.2 - 1e-6, `stacked stair LOD${lod} reached only y=${maxY}`);
  }

  // Palace gate connects to courtyard approach; palace stairs connect to approach; north_gate passes
  const gateCourt = lib.measureAddress({
    plan: PALACE_PLAN,
    siteId: 'palace_seam',
    seed: 1,
    group: 'south_gate',
    index: [0, 0, 0],
    neighbors: [{ group: 'approach', index: [0, 0, 9] }],
    sample: FLAT_SAMPLE,
  });
  assert.equal(gateCourt.travel.proofs.length, 1);
  assert.equal(gateCourt.travel.proofs[0].status, 'passed');
  assert.ok(gateCourt.findings.some((f) => f.code === 'unlisted_room'));
  assert.ok(!gateCourt.findings.some((f) => f.code === 'missing_grid'));

  const palaceStairs = lib.measureAddress({
    plan: PALACE_PLAN,
    siteId: 'palace_seam',
    seed: 1,
    group: 'stairs',
    index: [0, 0, 0],
    neighbors: [{ group: 'approach', index: [0, 0, 0] }],
    sample: FLAT_SAMPLE,
  });
  assert.equal(palaceStairs.travel.proofs.length, 1);
  assert.equal(palaceStairs.travel.proofs[0].status, 'passed');

  const northGate = lib.measureAddress({
    plan: PALACE_PLAN,
    siteId: 'palace_seam',
    seed: 1,
    group: 'north_gate',
    index: [0, 0, 0],
    sample: FLAT_SAMPLE,
  });
  assert.equal(northGate.ok, true, JSON.stringify(northGate.findings));

  // Palace wall exact 8x4x4 -> 80x40x40 / 40x20x20 / 32x16x16 across 3 LODs
  const wallRep = lib.buildModule(PALACE_PLAN, 'wall');
  assert.equal(wallRep.ok, true, JSON.stringify(wallRep.findings));
  assert.deepEqual(wallRep.lods.map((l) => l.voxelSizeMeters), [0.1, 0.2, 0.25]);
  assert.deepEqual(wallRep.lods.map((l) => [...l.gridDims]), [[80, 40, 40], [40, 20, 20], [32, 16, 16]]);

  // Direct evidence for out-of-lock PrototypeLibrary.js:2653 spanM[0] bug on X-normal seams:
  // nw_landing + nw_junction share axis=0 with spanM=[[0,4],[8,16]] (Y, Z).
  // Unshifted Z=[8,16] does not overlap spanM[0]=[0,4], so measureAddress skips the seam proof;
  // shifting Z by -10 moves Z into [-2,6], overlapping [0,4], proving the actual seam passes.
  const { site } = createComplexSite({ plan: HOTEL_PLAN, siteId: 'x_seam', seed: 1, sample: FLAT_SAMPLE });
  const bounds = site.boundaries([site.get('nw_landing', [0, 0, 0]), site.get('nw_junction', [0, 0, 0])]);
  assert.equal(bounds.length, 1);
  assert.equal(bounds[0].axis, 0);
  assert.deepEqual(bounds[0].spanM, [[0, 4], [8, 16]]);

  const unshifted = lib.measureAddress({
    plan: HOTEL_PLAN,
    siteId: 'x_seam',
    seed: 1,
    group: 'nw_landing',
    index: [0, 0, 0],
    neighbors: [{ group: 'nw_junction', index: [0, 0, 0] }],
    sample: FLAT_SAMPLE,
  });
  const shifted = lib.measureAddress({
    plan: HOTEL_PLAN,
    siteId: 'x_seam',
    seed: 1,
    group: 'nw_landing',
    index: [0, 0, 0],
    neighbors: [{ group: 'nw_junction', index: [0, 0, 0] }],
    transform: { at: [0, 0, -10], turn: 0 },
    sample: FLAT_SAMPLE,
  });
  // Known out-of-lock bug at src/world/complex/PrototypeLibrary.js:2653 (spanM[0] vs spanM[1] when axis === 0)
  assert.equal(unshifted.travel.proofs.length, 0);
  assert.equal(shifted.travel.proofs.length, 1);
  assert.equal(shifted.travel.proofs[0].status, 'passed');

  lib.dispose();
  assert.equal(lib.activeGeometryCount, 0);
  assert.equal(lib.activeGridCount, 0);
});

test('real single-cell hotel lobby and palace gate pilot studies mount, refuse revoked swap, and release cleanly', async (t) => {
  const realLib = new PrototypeLibrary();
  t.after(() => realLib.dispose());
  await realLib.load();

  const lobbyEntry = realLib.getEntry('courtyard_hotel', 1, 'lobby').entry;
  const gateEntry = realLib.getEntry('palace_precinct', 1, 'gate').entry;

  const makePilotCase = (planId, moduleId, interfaceId, groupId, entry, innerPort) => {
    const digestHex = sha(`real:${planId}:${moduleId}`);
    const spec = {
      version: 1,
      id: planId,
      revision: 1,
      modules: [{ id: moduleId, interfaceId, sizeM: [8, 4, 8] }],
      groups: [{ id: groupId, atM: [0, 0, 0], repeat: [1, 1, 1], choices: [moduleId], turn: 0 }],
      streets: [{ group: groupId, index: [0, 0, 0], port: 'street' }],
    };
    const planDigest = computeCanonicalStateHash(readComplexPlan(spec));
    const siteId = `${planId}_${moduleId}_pilot`;
    return {
      siteId,
      spec,
      entry,
      digestHex,
      groupId,
      review: {
        status: 'passed',
        siteId,
        planId,
        revision: 1,
        planDigest,
        reviewDigest: sha(`review:${siteId}:${planDigest}:${digestHex}`),
        reviewer: 'independent_auditor',
        author: 'cx_author',
        worldId: 'world_alpha',
        worldSeed: 'seed_alpha',
        wholeSite: true,
        digests: { [moduleId]: [digestHex, digestHex, digestHex] },
        findings: [],
      },
      measure: makeRealSingleCellMeasure(entry, groupId, innerPort),
    };
  };

  const hotelCase = makePilotCase('courtyard_hotel', 'lobby', 'lobby', 'south_entry', lobbyEntry, 'courtyard_link');
  const palaceCase = makePilotCase('palace_precinct', 'gate', 'gate', 'south_gate', gateEntry, 'precinct_approach');

  const spatialWorld = new SpatialWorld();
  const spatialEvidence = createSpatialEvidence({ spatialWorld });
  const scene = new THREE.Group();
  const material = new THREE.MeshBasicMaterial();
  t.after(() => { spatialEvidence.dispose(); material.dispose(); });

  const toConfig = (c) => ({
    siteId: c.siteId,
    spec: c.spec,
    worldId: 'world_alpha',
    world: { generatorVersion: 1, worldSeed: 'seed_alpha', worldId: 'world_alpha' },
    loadPrototypes: true,
    loadEntries: async () => [c.entry],
    prototypeDigests: { [c.entry.id]: c.digestHex },
    sample: FLAT_SAMPLE,
    spatialEvidence,
    scene,
    sectorM: 16,
    materials: new Map([['opaque_voxel', material]]),
    caps: { near: 2, mid: 1, far: 1 },
    frameCaps: { calls: 8, vertices: 500000, bytes: 50000000 },
    review: structuredClone(c.review),
    measure: c.measure,
    interest: (site, pos) => ({
      box: site.plan,
      revision: 1,
      focus: [pos.x, pos.y, pos.z],
      occupied: [site.get(c.groupId, [0, 0, 0]).id],
      pinned: [],
      visible: [],
    }),
    otherRoots: () => [],
    async acquire({ cell }) {
      const root = new THREE.Group();
      root.name = cell.id;
      return { root, release() { root.removeFromParent(); } };
    },
  });

  const game = { seed: 9, activeWorldId: 'world_alpha', worldPorts: { complexes: [toConfig(hotelCase)] } };
  const world = new ComplexWorld(game);

  const prepHotel = await world.prepare({ buildModules: true });
  assert.equal(prepHotel.ok, true, JSON.stringify(prepHotel.sites));
  const hotelLib = world.preparedLibraries.get(hotelCase.siteId);
  assert.equal(hotelLib.activeGeometryCount, 3);
  world.restore();
  world.step({ x: 4, y: 0, z: 4 }, false);
  assert.equal((await world.active.get(hotelCase.siteId).pending).ok, true);
  assert.ok(scene.children.some((c) => c.isInstancedMesh), 'expected real hotel lobby InstancedMesh');

  // Stage palace gate pilot, revoke spatial evidence, confirm hotel stays mounted and palace candidate is disposed
  game.worldPorts.complexes = [toConfig(palaceCase)];
  const prepPalace = await world.prepare({ buildModules: true });
  assert.equal(prepPalace.ok, true, JSON.stringify(prepPalace.sites));
  const palaceLib = world.preparedLibraries.get(palaceCase.siteId);
  assert.equal(palaceLib.activeGeometryCount, 3);
  spatialEvidence.invalidate('revoked_before_swap');
  assert.throws(() => world.restore(), /spatial_revision_changed/);
  assert.equal(palaceLib.disposed, true);
  assert.equal(palaceLib.activeGeometryCount, 0);
  assert.equal(world.active.has(hotelCase.siteId), true);
  assert.equal(hotelLib.disposed, false);

  // Re-prepare palace gate cleanly at new revision and swap atomically; hotel library is released
  const prepPalace2 = await world.prepare({ buildModules: true });
  assert.equal(prepPalace2.ok, true, JSON.stringify(prepPalace2.sites));
  const palaceLib2 = world.preparedLibraries.get(palaceCase.siteId);
  world.restore();
  assert.equal(hotelLib.disposed, true);
  assert.equal(hotelLib.activeGeometryCount, 0);
  assert.equal(world.active.has(palaceCase.siteId), true);
  world.step({ x: 4, y: 0, z: 4 }, false);
  assert.equal((await world.active.get(palaceCase.siteId).pending).ok, true);
  assert.ok(scene.children.some((c) => c.isInstancedMesh), 'expected real palace gate InstancedMesh');

  world.dispose();
  assert.equal(palaceLib2.disposed, true);
  assert.equal(palaceLib2.activeGeometryCount, 0);
  assert.equal(world.active.size, 0);
  assert.equal(scene.children.length, 0);
});
