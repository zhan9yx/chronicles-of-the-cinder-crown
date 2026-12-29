import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_enc_lost_miner_stonehut';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 196;
const H = 160;
const D = 184;

const A = 32;
const B = 164;
const C = 32;
const D_WALL = 148;
const MID_X = 98;
const MID_Z = 90;

const FLOOR_Y = 20;
const MID_Y = 54;
const PLATE = 88;

const HEARTH_CX = A + 22;
const HEARTH_CZ = C + 4;

const qPaint = (kind, hex, step = 2) => {
  const fn = paint(kind, hex);
  return (x, y, z) => fn(x - (x % step), y - (y % step), z - (z % step));
};

const PALETTE = Object.freeze({
  rubbleDark: qPaint('ashlar', 0x42403d, 12),
  rubbleMid: qPaint('ashlar', 0x5e5b56, 12),
  rubbleLight: qPaint('ashlar', 0x7d7972, 12),
  rubbleTrim: qPaint('ashlar', 0x99948b, 6),
  pitWoodDark: qPaint('timber', 0x3d2b1e, 6),
  pitWoodMid: qPaint('timber', 0x5e432e, 12),
  pitWoodWarm: qPaint('timber', 0x805c3f, 6),
  plankPatch: qPaint('timber', 0x78593c, 12),
  slatePatch: qPaint('tile', 0x39434d, 12),
  ironRust: qPaint('metal', 0x4d342a, 4),
  ironDark: qPaint('metal', 0x26292e, 4),
  oreCopper: paint('metal', 0xb07340),
  oreQuartz: paint('glaze', 0xd9d2c5),
  canvasWorn: 0x968970,
  canvasFaded: 0x6e6452,
  markerOchre: 0xc98c32,
  markerRust: 0x993e2b,
  bedBlanket: paint('silk', 0x5c4f44),
  journalPage: paint('plaster', 0xe0d5bc),
  lampStorm: 0xffc663,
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
  shortName: 'lost_miner_stonehut',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  facilities: Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'lost_miner_stone_hearth',
        roomId: 'lost_miner_stonehut_room',
        gridCenter: Object.freeze([HEARTH_CX, FLOOR_Y + 6, HEARTH_CZ]),
        hasThroughFlue: true,
        flueTopGridY: 148,
      }),
    ]),
  }),
  style: 'deepwell_secret_lost_miner_rubble_stonehut',
  features: Object.freeze([
    'rubble_masonry_plinth_chimney_base_and_porch_steps_grounded_to_gy0',
    'rough_stone_walls_with_salvaged_adit_timber_reinforcement_braces',
    'abandoned_minecart_rail_stub_pickaxe_rack_and_firewood_lean_to',
    'patched_plank_and_slate_hybrid_pitched_roof',
    'projecting_stone_chimney_with_empty_firebox_and_true_through_flue',
    'worn_canvas_door_curtains_and_miner_marker_cloth_strips',
    'mullioned_pass_through_real_glass_windows',
    'dim_yellow_storm_lanterns_plank_bed_ore_crates_and_journal_desk',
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
      id: 'lost_miner_stonehut_room',
      name: 'Lost Miner Stonehut Shelter',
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
  const strideZ = dimX * dimY;
  for (let z = 0; z < dimZ; z++) {
    const zOff = z * strideZ;
    for (let y = 0; y < dimY; y++) {
      const yOff = zOff + y * dimX;
      for (let x = 0; x < dimX; x++) {
        if (cells[yOff + x] !== 0) {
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

function buildRubblePier(g, cx, cz, y0, y1, halfW) {
  g.box(cx - halfW - 1, y0, cz - halfW - 1, cx + halfW + 1, y0 + 5, cz + halfW + 1, PALETTE.rubbleDark, 'stone');
  g.box(cx - halfW, y0 + 5, cz - halfW, cx + halfW, y1 - 2, cz + halfW, PALETTE.rubbleMid, 'stone');
  g.box(cx - halfW - 1, y1 - 2, cz - halfW - 1, cx + halfW + 1, y1, cz + halfW + 1, PALETTE.rubbleLight, 'ashlar');
}

function buildStormLantern(g, cx, cy, cz) {
  g.box(cx, cy + 5, cz, cx, cy + 8, cz, PALETTE.ironDark, 'iron');
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 4, cz + 2, PALETTE.ironRust, 'iron');
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, PALETTE.ironDark, 'iron');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(cx + dx, cy - 1, cz + dz, cx + dx, cy + 3, cz + dz, PALETTE.ironDark, 'iron');
    }
  }
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 3, cz + 1, PALETTE.lampStorm, 'emissive_rune');
}

function carveMullionedWindowZ(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clear(wx - halfW, wy - halfH, wz - 4, wx + halfW, wy + halfH, wz + 4);
  g.box(wx - halfW - 2, wy - halfH - 2, wz - 3, wx + halfW + 2, wy - halfH - 1, wz + 3, PALETTE.pitWoodDark, 'timber');
  g.box(wx - halfW - 3, wy - halfH - 3, wz + outDir * 2, wx + halfW + 3, wy - halfH - 2, wz + outDir * 5, PALETTE.rubbleLight, 'ashlar');
  g.box(wx - halfW - 2, wy + halfH + 1, wz - 3, wx + halfW + 2, wy + halfH + 3, wz + 3, PALETTE.pitWoodDark, 'timber');
  g.box(wx - halfW - 3, wy + halfH + 2, wz + outDir * 2, wx + halfW + 3, wy + halfH + 4, wz + outDir * 4, PALETTE.pitWoodMid, 'timber');
  g.box(wx - halfW - 2, wy - halfH, wz - 3, wx - halfW - 1, wy + halfH, wz + 3, PALETTE.pitWoodDark, 'timber');
  g.box(wx + halfW + 1, wy - halfH, wz - 3, wx + halfW + 2, wy + halfH, wz + 3, PALETTE.pitWoodDark, 'timber');
  g.box(wx, wy - halfH, wz - 1, wx, wy + halfH, wz + 1, PALETTE.pitWoodMid, 'timber');
  g.box(wx - halfW, wy, wz - 1, wx + halfW, wy, wz + 1, PALETTE.pitWoodMid, 'timber');

  paneRecords.push({
    x: wx,
    y: wy,
    z: wz,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: 0,
    tint: 0xd9d4c4,
  });
}

function carveMullionedWindowX(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clear(wx - 4, wy - halfH, wz - halfW, wx + 4, wy + halfH, wz + halfW);
  g.box(wx - 3, wy - halfH - 2, wz - halfW - 2, wx + 3, wy - halfH - 1, wz + halfW + 2, PALETTE.pitWoodDark, 'timber');
  g.box(wx + outDir * 2, wy - halfH - 3, wz - halfW - 3, wx + outDir * 5, wy - halfH - 2, wz + halfW + 3, PALETTE.rubbleLight, 'ashlar');
  g.box(wx - 3, wy + halfH + 1, wz - halfW - 2, wx + 3, wy + halfH + 3, wz + halfW + 2, PALETTE.pitWoodDark, 'timber');
  g.box(wx + outDir * 2, wy + halfH + 2, wz - halfW - 3, wx + outDir * 4, wy + halfH + 4, wz + halfW + 3, PALETTE.pitWoodMid, 'timber');
  g.box(wx - 3, wy - halfH, wz - halfW - 2, wx + 3, wy + halfH, wz - halfW - 1, PALETTE.pitWoodDark, 'timber');
  g.box(wx - 3, wy - halfH, wz + halfW + 1, wx + 3, wy + halfH, wz + halfW + 2, PALETTE.pitWoodDark, 'timber');
  g.box(wx - 1, wy - halfH, wz, wx + 1, wy + halfH, wz, PALETTE.pitWoodMid, 'timber');
  g.box(wx - 1, wy, wz - halfW, wx + 1, wy, wz + halfW, PALETTE.pitWoodMid, 'timber');

  paneRecords.push({
    x: wx,
    y: wy,
    z: wz,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: Math.PI * 0.5,
    tint: 0xd9d4c4,
  });
}


export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'south_miner_stonehut_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.6 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.2 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'miner_stonehut',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'miner_stonehut_station',
      kind: 'station',
      domain: 'deepwell_shelter',
      socket: 'south_miner_stonehut_door',
      at: Object.freeze([0, 0, 3.6]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.25,8.5,10.13],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"lost_miner_stonehut_interior","floorId":0,"floorY":0,"ceiling":3,"kind":"stonehut","x":0,"z":0,"hx":3.2,"hz":2.9}],"connectors":[],"targets":[{"id":"target_miner_hut","kind":"rest","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"lost_miner_stonehut_interior"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"lost_miner_stonehut_interior","floorId":0,"floorY":0,"ceiling":3,"kind":"stonehut","x":-1.4705,"z":0,"hx":1.7295,"hz":2.9},{"roomId":"lost_miner_stonehut_interior_alcove","floorId":0,"floorY":0,"ceiling":3,"kind":"alcove","x":1.8545,"z":0,"hx":1.3455,"hz":2.9}],"connectors":[{"id":"door_alt_lost_miner_stonehut_interior_alcove","kind":"doorway","from":"lost_miner_stonehut_interior","to":"lost_miner_stonehut_interior_alcove","points":[[-0.4328,0,0],[1.0472,0,0]]}],"targets":[{"id":"target_miner_hut","kind":"rest","at":[-1.4705,0,0]},{"id":"lost_miner_stonehut_interior_alcove_target","kind":"room","at":[1.8545,0,0]}],"parts":[{"id":"finish_trim","roomId":"lost_miner_stonehut_interior"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel) === 1;
  const g = grid(W, H, D, VS);
  const paneRecords = [];
  const clothRecords = [];

  // 1. Rubble-Masonry Plinth & Grounded Embankment (100% solid down to gy = 0)
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, PALETTE.rubbleDark, 'stone');
  g.box(A - 3, GRADE + 1, C - 3, B + 3, FLOOR_Y - 1, D_WALL + 3, PALETTE.rubbleMid, 'stone');
  g.box(A - 5, FLOOR_Y - 2, C - 5, B + 5, FLOOR_Y, D_WALL + 5, PALETTE.rubbleLight, 'ashlar');
  for (let gx = A + 6; gx <= B - 6; gx += 14) {
    g.box(gx - 2, 0, C - 6, gx + 2, FLOOR_Y - 2, C - 4, PALETTE.rubbleMid, 'stone');
    g.box(gx - 2, 0, D_WALL + 4, gx + 2, FLOOR_Y - 2, D_WALL + 6, PALETTE.rubbleMid, 'stone');
  }
  for (let gz = C + 6; gz <= D_WALL - 6; gz += 14) {
    g.box(A - 6, 0, gz - 2, A - 4, FLOOR_Y - 2, gz + 2, PALETTE.rubbleMid, 'stone');
    g.box(B + 4, 0, gz - 2, B + 6, FLOOR_Y - 2, gz + 2, PALETTE.rubbleMid, 'stone');
  }

  // Abandoned Mine-Cart Rail Stub along Right Exterior Flank (grounded rubble bed gy = 0..GRADE + 2)
  g.box(B + 4, 0, C + 10, B + 18, GRADE + 2, D_WALL - 10, PALETTE.rubbleDark, 'stone');
  for (let tz = C + 14; tz <= D_WALL - 14; tz += 8) {
    g.box(B + 6, GRADE + 3, tz - 1, B + 16, GRADE + 3, tz + 1, PALETTE.pitWoodDark, 'timber');
  }
  // Twin rusted iron rails & timber end-bumper
  g.box(B + 8, GRADE + 4, C + 14, B + 9, GRADE + 4, D_WALL - 14, PALETTE.ironRust, 'iron');
  g.box(B + 13, GRADE + 4, C + 14, B + 14, GRADE + 4, D_WALL - 14, PALETTE.ironRust, 'iron');
  g.box(B + 6, GRADE + 3, C + 12, B + 16, GRADE + 10, C + 15, PALETTE.pitWoodMid, 'timber');

  // Interior stone-and-plank floor
  g.box(A + 2, FLOOR_Y - 1, C + 2, B - 2, FLOOR_Y, D_WALL - 2, PALETTE.plankPatch, 'timber');

  // 2. Front Porch, Grounded Stone Steps, Firewood Lean-To & Pickaxe/Shovel Tool Rack
  const PORCH_Z0 = D_WALL + 2;
  const PORCH_Z1 = D_WALL + 22;
  for (const px of [A + 4, A + 36, MID_X - 18, MID_X + 18, B - 36, B - 4]) {
    buildRubblePier(g, px, PORCH_Z1 - 2, 0, FLOOR_Y - 1, 3);
  }
  g.box(A + 2, 0, PORCH_Z0, B - 2, GRADE + 1, PORCH_Z1 - 3, PALETTE.rubbleDark, 'stone');
  g.box(A + 1, FLOOR_Y - 2, PORCH_Z0, B - 1, FLOOR_Y, PORCH_Z1, PALETTE.pitWoodMid, 'timber');
  for (let s = 0; s < 5; s++) {
    const syTop = FLOOR_Y - s * 4;
    const szStart = PORCH_Z1 + 1 + s * 2;
    const szEnd = PORCH_Z1 + 3 + s * 2;
    g.box(MID_X - 15, 0, szStart, MID_X + 15, Math.max(2, syTop), szEnd, s % 2 === 0 ? PALETTE.rubbleMid : PALETTE.rubbleLight, s % 2 === 0 ? 'stone' : 'ashlar');
  }
  for (const px of [A + 4, A + 36, MID_X - 18, MID_X + 18, B - 36, B - 4]) {
    g.box(px - 2, FLOOR_Y, PORCH_Z1 - 3, px + 2, PLATE - 4, PORCH_Z1, PALETTE.pitWoodDark, 'timber');
    for (let k = 0; k < 10; k++) {
      g.box(px - 1, PLATE - 16 + k, PORCH_Z1 - 3 - k, px + 1, PLATE - 14 + k, PORCH_Z1 - 1 - k, PALETTE.pitWoodMid, 'timber');
    }
  }
  g.box(A + 1, PLATE - 6, PORCH_Z1 - 4, B - 1, PLATE - 2, PORCH_Z1 + 1, PALETTE.pitWoodDark, 'timber');

  // Firewood stack sheltered under left side of porch
  for (let row = 0; row < 5; row++) {
    g.box(A + 8, FLOOR_Y + 1 + row * 2, PORCH_Z0 + 3, A + 30, FLOOR_Y + 2 + row * 2, PORCH_Z0 + 13, row % 2 === 0 ? PALETTE.pitWoodDark : PALETTE.pitWoodWarm, 'timber');
  }
  // Pickaxe & Shovel Tool Rack on right side of porch
  const TRX = B - 26;
  const TRZ = PORCH_Z0 + 4;
  g.box(TRX, FLOOR_Y + 1, TRZ, TRX + 2, FLOOR_Y + 18, TRZ + 2, PALETTE.pitWoodDark, 'timber');
  g.box(TRX + 16, FLOOR_Y + 1, TRZ, TRX + 18, FLOOR_Y + 18, TRZ + 2, PALETTE.pitWoodDark, 'timber');
  g.box(TRX, FLOOR_Y + 14, TRZ, TRX + 18, FLOOR_Y + 16, TRZ + 2, PALETTE.pitWoodMid, 'timber');
  for (let tx = TRX + 4; tx <= TRX + 14; tx += 5) {
    g.box(tx, FLOOR_Y + 1, TRZ + 2, tx + 1, FLOOR_Y + 17, TRZ + 3, PALETTE.pitWoodWarm, 'timber');
    g.box(tx - 2, FLOOR_Y + 16, TRZ + 2, tx + 3, FLOOR_Y + 17, TRZ + 3, PALETTE.ironRust, 'iron');
  }

  // 3. Rough-Hewn Rubble Stone Walls with Salvaged Adit-Timber Braces (FLOOR_Y..PLATE)
  g.box(A, FLOOR_Y, C, B, PLATE, C + 3, PALETTE.rubbleMid, 'stone');
  g.box(A, FLOOR_Y, D_WALL - 3, B, PLATE, D_WALL, PALETTE.rubbleMid, 'stone');
  g.box(A, FLOOR_Y, C, A + 3, PLATE, D_WALL, PALETTE.rubbleMid, 'stone');
  g.box(B - 3, FLOOR_Y, C, B, PLATE, D_WALL, PALETTE.rubbleMid, 'stone');

  // Horizontal salvaged adit-timber tie-beams & stone quoins
  for (const [bandY, bandCol, bandMat] of [
    [FLOOR_Y + 2, PALETTE.rubbleLight, 'ashlar'],
    [MID_Y - 1, PALETTE.pitWoodDark, 'timber'],
    [PLATE - 2, PALETTE.pitWoodDark, 'timber'],
  ]) {
    g.box(A - 2, bandY, C - 2, B + 2, bandY + 2, C + 2, bandCol, bandMat);
    g.box(A - 2, bandY, D_WALL - 2, B + 2, bandY + 2, D_WALL + 2, bandCol, bandMat);
    g.box(A - 2, bandY, C - 2, A + 2, bandY + 2, D_WALL + 2, bandCol, bandMat);
    g.box(B - 2, bandY, C - 2, B + 2, bandY + 2, D_WALL + 2, bandCol, bandMat);
  }

  // Heavy salvaged pit-prop pilasters & angled reinforcement struts on all 4 facades
  for (const px of [A + 20, A + 42, MID_X - 16, MID_X + 16, B - 42, B - 20]) {
    g.box(px - 2, FLOOR_Y, C - 3, px + 2, PLATE, C + 1, PALETTE.pitWoodDark, 'timber');
    g.box(px - 2, FLOOR_Y, D_WALL - 1, px + 2, PLATE, D_WALL + 3, PALETTE.pitWoodDark, 'timber');
  }
  for (const pz of [C + 20, C + 44, MID_Z, D_WALL - 44, D_WALL - 20]) {
    g.box(A - 3, FLOOR_Y, pz - 2, A + 1, PLATE, pz + 2, PALETTE.pitWoodDark, 'timber');
    g.box(B - 1, FLOOR_Y, pz - 2, B + 3, PLATE, pz + 2, PALETTE.pitWoodDark, 'timber');
  }
  for (const [cx, cz] of [
    [A, C],
    [B, C],
    [A, D_WALL],
    [B, D_WALL],
  ]) {
    buildRubblePier(g, cx, cz, 0, FLOOR_Y + 4, 6);
    for (let qy = FLOOR_Y + 4; qy < PLATE; qy += 6) {
      const w = (qy / 6) % 2 === 0 ? 5 : 4;
      g.box(cx - w, qy, cz - w, cx + w, qy + 4, cz + w, (qy / 6) % 2 === 0 ? PALETTE.rubbleLight : PALETTE.rubbleDark, (qy / 6) % 2 === 0 ? 'ashlar' : 'stone');
    }
  }
  // Angled pit-timber reinforcement braces against lower walls
  for (let d = 0; d < 10; d++) {
    g.box(A + 6 + d, FLOOR_Y + 6 + d * 2, D_WALL + 1, A + 8 + d, FLOOR_Y + 8 + d * 2, D_WALL + 2, PALETTE.pitWoodWarm, 'timber');
    g.box(B - 8 - d, FLOOR_Y + 6 + d * 2, D_WALL + 1, B - 6 - d, FLOOR_Y + 8 + d * 2, D_WALL + 2, PALETTE.pitWoodWarm, 'timber');
    g.box(A + 6 + d, FLOOR_Y + 6 + d * 2, C - 2, A + 8 + d, FLOOR_Y + 8 + d * 2, C - 1, PALETTE.pitWoodWarm, 'timber');
    g.box(B - 8 - d, FLOOR_Y + 6 + d * 2, C - 2, B - 6 - d, FLOOR_Y + 8 + d * 2, C - 1, PALETTE.pitWoodWarm, 'timber');
    g.box(A - 2, FLOOR_Y + 6 + d * 2, C + 6 + d, A - 1, FLOOR_Y + 8 + d * 2, C + 8 + d, PALETTE.pitWoodWarm, 'timber');
    g.box(A - 2, FLOOR_Y + 6 + d * 2, D_WALL - 8 - d, A - 1, FLOOR_Y + 8 + d * 2, D_WALL - 6 - d, PALETTE.pitWoodWarm, 'timber');
    g.box(B + 1, FLOOR_Y + 6 + d * 2, C + 6 + d, B + 2, FLOOR_Y + 8 + d * 2, C + 8 + d, PALETTE.pitWoodWarm, 'timber');
    g.box(B + 1, FLOOR_Y + 6 + d * 2, D_WALL - 8 - d, B + 2, FLOOR_Y + 8 + d * 2, D_WALL - 6 - d, PALETTE.pitWoodWarm, 'timber');
  }

  // 4. Front Arched Rough-Stone Doorway using wallFrame + steppedPier + archRing
  const _frontRaw = wallFrame(g, 'front', D_WALL);
  const frontStamp = (u0, v0, d0, u1, v1, d1, color, key = 'stone') => _frontRaw(u0, v0, d0, u1, v1, d1, color, key);
  const DOOR_HW = 10;
  const DOOR_SPRING = FLOOR_Y + 26;
  const DOOR_TOP = DOOR_SPRING + DOOR_HW;
  g.clear(MID_X - DOOR_HW, FLOOR_Y + 1, D_WALL - 5, MID_X + DOOR_HW, DOOR_TOP, D_WALL + 5);
  steppedPier(frontStamp, {
    center: MID_X - DOOR_HW - 2,
    base: FLOOR_Y,
    spring: DOOR_SPRING,
    half: 2,
    stone: PALETTE.rubbleMid,
    trim: PALETTE.rubbleLight,
  });
  steppedPier(frontStamp, {
    center: MID_X + DOOR_HW + 2,
    base: FLOOR_Y,
    spring: DOOR_SPRING,
    half: 2,
    stone: PALETTE.rubbleMid,
    trim: PALETTE.rubbleLight,
  });
  archRing(frontStamp, {
    center: MID_X,
    spring: DOOR_SPRING,
    radius: DOOR_HW,
    thickness: 4,
    depth: 4,
    stone: PALETTE.rubbleLight,
    joint: PALETTE.rubbleDark,
    key: PALETTE.oreCopper,
  });

  // 5. Timber-Mullioned Pass-Through Real Glass Windows on All 4 Facades (20 glassPanes)
  // Front facade (5 windows)
  carveMullionedWindowZ(g, A + 31, FLOOR_Y + 24, D_WALL, 6, 8, 1, paneRecords);
  carveMullionedWindowZ(g, B - 31, FLOOR_Y + 24, D_WALL, 6, 8, 1, paneRecords);
  carveMullionedWindowZ(g, A + 31, PLATE - 15, D_WALL, 5, 6, 1, paneRecords);
  carveMullionedWindowZ(g, B - 31, PLATE - 15, D_WALL, 5, 6, 1, paneRecords);
  carveMullionedWindowZ(g, MID_X, PLATE - 12, D_WALL, 6, 5, 1, paneRecords);
  // Rear facade (5 windows, avoiding rear-left chimney at A + 22)
  carveMullionedWindowZ(g, MID_X - 8, FLOOR_Y + 24, C, 6, 8, -1, paneRecords);
  carveMullionedWindowZ(g, B - 31, FLOOR_Y + 24, C, 6, 8, -1, paneRecords);
  carveMullionedWindowZ(g, MID_X - 8, PLATE - 15, C, 5, 6, -1, paneRecords);
  carveMullionedWindowZ(g, MID_X + 20, PLATE - 15, C, 5, 6, -1, paneRecords);
  carveMullionedWindowZ(g, B - 31, PLATE - 15, C, 5, 6, -1, paneRecords);
  // Left facade (5 windows)
  carveMullionedWindowX(g, A, FLOOR_Y + 24, C + 32, 6, 8, -1, paneRecords);
  carveMullionedWindowX(g, A, FLOOR_Y + 24, MID_Z + 12, 6, 8, -1, paneRecords);
  carveMullionedWindowX(g, A, FLOOR_Y + 24, D_WALL - 32, 5, 8, -1, paneRecords);
  carveMullionedWindowX(g, A, PLATE - 15, C + 32, 5, 6, -1, paneRecords);
  carveMullionedWindowX(g, A, PLATE - 15, D_WALL - 32, 5, 6, -1, paneRecords);
  // Right facade (5 windows)
  carveMullionedWindowX(g, B, FLOOR_Y + 24, C + 32, 6, 8, 1, paneRecords);
  carveMullionedWindowX(g, B, FLOOR_Y + 24, MID_Z + 12, 6, 8, 1, paneRecords);
  carveMullionedWindowX(g, B, FLOOR_Y + 24, D_WALL - 32, 5, 8, 1, paneRecords);
  carveMullionedWindowX(g, B, PLATE - 15, C + 32, 5, 6, 1, paneRecords);
  carveMullionedWindowX(g, B, PLATE - 15, D_WALL - 32, 5, 6, 1, paneRecords);

  // 6. Patched Plank-and-Slate Hybrid Pitched Roof with Front Porch Shelter Overhang
  const ROOF_Z0 = C - 10;
  const ROOF_Z1 = PORCH_Z1 + 6;
  const HALF_SPAN = Math.floor((B - A) * 0.5) + 12;
  const ROOF_STEPS = 42;

  for (let rz = ROOF_Z0 + 2; rz <= ROOF_Z1 - 2; rz += 8) {
    g.box(A - 12, PLATE - 3, rz - 1, A + 2, PLATE, rz + 1, PALETTE.pitWoodDark, 'timber');
    g.box(B - 2, PLATE - 3, rz - 1, B + 12, PLATE, rz + 1, PALETTE.pitWoodDark, 'timber');
  }
  for (let step = 0; step <= ROOF_STEPS; step++) {
    const ry = PLATE + step;
    const inset = Math.round((step / ROOF_STEPS) * HALF_SPAN);
    const xL = MID_X - HALF_SPAN + inset;
    const xR = MID_X + HALF_SPAN - inset;
    const baseCol = step % 3 === 0 ? PALETTE.plankPatch : PALETTE.slatePatch;
    const baseMat = step % 3 === 0 ? 'timber' : 'tile';
    g.box(xL, ry, ROOF_Z0, Math.min(xL + 4, MID_X), ry + 1, ROOF_Z1, baseCol, baseMat);
    g.box(Math.max(xR - 4, MID_X), ry, ROOF_Z0, xR, ry + 1, ROOF_Z1, baseCol, baseMat);
    // Salvaged plank repair patches scattered along roof slope
    if (step % 6 === 2) {
      g.box(xL, ry + 1, C + 14, Math.min(xL + 3, MID_X), ry + 1, C + 44, PALETTE.pitWoodWarm, 'timber');
      g.box(Math.max(xR - 3, MID_X), ry + 1, MID_Z, xR, ry + 1, MID_Z + 32, PALETTE.pitWoodMid, 'timber');
    }
    g.box(xL - 1, ry, ROOF_Z0, Math.min(xL + 3, MID_X), ry + 2, ROOF_Z0 + 2, PALETTE.pitWoodDark, 'timber');
    g.box(Math.max(xR - 3, MID_X), ry, ROOF_Z0, xR + 1, ry + 2, ROOF_Z0 + 2, PALETTE.pitWoodDark, 'timber');
    g.box(xL - 1, ry, ROOF_Z1 - 2, Math.min(xL + 3, MID_X), ry + 2, ROOF_Z1, PALETTE.pitWoodDark, 'timber');
    g.box(Math.max(xR - 3, MID_X), ry, ROOF_Z1 - 2, xR + 1, ry + 2, ROOF_Z1, PALETTE.pitWoodDark, 'timber');
    if (xL + 4 < xR - 4) {
      const gxL = Math.max(A + 1, xL + 3);
      const gxR = Math.min(B - 1, xR - 3);
      if (gxL <= gxR) {
        g.box(gxL, ry, C, gxR, ry, C + 3, PALETTE.rubbleMid, 'stone');
        g.box(gxL, ry, D_WALL - 3, gxR, ry, D_WALL, PALETTE.rubbleMid, 'stone');
      }
    }
  }
  const RIDGE_Y = PLATE + ROOF_STEPS;
  g.box(MID_X - 3, RIDGE_Y - 1, ROOF_Z0 - 2, MID_X + 3, RIDGE_Y + 3, ROOF_Z1 + 2, PALETTE.pitWoodDark, 'timber');

  // 7. Projecting Exterior Stone Chimney & Empty-Firebox Hearth (TRUE through-flue, ZERO fire/smoke voxels)
  const HX0 = HEARTH_CX - 10;
  const HX1 = HEARTH_CX + 10;
  const HZ0 = HEARTH_CZ - 10;
  const HZ1 = HEARTH_CZ + 10;
  g.box(HX0, 0, HZ0, HX1, FLOOR_Y, HZ1, PALETTE.rubbleDark, 'stone');
  g.box(HX0 - 2, FLOOR_Y, HZ1, HX1 + 2, FLOOR_Y + 1, HZ1 + 6, PALETTE.rubbleLight, 'ashlar');
  g.box(HX0, FLOOR_Y + 1, HZ0, HX1, FLOOR_Y + 25, HZ1, PALETTE.rubbleMid, 'stone');
  g.box(HX0 - 2, FLOOR_Y + 24, HZ0 - 1, HX1 + 2, FLOOR_Y + 27, HZ1 + 3, PALETTE.pitWoodDark, 'timber');
  g.box(HEARTH_CX - 7, FLOOR_Y + 26, HEARTH_CZ - 7, HEARTH_CX + 7, 144, HEARTH_CZ + 6, PALETTE.rubbleMid, 'stone');
  g.box(HEARTH_CX - 8, 141, HEARTH_CZ - 8, HEARTH_CX + 8, 143, HEARTH_CZ + 7, PALETTE.rubbleLight, 'ashlar');
  for (const dx of [-6, 6]) {
    for (const dz of [-6, 5]) {
      g.box(HEARTH_CX + dx - 1, 144, HEARTH_CZ + dz - 1, HEARTH_CX + dx + 1, 147, HEARTH_CZ + dz + 1, PALETTE.rubbleDark, 'stone');
    }
  }
  g.box(HEARTH_CX - 8, 148, HEARTH_CZ - 8, HEARTH_CX + 8, 149, HEARTH_CZ + 7, PALETTE.rubbleDark, 'stone');
  g.clear(HEARTH_CX - 5, FLOOR_Y + 2, HEARTH_CZ - 3, HEARTH_CX + 5, FLOOR_Y + 18, HZ1 + 1);
  g.clear(HEARTH_CX - 3, FLOOR_Y + 18, HEARTH_CZ - 3, HEARTH_CX + 3, 147, HEARTH_CZ + 2);
  for (let gx = HEARTH_CX - 4; gx <= HEARTH_CX + 4; gx += 2) {
    g.box(gx, FLOOR_Y + 2, HEARTH_CZ - 1, gx, FLOOR_Y + 3, HZ1 - 1, PALETTE.ironDark, 'iron');
  }

  // 8. Interior Shelter Furnishings: Old Plank Bed, Ore Specimen Crates & Miner's Journal Desk
  for (const bz of [C + 28, MID_Z, D_WALL - 28]) {
    g.box(A + 4, PLATE - 5, bz - 2, B - 4, PLATE - 1, bz + 2, PALETTE.pitWoodDark, 'timber');
  }
  // Old Timber Plank Bed along rear-right corner
  const BX0 = B - 38;
  const BX1 = B - 8;
  const BZ0 = C + 8;
  const BZ1 = C + 26;
  g.box(BX0, FLOOR_Y + 1, BZ0, BX1, FLOOR_Y + 7, BZ1, PALETTE.pitWoodDark, 'timber');
  g.box(BX0 + 2, FLOOR_Y + 7, BZ0 + 2, BX1 - 2, FLOOR_Y + 10, BZ1 - 2, PALETTE.bedBlanket, 'fabric');
  g.box(BX1 - 9, FLOOR_Y + 10, BZ0 + 3, BX1 - 3, FLOOR_Y + 12, BZ1 - 3, PALETTE.canvasWorn, 'fabric');

  // Ore Specimen Crates along left interior wall
  for (const [oz, oreCol, oreMat] of [
    [MID_Z - 12, PALETTE.oreCopper, 'brass'],
    [MID_Z + 4, PALETTE.oreQuartz, 'glaze'],
  ]) {
    g.box(A + 8, FLOOR_Y + 1, oz, A + 20, FLOOR_Y + 10, oz + 12, PALETTE.pitWoodMid, 'timber');
    g.clear(A + 10, FLOOR_Y + 4, oz + 2, A + 18, FLOOR_Y + 10, oz + 10);
    g.box(A + 11, FLOOR_Y + 5, oz + 3, A + 17, FLOOR_Y + 11, oz + 9, oreCol, oreMat);
  }

  // Miner's Journal Timber Desk & Stool on center-right
  const DX = MID_X + 18;
  const DZ = MID_Z + 8;
  for (const dx of [-9, 9]) {
    for (const dz of [-6, 6]) {
      g.box(DX + dx - 1, FLOOR_Y + 1, DZ + dz - 1, DX + dx + 1, FLOOR_Y + 12, DZ + dz + 1, PALETTE.pitWoodDark, 'timber');
    }
  }
  g.box(DX - 11, FLOOR_Y + 12, DZ - 8, DX + 11, FLOOR_Y + 14, DZ + 8, PALETTE.pitWoodWarm, 'timber');
  // Open journal pages & storm lantern on desk
  g.box(DX - 6, FLOOR_Y + 15, DZ - 3, DX + 1, FLOOR_Y + 15, DZ + 3, PALETTE.journalPage, 'fabric');
  g.box(DX + 5, FLOOR_Y + 15, DZ - 2, DX + 7, FLOOR_Y + 19, DZ, PALETTE.lampStorm, 'emissive_rune');
  // Wooden stool
  g.box(DX - 3, FLOOR_Y + 1, DZ + 11, DX + 3, FLOOR_Y + 7, DZ + 16, PALETTE.pitWoodDark, 'timber');

  // 9. Dim-Yellow Miners' Storm Lanterns (emissive_rune)
  for (const [lx, lz] of [
    [MID_X - 24, C + 36],
    [MID_X + 24, C + 36],
    [MID_X - 24, D_WALL - 34],
    [MID_X + 24, D_WALL - 34],
  ]) {
    buildStormLantern(g, lx, PLATE - 13, lz);
  }
  buildStormLantern(g, MID_X - 18, PLATE - 15, PORCH_Z1 + 1);
  buildStormLantern(g, MID_X + 18, PLATE - 15, PORCH_Z1 + 1);

  // 10. Worn Canvas Door Curtains & Miner-Lamp Marker Cloth Strips (14 clothParts, all pin: 'top')
  for (const cx of [A + 20, A + 52, B - 52, B - 20]) {
    clothRecords.push({
      x: cx,
      y: PLATE - 16,
      z: PORCH_Z1 + 2,
      w: 1.05,
      h: 1.55,
      tint: PALETTE.canvasWorn,
    });
  }
  clothRecords.push({ x: MID_X - 14, y: DOOR_SPRING - 2, z: D_WALL + 4, w: 0.70, h: 1.65, tint: PALETTE.canvasFaded });
  clothRecords.push({ x: MID_X + 14, y: DOOR_SPRING - 2, z: D_WALL + 4, w: 0.70, h: 1.65, tint: PALETTE.canvasFaded });
  for (const [bx, bz, col] of [
    [A - 6, C + 12, PALETTE.markerOchre],
    [B + 6, C + 12, PALETTE.markerRust],
    [A - 6, D_WALL - 12, PALETTE.markerRust],
    [B + 6, D_WALL - 12, PALETTE.markerOchre],
  ]) {
    g.box(bx - 1, PLATE - 8, bz - 1, bx + 1, PLATE - 7, bz + 1, PALETTE.ironDark, 'iron');
    clothRecords.push({
      x: bx,
      y: PLATE - 20,
      z: bz,
      w: 0.7,
      h: 1.8,
      tint: col,
    });
  }
  clothRecords.push({ x: A - 6, y: PLATE - 18, z: MID_Z, w: 0.70, h: 1.60, tint: PALETTE.canvasWorn });
  clothRecords.push({ x: B + 6, y: PLATE - 18, z: MID_Z, w: 0.70, h: 1.60, tint: PALETTE.canvasWorn });
  clothRecords.push({ x: MID_X - 24, y: PLATE - 18, z: C - 5, w: 0.70, h: 1.60, tint: PALETTE.markerOchre });
  clothRecords.push({ x: MID_X + 24, y: PLATE - 18, z: C - 5, w: 0.70, h: 1.60, tint: PALETTE.markerRust });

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
        phase: idx * 0.53,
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
    skirtStyle: 'rubble_masonry_plinth_and_abandoned_rail_embankment',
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
  }
  return handle;
}
export const buildVisual = build;
