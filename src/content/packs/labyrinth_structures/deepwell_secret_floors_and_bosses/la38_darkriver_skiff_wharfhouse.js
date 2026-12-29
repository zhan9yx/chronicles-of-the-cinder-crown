import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_enc_darkriver_skiff_wharfhouse';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 200;
const H = 160;
const D = 188;

const A = 30;
const B = 170;
const C = 30;
const D_WALL = 148;
const MID_X = 100;
const MID_Z = 89;

const FLOOR_Y = 20;
const MID_Y = 54;
const PLATE = 88;

const BERTH_X0 = A + 10;
const BERTH_X1 = MID_X - 8;
const BERTH_CX = Math.floor((BERTH_X0 + BERTH_X1) * 0.5);

const qPaint = (kind, hex, step = 2) => {
  const fn = paint(kind, hex);
  return (x, y, z) => fn(x - (x % step), y - (y % step), z - (z % step));
};

const PALETTE = Object.freeze({
  wharfStoneDark: qPaint('ashlar', 0x323942, 8),
  wharfStoneMid: qPaint('ashlar', 0x4b5563, 8),
  wharfStoneLight: qPaint('ashlar', 0x6c798a, 8),
  timberDark: qPaint('timber', 0x3b291d, 4),
  timberMid: qPaint('timber', 0x5c412d, 6),
  timberWarm: qPaint('timber', 0x805b3e, 4),
  plankDeck: qPaint('timber', 0x6b4d35, 8),
  skiffWood: qPaint('timber', 0x99734c, 4),
  slateDark: qPaint('tile', 0x28313b, 8),
  slateMid: qPaint('tile', 0x3d4b59, 8),
  ironDark: qPaint('metal', 0x20242b, 4),
  brassTrim: paint('metal', 0xb88f46),
  ropeHemp: paint('silk', 0xc4b082),
  oilclothFog: 0x5b6670,
  oilclothTan: 0x8c8169,
  pilotCyan: 0x2b7a8c,
  pilotGold: 0xd9a43b,
  lampPilotCyan: 0x70e4ff,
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
  shortName: 'darkriver_skiff_wharfhouse',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  waterBasin: Object.freeze({
    id: 'darkriver_skiff_mooring_berth',
    shape: 'dry_masonry_mooring_slip',
    floorY: +((10 - GRADE) * VS).toFixed(4),
    rimY: +((FLOOR_Y - GRADE) * VS).toFixed(4),
    outlets: Object.freeze([
      Object.freeze({
        side: 'front',
        gridPos: Object.freeze([BERTH_CX, 12, D_WALL + 24]),
        widthMeters: +((BERTH_X1 - BERTH_X0 - 4) * VS).toFixed(4),
      }),
    ]),
    gridBounds: Object.freeze({
      minX: BERTH_X0 + 2,
      maxX: BERTH_X1 - 2,
      minY: 10,
      maxY: FLOOR_Y - 1,
      minZ: D_WALL - 8,
      maxZ: D_WALL + 24,
    }),
  }),
  style: 'deepwell_secret_darkriver_skiff_wharfhouse',
  features: Object.freeze([
    'cut_stone_breakwater_pier_and_boarding_steps_grounded_to_gy0',
    'hollow_dry_masonry_skiff_mooring_slip_with_flat_bottom_skiff_cradle',
    'iron_mooring_bollards_and_cantilevered_davit_beacon_arm',
    'stone_ferryman_ticket_house_and_dark_slate_pitched_roof',
    'oilcloth_fog_shield_curtains_and_darkriver_pilot_flags',
    'mullioned_pass_through_real_glass_windows',
    'cyan_blue_pilot_lanterns_oar_rack_ferry_counter_and_lifesaving_ropes',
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
      id: 'darkriver_skiff_wharf_hall',
      name: 'Darkriver Skiff Wharf Hall',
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
      const row = yOff + z * dimX;
      for (let x = 0; x < dimX; x++) {
        if (cells[row + x] !== 0) {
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

function buildWharfPier(g, cx, cz, y0, y1, halfW) {
  g.box(cx - halfW - 1, y0, cz - halfW - 1, cx + halfW + 1, y0 + 5, cz + halfW + 1, PALETTE.wharfStoneDark);
  g.box(cx - halfW, y0 + 5, cz - halfW, cx + halfW, y1 - 2, cz + halfW, PALETTE.wharfStoneMid);
  g.box(cx - halfW - 1, y1 - 2, cz - halfW - 1, cx + halfW + 1, y1, cz + halfW + 1, PALETTE.wharfStoneLight);
}

function buildPilotLantern(g, cx, cy, cz) {
  g.box(cx, cy + 5, cz, cx, cy + 8, cz, PALETTE.ironDark, 'metal');
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 4, cz + 2, PALETTE.brassTrim, 'metal');
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, PALETTE.brassTrim, 'metal');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(cx + dx, cy - 1, cz + dz, cx + dx, cy + 3, cz + dz, PALETTE.ironDark, 'metal');
    }
  }
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 3, cz + 1, PALETTE.lampPilotCyan, 'emissive_lamp');
}

function carveMullionedWindowZ(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clear(wx - halfW, wy - halfH, wz - 4, wx + halfW, wy + halfH, wz + 4);
  g.box(wx - halfW - 2, wy - halfH - 2, wz - 3, wx + halfW + 2, wy - halfH - 1, wz + 3, PALETTE.timberDark);
  g.box(wx - halfW - 3, wy - halfH - 3, wz + outDir * 2, wx + halfW + 3, wy - halfH - 2, wz + outDir * 5, PALETTE.wharfStoneLight);
  g.box(wx - halfW - 2, wy + halfH + 1, wz - 3, wx + halfW + 2, wy + halfH + 3, wz + 3, PALETTE.timberDark);
  g.box(wx - halfW - 3, wy + halfH + 2, wz + outDir * 2, wx + halfW + 3, wy + halfH + 4, wz + outDir * 4, PALETTE.timberMid);
  g.box(wx - halfW - 2, wy - halfH, wz - 3, wx - halfW - 1, wy + halfH, wz + 3, PALETTE.timberDark);
  g.box(wx + halfW + 1, wy - halfH, wz - 3, wx + halfW + 2, wy + halfH, wz + 3, PALETTE.timberDark);
  g.box(wx, wy - halfH, wz - 1, wx, wy + halfH, wz + 1, PALETTE.timberMid);
  g.box(wx - halfW, wy, wz - 1, wx + halfW, wy, wz + 1, PALETTE.timberMid);

  paneRecords.push({
    x: wx,
    y: wy,
    z: wz - outDir * 2,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: 0,
    tint: 0xc8e4ec,
  });
}

function carveMullionedWindowX(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clear(wx - 4, wy - halfH, wz - halfW, wx + 4, wy + halfH, wz + halfW);
  g.box(wx - 3, wy - halfH - 2, wz - halfW - 2, wx + 3, wy - halfH - 1, wz + halfW + 2, PALETTE.timberDark);
  g.box(wx + outDir * 2, wy - halfH - 3, wz - halfW - 3, wx + outDir * 5, wy - halfH - 2, wz + halfW + 3, PALETTE.wharfStoneLight);
  g.box(wx - 3, wy + halfH + 1, wz - halfW - 2, wx + 3, wy + halfH + 3, wz + halfW + 2, PALETTE.timberDark);
  g.box(wx + outDir * 2, wy + halfH + 2, wz - halfW - 3, wx + outDir * 4, wy + halfH + 4, wz + halfW + 3, PALETTE.timberMid);
  g.box(wx - 3, wy - halfH, wz - halfW - 2, wx + 3, wy + halfH, wz - halfW - 1, PALETTE.timberDark);
  g.box(wx - 3, wy - halfH, wz + halfW + 1, wx + 3, wy + halfH, wz + halfW + 2, PALETTE.timberDark);
  g.box(wx - 1, wy - halfH, wz, wx + 1, wy + halfH, wz, PALETTE.timberMid);
  g.box(wx - 1, wy, wz - halfW, wx + 1, wy, wz + halfW, PALETTE.timberMid);

  paneRecords.push({
    x: wx - outDir * 2,
    y: wy,
    z: wz,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: Math.PI * 0.5,
    tint: 0xc8e4ec,
  });
}


export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'darkriver_skiff_mooring_berth',
    closedShell: true,
    initialMass: 0,
    capacityL: 600,
    spillRimY: 0.375,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'mooring_berth_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: 0.375, z: 3.6 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 1.5,
      }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'south_wharfhouse_slip',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.2 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.8 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.4 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'skiff_wharfhouse',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'wharfhouse_mooring_station',
      kind: 'station',
      domain: 'darkriver_wharf',
      socket: 'south_wharfhouse_slip',
      at: Object.freeze([0, 0, 3.8]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.44,8.07,10.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,-0.4],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"wharfhouse_cargo_hall","floorId":0,"floorY":0,"ceiling":3.2,"kind":"wharfhouse","x":0,"z":-0.4,"hx":3.3,"hz":2.8}],"connectors":[],"targets":[{"id":"target_wharfhouse","kind":"mooring","at":[0,0,-0.4]}],"parts":[{"id":"finish_trim","roomId":"wharfhouse_cargo_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"wharfhouse_cargo_hall","floorId":0,"floorY":0,"ceiling":3.2,"kind":"wharfhouse","x":-1.5145,"z":-0.4,"hx":1.7855,"hz":2.8},{"roomId":"wharfhouse_cargo_hall_alcove","floorId":0,"floorY":0,"ceiling":3.2,"kind":"alcove","x":1.9105,"z":-0.4,"hx":1.3895,"hz":2.8}],"connectors":[{"id":"door_alt_wharfhouse_cargo_hall_alcove","kind":"doorway","from":"wharfhouse_cargo_hall","to":"wharfhouse_cargo_hall_alcove","points":[[-0.4432,0,-0.4],[1.0768,0,-0.4]]}],"targets":[{"id":"target_wharfhouse","kind":"mooring","at":[-1.5145,0,-0.4]},{"id":"wharfhouse_cargo_hall_alcove_target","kind":"room","at":[1.9105,0,-0.4]}],"parts":[{"id":"finish_trim","roomId":"wharfhouse_cargo_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel) === 1;
  const g = grid(W, H, D, VS);
  const _fnMats = new WeakMap([
    [PALETTE.wharfStoneDark, 'ashlar'],
    [PALETTE.wharfStoneMid, 'ashlar'],
    [PALETTE.wharfStoneLight, 'ashlar'],
    [PALETTE.timberDark, 'timber'],
    [PALETTE.timberMid, 'timber'],
    [PALETTE.timberWarm, 'timber'],
    [PALETTE.plankDeck, 'timber'],
    [PALETTE.skiffWood, 'timber'],
    [PALETTE.slateDark, 'tile'],
    [PALETTE.slateMid, 'tile'],
    [PALETTE.ironDark, 'forged_metal'],
    [PALETTE.brassTrim, 'brass'],
    [PALETTE.ropeHemp, 'fabric'],
  ]);
  const _resolveMat = (color, mat) => {
    if (mat !== undefined && mat !== 1 && mat !== 'matte' && mat !== 'canonical_pbr') return mat;
    if (typeof color === 'function') return _fnMats.get(color) ?? 'ashlar';
    return 'ashlar';
  };
  const _origSet = g.set.bind(g);
  const _origBox = g.box.bind(g);
  g.set = (x, y, z, color, mat) => _origSet(x, y, z, color, _resolveMat(color, mat));
  g.box = (x0, y0, z0, x1, y1, z1, color, mat) => _origBox(x0, y0, z0, x1, y1, z1, color, _resolveMat(color, mat));
  const paneRecords = [];
  const clothRecords = [];

  // 1. Deepwell Cut-Stone Breakwater Pier & Boarding Quay (100% grounded down to gy = 0)
  const QUAY_Z1 = D_WALL + 24;
  g.box(A - 4, 0, C - 4, B + 4, GRADE, QUAY_Z1, PALETTE.wharfStoneDark);
  g.box(A - 3, GRADE + 1, C - 3, B + 3, FLOOR_Y - 1, D_WALL + 3, PALETTE.wharfStoneMid);
  g.box(A - 5, FLOOR_Y - 2, C - 5, B + 5, FLOOR_Y, D_WALL + 5, PALETTE.wharfStoneLight);
  // Right-front boarding quay apron grounded to gy = 0
  g.box(MID_X - 8, 0, D_WALL + 2, B + 2, FLOOR_Y, QUAY_Z1, PALETTE.wharfStoneMid);
  g.box(MID_X - 9, FLOOR_Y - 1, D_WALL + 2, B + 3, FLOOR_Y, QUAY_Z1 + 1, PALETTE.wharfStoneLight);
  // Flanking stone piers around left-front skiff mooring slip
  g.box(A - 3, 0, D_WALL + 2, BERTH_X0 + 2, FLOOR_Y, QUAY_Z1, PALETTE.wharfStoneMid);
  g.box(BERTH_X1 - 2, 0, D_WALL + 2, MID_X - 6, FLOOR_Y, QUAY_Z1, PALETTE.wharfStoneMid);

  // Carve Hollow Dry-Masonry Skiff Mooring Slip (ZERO static water voxels!)
  g.clear(BERTH_X0 + 2, 10, D_WALL - 8, BERTH_X1 - 2, FLOOR_Y + 2, QUAY_Z1 + 2);
  // Stepped boarding stone stairs descending along inner right quay edge of slip
  for (let s = 0; s < 4; s++) {
    const sy = FLOOR_Y - 2 - s * 2;
    g.box(BERTH_X1 - 5, 10, D_WALL + 4 + s * 4, BERTH_X1 - 2, sy, D_WALL + 8 + s * 4, PALETTE.wharfStoneLight);
  }
  // Flat-Bottomed Wooden Skiff Resting on Dry Mooring Cradle inside Slip
  const SK_Z0 = D_WALL - 2;
  const SK_Z1 = QUAY_Z1 - 4;
  g.box(BERTH_CX - 7, 10, SK_Z0 + 2, BERTH_CX + 7, 12, SK_Z1 - 2, PALETTE.timberDark);
  g.box(BERTH_CX - 9, 12, SK_Z0, BERTH_CX + 9, 13, SK_Z1, PALETTE.skiffWood);
  g.box(BERTH_CX - 10, 13, SK_Z0 + 2, BERTH_CX - 9, 17, SK_Z1 - 2, PALETTE.skiffWood);
  g.box(BERTH_CX + 9, 13, SK_Z0 + 2, BERTH_CX + 10, 17, SK_Z1 - 2, PALETTE.skiffWood);
  g.box(BERTH_CX - 9, 13, SK_Z0, BERTH_CX + 9, 17, SK_Z0 + 1, PALETTE.skiffWood);
  g.box(BERTH_CX - 9, 13, SK_Z1 - 1, BERTH_CX + 9, 17, SK_Z1, PALETTE.skiffWood);
  // Skiff rowing thwarts
  g.box(BERTH_CX - 9, 15, SK_Z0 + 8, BERTH_CX + 9, 16, SK_Z0 + 10, PALETTE.timberWarm);
  g.box(BERTH_CX - 9, 15, SK_Z1 - 10, BERTH_CX + 9, 16, SK_Z1 - 8, PALETTE.timberWarm);

  // Cast-iron Mooring Bollards along quay edge
  for (const [bx, bz] of [
    [BERTH_X0 - 1, QUAY_Z1 - 4],
    [BERTH_X1 + 1, QUAY_Z1 - 4],
    [MID_X + 16, QUAY_Z1 - 3],
    [B - 14, QUAY_Z1 - 3],
  ]) {
    g.box(bx - 2, FLOOR_Y + 1, bz - 2, bx + 2, FLOOR_Y + 6, bz + 2, PALETTE.ironDark, 'metal');
    g.box(bx - 3, FLOOR_Y + 5, bz - 3, bx + 3, FLOOR_Y + 7, bz + 3, PALETTE.ironDark, 'metal');
  }

  // Interior timber plank deck (avoiding mooring slip cutout)
  g.box(A + 2, FLOOR_Y - 1, C + 2, B - 2, FLOOR_Y, D_WALL - 10, PALETTE.plankDeck);
  g.box(MID_X - 8, FLOOR_Y - 1, D_WALL - 10, B - 2, FLOOR_Y, D_WALL - 2, PALETTE.plankDeck);

  // 2. Front Quay Pavilion Posts, Grounded Timber Pile Footings & Cantilever Davit Beacon Pole
  for (const px of [A + 4, BERTH_X0 - 2, BERTH_X1 + 2, MID_X + 22, B - 4]) {
    buildWharfPier(g, px, QUAY_Z1 - 2, 0, FLOOR_Y, 3);
    g.box(px - 2, FLOOR_Y, QUAY_Z1 - 3, px + 2, PLATE - 4, QUAY_Z1, PALETTE.timberDark);
    for (let k = 0; k < 10; k++) {
      g.box(px - 1, PLATE - 16 + k, QUAY_Z1 - 3 - k, px + 1, PLATE - 14 + k, QUAY_Z1 - 1 - k, PALETTE.timberMid);
    }
  }
  g.box(A + 1, PLATE - 6, QUAY_Z1 - 4, B - 1, PLATE - 2, QUAY_Z1 + 1, PALETTE.timberDark);

  // Cantilevered Davit & Beacon Lamp Arm projecting forward from quay corner over river approach
  const DAV_X = BERTH_X1 + 2;
  g.box(DAV_X - 1, PLATE - 10, QUAY_Z1, DAV_X + 1, PLATE - 7, QUAY_Z1 + 12, PALETTE.timberDark);
  g.box(DAV_X - 1, PLATE - 18, QUAY_Z1 + 2, DAV_X + 1, PLATE - 10, QUAY_Z1 + 4, PALETTE.timberMid);
  buildPilotLantern(g, DAV_X, PLATE - 16, QUAY_Z1 + 11);

  // 3. Land-Side Stone Ferryman House & Heavy-Timber Framing Walls (FLOOR_Y..PLATE)
  const STONE_H = FLOOR_Y + 20;
  g.box(A, FLOOR_Y, C, B, STONE_H, C + 3, PALETTE.wharfStoneMid);
  g.box(A, FLOOR_Y, D_WALL - 3, B, STONE_H, D_WALL, PALETTE.wharfStoneMid);
  g.box(A, FLOOR_Y, C, A + 3, STONE_H, D_WALL, PALETTE.wharfStoneMid);
  g.box(B - 3, FLOOR_Y, C, B, STONE_H, D_WALL, PALETTE.wharfStoneMid);

  g.box(A, STONE_H + 1, C, B, PLATE, C + 3, PALETTE.timberMid);
  g.box(A, STONE_H + 1, D_WALL - 3, B, PLATE, D_WALL, PALETTE.timberMid);
  g.box(A, STONE_H + 1, C, A + 3, PLATE, D_WALL, PALETTE.timberMid);
  g.box(B - 3, STONE_H + 1, C, B, PLATE, D_WALL, PALETTE.timberMid);

  for (const [bandY, bandCol] of [
    [STONE_H - 1, PALETTE.wharfStoneLight],
    [MID_Y + 1, PALETTE.timberDark],
    [PLATE - 2, PALETTE.timberDark],
  ]) {
    g.box(A - 2, bandY, C - 2, B + 2, bandY + 2, C + 2, bandCol);
    g.box(A - 2, bandY, D_WALL - 2, B + 2, bandY + 2, D_WALL + 2, bandCol);
    g.box(A - 2, bandY, C - 2, A + 2, bandY + 2, D_WALL + 2, bandCol);
    g.box(B - 2, bandY, C - 2, B + 2, bandY + 2, D_WALL + 2, bandCol);
  }

  for (const px of [A + 20, BERTH_X0 - 4, BERTH_X1 + 4, MID_X + 12, B - 38, B - 18]) {
    g.box(px - 2, FLOOR_Y, C - 3, px + 2, PLATE, C + 1, PALETTE.timberDark);
    g.box(px - 2, FLOOR_Y, D_WALL - 1, px + 2, PLATE, D_WALL + 3, PALETTE.timberDark);
  }
  for (const pz of [C + 20, C + 44, MID_Z, D_WALL - 44, D_WALL - 20]) {
    g.box(A - 3, FLOOR_Y, pz - 2, A + 1, PLATE, pz + 2, PALETTE.timberDark);
    g.box(B - 1, FLOOR_Y, pz - 2, B + 3, PLATE, pz + 2, PALETTE.timberDark);
  }
  for (const [cx, cz] of [
    [A, C],
    [B, C],
    [A, D_WALL],
    [B, D_WALL],
  ]) {
    buildWharfPier(g, cx, cz, 0, FLOOR_Y + 5, 6);
    g.box(cx - 4, FLOOR_Y + 5, cz - 4, cx + 4, PLATE + 2, cz + 4, PALETTE.timberDark);
    for (const ry of [STONE_H, MID_Y + 1, PLATE - 8]) {
      g.box(cx - 5, ry, cz - 5, cx + 5, ry + 2, cz + 5, PALETTE.ironDark, 'metal');
    }
  }

  // 4. Front Arched Wharf Boarding Entrance using wallFrame + steppedPier + archRing
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const DOOR_CX = MID_X + 18;
  const DOOR_HW = 10;
  const DOOR_SPRING = FLOOR_Y + 26;
  const DOOR_TOP = DOOR_SPRING + DOOR_HW;
  g.clear(DOOR_CX - DOOR_HW, FLOOR_Y + 1, D_WALL - 5, DOOR_CX + DOOR_HW, DOOR_TOP, D_WALL + 5);
  steppedPier(frontStamp, {
    center: DOOR_CX - DOOR_HW - 2,
    base: FLOOR_Y,
    spring: DOOR_SPRING,
    half: 2,
    stone: PALETTE.wharfStoneMid,
    trim: PALETTE.wharfStoneLight,
  });
  steppedPier(frontStamp, {
    center: DOOR_CX + DOOR_HW + 2,
    base: FLOOR_Y,
    spring: DOOR_SPRING,
    half: 2,
    stone: PALETTE.wharfStoneMid,
    trim: PALETTE.wharfStoneLight,
  });
  archRing(frontStamp, {
    center: DOOR_CX,
    spring: DOOR_SPRING,
    radius: DOOR_HW,
    thickness: 4,
    depth: 4,
    stone: PALETTE.wharfStoneLight,
    joint: PALETTE.wharfStoneDark,
    key: PALETTE.brassTrim,
  });
  // Open archway over skiff berth nose
  g.clear(BERTH_CX - 12, FLOOR_Y + 1, D_WALL - 5, BERTH_CX + 12, FLOOR_Y + 34, D_WALL + 5);

  // 5. Mullioned Pass-Through Real Glass Windows on All 4 Facades (20 glassPanes)
  // Front facade (5 windows)
  carveMullionedWindowZ(g, BERTH_CX - 10, PLATE - 15, D_WALL, 5, 6, 1, paneRecords);
  carveMullionedWindowZ(g, BERTH_CX + 10, PLATE - 15, D_WALL, 5, 6, 1, paneRecords);
  carveMullionedWindowZ(g, B - 24, FLOOR_Y + 25, D_WALL, 6, 8, 1, paneRecords);
  carveMullionedWindowZ(g, B - 24, PLATE - 15, D_WALL, 5, 6, 1, paneRecords);
  carveMullionedWindowZ(g, DOOR_CX, PLATE - 12, D_WALL, 6, 5, 1, paneRecords);
  // Rear facade (5 windows)
  carveMullionedWindowZ(g, A + 28, FLOOR_Y + 25, C, 6, 8, -1, paneRecords);
  carveMullionedWindowZ(g, MID_X, FLOOR_Y + 25, C, 7, 8, -1, paneRecords);
  carveMullionedWindowZ(g, B - 28, FLOOR_Y + 25, C, 6, 8, -1, paneRecords);
  carveMullionedWindowZ(g, A + 28, PLATE - 15, C, 5, 6, -1, paneRecords);
  carveMullionedWindowZ(g, B - 28, PLATE - 15, C, 5, 6, -1, paneRecords);
  // Left facade (5 windows)
  carveMullionedWindowX(g, A, FLOOR_Y + 25, C + 32, 6, 8, -1, paneRecords);
  carveMullionedWindowX(g, A, FLOOR_Y + 25, MID_Z + 12, 6, 8, -1, paneRecords);
  carveMullionedWindowX(g, A, FLOOR_Y + 25, D_WALL - 32, 5, 8, -1, paneRecords);
  carveMullionedWindowX(g, A, PLATE - 15, C + 32, 5, 6, -1, paneRecords);
  carveMullionedWindowX(g, A, PLATE - 15, D_WALL - 32, 5, 6, -1, paneRecords);
  // Right facade (5 windows)
  carveMullionedWindowX(g, B, FLOOR_Y + 25, C + 32, 6, 8, 1, paneRecords);
  carveMullionedWindowX(g, B, FLOOR_Y + 25, MID_Z + 12, 6, 8, 1, paneRecords);
  carveMullionedWindowX(g, B, FLOOR_Y + 25, D_WALL - 32, 5, 8, 1, paneRecords);
  carveMullionedWindowX(g, B, PLATE - 15, C + 32, 5, 6, 1, paneRecords);
  carveMullionedWindowX(g, B, PLATE - 15, D_WALL - 32, 5, 6, 1, paneRecords);

  // 6. Double-Pitched Dark Slate-Shingle Roof with Deep Riverside Overhang
  const ROOF_Z0 = C - 10;
  const ROOF_Z1 = QUAY_Z1 + 6;
  const HALF_SPAN = Math.floor((B - A) * 0.5) + 12;
  const ROOF_STEPS = 40;

  for (let rz = ROOF_Z0 + 2; rz <= ROOF_Z1 - 2; rz += 8) {
    g.box(A - 12, PLATE - 3, rz - 1, A + 2, PLATE, rz + 1, PALETTE.timberDark);
    g.box(B - 2, PLATE - 3, rz - 1, B + 12, PLATE, rz + 1, PALETTE.timberDark);
    if (rz >= C && rz <= D_WALL) {
      for (let k = 0; k < 6; k++) {
        g.box(A - 8 + k, PLATE - 9 + k, rz, A - 6 + k, PLATE - 8 + k, rz, PALETTE.timberMid);
        g.box(B + 6 - k, PLATE - 9 + k, rz, B + 8 - k, PLATE - 8 + k, rz, PALETTE.timberMid);
      }
    }
  }
  for (let step = 0; step <= ROOF_STEPS; step++) {
    const ry = PLATE + step;
    const inset = Math.round((step / ROOF_STEPS) * HALF_SPAN);
    const xL = MID_X - HALF_SPAN + inset;
    const xR = MID_X + HALF_SPAN - inset;
    const slateCol = step % 3 === 0 ? PALETTE.slateDark : PALETTE.slateMid;
    g.box(xL, ry, ROOF_Z0, Math.min(xL + 4, MID_X), ry + 1, ROOF_Z1, slateCol);
    g.box(Math.max(xR - 4, MID_X), ry, ROOF_Z0, xR, ry + 1, ROOF_Z1, slateCol);
    g.box(xL - 1, ry, ROOF_Z0, Math.min(xL + 3, MID_X), ry + 2, ROOF_Z0 + 2, PALETTE.timberDark);
    g.box(Math.max(xR - 3, MID_X), ry, ROOF_Z0, xR + 1, ry + 2, ROOF_Z0 + 2, PALETTE.timberDark);
    g.box(xL - 1, ry, ROOF_Z1 - 2, Math.min(xL + 3, MID_X), ry + 2, ROOF_Z1, PALETTE.timberDark);
    g.box(Math.max(xR - 3, MID_X), ry, ROOF_Z1 - 2, xR + 1, ry + 2, ROOF_Z1, PALETTE.timberDark);
    if (xL + 4 < xR - 4) {
      const gxL = Math.max(A + 1, xL + 3);
      const gxR = Math.min(B - 1, xR - 3);
      if (gxL <= gxR) {
        g.box(gxL, ry, C, gxR, ry, C + 3, PALETTE.timberWarm);
        g.box(gxL, ry, D_WALL - 3, gxR, ry, D_WALL, PALETTE.timberWarm);
      }
    }
  }
  const RIDGE_Y = PLATE + ROOF_STEPS;
  g.box(MID_X - 3, RIDGE_Y - 1, ROOF_Z0 - 2, MID_X + 3, RIDGE_Y + 3, ROOF_Z1 + 2, PALETTE.slateDark);

  // Front & Rear Gable Triangle 3D Relief: stepped timber king-post truss, collar-tie & louver vent
  for (const [gzWall, gzOut] of [[C, -1], [D_WALL, 1]]) {
    const zFace0 = Math.min(gzWall + gzOut, gzWall + gzOut * 2);
    const zFace1 = Math.max(gzWall + gzOut, gzWall + gzOut * 2);
    // Tie beam across base of gable & horizontal collar-tie beam
    g.box(A + 2, PLATE, zFace0, B - 2, PLATE + 3, zFace1, PALETTE.timberDark);
    g.box(MID_X - 36, PLATE + 19, zFace0, MID_X + 36, PLATE + 21, zFace1, PALETTE.timberDark);
    // Central vertical king post + flanking queen posts
    g.box(MID_X - 2, PLATE + 3, zFace0, MID_X + 2, RIDGE_Y - 2, zFace1, PALETTE.timberDark);
    for (const qx of [MID_X - 22, MID_X + 22]) {
      g.box(qx - 1, PLATE + 3, zFace0, qx + 1, PLATE + 19, zFace1, PALETTE.timberDark);
    }
    // Diagonal principal struts from tie beam to collar-tie / king post
    for (let k = 0; k <= 16; k++) {
      const sy = PLATE + 3 + k;
      const dxLo = 38 - Math.round((k / 16) * 16);
      g.box(MID_X - dxLo - 1, sy, zFace0, MID_X - dxLo + 1, sy, zFace1, PALETTE.timberMid);
      g.box(MID_X + dxLo - 1, sy, zFace0, MID_X + dxLo + 1, sy, zFace1, PALETTE.timberMid);
    }
    for (let k = 0; k <= 14; k++) {
      const sy = PLATE + 21 + k;
      const dxHi = Math.max(2, 18 - Math.round((k / 14) * 15));
      g.box(MID_X - dxHi - 1, sy, zFace0, MID_X - dxHi + 1, sy, zFace1, PALETTE.timberMid);
      g.box(MID_X + dxHi - 1, sy, zFace0, MID_X + dxHi + 1, sy, zFace1, PALETTE.timberMid);
    }
    // Stepped gable louver vent frame & slats recessed into center
    const lvZ0 = Math.min(gzWall, gzWall + gzOut);
    const lvZ1 = Math.max(gzWall, gzWall + gzOut);
    g.box(MID_X - 10, PLATE + 6, zFace0, MID_X + 10, PLATE + 17, zFace1, PALETTE.timberDark);
    g.clear(MID_X - 8, PLATE + 8, lvZ0, MID_X + 8, PLATE + 15, lvZ1);
    for (let ly = PLATE + 9; ly <= PLATE + 14; ly += 2) {
      g.box(MID_X - 8, ly, lvZ0, MID_X + 8, ly, lvZ1, PALETTE.slateDark);
    }
    // Iron truss apex gusset plate
    g.box(MID_X - 3, RIDGE_Y - 6, zFace0, MID_X + 3, RIDGE_Y - 3, zFace1, PALETTE.ironDark, 'metal');
  }

  // Front & rear brass pilot beacon finials on roof ridge
  for (const fz of [ROOF_Z0 + 2, ROOF_Z1 - 2]) {
    g.box(MID_X - 1, RIDGE_Y + 3, fz - 1, MID_X + 1, RIDGE_Y + 10, fz + 1, PALETTE.brassTrim, 'metal');
    g.box(MID_X - 2, RIDGE_Y + 10, fz - 2, MID_X + 2, RIDGE_Y + 14, fz + 2, PALETTE.lampPilotCyan, 'emissive_lamp');
  }

  // 7. Interior Ferryman & Ticket Room Furnishings: Ferry Counter, Oar Rack & Lifesaving Rope Coils
  for (const bz of [C + 28, MID_Z, D_WALL - 28]) {
    g.box(A + 4, PLATE - 5, bz - 2, B - 4, PLATE - 1, bz + 2, PALETTE.timberDark);
  }
  // Ferry Ticket & Ledger Counter on right side
  const CX0 = MID_X + 16;
  const CX1 = B - 12;
  const CZ0 = MID_Z - 12;
  const CZ1 = MID_Z + 4;
  g.box(CX0, FLOOR_Y + 1, CZ0, CX1, FLOOR_Y + 14, CZ1, PALETTE.timberDark);
  g.box(CX0 - 1, FLOOR_Y + 14, CZ0 - 1, CX1 + 1, FLOOR_Y + 16, CZ1 + 1, PALETTE.timberWarm);
  g.box(CX0 + 6, FLOOR_Y + 17, CZ0 + 4, CX0 + 14, FLOOR_Y + 20, CZ0 + 10, PALETTE.brassTrim, 'metal');

  // Interior Oar Rack along left wall
  const ORX = A + 8;
  const ORZ0 = C + 20;
  const ORZ1 = MID_Z + 12;
  g.box(ORX, FLOOR_Y + 1, ORZ0, ORX + 3, FLOOR_Y + 22, ORZ0 + 2, PALETTE.timberDark);
  g.box(ORX, FLOOR_Y + 1, ORZ1 - 2, ORX + 3, FLOOR_Y + 22, ORZ1, PALETTE.timberDark);
  g.box(ORX, FLOOR_Y + 16, ORZ0, ORX + 3, FLOOR_Y + 18, ORZ1, PALETTE.timberMid);
  for (let oz = ORZ0 + 5; oz <= ORZ1 - 5; oz += 6) {
    g.box(ORX + 3, FLOOR_Y + 1, oz, ORX + 4, FLOOR_Y + 24, oz + 1, PALETTE.skiffWood);
    g.box(ORX + 3, FLOOR_Y + 19, oz - 1, ORX + 4, FLOOR_Y + 25, oz + 2, PALETTE.timberWarm);
  }

  // Coiled Lifesaving Ropes & Provision Crates along rear interior wall
  for (const [rx, rz] of [
    [MID_X - 18, C + 12],
    [MID_X - 4, C + 12],
    [MID_X + 12, C + 12],
  ]) {
    g.box(rx - 4, FLOOR_Y + 1, rz - 4, rx + 4, FLOOR_Y + 7, rz + 4, PALETTE.ropeHemp);
    g.clear(rx - 2, FLOOR_Y + 2, rz - 2, rx + 2, FLOOR_Y + 7, rz + 2);
  }

  // 8. Cyan-Blue Pilot Lanterns (emissive_lamp)
  for (const [lx, lz] of [
    [BERTH_CX, C + 36],
    [MID_X + 26, C + 36],
    [BERTH_CX, D_WALL - 32],
    [MID_X + 26, D_WALL - 32],
  ]) {
    buildPilotLantern(g, lx, PLATE - 14, lz);
  }
  buildPilotLantern(g, BERTH_X0 - 4, PLATE - 15, QUAY_Z1 + 1);
  buildPilotLantern(g, B - 16, PLATE - 15, QUAY_Z1 + 1);

  // 9. Waxed-Oilcloth Fog-Shield Curtains & Dark-River Pilot Flags (14 clothParts, all pin: 'top')
  // Shifted inward flush beneath the porch eave beam strictly inside the corner posts
  for (const cx of [BERTH_X0 + 10, BERTH_X1 - 10, MID_X + 10, B - 24]) {
    clothRecords.push({
      x: cx,
      y: PLATE - 18,
      z: QUAY_Z1 - 2,
      w: 0.95,
      h: 1.50,
      tint: PALETTE.oilclothFog,
    });
  }
  // Widened clear of the arched front doorway opening (DOOR_CX +/- 21 vs DOOR_HW = 10)
  clothRecords.push({ x: DOOR_CX - 21, y: DOOR_SPRING - 2, z: D_WALL + 4, w: 0.72, h: 1.65, tint: PALETTE.oilclothTan });
  clothRecords.push({ x: DOOR_CX + 21, y: DOOR_SPRING - 2, z: D_WALL + 4, w: 0.72, h: 1.65, tint: PALETTE.oilclothTan });
  for (const [bx, bz, col] of [
    [A - 6, C + 12, PALETTE.pilotCyan],
    [B + 6, C + 12, PALETTE.pilotGold],
    [A - 6, D_WALL - 12, PALETTE.pilotGold],
    [B + 6, D_WALL - 12, PALETTE.pilotCyan],
  ]) {
    g.box(bx - 1, PLATE - 8, bz - 1, bx + 1, PLATE - 7, bz + 1, PALETTE.ironDark, 'metal');
    clothRecords.push({
      x: bx,
      y: PLATE - 20,
      z: bz,
      w: 0.75,
      h: 1.85,
      tint: col,
    });
  }
  clothRecords.push({ x: A - 6, y: PLATE - 18, z: MID_Z, w: 0.78, h: 1.6, tint: PALETTE.oilclothFog });
  clothRecords.push({ x: B + 6, y: PLATE - 18, z: MID_Z, w: 0.78, h: 1.6, tint: PALETTE.oilclothFog });
  clothRecords.push({ x: MID_X - 24, y: PLATE - 18, z: C - 5, w: 0.82, h: 1.6, tint: PALETTE.pilotCyan });
  clothRecords.push({ x: MID_X + 24, y: PLATE - 18, z: C - 5, w: 0.82, h: 1.6, tint: PALETTE.pilotGold });
  // Physical forged-iron mounting brackets directly along each cloth part top pin edge
  for (const b of clothRecords) {
    const topY = Math.round(b.y + (b.h * 0.5) / VS);
    const halfW = Math.max(2, Math.round((b.w * 0.5) / VS));
    g.box(b.x - halfW, topY, b.z, b.x + halfW, topY, b.z, PALETTE.ironDark, 'metal');
    for (const t of [-0.4, 0, 0.4]) {
      const rx = Math.round(b.x + t * (b.w / VS));
      g.box(rx, topY, b.z - 1, rx, topY + 1, b.z + 1, PALETTE.ironDark, 'metal');
    }
    if (b.x <= A) g.box(b.x, topY, b.z, A + 1, topY, b.z, PALETTE.ironDark, 'metal');
    else if (b.x >= B) g.box(B - 1, topY, b.z, b.x, topY, b.z, PALETTE.ironDark, 'metal');
    if (b.z >= D_WALL) g.box(b.x, topY, D_WALL - 1, b.x, topY, b.z, PALETTE.ironDark, 'metal');
    else if (b.z <= C) g.box(b.x, topY, b.z, b.x, topY, C + 1, PALETTE.ironDark, 'metal');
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
        phase: idx * 0.52,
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
    skirtStyle: 'cut_stone_breakwater_pier_and_dry_mooring_slip',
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
  handle.fluidContainers = fluidContainers;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  handle.kineticMetadata = Object.freeze({
    davitBeaconArm: 'static_cantilevered_davit_and_lamp',
    mooringBollards: 4,
  });

  return shiftHandleY(handle, MIN_Y);
}

const _ROOMKIT_FLOORS = Object.freeze([0]);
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
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
