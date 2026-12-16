import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Scene, Vector3 } from 'three';
import { extractShell, captureShellRooms } from '../src/world/interior/InteriorShellSpec.js';
import { builtFacilities } from '../src/world/hearth/BuiltFacilities.js';
import { surveyFlue } from '../src/world/hearth/FlueSurvey.js';
import { WorldFacilities } from '../src/app/WorldFacilities.js';
import { facilityInputs } from '../src/app/FacilityInputs.js';
import { connectAtomicWorld, captureServices, restoreServices } from '../src/app/SessionServices.js';
import { createInteriorRuntime } from '../src/app/InteriorFurnishingRuntimeAdapter.js';
import { InteriorFurnishingAndFurnitureInteraction } from '../src/systems/InteriorFurnishingAndFurnitureInteraction.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { EconomyLedger, ProductionService, TransactionCoordinator } from '../src/domain/economy/index.js';
import { readFrame } from '../src/domain/world/WorldContext.js';
import { WorldClock } from '../src/time/WorldClock.js';
import { PackWorldHydrator } from '../src/world/PackWorldHydrator.js';
import { hostSpec, itemSpec, rackExample } from '../src/world/interaction/AtomicTemplates.js';
import { grid, finish } from '../src/core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../src/core/VoxelCraftKernel.js';

const point = () => new Vector3(0, 0, 1);
const socket = (id, actionId) => ({
  ...rackExample().rack.furnishingMeta.interactionSockets[0],
  id,
  actionId,
});
const port = (id, kind, extra = {}) => ({ id, kind, socket: id, at: [0, 0, 0], ...extra });

function makeFlueGrid(columns = [1, 5]) {
  const cells = grid(7, 6, 3, 0.25);
  cells.box(0, 0, 0, 6, 5, 2, 0x7a4b3a);
  const flues = columns.map((x, index) => {
    cells.clearBox(x, 0, 1, x, 5, 1);
    cells.clearBox(x, 0, 2, x, 0, 2);
    const passageCells = Array.from({ length: 6 }, (_, y) => [x, y, 1]);
    return {
      id: `flue_${index}`,
      inlet: passageCells[0],
      outlet: passageCells[5],
      passageCells,
      minWidthM: 0.25,
    };
  });
  const survey = {
    dimX: 7,
    dimY: 6,
    dimZ: 3,
    origin: [-0.875, 0, -0.375],
    cellM: 0.25,
    solid: (...p) => Boolean(cells.isSolid(...p)),
  };
  return { cells, flues, survey };
}

function makeRoomBox(dim = 28) {
  const cells = grid(dim, 24, dim, 0.25);
  cells.box(0, 0, 0, dim - 1, 0, dim - 1, 0x8b7355);
  cells.box(1, 1, 1, dim - 2, 12, 5, 0x998877);
  cells.box(1, 1, dim - 6, dim - 2, 12, dim - 2, 0x998877);
  cells.box(1, 1, 1, 5, 12, dim - 2, 0x998877);
  cells.box(dim - 6, 1, 1, dim - 2, 12, dim - 2, 0x998877);
  return {
    cells,
    plan: Object.freeze({ a: 1, b: dim - 2, c: 1, d: dim - 2, mid: Math.floor(dim / 2), grade: 0 }),
  };
}

function simClock(simMs = 0) {
  return {
    simMs,
    tickId: 1,
    dispose() {},
    serialize() {
      return { version: 1, simMs: this.simMs, tickId: this.tickId };
    },
  };
}

