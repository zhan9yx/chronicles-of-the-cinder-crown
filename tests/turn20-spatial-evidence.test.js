import test from 'node:test';
import assert from 'node:assert/strict';
import { BoxGeometry, Group, Mesh, MeshBasicMaterial, Scene } from 'three';
import { sense } from '../src/ai/ecology/CampPerception.js';
import { createInteriorRuntime } from '../src/app/InteriorFurnishingRuntimeAdapter.js';
import { ResidentInteractions } from '../src/app/ResidentInteractions.js';
import { ResidentScene } from '../src/app/ResidentScene.js';
import { createSpatialEvidence, parsePlacementTransform } from '../src/app/SpatialEvidence.js';
import { worldSight } from '../src/app/WorldSight.js';
import { finish, grid } from '../src/core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../src/core/authoring/PortDeclarations.js';
import { stampRoomParts } from '../src/core/authoring/RoomParts.js';
import { subjectKey } from '../src/domain/world/WorldContext.js';
import { SpatialDomainId, SpatialWorld, SurfaceFlags } from '../src/physics/SpatialWorld.js';
import {
  HiddenAffinityEngine,
  NpcDailyLifeRoutineDirector,
  generateCommunityNpcLifePersonas,
} from '../src/systems/HiddenAffinityAndNpcLifeAI.js';
import { PackWorldHydrator } from '../src/world/PackWorldHydrator.js';
import { UnifiedOpenWorldDirector } from '../src/world/UnifiedOpenWorldDirector.js';
import { checkActuatorSweep } from '../src/world/machinery/ActuatorSweep.js';

const cellAt = (x, y, z) => [(x - 32) / 8, (y - 2) / 8, (z - 48) / 8];
const makeSlot = (id, kind, at, sizeM, options, yaw = 0) => ({ id, kind, at, sizeM, options, yaw });
const pose = (x, y, z, yaw = Math.PI) => ({ position: { x, y, z }, yaw });

const finishes = {
  oak: { kind: 'timber', base: 0x865436 },
  clay: { kind: 'tile', base: 0xae6542 },
};

const baseOverrides = { flight: 'west_clear', light: 'casement_sash', boards: 'oak_floor' };

function makeBoxChild(name, w, h, d, x, y, z) {
  const mesh = new Mesh(new BoxGeometry(w, h, d), new MeshBasicMaterial());
  mesh.name = name;
  mesh.position.set(x, y, z);
  mesh.updateMatrix();
  return mesh;
}

/**
 * Builds a real V3 articulated roomKit building whose `sash_leaf` swings around
 * local hinge `(3.22, 1.5, -2.72)` by `+Math.PI / 2` about `+Y`.
 * At progress 0 leaf spans roughly x:[3.18, 3.26], y:[1.02, 1.98], z:[-2.72, -1.28].
 * Rotating +90 deg about +Y sweeps the leaf into +X: x:[3.22, 4.66], z:[-2.76, -2.68],
 * sweeping an arc through local x ~ 3.5..4.5, z ~ -2.6..-1.5.
 */
function makeArticulatedHall(id = 'hall_door_t20', { withBounds = true } = {}) {
  const rooms = [
    {
      roomId: 'main',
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
      roomId: 'loft',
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
      makeSlot('plan', 'plan', [0, 0, 0], [8, 6, 12], ['suite']),
      makeSlot('flight', 'stair', [0, 0, 0], [6, 2.5, 10], ['west_clear']),
      makeSlot('light', 'window', [3.125, 1, -2.0], [1.5, 1, 0.25], ['casement_sash'], Math.PI / 2),
      makeSlot('boards', 'floor', [0, 0, -0.75], [5.5, 0.125, 6.0], ['oak_floor']),
    ],
    variants: [
      {
        id: 'suite',
        kind: 'plan',
        rooms,
        connectors: [{ id: 'flight', kind: 'stair', from: 'main', to: 'loft' }],
        targets: [
          { id: 'main', kind: 'room', at: cellAt(32, 2, 28) },
          { id: 'loft', kind: 'room', at: cellAt(32, 22, 76) },
        ],
        parts: [
          { id: 'light', roomId: 'main' },
          { id: 'boards', roomId: 'main' },
        ],
      },
      { id: 'west_clear', kind: 'stair', widthM: 1.5, points: [cellAt(20, 2, 28), cellAt(20, 22, 76)] },
      {
        id: 'casement_sash',
        kind: 'window',
        frame: 'oak',
        sizeM: [1.5, 1, 0.25],
        infill: 'open',
        portId: 'casement_open',
        node: 'sash_leaf',
      },
      { id: 'oak_floor', kind: 'floor', material: 'oak' },
    ],
  };
  const socket = {
    id: 'sock_window',
    actionId: 'interact_furnishing',
    approachLocal: pose(2.2, 0, -2.0, -Math.PI / 2),
    contactLocal: pose(2.55, 0, -2.0, -Math.PI / 2),
    exitLocal: pose(2.0, 0, -2.0, -Math.PI / 2),
  };
  const built = [];
  return {
    id,
    category: 'building',
    interiorMode: 'procedural',
    roomKit,
    ...(withBounds ? { bounds: { min: [-4, 0, -6], max: [4, 5.75, 6] } } : null),
    buildingMeta: { stories: 2, floors: [{ floorId: 0, topY: 0 }, { floorId: 1, topY: 2.5 }] },
    architecture: {
      entrances: [{ id: 'street', kind: 'outside', at: cellAt(32, 2, 6) }],
      attachments: [{ id: 'lintel', patches: [{ axis: [0, 1, 0], samples: [cellAt(14.5, 10, 13), cellAt(18.5, 10, 13)] }] }],
    },
    furnishingMeta: {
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
      interactionSockets: [socket],
    },
    atomicSpec: hostSpec(
      { id: 'casement_open', kind: 'door', socket: 'sock_window', node: 'sash_leaf', at: [3.125, 1.0, -2.0] },
    ),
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
      for (let i = 0; i < 10; i += 1) {
        g.box(14, 2, 30 + i * 4, 25, 3 + i * 2, 33 + i * 4, stone);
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
      const origObj = handle.object3D;
      const origObjDispose = origObj.dispose.bind(origObj);
      const group = new Group();
      group.name = 'hall_root';
      group.buffers = origObj.buffers;
      group.add(makeBoxChild('sash_leaf', 0.08, 0.96, 1.44, 3.22, 1.5, -2.0));
      const baseDispose = handle.dispose.bind(handle);
      handle.object3D = group;
      handle.dispose = () => {
        if (handle.disposed) return;
        group.traverse(obj => {
          obj.geometry?.dispose?.();
          obj.material?.dispose?.();
        });
        origObjDispose();
        baseDispose();
      };
      built.push(handle);
      return handle;
    },
  };
}

function makeDoorProp(id = 'door_prop_t20') {
  const built = [];
  return {
    id,
    furnishingMeta: {
      articulations: [
        { node: 'leaf', type: 'hinge', axis: [0, 1, 0], pivot: [0, 1, 0], angle: Math.PI / 2, damping: 16 },
      ],
    },
    built,
    buildVisual() {
      const group = new Group();
      group.name = 'door_prop_root';
      group.add(makeBoxChild('leaf', 0.1, 2.0, 1.0, 0, 1, 0.5));
      const handle = {
        object3D: group,
        disposed: false,
        dispose() {
          if (this.disposed) return;
          this.disposed = true;
          group.traverse(o => {
            o.geometry?.dispose?.();
            o.material?.dispose?.();
          });
        },
      };
      built.push(handle);
      return handle;
    },
  };
}

