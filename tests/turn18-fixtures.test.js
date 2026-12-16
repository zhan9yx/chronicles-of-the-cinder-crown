import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BoxGeometry, Group, Mesh, MeshBasicMaterial } from 'three';
import { parseModuleImports } from '../scripts/engineering/scan-modules.mjs';
import { deriveMigrationId } from '../src/core/IdentityIds.js';
import { finish, grid } from '../src/core/VoxelV3SurfaceCraft.js';
import { buildFixtureRecipe } from '../src/core/authoring/FixtureRecipes.js';
import { hostSpec, itemSpec } from '../src/core/authoring/PortDeclarations.js';
import { stampRoomParts } from '../src/core/authoring/RoomParts.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { subjectKey } from '../src/domain/world/WorldContext.js';
import { InteractionSocketRegistry } from '../src/physics/InteractionSocket.js';
import { surveyBuilding } from '../src/world/architecture/BuildingSurvey.js';
import { compileFixtureBindings } from '../src/world/architecture/FixtureBindings.js';
import { resolveLayout } from '../src/world/architecture/LayoutVariant.js';
import { compileRoomKit } from '../src/world/architecture/RoomKit.js';
import { createRegionRngStreams } from '../src/world/generation/WorldRngStreams.js';
import { readAtomicSpec } from '../src/world/interaction/AtomicSpec.js';
import { FacilityActions } from '../src/world/interaction/FacilityActions.js';
import { OccupantActions } from '../src/world/interaction/OccupantActions.js';
import { PortLease } from '../src/world/interaction/PortLease.js';
import { ArticulatedFurnitureController } from '../src/world/interior/ArticulatedFurnitureController.js';
import { indexInteriorAssets, interiorPacks } from '../src/world/interior/InteriorAssetCatalogIndex.js';

const cellAt = (x, y, z) => [(x - 32) / 8, (y - 2) / 8, (z - 48) / 8];
const makeSlot = (id, kind, at, sizeM, options, yaw = 0) => ({ id, kind, at, sizeM, options, yaw });
const pose = (x, y, z, yaw = Math.PI) => ({ position: { x, y, z }, yaw });
const rngStream = (worldSeed = 'cinder', regionId = 'inn_quarter', generatorVersion = 3) =>
  createRegionRngStreams({ worldSeed, regionId, generatorVersion }).settlement;

const finishes = {
  oak: { kind: 'timber', base: 0x865436 },
  clay: { kind: 'tile', base: 0xae6542 },
  stone: { kind: 'ashlar', base: 0x978779 },
  bronze: { kind: 'metal', base: 0xc48a22 },
};

function makeWindowSocket(id = 'sock_window') {
  return {
    id,
    actionId: 'interact_furnishing',
    approachLocal: pose(2.2, 0, -2.0, -Math.PI / 2),
    contactLocal: pose(2.55, 0, -2.0, -Math.PI / 2),
    exitLocal: pose(2.0, 0, -2.0, -Math.PI / 2),
  };
}

function makeSeatSocket(id = 'front') {
  return {
    id,
    actionId: 'sit',
    approachLocal: pose(0, 0, 0.8),
    contactLocal: pose(0, 0.44, 0),
    exitLocal: pose(0, 0, 0.95),
  };
}

function makeBoxChild(name, w, h, d, x, y, z) {
  const geo = new BoxGeometry(w, h, d);
  const mat = new MeshBasicMaterial();
  const mesh = new Mesh(geo, mat);
  mesh.name = name;
  mesh.position.set(x, y, z);
  mesh.updateMatrix();
  return mesh;
}

function disposeTree(root) {
  if (!root) return;
  root.traverse((obj) => {
    obj.geometry?.dispose?.();
    obj.material?.dispose?.();
  });
}

function boxesOverlap(aMin, aMax, bMin, bMax) {
  return (
    aMin[0] <= bMax[0] &&
    aMax[0] >= bMin[0] &&
    aMin[1] <= bMax[1] &&
    aMax[1] >= bMin[1] &&
    aMin[2] <= bMax[2] &&
    aMax[2] >= bMin[2]
  );
}

