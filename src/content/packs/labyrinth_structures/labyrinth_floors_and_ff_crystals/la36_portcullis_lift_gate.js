import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_lab_portcullis_lift_gate';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 204;
const H = 160;
const D = 168;

const A = 24;
const B = 180;
const C = 32;
const D_WALL = 136;
const MID_X = 102;
const MID_Z = 84;

const FLOOR_Y = 18;
const MID_Y = 60;
const PLATE = 102;

const PASS_HW = 20;

const PALETTE = Object.freeze({
  stoneDark: paint('ashlar', 0x3e4147),
  stoneMid: paint('ashlar', 0x5c6068),
  stoneLight: paint('ashlar', 0x7e838c),
  stoneTrim: paint('ashlar', 0x9aa0a8),
  ironDark: paint('metal', 0x22252b),
  ironMid: paint('metal', 0x3b404a),
  ironRivet: paint('metal', 0x626975),
  bronzeBell: paint('metal', 0xc29540),
  timberDark: paint('timber', 0x422d1e),
  timberMid: paint('timber', 0x63452d),
  slateDark: paint('tile', 0x2f3842),
  bannerCrimson: 0x8f2824,
  bannerGold: 0xd9a63b,
  curtainSlate: 0x454d59,
  lampAlarm: 0xffb347,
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
  shortName: 'portcullis_lift_gate',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  style: 'labyrinth_fortified_portcullis_gatehouse',
  features: Object.freeze([
    'massive_limestone_gate_piers_and_threshold_slot_grounded_to_gy0',
    'deep_vaulted_central_archway_with_half_raised_wrought_iron_portcullis',
    'overhead_counterweight_winch_gantry_chains_and_bronze_alarm_bell',
    'flanking_stepped_guardhouse_bastions_and_crenellated_battlements',
    'legion_war_banners_and_damp_proof_archway_curtains',
    'iron_framed_pass_through_real_glass_sentry_windows',
    'iron_caged_alarm_lanterns_and_interior_winch_guardrooms',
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
      id: 'central_portcullis_passage',
      name: 'Central Portcullis Passage',
      story: 0,
      boundsCells: Object.freeze({
        minX: MID_X - PASS_HW,
        maxX: MID_X + PASS_HW,
        minY: FLOOR_Y + 1,
        maxY: FLOOR_Y + 56,
        minZ: C,
        maxZ: D_WALL,
      }),
      walkable: true,
    }),
    Object.freeze({
      id: 'west_winch_guardroom',
      name: 'West Winch Guardroom',
      story: 0,
      boundsCells: Object.freeze({
        minX: A + 5,
        maxX: MID_X - PASS_HW - 5,
        minY: FLOOR_Y + 1,
        maxY: PLATE - 4,
        minZ: C + 5,
        maxZ: D_WALL - 5,
      }),
      walkable: true,
    }),
    Object.freeze({
      id: 'east_winch_guardroom',
      name: 'East Winch Guardroom',
      story: 0,
      boundsCells: Object.freeze({
        minX: MID_X + PASS_HW + 5,
        maxX: B - 5,
        minY: FLOOR_Y + 1,
        maxY: PLATE - 4,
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

function buildAlarmLantern(g, cx, cy, cz) {
  g.box(cx, cy + 5, cz, cx, cy + 8, cz, PALETTE.ironDark, 'metal');
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 4, cz + 2, PALETTE.ironMid, 'metal');
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, PALETTE.ironDark, 'metal');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(cx + dx, cy - 1, cz + dz, cx + dx, cy + 3, cz + dz, PALETTE.ironDark, 'metal');
    }
  }
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 3, cz + 1, PALETTE.lampAlarm, 'emissive_lamp');
}

function carveIronSentryWindowZ(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clear(wx - halfW, wy - halfH, wz - 5, wx + halfW, wy + halfH, wz + 5);
  g.box(wx - halfW - 2, wy - halfH - 2, wz - 3, wx + halfW + 2, wy - halfH - 1, wz + 3, PALETTE.stoneTrim);
  g.box(wx - halfW - 3, wy - halfH - 3, wz + outDir * 2, wx + halfW + 3, wy - halfH - 2, wz + outDir * 5, PALETTE.stoneLight);
  g.box(wx - halfW - 2, wy + halfH + 1, wz - 3, wx + halfW + 2, wy + halfH + 3, wz + 3, PALETTE.stoneTrim);
  g.box(wx - halfW - 3, wy + halfH + 2, wz + outDir * 2, wx + halfW + 3, wy + halfH + 4, wz + outDir * 5, PALETTE.stoneDark);
  g.box(wx - halfW - 2, wy - halfH, wz - 3, wx - halfW - 1, wy + halfH, wz + 3, PALETTE.ironDark, 'metal');
  g.box(wx + halfW + 1, wy - halfH, wz - 3, wx + halfW + 2, wy + halfH, wz + 3, PALETTE.ironDark, 'metal');
  // Iron grille mullions
  g.box(wx, wy - halfH, wz - 1, wx, wy + halfH, wz + 1, PALETTE.ironMid, 'metal');
  g.box(wx - halfW, wy, wz - 1, wx + halfW, wy, wz + 1, PALETTE.ironMid, 'metal');

  paneRecords.push({
    x: wx,
    y: wy,
    z: wz,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: 0,
    tint: 0xcbd5e0,
  });
}

function carveIronSentryWindowX(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clear(wx - 5, wy - halfH, wz - halfW, wx + 5, wy + halfH, wz + halfW);
  g.box(wx - 3, wy - halfH - 2, wz - halfW - 2, wx + 3, wy - halfH - 1, wz + halfW + 2, PALETTE.stoneTrim);
  g.box(wx + outDir * 2, wy - halfH - 3, wz - halfW - 3, wx + outDir * 5, wy - halfH - 2, wz + halfW + 3, PALETTE.stoneLight);
  g.box(wx - 3, wy + halfH + 1, wz - halfW - 2, wx + 3, wy + halfH + 3, wz + halfW + 2, PALETTE.stoneTrim);
  g.box(wx + outDir * 2, wy + halfH + 2, wz - halfW - 3, wx + outDir * 5, wy + halfH + 4, wz + halfW + 3, PALETTE.stoneDark);
  g.box(wx - 3, wy - halfH, wz - halfW - 2, wx + 3, wy + halfH, wz - halfW - 1, PALETTE.ironDark, 'metal');
  g.box(wx - 3, wy - halfH, wz + halfW + 1, wx + 3, wy + halfH, wz + halfW + 2, PALETTE.ironDark, 'metal');
  g.box(wx - 1, wy - halfH, wz, wx + 1, wy + halfH, wz, PALETTE.ironMid, 'metal');
  g.box(wx - 1, wy, wz - halfW, wx + 1, wy, wz + halfW, PALETTE.ironMid, 'metal');

  paneRecords.push({
    x: wx,
    y: wy,
    z: wz,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: Math.PI * 0.5,
    tint: 0xcbd5e0,
  });
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'portcullis_gate_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.25 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.3125, z: 3.25 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.25 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'portcullis_passage',
      kind: 'station',
      domain: 'traversal',
      socket: 'portcullis_gate_station',
      at: Object.freeze([0, 0.3125, 3.25]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.6876,9.125,7.4376],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0.3125,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_iron_stone","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"central_portcullis_passage","floorId":0,"kind":"hall","x":0,"z":0,"hx":1.25,"hz":3.25,"floorY":0.3125,"ceiling":3.4375},{"roomId":"west_winch_guardroom","floorId":0,"kind":"gallery","x":-3.0625,"z":0,"hx":1.5,"hz":2.9375,"floorY":0.3125,"ceiling":3.4375},{"roomId":"east_winch_guardroom","floorId":0,"kind":"gallery","x":3.0625,"z":0,"hx":1.5,"hz":2.9375,"floorY":0.3125,"ceiling":3.4375}],"connectors":[{"id":"west_winch_door","kind":"doorway","from":"central_portcullis_passage","to":"west_winch_guardroom","points":[[-1,0.3125,0],[-1.75,0.3125,0]]},{"id":"east_winch_door","kind":"doorway","from":"central_portcullis_passage","to":"east_winch_guardroom","points":[[1,0.3125,0],[1.75,0.3125,0]]}],"targets":[{"id":"passage_focus","kind":"room","at":[0,0.3125,0]},{"id":"west_winch_focus","kind":"room","at":[-3.0625,0.3125,0]},{"id":"east_winch_focus","kind":"room","at":[3.0625,0.3125,0]}],"parts":[{"id":"finish_trim","roomId":"central_portcullis_passage"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"central_portcullis_passage","floorId":0,"kind":"hall","x":0,"z":0,"hx":1.25,"hz":3.25,"floorY":0.3125,"ceiling":3.4375},{"roomId":"west_winch_guardroom","floorId":0,"kind":"gallery","x":3.0625,"z":0,"hx":1.5,"hz":2.9375,"floorY":0.3125,"ceiling":3.4375},{"roomId":"east_winch_guardroom","floorId":0,"kind":"gallery","x":-3.0625,"z":0,"hx":1.5,"hz":2.9375,"floorY":0.3125,"ceiling":3.4375}],"connectors":[{"id":"west_winch_door_alt","kind":"doorway","from":"central_portcullis_passage","to":"west_winch_guardroom","points":[[1,0.3125,0],[1.75,0.3125,0]]},{"id":"east_winch_door_alt","kind":"doorway","from":"central_portcullis_passage","to":"east_winch_guardroom","points":[[-1,0.3125,0],[-1.75,0.3125,0]]}],"targets":[{"id":"passage_focus","kind":"room","at":[0,0.3125,0]},{"id":"west_winch_focus","kind":"room","at":[3.0625,0.3125,0]},{"id":"east_winch_focus","kind":"room","at":[-3.0625,0.3125,0]}],"parts":[{"id":"finish_trim","roomId":"central_portcullis_passage"}]},{"id":"trim_iron_stone","kind":"wall","material":"ashlar"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel) === 1;
  const g = grid(W, H, D, VS);
  const paneRecords = [];
  const clothRecords = [];

  // 1. Massive Grounded Stone Gate Piers, Battered Plinth & Threshold Roadway (gy = 0)
  // Full grounded base slab including roadway threshold
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, PALETTE.stoneDark);
  g.box(A - 2, GRADE + 1, C - 2, B + 2, FLOOR_Y, D_WALL + 2, PALETTE.stoneMid);
  // Central stone threshold sill with recessed portcullis spike-slot groove across roadway
  g.box(MID_X - PASS_HW - 2, FLOOR_Y - 1, C - 4, MID_X + PASS_HW + 2, FLOOR_Y, D_WALL + 4, PALETTE.stoneLight);
  g.clear(MID_X - PASS_HW + 2, FLOOR_Y - 1, MID_Z - 1, MID_X + PASS_HW - 2, FLOOR_Y, MID_Z + 1);
  // Iron threshold slot rails
  g.box(MID_X - PASS_HW + 1, FLOOR_Y, MID_Z - 2, MID_X + PASS_HW - 1, FLOOR_Y, MID_Z - 2, PALETTE.ironDark, 'metal');
  g.box(MID_X - PASS_HW + 1, FLOOR_Y, MID_Z + 2, MID_X + PASS_HW - 1, FLOOR_Y, MID_Z + 2, PALETTE.ironDark, 'metal');

  // 2. Main Gatehouse Masonry Shell (FLOOR_Y..PLATE) & Hollow Guardrooms + Vaulted Passage
  g.box(A, FLOOR_Y, C, B, PLATE, D_WALL, PALETTE.stoneMid);
  // Carve West & East Guardrooms
  g.clear(A + 5, FLOOR_Y + 1, C + 5, MID_X - PASS_HW - 5, PLATE - 5, D_WALL - 5);
  g.clear(MID_X + PASS_HW + 5, FLOOR_Y + 1, C + 5, B - 5, PLATE - 5, D_WALL - 5);
  // Carve Deep Central Vaulted Gate Passageway
  const ARCH_SPRING = FLOOR_Y + 34;
  g.clear(MID_X - PASS_HW, FLOOR_Y + 1, C - 6, MID_X + PASS_HW, ARCH_SPRING, D_WALL + 6);
  for (let dx = -PASS_HW; dx <= PASS_HW; dx++) {
    const archH = Math.floor(Math.sqrt(Math.max(0, PASS_HW * PASS_HW - dx * dx)));
    if (archH > 0) {
      g.clear(MID_X + dx, ARCH_SPRING, C - 6, MID_X + dx, ARCH_SPRING + archH, D_WALL + 6);
    }
  }
  // Carve interior guardroom access doorways into central passage
  g.clear(MID_X - PASS_HW - 6, FLOOR_Y + 1, MID_Z - 16, MID_X - PASS_HW + 1, FLOOR_Y + 26, MID_Z - 6);
  g.clear(MID_X + PASS_HW - 1, FLOOR_Y + 1, MID_Z - 16, MID_X + PASS_HW + 6, FLOOR_Y + 26, MID_Z - 6);

  // 3. Projecting Grounded Buttresses, Stringcourses, Corner Quoins & Chain Chases (4-Face Relief)
  const frontButtressX = [A + 6, A + 30, MID_X - PASS_HW - 8, MID_X + PASS_HW + 8, B - 30, B - 6];
  for (const bx of frontButtressX) {
    // Grounded buttress piers down to gy = 0 on front & rear
    g.box(bx - 4, 0, D_WALL + 1, bx + 4, FLOOR_Y + 12, D_WALL + 7, PALETTE.stoneDark);
    g.box(bx - 3, FLOOR_Y + 12, D_WALL + 1, bx + 3, MID_Y + 6, D_WALL + 5, PALETTE.stoneMid);
    g.box(bx - 2, MID_Y + 6, D_WALL + 1, bx + 2, PLATE, D_WALL + 4, PALETTE.stoneLight);
    g.box(bx - 4, 0, C - 7, bx + 4, FLOOR_Y + 12, C - 1, PALETTE.stoneDark);
    g.box(bx - 3, FLOOR_Y + 12, C - 5, bx + 3, MID_Y + 6, C - 1, PALETTE.stoneMid);
    g.box(bx - 2, MID_Y + 6, C - 4, bx + 2, PLATE, C - 1, PALETTE.stoneLight);
  }
  const sideButtressZ = [C + 6, C + 30, MID_Z, D_WALL - 30, D_WALL - 6];
  for (const bz of sideButtressZ) {
    g.box(A - 7, 0, bz - 4, A - 1, FLOOR_Y + 12, bz + 4, PALETTE.stoneDark);
    g.box(A - 5, FLOOR_Y + 12, bz - 3, A - 1, MID_Y + 6, bz + 3, PALETTE.stoneMid);
    g.box(A - 4, MID_Y + 6, bz - 2, A - 1, PLATE, bz + 2, PALETTE.stoneLight);
    g.box(B + 1, 0, bz - 4, B + 7, FLOOR_Y + 12, bz + 4, PALETTE.stoneDark);
    g.box(B + 1, FLOOR_Y + 12, bz - 3, B + 5, MID_Y + 6, bz + 3, PALETTE.stoneMid);
    g.box(B + 1, MID_Y + 6, bz - 2, B + 4, PLATE, bz + 2, PALETTE.stoneLight);
  }

  // Horizontal dressed stone stringcourses & iron tie-rod plates around all 4 facades
  for (const sy of [FLOOR_Y + 2, MID_Y - 1, PLATE - 4, PLATE]) {
    const col = sy === PLATE ? PALETTE.stoneTrim : PALETTE.stoneLight;
    g.box(A - 4, sy, C - 4, B + 4, sy + 2, C + 1, col);
    g.box(A - 4, sy, D_WALL - 1, B + 4, sy + 2, D_WALL + 4, col);
    g.box(A - 4, sy, C - 4, A + 1, sy + 2, D_WALL + 4, col);
    g.box(B - 1, sy, C - 4, B + 4, sy + 2, D_WALL + 4, col);
  }
  // Keep archway clean where lower stringcourses crossed
  g.clear(MID_X - PASS_HW, FLOOR_Y + 1, C - 5, MID_X + PASS_HW, ARCH_SPRING, C + 2);
  g.clear(MID_X - PASS_HW, FLOOR_Y + 1, D_WALL - 2, MID_X + PASS_HW, ARCH_SPRING, D_WALL + 5);

  // Exterior vertical iron chain chases on left & right walls
  for (const cx of [A - 3, B + 3]) {
    g.box(cx - 1, FLOOR_Y + 6, MID_Z - 3, cx + 1, PLATE + 8, MID_Z + 3, PALETTE.ironDark, 'metal');
    for (let cy = FLOOR_Y + 10; cy <= PLATE + 4; cy += 6) {
      g.box(cx - 2, cy, MID_Z - 1, cx + 2, cy + 2, MID_Z + 1, PALETTE.ironRivet, 'metal');
    }
  }

  // 4. Front & Rear Fortified Stone Archways using wallFrame + steppedPier + archRing
  for (const [faceName, planeZ] of [
    ['front', D_WALL],
    ['rear', C],
  ]) {
    const stamp = wallFrame(g, faceName, planeZ);
    steppedPier(stamp, {
      center: MID_X - PASS_HW - 3,
      base: FLOOR_Y,
      spring: ARCH_SPRING,
      half: 3,
      stone: PALETTE.stoneMid,
      trim: PALETTE.stoneTrim,
    });
    steppedPier(stamp, {
      center: MID_X + PASS_HW + 3,
      base: FLOOR_Y,
      spring: ARCH_SPRING,
      half: 3,
      stone: PALETTE.stoneMid,
      trim: PALETTE.stoneTrim,
    });
    archRing(stamp, {
      center: MID_X,
      spring: ARCH_SPRING,
      radius: PASS_HW,
      thickness: 5,
      depth: 5,
      stone: PALETTE.stoneLight,
      joint: PALETTE.stoneDark,
      key: PALETTE.bronzeBell,
    });
  }

  // 5. Half-Raised Heavy Wrought-Iron Spiked Portcullis Grate (Static at z = MID_Z)
  const PORT_BOT = FLOOR_Y + 28;
  const PORT_TOP = PLATE + 4;
  // Overhead stone slot housing portcullis
  g.clear(MID_X - PASS_HW + 1, ARCH_SPRING + 16, MID_Z - 2, MID_X + PASS_HW - 1, PLATE + 2, MID_Z + 2);
  // Vertical iron spear bars with sharp lower spikes
  for (let px = MID_X - PASS_HW + 3; px <= MID_X + PASS_HW - 3; px += 5) {
    g.box(px - 1, PORT_BOT, MID_Z - 1, px + 1, PORT_TOP, MID_Z + 1, PALETTE.ironDark, 'metal');
    // Lower iron spike point
    g.box(px, PORT_BOT - 4, MID_Z, px, PORT_BOT - 1, MID_Z, PALETTE.ironRivet, 'metal');
  }
  // Horizontal riveted iron crossbars
  for (let py = PORT_BOT + 2; py <= PORT_TOP - 2; py += 9) {
    g.box(MID_X - PASS_HW + 2, py, MID_Z - 1, MID_X + PASS_HW - 2, py + 2, MID_Z + 1, PALETTE.ironMid, 'metal');
  }

  // 6. Crenellated Battlements, Corbelled Machicolations, Flank Watch Turrets & Winch/Bell Gantry
  const PARA_TOP = PLATE + 12;
  // Corbel brackets around parapet eaves
  for (let mx = A; mx <= B; mx += 8) {
    g.box(mx - 1, PLATE - 6, D_WALL + 1, mx + 1, PLATE, D_WALL + 5, PALETTE.stoneDark);
    g.box(mx - 1, PLATE - 6, C - 5, mx + 1, PLATE, C - 1, PALETTE.stoneDark);
  }
  for (let mz = C; mz <= D_WALL; mz += 8) {
    g.box(A - 5, PLATE - 6, mz - 1, A - 1, PLATE, mz + 1, PALETTE.stoneDark);
    g.box(B + 1, PLATE - 6, mz - 1, B + 5, PLATE, mz + 1, PALETTE.stoneDark);
  }
  // Parapet base wall
  g.box(A - 2, PLATE + 1, C - 2, B + 2, PLATE + 6, C + 2, PALETTE.stoneMid);
  g.box(A - 2, PLATE + 1, D_WALL - 2, B + 2, PLATE + 6, D_WALL + 2, PALETTE.stoneMid);
  g.box(A - 2, PLATE + 1, C - 2, A + 2, PLATE + 6, D_WALL + 2, PALETTE.stoneMid);
  g.box(B - 2, PLATE + 1, C - 2, B + 2, PLATE + 6, D_WALL + 2, PALETTE.stoneMid);
  // Crenellated merlons
  for (let mx = A; mx <= B - 6; mx += 12) {
    g.box(mx, PLATE + 7, D_WALL - 2, mx + 6, PARA_TOP, D_WALL + 3, PALETTE.stoneLight);
    g.box(mx, PLATE + 7, C - 3, mx + 6, PARA_TOP, C + 2, PALETTE.stoneLight);
  }
  for (let mz = C + 6; mz <= D_WALL - 12; mz += 12) {
    g.box(A - 3, PLATE + 7, mz, A + 2, PARA_TOP, mz + 6, PALETTE.stoneLight);
    g.box(B - 2, PLATE + 7, mz, B + 3, PARA_TOP, mz + 6, PALETTE.stoneLight);
  }

  // Twin Raised Stepped Guardhouse Bastion Turrets at West & East Flanks
  for (const tx of [A + 18, B - 18]) {
    g.box(tx - 14, PLATE + 1, MID_Z - 18, tx + 14, PLATE + 24, MID_Z + 18, PALETTE.stoneMid);
    g.clear(tx - 10, PLATE + 2, MID_Z - 14, tx + 10, PLATE + 21, MID_Z + 14);
    g.box(tx - 15, PLATE + 22, MID_Z - 19, tx + 15, PLATE + 24, MID_Z + 19, PALETTE.stoneTrim);
    // Stepped pyramidal slate cap
    for (let s = 0; s < 12; s++) {
      const rx = 15 - s;
      const rz = 19 - s;
      g.box(tx - rx, PLATE + 25 + s, MID_Z - rz, tx + rx, PLATE + 25 + s, MID_Z + rz, s % 2 === 0 ? PALETTE.slateDark : PALETTE.stoneDark);
    }
    g.box(tx - 1, PLATE + 37, MID_Z - 1, tx + 1, PLATE + 43, MID_Z + 1, PALETTE.ironDark, 'metal');
  }

  // Central Overhead Counterweight Winch Beam Frame, Geared Windlass & Bronze Alarm Bell
  const WINCH_Y = PLATE + 26;
  for (const wx of [MID_X - 24, MID_X + 24]) {
    for (const wz of [MID_Z - 10, MID_Z + 10]) {
      g.box(wx - 2, PLATE + 1, wz - 2, wx + 2, WINCH_Y + 8, wz + 2, PALETTE.timberDark);
      g.box(wx - 3, PLATE + 1, wz - 3, wx + 3, PLATE + 6, wz + 3, PALETTE.ironDark, 'metal');
    }
    g.box(wx - 2, WINCH_Y + 4, MID_Z - 12, wx + 2, WINCH_Y + 8, MID_Z + 12, PALETTE.timberMid);
  }
  // Overhead timber gantry crossbeams & roof canopy over winch
  g.box(MID_X - 27, WINCH_Y + 6, MID_Z - 12, MID_X + 27, WINCH_Y + 10, MID_Z + 12, PALETTE.timberDark);
  for (let rs = 0; rs < 8; rs++) {
    g.box(MID_X - 28 + rs, WINCH_Y + 10 + rs, MID_Z - 14 + rs, MID_X + 28 - rs, WINCH_Y + 10 + rs, MID_Z + 14 - rs, rs % 2 === 0 ? PALETTE.slateDark : PALETTE.timberMid);
  }
  // Iron windlass drum, gear wheels & vertical lift chains connected to portcullis
  g.box(MID_X - 22, PLATE + 14, MID_Z - 2, MID_X + 22, PLATE + 18, MID_Z + 2, PALETTE.ironMid, 'metal');
  for (const gx of [MID_X - 18, MID_X + 18]) {
    g.box(gx - 2, PLATE + 10, MID_Z - 6, gx + 2, PLATE + 22, MID_Z + 6, PALETTE.ironDark, 'metal');
    g.box(gx - 1, PORT_TOP, MID_Z - 1, gx + 1, PLATE + 16, MID_Z + 1, PALETTE.ironRivet, 'metal');
  }
  // Hanging Bronze Alarm Bell in center of winch gantry
  g.box(MID_X - 1, WINCH_Y, MID_Z - 1, MID_X + 1, WINCH_Y + 6, MID_Z + 1, PALETTE.ironDark, 'metal');
  g.box(MID_X - 3, WINCH_Y - 5, MID_Z - 3, MID_X + 3, WINCH_Y, MID_Z + 3, PALETTE.bronzeBell, 'metal');
  g.box(MID_X - 4, WINCH_Y - 7, MID_Z - 4, MID_X + 4, WINCH_Y - 5, MID_Z + 4, PALETTE.bronzeBell, 'metal');

  // 7. Iron-Framed Pass-Through Real Glass Guard Windows on All 4 Facades (18 glassPanes)
  // Front facade (4 windows: 2 lower + 2 upper on flank bastions)
  carveIronSentryWindowZ(g, A + 18, FLOOR_Y + 24, D_WALL, 5, 9, 1, paneRecords);
  carveIronSentryWindowZ(g, B - 18, FLOOR_Y + 24, D_WALL, 5, 9, 1, paneRecords);
  carveIronSentryWindowZ(g, A + 18, MID_Y + 20, D_WALL, 5, 8, 1, paneRecords);
  carveIronSentryWindowZ(g, B - 18, MID_Y + 20, D_WALL, 5, 8, 1, paneRecords);
  // Rear facade (4 windows)
  carveIronSentryWindowZ(g, A + 18, FLOOR_Y + 24, C, 5, 9, -1, paneRecords);
  carveIronSentryWindowZ(g, B - 18, FLOOR_Y + 24, C, 5, 9, -1, paneRecords);
  carveIronSentryWindowZ(g, A + 18, MID_Y + 20, C, 5, 8, -1, paneRecords);
  carveIronSentryWindowZ(g, B - 18, MID_Y + 20, C, 5, 8, -1, paneRecords);
  // Left facade (5 windows: 3 lower/mid + 2 upper)
  carveIronSentryWindowX(g, A, FLOOR_Y + 24, C + 18, 5, 9, -1, paneRecords);
  carveIronSentryWindowX(g, A, FLOOR_Y + 24, D_WALL - 18, 5, 9, -1, paneRecords);
  carveIronSentryWindowX(g, A, MID_Y + 20, C + 18, 5, 8, -1, paneRecords);
  carveIronSentryWindowX(g, A, MID_Y + 20, MID_Z, 5, 8, -1, paneRecords);
  carveIronSentryWindowX(g, A, MID_Y + 20, D_WALL - 18, 5, 8, -1, paneRecords);
  // Right facade (5 windows: 3 lower/mid + 2 upper)
  carveIronSentryWindowX(g, B, FLOOR_Y + 24, C + 18, 5, 9, 1, paneRecords);
  carveIronSentryWindowX(g, B, FLOOR_Y + 24, D_WALL - 18, 5, 9, 1, paneRecords);
  carveIronSentryWindowX(g, B, MID_Y + 20, C + 18, 5, 8, 1, paneRecords);
  carveIronSentryWindowX(g, B, MID_Y + 20, MID_Z, 5, 8, 1, paneRecords);
  carveIronSentryWindowX(g, B, MID_Y + 20, D_WALL - 18, 5, 8, 1, paneRecords);

  // 8. Interior Guardroom Furnishings (Winch Counterweights, Gear Racks & Duty Table)
  // West guardroom counterweight stone block & iron winch wheel
  g.box(A + 12, FLOOR_Y + 1, MID_Z - 6, A + 24, FLOOR_Y + 18, MID_Z + 6, PALETTE.stoneDark);
  g.box(A + 16, FLOOR_Y + 18, MID_Z - 2, A + 20, PLATE - 5, MID_Z + 2, PALETTE.ironDark, 'metal');
  // East guardroom duty table & iron weapon rack
  g.box(B - 28, FLOOR_Y + 1, MID_Z + 4, B - 12, FLOOR_Y + 11, MID_Z + 18, PALETTE.timberDark);
  g.box(B - 29, FLOOR_Y + 11, MID_Z + 3, B - 11, FLOOR_Y + 13, MID_Z + 19, PALETTE.timberMid);
  g.box(B - 24, FLOOR_Y + 1, C + 10, B - 12, FLOOR_Y + 20, C + 14, PALETTE.ironMid, 'metal');

  // 9. Iron-Caged Alarm Lanterns (emissive_lamp)
  for (const [lx, ly, lz] of [
    [MID_X - PASS_HW - 6, FLOOR_Y + 34, D_WALL + 5],
    [MID_X + PASS_HW + 6, FLOOR_Y + 34, D_WALL + 5],
    [MID_X - PASS_HW - 6, FLOOR_Y + 34, C - 5],
    [MID_X + PASS_HW + 6, FLOOR_Y + 34, C - 5],
    [A + 22, PLATE - 18, MID_Z],
    [B - 22, PLATE - 18, MID_Z],
    [MID_X - 24, WINCH_Y - 2, MID_Z + 12],
    [MID_X + 24, WINCH_Y - 2, MID_Z + 12],
  ]) {
    buildAlarmLantern(g, lx, ly, lz);
  }

  // 10. Legion Banners & Damp-Proof Archway Curtains (14 clothParts, all pin: 'top')
  // 4 Tall legion banners flanking front & rear archways
  for (const [bx, bz] of [
    [MID_X - PASS_HW - 12, D_WALL + 5],
    [MID_X + PASS_HW + 12, D_WALL + 5],
    [MID_X - PASS_HW - 12, C - 5],
    [MID_X + PASS_HW + 12, C - 5],
  ]) {
    g.box(bx - 5, PLATE - 6, bz - 1, bx + 5, PLATE - 5, bz + 1, PALETTE.ironDark, 'metal');
    clothRecords.push({
      x: bx,
      y: PLATE - 24,
      z: bz,
      w: 0.95,
      h: 2.35,
      tint: PALETTE.bannerCrimson,
    });
  }
  // 2 Damp-proof archway curtains inside front & rear flanks
  clothRecords.push({ x: MID_X - PASS_HW + 4, y: ARCH_SPRING - 10, z: D_WALL - 3, w: 0.85, h: 1.9, tint: PALETTE.curtainSlate });
  clothRecords.push({ x: MID_X + PASS_HW - 4, y: ARCH_SPRING - 10, z: D_WALL - 3, w: 0.85, h: 1.9, tint: PALETTE.curtainSlate });
  // 4 Corner bastion garrison pennants
  for (const [bx, bz] of [
    [A + 8, D_WALL + 5],
    [B - 8, D_WALL + 5],
    [A + 8, C - 5],
    [B - 8, C - 5],
  ]) {
    clothRecords.push({
      x: bx,
      y: PLATE - 18,
      z: bz,
      w: 0.78,
      h: 1.85,
      tint: PALETTE.bannerGold,
    });
  }
  // 4 Side-wall heraldic tapestries
  clothRecords.push({ x: A - 6, y: PLATE - 20, z: C + 28, w: 0.85, h: 2.0, tint: PALETTE.bannerCrimson });
  clothRecords.push({ x: A - 6, y: PLATE - 20, z: D_WALL - 28, w: 0.85, h: 2.0, tint: PALETTE.bannerGold });
  clothRecords.push({ x: B + 6, y: PLATE - 20, z: C + 28, w: 0.85, h: 2.0, tint: PALETTE.bannerCrimson });
  clothRecords.push({ x: B + 6, y: PLATE - 20, z: D_WALL - 28, w: 0.85, h: 2.0, tint: PALETTE.bannerGold });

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
        amplitude: 0.05,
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
    skirtStyle: 'fortified_limestone_gate_piers_and_threshold_slot',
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
  handle.kineticParts = [];
  handle.kineticMetadata = Object.freeze({
    portcullisState: 'half_raised_static',
    liftHeightMeters: +((PORT_BOT - FLOOR_Y) * VS).toFixed(4),
    winchAssembly: 'overhead_counterweight_windlass_and_chains',
  });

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
