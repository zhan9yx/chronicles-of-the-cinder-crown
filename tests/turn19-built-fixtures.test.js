import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BoxGeometry, Group, Mesh, MeshBasicMaterial } from 'three';
import { traceRoutes } from '../scripts/engineering/check-asset-routes.mjs';
import { inspectLayouts } from '../scripts/engineering/lib/architecture-survey.mjs';
import { parseModuleImports } from '../scripts/engineering/scan-modules.mjs';
import { compileAssetRoutes } from '../src/core/asset_runtime/AssetRoutes.js';
import { finish, grid } from '../src/core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../src/core/authoring/PortDeclarations.js';
import { stampRoomParts } from '../src/core/authoring/RoomParts.js';
import { subjectKey } from '../src/domain/world/WorldContext.js';
import { PackWorldHydrator } from '../src/world/PackWorldHydrator.js';
import { surveyFurnishedLayout } from '../src/world/architecture/BuildingSurvey.js';
import {
  buildBuildingVisual,
  buildInspectionVisual,
  builtInteriorMeta,
  hasArchitecture,
} from '../src/world/architecture/BuildingVisual.js';
import { evaluateFixtureBindings, resolveLayout } from '../src/world/architecture/LayoutVariant.js';
import { compileRoomKit } from '../src/world/architecture/RoomKit.js';
import { createRegionRngStreams } from '../src/world/generation/WorldRngStreams.js';
import { ArticulatedFurnitureController } from '../src/world/interior/ArticulatedFurnitureController.js';
import { interiorPacks } from '../src/world/interior/InteriorAssetCatalogIndex.js';
import { captureShellRooms, extractShell } from '../src/world/interior/InteriorShellSpec.js';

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

const baseAddress = {
  worldSeed: 'cinder',
  regionId: 'inn_quarter',
  generatorVersion: 3,
  placementId: 'plot_guest_01',
};

const baseOverrides = { flight: 'west_clear', light: 'casement_sash', boards: 'oak_floor' };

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
  if (!root || typeof root.traverse !== 'function') return;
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

function makeWindowSocket(id = 'sock_window') {
  return {
    id,
    actionId: 'interact_furnishing',
    approachLocal: pose(2.2, 0, -2.0, -Math.PI / 2),
    contactLocal: pose(2.55, 0, -2.0, -Math.PI / 2),
    exitLocal: pose(2.0, 0, -2.0, -Math.PI / 2),
  };
}

function makeGuestroom({
  id = 'inn_guestroom_t19',
  omitSash = false,
  includeDeferred = false,
  rootMode = 'object3D',
  omitObject3D = false,
  onBuild,
} = {}) {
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
  const roots = [];
  return {
    id,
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
    roots,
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

      const win = layout.slots.find((s) => s.id === 'light');
      const group = new Group();
      group.name = 'guestroom_root';
      if (win.variantId === 'casement_sash' && !omitSash) {
        group.add(makeBoxChild('sash_leaf', 0.08, 0.96, 1.44, 3.22, 1.5, -2.0));
      }
      roots.push(group);

      if (omitObject3D) {
        handle.object3D = null;
      } else if (rootMode === 'object3D') {
        const origBuffers = handle.object3D.buffers;
        const origDispose = handle.object3D.dispose.bind(handle.object3D);
        group.buffers = origBuffers;
        handle.object3D = group;
        const baseDispose = handle.dispose.bind(handle);
        handle.dispose = () => {
          disposeTree(group);
          origDispose();
          baseDispose();
        };
      } else if (rootMode === 'sceneRoot') {
        handle.sceneRoot = group;
      } else if (rootMode === 'children') {
        for (const ch of [...group.children]) handle.object3D.children.push(ch);
      } else if (rootMode === 'directGroup') {
        group.bounds = handle.bounds;
        group.stats = handle.stats;
        group.interiorMeta = handle.interiorMeta;
        group.disposed = false;
        group.dispose = () => {
          group.disposed = true;
          disposeTree(group);
          handle.dispose();
        };
        built.push(group);
        onBuild?.(group, g, ctx);
        return group;
      }
      built.push(handle);
      onBuild?.(handle, g, ctx);
      return handle;
    },
  };
}

function makePlainRoomKitBuilding(id = 'plain_harbour_t19') {
  const built = [];
  const rooms = [
    {
      roomId: 'shop',
      floorId: 0,
      kind: 'shop',
      x: 0,
      z: -1,
      hx: 3,
      hz: 3.25,
      floorY: 0,
      ceiling: 5,
      doors: [{ x: 0, z: -3.5, hx: 0.75, hz: 0.6 }],
    },
    {
      roomId: 'tower',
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
      makeSlot('plan', 'plan', [0, 0, 0], [8, 6, 12], ['home']),
      makeSlot('flight', 'stair', [0, 0, 0], [6, 2.5, 10], ['east', 'west']),
    ],
    variants: [
      {
        id: 'home',
        kind: 'plan',
        rooms,
        connectors: [{ id: 'flight', kind: 'stair', from: 'shop', to: 'tower' }],
        targets: [
          { id: 'shop', kind: 'room', at: cellAt(32, 2, 24) },
          { id: 'tower', kind: 'tower', at: cellAt(32, 22, 76) },
        ],
        parts: [],
      },
      { id: 'east', kind: 'stair', widthM: 1.5, points: [cellAt(44, 2, 24), cellAt(44, 22, 76)] },
      { id: 'west', kind: 'stair', widthM: 1.5, points: [cellAt(20, 2, 24), cellAt(20, 22, 76)] },
    ],
  };
  return {
    id,
    category: 'building',
    interiorMode: 'procedural',
    roomKit,
    buildingMeta: { stories: 2, floors: [{ floorId: 0, topY: 0 }, { floorId: 1, topY: 2.5 }] },
    architecture: {
      entrances: [{ id: 'street', kind: 'outside', at: cellAt(32, 2, 6) }],
      attachments: [{ id: 'lintel', patches: [{ axis: [0, 1, 0], samples: [cellAt(14.5, 10, 13), cellAt(18.5, 10, 13)] }] }],
    },
    built,
    buildVisual(ctx) {
      const g = grid(64, 48, 96, 1 / 8);
      const stone = 0x80684f;
      g.box(0, 0, 0, 63, 1, 95, 0xefeeea);
      g.box(6, 2, 12, 57, 45, 87, stone);
      g.clearBox(8, 2, 14, 55, 43, 85);
      g.clearBox(26, 2, 12, 37, 19, 13);
      g.box(8, 2, 70, 55, 21, 85, stone);
      const x = 32 + ctx.layout.connectors[0].points[0][0] * 8;
      for (let i = 0; i < 10; i += 1) g.box(x - 6, 2, 30 + i * 4, x + 5, 3 + i * 2, 33 + i * 4, stone);
      const h = finish(this.id, g, ctx, {
        interiorMeta: { floors: [0, 2.5], variantKey: ctx.layout.variantKey },
      });
      for (const b of h.object3D.buffers) for (let i = 1; i < b.positions.length; i += 3) b.positions[i] -= 0.25;
      h.bounds.min.y -= 0.25;
      h.bounds.max.y -= 0.25;
      built.push(h);
      return h;
    },
  };
}

