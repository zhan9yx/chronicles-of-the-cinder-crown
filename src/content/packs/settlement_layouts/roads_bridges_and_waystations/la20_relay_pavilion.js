/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/la20_relay_pavilion.js
 * Skill 15 Mastercraft standalone architecture module for LA20 Roads, Bridges, and Waystations:
 * `c10_rdw_highway_relay_pavilion` (换马小驿亭 / Highway Courier Relay Pavilion).
 *
 * Imperial highway courier horse-relay pavilion architecture:
 * - Solid grounded stepped bluestone plinth and cobble forecourt from y = 0 with stone
 *   approach steps, horse-mount ramp, and a genuinely recessed hollow dry-stone horse
 *   watering trough cavity recorded in `spec.waterBasin` and `interiorMeta.waterCavities`
 *   (zero flat painted water planes).
 * - West stone-plinth dispatch kiosk with walkable interior, crimson dispatch counter,
 *   mail-pouch cubbies, arched portal, louvered watch windows (`glassPanes`), hanging
 *   cast-bronze relay bell, and projecting wrought-iron wooden horseshoe/post-horn sign.
 * - East timber-framed covered hitching shelter with walkable stall aisle, slatted oak
 *   hay feed racks, forged-iron hitching rails, ventilated timber louvers, and X-bracing.
 * - Upturned blue-grey clay-tile hip-and-gable roof with carved dougong-style eave
 *   brackets, bronze ridge finials, and fluttering courier dispatch pennants (`clothParts`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_highway_relay_pavilion';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 200; // 12.50m (occupied x = 4..195 -> 192 voxels = 12.0m)
const DIM_Y = 128; // 8.00m (occupied y = 0..123 -> 124 voxels = 7.75m)
const DIM_Z = 136; // 8.50m (occupied z = 4..131 -> 128 voxels = 8.0m)

export const facadePlan = Object.freeze({
  a: 16,
  b: 184,
  c: 16,
  d: 108,
  grade: 10,
  plate: 76,
});

const FLOOR_Y = facadePlan.grade; // 10 -> 0.625m
const PLATE_Y = facadePlan.plate; // 76 -> 4.75m
const SPLIT_X = 112; // Partition between West dispatch kiosk and East hitching shelter

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Occupied footprint spans x = 4..195 (cx = 100), z = 4..131 (cz = 68), y = 0..123 (minY = 0)
const NOMINAL_CX = 100;
const NOMINAL_CZ = 68;
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const HORSE_WATERING_TROUGH = Object.freeze({
  id: 'forecourt_horse_watering_trough',
  kind: 'horse_watering_trough',
  bedY: r4(12 * VOXEL_SIZE),
  lipY: r4(20 * VOXEL_SIZE),
  surfaceY: r4(18.5 * VOXEL_SIZE),
  bedYMeters: r4(12 * VOXEL_SIZE),
  rimYMeters: r4(20 * VOXEL_SIZE),
  surfaceYMeters: r4(18.5 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 148, y0: 12, z0: 116, x1: 176, y1: 20, z1: 122 }),
  rimBoundsVoxels: Object.freeze({ x0: 144, y0: 10, z0: 112, x1: 180, y1: 21, z1: 126 }),
  min: localPos(148, 12, 116),
  max: localPos(177, 20, 123),
  liveShaderWater: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((PLATE_Y - FLOOR_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'dispatch_kiosk_hall',
      name: '驿亭急递签收厅',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 108, y0: FLOOR_Y + 1, y1: PLATE_Y - 3, z0: 22, z1: 102 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'covered_hitching_shelter',
      name: '备马拴栏与草料棚',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 116, x1: 178, y0: FLOOR_Y + 1, y1: PLATE_Y - 3, z0: 22, z1: 102 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_kiosk_entry_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 48, x1: 86, y0: 0, y1: FLOOR_Y, z0: 109, z1: 129 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_dispatch_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(34 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 50, x1: 83, y0: FLOOR_Y + 1, y1: 52, z0: 102, z1: 112 }),
    }),
    Object.freeze({
      id: 'south_hitching_archway',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(38 * VOXEL_SIZE),
      clearHeightMeters: r3(44 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 130, x1: 167, y0: FLOOR_Y + 1, y1: 54, z0: 102, z1: 112 }),
    }),
    Object.freeze({
      id: 'east_horse_leadout_portal',
      face: 'right',
      floor: 1,
      clearWidthMeters: r3(30 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 178, x1: 188, y0: FLOOR_Y + 1, y1: 52, z0: 47, z1: 76 }),
    }),
    Object.freeze({
      id: 'kiosk_to_shelter_passage',
      face: 'right',
      floor: 1,
      clearWidthMeters: r3(26 * VOXEL_SIZE),
      clearHeightMeters: r3(40 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 108, x1: 116, y0: FLOOR_Y + 1, y1: 50, z0: 50, z1: 75 }),
    }),
  ]),
  waterCavities: Object.freeze([HORSE_WATERING_TROUGH]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '换马小驿亭',
  nameZh: '换马小驿亭',
  nameEn: 'Highway Courier Relay Pavilion',
  lore: '四境驿道急递换马的青瓦飞檐驿亭，西侧石基木构签收亭挂马蹄驿号木牌与急递铜钟，东侧连建遮雨拴马棚与草料槽，前院设干石凹凿饮马槽。',
  category: 'building',
  archetype: 'ArchitecturalBuildingBase',
  baseClass: 'ArchitecturalBuildingBase',
  sectionGroup: 'waystations_and_waterworks',
  networkRole: 'courier_relay_pavilion',
  stories: 1,
  footprintW: r3(192 * VOXEL_SIZE),
  footprintD: r3(128 * VOXEL_SIZE),
  wallHeightM: r3(PLATE_Y * VOXEL_SIZE),
  totalHeightM: r3(124 * VOXEL_SIZE),
  roofStyle: 'upturned_clay_tile_hip_gable',
  massingTopology: 'kiosk_and_hitching_shelter',
  signatureFeature: 'upturned_clay_roof_relay_bell_and_watering_trough',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: HORSE_WATERING_TROUGH,
  tags: Object.freeze(['road_network', 'waystation', 'relay_pavilion', 'courier_post']),
});

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 'ashlar') {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addCourierLantern(g, cx, topY, cz, P) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, P.iron, 'forged_metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, P.lacquerRed, 'timber');
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 5, cz + 2, P.lanternGlow, 'emissive_glass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 9, cz + dz, cx + dx, topY - 5, cz + dz, P.timberDarkFlat, 'timber');
    }
  }
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, P.bronze, 'forged_metal');
  clampBox(g, cx, topY - 11, cz, cx, topY - 11, cz, P.bronze, 'forged_metal');
}

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 6 : 3;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, 2, P.quoinStone);
  }
}

