import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_dw_camp_winch_cage_station';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 204;
const H = 168;
const D = 184;

const A = 28;
const B = 176;
const C = 32;
const D_WALL = 148;
const MID_X = 102;
const MID_Z = 90;

const FLOOR_Y = 20;
const MID_Y = 54;
const PLATE = 88;

const SHAFT_CX = A + 36;
const SHAFT_CZ = MID_Z;

const PALETTE = Object.freeze({
  stoneDark: 0x3a3d42,
  stoneMid: 0x575b63,
  stoneLight: 0x7a808a,
  timberDark: 0x3d291b,
  timberMid: 0x5e402a,
  timberWarm: 0x82593a,
  plankDeck: 0x704e34,
  ironDark: 0x22262c,
  ironMid: 0x3f4550,
  ironSteel: 0x6c7482,
  ironRoofDark: 0x353c47,
  ironRoofMid: 0x4c5666,
  canvasWind: 0x9e9278,
  canvasDark: 0x69604f,
  signalRed: 0xa83226,
  signalAmber: 0xd9962b,
  slateBoard: 0x2d333b,
  oreBasket: 0x8f6b43,
  lampSignal: 0xffb84d,
});

// Semantic surface material shaders (1-voxel paint):
// ashlar: cut-stone shaft collar/foundation/wainscot/winch bed | timber: bolted A-frame/walls/deck/baskets
// metal: forged iron cage/sheave/winch drum/iron roof | plaster: tally ledger slate board
const MAT = Object.freeze({
  stoneDark: paint('ashlar', PALETTE.stoneDark),
  stoneMid: paint('ashlar', PALETTE.stoneMid),
  stoneLight: paint('ashlar', PALETTE.stoneLight),
  timberDark: paint('timber', PALETTE.timberDark),
  timberMid: paint('timber', PALETTE.timberMid),
  timberWarm: paint('timber', PALETTE.timberWarm),
  plankDeck: paint('timber', PALETTE.plankDeck),
  ironDark: paint('metal', PALETTE.ironDark),
  ironMid: paint('metal', PALETTE.ironMid),
  ironSteel: paint('metal', PALETTE.ironSteel),
  ironRoofDark: paint('metal', PALETTE.ironRoofDark),
  ironRoofMid: paint('metal', PALETTE.ironRoofMid),
  slateBoard: paint('plaster', PALETTE.slateBoard),
  oreBasket: paint('timber', PALETTE.oreBasket),
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_Y,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'winch_cage_station',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  style: 'deepwell_vertical_shaft_winch_cage_station',
  features: Object.freeze([
    'cut_stone_shaft_collar_and_winch_piers_grounded_to_gy0',
    'towering_bolted_timber_a_frame_headframe_with_sheave_wheel',
    'suspended_forged_iron_miner_elevator_cage_and_hoist_cable',
    'control_room_with_cable_winch_drum_and_pitched_iron_timber_roof',
    'wind_break_canvas_curtains_and_hoist_warning_signal_flags',
    'iron_mullioned_pass_through_real_glass_control_windows',
    'shaft_warning_signal_lamps_brake_levers_tally_board_and_ore_baskets',
  ]),
});

export const interiorMeta = Object.freeze({
  id: entryId,
  stories: 1,
  storyHeightsMeters: Object.freeze([+((PLATE - FLOOR_Y) * VS).toFixed(4)]),
  floorElevationMeters: Object.freeze([+((FLOOR_Y - GRADE) * VS).toFixed(4)]),
  plan: facadePlan,
  rooms: Object.freeze([
    Object.freeze({
      id: 'shaft_winch_control_hall',
      name: 'Shaft Winch and Control Hall',
      story: 0,
      boundsCells: Object.freeze({
        minX: A + 5,
        maxX: B - 5,
        minY: FLOOR_Y + 1,
        maxY: PLATE - 2,
        minZ: C + 5,
        maxZ: D_WALL - 5,
      }),
      walkable: true,
    }),
  ]),
});

function measureOccupiedCenter(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const cells = g.cells;
  const dimX = g.dimX;
  const dimY = g.dimY;
  const dimZ = g.dimZ;
  const strideY = dimX * dimZ;
  for (let y = 0; y < dimY; y++) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z++) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x++) {
        if (cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function shiftHandleY(handle, shiftY) {
  if (!handle || !handle.object3D || !Array.isArray(handle.object3D.buffers)) return handle;
  const touchedBounds = new Set();
  const shiftBox = (box) => {
    if (!box || touchedBounds.has(box)) return;
    touchedBounds.add(box);
    if (box.min && typeof box.min.y === 'number') {
      box.min.y = +(box.min.y + shiftY).toFixed(6);
    }
    if (box.max && typeof box.max.y === 'number') {
      box.max.y = +(box.max.y + shiftY).toFixed(6);
    }
  };
  for (const buf of handle.object3D.buffers) {
    const pos = buf && buf.positions;
    if (pos) {
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += shiftY;
      }
    }
    if (buf && buf.bounds) shiftBox(buf.bounds);
  }
  if (handle.object3D.bounds) shiftBox(handle.object3D.bounds);
  if (handle.bounds) shiftBox(handle.bounds);
  handle.groundOffsetY = 0;
  return handle;
}

function buildStoneFooting(g, cx, cz, y0, y1, halfW) {
  g.box(cx - halfW - 1, y0, cz - halfW - 1, cx + halfW + 1, y0 + 5, cz + halfW + 1, MAT.stoneDark, 'ashlar');
  g.box(cx - halfW, y0 + 5, cz - halfW, cx + halfW, y1 - 2, cz + halfW, MAT.stoneMid, 'ashlar');
  g.box(cx - halfW - 1, y1 - 2, cz - halfW - 1, cx + halfW + 1, y1, cz + halfW + 1, MAT.stoneLight, 'ashlar');
}

function buildSignalLamp(g, cx, cy, cz) {
  g.box(cx, cy + 5, cz, cx, cy + 8, cz, MAT.ironDark, 'metal');
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 4, cz + 2, MAT.ironSteel, 'metal');
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, MAT.ironDark, 'metal');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(cx + dx, cy - 1, cz + dz, cx + dx, cy + 3, cz + dz, MAT.ironDark, 'metal');
    }
  }
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 3, cz + 1, PALETTE.lampSignal, 'emissive_lamp');
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