function makeStandaloneHall({ withArchitecture = true, withSash = false, frozen = false, includeDeferred = true } = {}) {
  const built = [];
  const roots = [];
  const hall = {
    id: 'standalone_hall_t19',
    category: 'building',
    interiorMode: 'procedural',
    ...(withArchitecture
      ? {
          buildingMeta: { stories: 1, floors: [{ floorId: 0, topY: 0 }] },
          architecture: {
            entrances: [{ id: 'street', kind: 'outside', at: cellAt(32, 2, 6) }],
            targets: [{ id: 'hall', kind: 'room', at: cellAt(32, 2, 28) }],
            attachments: [
              { id: 'lintel', patches: [{ axis: [0, 1, 0], samples: [cellAt(14.5, 10, 13), cellAt(18.5, 10, 13)] }] },
            ],
          },
          shellSpec: {
            rooms: [
              {
                roomId: 'hall',
                floorId: 0,
                kind: 'shop',
                x: 0,
                z: -0.75,
                hx: 3,
                hz: 3.5,
                floorY: 0,
                ceiling: 4,
                doors: [{ x: 0, z: -3.65, hx: 0.75, hz: 0.6 }],
              },
            ],
          },
        }
      : {}),
    furnishingMeta: frozen
      ? Object.freeze({
          articulations: Object.freeze([
            Object.freeze({
              node: 'sash_leaf',
              type: 'hinge',
              axis: Object.freeze([0, 1, 0]),
              pivot: Object.freeze([3.22, 1.5, -2.72]),
              angle: Math.PI / 2,
              damping: 20,
            }),
          ]),
        })
      : {
          articulations: [
            {
              node: 'sash_leaf',
              type: 'hinge',
              axis: [0, 1, 0],
              pivot: [3.22, 1.5, -2.72],
              angle: Math.PI / 2,
              damping: 20,
            },
          ],
        },
    ...(includeDeferred
      ? {
          articulationMetadata: Object.freeze([
            Object.freeze({ node: 'baked_shutter', kind: 'hinge', axis: Object.freeze([0, 1, 0]), rangeRad: Object.freeze([0, 1.2]) }),
          ]),
          atomicMetadata: Object.freeze({ version: 0, ports: Object.freeze([]) }),
          kineticMetadata: Object.freeze([Object.freeze({ node: 'frozen_vane' })]),
        }
      : {}),
    built,
    roots,
    buildVisual(ctx) {
      const g = grid(64, 40, 96, 1 / 8);
      const stone = 0x80684f;
      g.box(0, 0, 0, 63, 1, 95, 0xefeeea);
      g.box(6, 2, 12, 57, 37, 87, stone);
      g.clearBox(8, 2, 14, 55, 35, 85);
      g.clearBox(26, 2, 12, 37, 19, 13);
      const handle = finish(this.id, g, ctx, {
        interiorMeta: Object.freeze({ floors: Object.freeze([0]) }),
      });
      for (const b of handle.object3D.buffers) {
        for (let i = 1; i < b.positions.length; i += 3) b.positions[i] -= 0.25;
      }
      handle.bounds.min.y -= 0.25;
      handle.bounds.max.y -= 0.25;
      if (withSash) {
        const group = new Group();
        group.name = 'standalone_root';
        group.add(makeBoxChild('sash_leaf', 0.08, 0.96, 1.44, 3.22, 1.5, -2.0));
        roots.push(group);
        const origDispose = handle.dispose.bind(handle);
        handle.object3D = group;
        handle.dispose = () => {
          disposeTree(group);
          origDispose();
        };
      }
      const out = frozen ? Object.freeze(handle) : handle;
      built.push(out);
      return out;
    },
  };
  return frozen ? Object.freeze(hall) : hall;
}