function makeTestFrame(overrides = {}) {
  const tick = overrides.tick ?? 1;
  const dtMs = overrides.dtMs ?? 50;
  const gameSec = overrides.gameSec ?? 100;
  return {
    tick,
    simMs: tick * dtMs,
    dtMs,
    gameSeconds: gameSec,
    gameSec,
    revision: overrides.revision ?? tick,
    weather: overrides.weather ?? 'clear',
    worldId: 'w_spatial',
    date: { day: 1, dayOfSeason: 1, season: 'spring', year: 1, hour: 9, minute: 0, second: 0, secondOfDay: 32400, phase: 'morning' },
    interval: null,
    ...overrides,
  };
}

function makeEntity(id, x, y, z, extra = {}) {
  return {
    id,
    kind: 'npc',
    alive: true,
    removed: false,
    domainId: SpatialDomainId.OVERWORLD,
    floorId: 0,
    mesh: {
      position: {
        x,
        y,
        z,
        set(nx, ny, nz) {
          this.x = nx;
          this.y = ny;
          this.z = nz;
        },
      },
    },
    ...extra,
  };
}

test('same door in open ground vs beside pillar respects rotation, scale, self-exclusion, floor, domain, and OBB precision', () => {
  const sw = new SpatialWorld();
  const evidence = createSpatialEvidence({ spatialWorld: sw });
  const doorPart = { node: 'leaf', mode: 'actuator', axis: [0, 1, 0], pivot: [0, 1, 0], phase: 0, amplitude: Math.PI / 2, speed: 1 };
  const doorBounds = { id: 'leaf', min: [-0.05, 0.1, 0], max: [0.05, 1.9, 1.0] };

  // Local door hinges around (0,1,0) from +Z toward +X (sweeping x in [0, 1], z in [0, 1]).
  // 1. Open ground at (10, 0, 0) passes.
  const openProbe = evidence.createSweepProbe({ x: 10, y: 0, z: 0, yaw: 0, scale: 1, ownerId: 'door_open' });
  assert.ok(openProbe);
  assert.equal(checkActuatorSweep(doorPart, { from: 0, to: 1, bounds: doorBounds, blocked: openProbe.probe }).status, 'passed');

  // 2. Pillar placed at world (10.6, 0..2, 0.6) blocks the door at (10, 0, 0).
  sw.registerCollider({
    id: 'pillar_a',
    ownerId: 'pillar_a',
    kind: 'aabb',
    floorId: 0,
    domainId: SpatialDomainId.OVERWORLD,
    bounds: { min: { x: 10.5, y: 0, z: 0.5 }, max: { x: 10.7, y: 2.0, z: 0.7 } },
  });
  // Old probe from revision 1 detects revision shift and fails closed as unverified.
  const staleRes = checkActuatorSweep(doorPart, { from: 0, to: 1, bounds: doorBounds, blocked: openProbe.probe });
  assert.equal(staleRes.ok, false);
  assert.equal(staleRes.status, 'unverified');
  assert.equal(staleRes.reason, 'unknown_occupancy');

  // Fresh probe at same position detects the pillar as blocked.
  const blockedProbe = evidence.createSweepProbe({ x: 10, y: 0, z: 0, yaw: 0, scale: 1, ownerId: 'door_open' });
  assert.notEqual(blockedProbe.probe, openProbe.probe);
  const blockedRes = checkActuatorSweep(doorPart, { from: 0, to: 1, bounds: doorBounds, blocked: blockedProbe.probe });
  assert.equal(blockedRes.ok, false);
  assert.equal(blockedRes.status, 'failed');
  assert.equal(blockedRes.reason, 'blocked');

  // 3. Rotating the same door by Math.PI flips local (+X, +Z) to (-X, -Z), clearing pillar_a.
  const rotatedClear = evidence.createSweepProbe({ x: 10, y: 0, z: 0, yaw: Math.PI, scale: 1, ownerId: 'door_rot' });
  assert.equal(checkActuatorSweep(doorPart, { from: 0, to: 1, bounds: doorBounds, blocked: rotatedClear.probe }).status, 'passed');

  // Rotating by Math.PI/2 maps local (x, z) -> (z, -x); pillar at (20.6, 0..2, -0.6) blocks yaw=PI/2 but clears yaw=0.
  sw.registerCollider({
    id: 'pillar_rot',
    ownerId: 'pillar_rot',
    kind: 'aabb',
    floorId: 0,
    domainId: SpatialDomainId.OVERWORLD,
    bounds: { min: { x: 20.5, y: 0, z: -0.7 }, max: { x: 20.7, y: 2.0, z: -0.5 } },
  });
  assert.equal(
    checkActuatorSweep(doorPart, { from: 0, to: 1, bounds: doorBounds, blocked: evidence.createSweepProbe({ x: 20, y: 0, z: 0, yaw: 0, scale: 1 }).probe }).status,
    'passed',
  );
  assert.equal(
    checkActuatorSweep(doorPart, { from: 0, to: 1, bounds: doorBounds, blocked: evidence.createSweepProbe({ x: 20, y: 0, z: 0, yaw: Math.PI / 2, scale: 1 }).probe }).status,
    'failed',
  );

  // 4. Scaling: pillar at (31.3, 0..2, 0.3) clears scale=1.0 (reach 1.0m) but blocks scale=1.6 (reach 1.6m).
  sw.registerCollider({
    id: 'pillar_scale',
    ownerId: 'pillar_scale',
    kind: 'aabb',
    floorId: 0,
    domainId: SpatialDomainId.OVERWORLD,
    bounds: { min: { x: 31.25, y: 0, z: 0.2 }, max: { x: 31.45, y: 2.0, z: 0.4 } },
  });
  assert.equal(
    checkActuatorSweep(doorPart, { from: 0, to: 1, bounds: doorBounds, blocked: evidence.createSweepProbe({ x: 30, y: 0, z: 0, yaw: 0, scale: 1.0 }).probe }).status,
    'passed',
  );
  assert.equal(
    checkActuatorSweep(doorPart, { from: 0, to: 1, bounds: doorBounds, blocked: evidence.createSweepProbe({ x: 30, y: 0, z: 0, yaw: 0, scale: 1.6 }).probe }).status,
    'failed',
  );

  // 5. Self-exclusion keeps neighbor colliders: excluding ownerId 'pillar_a' clears it, while 'door_other' stays blocked.
  const selfExcluded = evidence.createSweepProbe({ x: 10, y: 0, z: 0, yaw: 0, scale: 1, ownerId: 'pillar_a' });
  assert.equal(checkActuatorSweep(doorPart, { from: 0, to: 1, bounds: doorBounds, blocked: selfExcluded.probe }).status, 'passed');
  const neighborKept = evidence.createSweepProbe({ x: 10, y: 0, z: 0, yaw: 0, scale: 1, ownerId: 'door_other' });
  assert.equal(checkActuatorSweep(doorPart, { from: 0, to: 1, bounds: doorBounds, blocked: neighborKept.probe }).status, 'failed');

  // 6. Floor isolation: floor 1 query ignores floor 0 pillar; floor 0 ignores floor 1 pillar.
  sw.registerCollider({
    id: 'pillar_upper',
    ownerId: 'pillar_upper',
    kind: 'aabb',
    floorId: 1,
    domainId: SpatialDomainId.OVERWORLD,
    bounds: { min: { x: 40.4, y: 0, z: 0.4 }, max: { x: 40.6, y: 2.0, z: 0.6 } },
  });
  assert.equal(
    checkActuatorSweep(doorPart, { from: 0, to: 1, bounds: doorBounds, blocked: evidence.createSweepProbe({ x: 40, y: 0, z: 0, floorId: 0 }).probe }).status,
    'passed',
  );
  assert.equal(
    checkActuatorSweep(doorPart, { from: 0, to: 1, bounds: doorBounds, blocked: evidence.createSweepProbe({ x: 40, y: 0, z: 0, floorId: 1 }).probe }).status,
    'failed',
  );

  // 7. Domain isolation: INTERIOR_INSTANCE pillar does not block OVERWORLD door.
  sw.registerCollider({
    id: 'pillar_interior',
    ownerId: 'pillar_interior',
    kind: 'aabb',
    floorId: 0,
    domainId: SpatialDomainId.INTERIOR_INSTANCE,
    bounds: { min: { x: 50.4, y: 0, z: 0.4 }, max: { x: 50.6, y: 2.0, z: 0.6 } },
  });
  assert.equal(
    checkActuatorSweep(doorPart, { from: 0, to: 1, bounds: doorBounds, blocked: evidence.createSweepProbe({ x: 50, y: 0, z: 0, domainId: SpatialDomainId.OVERWORLD }).probe }).status,
    'passed',
  );
  assert.equal(
    checkActuatorSweep(doorPart, { from: 0, to: 1, bounds: doorBounds, blocked: evidence.createSweepProbe({ x: 50, y: 0, z: 0, domainId: SpatialDomainId.INTERIOR_INSTANCE }).probe }).status,
    'failed',
  );

  // 8. 45-degree OBB SAT precision: pillar sits inside conservative world AABB corner, outside rotated box itself.
  sw.registerCollider({
    id: 'corner_pillar',
    ownerId: 'corner_pillar',
    kind: 'aabb',
    floorId: 0,
    domainId: SpatialDomainId.OVERWORLD,
    bounds: { min: { x: 60.45, y: 0.5, z: 0.45 }, max: { x: 60.55, y: 1.5, z: 0.55 } },
  });
  // Thin local slab x:[-0.02, 0.02], z:[-1, 1] rotated by +45 deg runs along (cos45, -sin45) = (+x, -z) for z? Wait:
  // R_y(45) * (0, 0, z) = (z*sin45, 0, z*cos45), so test yaw = -45 deg -> runs along (-z*sin45, 0, z*cos45),
  // missing (+0.5, +0.5) even though its world AABB spans x:[-0.72, 0.72], z:[-0.72, 0.72].
  const diagProbe = evidence.createSweepProbe({ x: 60, y: 0, z: 0, yaw: -Math.PI / 4, scale: 1 });
  assert.equal(diagProbe.probe({ min: [-0.02, 0.5, -1.0], max: [0.02, 1.5, 1.0] }), false);
  const diagHitProbe = evidence.createSweepProbe({ x: 60, y: 0, z: 0, yaw: Math.PI / 4, scale: 1 });
  assert.equal(diagHitProbe.probe({ min: [-0.02, 0.5, -1.0], max: [0.02, 1.5, 1.0] }), true);

  // 9. Compound collider child floor separation and capsule collider.
  sw.registerCollider({
    id: 'compound_stack',
    kind: 'compound',
    ownerId: 'stack_owner',
    children: [
      { id: 'c_f1', kind: 'aabb', floorId: 1, bounds: { min: { x: 70.4, y: 0, z: 0.4 }, max: { x: 70.6, y: 2, z: 0.6 } } },
    ],
  });
  assert.equal(evidence.createSweepProbe({ x: 70, y: 0, z: 0, floorId: 0 }).probe({ min: [0.3, 0.5, 0.3], max: [0.7, 1.5, 0.7] }), false);
  assert.equal(evidence.createSweepProbe({ x: 70, y: 0, z: 0, floorId: 1 }).probe({ min: [0.3, 0.5, 0.3], max: [0.7, 1.5, 0.7] }), true);

  sw.registerCollider({
    id: 'bystander_cap',
    kind: 'capsule',
    ownerId: 'bystander',
    floorId: 0,
    baseCenter: { x: 80.6, y: 0, z: 0.6 },
    capsule: { radius: 0.25, height: 1.75 },
  });
  assert.equal(evidence.createSweepProbe({ x: 80, y: 0, z: 0 }).probe({ min: [0.5, 0.5, 0.5], max: [0.7, 1.5, 0.7] }), true);

  // 10. Unloaded area, missing/invalid placements, getters, and disposed world fail closed.
  let loaded = false;
  const gatedEvidence = createSpatialEvidence({ spatialWorld: sw, isLoaded: () => loaded });
  assert.equal(gatedEvidence.createSweepProbe({ x: 0, y: 0, z: 0 }).probe({ min: [0, 0, 0], max: [1, 1, 1] }), null);
  loaded = true;
  assert.equal(gatedEvidence.createSweepProbe({ x: 0, y: 0, z: 0 }).probe({ min: [0, 0, 0], max: [1, 1, 1] }), false);

  assert.equal(parsePlacementTransform({}).present, false);
  assert.equal(parsePlacementTransform({ x: 1, z: 2 }).valid, false);
  assert.equal(parsePlacementTransform({ x: NaN, y: 0, z: 0 }).valid, false);
  assert.equal(parsePlacementTransform({ x: 0, y: 0, z: 0, scale: 0 }).valid, false);
  assert.equal(parsePlacementTransform({ x: 0, y: 0, z: 0, scale: -1 }).valid, false);
  assert.equal(parsePlacementTransform({ x: 0, y: 0, z: 0, domainId: 1.5 }).valid, false);
  assert.equal(parsePlacementTransform({ x: 0, y: 0, z: 0, floorId: '0' }).valid, false);
  assert.equal(parsePlacementTransform({ placement: null }).valid, false);
  assert.equal(parsePlacementTransform({ scale: 1, placement: { x: 0, y: 0, z: 0, scale: 2 } }).valid, false);
  const withGetter = {};
  Object.defineProperty(withGetter, 'x', { enumerable: true, get() { return 0; } });
  assert.equal(parsePlacementTransform(withGetter).valid, false);

  sw.dispose();
  assert.equal(evidence.createSweepProbe({ x: 0, y: 0, z: 0 }), null);
  assert.equal(gatedEvidence.check({ from: { x: 0, y: 0, z: 0 }, to: { x: 2, y: 0, z: 0 } }).ok, false);
  evidence.dispose();
  gatedEvidence.dispose();
});