function createWorldFixture(t, atomicOverrides = {}) {
  const inventoryService = new InventoryService();
  const economyLedger = new EconomyLedger();
  const productionService = new ProductionService({ inventoryService });
  const transactionCoordinator = new TransactionCoordinator({
    inventoryService,
    productionService,
    economyLedger,
  });
  const worldClock = new WorldClock();
  const ctrl = new InteriorFurnishingAndFurnitureInteraction({ scene: new Scene() });
  const hero = { id: 'hero', hp: 10, floorId: 0, position: point(), yaw: Math.PI };
  inventoryService.ensureActor('hero', [{ id: 'split_log', quantity: 5 }]);
  const logEntry = {
    id: 'split_log_asset',
    atomicSpec: itemSpec(['fuel']),
    buildVisual: () => ({ object3D: new Group() }),
  };
  const gaps = [];
  const policy = { access: true, transition: true };
  const atomic = {
    worldId: 'w_intake',
    packs: [{ packId: 'intake_pack', entries: [logEntry] }],
    items: [{ itemId: 'split_log', cardId: 'hardwood', packId: 'intake_pack', assetId: 'split_log_asset' }],
    hasItem: id => id === 'split_log',
    authorize: () => policy.access,
    transition: () => policy.transition,
    onFacilityGap: gap => gaps.push(gap),
    ...atomicOverrides,
  };
  const game = {
    activeWorldId: 'w_intake',
    worldClock,
    inventoryService,
    economyLedger,
    productionService,
    transactionCoordinator,
    unifiedWorld: simClock(0),
    party: [hero],
    interiorFurnitureController: ctrl,
    worldPorts: { atomic },
  };
  const world = connectAtomicWorld(game, ctrl);
  t.after(async () => {
    game.atomicWorld?.dispose();
    await ctrl.dispose();
    for (const service of [transactionCoordinator, productionService, inventoryService, economyLedger]) {
      service.dispose();
    }
  });
  return { world, game, ctrl, hero, inv: inventoryService, gaps, policy, worldClock };
}