test('reference exemplar: same window across valid, missing, blocked, missing-probe, and cache-hit paths', (t) => {
  const worldId = 'world_t19_inn';
  const hostId = 'inn_t19_01';
  const clearProbe = () => false;
  const blockers = [];
  const arcProbe = ({ min, max }) => blockers.some(([bMin, bMax]) => boxesOverlap(min, max, bMin, bMax));

  // 1. Valid child part + clear probe
  const validEntry = makeGuestroom();
  t.after(() => validEntry.built.forEach((h) => h.dispose?.()));
  const valid = buildBuildingVisual(
    validEntry,
    { lodLevel: 0 },
    { ...baseAddress, overrides: baseOverrides, blocked: clearProbe, worldId, hostId }
  );
  assert.equal(valid.ok, true, JSON.stringify({ report: valid.report?.findings, gaps: valid.fixtureGaps }));
  assert.equal(valid.report.status, 'passed');
  assert.equal(validEntry.built.length, 1);
  assert.equal(valid.handle.disposed, false);
  assert.deepEqual(valid.fixtureGaps, []);
  assert.equal(valid.fixtures.articulations.length, 1);
  assert.equal(valid.fixtures.articulations[0].node, 'sash_leaf');
  assert.equal(valid.fixtures.articulations[0].sweep.status, 'passed');
  assert.equal(valid.fixtures.slots.length, 1);
  assert.deepEqual(valid.fixtures.slots[0], {
    slotId: 'light',
    kind: 'window',
    variantId: 'casement_sash',
    portId: 'casement_open',
    node: 'sash_leaf',
  });
  const casementPort = valid.fixtures.ports.find((p) => p.id === 'casement_open');
  assert.equal(casementPort.movable, true);
  assert.deepEqual(casementPort.verbs, ['open', 'close']);
  assert.equal(
    casementPort.subjectKey,
    subjectKey({ worldId, kind: 'port', id: JSON.stringify([hostId, 'casement_open']) })
  );
  assert.ok(valid.cacheKey.includes(valid.layout.variantKey));

  // Preserves layout WeakMap identity for surveyFurnishedLayout and drives real controller
  const meta = builtInteriorMeta(valid.handle, valid.layout, valid.report);
  assert.equal(surveyFurnishedLayout(meta.layout, []).status, 'passed');
  assert.deepEqual(meta.architecture.fixtures, valid.fixtures);
  const ctrl = new ArticulatedFurnitureController();
  const bindRes = ctrl.bind(hostId, valid.handle.object3D, validEntry.furnishingMeta, null, {
    entry: validEntry,
    layout: valid.layout,
    blocked: clearProbe,
  });
  assert.equal(bindRes.ok, true);
  assert.equal(ctrl.setOpen(hostId, true, 'sash_leaf'), true);
  ctrl.update(2);
  const sash = valid.handle.object3D.getObjectByName('sash_leaf');
  assert.ok(Math.abs(sash.rotation.y - Math.PI / 2) < 1e-3);
  assert.equal(valid.handle.object3D.rotation.y, 0);
  ctrl.unbind(hostId);

  // 2. Missing child part
  const missingEntry = makeGuestroom({ omitSash: true });
  t.after(() => missingEntry.built.forEach((h) => h.dispose?.()));
  const missing = buildBuildingVisual(
    missingEntry,
    { lodLevel: 0 },
    { ...baseAddress, overrides: baseOverrides, blocked: clearProbe, worldId, hostId }
  );
  assert.equal(missing.ok, false);
  assert.equal(missing.report.status, 'failed');
  assert.equal(missingEntry.built.length, 1);
  assert.equal(missing.handle, null);
  assert.equal(missingEntry.built[0].disposed, true);
  assert.ok(missing.fixtureGaps.some((g) => g.scope === 'articulation' && g.target === 'sash_leaf' && g.reason === 'missing_node'));
  assert.ok(missing.fixtureGaps.some((g) => g.scope === 'port' && g.target === 'casement_open' && g.reason === 'unbound_node'));
  assert.ok(missing.fixtureGaps.some((g) => g.scope === 'layout' && g.target === 'light' && g.reason === 'missing_slot_binding'));
  assert.ok(missing.report.findings.some((f) => f.code === 'missing_slot_binding'));
  assert.equal(surveyFurnishedLayout(missing.layout, []).status, 'unverified');

  // Review mode retains undisposed handle on failure for engineering inspection
  const missingReview = buildBuildingVisual(
    missingEntry,
    { lodLevel: 0 },
    { ...baseAddress, overrides: baseOverrides, blocked: clearProbe, review: true }
  );
  assert.equal(missingReview.ok, false);
  assert.equal(missingReview.report.status, 'failed');
  assert.ok(missingReview.handle && missingReview.handle.disposed === false);
  missingReview.handle.dispose();

  // 3. Blocked sweep (both localized arc blocker and () => true without tainting surveyBuilding)
  const blockedEntry = makeGuestroom();
  t.after(() => blockedEntry.built.forEach((h) => h.dispose?.()));
  blockers.push([[3.4, 1.0, -2.5], [3.8, 2.0, -2.1]]);
  const blockedRes = buildBuildingVisual(
    blockedEntry,
    { lodLevel: 0 },
    { ...baseAddress, overrides: baseOverrides, blocked: arcProbe }
  );
  assert.equal(blockedRes.ok, false);
  assert.equal(blockedRes.report.status, 'failed');
  assert.equal(blockedRes.report.access.status, 'passed');
  assert.equal(blockedEntry.built.length, 1);
  assert.equal(blockedRes.handle, null);
  assert.equal(blockedEntry.built[0].disposed, true);
  assert.deepEqual(blockedRes.fixtures.articulations, []);
  assert.ok(blockedRes.fixtureGaps.some((g) => g.scope === 'sweep' && g.target === 'sash_leaf' && g.reason === 'sweep_blocked'));

  const alwaysBlocked = buildBuildingVisual(
    blockedEntry,
    { lodLevel: 0 },
    { ...baseAddress, overrides: baseOverrides, blocked: () => true }
  );
  assert.equal(alwaysBlocked.ok, false);
  assert.equal(alwaysBlocked.report.status, 'failed');
  assert.equal(alwaysBlocked.report.access.status, 'passed');
  assert.ok(alwaysBlocked.fixtureGaps.some((g) => g.reason === 'sweep_blocked'));
  assert.equal(alwaysBlocked.handle, null);
  assert.equal(blockedEntry.built[1].disposed, true);

  // Moving blocker outside swing arc passes cleanly
  blockers.length = 0;
  blockers.push([[8.0, 1.0, 8.0], [9.0, 2.0, 9.0]]);
  const clearArc = buildBuildingVisual(
    blockedEntry,
    { lodLevel: 0 },
    { ...baseAddress, overrides: baseOverrides, blocked: arcProbe }
  );
  assert.equal(clearArc.ok, true);
  assert.equal(clearArc.report.status, 'passed');
  clearArc.handle.dispose();

  // 4. Missing probe (omitted, null, and unknown occupancy) never signs passed
  const noProbeEntry = makeGuestroom();
  t.after(() => noProbeEntry.built.forEach((h) => h.dispose?.()));
  for (const probeOpt of [{}, { blocked: null }]) {
    const res = buildBuildingVisual(noProbeEntry, { lodLevel: 0 }, { ...baseAddress, overrides: baseOverrides, ...probeOpt });
    assert.equal(res.ok, false);
    assert.equal(res.report.status, 'unverified');
    assert.equal(res.handle, null);
    assert.ok(res.fixtureGaps.some((g) => g.scope === 'sweep' && g.target === 'sash_leaf' && g.reason === 'missing_probe'));
    assert.ok(res.report.findings.some((f) => f.code === 'missing_probe' && f.subjectId === 'sash_leaf'));
    assert.equal(res.fixtures.articulations[0].sweep.status, 'unverified');
  }
  assert.equal(noProbeEntry.built.length, 2);
  assert.ok(noProbeEntry.built.every((h) => h.disposed));

  const unknownProbe = buildBuildingVisual(
    noProbeEntry,
    { lodLevel: 0 },
    { ...baseAddress, overrides: baseOverrides, blocked: () => null }
  );
  assert.equal(unknownProbe.ok, false);
  assert.equal(unknownProbe.report.status, 'unverified');
  assert.ok(unknownProbe.fixtureGaps.some((g) => g.reason === 'sweep_unknown_occupancy'));
  assert.equal(unknownProbe.handle, null);

  // buildInspectionVisual keeps the handle for gallery/tooling inspection even when unverified
  const inspHandle = buildInspectionVisual(noProbeEntry, { lodLevel: 0 });
  assert.ok(inspHandle && inspHandle.disposed === false);
  inspHandle.dispose();

  // 5. Cache hit preserves real fixture eligibility without rebuilding and isolates review basis
  const cacheEntry = makeGuestroom();
  t.after(() => cacheEntry.built.forEach((h) => h.dispose?.()));
  const cache = new Map();
  const seenKeys = [];
  const lookup = (key) => {
    seenKeys.push(key);
    return cache.get(key);
  };
  const first = buildBuildingVisual(
    cacheEntry,
    { lodLevel: 0 },
    { ...baseAddress, overrides: baseOverrides, blocked: clearProbe, worldId, hostId, reviewBasis: 'rev_1', lookup }
  );
  assert.equal(first.ok, true);
  assert.equal(cacheEntry.built.length, 1);
  assert.deepEqual(seenKeys, [first.cacheKey]);
  cache.set(first.cacheKey, {
    ok: first.ok,
    cacheKey: first.cacheKey,
    report: first.report,
    fixtures: first.fixtures,
    fixtureGaps: first.fixtureGaps,
  });

  const hit = buildBuildingVisual(
    cacheEntry,
    { lodLevel: 0 },
    { ...baseAddress, overrides: baseOverrides, blocked: clearProbe, worldId, hostId, reviewBasis: 'rev_1', lookup }
  );
  assert.equal(hit.ok, true);
  assert.equal(hit.cached, cache.get(first.cacheKey));
  assert.equal(hit.handle, undefined);
  assert.equal(hit.report.status, 'passed');
  assert.deepEqual(hit.fixtures, first.fixtures);
  assert.deepEqual(hit.fixtureGaps, []);
  assert.equal(hit.cacheKey, first.cacheKey);
  assert.equal(cacheEntry.built.length, 1);

  // Template cached via builtInteriorMeta also preserves report and fixtures
  const tpl = new Group();
  tpl.userData.interiorMeta = builtInteriorMeta(first.handle, first.layout, first.report);
  const tplHit = buildBuildingVisual(
    cacheEntry,
    { lodLevel: 0 },
    {
      ...baseAddress,
      overrides: baseOverrides,
      blocked: clearProbe,
      worldId,
      hostId,
      reviewBasis: 'rev_1',
      lookup: (k) => (k === first.cacheKey ? tpl : undefined),
    }
  );
  assert.equal(tplHit.ok, true);
  assert.equal(tplHit.cached, tpl);
  assert.deepEqual(tplHit.fixtures, first.fixtures);
  assert.equal(cacheEntry.built.length, 1);

  // Changing review basis, probe, variant, identity, strictness, scale, review, or LOD misses cache
  const otherProbe = () => false;
  const distinctRequests = [
    { ctx: { lodLevel: 0 }, req: { overrides: { ...baseOverrides, boards: 'tile_floor' }, blocked: clearProbe, worldId, hostId, reviewBasis: 'rev_1' } },
    { ctx: { lodLevel: 0 }, req: { overrides: { ...baseOverrides, light: 'fixed_bars' }, blocked: clearProbe, worldId, hostId, reviewBasis: 'rev_1' } },
    { ctx: { lodLevel: 0 }, req: { overrides: baseOverrides, blocked: otherProbe, worldId, hostId, reviewBasis: 'rev_1' } },
    { ctx: { lodLevel: 0 }, req: { overrides: baseOverrides, worldId, hostId, reviewBasis: 'rev_1' } },
    { ctx: { lodLevel: 0 }, req: { overrides: baseOverrides, blocked: clearProbe, worldId, hostId, reviewBasis: 'rev_2' } },
    { ctx: { lodLevel: 0 }, req: { overrides: baseOverrides, blocked: clearProbe, worldId: 'world_other', hostId, reviewBasis: 'rev_1' } },
    { ctx: { lodLevel: 0 }, req: { overrides: baseOverrides, blocked: clearProbe, worldId, hostId: 'host_other', reviewBasis: 'rev_1' } },
    { ctx: { lodLevel: 0 }, req: { overrides: baseOverrides, blocked: clearProbe, worldId, hostId, reviewBasis: 'rev_1', strictFixtures: true } },
    { ctx: { lodLevel: 0 }, req: { overrides: baseOverrides, blocked: clearProbe, worldId, hostId, reviewBasis: 'rev_1', review: true } },
    { ctx: { lodLevel: 0 }, req: { overrides: baseOverrides, blocked: clearProbe, worldId, hostId, reviewBasis: 'rev_1', scale: 1.0 } },
    { ctx: { lodLevel: 0 }, req: { overrides: baseOverrides, blocked: clearProbe, worldId, hostId, reviewBasis: 'rev_1', scale: 0.5 } },
    { ctx: { lodLevel: 1 }, req: { overrides: baseOverrides, blocked: clearProbe, worldId, hostId, reviewBasis: 'rev_1' } },
    { ctx: { lodLevel: 0 }, req: { overrides: baseOverrides, blocked: clearProbe, worldId, hostId, reviewBasis: 'rev_1', boundsFor: () => null } },
  ];
  const keys = new Set([first.cacheKey]);
  for (let i = 0; i < distinctRequests.length; i += 1) {
    const { ctx, req } = distinctRequests[i];
    const probeRes = buildBuildingVisual(cacheEntry, ctx, { ...baseAddress, ...req, lookup });
    if (i === 9) {
      // Explicit scale: 1 matches default scale: 1
      assert.equal(probeRes.cacheKey, first.cacheKey);
      assert.equal(probeRes.cached, cache.get(first.cacheKey));
    } else {
      assert.equal(keys.has(probeRes.cacheKey), false, `variant index ${i} collided with prior cacheKey`);
      assert.equal(probeRes.cached, undefined, `variant index ${i} falsely hit cache`);
      keys.add(probeRes.cacheKey);
    }
    probeRes.handle?.dispose?.();
  }

  // Mutating entry declaration changes cacheKey
  const alteredEntry = makeGuestroom();
  t.after(() => alteredEntry.built.forEach((h) => h.dispose?.()));
  alteredEntry.furnishingMeta.articulations[0].damping = 40;
  const altered = buildBuildingVisual(
    alteredEntry,
    { lodLevel: 0 },
    { ...baseAddress, overrides: baseOverrides, blocked: clearProbe, worldId, hostId, reviewBasis: 'rev_1', lookup }
  );
  assert.notEqual(altered.cacheKey, first.cacheKey);
  assert.equal(altered.cached, undefined);

  // Bare cache object without fixtures/report fails closed; forged passed report on unverified sweep fails closed
  const buildsBeforeFailClosed = cacheEntry.built.length;
  const bareHit = buildBuildingVisual(
    cacheEntry,
    { lodLevel: 0 },
    { ...baseAddress, overrides: baseOverrides, blocked: clearProbe, lookup: () => ({ tag: 'bare_only' }) }
  );
  assert.equal(bareHit.ok, false);
  assert.equal(bareHit.report.status, 'unverified');
  assert.ok(bareHit.report.findings.some((f) => f.code === 'unverified_cache'));
  assert.equal(cacheEntry.built.length, buildsBeforeFailClosed);

  const forgedSweepHit = buildBuildingVisual(
    cacheEntry,
    { lodLevel: 0 },
    {
      ...baseAddress,
      overrides: baseOverrides,
      lookup: () => ({
        ok: true,
        report: { status: 'passed', findings: [] },
        fixtures: unknownProbe.fixtures.articulations.length
          ? unknownProbe.fixtures
          : { entryId: cacheEntry.id, articulations: [{ node: 'sash_leaf', sweep: { status: 'unverified', reason: 'missing_probe' } }], actuators: [] },
      }),
    }
  );
  assert.equal(forgedSweepHit.ok, false);
  assert.equal(forgedSweepHit.report.status, 'unverified');
  assert.ok(forgedSweepHit.report.findings.some((f) => f.code === 'missing_probe'));

  // Cached failed/unverified entry is never upgraded to ok: true
  const cachedFail = { ok: false, report: { status: 'failed', findings: [{ code: 'sweep_blocked', subjectId: 'sash_leaf' }] }, fixtures: blockedRes.fixtures, fixtureGaps: blockedRes.fixtureGaps };
  const failHit = buildBuildingVisual(
    cacheEntry,
    { lodLevel: 0 },
    { ...baseAddress, overrides: baseOverrides, blocked: () => true, lookup: () => cachedFail }
  );
  assert.equal(failHit.ok, false);
  assert.equal(failHit.report.status, 'failed');
  assert.equal(failHit.cached, cachedFail);

  // Poisoned lookup returning mismatched cacheKey is treated as a cache miss
  const buildsBeforePoison = cacheEntry.built.length;
  const poisoned = buildBuildingVisual(
    cacheEntry,
    { lodLevel: 0 },
    { ...baseAddress, overrides: baseOverrides, blocked: clearProbe, reviewBasis: 'fresh', lookup: () => cache.get(first.cacheKey) }
  );
  assert.equal(poisoned.ok, true);
  assert.equal(poisoned.cached, undefined);
  assert.equal(cacheEntry.built.length, buildsBeforePoison + 1);
  poisoned.handle.dispose();
});