function makeGuestroom({ omitSash = false, includeDeferred = false } = {}) {
  const rooms = [
    {
      roomId: 'guestroom',
      floorId: 0,
      kind: 'cottage',
      x: 0,
      z: -0.75,
      hx: 3,
      hz: 3.5,
      floorY: 0,
      ceiling: 5,
      doors: [{ x: 0, z: -3.65, hx: 0.75, hz: 0.6 }],
    },
    {
      roomId: 'corridor',
      floorId: 1,
      kind: 'library',
      x: 0,
      z: 3.75,
      hx: 3,
      hz: 1,
      floorY: 2.5,
      ceiling: 2.5,
    },
  ];
  const roomKit = {
    slots: [
      makeSlot('plan', 'plan', [0, 0, 0], [8, 6, 12], ['guest_suite']),
      makeSlot('flight', 'stair', [0, 0, 0], [6, 2.5, 10], ['east_low', 'west_clear']),
      makeSlot('light', 'window', [3.125, 1, -2.0], [1.5, 1, 0.25], ['casement_sash', 'fixed_bars'], Math.PI / 2),
      makeSlot('boards', 'floor', [0, 0, -0.75], [5.5, 0.125, 6.0], ['oak_floor', 'tile_floor']),
    ],
    variants: [
      {
        id: 'guest_suite',
        kind: 'plan',
        rooms,
        connectors: [{ id: 'flight', kind: 'stair', from: 'guestroom', to: 'corridor' }],
        targets: [
          { id: 'guestroom', kind: 'room', at: cellAt(32, 2, 28) },
          { id: 'corridor', kind: 'room', at: cellAt(32, 22, 76) },
        ],
        parts: [
          { id: 'light', roomId: 'guestroom' },
          { id: 'boards', roomId: 'guestroom' },
        ],
      },
      { id: 'west_clear', kind: 'stair', widthM: 1.5, points: [cellAt(20, 2, 28), cellAt(20, 22, 76)] },
      { id: 'east_low', kind: 'stair', widthM: 1.5, points: [cellAt(44, 2, 28), cellAt(44, 22, 76)] },
      {
        id: 'casement_sash',
        kind: 'window',
        frame: 'oak',
        sizeM: [1.5, 1, 0.25],
        infill: 'open',
        portId: 'casement_open',
        node: 'sash_leaf',
      },
      {
        id: 'fixed_bars',
        kind: 'window',
        frame: 'oak',
        sizeM: [1.5, 1, 0.25],
        infill: 'bars',
        material: 'bronze',
      },
      { id: 'oak_floor', kind: 'floor', material: 'oak' },
      { id: 'tile_floor', kind: 'floor', material: 'clay' },
    ],
  };

  const windowSocket = makeWindowSocket();
  const articulations = [
    {
      node: 'sash_leaf',
      type: 'hinge',
      axis: [0, 1, 0],
      pivot: [3.22, 1.5, -2.72],
      angle: Math.PI / 2,
      damping: 20,
    },
  ];
  const atomicSpec = hostSpec(
    { id: 'casement_open', kind: 'door', socket: 'sock_window', node: 'sash_leaf', at: [3.125, 1.0, -2.0] },
    { id: 'casement_latch', kind: 'control', socket: 'sock_window', at: [3.0, 1.2, -1.35] }
  );

  const built = [];
  const entry = {
    id: 'inn_guestroom_exemplar',
    category: 'building',
    interiorMode: 'procedural',
    roomKit,
    buildingMeta: { stories: 2, floors: [{ floorId: 0, topY: 0 }, { floorId: 1, topY: 2.5 }] },
    architecture: {
      entrances: [{ id: 'street', kind: 'outside', at: cellAt(32, 2, 6) }],
      attachments: [{ id: 'lintel', patches: [{ axis: [0, 1, 0], samples: [cellAt(14.5, 10, 13), cellAt(18.5, 10, 13)] }] }],
    },
    furnishingMeta: {
      articulations,
      interactionSockets: [windowSocket],
    },
    atomicSpec,
    ...(includeDeferred
      ? {
          articulationMetadata: [
            { node: 'unsplit_wardrobe', kind: 'hinge', axis: [0, 1, 0], rangeRad: [0, 1.4], pivot: [-2, 1, 0] },
          ],
        }
      : {}),
    built,
    buildVisual(ctx) {
      const { layout } = ctx;
      const g = grid(64, 48, 96, 1 / 8);
      const stone = 0x80684f;
      g.box(0, 0, 0, 63, 1, 95, 0xefeeea);
      g.box(6, 2, 12, 57, 45, 87, stone);
      g.clearBox(8, 2, 14, 55, 43, 85);
      g.clearBox(26, 2, 12, 37, 19, 13);
      g.box(8, 2, 70, 55, 21, 85, stone);

      const stair = layout.slots.find((s) => s.id === 'flight');
      const cx = stair.variantId === 'east_low' ? 44 : 20;
      for (let i = 0; i < 10; i += 1) {
        g.box(cx - 6, 2, 30 + i * 4, cx + 5, 3 + i * 2, 33 + i * 4, stone);
      }
      if (stair.variantId === 'east_low') {
        g.box(38, 22, 46, 50, 26, 58, stone);
      }

      const extra = stampRoomParts(g, layout.slots, { origin: [-4, -0.25, -6], finishes });
      const handle = finish(this.id, g, ctx, {
        ...extra,
        interiorMeta: { floors: [0, 2.5], variantKey: layout.variantKey },
      });
      for (const b of handle.object3D.buffers) {
        for (let i = 1; i < b.positions.length; i += 3) b.positions[i] -= 0.25;
      }
      handle.bounds.min.y -= 0.25;
      handle.bounds.max.y -= 0.25;

      const sceneRoot = new Group();
      sceneRoot.name = 'guestroom_scene_root';
      const win = layout.slots.find((s) => s.id === 'light');
      if (win.variantId === 'casement_sash' && !omitSash) {
        sceneRoot.add(makeBoxChild('sash_leaf', 0.08, 0.96, 1.44, 3.22, 1.5, -2.0));
      }
      handle.sceneRoot = sceneRoot;
      handle.rawGrid = g;
      built.push(handle);
      return handle;
    },
  };
  return entry;
}

function makeChairEntry() {
  const g = grid(32, 32, 32, 0.02);
  const wood = (kind, from, to) => ({
    kind,
    from,
    to,
    finish: { kind: 'timber', base: 0x865436 },
    materialKey: 'oak',
  });
  const legs = [2, 19].flatMap((x) => [2, 19].map((z) => wood('post', [x, 0, z], [x + 2, 19, z + 2])));
  const recipe = {
    origin: [4, 0, 4],
    size: [24, 28, 24],
    turns: 0,
    parts: [...legs, wood('rail', [0, 20, 0], [23, 21, 23])],
    slots: [],
    ports: [
      { id: 'chair_seat', socket: 'front', kind: 'seat', point: [11.5, 21.5, 11.5], clearanceM: [0.36, 0.1, 0.36] },
    ],
  };
  const { ports } = buildFixtureRecipe(g, recipe);
  const socket = makeSeatSocket('front');
  const meshData = g.meshWithBakedAO();
  const entry = {
    id: 'guest_oak_chair',
    packId: 'pack_custom_inn_expansion',
    bounds: meshData.bounds,
    furnishingMeta: {
      role: 'chair',
      interactionSockets: [socket],
    },
    atomicSpec: hostSpec(...ports),
  };
  assert.ok(readAtomicSpec(entry));
  return { entry, socket, port: readAtomicSpec(entry).ports[0], grid: g };
}