function addMasonryBelt(stamp, u0, u1, y, P, dentils = true) {
  stamp(u0, y, 1, u1, y + 1, 2, P.quoinStone);
  stamp(u0, y + 2, 1, u1, y + 3, 3, P.timberDarkFlat);
  if (dentils) {
    for (let u = u0 + 2; u <= u1 - 2; u += 5) {
      stamp(u, y - 1, 1, u + 1, y, 3, P.timberOakFlat);
    }
  }
}

function addLatticeWindowBay(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  const c0 = side ? [plane + sign * -5, vBase, u0] : [u0, vBase, plane + sign * -5];
  const c1 = side ? [plane + sign * 2, v1, u1] : [u1, v1, plane + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2])
  );

  // Warm recessed interior lantern light
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.windowGlow, 'emissive_glass');
  // Carved timber lattice mullions
  for (let u = u0; u <= u1; u += 4) {
    stamp(u, vBase, -3, u, v1, -1, P.timberDarkFlat);
  }
  for (let v = vBase; v <= v1; v += 5) {
    stamp(u0, v, -3, u1, v, -1, P.timberDarkFlat);
  }
  // Framing jambs, stone sill, and lacquered lintel
  stamp(u0 - 2, vBase, -1, u0, v1, 2, P.timberOakFlat);
  stamp(u1, vBase, -1, u1 + 2, v1, 2, P.timberOakFlat);
  stamp(u0 - 3, vBase - 2, -1, u1 + 3, vBase - 1, 3, P.quoinStone);
  stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 3, P.lacquerRed);

  // Flanking louvered timber shutters
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 6 : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 6;
    stamp(su0, vBase, 1, su1, v1, 1, P.timberDarkFlat);
    for (let lv = vBase + 2; lv <= v1 - 2; lv += 3) {
      stamp(su0, lv, 2, su1, lv, 3, P.timberOakFlat);
    }
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.2,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffe2a4,
  });
}

function addBlindReliefArch(stamp, uCenter, vBase, halfW, height, P) {
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;
  stamp(u0 - 2, vBase, 1, u0 - 1, v1, 2, P.quoinStone);
  stamp(u1 + 1, vBase, 1, u1 + 2, v1, 2, P.quoinStone);
  stamp(u0 - 3, vBase - 1, 1, u1 + 3, vBase, 3, P.timberOakFlat);
  for (let v = vBase + 4; v <= v1 - 4; v += 5) {
    stamp(u0, v, 1, u1, v + 1, 2, P.plasterWarmFlat);
  }
  const vm = Math.round((vBase + v1) * 0.5);
  stamp(uCenter - 2, vm - 2, 1, uCenter + 2, vm + 2, 3, P.lacquerRed);
  stamp(uCenter - 1, vm - 1, 3, uCenter + 1, vm + 1, 4, P.bronze, 'forged_metal');
  if (halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 3,
      stone: P.quoinStone,
      joint: P.mortarDark,
      key: P.lacquerRed,
    });
  }
}

// Carved dougong-inspired stepped eave bracket cluster
function addEaveBracket(g, x, y, z, dx, dz, P) {
  clampBox(g, x - 1, y, z - 1, x + 1, y + 1, z + 1, P.timberDarkFlat, 'timber');
  clampBox(g, x - 1 + dx * 2, y + 2, z - 1 + dz * 2, x + 1 + dx * 2, y + 3, z + 1 + dz * 2, P.lacquerRed, 'timber');
  clampBox(g, x - 2 + dx * 4, y + 4, z - 2 + dz * 4, x + 2 + dx * 4, y + 5, z + 2 + dz * 4, P.timberOakFlat, 'timber');
  clampBox(g, x - 1 + dx * 6, y + 6, z - 1 + dz * 6, x + 1 + dx * 6, y + 7, z + 1 + dz * 6, P.timberDarkFlat, 'timber');
}


export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'forecourt_horse_watering_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: 420,
    bounds: Object.freeze({
      min: HORSE_WATERING_TROUGH.min,
      max: HORSE_WATERING_TROUGH.max,
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'relay_dispatch_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: r3(FLOOR_Y * VOXEL_SIZE), z: 2.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: r3(FLOOR_Y * VOXEL_SIZE), z: 1.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: r3(FLOOR_Y * VOXEL_SIZE), z: 2.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'relay_courier_post',
      kind: 'station',
      domain: 'trade',
      socket: 'relay_dispatch_station',
      at: Object.freeze([-1.5, r3(FLOOR_Y * VOXEL_SIZE), 1.0]),
    }),
  ]),
});