test('LayoutVariant verifies post-build root, handle, grid, blocked and supports resolveRoot, directGroup, and children', (t) => {
  const clear = () => false;

  // sceneRoot via resolveRoot, children array on mock object3D, and direct Group handle all verify cleanly
  for (const mode of ['sceneRoot', 'children', 'directGroup']) {
    const entry = makeGuestroom({ rootMode: mode });
    t.after(() => {
      entry.built.forEach((h) => h.dispose?.());
      entry.roots.forEach(disposeTree);
    });
    const res = buildBuildingVisual(
      entry,
      { lodLevel: 0 },
      {
        ...baseAddress,
        overrides: baseOverrides,
        blocked: clear,
        ...(mode === 'sceneRoot' ? { resolveRoot: (h) => h.sceneRoot } : {}),
      }
    );
    assert.equal(res.ok, true, `${mode}: ${JSON.stringify(res.fixtureGaps)}`);
    assert.equal(entry.built.length, 1);
    assert.equal(res.fixtures.articulations[0].node, 'sash_leaf');
    assert.equal(res.fixtures.articulations[0].sweep.status, 'passed');
  }

  // Omitting object3D on a built handle with a slot-bound window cannot pass (unverified)
  const noRootEntry = makeGuestroom({ omitObject3D: true });
  t.after(() => noRootEntry.roots.forEach(disposeTree));
  const noRoot = buildBuildingVisual(
    noRootEntry,
    { lodLevel: 0 },
    { ...baseAddress, overrides: baseOverrides, blocked: clear }
  );
  assert.equal(noRoot.ok, false);
  assert.equal(noRoot.report.status, 'unverified');
  assert.equal(noRoot.handle, null);
  assert.ok(noRoot.fixtureGaps.some((g) => g.reason === 'missing_root'));

  // Direct resolveLayout: verify's root and blocked override stale pre-build request values, and missing probe returns unverified
  const entry = makeGuestroom({ rootMode: 'sceneRoot' });
  const kit = compileRoomKit(entry.roomKit);
  t.after(() => {
    entry.built.forEach((h) => h.dispose?.());
    entry.roots.forEach(disposeTree);
  });
  let capturedGrid = null;
  let capturedHandle = null;
  const staleRootOverride = resolveLayout(kit, {
    placementId: 'plot_override_root',
    rng: rngStream(),
    overrides: baseOverrides,
    entry,
    root: new Group(),
    blocked: () => false,
    verify(candidate) {
      const h = entry.buildVisual({ lodLevel: 0, layout: candidate });
      return { status: 'passed', root: h.sceneRoot, handle: h };
    },
  });
  assert.equal(staleRootOverride.ok, true);
  assert.equal(staleRootOverride.fixtures.articulations[0].node, 'sash_leaf');

  const objEntry = makeGuestroom({ rootMode: 'object3D' });
  t.after(() => objEntry.built.forEach((h) => h.dispose?.()));
  const handleOnlyRoot = resolveLayout(compileRoomKit(objEntry.roomKit), {
    placementId: 'plot_handle_only',
    rng: rngStream(),
    overrides: baseOverrides,
    entry: objEntry,
    blocked: () => false,
    verify(candidate) {
      const h = objEntry.buildVisual({ lodLevel: 0, layout: candidate });
      return { status: 'passed', handle: h };
    },
  });
  assert.equal(handleOnlyRoot.ok, true);
  assert.equal(handleOnlyRoot.fixtures.articulations[0].node, 'sash_leaf');
  const overriddenBlocked = resolveLayout(kit, {
    placementId: 'plot_override',
    rng: rngStream(),
    overrides: baseOverrides,
    entry,
    blocked: () => false,
    verify(candidate) {
      capturedHandle = entry.buildVisual({
        lodLevel: 0,
        layout: candidate,
        inspectGrid: (g) => { capturedGrid = g; },
      });
      return {
        status: 'passed',
        root: capturedHandle.sceneRoot,
        handle: capturedHandle,
        grid: capturedGrid,
        blocked: () => true,
      };
    },
  });
  assert.equal(overriddenBlocked.ok, false);
  assert.equal(overriddenBlocked.reason, 'fixture-binding-failed');
  assert.ok(overriddenBlocked.gaps.some((g) => g.reason === 'sweep_blocked'));

  const directUnverified = resolveLayout(kit, {
    placementId: 'plot_no_probe',
    rng: rngStream(),
    overrides: baseOverrides,
    entry,
    verify(candidate) {
      const h = entry.buildVisual({ lodLevel: 0, layout: candidate });
      return { status: 'passed', root: h.sceneRoot, handle: h };
    },
  });
  assert.equal(directUnverified.ok, false);
  assert.equal(directUnverified.reason, 'unverified');
  assert.ok(directUnverified.gaps.some((g) => g.reason === 'missing_probe'));

  // Direct resolveLayout cached: true preserves fixtures without re-running compileFixtureBindings with no root
  const cachedLayout = resolveLayout(kit, {
    placementId: 'plot_cached',
    rng: rngStream(),
    overrides: baseOverrides,
    entry,
    strictFixtures: true,
    verify: () => ({
      status: 'passed',
      cached: true,
      fixtures: Object.freeze({ entryId: entry.id, slots: Object.freeze([{ slotId: 'light' }]) }),
      fixtureGaps: Object.freeze([]),
    }),
  });
  assert.equal(cachedLayout.ok, true);
  assert.equal(cachedLayout.fixtures.slots[0].slotId, 'light');

  const cachedStrictMissing = resolveLayout(kit, {
    placementId: 'plot_cached_strict',
    rng: rngStream(),
    overrides: baseOverrides,
    entry,
    strictFixtures: true,
    verify: () => ({ status: 'passed', cached: true }),
  });
  assert.deepEqual(cachedStrictMissing, { ok: false, reason: 'unverified' });

  // Direct resolveLayout without entry keeps exact legacy shape
  const legacy = resolveLayout(kit, { placementId: 'plot_legacy', rng: rngStream(), overrides: baseOverrides, verify: () => true });
  assert.equal(legacy.ok, true);
  assert.equal(Object.hasOwn(legacy, 'fixtures'), false);
  assert.deepEqual(
    resolveLayout(kit, { placementId: 'plot_legacy', rng: rngStream(), overrides: baseOverrides, verify: () => false }),
    { ok: false, reason: 'failed' }
  );

  // BuildingVisual static check: resolveLayout call passes neither root/handle/grid nor blocked before build
  const bvSource = readFileSync(new URL('../src/world/architecture/BuildingVisual.js', import.meta.url), 'utf8');
  const layoutReqMatch = bvSource.match(/const layoutRequest\s*=\s*\{([^}]+)\}/);
  assert.ok(layoutReqMatch);
  for (const forbidden of ['root', 'handle', 'grid', 'blocked']) {
    assert.equal(new RegExp(`\\b${forbidden}\\b`).test(layoutReqMatch[1]), false, `layoutRequest must not include ${forbidden}`);
  }
  assert.equal(typeof evaluateFixtureBindings, 'function');
});