test('reference exemplar: guestroom swaps sash and floor, sits/leaves, opens sash, and rolls back low-headroom stair', (t) => {
  const entry = makeGuestroom();
  const kit = compileRoomKit(entry.roomKit);
  const worldId = 'world_inn_01';
  const hostId = 'inn_01';
  const handles = [];
  t.after(() => {
    for (const h of handles) {
      disposeTree(h.sceneRoot);
      h.dispose?.();
    }
  });

  const blockers = [];
  const blocked = ({ min, max }) => blockers.some(([bMin, bMax]) => boxesOverlap(min, max, bMin, bMax));

  function resolveWithBuild(overrides, stream = rngStream()) {
    let lastHandle = null;
    let lastReport = null;
    const res = resolveLayout(kit, {
      placementId: 'plot_guest_01',
      rng: stream,
      overrides,
      entry,
      blocked,
      worldId,
      hostId,
      verify(candidate) {
        lastHandle = entry.buildVisual({ lodLevel: 0, layout: candidate });
        handles.push(lastHandle);
        lastReport = surveyBuilding(entry, lastHandle, lastHandle.rawGrid, candidate, { retain: false });
        if (lastReport.status !== 'passed') return lastReport;
        return {
          status: 'passed',
          findings: [],
          root: lastHandle.sceneRoot,
          handle: lastHandle,
          grid: lastHandle.rawGrid,
        };
      },
    });
    if (!res.ok && lastHandle) {
      disposeTree(lastHandle.sceneRoot);
      lastHandle.dispose?.();
    }
    return { res, handle: lastHandle, report: lastReport };
  }

  const baseOverrides = { flight: 'west_clear', light: 'casement_sash', boards: 'oak_floor' };
  const initial = resolveWithBuild(baseOverrides);
  assert.equal(initial.res.ok, true, JSON.stringify({ res: initial.res, report: initial.report?.findings }));
  assert.deepEqual(initial.res.fixtureGaps, []);
  assert.equal(initial.res.fixtures.slots.length, 1);
  assert.deepEqual(initial.res.fixtures.slots[0], {
    slotId: 'light',
    kind: 'window',
    variantId: 'casement_sash',
    portId: 'casement_open',
    node: 'sash_leaf',
  });
  const casementPort = initial.res.fixtures.ports.find((p) => p.id === 'casement_open');
  assert.equal(casementPort.movable, true);
  assert.deepEqual(casementPort.verbs, ['open', 'close']);
  assert.equal(casementPort.subjectKey, subjectKey({ worldId, kind: 'port', id: JSON.stringify([hostId, 'casement_open']) }));
  const sashArt = initial.res.fixtures.articulations[0];
  assert.equal(sashArt.node, 'sash_leaf');
  assert.equal(sashArt.sweep.status, 'passed');
  assert.deepEqual(JSON.parse(JSON.stringify(initial.res)), initial.res);

  // Bidirectional corridor reachability
  const corridorRoute = initial.report.access.routes.find((r) => r.targetId === 'corridor');
  assert.ok(corridorRoute.outbound.length > 0 && corridorRoute.returnPath.length > 0);
  assert.equal(corridorRoute.outbound[0][1], 0);
  assert.equal(corridorRoute.outbound.at(-1)[1], 2.5);
  assert.equal(corridorRoute.returnPath.at(-1)[1], 0);

  // Swap floor and confirm new variantKey + changed voxel
  const tiled = resolveWithBuild({ ...baseOverrides, boards: 'tile_floor' });
  assert.equal(tiled.res.ok, true, JSON.stringify(tiled.report?.findings));
  assert.notEqual(tiled.res.variantKey, initial.res.variantKey);
  assert.notEqual(tiled.handle.rawGrid.get(32, 1, 42), initial.handle.rawGrid.get(32, 1, 42));

  // Swap window to fixed bars (no sash_leaf on root, still succeeds because slot has no portId/node)
  const barred = resolveWithBuild({ ...baseOverrides, light: 'fixed_bars' });
  assert.equal(barred.res.ok, true, JSON.stringify(barred.res));
  assert.equal(barred.res.fixtures.slots.length, 0);
  assert.notEqual(barred.res.variantKey, initial.res.variantKey);

  // Open window sash via ArticulatedFurnitureController; root stays completely still
  const sounds = [];
  const controller = new ArticulatedFurnitureController({ onSound: (...ev) => sounds.push(ev) });
  const root = initial.handle.sceneRoot;
  const sash = root.getObjectByName('sash_leaf');
  const bindRes = controller.bind(hostId, root, entry.furnishingMeta, null, { entry, layout: initial.res, blocked });
  assert.equal(bindRes.ok, true);
  assert.deepEqual(controller.pick(sash), { id: hostId, node: 'sash_leaf' });
  assert.equal(controller.setOpen(hostId, true, 'sash_leaf'), true);
  controller.update(2);
  assert.ok(Math.abs(sash.rotation.y - Math.PI / 2) < 1e-3);
  assert.ok(Math.abs(sash.position.x - 3.94) < 1e-3);
  assert.ok(Math.abs(sash.position.z - -2.72) < 1e-3);
  assert.equal(root.rotation.x, 0);
  assert.equal(root.rotation.y, 0);
  assert.equal(root.rotation.z, 0);
  assert.equal(root.position.x, 0);
  assert.equal(root.position.z, 0);

  // Place blocker inside swing arc -> closing rejected with zero sound/state mutation
  const soundsBefore = sounds.length;
  blockers.push([[3.4, 1.0, -2.5], [3.8, 2.0, -2.1]]);
  assert.equal(controller.setOpen(hostId, false, 'sash_leaf'), false);
  assert.equal(sounds.length, soundsBefore);
  assert.equal(controller.bindings.get(hostId).parts.get('sash_leaf').open, true);
  blockers.length = 0;
  assert.equal(controller.setOpen(hostId, false, 'sash_leaf'), true);
  controller.update(2);
  assert.ok(Math.abs(sash.rotation.y) < 1e-3);

  // FacilityActions reuses door/open/close and control/activate/reset on the compiled ports
  const inventory = new InventoryService();
  const fac = new FacilityActions({ transition: () => true });
  const makeFacCtx = (actorId, port) => ({
    tick: 1,
    simMs: 10,
    actor: { id: actorId },
    host: { id: hostId, entry, root },
    port,
    session: Object.freeze({ actorId, hostId, portId: port.id, socketId: 'sock_window', phase: 'Active' }),
    inventory,
  });
  const doorRes = fac.handle(
    { actorId: 'guest_a', hostId, portId: 'casement_open', verb: 'open', commandId: 'c1', sequence: 1, expectedRevision: 0 },
    makeFacCtx('guest_a', casementPort)
  );
  assert.equal(doorRes.ok, true);
  const latchPort = initial.res.fixtures.ports.find((p) => p.id === 'casement_latch');
  assert.deepEqual(latchPort.verbs, ['activate', 'reset']);
  const ctrlRes = fac.handle(
    { actorId: 'guest_a', hostId, portId: 'casement_latch', verb: 'activate', commandId: 'c2', sequence: 2, expectedRevision: 0 },
    makeFacCtx('guest_a', latchPort)
  );
  assert.equal(ctrlRes.ok, true);
  assert.equal(
    fac.handle(
      { actorId: 'guest_a', hostId, portId: 'casement_latch', verb: 'reset', commandId: 'c3', sequence: 3, expectedRevision: 0 },
      makeFacCtx('guest_a', latchPort)
    ).ok,
    true
  );

  // Seat sit/leave and exclusive occupancy via real InteractionSocketRegistry + PortLease + OccupantActions
  const chair = makeChairEntry();
  const chairRoot = new Group();
  const chairHost = { id: 'chair_01', entry: chair.entry, root: chairRoot };
  const compiledChair = compileFixtureBindings({ entry: chair.entry, root: chairRoot, worldId, hostId: chairHost.id });
  assert.equal(compiledChair.bindings.role, 'chair');
  assert.equal(compiledChair.bindings.roleSource, 'declared');
  assert.deepEqual(compiledChair.bindings.ports[0].verbs, ['sit', 'leave']);
  assert.deepEqual(compiledChair.gaps, []);

  const sockets = new InteractionSocketRegistry();
  const seatObstacles = [];
  sockets.registerSocket({ ...chair.socket, id: 'chair_01::front', entityId: 'chair_01', exitPoints: [chair.socket.exitLocal] });
  const lease = new PortLease({ sockets, reachable: () => true });
  const occupants = new OccupantActions({ align: () => true, exit: () => seatObstacles.length === 0 });
  const actorA = { id: 'guest_a', heightScale: 1, position: { x: 0, y: 0, z: 0.8 } };
  const actorB = { id: 'guest_b', heightScale: 1, position: { x: 0, y: 0, z: 0.8 } };
  const leaseA = lease.acquire(actorA, chairHost, chair.port);
  assert.equal(leaseA.ok, true);
  const sitA = occupants.handle(
    { actorId: 'guest_a', hostId: 'chair_01', portId: 'chair_seat', verb: 'sit', commandId: 's1', sequence: 1, expectedRevision: 0 },
    { tick: 1, simMs: 10, actor: actorA, host: chairHost, port: chair.port, session: leaseA.session, inventory }
  );
  assert.equal(sitA.ok, true);
  // Second actor cannot take occupied seat
  const leaseBBlocked = lease.acquire(actorB, chairHost, chair.port);
  assert.equal(leaseBBlocked.ok, false);
  // Blocked exit refuses leave without releasing occupancy
  seatObstacles.push({ min: [-0.5, 0, 0.5], max: [0.5, 2, 1.5] });
  const leaveBlocked = occupants.handle(
    { actorId: 'guest_a', hostId: 'chair_01', portId: 'chair_seat', verb: 'leave', commandId: 's2', sequence: 2, expectedRevision: 0 },
    { tick: 2, simMs: 20, actor: actorA, host: chairHost, port: chair.port, session: leaseA.session, inventory }
  );
  assert.equal(leaveBlocked.ok, false);
  assert.equal(leaveBlocked.reason, 'exit_blocked');
  seatObstacles.length = 0;
  // Clear exit succeeds and releases seat for actor B
  assert.equal(
    occupants.handle(
      { actorId: 'guest_a', hostId: 'chair_01', portId: 'chair_seat', verb: 'leave', commandId: 's3', sequence: 3, expectedRevision: 0 },
      { tick: 3, simMs: 30, actor: actorA, host: chairHost, port: chair.port, session: leaseA.session, inventory }
    ).ok,
    true
  );
  lease.release('guest_a', 'leave');
  const leaseB = lease.acquire(actorB, chairHost, chair.port);
  assert.equal(leaseB.ok, true);
  assert.equal(
    occupants.handle(
      { actorId: 'guest_b', hostId: 'chair_01', portId: 'chair_seat', verb: 'sit', commandId: 's4', sequence: 1, expectedRevision: 0 },
      { tick: 4, simMs: 40, actor: actorB, host: chairHost, port: chair.port, session: leaseB.session, inventory }
    ).ok,
    true
  );

  // Swap stair to low-headroom east_low -> entire layout rolls back with zero residual
  const lowStream = rngStream();
  const builtBefore = entry.built.length;
  const low = resolveWithBuild({ ...baseOverrides, flight: 'east_low' }, lowStream);
  assert.equal(low.res.ok, false);
  assert.equal(low.res.reason, 'failed');
  assert.equal(lowStream.drawCount, 0);
  assert.equal(entry.built.length, builtBefore + 1);
  assert.equal(low.handle.disposed, true);
  assert.ok(controller.bindings.has(hostId));
  controller.unbind(hostId);
  assert.equal(controller.bindings.size, 0);
  assert.equal(controller.gaps.size, 0);
  assert.equal(controller.pick(sash), null);
});