function carveIronControlWindowZ(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  clearBox(g, wx - halfW, wy - halfH, wz - 4, wx + halfW, wy + halfH, wz + 4);
  g.box(wx - halfW - 2, wy - halfH - 2, wz - 3, wx + halfW + 2, wy - halfH - 1, wz + 3, MAT.ironDark, 'metal');
  g.box(wx - halfW - 3, wy - halfH - 3, wz + outDir * 2, wx + halfW + 3, wy - halfH - 2, wz + outDir * 5, MAT.stoneLight, 'ashlar');
  g.box(wx - halfW - 2, wy + halfH + 1, wz - 3, wx + halfW + 2, wy + halfH + 3, wz + 3, MAT.ironDark, 'metal');
  g.box(wx - halfW - 3, wy + halfH + 2, wz + outDir * 2, wx + halfW + 3, wy + halfH + 4, wz + outDir * 4, MAT.stoneDark, 'ashlar');
  g.box(wx - halfW - 2, wy - halfH, wz - 3, wx - halfW - 1, wy + halfH, wz + 3, MAT.ironDark, 'metal');
  g.box(wx + halfW + 1, wy - halfH, wz - 3, wx + halfW + 2, wy + halfH, wz + 3, MAT.ironDark, 'metal');
  g.box(wx, wy - halfH, wz - 1, wx, wy + halfH, wz + 1, MAT.ironMid, 'metal');
  g.box(wx - halfW, wy, wz - 1, wx + halfW, wy, wz + 1, MAT.ironMid, 'metal');

  paneRecords.push({
    x: wx,
    y: wy,
    z: wz,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: 0,
    tint: 0xd0dce6,
  });
}

function carveIronControlWindowX(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  clearBox(g, wx - 4, wy - halfH, wz - halfW, wx + 4, wy + halfH, wz + halfW);
  g.box(wx - 3, wy - halfH - 2, wz - halfW - 2, wx + 3, wy - halfH - 1, wz + halfW + 2, MAT.ironDark, 'metal');
  g.box(wx + outDir * 2, wy - halfH - 3, wz - halfW - 3, wx + outDir * 5, wy - halfH - 2, wz + halfW + 3, MAT.stoneLight, 'ashlar');
  g.box(wx - 3, wy + halfH + 1, wz - halfW - 2, wx + 3, wy + halfH + 3, wz + halfW + 2, MAT.ironDark, 'metal');
  g.box(wx + outDir * 2, wy + halfH + 2, wz - halfW - 3, wx + outDir * 4, wy + halfH + 4, wz + halfW + 3, MAT.stoneDark, 'ashlar');
  g.box(wx - 3, wy - halfH, wz - halfW - 2, wx + 3, wy + halfH, wz - halfW - 1, MAT.ironDark, 'metal');
  g.box(wx - 3, wy - halfH, wz + halfW + 1, wx + 3, wy + halfH, wz + halfW + 2, MAT.ironDark, 'metal');
  g.box(wx - 1, wy - halfH, wz, wx + 1, wy + halfH, wz, MAT.ironMid, 'metal');
  g.box(wx - 1, wy, wz - halfW, wx + 1, wy, wz + halfW, MAT.ironMid, 'metal');

  paneRecords.push({
    x: wx,
    y: wy,
    z: wz,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: Math.PI * 0.5,
    tint: 0xd0dce6,
  });
}


export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'south_winch_station_entrance',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.6 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.2 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'winch_station',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'winch_station_entry',
      kind: 'station',
      domain: 'deepwell_winch',
      socket: 'south_winch_station_entrance',
      at: Object.freeze([0, 0, 3.6]),
    }),
  ]),
});

export const colliders = Object.freeze([
  Object.freeze({
    id: 'col_winch_station_foundation',
    kind: 'aabb',
    layerMask: 1,
    ownerId: entryId,
    floorId: 0,
    revision: 1,
    isTrigger: false,
    tag: 'foundation_plinth',
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.46875, y: -0.875, z: -5.0625 }),
      max: Object.freeze({ x: 5.46875, y: 0.375, z: 5.0625 }),
    }),
  }),
  Object.freeze({
    id: 'col_winch_station_roof',
    kind: 'aabb',
    layerMask: 1,
    ownerId: entryId,
    floorId: 0,
    revision: 1,
    isTrigger: false,
    tag: 'roof_shell',
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.46875, y: 4.625, z: -5.0625 }),
      max: Object.freeze({ x: 5.46875, y: 9.625, z: 5.0625 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 1,
  floors: Object.freeze([
    Object.freeze({ floorId: 0, topY: 0.4375 }),
  ]),
  colliders,
});