test('error handling, invalid probes, probe arity separation, and handle disposal', (t) => {
  const entry = makeGuestroom();
  t.after(() => entry.built.forEach((h) => h.dispose?.()));

  // Invalid request fields fail closed before calling buildVisual
  let getterRan = false;
  const getterReq = { ...baseAddress, overrides: baseOverrides };
  Object.defineProperty(getterReq, 'blocked', {
    enumerable: true,
    get() {
      getterRan = true;
      return () => false;
    },
  });
  const getterRes = buildBuildingVisual(entry, { lodLevel: 0 }, getterReq);
  assert.equal(getterRes.ok, false);
  assert.equal(getterRan, false);
  assert.equal(entry.built.length, 0);

  for (const bad of [{ strictFixtures: 'yes' }, { review: 1 }, { resolveRoot: async () => new Group() }, { resolveRoot: 'bad' }]) {
    const res = buildBuildingVisual(entry, { lodLevel: 0 }, { ...baseAddress, overrides: baseOverrides, ...bad });
    assert.equal(res.ok, false);
    assert.equal(res.handle, null);
  }
  assert.equal(entry.built.length, 0);

  // Async or non-function blocked probe fails closed and disposes built handle
  for (const badBlocked of [async () => false, 42]) {
    const res = buildBuildingVisual(entry, { lodLevel: 0 }, { ...baseAddress, overrides: baseOverrides, blocked: badBlocked });
    assert.equal(res.ok, false);
    assert.equal(res.report.status, 'failed');
    assert.ok(res.report.findings.some((f) => f.code === 'invalid_blocked_probe'));
    assert.equal(res.handle, null);
  }
  assert.ok(entry.built.every((h) => h.disposed));

  // Async return from resolveRoot fails closed and disposes built handle
  const asyncRootRes = buildBuildingVisual(
    entry,
    { lodLevel: 0 },
    { ...baseAddress, overrides: baseOverrides, blocked: () => false, resolveRoot: () => Promise.resolve(new Group()) }
  );
  assert.equal(asyncRootRes.ok, false);
  assert.equal(asyncRootRes.report.status, 'failed');
  assert.ok(asyncRootRes.report.findings.some((f) => f.code === 'invalid_root'));
  assert.equal(asyncRootRes.handle, null);
  assert.equal(entry.built.at(-1).disposed, true);

  // Exception thrown inside resolveRoot disposes handle even when review: true
  assert.throws(
    () =>
      buildBuildingVisual(
        entry,
        { lodLevel: 0 },
        {
          ...baseAddress,
          overrides: baseOverrides,
          review: true,
          resolveRoot: () => {
            throw new Error('root_boom');
          },
        }
      ),
    /root_boom/
  );
  assert.equal(entry.built.at(-1).disposed, true);

  // 3-arg legacy cell probe routes to surveyBuilding (not compileFixtureBindings)
  let cellCalls = 0;
  const cellProbe = (x, y, z) => {
    cellCalls += 1;
    return typeof x === 'number' && typeof y === 'number' && typeof z === 'number' ? false : true;
  };
  const cellOnly = buildBuildingVisual(
    entry,
    { lodLevel: 0 },
    { ...baseAddress, overrides: baseOverrides, blocked: cellProbe }
  );
  assert.ok(cellCalls > 0);
  assert.equal(cellOnly.ok, false);
  assert.equal(cellOnly.report.status, 'unverified');
  assert.ok(cellOnly.fixtureGaps.some((g) => g.reason === 'missing_probe'));

  // Explicit accessBlocked + fixtureBlocked coexist cleanly
  let accessCalls = 0;
  let sweepCalls = 0;
  const both = buildBuildingVisual(
    entry,
    { lodLevel: 0 },
    {
      ...baseAddress,
      overrides: baseOverrides,
      accessBlocked: () => {
        accessCalls += 1;
        return false;
      },
      fixtureBlocked: () => {
        sweepCalls += 1;
        return false;
      },
    }
  );
  assert.equal(both.ok, true);
  assert.ok(accessCalls > 0 && sweepCalls > 0);
  both.handle.dispose();
});