test('failed substitution leaves zero residual in layout selection, controller, and FixtureRecipes', (t) => {
  // Missing sash_leaf on casement_sash -> resolveLayout rejects with fixture-binding-failed
  const brokenEntry = makeGuestroom({ omitSash: true });
  const kit = compileRoomKit(brokenEntry.roomKit);
  let builtHandle = null;
  t.after(() => {
    disposeTree(builtHandle?.sceneRoot);
    builtHandle?.dispose?.();
  });
  const rejected = resolveLayout(kit, {
    placementId: 'plot_missing_sash',
    rng: rngStream(),
    overrides: { flight: 'west_clear', light: 'casement_sash', boards: 'oak_floor' },
    entry: brokenEntry,
    verify(candidate) {
      builtHandle = brokenEntry.buildVisual({ lodLevel: 0, layout: candidate });
      return { status: 'passed', root: builtHandle.sceneRoot, handle: builtHandle, grid: builtHandle.rawGrid };
    },
  });
  assert.equal(rejected.ok, false);
  assert.equal(rejected.reason, 'fixture-binding-failed');
  assert.ok(rejected.gaps.some((g) => g.scope === 'layout' && g.target === 'light' && g.reason === 'missing_slot_binding'));
  assert.ok(rejected.gaps.some((g) => g.scope === 'articulation' && g.target === 'sash_leaf' && g.reason === 'missing_node'));

  // Controller re-bind with broken node preserves prior binding and hits; valid re-bind clears stale hits
  const ctrl = new ArticulatedFurnitureController();
  const rootA = new Group();
  const leafA = makeBoxChild('leaf', 0.1, 0.8, 0.6, 0, 0.4, 0.3);
  rootA.add(leafA);
  t.after(() => disposeTree(rootA));
  const metaA = { articulations: [{ node: 'leaf', type: 'hinge', axis: [0, 1, 0], pivot: [0, 0.4, 0], angle: 1.2 }] };
  assert.equal(ctrl.bind('win', rootA, metaA).ok, true);
  assert.deepEqual(ctrl.pick(leafA), { id: 'win', node: 'leaf' });

  const badRoot = new Group();
  const failBind = ctrl.bind('win', badRoot, metaA);
  assert.equal(failBind.ok, false);
  assert.equal(failBind.reason, 'missing_node');
  assert.equal(ctrl.bindings.get('win').root, rootA);
  assert.deepEqual(ctrl.pick(leafA), { id: 'win', node: 'leaf' });

  // Blocked sweep at bind time rejects without touching prior binding
  const rootB = new Group();
  const leafB = makeBoxChild('leaf', 0.1, 0.8, 0.6, 0, 0.4, 0.3);
  rootB.add(leafB);
  t.after(() => disposeTree(rootB));
  const blockedBind = ctrl.bind('win', rootB, metaA, null, { blocked: () => true });
  assert.equal(blockedBind.ok, false);
  assert.equal(blockedBind.reason, 'sweep_blocked');
  assert.equal(ctrl.bindings.get('win').root, rootA);

  // Valid replacement removes stale leafA hit
  assert.equal(ctrl.bind('win', rootB, metaA).ok, true);
  assert.equal(ctrl.pick(leafA), null);
  assert.deepEqual(ctrl.pick(leafB), { id: 'win', node: 'leaf' });

  // FixtureRecipes rollback on invalid seat/fuel ports and duplicate ids
  const g = grid(24, 24, 24, 0.02);
  g.set(1, 0, 1, 0x334455, 'stone');
  const beforeCells = g.cells.slice();
  const beforeMats = [...g.materialKeys];
  const baseParts = [{ kind: 'rail', from: [0, 0, 0], to: [11, 2, 11], finish: { kind: 'timber', base: 0x865436 }, materialKey: 'oak' }];
  for (const ports of [
    [{ id: 's', socket: 'front', kind: 'seat', point: [5.5, 5.5, 5.5] }], // floating seat
    [{ id: 'f', socket: 'front', kind: 'fuel', point: [5.5, 2.5, 5.5] }], // missing slots/accepts
    [{ id: 'f', socket: 'front', kind: 'fuel', point: [5.5, 2.5, 5.5], slots: 0, accepts: ['log'] }],
    [{ id: 'x', socket: 'front', kind: 'light', point: [30, 1, 1] }], // outside frame
    [
      { id: 'dup', socket: 'front', kind: 'light', point: [5.5, 2.5, 5.5] },
      { id: 'dup', socket: 'front', kind: 'control', point: [6.5, 2.5, 5.5] },
    ],
  ]) {
    assert.throws(() => buildFixtureRecipe(g, { origin: [4, 1, 4], size: [12, 12, 12], turns: 0, parts: baseParts, slots: [], ports }));
    assert.deepEqual(g.cells, beforeCells);
    assert.deepEqual(g.materialKeys, beforeMats);
  }
  // Valid fuel and light ports compile cleanly into AtomicSpec
  const built = buildFixtureRecipe(g, {
    origin: [4, 1, 4],
    size: [12, 12, 12],
    turns: 0,
    parts: baseParts,
    slots: [],
    ports: [
      { id: 'firebox', socket: 'front', kind: 'fuel', point: [5.5, 2.5, 5.5], slots: 2, accepts: ['dry_log'] },
      { id: 'flame', socket: 'front', kind: 'light', point: [5.5, 3.5, 5.5] },
    ],
  });
  const sock = makeSeatSocket('front');
  const spec = readAtomicSpec({ furnishingMeta: { interactionSockets: [sock] }, atomicSpec: hostSpec(...built.ports) });
  assert.deepEqual(spec.ports.map((p) => p.kind), ['fuel', 'light']);
});