test('reference scene keeps numeric-floor building, missing-flue cold stove, and lightable hearth together', async t => {
  const { cells: boxCells, plan } = makeRoomBox();
  const bakeryMeta = Object.freeze({
    interiorMode: 'procedural',
    floors: 2,
    storyHeightsMeters: Object.freeze([3.0, 2.875]),
    plan,
  });
  const bakeryEntry = {
    id: 'synth_numeric_bakery',
    buildVisual: ctx => finish('synth_numeric_bakery', boxCells, ctx, { interiorMeta: bakeryMeta }),
  };
  const hydrator = new PackWorldHydrator({
    scene: new Scene(),
    packLoader: { loadPack: async () => ({ entries: [bakeryEntry] }) },
  });
  t.after(() => hydrator.dispose());
  await hydrator._ensurePackLoaded('synth_town');
  const cloned = hydrator.cloneLoadedAsset('synth_town', bakeryEntry.id);
  assert.ok(cloned);
  assert.deepEqual(cloned.userData.interiorMeta.shellRooms, []);
  assert.equal(cloned.userData.interiorMeta.floors, 2);
  assert.equal(cloned.userData.interiorMeta.gaps.length, 1);
  assert.equal(cloned.userData.interiorMeta.gaps[0].reason, 'numeric_floor_count');

  const shell = extractShell(
    { id: 'bld_1', assetId: bakeryEntry.id, interiorMeta: cloned.userData.interiorMeta, rooms: [{ hx: 4, hz: 4 }] },
    { roomRects: [{ cx: 0, cz: 0, halfX: 4, halfZ: 4 }] }
  );
  assert.deepEqual(shell.rooms, []);
  assert.equal(shell.gaps.length, 1);
  assert.equal(shell.gaps[0].assetId, bakeryEntry.id);
  assert.equal(shell.gaps[0].target, bakeryEntry.id);
  assert.equal(shell.gaps[0].floorCount, 2);

  const { world, ctrl, hero, game, gaps, worldClock } = createWorldFixture(t);
  const runtime = createInteriorRuntime(
    { enterBuildingInterior() {}, leaveBuildingInterior() {}, _disposed: false },
    'seed'
  );
  await runtime.update(
    1,
    {
      getHydratedInteractiveProps: () => ({
        buildingsWithRooms: [
          { id: 'bld_1', x: 0, y: 0, z: 0, interiorMeta: cloned.userData.interiorMeta, obb: { hx: 4, hz: 4 } },
        ],
      }),
    },
    hero
  );

  const { cells: coldCells } = makeFlueGrid([1]);
  const coldEntry = {
    id: 'hm_cold_stove',
    furnishingMeta: { interactionSockets: [socket('fire', 'kindle'), socket('bin', 'store')] },
    atomicSpec: hostSpec(
      port('fire', 'light'),
      port('bin', 'fuel', { slots: 2, accepts: ['fuel'] })
    ),
    facilities: Object.freeze({
      hearths: Object.freeze([Object.freeze({ portId: 'fire', burnMs: 1000 })]),
    }),
    buildVisual: ctx => finish('hm_cold_stove', coldCells, ctx),
  };

  const { cells: warmCells, flues: [warmFlue] } = makeFlueGrid([1]);
  const warmEntry = {
    id: 'hm_warm_stove',
    furnishingMeta: { interactionSockets: [socket('fire', 'kindle'), socket('bin', 'store')] },
    atomicSpec: hostSpec(
      port('fire', 'light'),
      port('bin', 'fuel', { slots: 2, accepts: ['fuel'] })
    ),
    facilities: Object.freeze({
      hearths: Object.freeze([
        Object.freeze({
          portId: 'fire',
          flue: warmFlue,
          burnMs: 1000,
          fuel: Object.freeze({ portId: 'bin', itemId: 'split_log', quantity: 1 }),
        }),
      ]),
    }),
    buildVisual: ctx => finish('hm_warm_stove', warmCells, ctx),
  };

  const coldRow = ctrl.placeFurnitureInstance({ instanceId: 'stove_cold', entry: coldEntry });
  const warmRow = ctrl.placeFurnitureInstance({ instanceId: 'stove_warm', entry: warmEntry });
  assert.ok(coldRow.object3D.children.length > 0);
  assert.ok(warmRow.object3D.children.length > 0);
  assert.equal(coldRow.atomicError, null);
  assert.equal(warmRow.atomicError, null);
  assert.equal(coldRow.atomicHost.facilities.hearths[0].flue, undefined);
  assert.equal(warmRow.atomicHost.facilities.hearths[0].grid.solid(6, 5, 2), undefined);

  assert.ok(gaps.some(g => g.assetId === 'hm_cold_stove' && g.portId === 'fire' && g.reason === 'missing_flue'));
  assert.ok(!gaps.some(g => g.assetId === 'hm_warm_stove'));
  assert.equal(world.facility.fuelItem('stove_warm', 'bin'), 'split_log');

  assert.ok(world.request('hero', { hostId: 'stove_cold', portId: 'bin', verb: 'deposit', args: { itemId: 'split_log', quantity: 1 } }).ok);
  const coldLight = world.request('hero', { hostId: 'stove_cold', portId: 'fire', verb: 'light' });
  assert.deepEqual({ ok: coldLight.ok, reason: coldLight.reason }, { ok: false, reason: 'transition_blocked' });
  assert.equal(world.facility.active('stove_cold', 'fire'), false);
  assert.equal(world.authority.inspect('stove_cold', 'bin').items[0].quantity, 1);

  assert.ok(world.request('hero', { hostId: 'stove_warm', portId: 'bin', verb: 'deposit', args: { itemId: 'split_log', quantity: 1 } }).ok);
  const warmLight = world.request('hero', { hostId: 'stove_warm', portId: 'fire', verb: 'light' });
  assert.equal(warmLight.ok, true);
  assert.equal(world.facility.active('stove_warm', 'fire'), true);
  assert.equal(world.authority.inspect('stove_warm', 'bin').items.length, 0);

  const frame = readFrame({
    worldId: 'w_intake',
    authority: 'solo',
    clock: worldClock,
    tick: 1,
    simMs: 0,
    round: 0,
    paused: false,
  });
  const inputs = facilityInputs(world, frame);
  assert.equal(inputs.heatSources.length, 1);
  assert.ok(inputs.heatSources[0].key.includes('stove_warm'));
  assert.equal(game.atomicWorld.facility.inspectGaps().every(g => g.hostId === 'stove_cold'), true);
});