test('frozen monoliths report gaps only, fixed_bars and deferred metadata pass non-strict, and WP-19C floors stay guarded', (t) => {
  // Deeply frozen non-roomKit monolith reports gaps without throwing or rejecting
  const monolith = makeStandaloneHall({ withArchitecture: true, withSash: false, frozen: true, includeDeferred: true });
  t.after(() => monolith.built.forEach((h) => h.dispose?.()));
  assert.equal(hasArchitecture(monolith), true);
  const res = buildBuildingVisual(monolith, { lodLevel: 0 }, {});
  assert.equal(res.ok, true, JSON.stringify(res.report?.findings));
  assert.equal(res.report.status, 'passed');
  assert.deepEqual(res.fixtures.articulations, []);
  const reasons = new Set(res.fixtureGaps.map((g) => g.reason));
  for (const expected of ['unsplit_articulation_metadata', 'deferred_atomic_metadata', 'deferred_kinetic_metadata', 'missing_node']) {
    assert.ok(reasons.has(expected), `missing gap ${expected}`);
  }
  res.handle.dispose();

  // Strict mode rejects the frozen monolith and disposes handle
  const strictRes = buildBuildingVisual(monolith, { lodLevel: 0 }, { strictFixtures: true });
  assert.equal(strictRes.ok, false);
  assert.equal(strictRes.report.status, 'failed');
  assert.equal(strictRes.handle, null);
  assert.equal(monolith.built[1].disposed, true);

  // Non-roomKit building with real split sash enforces missing probe and blocked sweep when architectural
  const splitHall = makeStandaloneHall({ withArchitecture: true, withSash: true, includeDeferred: false });
  t.after(() => splitHall.built.forEach((h) => h.dispose?.()));
  const hallNoProbe = buildBuildingVisual(splitHall, { lodLevel: 0 }, {});
  assert.equal(hallNoProbe.ok, false);
  assert.equal(hallNoProbe.report.status, 'unverified');
  assert.equal(hallNoProbe.handle, null);
  const hallClear = buildBuildingVisual(splitHall, { lodLevel: 0 }, { blocked: () => false });
  assert.equal(hallClear.ok, true);
  assert.equal(hallClear.report.status, 'passed');
  hallClear.handle.dispose();

  // Plain non-architectural prop keeps ok: true without probe (for PackWorldHydrator) while marking sweep unverified
  const splitProp = makeStandaloneHall({ withArchitecture: false, withSash: true, includeDeferred: false });
  t.after(() => splitProp.built.forEach((h) => h.dispose?.()));
  const propNoProbe = buildBuildingVisual(splitProp, { lodLevel: 0 }, {});
  assert.equal(propNoProbe.ok, true);
  assert.equal(propNoProbe.fixtures.articulations[0].sweep.status, 'unverified');
  assert.ok(propNoProbe.fixtureGaps.some((g) => g.reason === 'missing_probe'));
  propNoProbe.handle.dispose();

  // roomKit with deferred wardrobe (not slot-bound) passes non-strict and fails strict
  const deferredRoom = makeGuestroom({ includeDeferred: true });
  t.after(() => deferredRoom.built.forEach((h) => h.dispose?.()));
  const defOk = buildBuildingVisual(
    deferredRoom,
    { lodLevel: 0 },
    { ...baseAddress, overrides: baseOverrides, blocked: () => false }
  );
  assert.equal(defOk.ok, true);
  assert.ok(defOk.fixtureGaps.some((g) => g.reason === 'unsplit_articulation_metadata'));
  defOk.handle.dispose();
  const defStrict = buildBuildingVisual(
    deferredRoom,
    { lodLevel: 0 },
    { ...baseAddress, overrides: baseOverrides, blocked: () => false, strictFixtures: true }
  );
  assert.equal(defStrict.ok, false);
  assert.equal(defStrict.handle, null);

  // roomKit with fixed_bars (no portId/node on slot) passes even without sash_leaf
  const barred = buildBuildingVisual(
    deferredRoom,
    { lodLevel: 0 },
    { ...baseAddress, overrides: { ...baseOverrides, light: 'fixed_bars' } }
  );
  assert.equal(barred.ok, true);
  assert.deepEqual(barred.fixtures.slots, []);
  barred.handle.dispose();

  // WP-19C integration: unverified/failed fixture report must not unlock measured floors for numeric floor counts
  const plan = Object.freeze({ a: 6, b: 57, c: 12, d: 87, mid: 32, grade: 2 });
  const shellUnverified = extractShell({
    assetId: 'num_floor_house',
    interiorMeta: Object.freeze({ floors: 1, plan, architecture: hallNoProbe.report }),
  });
  assert.deepEqual(shellUnverified.rooms, []);
  assert.equal(shellUnverified.gaps[0].reason, 'numeric_floor_count');

  const captured = captureShellRooms(Object.freeze({ floors: 1, plan, architecture: hallNoProbe.report }), splitHall.built[0]);
  assert.deepEqual(captured.shellRooms, []);
  assert.equal(captured.gaps[0].reason, 'numeric_floor_count');
});

test('PackWorldHydrator and inspectLayouts preserve legacy cache hits, monolith retention, and unverified rejections', async (t) => {
  const plain = makePlainRoomKitBuilding();
  const guest = makeGuestroom();
  const monolith = makeStandaloneHall({ withArchitecture: false, withSash: false, frozen: true, includeDeferred: true });

  const world = new PackWorldHydrator({
    seed: 'cinder',
    generatorVersion: 3,
    packLoader: { loadPack: async () => ({ entries: [plain, guest, monolith] }) },
  });
  t.after(() => world.dispose());
  await world.preloadPacks(['pack_t19']);

  // Non-fixture roomKit building hits legacy hydrator cache on second placement
  const a = world._instantiatePackAssetSync('pack_t19', plain.id, {
    regionId: 'inn_quarter',
    placementId: 'plot_plain',
    layoutOverrides: { flight: 'east' },
  });
  const b = world._instantiatePackAssetSync('pack_t19', plain.id, {
    regionId: 'inn_quarter',
    placementId: 'plot_plain',
    layoutOverrides: { flight: 'east' },
  });
  assert.ok(a && b && a !== b);
  assert.equal(plain.built.length, 1);
  assert.equal(
    world._instantiatePackAssetSync('pack_t19', plain.id, {
      regionId: 'inn_quarter',
      placementId: 'plot_plain',
      layoutOverrides: { flight: 'east' },
      scale: 0.5,
    }),
    null
  );

  // Articulated roomKit building without a sweep probe is rejected cleanly (not cached) and disposed
  const rejected = world._instantiatePackAssetSync('pack_t19', guest.id, {
    regionId: 'inn_quarter',
    placementId: 'plot_guest',
    layoutOverrides: baseOverrides,
  });
  assert.equal(rejected, null);
  assert.equal(guest.built.length, 1);
  assert.equal(guest.built[0].disposed, true);

  // Frozen monolith without architecture still hydrates with gaps-only semantics
  const monoObj = world._instantiatePackAssetSync('pack_t19', monolith.id, { placementId: 'plot_mono' });
  assert.ok(monoObj);
  assert.equal(monolith.built[0].disposed, true);

  // inspectLayouts receives undisposed handles during review: true and disposes all of them in finally
  const inspEntry = makeGuestroom({ rootMode: 'sceneRoot' });
  t.after(() => inspEntry.roots.forEach(disposeTree));
  const insp = inspectLayouts(inspEntry, () => ({ issues: [] }));
  assert.equal(insp.world.status, 'failed');
  assert.ok(insp.world.findings.some((f) => f.code === 'missing_node'));
  assert.ok(inspEntry.built.length > 0 && inspEntry.built.every((h) => h.disposed));

  const inspWithSash = makeGuestroom({ rootMode: 'object3D' });
  const inspSashRes = inspectLayouts(inspWithSash, () => ({ issues: [] }));
  // east_low has low headroom so overall world is failed, while west_clear + casement_sash is unverified (missing_probe)
  assert.equal(inspSashRes.world.status, 'failed');
  assert.ok(inspSashRes.world.findings.some((f) => f.code === 'missing_probe'));
  assert.ok(inspWithSash.built.length > 0 && inspWithSash.built.every((h) => h.disposed));

  // Pinning flight to west_clear only yields overall unverified (missing_probe) with fixed_bars variant still passing
  const inspClearStair = makeGuestroom({ rootMode: 'object3D' });
  inspClearStair.roomKit.slots.find((s) => s.id === 'flight').options = ['west_clear'];
  inspClearStair.roomKit.variants = inspClearStair.roomKit.variants.filter((v) => v.id !== 'east_low');
  const inspClearRes = inspectLayouts(inspClearStair, () => ({ issues: [] }));
  assert.equal(inspClearRes.world.status, 'unverified');
  assert.equal(inspClearRes.world.variants.find((v) => v.slots.light === 'casement_sash').status, 'unverified');
  assert.equal(inspClearRes.world.variants.find((v) => v.slots.light === 'fixed_bars').status, 'passed');
  assert.ok(inspClearStair.built.length > 0 && inspClearStair.built.every((h) => h.disposed));
});