test('unsplit articulationMetadata, atomicMetadata, and kineticMetadata emit gaps only and never rotate root', (t) => {
  const root = new Group();
  root.name = 'door_left';
  root.add(makeBoxChild('door_right', 0.1, 1, 0.5, 0, 0, 0));
  t.after(() => disposeTree(root));

  const sock = makeWindowSocket('sock_cab');
  const entry = {
    id: 'at2_unsplit_cabinet',
    articulationMetadata: [
      { node: 'door_left', kind: 'hinge', axis: [0, 1, 0], rangeRad: [0, 1.8], pivot: [-0.5, 1, 0] },
      { node: 'door_right', kind: 'hinge', axis: [0, 1, 0], rangeRad: [-1.8, 0], pivot: [0.5, 1, 0] },
    ],
    atomicMetadata: { version: 0, ports: [] },
    kineticMetadata: [{ node: 'crank' }],
    furnishingMeta: { interactionSockets: [sock] },
    atomicSpec: hostSpec(
      { id: 'front_door', kind: 'door', socket: 'sock_cab', at: [0, 1, 0.2] },
      { id: 'lamp', kind: 'light', socket: 'sock_cab', at: [0, 1.8, 0.2] }
    ),
  };

  const compiled = compileFixtureBindings({ entry, root });
  assert.deepEqual(compiled.bindings.articulations, []);
  assert.deepEqual(compiled.bindings.actuators, []);
  // Stripped door port is blocked while articulationMetadata is deferred; unrelated light port survives
  assert.deepEqual(compiled.bindings.ports.map((p) => p.id), ['lamp']);
  assert.deepEqual(compiled.bindings.ports[0].verbs, ['light', 'extinguish']);

  for (const g of compiled.gaps) {
    assert.deepEqual(Object.keys(g).sort(), ['detail', 'reason', 'scope', 'target']);
    assert.equal(Object.isFrozen(g), true);
  }
  assert.ok(compiled.gaps.some((g) => g.scope === 'articulation' && g.target === 'door_left' && g.reason === 'unsplit_articulation_metadata'));
  assert.ok(compiled.gaps.some((g) => g.scope === 'articulation' && g.target === 'door_right' && g.reason === 'unsplit_articulation_metadata'));
  assert.ok(compiled.gaps.some((g) => g.scope === 'port' && g.target === 'front_door' && g.reason === 'unsplit_port_node'));
  assert.ok(compiled.gaps.some((g) => g.scope === 'port' && g.reason === 'deferred_atomic_metadata'));
  assert.ok(compiled.gaps.some((g) => g.scope === 'actuator' && g.target === 'crank' && g.reason === 'deferred_kinetic_metadata'));

  // Controller binds without throwing, exposes 0 movable parts, refuses setOpen, never rotates root
  const ctrl = new ArticulatedFurnitureController();
  const bindRes = ctrl.bind('cab', root, entry.furnishingMeta, null, { entry });
  assert.equal(bindRes.ok, true);
  assert.equal(ctrl.bindings.get('cab').parts.size, 0);
  assert.equal(ctrl.gaps.get('cab').length, compiled.gaps.length);
  assert.equal(ctrl.setOpen('cab', true), false);
  ctrl.update(1);
  assert.deepEqual([root.rotation.x, root.rotation.y, root.rotation.z], [0, 0, 0]);
  assert.equal(ctrl.pick(root), null);
});