export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_winch_portal',
      kind: 'street',
      at: Object.freeze([1.4375, 0.4375, 4.5]),
    }),
  ]),
  targets: Object.freeze([
    Object.freeze({ id: 'ore_basket_nw_top', kind: 'decorative', at: Object.freeze([3.15625, 1.0625, -3.375]) }),
    Object.freeze({ id: 'ore_basket_sw_top', kind: 'decorative', at: Object.freeze([3.5625, 1.0625, -2.625]) }),
    Object.freeze({ id: 'winch_drum_top', kind: 'decorative', at: Object.freeze([2.5, 1.8125, -0.6875]) }),
    Object.freeze({ id: 'west_porch_bay', kind: 'decorative', at: Object.freeze([-3.875, 0.4375, 4.34375]) }),
    Object.freeze({ id: 'ore_basket_nw_top_lod1', kind: 'decorative', at: Object.freeze([3.1875, 1.125, -3.375]) }),
    Object.freeze({ id: 'ore_basket_sw_top_lod1', kind: 'decorative', at: Object.freeze([3.5625, 1.125, -2.625]) }),
    Object.freeze({ id: 'winch_drum_top_lod1', kind: 'decorative', at: Object.freeze([2.5625, 1.875, -0.625]) }),
    Object.freeze({ id: 'west_porch_bay_lod1', kind: 'decorative', at: Object.freeze([-3.8125, 0.5, 4.375]) }),
  ]),
  attachments: Object.freeze([
    Object.freeze({
      id: 'station_foundation_seat',
      patches: Object.freeze([
        Object.freeze({
          id: 'nw_pier_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-4.625, 0.5, -4.25]),
            Object.freeze([-4.5, 0.5, -4.25]),
          ]),
        }),
        Object.freeze({
          id: 'ne_pier_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([4.625, 0.5, -4.25]),
            Object.freeze([4.5, 0.5, -4.25]),
          ]),
        }),
        Object.freeze({
          id: 'sw_pier_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-4.625, 0.5, 2.9375]),
            Object.freeze([-4.5, 0.5, 2.9375]),
          ]),
        }),
        Object.freeze({
          id: 'se_pier_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([4.625, 0.5, 2.9375]),
            Object.freeze([4.5, 0.5, 2.9375]),
          ]),
        }),
      ]),
    }),
  ]),
});