test('PackWorldHydrator validates placement sweeps, rejects unplaced templates, isolates cache by transform and revision, and hydrates L0 plots', async t => {
  const sw = new SpatialWorld();
  const hall = makeArticulatedHall('hall_hydrator_t20');
  const prop = makeDoorProp('door_prop_hydrator_t20');
  const evidence = createSpatialEvidence({ spatialWorld: sw });
  const hydrator = new PackWorldHydrator({
    seed: 'cinder',
    generatorVersion: 3,
    scene: new Scene(),
    spatialWorld: sw,
    spatialEvidence: evidence,
    packLoader: { loadPack: async () => ({ entries: [hall, prop] }) },
  });
  t.after(() => {
    hydrator.dispose();
    evidence.dispose();
    sw.dispose();
  });
  await hydrator.preloadPacks(['pack_spatial']);

  const baseCtx = { regionId: 'quarter', placementId: 'plot_a', layoutOverrides: baseOverrides };

  // 1. Without a trusted placement transform (or via cloneLoadedAsset), articulated architecture stays rejected.
  assert.equal(hydrator._instantiatePackAssetSync('pack_spatial', hall.id, baseCtx), null);
  assert.equal(hydrator.cloneLoadedAsset('pack_spatial', hall.id), null);
  assert.equal(hydrator._instantiatePackAssetSync('pack_spatial', hall.id, { ...baseCtx, placement: { x: 10, z: 0 } }), null);
  assert.equal(hydrator._instantiatePackAssetSync('pack_spatial', hall.id, { ...baseCtx, placement: { x: NaN, y: 0, z: 0 } }), null);
  assert.ok(hall.built.every(h => h.disposed));

  // 2. Trusted open placement passes and caches; identical pose + revision hits cache without rebuilding.
  const builtBefore = hall.built.length;
  const openPose = { x: 20, y: 4, z: 0, yaw: 0, scale: 1, domainId: SpatialDomainId.OVERWORLD, floorId: 0 };
  const first = hydrator._instantiatePackAssetSync('pack_spatial', hall.id, { ...baseCtx, placement: openPose });
  assert.ok(first);
  assert.equal(first.userData.interiorMeta.fixtures.articulations[0].sweep.status, 'passed');
  assert.equal(first.userData.spatialEvidence.revision, evidence.revision);
  assert.equal(hall.built.length, builtBefore + 1);

  const second = hydrator._instantiatePackAssetSync('pack_spatial', hall.id, { ...baseCtx, placement: openPose });
  assert.ok(second && second !== first);
  assert.equal(hall.built.length, builtBefore + 1);

  // Explicit null fixtureBlocked still fails closed even with a valid placement.
  assert.equal(
    hydrator._instantiatePackAssetSync('pack_spatial', hall.id, { ...baseCtx, placement: openPose, fixtureBlocked: null }),
    null,
  );

  // 3. Different placement cannot borrow the passing cache entry; pillar inside swing arc rejects it.
  // For hall at (60, 4, 0, yaw=0, scale=1), sash_leaf sweeps around local (3.6, 1.5, -2.2) -> world (63.6, 5.5, -2.2).
  sw.registerCollider({
    id: 'pillar_plot_b',
    ownerId: 'pillar_plot_b',
    kind: 'aabb',
    floorId: 0,
    domainId: SpatialDomainId.OVERWORLD,
    bounds: { min: { x: 63.4, y: 4.5, z: -2.4 }, max: { x: 63.8, y: 6.5, z: -2.0 } },
  });
  const blockedB = hydrator._instantiatePackAssetSync('pack_spatial', hall.id, {
    ...baseCtx,
    placementId: 'plot_b',
    placement: { x: 60, y: 4, z: 0, yaw: 0, scale: 1 },
  });
  assert.equal(blockedB, null);

  // Same placementId 'plot_a' moved to the blocked coordinates also fails (cannot borrow old position).
  assert.equal(
    hydrator._instantiatePackAssetSync('pack_spatial', hall.id, {
      ...baseCtx,
      placementId: 'plot_a',
      placement: { x: 60, y: 4, z: 0, yaw: 0, scale: 1 },
    }),
    null,
  );

  // 4. Removing the pillar bumps revision; plot_b now succeeds.
  sw.unregisterCollider('pillar_plot_b');
  const clearedB = hydrator._instantiatePackAssetSync('pack_spatial', hall.id, {
    ...baseCtx,
    placementId: 'plot_b',
    placement: { x: 60, y: 4, z: 0, yaw: 0, scale: 1 },
  });
  assert.ok(clearedB);

  // 5. Poisoning _prototypeTemplateCache with a stale-revision template misses and rebuilds.
  const staleEntry = hydrator._prototypeTemplateCache.values().next().value;
  const staleKey = hydrator._prototypeTemplateCache.keys().next().value;
  const fakeStale = staleEntry.clone(false);
  fakeStale.userData = { ...staleEntry.userData, spatialEvidence: { ...staleEntry.userData.spatialEvidence, revision: 99999 } };
  hydrator._prototypeTemplateCache.set(staleKey, fakeStale);
  const builtBeforePoison = hall.built.length;
  const rebuilt = hydrator._instantiatePackAssetSync('pack_spatial', hall.id, {
    ...baseCtx,
    placementId: 'plot_b',
    placement: { x: 60, y: 4, z: 0, yaw: 0, scale: 1 },
  });
  assert.ok(rebuilt);
  assert.equal(rebuilt.userData.spatialEvidence.revision, evidence.revision);
  assert.equal(hall.built.length, builtBeforePoison + 1);

  // 6. Standalone hinged prop: without placement stays ok with unverified sweep; with blocked placement fails; with clear placement passes.
  const propUnplaced = hydrator._instantiatePackAssetSync('pack_spatial', prop.id, { placementId: 'p0' });
  assert.ok(propUnplaced);
  assert.equal(propUnplaced.userData.interiorMeta.fixtures.articulations[0].sweep.status, 'unverified');
  sw.registerCollider({
    id: 'crate_near_prop',
    ownerId: 'crate',
    kind: 'aabb',
    floorId: 0,
    bounds: { min: { x: 100.4, y: 0, z: 0.4 }, max: { x: 100.7, y: 2, z: 0.7 } },
  });
  assert.equal(
    hydrator._instantiatePackAssetSync('pack_spatial', prop.id, { placementId: 'p1', placement: { x: 100, y: 0, z: 0 } }),
    null,
  );
  const propClear = hydrator._instantiatePackAssetSync('pack_spatial', prop.id, { placementId: 'p2', placement: { x: 120, y: 0, z: 0 } });
  assert.ok(propClear);
  assert.equal(propClear.userData.interiorMeta.fixtures.articulations[0].sweep.status, 'passed');

  // 7. Adding a blocker in front of openPose invalidates old cached template so openPose now fails.
  sw.registerCollider({
    id: 'pillar_plot_a_new',
    ownerId: 'pillar_plot_a_new',
    kind: 'aabb',
    floorId: 0,
    bounds: { min: { x: 23.4, y: 4.5, z: -2.4 }, max: { x: 23.8, y: 6.5, z: -2.0 } },
  });
  assert.equal(hydrator._instantiatePackAssetSync('pack_spatial', hall.id, { ...baseCtx, placement: openPose }), null);
  sw.unregisterCollider('pillar_plot_a_new');

  // 8. L0 fixed hub site plan hydrates clear plot, skips blocked plot, and unloadZone invalidates spatial revision.
  const hubHall = makeArticulatedHall('hub_hall_t20');
  const hubSw = new SpatialWorld();
  const hubEv = createSpatialEvidence({ spatialWorld: hubSw });
  const hubOrigin = { x: 0, y: 4, z: 0 };
  // Block plot_1 at (32, 4, 28) -> sash_leaf arc near world (35.6, 5.5, 25.8).
  // adaptFoundation lifts floorY slightly above sample 4.0 by ~0..0.4m, so cover y: 4.2..7.5.
  hubSw.registerCollider({
    id: 'hub_blocker',
    ownerId: 'hub_blocker',
    kind: 'aabb',
    floorId: 0,
    bounds: { min: { x: 35.3, y: 4.2, z: 25.5 }, max: { x: 35.9, y: 7.5, z: 26.1 } },
  });
  const hubHydrator = new PackWorldHydrator({
    seed: 'cinder',
    scene: new Scene(),
    spatialWorld: hubSw,
    spatialEvidence: hubEv,
    sampleGroundY: () => 4,
    fixedHubSitePlansModule: {
      resolveWorldFixedHubSitePlan: () => ({
        buildings: [
          { id: 'plot_0', assetId: hubHall.id, packId: 'pack_hub', x: 32, z: 0, layoutOverrides: baseOverrides },
          { id: 'plot_1', assetId: hubHall.id, packId: 'pack_hub', x: 32, z: 28, layoutOverrides: baseOverrides },
        ],
      }),
    },
    packLoader: { loadPack: async id => ({ entries: id === 'pack_hub' ? [hubHall] : [] }) },
  });
  t.after(() => {
    hubHydrator.dispose();
    hubEv.dispose();
    hubSw.dispose();
  });
  const zone = await hubHydrator.primeSpawnPlaza(hubOrigin, { hubId: 'hub_grand_freeport', hubOrigin });
  const placedIds = hubHydrator.getHydratedInteractivePropsAndRooms().buildingsWithRooms.map(b => b.id);
  assert.deepEqual(placedIds, ['plot_0']);

  // Calling tick repeatedly with unchanged revision causes zero rebuilds and zero invalidations.
  const revBeforeTicks = hubEv.revision;
  const builtBeforeTicks = hubHall.built.length;
  for (let i = 0; i < 10; i += 1) {
    hubHydrator.tick(0.016, hubOrigin, null);
  }
  assert.equal(hubEv.revision, revBeforeTicks);
  assert.equal(hubHall.built.length, builtBeforeTicks);

  // Unloading the zone invalidates spatial evidence revision.
  hubHydrator.unloadZone(zone.zoneKey);
  assert.ok(hubEv.revision > revBeforeTicks);
});