test('check-asset-routes reads item.inPool and roleSource directly without pack-whitelist recomputation', () => {
  const bounds = { min: { x: -0.3, y: 0, z: -0.3 }, max: { x: 0.3, y: 0.9, z: 0.3 } };
  let builds = 0;
  const mk = (id, extra = {}) => ({
    id,
    bounds,
    buildVisual() {
      builds += 1;
      assert.fail('traceRoutes must not eagerly build visuals');
    },
    ...extra,
  });

  const customPack = 'pack_custom_t19_expansion';
  const legacyPack = interiorPacks[0];
  const descriptors = [
    {
      packId: customPack,
      entries: [
        mk('custom_declared_no_packid', { furnishingMeta: { role: 'chair' } }),
        mk('custom_declared_with_packid', { packId: customPack, furnishingMeta: { role: 'chair' } }),
        mk('custom_storage_profile', { furnishingMeta: { storageProfile: { slots: 4, kind: 'chest' } } }),
        mk('ornate_chair_named_desk', { furnishingMeta: { role: 'desk' } }),
        mk('wooden_chair_unlisted_no_packid', { furnishingMeta: {} }),
        mk('wooden_chair_unlisted_with_packid', { packId: customPack, furnishingMeta: {} }),
        mk('weather_chair_replacement', { category: 'weather_curtain', furnishingMeta: { role: 'chair' } }),
      ],
    },
    {
      packId: legacyPack,
      entries: [
        mk('wooden_chair_whitelisted', { furnishingMeta: {} }),
        mk('whitelisted_chair_declared', { furnishingMeta: { role: 'desk' } }),
      ],
    },
  ];

  const report = traceRoutes({ descriptors, routes: compileAssetRoutes(descriptors) }, [], [], []);
  assert.equal(builds, 0);
  const byId = new Map(report.rows.map((r) => [r.assetId, r]));

  assert.deepEqual(byId.get('custom_declared_no_packid').interior, {
    role: 'chair',
    inPool: true,
    roleSource: 'declared',
  });
  assert.deepEqual(byId.get('custom_declared_with_packid').interior, {
    role: 'chair',
    inPool: true,
    roleSource: 'declared',
  });
  assert.deepEqual(byId.get('custom_storage_profile').interior, {
    role: 'storage',
    inPool: true,
    roleSource: 'declared',
  });
  assert.deepEqual(byId.get('ornate_chair_named_desk').interior, {
    role: 'desk',
    inPool: true,
    roleSource: 'declared',
  });
  assert.equal(byId.get('wooden_chair_unlisted_no_packid').interior, null);
  assert.equal(byId.get('wooden_chair_unlisted_with_packid').interior, null);
  assert.equal(byId.get('weather_chair_replacement').interior, null);
  assert.deepEqual(byId.get('wooden_chair_whitelisted').interior, {
    role: 'chair',
    inPool: true,
    roleSource: 'legacy',
  });
  assert.deepEqual(byId.get('whitelisted_chair_declared').interior, {
    role: 'desk',
    inPool: true,
    roleSource: 'declared',
  });

  assert.equal(report.summary.interiorCandidates, 6);
  assert.equal(report.summary.interiorPool, 6);

  // Ensure check-asset-routes no longer imports interiorPacks or checks pack whitelist directly
  const routePath = 'scripts/engineering/check-asset-routes.mjs';
  const source = readFileSync(new URL('../' + routePath, import.meta.url), 'utf8');
  assert.equal(source.includes('interiorPacks'), false);
  const { staticImports } = parseModuleImports(source, routePath);
  const catalogImport = staticImports.find((i) => i.specifier.includes('InteriorAssetCatalogIndex'));
  assert.ok(catalogImport);
});