test('InteriorShellSpec prefers trusted rooms or passed measured floors and never fabricates from counts', () => {
  const { cells, plan } = makeRoomBox();

  const canonical = extractShell({
    assetId: 'house_ok',
    interiorMeta: { floors: [0, 3.25], plan, storyHeightsMeters: [3.25, 2.75] },
  });
  assert.deepEqual(canonical.rooms.map(r => r.floorY), [0, 3.25]);
  assert.equal(canonical.gaps, undefined);

  const noStoryHeights = extractShell({
    assetId: 'house_default_ceil',
    interiorMeta: { floors: [0], plan },
  });
  assert.equal(noStoryHeights.rooms[0].ceiling, 3);

  const fromLayout = extractShell({
    assetId: 'house_layout',
    interiorMeta: {
      floors: 2,
      plan,
      layout: { variantKey: 'v1', rooms: [{ roomId: 'r1', floorId: 0, floorY: 0.5, x: 0, z: 0, hx: 3, hz: 3, doors: [] }] },
    },
  });
  assert.equal(fromLayout.rooms.length, 1);
  assert.equal(fromLayout.rooms[0].floorY, 0.5);
  assert.equal(fromLayout.gaps, undefined);

  const capturedGap = captureShellRooms(Object.freeze({ floors: 2, plan }), cells);
  assert.deepEqual(capturedGap.shellRooms, []);
  assert.equal(capturedGap.gaps[0].reason, 'numeric_floor_count');
  const fromExplicit = extractShell({
    assetId: 'house_explicit',
    shellSpec: { rooms: [{ x: 0, z: 0, hx: 3.5, hz: 2.5, floorId: 0, floorY: 0 }] },
    interiorMeta: capturedGap,
  });
  assert.equal(fromExplicit.rooms.length, 1);
  assert.equal(fromExplicit.gaps, undefined);

  const fromMetaShellSpec = extractShell({
    assetId: 'house_meta_spec',
    interiorMeta: {
      floors: 2,
      plan,
      shellSpec: { rooms: [{ x: 0, z: 0, hx: 3, hz: 2, floorId: 0, floorY: 0 }] },
    },
  });
  assert.equal(fromMetaShellSpec.rooms.length, 1);
  assert.equal(fromMetaShellSpec.gaps, undefined);

  const fromMeasured = captureShellRooms(
    { floors: 2, plan, storyHeightsMeters: [3, 3], architecture: { status: 'passed', floors: [0, 3] } },
    cells
  );
  assert.equal(fromMeasured.shellRooms.length, 2);
  assert.deepEqual(fromMeasured.shellRooms.map(r => r.floorY), [0, 3]);
  assert.equal(fromMeasured.gaps, undefined);

  const mismatch = extractShell({
    assetId: 'house_mismatch',
    interiorMeta: { floors: 2, plan, architecture: { status: 'passed', floors: [0, 3, 6] } },
  });
  assert.deepEqual(mismatch.rooms, []);
  assert.equal(mismatch.gaps[0].reason, 'floor_count_mismatch');
  assert.equal(mismatch.gaps[0].floorCount, 2);
  assert.equal(mismatch.gaps[0].measuredCount, 3);

  for (const badStatus of ['failed', 'unverified']) {
    const untrusted = extractShell({
      assetId: `house_${badStatus}`,
      interiorMeta: { floors: 2, plan, architecture: { status: badStatus, floors: [0, 3] } },
    });
    assert.deepEqual(untrusted.rooms, []);
    assert.equal(untrusted.gaps[0].reason, 'numeric_floor_count');
  }

  const sparse = [0, 3];
  delete sparse[1];
  const badFloors = [
    [0, 'numeric_floor_count'],
    [-1, 'invalid_floors'],
    [1.5, 'invalid_floors'],
    [NaN, 'invalid_floors'],
    [Infinity, 'invalid_floors'],
    ['2', 'invalid_floors'],
    [[{ level: 1, floorY: 0 }], 'invalid_floor_heights'],
    [[0, NaN], 'invalid_floor_heights'],
    [sparse, 'invalid_floor_heights'],
  ];
  for (const [floors, expectedReason] of badFloors) {
    const res = extractShell(
      { assetId: 'house_bad', interiorMeta: { floors, plan } },
      { roomRects: [{ cx: 0, cz: 0, halfX: 3, halfZ: 3 }] }
    );
    assert.deepEqual(res.rooms, []);
    assert.equal(res.gaps[0].reason, expectedReason);
    assert.equal(res.gaps[0].assetId, 'house_bad');
  }

  const arrayPlanLegacy = extractShell(
    { assetId: 'tailor_shop', interiorMeta: { plan: [1, 20, 1, 20] } },
    { roomRects: [{ cx: 0, cz: 0, halfX: 4, halfZ: 3 }] }
  );
  assert.equal(arrayPlanLegacy.rooms.length, 1);
  assert.equal(arrayPlanLegacy.gaps, undefined);
  assert.equal(captureShellRooms({ floors: [0], plan: [1, 20, 1, 20] }, cells).shellRooms, undefined);

  assert.throws(() => extractShell({ interiorMode: 'bogus' }), /Unknown interior mode/);
  assert.throws(() => extractShell({ shellSpec: { rooms: [{ x: 0, z: 0, hx: 0, hz: 2 }] } }), /Missing room dimensions/);
});