test('closing a door invalidates sight cache and active routes together, upstairs witness does not report cross-floor, and CampPerception consumes unbound sightProbe', () => {
  const sw = new SpatialWorld();
  sw.registerPortal({
    id: 'gate_1',
    center: { x: 5, y: 0, z: 0 },
    normal: { x: 1, y: 0, z: 0 },
    width: 2.0,
    height: 2.4,
    floorId: 0,
    domainId: SpatialDomainId.OVERWORLD,
    doorState: 'open',
  });

  const activePaths = new Map();
  const invalidatedEvents = [];
  const invalidatedPaths = [];
  const spatial = createSpatialEvidence({
    spatialWorld: sw,
    activePaths,
    onPathInvalidated: (id, _track, res) => invalidatedPaths.push({ id, reason: res.reason }),
  });
  const unsub = spatial.subscribe(info => invalidatedEvents.push(info));
  // Listener error isolation.
  spatial.subscribe(() => { throw new Error('listener_boom'); });

  const rev1 = spatial.revision;
  const a = { x: 1, y: 0, z: 0 };
  const b = { x: 9, y: 0, z: 0 };

  // Repeated sight check hits cache on rev 1.
  const s1 = spatial.check({ from: a, to: b, domainId: SpatialDomainId.OVERWORLD, floorId: 0, revision: rev1 });
  assert.deepEqual(s1, { ok: true, visible: true, reason: null, revision: rev1 });
  const s2 = spatial.check({ from: a, to: b, domainId: SpatialDomainId.OVERWORLD, floorId: 0, revision: rev1 });
  assert.equal(s2, s1);
  assert.equal(spatial.getStats().sightCacheHits, 1);
  assert.equal(spatial.getStats().sightCacheSize, 1);

  // Route through open door is valid at rev 1.
  activePaths.set('npc_walker', {
    waypoints: [{ x: 1, y: 0, z: 0 }, { x: 5, y: 0, z: 0 }, { x: 9, y: 0, z: 0 }],
    index: 1,
    spatialRevision: rev1,
    domainId: SpatialDomainId.OVERWORLD,
    floorId: 0,
  });
  assert.equal(spatial.revalidatePath(activePaths.get('npc_walker')).valid, true);

  // Close the door! Revision bumps, sight cache clears, and active route invalidates in the same transition.
  sw.setPortalDoorState('gate_1', 'closed');
  const rev2 = spatial.revision;
  assert.ok(rev2 > rev1);
  assert.equal(spatial.getStats().sightCacheSize, 0);
  assert.equal(activePaths.has('npc_walker'), false);
  assert.equal(invalidatedPaths.length, 1);
  assert.equal(invalidatedPaths[0].id, 'npc_walker');
  assert.ok(invalidatedEvents.length >= 1);

  // Querying with stale rev1 fails closed; querying with rev2 reports occluded.
  assert.deepEqual(
    spatial.check({ from: a, to: b, domainId: SpatialDomainId.OVERWORLD, floorId: 0, revision: rev1 }),
    { ok: false, visible: false, reason: 'stale_revision', revision: rev2 },
  );
  assert.deepEqual(
    spatial.check({ from: a, to: b, domainId: SpatialDomainId.OVERWORLD, floorId: 0, revision: rev2 }),
    { ok: true, visible: false, reason: 'occluded', revision: rev2 },
  );

  // Revalidating a freshly tagged route through the now-closed door detects geometry block.
  const blockedPath = {
    waypoints: [{ x: 1, y: 0, z: 0 }, { x: 9, y: 0, z: 0 }],
    index: 1,
    spatialRevision: rev2,
    domainId: SpatialDomainId.OVERWORLD,
    floorId: 0,
  };
  const blockedCheck = spatial.revalidatePath(blockedPath);
  assert.equal(blockedCheck.valid, false);
  assert.equal(blockedCheck.reason, 'blocked');

  // Revalidating a route stamped for wrong floor rejects with floor_mismatch.
  assert.equal(
    spatial.revalidatePath({ waypoints: [{ x: 1, y: 0, z: 0 }, { x: 2, y: 0, z: 0 }], spatialRevision: rev2, floorId: 1 }, { floorId: 0 }).reason,
    'floor_mismatch',
  );

  // ResidentInteractions: upstairs witness (floor 1) does NOT report floor 0 incident;
  // ground-floor witness behind closed door does NOT witness; ground-floor witness on same side DOES witness.
  const hero = { id: 'hero', position: { x: 1, y: 0, z: 0 }, domainId: 0, floorId: 0 };
  const victim = makeEntity('victim', 2, 0, 0, { floorId: 0 });
  const upstairs = makeEntity('witness_up', 2, 3, 1, { floorId: 1 });
  const behindDoor = makeEntity('witness_behind', 8, 0, 0, { floorId: 0 });
  const sameRoom = makeEntity('witness_near', 2, 0, 2, { floorId: 0 });
  const game = {
    activeWorldId: 'w_spatial',
    spatialWorld: sw,
    worldPorts: { spatial },
    activePaths: new Map(),
    party: [hero],
    worldEntities: [victim, upstairs, behindDoor, sameRoom],
    hud: { spawnFloatingCallout() {} },
  };
  const residents = new ResidentInteractions(game, null, {});
  residents.index();

  const inc = residents.observeIncident({
    eventId: 'ev_assault_1',
    type: 'combat.assault',
    actorId: 'hero',
    worldId: 'w_spatial',
    gameSec: 100,
    payload: {
      kind: 'assault',
      npcId: 'victim',
      victimId: 'victim',
      sourceId: 'hero',
      pos: { x: 2, y: 0, z: 0 },
      domainId: SpatialDomainId.OVERWORLD,
      floorId: 0,
    },
  });
  assert.equal(inc.ok, true);
  assert.deepEqual(inc.report.witnessIds, ['witness_near']);

  // CampPerception consumes spatial.check unbound as sightProbe.
  const sightProbe = spatial.check;
  const mem = { pos: { x: 1, y: 0, z: 0 }, yaw: Math.PI / 2, domainId: 0, floorId: 0 };
  const occludedSense = sense(
    mem,
    [{ kind: 'sight', sourceId: 'hero', origin: { x: 9, y: 0, z: 0 }, strength: 1, light: 1, domainId: 0, floorId: 0 }],
    200,
    { domainId: 0, floorId: 0, spatialRevision: spatial.revision, sightProbe },
  );
  assert.equal(occludedSense.memory.targetId, null);
  assert.equal(occludedSense.sightReason, 'occluded');

  // Opening the door lets CampPerception see through after revision update.
  sw.setPortalDoorState('gate_1', 'open');
  const openSense = sense(
    mem,
    [{ kind: 'sight', sourceId: 'hero', origin: { x: 9, y: 0, z: 0 }, strength: 1, light: 1, domainId: 0, floorId: 0 }],
    1000,
    { domainId: 0, floorId: 0, spatialRevision: spatial.revision, sightProbe },
  );
  assert.ok(openSense.memory.suspicion > 0);
  assert.equal(openSense.sightReason, undefined);

  // Stale revision in CampPerception fails closed.
  const staleSense = sense(
    mem,
    [{ kind: 'sight', sourceId: 'hero', origin: { x: 9, y: 0, z: 0 }, strength: 1, light: 1, domainId: 0, floorId: 0 }],
    1000,
    { domainId: 0, floorId: 0, spatialRevision: 1, sightProbe },
  );
  assert.equal(staleSense.memory.suspicion, 0);
  assert.equal(staleSense.sightReason, 'stale_revision');

  // Cross-floor, cross-domain, and unloaded sight fail closed with exact reasons.
  assert.equal(
    spatial.check({ from: a, to: b, fromFloorId: 0, toFloorId: 1, revision: spatial.revision }).reason,
    'cross_floor',
  );
  assert.equal(
    spatial.check({ from: a, to: b, fromDomainId: 0, toDomainId: SpatialDomainId.INTERIOR_INSTANCE, revision: spatial.revision }).reason,
    'cross_domain',
  );
  const unloadedSpatial = createSpatialEvidence({ spatialWorld: sw, isLoaded: () => false });
  const unloadedSense = sense(
    mem,
    [{ kind: 'sight', sourceId: 'hero', origin: { x: 9, y: 0, z: 0 }, strength: 1, light: 1, domainId: 0, floorId: 0 }],
    1000,
    { domainId: 0, floorId: 0, spatialRevision: unloadedSpatial.revision, sightProbe: unloadedSpatial.check },
  );
  assert.equal(unloadedSense.sightReason, 'missing_sight_evidence');
  unloadedSpatial.dispose();

  // revalidateActivePaths with getEntity and onInvalidated drops blocked routes and keeps clear routes.
  const revOpen = spatial.revision;
  sw.setPortalDoorState('gate_1', 'closed');
  const revClosed = spatial.revision;
  const routes = new Map([
    ['clear_npc', { waypoints: [{ x: 1, y: 0, z: 0 }, { x: 2, y: 0, z: 0 }], index: 1, spatialRevision: revClosed, floorId: 0 }],
    ['blocked_npc', { waypoints: [{ x: 1, y: 0, z: 0 }, { x: 9, y: 0, z: 0 }], index: 1, spatialRevision: revClosed, floorId: 0 }],
    ['stale_npc', { waypoints: [{ x: 1, y: 0, z: 0 }, { x: 2, y: 0, z: 0 }], index: 1, spatialRevision: revOpen, floorId: 0 }],
  ]);
  const revalLog = [];
  const reval = spatial.revalidateActivePaths(routes, {
    onInvalidated: (id, _t, res) => revalLog.push([id, res.reason]),
  });
  assert.equal(reval.kept, 1);
  assert.deepEqual(reval.invalidated, ['blocked_npc', 'stale_npc']);
  assert.equal(reval.reasons.blocked_npc, 'blocked');
  assert.equal(reval.reasons.stale_npc, 'stale_revision');
  assert.equal(routes.has('clear_npc'), true);
  assert.equal(revalLog.length, 2);

  // Unsubscribing stops listener delivery; dispose cleans up.
  const countBeforeUnsub = invalidatedEvents.length;
  unsub();
  spatial.invalidate('after_unsub');
  assert.equal(invalidatedEvents.length, countBeforeUnsub);
  spatial.dispose();
  sw.dispose();
});