test('PackWorldHydrator enforces sweep probes, unifies full cacheKey, and never clones failed cached hits', async (t) => {
  const guest = makeGuestroom();
  const splitProp = makeStandaloneHall({ withArchitecture: false, withSash: true, includeDeferred: false });
  const world = new PackWorldHydrator({
    seed: 'cinder',
    generatorVersion: 3,
    packLoader: { loadPack: async () => ({ entries: [guest, splitProp] }) },
  });
  t.after(() => world.dispose());
  await world.preloadPacks(['pack_t19l2']);

  const baseCtx = {
    regionId: 'inn_quarter',
    placementId: 'plot_guest_l2',
    layoutOverrides: baseOverrides,
  };

  // 1. Missing, null, unknown, async, non-function, and 3-arg cell-only probes all fail closed and never cache
  let cellCalls = 0;
  const cellOnlyProbe = (x, y, z) => {
    cellCalls += 1;
    return typeof x !== 'number' || typeof y !== 'number' || typeof z !== 'number';
  };
  for (const extra of [
    {},
    { fixtureBlocked: null },
    { fixtureBlocked: () => null },
    { fixtureBlocked: async () => false },
    { fixtureBlocked: 42 },
    { blocked: cellOnlyProbe },
  ]) {
    assert.equal(world._instantiatePackAssetSync('pack_t19l2', guest.id, { ...baseCtx, ...extra }), null);
  }
  assert.ok(cellCalls > 0);
  assert.equal(world._prototypeTemplateCache.size, 0);
  assert.ok(guest.built.every((h) => h.disposed));

  // 2. Real AABB sweep probe: blocked inside swing arc fails closed; clear outside swing arc passes and caches
  const blockers = [[[3.4, 1.0, -2.5], [3.8, 2.0, -2.1]]];
  let probeCalls = 0;
  const arcProbe = (sample) => {
    probeCalls += 1;
    assert.equal(Array.isArray(sample.min) && sample.min.length === 3, true);
    assert.equal(Array.isArray(sample.max) && sample.max.length === 3, true);
    return blockers.some(([bMin, bMax]) => boxesOverlap(sample.min, sample.max, bMin, bMax));
  };
  assert.equal(
    world._instantiatePackAssetSync('pack_t19l2', guest.id, {
      ...baseCtx,
      fixtureBlocked: arcProbe,
      reviewBasis: 'rev_blocked',
    }),
    null
  );
  assert.ok(probeCalls > 0);
  assert.equal(world._prototypeTemplateCache.size, 0);
  assert.ok(guest.built.every((h) => h.disposed));

  blockers.length = 0;
  blockers.push([[8.0, 1.0, 8.0], [9.0, 2.0, 9.0]]);
  const firstCtx = { ...baseCtx, fixtureBlocked: arcProbe, reviewBasis: 'rev_1', worldId: 'w_l2', hostId: 'h_l2' };
  const builtBeforeFirst = guest.built.length;
  const first = world._instantiatePackAssetSync('pack_t19l2', guest.id, firstCtx);
  assert.ok(first);
  assert.ok(first.getObjectByName('sash_leaf'));
  assert.equal(guest.built.length, builtBeforeFirst + 1);
  assert.equal(guest.built.at(-1).disposed, true);
  assert.equal(world._prototypeTemplateCache.size, 1);
  assert.equal(typeof first.userData.cacheKey, 'string');
  assert.equal(first.userData.interiorMeta.cacheKey, first.userData.cacheKey);
  assert.equal(first.userData.interiorMeta.fixtures.articulations[0].sweep.status, 'passed');
  assert.deepEqual(first.userData.interiorMeta.fixtureGaps, []);

  // Stored map key uses full build.cacheKey (not bare layout.variantKey)
  const [[storedMapKey, storedTemplate]] = Array.from(world._prototypeTemplateCache.entries());
  assert.equal(storedMapKey.includes(first.userData.cacheKey), true);

  // 3. Second call with identical inputs hits unified cacheKey without rebuilding
  const second = world._instantiatePackAssetSync('pack_t19l2', guest.id, firstCtx);
  assert.ok(second && second !== first);
  assert.equal(guest.built.length, builtBeforeFirst + 1);
  assert.deepEqual(second.userData.interiorMeta.fixtures, first.userData.interiorMeta.fixtures);
  assert.equal(second.userData.cacheKey, first.userData.cacheKey);

  // Direct buildBuildingVisual lookup against the stored template sees verified fixtures and cacheKey
  const directHit = buildBuildingVisual(
    guest,
    { lodLevel: 0, interiorMode: 'procedural', shellOnly: true },
    {
      ...baseAddress,
      placementId: 'plot_guest_l2',
      overrides: baseOverrides,
      fixtureBlocked: arcProbe,
      reviewBasis: 'rev_1',
      worldId: 'w_l2',
      hostId: 'h_l2',
      lookup: (k) => (k === first.userData.cacheKey ? storedTemplate : undefined),
    }
  );
  assert.equal(directHit.ok, true);
  assert.equal(directHit.cacheKey, first.userData.cacheKey);
  assert.equal(directHit.cached, storedTemplate);
  assert.deepEqual(directHit.fixtures, first.userData.interiorMeta.fixtures);
  assert.equal(guest.built.length, builtBeforeFirst + 1);

  // 4. Changing reviewBasis, probe, scale, or lod misses the cache
  const otherProbe = () => false;
  const rev2 = world._instantiatePackAssetSync('pack_t19l2', guest.id, { ...firstCtx, reviewBasis: 'rev_2' });
  assert.ok(rev2);
  assert.notEqual(rev2.userData.cacheKey, first.userData.cacheKey);
  assert.equal(guest.built.length, builtBeforeFirst + 2);
  const rev2MapKey = storedMapKey.replace(first.userData.cacheKey, rev2.userData.cacheKey);

  const probeMiss = world._instantiatePackAssetSync('pack_t19l2', guest.id, { ...firstCtx, fixtureBlocked: otherProbe });
  assert.ok(probeMiss);
  assert.notEqual(probeMiss.userData.cacheKey, first.userData.cacheKey);
  assert.equal(guest.built.length, builtBeforeFirst + 3);

  const scalePass = world._instantiatePackAssetSync('pack_t19l2', guest.id, { ...firstCtx, scale: 1.1 });
  assert.ok(scalePass);
  assert.notEqual(scalePass.userData.cacheKey, first.userData.cacheKey);
  assert.equal(guest.built.length, builtBeforeFirst + 4);

  const scaleFail = world._instantiatePackAssetSync('pack_t19l2', guest.id, { ...firstCtx, scale: 0.5 });
  assert.equal(scaleFail, null);
  assert.equal(guest.built.length, builtBeforeFirst + 5);

  const lodMiss = world._instantiatePackAssetSync('pack_t19l2', guest.id, { ...firstCtx, lod: 1 });
  assert.equal(guest.built.length, builtBeforeFirst + 6);
  if (lodMiss) assert.notEqual(lodMiss.userData.cacheKey, first.userData.cacheKey);

  // 5. Failed or unverified cached hits return null and NEVER invoke _cloneTemplateGroup or dispose cached template
  const origClone = world._cloneTemplateGroup.bind(world);
  let cloneCalls = 0;
  world._cloneTemplateGroup = (tpl) => {
    cloneCalls += 1;
    return origClone(tpl);
  };
  let poisonedDisposed = 0;
  const failedGroup = new Group();
  failedGroup.ok = false;
  failedGroup.dispose = () => {
    poisonedDisposed += 1;
  };
  const failedReportGroup = new Group();
  failedReportGroup.userData.interiorMeta = { architecture: { status: 'failed', findings: [] } };
  const unverifiedReportGroup = new Group();
  unverifiedReportGroup.userData.interiorMeta = { architecture: { status: 'unverified', findings: [] } };
  const bareGroup = new Group();
  const forgedSweepGroup = new Group();
  forgedSweepGroup.userData.interiorMeta = {
    architecture: { status: 'passed', findings: [] },
    fixtures: {
      entryId: guest.id,
      articulations: [{ node: 'sash_leaf', sweep: { status: 'unverified', reason: 'missing_probe' } }],
      actuators: [],
    },
  };

  const builtBeforeFailedCache = guest.built.length;
  for (const poisoned of [failedGroup, failedReportGroup, unverifiedReportGroup, bareGroup, forgedSweepGroup]) {
    world._prototypeTemplateCache.set(storedMapKey, poisoned);
    assert.equal(world._instantiatePackAssetSync('pack_t19l2', guest.id, firstCtx), null);
  }
  assert.equal(cloneCalls, 0);
  assert.equal(poisonedDisposed, 0);
  assert.equal(guest.built.length, builtBeforeFailedCache);

  // Poisoning rev_2 slot with rev_1 template is rejected as a cacheKey mismatch (treated as miss and rebuilt)
  world._prototypeTemplateCache.set(rev2MapKey, storedTemplate);
  const rebuiltRev2 = world._instantiatePackAssetSync('pack_t19l2', guest.id, { ...firstCtx, reviewBasis: 'rev_2' });
  assert.ok(rebuiltRev2);
  assert.equal(rebuiltRev2.userData.cacheKey, rev2.userData.cacheKey);
  assert.equal(guest.built.length, builtBeforeFailedCache + 1);
  assert.equal(cloneCalls, 1);

  // 6. Legacy non-architectural prop keeps ok: true without probe, caches cleanly, and isolates probed entries
  const propNoProbe1 = world._instantiatePackAssetSync('pack_t19l2', splitProp.id, { placementId: 'prop_1' });
  const propNoProbe2 = world._instantiatePackAssetSync('pack_t19l2', splitProp.id, { placementId: 'prop_1' });
  assert.ok(propNoProbe1 && propNoProbe2 && propNoProbe1 !== propNoProbe2);
  assert.equal(propNoProbe1.userData.interiorMeta.fixtures.articulations[0].sweep.status, 'unverified');
  assert.equal(splitProp.built.length, 1);

  const propClear1 = world._instantiatePackAssetSync('pack_t19l2', splitProp.id, {
    placementId: 'prop_1',
    fixtureBlocked: otherProbe,
  });
  const propClear2 = world._instantiatePackAssetSync('pack_t19l2', splitProp.id, {
    placementId: 'prop_1',
    fixtureBlocked: otherProbe,
  });
  assert.ok(propClear1 && propClear2 && propClear1 !== propClear2);
  assert.equal(propClear1.userData.interiorMeta.fixtures.articulations[0].sweep.status, 'passed');
  assert.equal(splitProp.built.length, 2);

  assert.equal(
    world._instantiatePackAssetSync('pack_t19l2', splitProp.id, {
      placementId: 'prop_1',
      fixtureBlocked: () => true,
    }),
    null
  );

  // Non-roomKit failed cached entry also returns null without cloning
  const propClearKey = Array.from(world._prototypeTemplateCache.keys()).find((k) =>
    k.includes(propClear1.userData.cacheKey)
  );
  assert.ok(propClearKey);
  cloneCalls = 0;
  world._prototypeTemplateCache.set(propClearKey, { ok: false, report: { status: 'failed', findings: [] } });
  assert.equal(
    world._instantiatePackAssetSync('pack_t19l2', splitProp.id, {
      placementId: 'prop_1',
      fixtureBlocked: otherProbe,
    }),
    null
  );
  assert.equal(cloneCalls, 0);

  // 7. Instance-level options.fixtureBlocked applies by default, combines with 3-arg cell probe, and respects null override
  let hostSweepCalls = 0;
  const hostProbe = () => {
    hostSweepCalls += 1;
    return false;
  };
  let hostCellCalls = 0;
  const hostCellProbe = () => {
    hostCellCalls += 1;
    return false;
  };
  const hostGuest = makeGuestroom({ id: 'inn_guestroom_host_l2' });
  const hostWorld = new PackWorldHydrator({
    seed: 'cinder',
    generatorVersion: 3,
    fixtureBlocked: hostProbe,
    packLoader: { loadPack: async () => ({ entries: [hostGuest] }) },
  });
  t.after(() => hostWorld.dispose());
  await hostWorld.preloadPacks(['pack_host_l2']);

  const h1 = hostWorld._instantiatePackAssetSync('pack_host_l2', hostGuest.id, baseCtx);
  const h2 = hostWorld._instantiatePackAssetSync('pack_host_l2', hostGuest.id, baseCtx);
  assert.ok(h1 && h2 && h1 !== h2);
  assert.ok(hostSweepCalls > 0);
  assert.equal(hostGuest.built.length, 1);

  assert.equal(
    hostWorld._instantiatePackAssetSync('pack_host_l2', hostGuest.id, { ...baseCtx, fixtureBlocked: null }),
    null
  );
  assert.equal(
    hostWorld._instantiatePackAssetSync('pack_host_l2', hostGuest.id, { ...baseCtx, blocked: null }),
    null
  );

  const sweepBeforeCell = hostSweepCalls;
  const combined = hostWorld._instantiatePackAssetSync('pack_host_l2', hostGuest.id, {
    ...baseCtx,
    blocked: (x, y, z) => (typeof x === 'number' && typeof y === 'number' && typeof z === 'number' ? hostCellProbe() : true),
  });
  assert.ok(combined);
  assert.ok(hostCellCalls > 0);
  assert.ok(hostSweepCalls > sweepBeforeCell);
});
