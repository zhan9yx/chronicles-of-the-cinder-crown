/**
 * @file tests/turn22-cx-u.test.js
 * Turn 22 WP-22U (A8): verifies the 6 courtyard_hotel room-zone & cap prototypes
 * (accessible, suite, twin, service, shop, crown) across native 0.10/0.20/0.25m
 * LOD tiers, single-channel opaque_voxel batching, single final inspectGrid('root')
 * callback, cross-LOD portal/walkability consistency, owned BufferGeometry release,
 * neighbor seam proofs, and strict rejection paths.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import studies from '../docs/voxel_v3/complex_studies.json' with { type: 'json' };
import { readComplexPlan } from '../src/world/architecture/ComplexPlan.js';
import { walkSurface } from '../src/world/architecture/WalkSurface.js';
import { DEFAULT_CAPSULE_CONFIG } from '../src/physics/KinematicCapsule.js';
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import { createComplexSite } from '../src/world/complex/ComplexSite.js';
import { PrototypeLibrary } from '../src/world/complex/PrototypeLibrary.js';
import { verifyPortal, walkProfile } from '../src/world/complex/PortalProof.js';

const CLI = resolve('scripts/engineering/check-complex-plans.mjs');
const PACK_DIR = 'src/content/packs/complex_prototypes';
const TARGET_MODULES = Object.freeze([
  'accessible',
  'suite',
  'twin',
  'service',
  'shop',
  'crown',
]);
const EXPECTED_VS = Object.freeze([0.1, 0.2, 0.25]);
const EXPECTED_DIMS = Object.freeze([
  [80, 40, 80],
  [40, 20, 40],
  [32, 16, 32],
]);
const EXPECTED_NAMED_EXPORTS = Object.freeze({
  accessible: ['complexMeta'],
  suite: [],
  twin: ['build'],
  service: ['build'],
  shop: ['complexMeta'],
  crown: [],
});
const EXPECTED_INTERFACES = Object.freeze({
  accessible: 'room_bay',
  suite: 'room_bay',
  twin: 'room_bay',
  service: 'service',
  shop: 'shop',
  crown: 'crown',
});

const HOTEL_SPEC = studies.find((p) => p.id === 'courtyard_hotel');
const HOTEL_PLAN = readComplexPlan(HOTEL_SPEC);

function sha256File(relPath) {
  return createHash('sha256').update(readFileSync(resolve(relPath))).digest('hex');
}

function makeSixModuleSubPlan() {
  return readComplexPlan({
    version: 1,
    id: 'courtyard_hotel',
    revision: 1,
    modules: TARGET_MODULES.map((id) => ({
      id,
      interfaceId: EXPECTED_INTERFACES[id],
      sizeM: [8, 4, 8],
    })),
    groups: [
      { id: 'rooms', atM: [0, 4, 0], repeat: [1, 1, 1], choices: ['accessible', 'suite', 'twin'], turn: 0 },
      { id: 'srv', atM: [0, 0, 8], repeat: [1, 1, 1], choices: ['service'], turn: 0 },
      { id: 'retail', atM: [8, 0, 0], repeat: [1, 1, 1], choices: ['shop'], turn: 0 },
      { id: 'cap', atM: [16, 0, 0], repeat: [1, 1, 1], choices: ['crown'], turn: 0 },
    ],
    streets: [{ group: 'srv', index: [0, 0, 0], port: 'street' }],
  });
}

function cloneEntryWithBuild(entry, build) {
  return Object.freeze({
    id: entry.id,
    name: entry.name,
    pack: entry.pack,
    category: entry.category,
    groundOffsetY: entry.groundOffsetY,
    complexMeta: entry.complexMeta,
    build,
  });
}

test('all 6 modules drop voxelSizeMeters overrides, keep exact export surface, and load lazily', async (t) => {
  for (const modId of TARGET_MODULES) {
    const relPath = `${PACK_DIR}/cx_courtyard_hotel_${modId}.js`;
    const src = readFileSync(resolve(relPath), 'utf8');
    assert.equal(/\bvoxelSizeMeters\s*=/.test(src), false, `${modId} must not override voxelSizeMeters`);
    assert.equal(/\b0\.40?m\b/.test(src.replace(/Y\s*=\s*0\.4m/g, '')), false, `${modId} has stale 0.4m LOD comment`);
    assert.equal(/inspectGrid\??\.\([^)]*lod\$\{/.test(src), false, `${modId} must not pass lodN tag`);

    const ns = await import(`../${relPath}`);
    const named = Object.keys(ns).filter((k) => k !== 'default').sort();
    assert.deepEqual(named, EXPECTED_NAMED_EXPORTS[modId], `${modId} unexpected named exports`);
    assert.equal(ns.default.id, `cx_courtyard_hotel_${modId}`);
  }

  const lib = new PrototypeLibrary();
  t.after(() => lib.dispose());
  await lib.load();
  const inv = lib.inspectPlan(HOTEL_PLAN);
  assert.equal(inv.metadataStatus, 'passed');
  assert.equal(lib.builtCount, 0);
  assert.equal(lib.activeGeometryCount, 0);
  for (const modId of TARGET_MODULES) {
    const row = inv.modules.find((m) => m.moduleId === modId);
    assert.ok(row, `${modId} missing from inventory`);
    assert.equal(row.matched, true);
    assert.equal(row.built, false);
    assert.equal(row.interfaceId, EXPECTED_INTERFACES[modId]);
    assert.deepEqual(row.sizeM, [8, 4, 8]);
  }
});

test('all 6 modules pass direct build contract: single root inspectGrid, native voxel sizes, idempotent dispose', async () => {
  for (const modId of TARGET_MODULES) {
    const ns = await import(`../${PACK_DIR}/cx_courtyard_hotel_${modId}.js`);
    const entry = ns.default;

    // Default / undefined options must work without throwing
    const defaultHandle = entry.build();
    assert.equal(defaultHandle.stats.voxelSizeMeters, 0.1, `${modId} default lod should be 0.1m`);
    defaultHandle.dispose();
    defaultHandle.dispose();
    assert.equal(defaultHandle.isDisposed(), true);

    for (const lod of [0, 1, 2]) {
      const calls = [];
      let snapSolid = 0;
      const opt = lod === 1 ? { lod } : { lodLevel: lod };
      const handle = entry.build({
        ...opt,
        inspectGrid(g, tag) {
          calls.push({ tag, dimX: g.dimX, dimY: g.dimY, dimZ: g.dimZ, vs: g.voxelSizeMeters });
          for (let y = 0; y < g.dimY; y += 1) {
            for (let z = 0; z < g.dimZ; z += 1) {
              for (let x = 0; x < g.dimX; x += 1) {
                if (g.isSolid(x, y, z)) snapSolid += 1;
              }
            }
          }
        },
      });
      try {
        assert.equal(calls.length, 1, `${modId} lod${lod} must call inspectGrid once`);
        assert.equal(calls[0].tag, 'root', `${modId} lod${lod} tag must be root`);
        assert.equal(calls[0].vs, EXPECTED_VS[lod], `${modId} lod${lod} voxelSizeMeters`);
        assert.deepEqual([calls[0].dimX, calls[0].dimY, calls[0].dimZ], EXPECTED_DIMS[lod], `${modId} lod${lod} dims`);
        const probe = new VoxelCraftGrid(2, 2, 2, { voxelSizeMeters: calls[0].vs });
        assert.equal(probe.voxelSizeMeters, calls[0].vs, `${modId} lod${lod} must fit kernel clamp`);
        assert.equal(handle.stats.voxelSizeMeters, EXPECTED_VS[lod], `${modId} lod${lod} stats vs`);
        assert.equal(handle.stats.solidVoxels, snapSolid, `${modId} lod${lod} stats solidVoxels`);
        assert.ok(handle.stats.distinctColorCount >= 5, `${modId} lod${lod} distinct colors preserved`);
        assert.ok(handle.stats.aoModulatedVertexRatio > 0.1, `${modId} lod${lod} baked AO active`);
        if (modId === 'accessible' || modId === 'shop' || modId === 'twin' || modId === 'service' || lod === 2) {
          assert.equal(handle.stats.drawCalls, 1, `${modId} lod${lod} should be single draw call`);
        }
      } finally {
        handle.dispose();
        handle.dispose();
        assert.equal(handle.isDisposed(), true);
      }
    }
  }
});

test('all 6 modules pass 3-LOD PrototypeLibrary build, single-channel batching, portal semantics, and full release', async (t) => {
  const digests = {};
  for (const modId of TARGET_MODULES) {
    const entryId = `cx_courtyard_hotel_${modId}`;
    digests[entryId] = sha256File(`${PACK_DIR}/${entryId}.js`);
  }
  const lib = new PrototypeLibrary({ digests });
  t.after(() => lib.dispose());
  await lib.load();

  const reports = new Map();
  for (const modId of TARGET_MODULES) {
    const rep = lib.buildModule(HOTEL_PLAN, modId, { keepGeometries: true, keepGrids: true });
    reports.set(modId, rep);
    assert.equal(rep.ok, true, `${modId} findings: ${JSON.stringify(rep.findings)}`);
    assert.equal(rep.status, 'passed', modId);
    assert.equal(rep.geometryStatus, 'passed', modId);
    assert.equal(rep.gridStatus, 'passed', modId);
    assert.deepEqual(rep.findings, [], modId);
    assert.equal(rep.channel, 'opaque_voxel', modId);

    for (const lod of [0, 1, 2]) {
      const lr = rep.lods[lod];
      assert.equal(lr.status, 'passed', `${modId} lod${lod}`);
      assert.equal(lr.hasGrid, true, `${modId} lod${lod}`);
      assert.equal(lr.inspectGridCalls, 1, `${modId} lod${lod}`);
      assert.deepEqual(lr.inspectGridTags, ['root'], `${modId} lod${lod}`);
      assert.equal(lr.voxelSizeMeters, EXPECTED_VS[lod], `${modId} lod${lod}`);
      assert.deepEqual(lr.gridDims, EXPECTED_DIMS[lod], `${modId} lod${lod}`);
      assert.deepEqual(lr.gridSpanM, [8, 4, 8], `${modId} lod${lod}`);
      assert.deepEqual(lr.bounds.min, [-4, 0, -4], `${modId} lod${lod} min`);
      assert.deepEqual(lr.bounds.max, [4, 4, 4], `${modId} lod${lod} max`);
      assert.deepEqual(lr.bounds.extent, [8, 4, 8], `${modId} lod${lod} extent`);
      assert.equal(lr.channel, 'opaque_voxel', `${modId} lod${lod}`);
      assert.deepEqual(lr.channels, ['opaque_voxel'], `${modId} lod${lod}`);
      assert.equal(lr.handleDisposed, true, `${modId} lod${lod}`);
      assert.equal(lr.walkability.walkable, true, `${modId} lod${lod}`);
    }

    // Strict monotonic LOD simplification (no near-LOD reuse)
    const [l0, l1, l2] = rep.lods;
    assert.ok(l2.vertexCount < l1.vertexCount && l1.vertexCount < l0.vertexCount, `${modId} vertex LOD order`);
    assert.ok(l2.triangleCount < l1.triangleCount && l1.triangleCount < l0.triangleCount, `${modId} triangle LOD order`);
    assert.ok(l2.solidVoxels < l1.solidVoxels && l1.solidVoxels < l0.solidVoxels, `${modId} solid LOD order`);
  }

  // accessible & shop eliminated metallic_forged split across all 3 LODs
  for (const modId of ['accessible', 'shop']) {
    for (const lr of reports.get(modId).lods) {
      assert.deepEqual(lr.materialKeys, ['matte_voxel'], `${modId} lod${lr.lod} materialKeys`);
      assert.equal(lr.meshCount, 1, `${modId} lod${lr.lod} meshCount`);
    }
  }
  // accessible retains full LOD0/1 sculpted vertex geometry (24268 / 9800) while LOD2 drops to simplified shell
  assert.equal(reports.get('accessible').lods[0].vertexCount, 24268);
  assert.equal(reports.get('accessible').lods[1].vertexCount, 9800);
  assert.ok(reports.get('accessible').lods[2].vertexCount < 3000);
  assert.equal(reports.get('shop').lods[0].vertexCount, 29752);
  assert.equal(reports.get('shop').lods[1].vertexCount, 9752);
  assert.ok(reports.get('shop').lods[2].vertexCount < 3000);

  // Per-module portal & connectivity checks across all 3 LODs
  for (const lod of [0, 1, 2]) {
    const accDoor = reports.get('accessible').lods[lod].portals[0];
    assert.equal(accDoor.key, '-Z:accessible_corridor_door');
    assert.equal(accDoor.open, true);
    assert.equal(accDoor.hasStance, true);
    assert.ok(accDoor.openWidthM >= 1.5, `accessible lod${lod} width ${accDoor.openWidthM}`);
    assert.ok(accDoor.clearHeightM >= 2.4, `accessible lod${lod} height ${accDoor.clearHeightM}`);
    assert.ok(accDoor.anchorAt[1] <= DEFAULT_CAPSULE_CONFIG.maxStepUp, `accessible lod${lod} floor height`);

    for (const modId of ['suite', 'twin']) {
      const door = reports.get(modId).lods[lod].portals[0];
      assert.equal(door.key, '-Z:corridor_door');
      assert.equal(door.open, true);
      assert.equal(door.hasStance, true);
      assert.ok(door.openWidthM >= 1.2, `${modId} lod${lod} width ${door.openWidthM}`);
      assert.ok(door.clearHeightM >= 2.2, `${modId} lod${lod} height ${door.clearHeightM}`);
    }

    assert.deepEqual(
      reports.get('service').lods[lod].walkability.semantic.connectedPairs,
      [['+Z:street', '-Z:back_of_house']],
      `service lod${lod} through-connectivity`
    );
    assert.deepEqual(
      reports.get('shop').lods[lod].walkability.semantic.connectedPairs,
      [['+Z:street_shopfront', '-Z:gallery_link']],
      `shop lod${lod} through-connectivity`
    );

    const crownCap = reports.get('crown').lods[lod].portals[0];
    assert.equal(crownCap.key, '-Y:stair_roof_cap');
    assert.equal(crownCap.vertical, true);
    assert.equal(crownCap.open, false);
    assert.equal(crownCap.hasStance, false);
  }

  // Verified render library export & owned BufferGeometry tracking
  const subPlan = makeSixModuleSubPlan();
  const exported = lib.toRenderLibrary(subPlan, { requireVerified: true, requireDigest: true });
  assert.equal(exported.ok, true, JSON.stringify(exported.findings));
  assert.equal(exported.library.size, 6);
  assert.equal(lib.builtCount, 6);
  assert.equal(lib.activeGeometryCount, 18);
  assert.equal(lib.activeGridCount, 18);

  for (const modId of TARGET_MODULES) {
    const levels = exported.library.get(modId);
    assert.equal(levels.length, 3);
    const disposed = [0, 0, 0];
    for (const lod of [0, 1, 2]) {
      assert.equal(levels[lod].channel, 'opaque_voxel');
      assert.equal(levels[lod].digest, digests[`cx_courtyard_hotel_${modId}`]);
      levels[lod].geometry.addEventListener('dispose', () => { disposed[lod] += 1; });
    }
    assert.equal(lib.releaseModule('courtyard_hotel', 1, modId), true);
    assert.equal(lib.releaseModule('courtyard_hotel', 1, modId), false);
    assert.deepEqual(disposed, [1, 1, 1], `${modId} owned geometries disposed once`);
    assert.equal(lib.getGeometry('courtyard_hotel', 1, modId, 0), null);
  }

  assert.equal(lib.builtCount, 0);
  assert.equal(lib.activeGeometryCount, 0);
  assert.equal(lib.activeGridCount, 0);
  lib.dispose();
  lib.dispose();
  assert.equal(lib.disposed, true);
});

test('accessible step-free floor and real neighbor seam proofs pass without high steps or site mutation', async (t) => {
  // Verify accessible doorway-to-center floor is completely flush (0.0m curb) on every LOD
  const { default: accessibleEntry } = await import(`../${PACK_DIR}/cx_courtyard_hotel_accessible.js`);
  const profile = walkProfile();
  for (const lod of [0, 1, 2]) {
    let captured = null;
    const handle = accessibleEntry.build({ lod, inspectGrid(g) { captured = g; } });
    try {
      const vs = captured.voxelSizeMeters;
      const surface = walkSurface({
        origin: [-4, 0, -4],
        dimX: captured.dimX,
        dimY: captured.dimY,
        dimZ: captured.dimZ,
        cellM: vs,
        solid: (x, y, z) => captured.isSolid(x, y, z),
      }, profile);
      const expectedFloorY = lod === 2 ? 0.25 : 0.2;
      const cx = Math.floor(captured.dimX / 2);
      const floorIy = Math.round(expectedFloorY / vs);
      const entryNode = surface.locate([cx, floorIy, Math.ceil(profile.radiusM / vs)]);
      const centerNode = surface.locate([cx, floorIy, Math.floor(captured.dimZ / 2)]);
      assert.ok(entryNode >= 0, `accessible lod${lod} entry stance`);
      assert.ok(centerNode >= 0, `accessible lod${lod} center turning stance`);
      assert.equal(Math.abs(surface.at(entryNode)[1] - expectedFloorY) < 1e-6, true);
      assert.equal(Math.abs(surface.at(centerNode)[1] - expectedFloorY) < 1e-6, true);
      // Zero raised step along the straight center approach from doorway to turning circle
      for (let z = 0; z <= Math.floor(captured.dimZ / 2); z += 1) {
        assert.equal(Boolean(captured.isSolid(cx, floorIy - 1, z)), true, `accessible lod${lod} solid floor at z=${z}`);
        assert.equal(Boolean(captured.isSolid(cx, floorIy, z)), false, `accessible lod${lod} curb-free air at z=${z}`);
      }
    } finally {
      handle.dispose();
    }
  }

  // Real courtyard_hotel Z-axis seam proofs against gallery (LOD0; gallery LOD2 is WP-22T's lock)
  const lib = new PrototypeLibrary();
  t.after(() => lib.dispose());
  await lib.load();
  const { site } = createComplexSite({ plan: HOTEL_PLAN, siteId: 'seam_u', seed: 1 });
  const before = site.snapshot();

  const zSeams = [
    ['south_floor', [1, 0, 0], 'accessible', 'south_hall', [0, 1, 0]],
    ['south_floor', [1, 0, 0], 'suite', 'south_hall', [0, 1, 0]],
    ['south_floor', [1, 0, 0], 'twin', 'south_hall', [0, 1, 0]],
    ['north_floor', [1, 0, 0], 'accessible', 'north_hall', [0, 1, 0]],
    ['south_left', [1, 0, 0], 'shop', 'south_hall', [0, 0, 0]],
    ['north_entry', [0, 0, 0], 'service', 'north_hall', [9, 0, 0]],
  ];
  for (const [gA, iA, pin, gB, iB] of zSeams) {
    const res = lib.measureAddress({
      site,
      group: gA,
      index: iA,
      pin,
      neighbors: [{ group: gB, index: iB }],
      lods: [0],
    });
    assert.ok(res.travel?.proofs?.length >= 1, `${pin} ${gA}<->${gB} expected proof`);
    assert.equal(res.travel.proofs[0].status, 'passed', `${pin} ${gA}<->${gB}: ${JSON.stringify(res.travel.proofs[0])}`);
  }
  assert.deepEqual(site.snapshot(), before, 'measureAddress must not mutate caller site');

  // Direct PortalProof between measured accessible (-Z) and service (+Z) floorYs across all 3 LODs (0.0m step delta)
  const accRep = lib.buildModule(HOTEL_PLAN, 'accessible');
  const srvRep = lib.buildModule(HOTEL_PLAN, 'service');
  for (const lod of [0, 1, 2]) {
    const accDoor = accRep.lods[lod].portals[0];
    const srvDoor = srvRep.lods[lod].portals.find((p) => p.face === '+Z');
    const accFy = accDoor.anchorAt[1];
    const srvFy = srvDoor.anchorAt[1];
    assert.ok(Math.abs(accFy - srvFy) < 1e-6, `accessible/service lod${lod} flush floor ${accFy} vs ${srvFy}`);
    const proof = verifyPortal({
      pair: { a: 'service_cell', b: 'accessible_cell', axis: 2, atM: 0, spanM: [[-4, 4], [0, 4]] },
      left: { cellId: 'service_cell', port: 'street', at: [0, srvFy, 0], normal: [0, 0, 1], widthM: srvDoor.openWidthM, clearHeightM: srvDoor.clearHeightM, open: true, walkCells: [[0, srvFy, -0.25]] },
      right: { cellId: 'accessible_cell', port: 'accessible_corridor_door_nz', at: [0, accFy, 0], normal: [0, 0, -1], widthM: accDoor.openWidthM, clearHeightM: accDoor.clearHeightM, open: true, walkCells: [[0, accFy, 0.25]] },
      profile,
    });
    assert.equal(proof.status, 'passed', `accessible<->service lod${lod}: ${JSON.stringify(proof.findings)}`);
  }

  // Street module without terrain sample still fails closed with missing_street_terrain
  const srvNoTerrain = lib.measureAddress({
    site,
    group: 'north_entry',
    index: [0, 0, 0],
    lods: [0, 1, 2],
  });
  assert.equal(srvNoTerrain.ok, false);
  assert.ok(srvNoTerrain.findings.some((f) => f.code === 'missing_street_terrain'));

  lib.dispose();
  assert.equal(lib.builtCount, 0);
  assert.equal(lib.activeGeometryCount, 0);
});

test('rejection paths stay enforced for multi-channel, voxel override, bad tag, missing/dup inspect, mutation, and blocked door', async (t) => {
  const realLib = new PrototypeLibrary();
  t.after(() => realLib.dispose());
  await realLib.load();

  const getReal = (modId) => realLib.getEntry('courtyard_hotel', 1, modId).entry;
  const runBad = (modId, wrapBuild, expectedCodes) => {
    const base = getReal(modId);
    const badEntry = cloneEntryWithBuild(base, (opts) => wrapBuild(base, opts));
    const singlePlan = readComplexPlan({
      version: 1,
      id: 'courtyard_hotel',
      revision: 1,
      modules: [{ id: modId, interfaceId: EXPECTED_INTERFACES[modId], sizeM: [8, 4, 8] }],
      groups: [{ id: 'g', atM: [0, 0, 0], repeat: [1, 1, 1], choices: [modId], turn: 0 }],
      streets: [{ group: 'g', index: [0, 0, 0], port: 'street' }],
    });
    const lib = new PrototypeLibrary({
      entries: [badEntry],
      digests: { [badEntry.id]: 'a'.repeat(64) },
    });
    try {
      const rep = lib.buildModule(singlePlan, modId, { keepGeometries: true, keepGrids: true });
      assert.equal(rep.ok, false, `${modId} bad fixture must not pass`);
      for (const code of expectedCodes) {
        assert.ok(rep.findings.some((f) => f.code === code), `${modId} expected ${code}, got ${JSON.stringify(rep.findings.map((f) => f.code))}`);
      }
      const exp = lib.toRenderLibrary(singlePlan, { requireVerified: true });
      assert.equal(exp.ok, false, `${modId} bad fixture must be blocked from verified render library`);
    } finally {
      lib.dispose();
      assert.equal(lib.activeGeometryCount, 0);
      assert.equal(lib.activeGridCount, 0);
    }
  };

  // 1. Multi-channel regression on accessible
  runBad('accessible', (base, opts) => {
    const h = base.build(opts);
    if (opts.lod === 2 && h.object3D?.children?.length > 0) {
      h.object3D.children.push({
        ...h.object3D.children[0],
        name: 'injected_metal',
        materialKey: 'metal',
        sharedMaterialKey: 'metal',
      });
    }
    return h;
  }, ['multi_channel_lod']);

  // 2. Post-construction 0.4m voxelSizeMeters override on accessible LOD2
  runBad('accessible', (base, opts) => base.build({
    ...opts,
    inspectGrid(g, tag) {
      if (opts.lod === 2) g.voxelSizeMeters = 0.4;
      opts.inspectGrid?.(g, tag);
    },
  }), ['lod_voxel_size_mismatch', 'voxel_size_exceeds_kernel_clamp']);

  // 3. Wrong inspectGrid tag on crown
  runBad('crown', (base, opts) => base.build({
    ...opts,
    inspectGrid(g) {
      opts.inspectGrid?.(g, `lod${opts.lod}`);
    },
  }), ['unexpected_grid_tag']);

  // 4. Omitted inspectGrid on shop
  runBad('shop', (base, opts) => base.build({
    lod: opts.lod,
    lodLevel: opts.lodLevel,
  }), ['missing_grid']);

  // 5. Duplicate inspectGrid on suite LOD2
  runBad('suite', (base, opts) => base.build({
    ...opts,
    inspectGrid(g, tag) {
      opts.inspectGrid?.(g, tag);
      if (opts.lod === 2) opts.inspectGrid?.(g, tag);
    },
  }), ['duplicate_grid_inspection']);

  // 6. Grid mutation after inspectGrid on twin LOD2
  runBad('twin', (base, opts) => {
    let ref = null;
    const h = base.build({
      ...opts,
      inspectGrid(g, tag) {
        ref = g;
        opts.inspectGrid?.(g, tag);
      },
    });
    if (opts.lod === 2 && ref) ref.set(15, 5, 15, 0xff0000, 1);
    return h;
  }, ['grid_mutated_after_inspect']);

  // 7. Blocked -Z doorway on accessible LOD2
  runBad('accessible', (base, opts) => base.build({
    ...opts,
    inspectGrid(g, tag) {
      if (opts.lod === 2) g.box(12, 1, 0, 19, 12, 2, 0x808080, 1);
      opts.inspectGrid?.(g, tag);
    },
  }), ['portal_blocked', 'lod_walkability_mismatch']);
});

test('CLI module probe passes non-strict for accessible with clean release and keeps strict admission blocked', () => {
  const okRun = spawnSync('node', [
    CLI, '--prototypes', '--build', '--plan', 'courtyard_hotel', '--module', 'accessible',
  ], { encoding: 'utf8' });
  assert.equal(okRun.status, 0, okRun.stderr || okRun.stdout);
  const okPayload = JSON.parse(okRun.stdout);
  assert.equal(okPayload.ok, true);
  assert.equal(okPayload.probeStatus, 'passed');
  assert.equal(okPayload.release.status, 'passed');
  assert.equal(okPayload.release.builtCountAfter, 0);
  assert.equal(okPayload.release.activeGeometriesAfter, 0);
  assert.equal(okPayload.release.activeGridsAfter, 0);
  assert.equal(okPayload.wholeSite.status, 'unverified');
  assert.equal(okPayload.independentReview.status, 'unverified');
  assert.equal(okPayload.admission.ok, false);

  const strictRun = spawnSync('node', [
    CLI, '--prototypes', '--build', '--plan', 'courtyard_hotel', '--module', 'accessible', '--strict',
  ], { encoding: 'utf8' });
  assert.notEqual(strictRun.status, 0, 'strict single-module probe must remain non-zero without wholeSite/review');
  const strictPayload = JSON.parse(strictRun.stdout);
  assert.equal(strictPayload.admission.ok, false);
});