test('worldSight keeps legacy presentation fallback while strict mode and worldPorts.spatial fail closed', () => {
  const from = { x: 0, y: 0, z: 0 };
  const to = { x: 5, y: 0, z: 0 };

  // Legacy presentation fallback (no spatialWorld, no macroGraph) still returns true.
  assert.equal(worldSight({}, from, to), true);
  // Strict mode fails closed without SpatialWorld.
  assert.equal(worldSight({}, from, to, { strict: true }), false);
  // Null worldPorts.spatial fails closed.
  assert.equal(worldSight({ worldPorts: { spatial: null } }, from, to), false);
  // Throwing or revision-mismatched spatial probe fails closed.
  assert.equal(worldSight({ worldPorts: { spatial: { revision: 1, check() { throw new Error('boom'); } } } }, from, to), false);
  assert.equal(worldSight({ worldPorts: { spatial: { revision: 2, check: () => ({ ok: true, visible: true, revision: 1 }) } } }, from, to), false);
  // Cross-floor endpoints return false even on legacy path.
  assert.equal(worldSight({}, { x: 0, y: 0, z: 0, floorId: 0 }, { x: 5, y: 3, z: 0, floorId: 1 }), false);

  const sw = new SpatialWorld();
  const spatial = createSpatialEvidence({ spatialWorld: sw });
  assert.equal(worldSight({ worldPorts: { spatial } }, from, to), true);
  sw.registerCollider({
    id: 'wall_mid',
    kind: 'aabb',
    floorId: 0,
    bounds: { min: { x: 2, y: 0, z: -2 }, max: { x: 2.5, y: 3, z: 2 } },
  });
  assert.equal(worldSight({ worldPorts: { spatial } }, from, to), false);
  assert.equal(worldSight({ spatialWorld: sw }, from, to, { strict: true }), false);
  // Floor 1 query ignores floor 0 wall.
  assert.equal(worldSight({ spatialWorld: sw }, from, to, { strict: true, floorId: 1 }), true);
  spatial.dispose();
  sw.dispose();
});