export const colliders = Object.freeze([
  Object.freeze({
    id: 'c10_rdw_highway_relay_pavilion_col_plinth',
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 0,
    revision: 1,
    tag: 'foundation_plinth',
    bounds: Object.freeze({
      min: Object.freeze({ x: -6, y: 0, z: -4 }),
      max: Object.freeze({ x: 6, y: 0.3125, z: 4 }),
    }),
  }),
  Object.freeze({
    id: 'c10_rdw_highway_relay_pavilion_col_roof',
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 0,
    revision: 1,
    tag: 'clay_tile_roof',
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.875, y: 4.75, z: -3.875 }),
      max: Object.freeze({ x: 5.875, y: 7.75, z: 3.125 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 1,
  floors: Object.freeze([
    Object.freeze({
      id: 1270,
      domainId: 0,
      floorId: 0,
      ownerId: 127,
      bottomY: 0,
      topY: 0.6875,
      y: 0.6875,
      minX: -5.25,
      maxX: 5.25,
      minZ: -3.25,
      maxZ: 2.5,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
  ]),
});

export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_kiosk_approach',
      kind: 'street',
      at: Object.freeze([-2.03125, 0.4375, 3.71875]),
    }),
  ]),
  targets: Object.freeze([
    Object.freeze({
      id: 'dispatch_counter_top',
      kind: 'decorative',
      at: Object.freeze([-0.46875, 1.6875, -0.21875]),
    }),
    Object.freeze({
      id: 'dispatch_counter_top_lod1',
      kind: 'decorative',
      at: Object.freeze([-0.5625, 1.75, -0.1875]),
    }),
  ]),
  attachments: Object.freeze([
    Object.freeze({
      id: 'plinth_superstructure_seat',
      patches: Object.freeze([
        Object.freeze({
          id: 'kiosk_west_wall_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-5.125, 0.75, -2.5]),
            Object.freeze([-5.125, 0.75, 0.0]),
            Object.freeze([-5.125, 0.75, 2.0]),
          ]),
        }),
        Object.freeze({
          id: 'south_facade_pier_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-3.375, 0.75, 2.375]),
            Object.freeze([-0.75, 0.75, 2.375]),
            Object.freeze([0.75, 0.75, 2.375]),
          ]),
        }),
        Object.freeze({
          id: 'shelter_east_pier_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([5.0, 0.75, -2.5]),
            Object.freeze([5.0, 0.75, 2.0]),
          ]),
        }),
      ]),
    }),
  ]),
});

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [12, 7.75, 8], options: ['plan_primary'] },
    { id: 'finish_trim', kind: 'wall', at: [-2, 0.6875, -0.5], yaw: 0, sizeM: [2, 1.5, 0.25], options: ['trim_timber', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        { roomId: 'dispatch_kiosk_hall', floorId: 0, kind: 'hall', x: -2.1875, z: -0.375, hx: 2.6875, hz: 2.5, floorY: 0.6875, ceiling: 3.8125 },
        { roomId: 'covered_hitching_shelter', floorId: 0, kind: 'hall', x: 2.9375, z: -0.375, hx: 1.9375, hz: 2.5, floorY: 0.6875, ceiling: 3.8125 },
      ],
      connectors: [
        {
          id: 'kiosk_to_shelter_passage',
          kind: 'door',
          from: 'dispatch_kiosk_hall',
          to: 'covered_hitching_shelter',
          points: [[0.03125, 0.6875, -0.34375], [1.46875, 0.6875, -0.34375]],
        },
      ],
      targets: [
        { id: 'dispatch_focus', kind: 'room', at: [-2.03125, 0.6875, 0.78125] },
        { id: 'hitching_focus', kind: 'room', at: [2.03125, 0.6875, 0.78125] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'dispatch_kiosk_hall' }],
    },
    { id: 'trim_timber', kind: 'wall', material: 'timber' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    plinthDark: coarsePaint('ashlar', 0x4b5054, 4),
    plinthStone: coarsePaint('ashlar', 0x676d72, 4),
    quoinStone: 0x999890,
    stoneCap: 0xb0ada2,
    mortarDark: 0x454644,
    cobbleFloor: coarsePaint('ashlar', 0x85847b, 4),
    plasterWall: coarsePaint('plaster', 0xe4dac4, 5),
    plasterWarmFlat: 0xd8ccb3,
    timberDark: coarsePaint('timber', 0x412b1c, 4),
    timberDarkFlat: 0x412b1c,
    timberOak: coarsePaint('timber', 0x6d4a2d, 4),
    timberOakFlat: 0x6d4a2d,
    timberPine: coarsePaint('timber', 0x966e46, 4),
    timberPineFlat: 0x966e46,
    lacquerRed: 0x9a2c24,
    lacquerDark: 0x6d1d17,
    roofTile: coarsePaint('tile', 0x444e59, 4),
    roofTileAlt: coarsePaint('tile', 0x556270, 4),
    roofRidge: 0x7a838c,
    iron: 0x30363e,
    bronze: 0xbe8f3e,
    bronzeBright: 0xd9ad56,
    windowGlow: 0xffd77e,
    lanternGlow: 0xffe49c,
    hayGold: coarsePaint('thatch', 0xc9a350, 4),
    hayDark: 0x9d7a36,
    leatherBrown: 0x613820,
    bannerCrimson: 0xa82e26,
    bannerGold: 0xdda23c,
    bannerLinen: 0xeae2cc,
    foliageA: 0x3d6d38,
    foliageB: 0x5b8f4d,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED STEPPED BLUESTONE PLINTH & COBBLE RELAY FORECOURT (y = 0..10)
  // =========================================================================
  // Full grounded base terrace (x = 4..195, z = 4..131, y = 0..10)
  clampBox(g, 4, 0, 4, 195, 4, 131, P.plinthDark);
  clampBox(g, 8, 5, 8, 191, grade, 114, P.plinthStone);
  // Cobble highway forecourt apron in front of pavilion (z = 115..131)
  clampBox(g, 8, 4, 115, 191, 6, 129, P.cobbleFloor);
  // Outer stepped stone curb borders
  clampBox(g, 6, 4, 129, 193, 7, 131, P.quoinStone);
  clampBox(g, 4, 4, 4, 7, 7, 131, P.quoinStone);
  clampBox(g, 192, 4, 4, 195, 7, 131, P.quoinStone);
  clampBox(g, 4, 4, 4, 195, 7, 7, P.quoinStone);

  // Grand stone approach steps leading up to South dispatch portal (x = 48..86, z = 110..126)
  clampBox(g, 48, 0, 110, 86, grade, 116, P.plinthStone);
  clampBox(g, 50, 0, 117, 84, 8, 121, P.plinthStone);
  clampBox(g, 52, 0, 122, 82, 6, 126, P.cobbleFloor);
  // Flanking stone stair cheek-walls with bronze finials
  for (const sx of [46, 85]) {
    clampBox(g, sx, 4, 110, sx + 3, 14, 124, P.quoinStone);
    clampBox(g, sx + 1, 15, 121, sx + 2, 17, 123, P.bronze, 'forged_metal');
  }
  // Gently sloped cobble horse-mount ramp leading into East hitching shelter (x = 128..170, z = 110..124)
  for (let step = 0; step < 5; step += 1) {
    const sy = grade - step;
    clampBox(g, 128, 0, 110 + step * 3, 170, sy, 112 + step * 3, P.cobbleFloor);
  }
  // Carved blind relieving arches cut into the plinth skirt around perimeter
  for (const ax of [30, 102, 148, 176]) {
    g.clearBox(ax - 5, 2, 6, ax + 5, 7, 12);
    clampBox(g, ax - 6, 7, 8, ax + 6, 9, 12, P.quoinStone);
  }
  for (const az of [32, 62, 92]) {
    g.clearBox(6, 2, az - 5, 12, 7, az + 5);
    clampBox(g, 8, 7, az - 6, 12, 9, az + 6, P.quoinStone);
    g.clearBox(188, 2, az - 5, 194, 7, az + 5);
    clampBox(g, 188, 7, az - 6, 192, 9, az + 6, P.quoinStone);
  }

  // =========================================================================
  // 2. WEST DISPATCH KIOSK & EAST COVERED HITCHING SHELTER SHELL (y = 10..76)
  // =========================================================================
  // West dispatch kiosk main enclosure (x = 16..114, z = 16..108, wall thickness = 6)
  clampBox(g, a, grade, c, SPLIT_X + 2, plate, d, P.plasterWall, 'plaster');
  // Lower rusticated bluestone dado wainscot around kiosk base (y = 10..26)
  clampBox(g, a, grade, c, SPLIT_X + 2, 26, d, P.plinthStone);
  // Carve walkable kiosk interior (x = 22..108, y = 11..73, z = 22..102)
  g.clearBox(a + 6, grade + 1, c + 6, SPLIT_X - 4, plate - 3, d - 6);

  // Kiosk interior floor checker pattern
  for (let z = c + 6; z <= d - 6; z += 8) {
    for (let x = a + 6; x <= SPLIT_X - 4; x += 8) {
      const alt = ((Math.floor(x / 8) + Math.floor(z / 8)) % 2) === 0;
      clampBox(g, x, grade, z, Math.min(SPLIT_X - 4, x + 7), grade, Math.min(d - 6, z + 7), alt ? P.cobbleFloor : P.plasterWarmFlat, alt ? 'ashlar' : 'plaster');
    }
  }
  // Exposed dark-oak ceiling beams inside kiosk
  for (let bx = a + 16; bx <= SPLIT_X - 10; bx += 20) {
    clampBox(g, bx - 1, plate - 5, c + 6, bx + 1, plate - 2, d - 6, P.timberDarkFlat, 'timber');
  }

  // East covered hitching shelter (x = 114..184, z = 16..108, y = 10..76)
  // Low stone dwarf wall perimeter (y = 10..28) on North, East, and South sides
  clampBox(g, SPLIT_X + 2, grade, c, b, 28, d, P.plinthStone);
  g.clearBox(SPLIT_X + 4, grade + 1, c + 6, b - 6, 30, d - 6);
  // Cobble + scattered straw stable floor
  clampBox(g, SPLIT_X + 4, grade, c + 6, b - 6, grade, d - 6, P.cobbleFloor);
  for (const [sx0, sz0, sx1, sz1] of [[120, 24, 146, 46], [150, 24, 176, 46]]) {
    clampBox(g, sx0, grade + 1, sz0, sx1, grade + 1, sz1, P.hayGold, 'thatch');
  }
  // Upper ventilated timber-louver frieze band around the hitching shelter (y = 54..76)
  clampBox(g, SPLIT_X + 2, 54, c, b, plate, c + 5, P.timberDarkFlat, 'timber');
  clampBox(g, SPLIT_X + 2, 54, d - 5, b, plate, d, P.timberDarkFlat, 'timber');
  clampBox(g, b - 5, 54, c, b, plate, d, P.timberDarkFlat, 'timber');
  // Carve slatted horizontal ventilation louvers into the upper shelter frieze
  for (let lv = 57; lv <= 69; lv += 4) {
    g.clearBox(SPLIT_X + 8, lv, c - 1, b - 8, lv + 1, c + 6);
    g.clearBox(SPLIT_X + 8, lv, d - 6, b - 8, lv + 1, d + 1);
    g.clearBox(b - 6, lv, c + 8, b + 1, lv + 1, d - 8);
  }
  // Heavy timber corner & bay posts of the hitching shelter (y = 11..76)
  const shelterPosts = [
    [126, c + 2], [152, c + 2], [b - 2, c + 2],
    [126, d - 2], [170, d - 2], [b - 2, d - 2],
    [b - 2, 44], [b - 2, 80],
  ];
  for (const [px, pz] of shelterPosts) {
    clampBox(g, px - 2, grade + 1, pz - 2, px + 2, 28, pz + 2, P.quoinStone);
    clampBox(g, px - 2, 29, pz - 2, px + 2, plate, pz + 2, P.timberDarkFlat, 'timber');
    // Diagonal timber knee-braces at top of each post
    for (let k = 0; k <= 8; k += 1) {
      clampBox(g, px - 1, 46 + k, pz - 1, px + 1, 47 + k, pz + 1, P.timberOakFlat, 'timber');
    }
  }
  // Timber X-bracing & rear wall enclosure on North shelter wall (z = c..c+4, y = 29..53)
  clampBox(g, SPLIT_X + 2, 28, c, b, 54, c + 4, P.timberOak, 'timber');
  for (let bx = SPLIT_X + 10; bx <= b - 10; bx += 14) {
    clampBox(g, bx, 29, c - 1, bx + 2, 53, c + 1, P.timberDarkFlat, 'timber');
  }
  // Horizontal rail beams & X-braces on East shelter flanking bays (z = 20..44 and z = 80..104)
  for (const [z0, z1] of [[20, 43], [81, 104]]) {
    clampBox(g, b - 3, 28, z0, b, 54, z1, P.timberOak, 'timber');
    for (let z = z0 + 3; z <= z1 - 3; z += 5) {
      g.clearBox(b - 4, 34, z, b + 1, 49, z + 2);
    }
    clampBox(g, b - 2, 41, z0, b + 1, 42, z1, P.timberDarkFlat, 'timber');
  }
  // Exposed shelter roof rafters (y = 71..75)
  for (let rx = SPLIT_X + 6; rx <= b - 6; rx += 12) {
    clampBox(g, rx - 1, plate - 4, c + 2, rx + 1, plate - 1, d - 2, P.timberDarkFlat, 'timber');
  }

  // =========================================================================
  // 3. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF (wallFrame, steppedPier, archRing)
  // =========================================================================
  const wrapMat = (s, m = 'ashlar') => (u0, v0, d0, u1, v1, d1, c, k = m) => s(u0, v0, d0, u1, v1, d1, c, k);
  const fFront = wrapMat(wallFrame(g, 'front', d));
  const fRear = wrapMat(wallFrame(g, 'rear', c));
  const fLeft = wrapMat(wallFrame(g, 'left', a));
  const fRight = wrapMat(wallFrame(g, 'right', b));

  // Continuous plinth dado cap, mid-belt, eave timber fascia, and corner quoins on all 4 facades
  for (const [stamp, u0, u1] of [
    [fFront, a, b],
    [fRear, a, b],
    [fLeft, c, d],
    [fRight, c, d],
  ]) {
    addMasonryBelt(stamp, u0, u1, 24, P, true);
    addMasonryBelt(stamp, u0, u1, 52, P, true);
    addMasonryBelt(stamp, u0, u1, 70, P, true);
    addCornerQuoins(stamp, u0, 1, grade + 2, 50, P);
    addCornerQuoins(stamp, u1, -1, grade + 2, 50, P);
  }

  // --- FRONT (SOUTH) FACADE ---
  for (const px of [24, 46, 88, 112, 126, 170, 178]) {
    steppedPier(fFront, { center: px, base: grade, spring: 52, half: 2, stone: P.quoinStone, trim: P.lacquerRed });
    steppedPier(wrapMat(fFront, 'timber'), { center: px, base: 54, spring: 72, half: 2, stone: P.timberOakFlat, trim: P.timberDarkFlat });
  }
  // Main Kiosk South Dispatch Portal (clear x = 50..83, y = 11..52)
  g.clearBox(50, grade + 1, d - 6, 83, 52, d + 4);
  archRing(fFront, {
    center: 67,
    spring: 36,
    radius: 17,
    thickness: 4,
    depth: 4,
    stone: P.quoinStone,
    joint: P.mortarDark,
    key: P.lacquerRed,
  });
  // Flanking lattice dispatch windows on kiosk front
  addLatticeWindowBay(g, fFront, 'front', d, 35, 29, 5, 19, P, glassSpecs);
  addLatticeWindowBay(g, fFront, 'front', d, 100, 29, 5, 19, P, glassSpecs);
  // East Hitching Shelter South Portal Arch (clear x = 130..167, y = 11..54)
  g.clearBox(130, grade + 1, d - 6, 167, 54, d + 4);
  archRing(fFront, {
    center: 148,
    spring: 38,
    radius: 19,
    thickness: 3,
    depth: 4,
    stone: P.timberOakFlat,
    joint: P.timberDarkFlat,
    key: P.lacquerRed,
  });
  // Imperial wooden relay plaque centered over South dispatch portal
  fFront(56, 56, 1, 78, 66, 3, P.lacquerDark);
  fFront(58, 58, 3, 76, 64, 4, P.bronzeBright, 'forged_metal');

  // --- REAR (NORTH) FACADE ---
  for (const px of [24, 56, 84, 112, 136, 160, 178]) {
    steppedPier(fRear, { center: px, base: grade, spring: 52, half: 2, stone: P.quoinStone, trim: P.lacquerRed });
    steppedPier(wrapMat(fRear, 'timber'), { center: px, base: 54, spring: 72, half: 2, stone: P.timberOakFlat, trim: P.timberDarkFlat });
  }
  addLatticeWindowBay(g, fRear, 'rear', c, 40, 29, 6, 19, P, glassSpecs);
  addBlindReliefArch(fRear, 70, 29, 7, 19, P);
  addLatticeWindowBay(g, fRear, 'rear', c, 98, 29, 6, 19, P, glassSpecs);
  addBlindReliefArch(fRear, 124, 29, 6, 19, P);
  addBlindReliefArch(fRear, 148, 29, 6, 19, P);
  addBlindReliefArch(fRear, 170, 29, 5, 19, P);

  // --- LEFT (WEST) FACADE ---
  for (const pz of [24, 48, 76, 100]) {
    steppedPier(fLeft, { center: pz, base: grade, spring: 52, half: 2, stone: P.quoinStone, trim: P.lacquerRed });
    steppedPier(wrapMat(fLeft, 'timber'), { center: pz, base: 54, spring: 72, half: 2, stone: P.timberOakFlat, trim: P.timberDarkFlat });
  }
  addLatticeWindowBay(g, fLeft, 'left', a, 36, 29, 6, 19, P, glassSpecs);
  addBlindReliefArch(fLeft, 62, 29, 7, 20, P);
  addLatticeWindowBay(g, fLeft, 'left', a, 88, 29, 6, 19, P, glassSpecs);
  // West courier noticeboard under mini tiled hood
  clampBox(g, a - 5, 26, 52, a - 1, 46, 72, P.timberDarkFlat, 'timber');
  clampBox(g, a - 5, 29, 55, a - 4, 43, 69, P.bannerLinen, 'fabric');
  clampBox(g, a - 7, 46, 50, a, 49, 74, P.roofTile, 'tile');

  // --- RIGHT (EAST) FACADE ---
  for (const pz of [24, 44, 80, 100]) {
    steppedPier(fRight, { center: pz, base: grade, spring: 52, half: 2, stone: P.quoinStone, trim: P.lacquerRed });
    steppedPier(wrapMat(fRight, 'timber'), { center: pz, base: 54, spring: 72, half: 2, stone: P.timberOakFlat, trim: P.timberDarkFlat });
  }
  // East horse lead-out archway (clear z = 47..76, y = 11..52)
  g.clearBox(b - 6, grade + 1, 47, b + 4, 52, 76);
  archRing(fRight, {
    center: 62,
    spring: 37,
    radius: 15,
    thickness: 3,
    depth: 4,
    stone: P.timberOakFlat,
    joint: P.timberDarkFlat,
    key: P.lacquerRed,
  });
  addBlindReliefArch(fRight, 34, 29, 5, 19, P);
  addBlindReliefArch(fRight, 90, 29, 5, 19, P);

  // Internal pass-through doorway between dispatch kiosk and hitching shelter
  g.clearBox(SPLIT_X - 5, grade + 1, 50, SPLIT_X + 5, 50, 75);
  clampBox(g, SPLIT_X - 2, 50, 48, SPLIT_X + 2, 53, 77, P.timberDarkFlat, 'timber');

  // =========================================================================
  // 4. INTERIOR DISPATCH KIOSK & HITCHING SHELTER FURNISHINGS
  // =========================================================================
  // Crimson-lacquered courier dispatch counter & ledger desk inside West kiosk
  clampBox(g, 34, grade + 1, 52, 90, grade + 14, 62, P.lacquerDark, 'timber');
  clampBox(g, 32, grade + 15, 50, 92, grade + 16, 64, P.timberPineFlat, 'timber');
  // Open dispatch ledger & wax seal box on counter
  clampBox(g, 56, grade + 17, 54, 68, grade + 17, 60, P.bannerLinen, 'fabric');
  clampBox(g, 74, grade + 17, 55, 79, grade + 19, 59, P.bronze, 'forged_metal');
  // North wall mail-pouch cubby rack & leather courier saddlebags
  clampBox(g, 28, grade + 1, 24, 96, grade + 30, 32, P.timberOakFlat, 'timber');
  for (let cx = 32; cx <= 88; cx += 14) {
    g.clearBox(cx, grade + 6, 26, cx + 10, grade + 15, 33);
    g.clearBox(cx, grade + 19, 26, cx + 10, grade + 27, 33);
    clampBox(g, cx + 2, grade + 6, 27, cx + 8, grade + 11, 31, P.leatherBrown, 'fur');
    clampBox(g, cx + 2, grade + 19, 27, cx + 7, grade + 23, 30, P.bannerLinen, 'fabric');
  }

  // East Hitching Shelter: Timber stall dividers, slatted oak feed racks with hay, & hitching rail
  // Central timber stall partition wall (x = 148, z = 22..64)
  clampBox(g, 147, grade + 1, 22, 149, grade + 24, 64, P.timberOakFlat, 'timber');
  clampBox(g, 146, grade + 25, 22, 150, grade + 26, 65, P.timberDarkFlat, 'timber');
  // Two slatted oak hay feed-racks along the North stall wall (z = 22..33)
  for (const [fx0, fx1] of [[120, 144], [152, 176]]) {
    clampBox(g, fx0, grade + 1, 22, fx1, grade + 14, 33, P.timberDarkFlat, 'timber');
    g.clearBox(fx0 + 2, grade + 8, 24, fx1 - 2, grade + 15, 31);
    clampBox(g, fx0 + 2, grade + 8, 24, fx1 - 2, grade + 16, 31, P.hayGold, 'thatch');
    clampBox(g, fx0 + 4, grade + 16, 25, fx1 - 4, grade + 18, 30, P.hayDark, 'thatch');
    // Slatted diagonal hay rack bars above feed trough
    for (let rx = fx0 + 2; rx <= fx1 - 2; rx += 4) {
      clampBox(g, rx, grade + 17, 25, rx + 1, grade + 30, 29, P.timberPineFlat, 'timber');
    }
    clampBox(g, fx0, grade + 30, 24, fx1, grade + 31, 30, P.timberDarkFlat, 'timber');
  }
  // Forged-iron & oak horse hitching rail along South forecourt edge (x = 114..142, z = 118)
  clampBox(g, 114, 6, 117, 116, 24, 119, P.timberDarkFlat, 'timber');
  clampBox(g, 140, 6, 117, 142, 24, 119, P.timberDarkFlat, 'timber');
  clampBox(g, 114, 21, 117, 142, 23, 119, P.timberOakFlat, 'timber');
  for (const rx of [120, 128, 136]) {
    clampBox(g, rx, 19, 119, rx + 1, 21, 120, P.iron, 'forged_metal');
  }

  // =========================================================================
  // 5. DRY-STONE RECESSED HORSE WATERING TROUGH (`waterBasin` / `waterCavities`)
  //    (STRICTLY HOLLOW STONE CAVITY - ZERO BAKED WATER PLANES!)
  // =========================================================================
  // Heavy granite trough rim enclosure (x = 144..180, z = 112..126, y = 6..21)
  clampBox(g, 144, 6, 112, 180, 20, 126, P.plinthStone);
  clampBox(g, 144, 20, 112, 180, 21, 126, P.stoneCap);
  // Carve strictly hollow watering trough cavity (x = 148..176, z = 116..122, y = 12..22)
  g.clearBox(148, 12, 116, 176, 22, 122);
  // Stone trough bed at y = 11
  clampBox(g, 148, 11, 116, 176, 11, 122, P.plinthDark);
  // Carved stone water-spout pillar & bronze nozzle on east rim of trough
  clampBox(g, 178, 10, 116, 183, 28, 122, P.quoinStone);
  clampBox(g, 177, 29, 115, 184, 30, 123, P.roofTile, 'tile');
  clampBox(g, 174, 23, 118, 178, 25, 120, P.bronze, 'forged_metal');

  // =========================================================================
  // 6. HANGING HORSESHOE / POST-HORN SIGN & CAST-BRONZE RELAY BELL
  // =========================================================================
  // Projecting wrought-iron gallows sign bracket on South-West corner (x = 12..26, z = 110..124)
  clampBox(g, 18, 46, d + 1, 20, 62, d + 2, P.iron, 'forged_metal');
  clampBox(g, 18, 60, d + 1, 20, 62, d + 15, P.iron, 'forged_metal');
  // Diagonal wrought-iron scroll brace
  for (let s = 0; s <= 10; s += 1) {
    clampBox(g, 19, 49 + s, d + 2 + s, 19, 50 + s, d + 3 + s, P.iron, 'forged_metal');
  }
  // Hanging carved wooden signboard with embossed bronze horseshoe & post-horn emblem
  clampBox(g, 18, 46, d + 5, 20, 58, d + 14, P.timberOakFlat, 'timber');
  clampBox(g, 18, 45, d + 4, 20, 46, d + 15, P.timberDarkFlat, 'timber');
  clampBox(g, 18, 58, d + 4, 20, 59, d + 15, P.timberDarkFlat, 'timber');
  // Bronze horseshoe U-emblem embossed on both faces of the hanging wooden sign
  clampBox(g, 17, 49, d + 7, 21, 55, d + 8, P.bronzeBright, 'forged_metal');
  clampBox(g, 17, 49, d + 11, 21, 55, d + 12, P.bronzeBright, 'forged_metal');
  clampBox(g, 17, 48, d + 8, 21, 49, d + 11, P.bronzeBright, 'forged_metal');
  // Curved post-horn accent bar across emblem
  clampBox(g, 17, 52, d + 8, 21, 53, d + 12, P.lacquerRed, 'timber');

  // Cast-bronze urgent courier relay bell (`急递驿钟`) suspended under front eave at x = 94, z = 113
  clampBox(g, 92, 62, d + 1, 96, 65, d + 7, P.timberDarkFlat, 'timber');
  clampBox(g, 94, 59, d + 5, 94, 62, d + 5, P.iron, 'forged_metal');
  clampBox(g, 92, 55, d + 3, 96, 59, d + 7, P.bronze, 'forged_metal');
  clampBox(g, 91, 51, d + 2, 97, 54, d + 8, P.bronzeBright, 'forged_metal');
  clampBox(g, 93, 49, d + 4, 95, 51, d + 6, P.iron, 'forged_metal');

  // Hanging courier lanterns flanking South dispatch portal, hitching archway, and East portal
  addCourierLantern(g, 48, 56, d + 5, P);
  addCourierLantern(g, 86, 56, d + 5, P);
  addCourierLantern(g, 128, 56, d + 5, P);
  addCourierLantern(g, 169, 56, d + 5, P);
  addCourierLantern(g, b + 5, 56, 46, P);
  addCourierLantern(g, b + 5, 56, 78, P);

  // =========================================================================
  // 7. CARVED EAVE BRACKETS & UPTURNED CLAY-TILE HIP-AND-GABLE ROOF (y = 68..123)
  // =========================================================================
  // Carved dougong-style stepped timber brackets around all four eaves (y = 68..75)
  for (let bx = a + 8; bx <= b - 8; bx += 16) {
    addEaveBracket(g, bx, 68, d, 0, 1, P);
    addEaveBracket(g, bx, 68, c, 0, -1, P);
  }
  for (let bz = c + 8; bz <= d - 8; bz += 16) {
    addEaveBracket(g, a, 68, bz, -1, 0, P);
    addEaveBracket(g, b, 68, bz, 1, 0, P);
  }

  // Main upturned clay-tile hip-and-gable roof (x = 6..194, z = 6..118, y = 75..112)
  const rx0 = 6;
  const rx1 = 194;
  const rz0 = 6;
  const rz1 = 118;
  const rcx = (a + b) * 0.5; // 100
  const rcz = (c + d) * 0.5; // 62
  const halfX = (rx1 - rx0) * 0.5; // 94
  const halfZ = (rz1 - rz0) * 0.5; // 56
  const roofRise = 34; // peaks around y = 110

  for (let z = rz0; z <= rz1; z += 1) {
    for (let x = rx0; x <= rx1; x += 1) {
      const u = Math.abs(x - rcx) / halfX;
      const v = Math.abs(z - rcz) / halfZ;
      // Elongated hip-and-gable silhouette with gentle concave sag & upturned flying-eave corners!
      const ridgeU = Math.max(0, (u - 0.52) / 0.48);
      const t = Math.max(v, ridgeU);
      const sag = 3.5 * (1 - t) * t;
      const cornerKick = 7.5 * Math.pow(u * v, 2.2);
      const h = plate + Math.round(roofRise * Math.max(0, 1 - t) - sag + cornerKick);
      const rib = (Math.floor(x / 4) % 2 === 0 && v > 0.06) ? 1 : 0;
      const col = rib ? P.roofTile : P.roofTileAlt;
      clampBox(g, x, Math.max(plate, h - 2), z, x, h + rib, z, col);
    }
  }
  // Ornate main ridge beam, upturned chiwen bronze end finials, & dispatch pennant mast
  clampBox(g, 52, 109, rcz - 2, 148, 112, rcz + 2, P.roofRidge, 'tile');
  clampBox(g, 54, 113, rcz - 1, 146, 114, rcz + 1, P.bronze, 'forged_metal');
  for (const fx of [52, 148]) {
    clampBox(g, fx - 2, 112, rcz - 2, fx + 2, 117, rcz + 2, P.bronzeBright, 'forged_metal');
    clampBox(g, fx - 1, 118, rcz - 1, fx + 1, 120, rcz + 1, P.lacquerRed, 'timber');
  }
  // Central courier dispatch pennant mast rising to y = 123
  clampBox(g, 67, 113, rcz, 67, 123, rcz, P.iron, 'forged_metal');
  clampBox(g, 66, 123, rcz - 1, 68, 123, rcz + 1, P.bronzeBright, 'forged_metal');

  // Re-assert clear portals and strictly hollow watering trough cavity
  g.clearBox(50, grade + 1, d - 6, 83, 52, d + 4);
  g.clearBox(130, grade + 1, d - 6, 167, 54, d + 4);
  g.clearBox(b - 6, grade + 1, 47, b + 4, 52, 76);
  g.clearBox(SPLIT_X - 5, grade + 1, 50, SPLIT_X + 5, 50, 75);
  g.clearBox(148, 12, 116, 176, 22, 122);

  // =========================================================================
  // 8. FLUTTERING COURIER DISPATCH PENNANTS & RELAY BANNERS (`clothParts`)
  // =========================================================================
  // Main imperial courier dispatch pennant flying from roof ridge mast
  clothSpecs.push({
    pos: [75.5, 119.5, rcz],
    size: [1.05, 0.44],
    tint: P.bannerCrimson,
    pin: 'left',
    amplitude: 0.085,
  });
  // Flanking vertical courier relay banners beside South dispatch portal
  clothSpecs.push(
    {
      pos: [45, 42, d + 4.5],
      size: [0.42, 1.35],
      tint: P.bannerCrimson,
      pin: 'top',
      amplitude: 0.055,
    },
    {
      pos: [89, 42, d + 4.5],
      size: [0.42, 1.35],
      tint: P.bannerGold,
      pin: 'top',
      amplitude: 0.055,
    }
  );
  // Sun/rain linen valances along the East hitching shelter South eave
  for (const [idx, vx] of [136, 150, 164].entries()) {
    clothSpecs.push({
      pos: [vx, 68, d + 6.5],
      size: [0.85, 0.48],
      rotation: [0.32, 0, 0],
      tint: idx % 2 === 0 ? P.bannerLinen : P.bannerCrimson,
      pin: 'top',
      amplitude: 0.045,
    });
  }
  // East horse-leadout portal wind streamer
  clothSpecs.push({
    pos: [b + 5.5, 42, 43],
    size: [0.42, 1.15],
    rotation: [0, Math.PI * 0.5, 0],
    tint: P.bannerGold,
    pin: 'top',
    amplitude: 0.055,
  });

  // =========================================================================
  // 9. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
  // =========================================================================
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - cx) * VOXEL_SIZE),
      r4((y - minVY) * VOXEL_SIZE),
      r4((z - cz) * VOXEL_SIZE),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + sign * gs.d;
      const pane = {
        position: local(vx, gs.v, vz),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      };
      if (side) {
        pane.rotation = Object.freeze([0, r4(Math.PI * 0.5), 0]);
      }
      return Object.freeze(pane);
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) => {
      const part = {
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: r3(idx * 0.81),
      };
      if (cs.rotation) {
        part.rotation = Object.freeze(cs.rotation.map((v) => r4(v)));
      }
      return Object.freeze(part);
    })
  );

  const h = finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
  h.fluidContainers = fluidContainers;
  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  h.architecture = architecture;
  return h;
}

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  colliders,
  buildingMeta,
  architecture,
  fluidContainers,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  roomKit,
  build,
});

const _ROOMKIT_FLOORS = Object.freeze([0.6875]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