test('builtFacilities isolates malformed hearths, preserves full valid probe strength, and does not swallow errors', () => {
  const { cells, flues: [validFlue] } = makeFlueGrid([1]);
  const handle = buildCraftAssetHandle('mixed_hearth', cells);
  const sparseCells = [[1, 0, 1], [1, 1, 1]];
  delete sparseCells[1];

  const entry = {
    id: 'mixed_hearth',
    facilities: Object.freeze({
      hearths: Object.freeze([
        Object.freeze({ id: 'legacy_hm', kind: 'cooking_hearth', flueChannelId: 'chan_a' }),
        Object.freeze({ portId: 'box_only', flue: { continuousHollow: true, minX: 0 } }),
        Object.freeze({ portId: 'bad_layout', flue: { id: 'f_bad', inlet: [0.5, 0, 0], outlet: [0, 2, 0], passageCells: [], minWidthM: 0.25 } }),
        Object.freeze({ portId: 'dup_cell', flue: { id: 'f_dup', inlet: [1, 0, 1], outlet: [1, 1, 1], passageCells: [[1, 0, 1], [1, 0, 1]], minWidthM: 0.25 } }),
        Object.freeze({ portId: 'sparse_cell', flue: { id: 'f_sparse', inlet: [1, 0, 1], outlet: [1, 1, 1], passageCells: sparseCells, minWidthM: 0.25 } }),
        Object.freeze({ portId: 'partial', flue: { id: 'f_partial' } }),
        Object.freeze({ portId: 'valid', flue: validFlue, grid: { fake: true } }),
      ]),
    }),
  };

  const out = builtFacilities(entry, handle, cells);
  assert.equal(out.hearths[0].grid, null);
  assert.equal(out.hearths[0].flue, undefined);
  assert.equal(out.hearths[1].grid, null);
  assert.equal(out.hearths[2].grid, null);
  assert.equal(out.hearths[3].grid, null);
  assert.equal(out.hearths[4].grid, null);
  assert.equal(out.hearths[6].grid.solid(1, 3, 1), false);
  assert.equal(out.hearths[6].grid.solid(6, 5, 2), undefined);
  assert.equal(surveyFlue(out.hearths[6].grid, validFlue).status, 'passed');

  const reasonsByPort = new Map(out.gaps.map(g => [`${g.portId ?? g.hearthId}:${g.reason}`, g]));
  assert.ok(reasonsByPort.has('legacy_hm:missing_flue'));
  assert.equal(reasonsByPort.get('legacy_hm:missing_flue').assetId, 'mixed_hearth');
  assert.equal(reasonsByPort.get('legacy_hm:missing_flue').portId, null);
  assert.ok(reasonsByPort.has('box_only:missing_flue_id'));
  assert.ok(reasonsByPort.has('bad_layout:invalid_flue_layout'));
  assert.ok(reasonsByPort.has('dup_cell:duplicate_flue_cell'));
  assert.ok(reasonsByPort.has('sparse_cell:invalid_flue_passage'));
  assert.ok(reasonsByPort.has('partial:missing_flue_data'));
  assert.ok(!out.gaps.some(g => g.portId === 'valid'));

  // Side leak on the valid passage still fails surveyFlue with full strength.
  cells.clearBox(0, 3, 1, 0, 3, 1);
  const leaked = builtFacilities(
    { id: 'leak_asset', facilities: { hearths: [{ portId: 'valid', flue: validFlue }] } },
    handle,
    cells
  );
  assert.equal(leaked.gaps, undefined);
  const leakReport = surveyFlue(leaked.hearths[0].grid, validFlue);
  assert.equal(leakReport.status, 'failed');
  assert.ok(leakReport.findings.some(f => f.code === 'side_leak'));

  // Missing raw grid reports missing_grid and never accepts author-supplied probe.
  const fakeProbe = { dimX: 7, dimY: 6, dimZ: 3, cellM: 0.25, origin: [0, 0, 0], solid: () => false };
  const noGrid = builtFacilities(
    {
      id: 'no_grid_asset',
      facilities: { hearths: [{ portId: 'valid', flue: validFlue, grid: fakeProbe }, { portId: 'cold' }] },
    },
    handle,
    null
  );
  assert.equal(noGrid.hearths[0].grid, null);
  assert.equal(noGrid.hearths[1].grid, null);
  assert.deepEqual(
    noGrid.gaps.map(g => `${g.assetId}:${g.portId}:${g.reason}`),
    [
      'no_grid_asset:cold:missing_flue',
      'no_grid_asset:cold:missing_grid',
      'no_grid_asset:valid:missing_grid',
    ]
  );

  // Unexpected runtime exception from a hostile getter is not swallowed.
  const hostile = {};
  Object.defineProperty(hostile, 'flue', {
    enumerable: true,
    get() {
      throw new RangeError('unexpected_getter_failure');
    },
  });
  assert.throws(
    () => builtFacilities({ id: 'hostile', facilities: { hearths: [hostile] } }, handle, cells),
    /unexpected_getter_failure/
  );
});