test('InteriorFurnishingRuntimeAdapter numeric or invalid floors bypass neither throws nor fabricates rooms, and invalidates spatial evidence on entry/exit', async () => {
  const entered = [];
  const left = [];
  const invalidations = [];
  const controller = {
    _disposed: false,
    async enterBuildingInterior(b) { entered.push(b.buildingId); },
    async leaveBuildingInterior(id) { left.push(id); },
  };
  const runtime = createInteriorRuntime(controller, 'seed_floors');
  const hero = { position: { x: 0, y: 0, z: 0 } };
  const world = {
    invalidateSpatialEvidence(reason) { invalidations.push(reason); },
    getHydratedInteractiveProps: () => ({ buildingsWithRooms: currentBuildings }),
  };

  const getterMeta = { footprintMeters: [8, 8] };
  Object.defineProperty(getterMeta, 'floors', { enumerable: true, get() { throw new Error('getter_invoked'); } });
  const sparse = [0, , 3]; // eslint-disable-line no-sparse-arrays

  let currentBuildings = [
    { id: 'b_num_2', x: 0, y: 0, z: 0, interiorMeta: { floors: 2, footprintMeters: [8, 8] } },
    { id: 'b_num_0', x: 0, y: 0, z: 0, interiorMeta: { floors: 0, footprintMeters: [8, 8] } },
    { id: 'b_num_neg', x: 0, y: 0, z: 0, interiorMeta: { floors: -1, footprintMeters: [8, 8] } },
    { id: 'b_str', x: 0, y: 0, z: 0, interiorMeta: { floors: '2', footprintMeters: [8, 8] } },
    { id: 'b_nan', x: 0, y: 0, z: 0, interiorMeta: { floors: NaN, footprintMeters: [8, 8] } },
    { id: 'b_arr_nan', x: 0, y: 0, z: 0, interiorMeta: { floors: [0, NaN], footprintMeters: [8, 8] } },
    { id: 'b_arr_empty', x: 0, y: 0, z: 0, interiorMeta: { floors: [], footprintMeters: [8, 8] } },
    { id: 'b_sparse', x: 0, y: 0, z: 0, interiorMeta: { floors: sparse, footprintMeters: [8, 8] } },
    { id: 'b_fake_at', x: 0, y: 0, z: 0, interiorMeta: { floors: { at: () => 5 }, footprintMeters: [8, 8] } },
    { id: 'b_getter', x: 0, y: 0, z: 0, interiorMeta: getterMeta },
  ];

  await runtime.update(1, world, hero);
  assert.deepEqual(entered, []);
  assert.deepEqual(invalidations, []);

  // Valid numeric elevation array still enters and triggers spatial invalidation on enter and exit.
  currentBuildings = [
    { id: 'b_valid', x: 0, y: 0, z: 0, interiorMeta: { floors: [0, 3.0], footprintMeters: [8, 8] } },
  ];
  await runtime.update(1, world, hero);
  assert.deepEqual(entered, ['b_valid']);
  assert.deepEqual(invalidations, ['interior_entered']);

  await runtime.dispose();
  assert.deepEqual(left, ['b_valid']);
  assert.deepEqual(invalidations, ['interior_entered', 'interior_exited']);
});