test('error nodes, illegal pivots, zero axes, ambiguous nodes, root targeting, and partial valid mixes', (t) => {
  const root = new Group();
  root.name = 'whole_house';
  const good = makeBoxChild('good_drawer', 0.4, 0.2, 0.4, 0, 0.5, 0);
  const dupA = makeBoxChild('dup_leaf', 0.1, 0.5, 0.5, 0, 1, 0);
  const dupB = makeBoxChild('dup_leaf', 0.1, 0.5, 0.5, 1, 1, 0);
  const baked = makeBoxChild('baked_leaf', 0.1, 0.5, 0.5, 2, 1, 0);
  baked.userData.staticBaked = true;
  root.add(good, dupA, dupB, baked);
  t.after(() => disposeTree(root));

  const sock = makeWindowSocket('s');
  const entry = {
    id: 'mixed_fixture',
    furnishingMeta: {
      interactionSockets: [sock],
      articulations: [
        { node: 'good_drawer', type: 'slide', axis: [0, 0, 1], distance: 0.3 },
        { node: 'whole_house', type: 'hinge', axis: [0, 1, 0], angle: 1.0 },
        { node: 'missing_leaf', type: 'hinge', axis: [0, 1, 0], angle: 1.0 },
        { node: 'dup_leaf', type: 'hinge', axis: [0, 1, 0], angle: 1.0 },
        { node: 'baked_leaf', type: 'hinge', axis: [0, 1, 0], angle: 1.0 },
        { node: 'zero_axis', type: 'hinge', axis: [0, 0, 0], angle: 1.0 },
        { node: 'nan_pivot', type: 'hinge', axis: [0, 1, 0], pivot: [0, NaN, 0], angle: 1.0 },
        { node: 'huge_pivot', type: 'hinge', axis: [0, 1, 0], pivot: [1e12, 0, 0], angle: 1.0 },
        { node: 'good_drawer', type: 'slide', axis: [0, 0, 1], distance: 0.2 },
      ],
    },
    kineticParts: [{ node: 'good_drawer', mode: 'rotate', axis: [0, 1, 0], speed: 1 }],
  };

  const compiled = compileFixtureBindings({ entry, root });
  assert.deepEqual(compiled.bindings.articulations.map((a) => a.node), ['good_drawer']);
  const reasons = new Map(compiled.gaps.map((g) => [`${g.target}:${g.reason}`, true]));
  for (const expected of [
    'whole_house:root_node_forbidden',
    'missing_leaf:missing_node',
    'dup_leaf:ambiguous_node',
    'baked_leaf:static_node',
    'zero_axis:invalid_axis',
    'nan_pivot:invalid_pivot',
    'good_drawer:duplicate_node',
  ]) {
    assert.ok(reasons.has(expected), `missing gap ${expected}; got ${JSON.stringify(compiled.gaps)}`);
  }

  // Huge pivot on an existing child node is rejected
  const hugeRoot = new Group();
  hugeRoot.add(makeBoxChild('huge_pivot', 0.1, 0.5, 0.5, 0, 0, 0));
  t.after(() => disposeTree(hugeRoot));
  const hugeRes = compileFixtureBindings({
    entry: {
      id: 'huge',
      furnishingMeta: {
        articulations: [{ node: 'huge_pivot', type: 'hinge', axis: [0, 1, 0], pivot: [1e12, 0, 0], angle: 1.0 }],
      },
    },
    root: hugeRoot,
  });
  assert.deepEqual(hugeRes.bindings.articulations, []);
  assert.ok(hugeRes.gaps.some((g) => g.target === 'huge_pivot' && g.reason === 'invalid_pivot'));

  // Missing root reports missing_root and omits articulation from usable bindings
  const noRoot = compileFixtureBindings({
    entry: {
      id: 'no_root',
      furnishingMeta: { articulations: [{ node: 'good_drawer', type: 'slide', axis: [0, 0, 1], distance: 0.3 }] },
    },
    root: null,
  });
  assert.deepEqual(noRoot.bindings.articulations, []);
  assert.ok(noRoot.gaps.some((g) => g.target === 'good_drawer' && g.reason === 'missing_root'));

  // Partial mix binds only good_drawer; ghost and root are ignored
  const ctrl = new ArticulatedFurnitureController();
  const res = ctrl.bind('mix', root, entry.furnishingMeta, null, { entry });
  assert.equal(res.ok, true);
  assert.deepEqual([...ctrl.bindings.get('mix').parts.keys()], ['good_drawer']);
  assert.equal(ctrl.setOpen('mix', true, 'missing_leaf'), false);
  assert.equal(ctrl.setOpen('mix', true, 'whole_house'), false);
  assert.equal(ctrl.setOpen('mix', true, 'good_drawer'), true);
  ctrl.update(2);
  assert.ok(good.position.z > 0.29);
  assert.equal(root.position.z, 0);

  // Strict mode rejects partial mix when any blocking gap exists
  const strictCtrl = new ArticulatedFurnitureController();
  assert.equal(strictCtrl.bind('mix', root, entry.furnishingMeta, null, { entry, strict: true }).ok, false);
  assert.equal(strictCtrl.bindings.size, 0);

  // RoomKit rejects duplicate portId or node across two distinct slots
  const dupKit = makeGuestroom().roomKit;
  dupKit.slots.push(makeSlot('light2', 'window', [-3.125, 1, -2.0], [1.5, 1, 0.25], ['casement_dup'], -Math.PI / 2));
  dupKit.variants[0].parts.push({ id: 'light2', roomId: 'guestroom' });
  dupKit.variants.push({
    id: 'casement_dup',
    kind: 'window',
    frame: 'oak',
    sizeM: [1.5, 1, 0.25],
    infill: 'open',
    portId: 'casement_open',
  });
  assert.throws(() => compileRoomKit(dupKit), /Room kit: duplicate fixture portId/);
});