test('WorldFacilities isolates bad hearths, keeps sibling ports active, blocks legacy enabled light, and refreshes gaps', t => {
  const { cells, flues: [flueA, flueB], survey } = makeFlueGrid([1, 5]);
  const dynamicRow = { portId: 'no_grid', flue: flueB, burnMs: 1000, grid: null };
  const entry = {
    id: 'multi_hearth_asset',
    furnishingMeta: {
      interactionSockets: [
        socket('good', 'kindle'),
        socket('no_flue', 'kindle'),
        socket('no_flue_noburn', 'kindle'),
        socket('no_grid', 'kindle'),
        socket('lamp', 'hold_lantern_patrol'),
        socket('bin', 'store'),
      ],
    },
    atomicSpec: hostSpec(
      port('good', 'light'),
      port('no_flue', 'light'),
      port('no_flue_noburn', 'light'),
      port('no_grid', 'light'),
      port('lamp', 'light'),
      port('bin', 'fuel', { slots: 4, accepts: ['fuel'] })
    ),
    buildVisual: () => buildCraftAssetHandle('multi_hearth_asset', cells),
  };

  let throwObserver = true;
  const { world, ctrl, game, gaps } = createWorldFixture(t, {
    readSource: () => ({ fuel: { portId: 'bin', itemId: 'split_log', quantity: 1 } }),
    facilitiesFor: host => host.entry === entry ? {
      hearths: [
        { id: 'desc_only', kind: 'cooking_hearth' },
        { portId: 'no_flue', burnMs: 1000, grid: survey, fuel: { portId: 'bin', itemId: 'split_log', quantity: 1 } },
        { portId: 'no_flue_noburn', grid: survey },
        dynamicRow,
        { portId: 'good', flue: flueA, burnMs: 1000, grid: survey, fuel: { portId: 'bin', itemId: 'split_log', quantity: 1 } },
      ],
    } : null,
    onFacilityGap: gap => {
      gaps.push(gap);
      if (throwObserver) {
        throwObserver = false;
        throw new Error('observer_boom');
      }
    },
  });

  const placed = ctrl.placeFurnitureInstance({ instanceId: 'hall', entry });
  assert.equal(placed.atomicError, null);
  assert.equal(world.facility.lastProjectionError, 'observer_boom');
  assert.equal(world.facility.fuelItem('hall', 'bin'), 'split_log');

  const keys = world.facility.inspectGaps('hall').map(g => `${g.portId ?? g.hearthId}:${g.reason}`);
  assert.deepEqual(keys, [
    'desc_only:missing_flue',
    'desc_only:missing_grid',
    'desc_only:missing_hearth_port',
    'no_flue:missing_flue',
    'no_flue_noburn:missing_burn_ms',
    'no_flue_noburn:missing_flue',
    'no_grid:missing_grid',
  ]);
  const [binding] = world.facility.inspectBindings();
  assert.equal(binding.gaps.length, keys.length);
  assert.equal(binding.hearths.some(h => h.portId === 'no_flue_noburn'), false);
  assert.equal(binding.hearths.find(h => h.portId === 'no_flue').flue.status, 'unverified');

  assert.ok(world.request('hero', { hostId: 'hall', portId: 'bin', verb: 'deposit', args: { itemId: 'split_log', quantity: 4 } }).ok);
  for (const blockedPort of ['no_flue', 'no_flue_noburn', 'no_grid']) {
    const res = world.request('hero', { hostId: 'hall', portId: blockedPort, verb: 'light' });
    assert.equal(res.ok, false, blockedPort);
    assert.equal(res.reason, 'transition_blocked', blockedPort);
  }
  assert.equal(world.authority.inspect('hall', 'bin').items[0].quantity, 4);

  // Sibling valid hearth still lights and sibling generic lamp still works.
  assert.equal(world.request('hero', { hostId: 'hall', portId: 'good', verb: 'light' }).ok, true);
  assert.equal(world.request('hero', { hostId: 'hall', portId: 'lamp', verb: 'light' }).ok, true);
  assert.equal(world.facility.active('hall', 'good'), true);
  assert.equal(world.facility.active('hall', 'lamp'), true);

  // Supplying a real grid later resolves the missing_grid gap on next survey; malformed grid is rejected.
  dynamicRow.grid = { dimX: 0, dimY: 6, dimZ: 3, cellM: 0.25, origin: [0, 0, 0] };
  assert.equal(world.request('hero', { hostId: 'hall', portId: 'no_grid', verb: 'light' }).reason, 'transition_blocked');
  assert.ok(world.facility.inspectGaps('hall').some(g => g.portId === 'no_grid' && g.reason === 'invalid_grid'));

  dynamicRow.grid = survey;
  assert.equal(world.request('hero', { hostId: 'hall', portId: 'no_grid', verb: 'light' }).ok, true);
  assert.ok(!world.facility.inspectGaps('hall').some(g => g.portId === 'no_grid'));

  // Restoring a save where blocked hearths were marked enabled clears them while keeping lamp enabled.
  // An active hearth that lost its grid projects cleanly without crashing sibling hearths.
  const save = captureServices(game);
  save.atomicWorld.facility.enabled.push(['hall', 'no_flue', 'light'], ['hall', 'no_flue_noburn', 'light']);
  dynamicRow.grid = null;
  restoreServices(game, JSON.parse(JSON.stringify(save)));
  game.unifiedWorld = simClock(0);
  const next = connectAtomicWorld(game, ctrl);
  assert.equal(next.facility.active('hall', 'no_flue'), false);
  assert.equal(next.facility.active('hall', 'no_flue_noburn'), false);
  assert.equal(next.facility.active('hall', 'lamp'), true);
  assert.equal(next.facility.active('hall', 'no_grid'), true);
  next.facility.update({ simMs: 50, seconds: 0.05 });
  assert.equal(next.facility.lastProjectionError, undefined);

  // Guest mode keeps local intake gaps visible and ignores remote flame without fireAt.
  next.facility.resetRoom(true);
  assert.deepEqual(next.facility.inspectBindings(), []);
  assert.ok(next.facility.inspectGaps('hall').some(g => g.portId === 'no_flue' && g.reason === 'missing_flue'));
  next.facility.receive([
    {
      hostId: 'hall',
      portId: 'no_flue',
      hearth: { id: JSON.stringify(['hall', 'no_flue']), revision: 1, phase: 'flame', heat: 1 },
    },
  ]);

  // Removing host clears its gaps.
  next.unbind('hall');
  assert.deepEqual(next.facility.inspectGaps(), []);

  // A fuel port referenced only by a missing-flue hearth returns null from fuelItem.
  const coldOnly = new WorldFacilities({});
  const coldOnlyEntry = {
    id: 'cold_only',
    furnishingMeta: { interactionSockets: [socket('fire', 'kindle'), socket('bin', 'store')] },
    atomicSpec: hostSpec(port('fire', 'light'), port('bin', 'fuel', { slots: 2, accepts: ['fuel'] })),
  };
  coldOnly.bind({
    id: 'c1',
    entry: coldOnlyEntry,
    root: new Group(),
    facilities: { hearths: [{ portId: 'fire', burnMs: 1000, fuel: { portId: 'bin', itemId: 'split_log', quantity: 1 } }] },
  });
  assert.equal(coldOnly.fuelItem('c1', 'bin'), null);
  coldOnly.dispose();
  assert.deepEqual(coldOnly.inspectGaps(), []);
});