test('UnifiedOpenWorldDirector unifies both schedule entries, enforces single move writer per tick, and wires spatialEvidence', async t => {
  const sw = new SpatialWorld();
  const activePaths = new Map();
  const director = new UnifiedOpenWorldDirector({
    scene: new Scene(),
    seed: 'spatial_director_t20',
    fastBoot: true,
    primeInitialChunks: false,
    strictRenderRadius: true,
    renderRadius: 1,
    spatialWorld: sw,
    activePaths,
  });
  t.after(async () => {
    await director.dispose();
  });

  // Director exposes spatialEvidence and wires it to PackWorldHydrator.
  const evidence = director.getSpatialEvidence();
  assert.ok(evidence);
  assert.equal(evidence.getSpatialWorld(), sw);
  assert.equal(director.packWorldHydrator._getSpatialEvidence(), evidence);

  // invalidateSpatialHeightCache and domain transitions bump revision and prune stale activePaths.
  const r0 = evidence.revision;
  activePaths.set('walker_1', { waypoints: [{ x: 0, y: 0, z: 0 }, { x: 5, y: 0, z: 0 }], spatialRevision: r0 });
  director.invalidateSpatialHeightCache('portal_state_changed');
  assert.ok(evidence.revision > r0);
  assert.equal(activePaths.has('walker_1'), false);

  const r1 = evidence.revision;
  director._setCurrentWorldDomain('maritime_seafaring', 'domain_maritime_enter');
  assert.ok(evidence.revision > r1);

  // Real NpcDailyLifeRoutineDirector + real ResidentScene (slice to 4 deterministic personas).
  const personas = generateCommunityNpcLifePersonas(24, 't20_routine_seed').slice(0, 4);
  const [pManaged, pAlias, pClaimed, pFree] = personas;
  // Move each persona's initial position far from its home/work/leisure anchors so stepping changes position.
  const affinity = new HiddenAffinityEngine({ seed: 't20_aff_seed' });
  const routineDir = new NpcDailyLifeRoutineDirector({
    seed: 't20_routine_seed',
    affinityEngine: affinity,
    personas,
  });
  for (const p of personas) {
    const st = routineDir._runtimeStates.get(p.npcId);
    st.position.x = 500;
    st.position.z = 500;
  }
  const origTick = routineDir.tickNpcLifeRoutines.bind(routineDir);
  let tickCalls = 0;
  let lastClock = null;
  routineDir.tickNpcLifeRoutines = (dt, clock, weather, playerPos) => {
    tickCalls += 1;
    lastClock = clock;
    return origTick(dt, clock, weather, playerPos);
  };
  director.npcLifeRoutineDirector = routineDir;
  director._hourOfDay = 10.0;
  director._weatherState = 'rain';

  const scene = new ResidentScene({ activeWorldId: 'w_dir', spatialWorld: sw, worldPorts: { spatial: evidence } });
  scene.sync({
    entities: [
      makeEntity(pManaged.npcId, 1, 0, 1),
      makeEntity('scene_alias_entity', 2, 0, 2, { residentId: pAlias.npcId }),
    ],
  });
  // Pre-claim pClaimed on tick 42 by another writer.
  assert.equal(scene.claimMoveWriter(pClaimed.npcId, 42, 'resident_interactions'), true);
  director.setResidents(scene);

  // Entry 1 (via _tickLegacyNpcLifeRoutines with tick 42, explicit calendar day 7).
  const res1 = director._tickLegacyNpcLifeRoutines(2.0, 0, { tick: 42, date: { day: 7 } });
  assert.equal(tickCalls, 1);
  assert.deepEqual(lastClock, { hour: 10, day: 7 });
  assert.deepEqual(res1.map(n => n.npcId), [pFree.npcId]);

  // Entry 2 (_updateV19FiveDomainsTick) on the SAME tick 42 does NOT tick npcLifeRoutineDirector a second time.
  director._updateV19FiveDomainsTick(2.0, 0, { tick: 42, date: { day: 7 } });
  assert.equal(tickCalls, 1);

  // Managed, aliased, and already-claimed actors did NOT move; unmanaged free actor moved.
  assert.equal(routineDir._runtimeStates.get(pManaged.npcId).position.x, 500);
  assert.equal(routineDir._runtimeStates.get(pAlias.npcId).position.x, 500);
  assert.equal(routineDir._runtimeStates.get(pClaimed.npcId).position.x, 500);
  assert.notEqual(routineDir._runtimeStates.get(pFree.npcId).position.x, 500);

  // Single move writer recorded for pFree on tick 42; pManaged and pClaimed were NOT overwritten.
  assert.equal(scene.getMoveWriter(pFree.npcId, 42), 'legacy_director_schedule');
  assert.equal(scene.getMoveWriter(pManaged.npcId, 42), null);
  assert.equal(scene.getMoveWriter(pClaimed.npcId, 42), 'resident_interactions');
  // Another writer attempting to claim pFree on tick 42 is rejected.
  assert.equal(scene.claimMoveWriter(pFree.npcId, 42, 'resident_interactions'), false);

  // On tick 43, if pFree is recruited (controller 'raid'), legacy director skips it too.
  assert.equal(scene.claimController(pFree.npcId, 'raid').ok, true);
  const freeXBefore = routineDir._runtimeStates.get(pFree.npcId).position.x;
  director._tickLegacyNpcLifeRoutines(2.0, 86400 * 3, { tick: 43 });
  assert.equal(tickCalls, 2);
  assert.equal(lastClock.day, 3);
  assert.equal(routineDir._runtimeStates.get(pFree.npcId).position.x, freeXBefore);
  // Full _personas map is restored intact after scoped tick.
  assert.equal(routineDir._personas.size, 4);

  // tickSubsystemsWithFrameId (Entry 1 scheduler 'npc') and _updateV19FiveDomainsTick (Entry 2) share frameId dedup.
  const callsBeforeFrame = tickCalls;
  director.tickSubsystemsWithFrameId(99, 0.2, { x: 0, y: 5, z: 0, forceAllSystems: true }, 10);
  const callsAfterEntry1 = tickCalls;
  assert.ok(callsAfterEntry1 <= callsBeforeFrame + 1);
  if (callsAfterEntry1 === callsBeforeFrame + 1) {
    director._updateV19FiveDomainsTick(0.2, 10, { frameId: 99 });
    assert.equal(tickCalls, callsAfterEntry1);
  }
});