export const roomKit = {
  slots: [
    { id: 'plan_slot', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [10.94, 10.5, 10.13], options: ['plan_primary'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0.4375, 0], yaw: 0, sizeM: [1.5, 1.5, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        { roomId: 'winch_cage_loading_bay', floorId: 0, floorY: 0.4375, ceiling: 4.1875, kind: 'winch_station', x: 0.0, z: -0.35, hx: 4.1, hz: 3.4 },
      ],
      connectors: [],
      targets: [
        { id: 'target_winch_bay', kind: 'room', at: [0.5, 0.4375, -1.5] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'winch_cage_loading_bay' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel) === 1;
  const g = grid(W, H, D, VS);
  const paneRecords = [];
  const clothRecords = [];

  // 1. Grounded Cut-Stone Station Foundation & Vertical Shaft Collar Coaming (gy = 0)
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, MAT.stoneDark, 'ashlar');
  g.box(A - 3, GRADE + 1, C - 3, B + 3, FLOOR_Y - 1, D_WALL + 3, MAT.stoneMid, 'ashlar');
  g.box(A - 5, FLOOR_Y - 2, C - 5, B + 5, FLOOR_Y, D_WALL + 5, MAT.stoneLight, 'ashlar');
  for (let gx = A + 6; gx <= B - 6; gx += 14) {
    g.box(gx - 2, 0, C - 6, gx + 2, FLOOR_Y - 2, C - 4, MAT.stoneMid, 'ashlar');
    g.box(gx - 2, 0, D_WALL + 4, gx + 2, FLOOR_Y - 2, D_WALL + 6, MAT.stoneMid, 'ashlar');
  }
  for (let gz = C + 6; gz <= D_WALL - 6; gz += 14) {
    g.box(A - 6, 0, gz - 2, A - 4, FLOOR_Y - 2, gz + 2, MAT.stoneMid, 'ashlar');
    g.box(B + 4, 0, gz - 2, B + 6, FLOOR_Y - 2, gz + 2, MAT.stoneMid, 'ashlar');
  }

  // Interior timber plank deck & hollowed vertical shaft collar pit (solid bottom at gy = 0..4)
  g.box(A + 2, FLOOR_Y - 1, C + 2, B - 2, FLOOR_Y, D_WALL - 2, MAT.plankDeck, 'timber');
  g.box(SHAFT_CX - 16, 0, SHAFT_CZ - 16, SHAFT_CX + 16, FLOOR_Y + 3, SHAFT_CZ + 16, MAT.stoneLight, 'ashlar');
  clearBox(g, SHAFT_CX - 12, 5, SHAFT_CZ - 12, SHAFT_CX + 12, FLOOR_Y + 4, SHAFT_CZ + 12);
  // Iron safety lip around shaft collar
  g.box(SHAFT_CX - 13, FLOOR_Y + 3, SHAFT_CZ - 13, SHAFT_CX + 13, FLOOR_Y + 4, SHAFT_CZ - 12, MAT.ironDark, 'metal');
  g.box(SHAFT_CX - 13, FLOOR_Y + 3, SHAFT_CZ + 12, SHAFT_CX + 13, FLOOR_Y + 4, SHAFT_CZ + 13, MAT.ironDark, 'metal');
  g.box(SHAFT_CX - 13, FLOOR_Y + 3, SHAFT_CZ - 13, SHAFT_CX - 12, FLOOR_Y + 4, SHAFT_CZ + 13, MAT.ironDark, 'metal');
  g.box(SHAFT_CX + 12, FLOOR_Y + 3, SHAFT_CZ - 13, SHAFT_CX + 13, FLOOR_Y + 4, SHAFT_CZ + 13, MAT.ironDark, 'metal');

  // 2. Front Loading Apron, Grounded Stone Steps & Canopy Posts
  const PORCH_Z0 = D_WALL + 2;
  const PORCH_Z1 = D_WALL + 22;
  for (const px of [A + 4, SHAFT_CX, MID_X + 10, B - 34, B - 4]) {
    buildStoneFooting(g, px, PORCH_Z1 - 2, 0, FLOOR_Y - 1, 3);
  }
  g.box(A + 2, 0, PORCH_Z0, B - 2, GRADE + 1, PORCH_Z1 - 3, MAT.stoneDark, 'ashlar');
  g.box(A + 1, FLOOR_Y - 2, PORCH_Z0, B - 1, FLOOR_Y, PORCH_Z1, MAT.timberMid, 'timber');
  for (let s = 0; s < 5; s++) {
    const syTop = FLOOR_Y - s * 4;
    const szStart = PORCH_Z1 + 1 + s * 2;
    const szEnd = PORCH_Z1 + 3 + s * 2;
    g.box(MID_X - 4, 0, szStart, MID_X + 26, Math.max(2, syTop), szEnd, s % 2 === 0 ? MAT.stoneMid : MAT.stoneLight, 'ashlar');
  }
  for (const px of [A + 4, SHAFT_CX, MID_X + 10, B - 34, B - 4]) {
    g.box(px - 2, FLOOR_Y, PORCH_Z1 - 3, px + 2, PLATE - 4, PORCH_Z1, MAT.timberDark, 'timber');
    for (let k = 0; k < 10; k++) {
      g.box(px - 1, PLATE - 16 + k, PORCH_Z1 - 3 - k, px + 1, PLATE - 14 + k, PORCH_Z1 - 1 - k, MAT.timberMid, 'timber');
    }
  }
  g.box(A + 1, PLATE - 6, PORCH_Z1 - 4, B - 1, PLATE - 2, PORCH_Z1 + 1, MAT.timberDark, 'timber');

  // 3. Thick Stone Half-Enclosed Station Walls + Heavy Bolted Timber Frame (FLOOR_Y..PLATE)
  const STONE_H = FLOOR_Y + 22;
  g.box(A, FLOOR_Y, C, B, STONE_H, C + 3, MAT.stoneMid, 'ashlar');
  g.box(A, FLOOR_Y, D_WALL - 3, B, STONE_H, D_WALL, MAT.stoneMid, 'ashlar');
  g.box(A, FLOOR_Y, C, A + 3, STONE_H, D_WALL, MAT.stoneMid, 'ashlar');
  g.box(B - 3, FLOOR_Y, C, B, STONE_H, D_WALL, MAT.stoneMid, 'ashlar');

  g.box(A, STONE_H + 1, C, B, PLATE, C + 3, MAT.timberMid, 'timber');
  g.box(A, STONE_H + 1, D_WALL - 3, B, PLATE, D_WALL, MAT.timberMid, 'timber');
  g.box(A, STONE_H + 1, C, A + 3, PLATE, D_WALL, MAT.timberMid, 'timber');
  g.box(B - 3, STONE_H + 1, C, B, PLATE, D_WALL, MAT.timberMid, 'timber');

  for (const [bandY, bandCol, bandMat] of [
    [STONE_H - 1, MAT.stoneLight, 'ashlar'],
    [MID_Y + 2, MAT.timberDark, 'timber'],
    [PLATE - 2, MAT.timberDark, 'timber'],
  ]) {
    g.box(A - 2, bandY, C - 2, B + 2, bandY + 2, C + 2, bandCol, bandMat);
    g.box(A - 2, bandY, D_WALL - 2, B + 2, bandY + 2, D_WALL + 2, bandCol, bandMat);
    g.box(A - 2, bandY, C - 2, A + 2, bandY + 2, D_WALL + 2, bandCol, bandMat);
    g.box(B - 2, bandY, C - 2, B + 2, bandY + 2, D_WALL + 2, bandCol, bandMat);
  }

  // Projecting stone buttresses & iron-bolted timber pilasters on all 4 facades
  for (const px of [A + 20, A + 44, MID_X - 8, MID_X + 28, B - 44, B - 20]) {
    g.box(px - 2, FLOOR_Y, C - 3, px + 2, PLATE, C + 1, MAT.timberDark, 'timber');
    g.box(px - 2, STONE_H - 1, C - 4, px + 2, STONE_H + 2, C - 3, MAT.ironSteel, 'metal');
    if (px !== MID_X + 28) {
      g.box(px - 2, FLOOR_Y, D_WALL - 1, px + 2, PLATE, D_WALL + 3, MAT.timberDark, 'timber');
      g.box(px - 2, STONE_H - 1, D_WALL + 3, px + 2, STONE_H + 2, D_WALL + 4, MAT.ironSteel, 'metal');
    }
  }
  for (const pz of [C + 20, C + 44, MID_Z, D_WALL - 44, D_WALL - 20]) {
    g.box(A - 3, FLOOR_Y, pz - 2, A + 1, PLATE, pz + 2, MAT.timberDark, 'timber');
    g.box(B - 1, FLOOR_Y, pz - 2, B + 3, PLATE, pz + 2, MAT.timberDark, 'timber');
    g.box(A - 4, STONE_H - 1, pz - 2, A - 3, STONE_H + 2, pz + 2, MAT.ironSteel, 'metal');
    g.box(B + 3, STONE_H - 1, pz - 2, B + 4, STONE_H + 2, pz + 2, MAT.ironSteel, 'metal');
  }
  for (const [cx, cz] of [
    [A, C],
    [B, C],
    [A, D_WALL],
    [B, D_WALL],
  ]) {
    buildStoneFooting(g, cx, cz, 0, FLOOR_Y + 6, 6);
    g.box(cx - 4, FLOOR_Y + 6, cz - 4, cx + 4, PLATE + 2, cz + 4, MAT.timberDark, 'timber');
    for (const ry of [STONE_H, MID_Y + 2, PLATE - 8]) {
      g.box(cx - 5, ry, cz - 5, cx + 5, ry + 2, cz + 5, MAT.ironDark, 'metal');
    }
  }

  // 4. Front Arched Station Entrance using wallFrame + steppedPier + archRing
  const stampWithMat = (frame, mat) => (u0, v0, d0, u1, v1, d1, color, key) => frame(u0, v0, d0, u1, v1, d1, color, key ?? mat);
  const frontStamp = stampWithMat(wallFrame(g, 'front', D_WALL), 'ashlar');
  const DOOR_CX = MID_X + 11;
  const DOOR_HW = 10;
  const DOOR_SPRING = FLOOR_Y + 26;
  const DOOR_TOP = DOOR_SPRING + DOOR_HW;
  clearBox(g, DOOR_CX - DOOR_HW, FLOOR_Y + 1, D_WALL - 5, DOOR_CX + DOOR_HW, DOOR_TOP, D_WALL + 5);
  steppedPier(frontStamp, {
    center: DOOR_CX - DOOR_HW - 2,
    base: FLOOR_Y,
    spring: DOOR_SPRING,
    half: 2,
    stone: PALETTE.stoneMid,
    trim: PALETTE.stoneLight,
  });
  steppedPier(frontStamp, {
    center: DOOR_CX + DOOR_HW + 2,
    base: FLOOR_Y,
    spring: DOOR_SPRING,
    half: 2,
    stone: PALETTE.stoneMid,
    trim: PALETTE.stoneLight,
  });
  archRing(frontStamp, {
    center: DOOR_CX,
    spring: DOOR_SPRING,
    radius: DOOR_HW,
    thickness: 4,
    depth: 4,
    stone: PALETTE.stoneLight,
    joint: PALETTE.stoneDark,
    key: PALETTE.ironSteel,
  });
  // Keep full clear reveal through the masonry portal without jamb overlap
  clearBox(g, DOOR_CX - DOOR_HW, FLOOR_Y + 1, D_WALL - 5, DOOR_CX + DOOR_HW, DOOR_TOP, D_WALL + 5);

  // 5. Iron-Mullioned Pass-Through Real Glass Control Windows on All 4 Facades (20 glassPanes)
  // Front facade (5 windows)
  carveIronControlWindowZ(g, A + 32, FLOOR_Y + 26, D_WALL, 6, 8, 1, paneRecords);
  carveIronControlWindowZ(g, SHAFT_CX + 18, FLOOR_Y + 26, D_WALL, 5, 8, 1, paneRecords);
  carveIronControlWindowZ(g, B - 32, FLOOR_Y + 26, D_WALL, 6, 8, 1, paneRecords);
  carveIronControlWindowZ(g, A + 32, PLATE - 15, D_WALL, 5, 6, 1, paneRecords);
  carveIronControlWindowZ(g, B - 32, PLATE - 15, D_WALL, 5, 6, 1, paneRecords);
  // Rear facade (5 windows)
  carveIronControlWindowZ(g, A + 32, FLOOR_Y + 26, C, 6, 8, -1, paneRecords);
  carveIronControlWindowZ(g, MID_X + 6, FLOOR_Y + 26, C, 6, 8, -1, paneRecords);
  carveIronControlWindowZ(g, B - 32, FLOOR_Y + 26, C, 6, 8, -1, paneRecords);
  carveIronControlWindowZ(g, A + 32, PLATE - 15, C, 5, 6, -1, paneRecords);
  carveIronControlWindowZ(g, B - 32, PLATE - 15, C, 5, 6, -1, paneRecords);
  // Left facade (5 windows)
  carveIronControlWindowX(g, A, FLOOR_Y + 26, C + 32, 6, 8, -1, paneRecords);
  carveIronControlWindowX(g, A, FLOOR_Y + 26, MID_Z + 12, 6, 8, -1, paneRecords);
  carveIronControlWindowX(g, A, FLOOR_Y + 26, D_WALL - 32, 5, 8, -1, paneRecords);
  carveIronControlWindowX(g, A, PLATE - 15, C + 32, 5, 6, -1, paneRecords);
  carveIronControlWindowX(g, A, PLATE - 15, D_WALL - 32, 5, 6, -1, paneRecords);
  // Right facade (5 windows)
  carveIronControlWindowX(g, B, FLOOR_Y + 26, C + 32, 6, 8, 1, paneRecords);
  carveIronControlWindowX(g, B, FLOOR_Y + 26, MID_Z + 12, 6, 8, 1, paneRecords);
  carveIronControlWindowX(g, B, FLOOR_Y + 26, D_WALL - 32, 5, 8, 1, paneRecords);
  carveIronControlWindowX(g, B, PLATE - 15, C + 32, 5, 6, 1, paneRecords);
  carveIronControlWindowX(g, B, PLATE - 15, D_WALL - 32, 5, 6, 1, paneRecords);

  // 6. Double-Pitched Iron-and-Timber Station Roof (with Open Headframe Tower Bay over Shaft)
  const ROOF_Z0 = C - 10;
  const ROOF_Z1 = PORCH_Z1 + 6;
  const HALF_SPAN = Math.floor((B - A) * 0.5) + 12;
  const ROOF_STEPS = 38;

  for (let rz = ROOF_Z0 + 2; rz <= ROOF_Z1 - 2; rz += 8) {
    g.box(A - 12, PLATE - 3, rz - 1, A + 2, PLATE, rz + 1, MAT.timberDark, 'timber');
    g.box(B - 2, PLATE - 3, rz - 1, B + 12, PLATE, rz + 1, MAT.timberDark, 'timber');
  }
  for (let step = 0; step <= ROOF_STEPS; step++) {
    const ry = PLATE + step;
    const inset = Math.round((step / ROOF_STEPS) * HALF_SPAN);
    const xL = MID_X - HALF_SPAN + inset;
    const xR = MID_X + HALF_SPAN - inset;
    const roofCol = step % 3 === 0 ? MAT.timberDark : step % 2 === 0 ? MAT.ironRoofDark : MAT.ironRoofMid;
    const matKey = step % 3 === 0 ? 'timber' : 'metal';
    g.box(xL, ry, ROOF_Z0, Math.min(xL + 4, MID_X), ry + 1, ROOF_Z1, roofCol, matKey);
    g.box(Math.max(xR - 4, MID_X), ry, ROOF_Z0, xR, ry + 1, ROOF_Z1, roofCol, matKey);
    g.box(xL - 1, ry, ROOF_Z0, Math.min(xL + 3, MID_X), ry + 2, ROOF_Z0 + 2, MAT.timberDark, 'timber');
    g.box(Math.max(xR - 3, MID_X), ry, ROOF_Z0, xR + 1, ry + 2, ROOF_Z0 + 2, MAT.timberDark, 'timber');
    g.box(xL - 1, ry, ROOF_Z1 - 2, Math.min(xL + 3, MID_X), ry + 2, ROOF_Z1, MAT.timberDark, 'timber');
    g.box(Math.max(xR - 3, MID_X), ry, ROOF_Z1 - 2, xR + 1, ry + 2, ROOF_Z1, MAT.timberDark, 'timber');
    if (xL + 4 < xR - 4) {
      const gxL = Math.max(A + 1, xL + 3);
      const gxR = Math.min(B - 1, xR - 3);
      if (gxL <= gxR) {
        g.box(gxL, ry, C, gxR, ry, C + 3, MAT.timberWarm, 'timber');
        g.box(gxL, ry, D_WALL - 3, gxR, ry, D_WALL, MAT.timberWarm, 'timber');
      }
    }
  }
  g.box(MID_X - 3, PLATE + ROOF_STEPS - 1, ROOF_Z0 - 2, MID_X + 3, PLATE + ROOF_STEPS + 3, ROOF_Z1 + 2, MAT.ironDark, 'metal');

  // Carve roof opening directly over shaft for towering A-frame headframe
  clearBox(g, SHAFT_CX - 15, PLATE - 2, SHAFT_CZ - 15, SHAFT_CX + 15, PLATE + ROOF_STEPS + 4, SHAFT_CZ + 15);

  // 7. Towering Bolted-Timber A-Frame Headframe, Sheave Pulley Wheel & Suspended Iron Cage (Static)
  const HEAD_TOP = 152;
  // Four heavy vertical timber headframe corner posts grounded to gy = 0
  for (const dx of [-14, 14]) {
    for (const dz of [-14, 14]) {
      buildStoneFooting(g, SHAFT_CX + dx, SHAFT_CZ + dz, 0, FLOOR_Y + 2, 3);
      g.box(SHAFT_CX + dx - 2, FLOOR_Y, SHAFT_CZ + dz - 2, SHAFT_CX + dx + 2, HEAD_TOP, SHAFT_CZ + dz + 2, MAT.timberDark, 'timber');
    }
  }
  // Horizontal iron-bolted cross-braces up the headframe tower
  for (const ty of [PLATE + 8, PLATE + 26, PLATE + 44, HEAD_TOP - 4]) {
    g.box(SHAFT_CX - 15, ty, SHAFT_CZ - 15, SHAFT_CX + 15, ty + 2, SHAFT_CZ - 13, MAT.timberMid, 'timber');
    g.box(SHAFT_CX - 15, ty, SHAFT_CZ + 13, SHAFT_CX + 15, ty + 2, SHAFT_CZ + 15, MAT.timberMid, 'timber');
    g.box(SHAFT_CX - 15, ty, SHAFT_CZ - 15, SHAFT_CX - 13, ty + 2, SHAFT_CZ + 15, MAT.timberMid, 'timber');
    g.box(SHAFT_CX + 13, ty, SHAFT_CZ - 15, SHAFT_CX + 15, ty + 2, SHAFT_CZ + 15, MAT.timberMid, 'timber');
    g.box(SHAFT_CX - 16, ty, SHAFT_CZ - 16, SHAFT_CX - 13, ty + 3, SHAFT_CZ - 13, MAT.ironSteel, 'metal');
    g.box(SHAFT_CX + 13, ty, SHAFT_CZ + 13, SHAFT_CX + 16, ty + 3, SHAFT_CZ + 16, MAT.ironSteel, 'metal');
  }
  // Sloped A-frame diagonal back-legs bracing toward the winch drum on the right (+X)
  for (let s = 0; s < 32; s++) {
    const lx = SHAFT_CX + 14 + s;
    const ly = HEAD_TOP - 6 - Math.round(s * 1.45);
    if (ly >= FLOOR_Y + 10) {
      g.box(lx - 1, ly - 1, SHAFT_CZ - 13, lx + 1, ly + 2, SHAFT_CZ - 10, MAT.timberDark, 'timber');
      g.box(lx - 1, ly - 1, SHAFT_CZ + 10, lx + 1, ly + 2, SHAFT_CZ + 13, MAT.timberDark, 'timber');
    }
  }
  // Top Sheave Platform & Large Forged-Iron Sheave Pulley Wheel
  g.box(SHAFT_CX - 17, HEAD_TOP, SHAFT_CZ - 17, SHAFT_CX + 17, HEAD_TOP + 3, SHAFT_CZ + 17, MAT.timberDark, 'timber');
  const SHEAVE_Y = HEAD_TOP + 10;
  // Iron sheave axle & wheel rim (radius 7)
  g.box(SHAFT_CX - 2, SHEAVE_Y - 1, SHAFT_CZ - 8, SHAFT_CX + 2, SHEAVE_Y + 1, SHAFT_CZ + 8, MAT.ironSteel, 'metal');
  for (let a = 0; a < 16; a++) {
    const ang = (a / 16) * Math.PI * 2;
    const rx = Math.round(Math.cos(ang) * 7);
    const ry = Math.round(Math.sin(ang) * 7);
    g.box(SHAFT_CX + rx - 1, SHEAVE_Y + ry - 1, SHAFT_CZ - 1, SHAFT_CX + rx + 1, SHEAVE_Y + ry + 1, SHAFT_CZ + 1, MAT.ironDark, 'metal');
  }
  g.box(SHAFT_CX - 6, SHEAVE_Y, SHAFT_CZ, SHAFT_CX + 6, SHEAVE_Y, SHAFT_CZ, MAT.ironMid, 'metal');
  g.box(SHAFT_CX, SHEAVE_Y - 6, SHAFT_CZ, SHAFT_CX, SHEAVE_Y + 6, SHAFT_CZ, MAT.ironMid, 'metal');

  // Vertical iron hoist cable descending from sheave to suspended miner's iron cage
  const CAGE_BOT = FLOOR_Y + 8;
  const CAGE_TOP = FLOOR_Y + 36;
  g.box(SHAFT_CX, CAGE_TOP, SHAFT_CZ, SHAFT_CX, SHEAVE_Y - 6, SHAFT_CZ, MAT.ironDark, 'metal');
  // Suspended Forged-Iron Miner's Elevator Cage
  g.box(SHAFT_CX - 9, CAGE_BOT, SHAFT_CZ - 9, SHAFT_CX + 9, CAGE_BOT + 2, SHAFT_CZ + 9, MAT.ironDark, 'metal');
  g.box(SHAFT_CX - 9, CAGE_TOP - 2, SHAFT_CZ - 9, SHAFT_CX + 9, CAGE_TOP, SHAFT_CZ + 9, MAT.ironDark, 'metal');
  for (const dx of [-9, 0, 9]) {
    for (const dz of [-9, 9]) {
      g.box(SHAFT_CX + dx, CAGE_BOT + 2, SHAFT_CZ + dz, SHAFT_CX + dx, CAGE_TOP - 2, SHAFT_CZ + dz, MAT.ironMid, 'metal');
    }
  }
  for (const dx of [-9, 9]) {
    g.box(SHAFT_CX + dx, CAGE_BOT + 2, SHAFT_CZ, SHAFT_CX + dx, CAGE_TOP - 2, SHAFT_CZ, MAT.ironMid, 'metal');
  }
  g.box(SHAFT_CX - 9, CAGE_BOT + 12, SHAFT_CZ - 9, SHAFT_CX + 9, CAGE_BOT + 13, SHAFT_CZ - 9, MAT.ironSteel, 'metal');
  g.box(SHAFT_CX - 9, CAGE_BOT + 12, SHAFT_CZ + 9, SHAFT_CX + 9, CAGE_BOT + 13, SHAFT_CZ + 9, MAT.ironSteel, 'metal');

  // 8. Interior Control Room: Winch Drum Bed, Brake Lever Console, Tally Board & Ore Baskets
  // Grounded stone winch drum bed & cable-wound iron winch drum on right side
  const WINCH_X = B - 34;
  const WINCH_Z = MID_Z;
  g.box(WINCH_X - 12, 0, WINCH_Z - 12, WINCH_X + 12, FLOOR_Y + 6, WINCH_Z + 12, MAT.stoneDark, 'ashlar');
  g.box(WINCH_X - 10, FLOOR_Y + 6, WINCH_Z - 11, WINCH_X + 10, FLOOR_Y + 18, WINCH_Z - 9, MAT.ironDark, 'metal');
  g.box(WINCH_X - 10, FLOOR_Y + 6, WINCH_Z + 9, WINCH_X + 10, FLOOR_Y + 18, WINCH_Z + 11, MAT.ironDark, 'metal');
  g.box(WINCH_X - 8, FLOOR_Y + 10, WINCH_Z - 9, WINCH_X + 8, FLOOR_Y + 22, WINCH_Z + 9, MAT.ironMid, 'metal');
  g.box(WINCH_X - 11, FLOOR_Y + 8, WINCH_Z - 12, WINCH_X - 9, FLOOR_Y + 24, WINCH_Z - 10, MAT.ironSteel, 'metal');

  // Brake Lever Console near control room front-right
  const BLX = MID_X + 20;
  const BLZ = MID_Z + 22;
  g.box(BLX - 8, FLOOR_Y + 1, BLZ - 4, BLX + 8, FLOOR_Y + 10, BLZ + 4, MAT.ironDark, 'metal');
  for (const lx of [BLX - 4, BLX, BLX + 4]) {
    g.box(lx, FLOOR_Y + 10, BLZ, lx, FLOOR_Y + 20, BLZ, MAT.ironSteel, 'metal');
    g.box(lx - 1, FLOOR_Y + 20, BLZ - 1, lx + 1, FLOOR_Y + 22, BLZ + 1, PALETTE.signalRed, 'glaze');
  }
  // Tally Ledger Slate Board on rear interior wall
  g.box(MID_X + 8, FLOOR_Y + 16, C + 4, MID_X + 32, FLOOR_Y + 34, C + 6, MAT.timberDark, 'timber');
  g.box(MID_X + 10, FLOOR_Y + 18, C + 5, MID_X + 30, FLOOR_Y + 32, C + 6, MAT.slateBoard, 'plaster');
  // Stacked Ore Baskets along rear-right interior corner
  for (const [ox, oz] of [
    [B - 28, C + 10],
    [B - 16, C + 10],
    [B - 22, C + 22],
  ]) {
    g.box(ox, FLOOR_Y + 1, oz, ox + 9, FLOOR_Y + 10, oz + 9, MAT.oreBasket, 'timber');
    g.box(ox, FLOOR_Y + 4, oz, ox + 9, FLOOR_Y + 5, oz + 9, MAT.ironDark, 'metal');
  }

  // 9. Shaft Warning Signal Lamps (emissive_lamp)
  for (const [lx, ly, lz] of [
    [SHAFT_CX - 14, HEAD_TOP - 8, SHAFT_CZ + 16],
    [SHAFT_CX + 14, HEAD_TOP - 8, SHAFT_CZ + 16],
    [DOOR_CX - 14, FLOOR_Y + 32, D_WALL + 4],
    [DOOR_CX + 14, FLOOR_Y + 32, D_WALL + 4],
    [SHAFT_CX, PLATE - 12, C + 32],
    [WINCH_X, PLATE - 12, C + 32],
    [WINCH_X, PLATE - 12, D_WALL - 32],
    [SHAFT_CX, PLATE - 14, PORCH_Z1 + 1],
  ]) {
    buildSignalLamp(g, lx, ly, lz);
  }

  // 10. Wind-Break Canvas Curtains & Hoist Warning Signal Flags (14 clothParts, all pin: 'top')
  for (const cx of [A + 22, SHAFT_CX + 14, MID_X + 26, B - 22]) {
    clothRecords.push({
      x: cx,
      y: PLATE - 16,
      z: PORCH_Z1 + 2,
      w: 1.05,
      h: 1.55,
      tint: PALETTE.canvasWind,
    });
  }
  clothRecords.push({ x: DOOR_CX - 13, y: FLOOR_Y + 26, z: D_WALL + 4, w: 0.70, h: 1.65, tint: PALETTE.canvasDark });
  clothRecords.push({ x: DOOR_CX + 13, y: FLOOR_Y + 26, z: D_WALL + 4, w: 0.70, h: 1.65, tint: PALETTE.canvasDark });
  // 4 Hoist warning signal flags on headframe & corners
  clothRecords.push({ x: SHAFT_CX - 16, y: HEAD_TOP - 14, z: SHAFT_CZ + 16, w: 0.70, h: 1.85, tint: PALETTE.signalRed });
  clothRecords.push({ x: SHAFT_CX + 16, y: HEAD_TOP - 14, z: SHAFT_CZ + 16, w: 0.70, h: 1.85, tint: PALETTE.signalAmber });
  clothRecords.push({ x: A - 6, y: PLATE - 20, z: D_WALL - 12, w: 0.70, h: 1.85, tint: PALETTE.signalAmber });
  clothRecords.push({ x: B + 6, y: PLATE - 20, z: D_WALL - 12, w: 0.70, h: 1.85, tint: PALETTE.signalRed });
  // 4 Side & rear eave weather flaps
  clothRecords.push({ x: A - 6, y: PLATE - 18, z: C + 24, w: 0.70, h: 1.60, tint: PALETTE.canvasWind });
  clothRecords.push({ x: B + 6, y: PLATE - 18, z: C + 24, w: 0.70, h: 1.60, tint: PALETTE.canvasWind });
  clothRecords.push({ x: MID_X - 24, y: PLATE - 18, z: C - 5, w: 0.70, h: 1.60, tint: PALETTE.signalRed });
  clothRecords.push({ x: MID_X + 24, y: PLATE - 18, z: C - 5, w: 0.70, h: 1.60, tint: PALETTE.signalAmber });

  // Guarantee zero solid occlusion inside each winch-station window glass opening
  for (const p of paneRecords) {
    const hw = Math.max(1, Math.ceil((p.w * 0.5) / VS));
    const hh = Math.max(1, Math.ceil((p.h * 0.5) / VS));
    const isSide = Math.abs(Math.sin(p.rotY || 0)) > 0.5;
    const gx = Math.round(p.x);
    const gy = Math.round(p.y);
    const gz = Math.round(p.z);
    if (!isSide) g.clearBox(gx - hw, gy - hh, gz - 3, gx + hw, gy + hh, gz + 3);
    else g.clearBox(gx - 3, gy - hh, gz - hw, gx + 3, gy + hh, gz + hw);
  }
  // Anchor every clothPart top pin line with notched iron brackets so maxGap <= 1 voxel
  for (const b of clothRecords) {
    const pinY = Math.round(b.y + (b.h * 0.5) / VS);
    for (const t of [-0.4, 0, 0.4]) {
      const px = Math.round(b.x + (t * b.w) / VS);
      const pz = Math.round(b.z);
      if (px >= 1 && px < g.dimX - 1 && pinY >= 1 && pinY < g.dimY - 1 && pz >= 1 && pz < g.dimZ - 1) {
        g.box(px - 1, pinY - 1, pz - 1, px + 1, pinY + 1, pz + 1, 0x2c3036, 'iron');
        g.box(px, pinY, pz, px, pinY, pz, 0x626870, 'iron');
      }
    }
  }

  // Align glass panes & cloth parts to exact occupied mesh center
  const { cx: occX, cz: occZ } = measureOccupiedCenter(g);
  const toLocal = (gx, gy, gz) => [
    +((gx - occX) * VS).toFixed(4),
    +((gy - GRADE) * VS).toFixed(4),
    +((gz - occZ) * VS).toFixed(4),
  ];

  const glassPanes = isLod1
    ? []
    : paneRecords.map((p) => ({
        position: toLocal(p.x, p.y, p.z),
        size: [p.w, p.h],
        rotation: [0, p.rotY || 0, 0],
        tint: p.tint,
      }));

  const clothParts = isLod1
    ? []
    : clothRecords.map((b, idx) => ({
        position: toLocal(b.x, b.y, b.z),
        size: [b.w, b.h],
        tint: b.tint,
        pin: 'top',
        amplitude: 0.055,
        phase: idx * 0.5,
      }));

  const shellSpec = Object.freeze({
    id,
    stories: 1,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    glassPaneCount: paneRecords.length,
    clothPartCount: clothRecords.length,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'cut_stone_shaft_collar_and_winch_piers',
  });

  const handle = finish(id, g, ctx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.kineticParts = kineticParts;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  handle.architecture = architecture;
  handle.kineticMetadata = Object.freeze({
    winchDrum: 'static_cable_wound_iron_drum',
    sheaveWheel: 'static_headframe_crown_pulley',
    elevatorCage: 'static_suspended_iron_cage',
    cageFloorGridY: CAGE_BOT,
  });

  return shiftHandleY(handle, MIN_Y);
}

const _ROOMKIT_FLOORS = Object.freeze([0.4375]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
  }
  return handle;
}
export const buildVisual = build;