test('compileFixtureBindings rejects malformed inputs, getters, dangerous keys, and invalid world identities', (t) => {
  let getterRan = false;
  const withGetter = {};
  Object.defineProperty(withGetter, 'entry', {
    enumerable: true,
    get() {
      getterRan = true;
      return { id: 'x' };
    },
  });
  const badProto = Object.create({ entry: { id: 'x' } });
  const dangerous = JSON.parse('{"entry":{"id":"x"},"__proto__":{"polluted":true}}');

  const badInputs = [
    null,
    undefined,
    [],
    badProto,
    withGetter,
    dangerous,
    { entry: { id: 'x' }, extra: 1 },
    { entry: null },
    { entry: {} },
    { entry: { id: ' ' } },
    { entry: { id: 'x' }, root: [] },
    { entry: { id: 'x' }, layout: [] },
    { entry: { id: 'x' }, blocked: async () => false },
    { entry: { id: 'x' }, worldId: 'world_1' },
    { entry: { id: 'x' }, hostId: 'host_1' },
    { entry: { id: 'x' }, worldId: ' ', hostId: 'host_1' },
    { entry: { id: 'x' }, worldId: deriveMigrationId('actor', 'test', '1'), hostId: 'host_1' },
  ];
  for (let i = 0; i < badInputs.length; i += 1) {
    const res = compileFixtureBindings(badInputs[i]);
    assert.equal(res.ok, false, `bad input index ${i} should fail`);
    assert.equal(Object.isFrozen(res), true);
  }
  assert.equal(getterRan, false);

  // Actuator kineticPart sweep + portable item spec
  const root = new Group();
  root.add(makeBoxChild('gate', 1.2, 1.8, 0.1, 0, 0.9, 0));
  root.add(makeBoxChild('vane', 0.2, 1.5, 0.05, 0, 3.0, 0));
  t.after(() => disposeTree(root));
  const sock = makeWindowSocket('s');
  const gateEntry = {
    id: 'gatehouse',
    furnishingMeta: { interactionSockets: [sock] },
    kineticParts: [
      { node: 'gate', mode: 'actuator', travel: 'slide', axis: [0, 1, 0], amplitude: 1.5, speed: 1 },
      { node: 'vane', mode: 'wind', axis: [0, 0, 1] },
    ],
    atomicSpec: hostSpec({ id: 'lever', kind: 'control', socket: 's', node: 'gate', at: [0, 1, 0.5] }),
  };
  const okGate = compileFixtureBindings({ entry: gateEntry, root, blocked: () => false });
  assert.equal(okGate.bindings.actuators.length, 1);
  assert.equal(okGate.bindings.kinetics.length, 1);
  assert.equal(okGate.bindings.ports.length, 1);
  assert.deepEqual(okGate.gaps, []);

  const itemEntry = {
    id: 'brass_cup',
    atomicSpec: itemSpec(['cup'], { kind: 'surface', at: [-0, 0, 0], sizeM: [0.1, 0.12, 0.1] }),
  };
  const okItem = compileFixtureBindings({ entry: itemEntry });
  assert.deepEqual(okItem.bindings.item.tags, ['cup']);
  assert.deepEqual(okItem.gaps, []);
});