test('ResidentInteractions.step drops stale path on door close, PackWorldHydrator isolates custom probes across transforms, and mid-sweep revision shifts fail closed', async t => {
  // 1. ResidentInteractions.step revalidates active move and drops game.activePaths when door closes.
  const sw = new SpatialWorld();
  sw.registerPortal({
    id: 'shop_door',
    center: { x: 5, y: 0, z: 0 },
    normal: { x: 1, y: 0, z: 0 },
    width: 1.8,
    height: 2.2,
    floorId: 0,
    domainId: SpatialDomainId.OVERWORLD,
    doorState: 'open',
  });
  const spatial = createSpatialEvidence({ spatialWorld: sw });
  const walker = makeEntity('npc_shopkeep', 1, 0, 0, {
    name: '摊主',
    floorId: 0,
    stats: { courage: 0.6 },
  });
  const activePaths = new Map();
  let pathFindCalls = 0;
  let doorPassable = true;
  const game = {
    activeWorldId: 'w_spatial',
    spatialWorld: sw,
    worldPorts: { spatial },
    activePaths,
    navGrid: {
      findPath(from, to) {
        pathFindCalls += 1;
        if (!doorPassable) return null;
        return [{ x: from.x, y: 0, z: from.z }, { x: 5, y: 0, z: 0 }, { x: to.x, y: 0, z: to.z }];
      },
    },
    _startEntityPathFollow(id, waypoints) {
      activePaths.set(id, { waypoints, index: 1, spatialRevision: spatial.revision, floorId: 0 });
    },
    party: [{ id: 'hero', position: { x: 0, y: 0, z: 0 }, domainId: 0, floorId: 0 }],
    worldEntities: [walker],
    hud: { spawnFloatingCallout() {} },
  };
  const walkerKey = subjectKey({ worldId: 'w_spatial', kind: 'actor', id: 'npc_shopkeep' });
  const residents = new ResidentInteractions(game, null, {
    seed: { residents: true },
    anchors: [
      { id: 'stall_1', pos: { x: 1, y: 0, z: 0 }, domainId: 0, floorId: 0 },
      { id: 'shelter_1', pos: { x: 9, y: 0, z: 0 }, domainId: 0, floorId: 0, sheltered: true },
    ],
    inspectActor: id => (id === 'npc_shopkeep'
      ? {
          subject: { key: walkerKey, kind: 'actor', tags: ['diurnal'], values: { coldExposure: 0.8, intelligence: 10 } },
          environment: { rain01: 0.8 },
        }
      : null),
    schedules: { getResidentSchedule: () => ({ locationSlotId: 'stall_1', isWorking: true, availableForInteraction: true }) },
  });
  residents.step(makeTestFrame({
    tick: 1,
    gameSec: 100,
    weather: 'rain',
    revision: 1,
  }));
  assert.ok(pathFindCalls >= 1);
  assert.equal(activePaths.has('npc_shopkeep'), true);
  assert.equal(residents.scene.getMoveWriter('npc_shopkeep', 1), 'resident_interactions');

  // Close the door: spatial revision bumps, #revalidateActiveMoves clears activePaths, and re-pathfind fails closed.
  doorPassable = false;
  sw.setPortalDoorState('shop_door', 'closed');
  residents.step(makeTestFrame({
    tick: 2,
    gameSec: 105,
    weather: 'rain',
    revision: 2,
  }));
  assert.equal(activePaths.has('npc_shopkeep'), false);
  assert.equal(walker.animState, 'idle');
  assert.ok(['stale', 'blocked'].includes(residents.getActionFeedback('npc_shopkeep')?.phase));
  residents.brain.dispose();

  // Verify spatial.check returns a strictly plain own-data object (no getters).
  const checkRes = spatial.check({ from: { x: 1, y: 0, z: 0 }, to: { x: 2, y: 0, z: 0 }, domainId: 0, floorId: 0, revision: spatial.revision });
  assert.equal(Object.getPrototypeOf(checkRes), Object.prototype);
  for (const key of Object.keys(checkRes)) {
    const desc = Object.getOwnPropertyDescriptor(checkRes, key);
    assert.equal(Object.prototype.hasOwnProperty.call(desc, 'value'), true);
  }

  // 2. PackWorldHydrator with spatialWorld only owns and disposes its internal SpatialEvidence;
  // custom fixtureBlocked does not share cache across different placements; mid-sweep revision shift fails closed.
  const prop = makeDoorProp('prop_owned_ev');
  let mutateOnce = true;
  const sw2 = new SpatialWorld();
  const hyd = new PackWorldHydrator({
    seed: 'cinder',
    spatialWorld: sw2,
    spatialIsLoaded: () => {
      if (mutateOnce) {
        mutateOnce = false;
        sw2.registerCollider({
          id: 'mid_sweep_bump',
          kind: 'aabb',
          bounds: { min: { x: 500, y: 0, z: 500 }, max: { x: 501, y: 1, z: 501 } },
        });
      }
      return true;
    },
    packLoader: { loadPack: async () => ({ entries: [prop] }) },
  });
  t.after(() => {
    spatial.dispose();
    sw.dispose();
    hyd.dispose();
    sw2.dispose();
  });
  await hyd.preloadPacks(['pack_owned']);

  // Mid-sweep revision bump rejects the placement without caching.
  assert.equal(
    hyd._instantiatePackAssetSync('pack_owned', prop.id, { placementId: 'p_mid', placement: { x: 0, y: 0, z: 0 } }),
    null,
  );
  assert.equal(hyd._prototypeTemplateCache.size, 0);

  // Next call at stable revision succeeds; custom fixtureBlocked at two distinct placements uses distinct cache entries.
  const customProbe = () => false;
  const c1 = hyd._instantiatePackAssetSync('pack_owned', prop.id, {
    placementId: 'p_c1',
    fixtureBlocked: customProbe,
    placement: { x: 1, y: 0, z: 0, yaw: 0, scale: 1 },
  });
  const c2 = hyd._instantiatePackAssetSync('pack_owned', prop.id, {
    placementId: 'p_c1',
    fixtureBlocked: customProbe,
    placement: { x: 2, y: 0, z: 0, yaw: 0, scale: 1 },
  });
  assert.ok(c1 && c2);
  assert.notEqual(c1.userData.cacheKey, c2.userData.cacheKey);

  // Disposing hydrator disposes its owned internal SpatialEvidence without throwing.
  const ownedEv = hyd._getSpatialEvidence();
  assert.equal(hyd._ownsSpatialEvidence, true);
  hyd.dispose();
  assert.equal(ownedEv.getStats().disposed, true);
});