test('WorldFacilities still throws on duplicate ports, duplicate valid flues, invalid burnMs, and malformed fuel', () => {
  const { flues: [flueA], survey } = makeFlueGrid([1]);
  const entry = {
    id: 'strict_asset',
    furnishingMeta: { interactionSockets: [socket('a', 'kindle'), socket('b', 'kindle')] },
    atomicSpec: hostSpec(port('a', 'light'), port('b', 'light')),
  };
  const makeHost = hearths => ({ id: 'h1', entry, root: new Group(), facilities: { hearths } });

  const invalidSpecs = [
    [{ portId: 'a', flue: flueA, burnMs: 1000, grid: survey }, { portId: 'a', burnMs: 1000 }],
    [{ portId: 'a', flue: flueA, burnMs: 1000, grid: survey }, { portId: 'b', flue: flueA, burnMs: 1000, grid: survey }],
    [{ portId: 'a', burnMs: -5 }],
    [{ portId: 'a', burnMs: 1000, fuel: { portId: 'missing', itemId: 'log', quantity: 1 } }],
  ];
  for (const hearths of invalidSpecs) {
    const wf = new WorldFacilities({});
    assert.throws(() => wf.bind(makeHost(hearths)));
    wf.dispose();
  }
  const wf = new WorldFacilities({});
  wf.bind(makeHost([{ portId: 'a', flue: flueA, burnMs: 1000, grid: survey }]));
  assert.throws(() => wf.bind(makeHost([{ portId: 'a', flue: flueA, burnMs: 1000, grid: survey }])), /Duplicate facility host/);
  wf.dispose();
});