test('declared role takes precedence over legacy pack whitelist without eager building', () => {
  let builds = 0;
  const bounds = { min: { x: -0.3, y: 0, z: -0.3 }, max: { x: 0.3, y: 0.9, z: 0.3 } };
  const customDeclared = {
    id: 'custom_stool_alpha',
    packId: 'pack_custom_guest',
    bounds,
    furnishingMeta: { role: 'chair' },
    buildVisual() {
      builds += 1;
    },
  };
  const customNameBeatsRegex = {
    id: 'ornate_chair_named_desk',
    packId: 'pack_custom_guest',
    bounds,
    furnishingMeta: { role: 'desk' },
    buildVisual() {
      builds += 1;
    },
  };
  const customLegacyOnly = {
    id: 'wooden_chair_legacy',
    packId: 'pack_custom_guest',
    bounds,
    furnishingMeta: {},
  };
  const whitelistedLegacy = {
    id: 'wooden_chair_legacy_ok',
    packId: interiorPacks[0],
    bounds,
    furnishingMeta: {},
  };
  const deferredEntry = {
    id: 'custom_cabinet_deferred',
    packId: 'pack_custom_guest',
    bounds,
    furnishingMeta: { role: 'storage' },
    articulationMetadata: [{ node: 'door_l', kind: 'hinge', axis: [0, 1, 0], rangeRad: [0, 1.2] }],
  };

  const catalog = indexInteriorAssets([
    whitelistedLegacy,
    customLegacyOnly,
    customDeclared,
    customNameBeatsRegex,
    deferredEntry,
  ]);
  assert.equal(builds, 0);
  const chairs = catalog.get('chair');
  assert.deepEqual(
    chairs.map((c) => c.assetId),
    ['custom_stool_alpha', 'wooden_chair_legacy_ok']
  );
  assert.equal(chairs[0].roleSource, 'declared');
  assert.equal(chairs[0].declaredRole, true);
  assert.equal(chairs[0].inPool, true);
  assert.equal(chairs[1].roleSource, 'legacy');
  assert.equal(chairs[1].declaredRole, false);
  assert.deepEqual(
    catalog.get('desk').map((c) => c.assetId),
    ['ornate_chair_named_desk']
  );
  const storage = catalog.get('storage')[0];
  assert.ok(storage.fixtureGaps.some((g) => g.reason === 'unsplit_articulation_metadata'));
});

test('legacy RoomKit saves, variantKey, selection order, and FixtureRecipes import boundary remain intact', () => {
  const legacySpec = {
    slots: [
      makeSlot('shell', 'plan', [0, 0, 0], [10, 4, 8], ['cottage_v1', 'cottage_legacy']),
      makeSlot('boards', 'floor', [0, 0, 0], [8, 0.1, 6], ['oak', 'tile']),
    ],
    variants: [
      {
        id: 'cottage_v1',
        kind: 'plan',
        rooms: [{ roomId: 'main', floorId: 0, floorY: 0, ceiling: 3, kind: 'cottage', x: 0, z: 0, hx: 4, hz: 3 }],
        connectors: [],
        targets: [{ id: 't', kind: 'room', at: [0, 0, 0] }],
        parts: [{ id: 'boards', roomId: 'main' }],
      },
      {
        id: 'cottage_legacy',
        kind: 'plan',
        use: 'legacy',
        rooms: [{ roomId: 'main', floorId: 0, floorY: 0, ceiling: 3, kind: 'cottage', x: 0, z: 0, hx: 4, hz: 3 }],
        connectors: [],
        targets: [{ id: 't', kind: 'room', at: [0, 0, 0] }],
        parts: [{ id: 'boards', roomId: 'main', options: ['oak'] }],
      },
      { id: 'oak', kind: 'floor', material: 'oak' },
      { id: 'tile', kind: 'floor', material: 'clay' },
    ],
  };
  const kit = compileRoomKit(legacySpec);
  const rng = rngStream();
  const a = resolveLayout(kit, { placementId: 'legacy_01', rng, verify: () => true });
  assert.equal(a.ok, true);
  assert.equal(Object.prototype.hasOwnProperty.call(a, 'fixtures'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(a, 'fixtureGaps'), false);
  assert.equal(rng.drawCount, 0);
  assert.equal(a.slots[0].variantId, 'cottage_v1');

  const savedPins = Object.fromEntries(a.slots.map((s) => [s.id, s.variantId]));
  const replay = resolveLayout(kit, { placementId: 'legacy_01', rng: rngStream(), overrides: savedPins, verify: () => true });
  assert.equal(replay.variantKey, a.variantKey);
  assert.deepEqual(replay, a);

  // Legacy opt-in plan still resolves via explicit pin
  const legacy = resolveLayout(kit, {
    placementId: 'legacy_01',
    rng: rngStream(),
    overrides: { shell: 'cottage_legacy', boards: 'oak' },
    verify: () => true,
  });
  assert.equal(legacy.ok, true);
  assert.equal(legacy.slots[0].variantId, 'cottage_legacy');

  // Legacy rejection keeps exact 2-key shape
  assert.deepEqual(
    resolveLayout(kit, { placementId: 'legacy_01', rng: rngStream(), verify: () => false }),
    { ok: false, reason: 'failed' }
  );

  // FixtureRecipes preserves strict authoring-only import allowlist
  const allowed = ['../VoxelV3SurfaceCraft.js', './ComponentFrame.js', './PortDeclarations.js', './Joinery.js'];
  const path = 'src/core/authoring/FixtureRecipes.js';
  const source = readFileSync(new URL('../' + path, import.meta.url), 'utf8');
  const { staticImports, dynamicImports } = parseModuleImports(source, path);
  assert.deepEqual(dynamicImports, []);
  for (const { specifier } of staticImports) assert.ok(allowed.includes(specifier), specifier);
});
