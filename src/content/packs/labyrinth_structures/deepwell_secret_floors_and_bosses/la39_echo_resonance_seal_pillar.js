import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const qPaint = (kind, hex, step = 8) => {
  const fn = paint(kind, hex);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
};

export const entryId = 'c9_dws_str_echo_resonance_seal_pillar';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 192;
const H = 188;
const D = 192;

const A = 28;
const B = 164;
const C = 28;
const D_WALL = 164;
const MID_X = 96;
const MID_Z = 96;

const FLOOR_Y = 22;
const MID_Y = 58;
const PLATE = 94;

const PALETTE = Object.freeze({
  basaltDark: qPaint('ashlar', 0x262933, 8),
  basaltMid: qPaint('ashlar', 0x3b404f, 8),
  basaltLight: qPaint('ashlar', 0x586073, 8),
  slatePale: qPaint('ashlar', 0x8d96ab, 8),
  slateIvory: qPaint('ashlar', 0xbac2d4, 8),
  indigoSlateDark: qPaint('tile', 0x2a2f4d, 8),
  indigoSlateMid: qPaint('tile', 0x3e4670, 8),
  bronzeDark: qPaint('metal', 0x69502a, 8),
  bronzeBright: qPaint('metal', 0xc99f4c, 8),
  runeTeal: qPaint('glaze', 0x3b7d8c, 8),
  clothIndigo: 0x2f3b6e,
  clothViolet: 0x574182,
  clothSilver: 0xc2cde0,
  clothGold: 0xd4ad52,
  lampEchoCyan: 0x6ce8ff,
  lampEchoViolet: 0x9b82ff,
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
  shortName: 'echo_resonance_seal_pillar',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  style: 'deepwell_secret_acoustic_seal_pillar_pavilion',
  features: Object.freeze([
    'multi_tier_stepped_dais_arch_piers_and_stele_pedestals_grounded_to_gy0',
    'central_openwork_basalt_and_bronze_ring_echo_resonance_seal_pillar',
    'four_face_fluted_acoustic_reflector_walls_and_stepped_arched_colonnade',
    'multi_tier_stepped_stone_canopy_dome_and_bronze_tuning_fork_spire',
    'acoustic_rune_silk_banners_and_long_seal_curtains',
    'arched_color_framed_pass_through_real_glass_daylight_windows',
    'cyan_violet_resonance_rune_crystal_lamps_and_diagonal_chime_steles',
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
      id: 'echo_resonance_seal_gallery',
      name: 'Echo Resonance Seal Gallery',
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

const KINETIC_METADATA = Object.freeze({
  mode: 'static_voxel_representation',
  suspendedBronzeResonators: Object.freeze([
    Object.freeze({ id: 'ring_lower', gridY: FLOOR_Y + 22, radiusCells: 15, material: 'bronze' }),
    Object.freeze({ id: 'ring_mid', gridY: FLOOR_Y + 42, radiusCells: 14, material: 'bronze' }),
    Object.freeze({ id: 'ring_upper', gridY: FLOOR_Y + 62, radiusCells: 13, material: 'bronze' }),
    Object.freeze({ id: 'tuning_forks_cardinal', count: 4, gridY: FLOOR_Y + 32, material: 'bronze' }),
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

function buildEchoLamp(g, cx, cy, cz, color) {
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 1, cz + 2, PALETTE.bronzeBright, 'metal');
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 5, cz + 2, PALETTE.bronzeBright, 'metal');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(cx + dx, cy - 1, cz + dz, cx + dx, cy + 4, cz + dz, PALETTE.basaltDark, 'metal');
    }
  }
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 3, cz + 1, color, 'emissive_lamp');
}

function carveEchoWindowZ(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clear(wx - halfW, wy - halfH, wz - 5, wx + halfW, wy + halfH, wz + 5);
  g.box(wx - halfW - 2, wy - halfH - 2, wz - 3, wx + halfW + 2, wy - halfH - 1, wz + 3, PALETTE.slateIvory);
  g.box(wx - halfW - 3, wy - halfH - 3, wz + outDir * 2, wx + halfW + 3, wy - halfH - 2, wz + outDir * 5, PALETTE.basaltLight);
  g.box(wx - halfW - 2, wy + halfH + 1, wz - 3, wx + halfW + 2, wy + halfH + 3, wz + 3, PALETTE.runeTeal);
  g.box(wx - halfW, wy + halfH + 3, wz + outDir * 2, wx + halfW, wy + halfH + 5, wz + outDir * 5, PALETTE.bronzeBright, 'metal');
  g.box(wx - halfW - 2, wy - halfH, wz - 3, wx - halfW - 1, wy + halfH, wz + 3, PALETTE.runeTeal);
  g.box(wx + halfW + 1, wy - halfH, wz - 3, wx + halfW + 2, wy + halfH, wz + 3, PALETTE.runeTeal);
  g.box(wx, wy - halfH, wz - 1, wx, wy + halfH, wz + 1, PALETTE.bronzeBright, 'metal');
  g.box(wx - halfW, wy, wz - 1, wx + halfW, wy, wz + 1, PALETTE.bronzeBright, 'metal');

  paneRecords.push({
    x: wx,
    y: wy,
    z: wz,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: 0,
    tint: 0xc2d8ff,
  });
}

function carveEchoWindowX(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clear(wx - 5, wy - halfH, wz - halfW, wx + 5, wy + halfH, wz + halfW);
  g.box(wx - 3, wy - halfH - 2, wz - halfW - 2, wx + 3, wy - halfH - 1, wz + halfW + 2, PALETTE.slateIvory);
  g.box(wx + outDir * 2, wy - halfH - 3, wz - halfW - 3, wx + outDir * 5, wy - halfH - 2, wz + halfW + 3, PALETTE.basaltLight);
  g.box(wx - 3, wy + halfH + 1, wz - halfW - 2, wx + 3, wy + halfH + 3, wz + halfW + 2, PALETTE.runeTeal);
  g.box(wx + outDir * 2, wy + halfH + 3, wz - halfW, wx + outDir * 5, wy + halfH + 5, wz + halfW, PALETTE.bronzeBright, 'metal');
  g.box(wx - 3, wy - halfH, wz - halfW - 2, wx + 3, wy + halfH, wz - halfW - 1, PALETTE.runeTeal);
  g.box(wx - 3, wy - halfH, wz + halfW + 1, wx + 3, wy + halfH, wz + halfW + 2, PALETTE.runeTeal);
  g.box(wx - 1, wy - halfH, wz, wx + 1, wy + halfH, wz, PALETTE.bronzeBright, 'metal');
  g.box(wx - 1, wy, wz - halfW, wx + 1, wy, wz + halfW, PALETTE.bronzeBright, 'metal');

  paneRecords.push({
    x: wx,
    y: wy,
    z: wz,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: Math.PI * 0.5,
    tint: 0xc2d8ff,
  });
}


export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'south_seal_pillar_altar',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.3 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'seal_pillar',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'seal_pillar_station',
      kind: 'station',
      domain: 'echo_resonance',
      socket: 'south_seal_pillar_altar',
      at: Object.freeze([0, 0, 3.9]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.07,10.57,10.82],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"echo_resonance_sanctum","floorId":0,"floorY":0,"ceiling":4,"kind":"seal_sanctum","x":0,"z":0,"hx":3.2,"hz":3.2}],"connectors":[],"targets":[{"id":"target_seal_sanctum","kind":"resonance","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"echo_resonance_sanctum"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"echo_resonance_sanctum","floorId":0,"floorY":0,"ceiling":4,"kind":"seal_sanctum","x":-1.4705,"z":0,"hx":1.7295,"hz":3.2},{"roomId":"echo_resonance_sanctum_alcove","floorId":0,"floorY":0,"ceiling":4,"kind":"alcove","x":1.8545,"z":0,"hx":1.3455,"hz":3.2}],"connectors":[{"id":"door_alt_echo_resonance_sanctum_alcove","kind":"doorway","from":"echo_resonance_sanctum","to":"echo_resonance_sanctum_alcove","points":[[-0.4328,0,0],[1.0472,0,0]]}],"targets":[{"id":"target_seal_sanctum","kind":"resonance","at":[-1.4705,0,0]},{"id":"echo_resonance_sanctum_alcove_target","kind":"room","at":[1.8545,0,0]}],"parts":[{"id":"finish_trim","roomId":"echo_resonance_sanctum"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel) === 1;
  const g = grid(W, H, D, VS);
  const paneRecords = [];
  const clothRecords = [];

  // 1. Multi-Tier Stepped Acoustic Stone Dais & Cardinal Approach Stairs (gy = 0)
  g.box(A - 10, 0, C - 10, B + 10, GRADE, D_WALL + 10, PALETTE.basaltDark);
  g.box(A - 8, GRADE + 1, C - 8, B + 8, FLOOR_Y - 4, D_WALL + 8, PALETTE.basaltMid);
  g.box(A - 6, FLOOR_Y - 3, C - 6, B + 6, FLOOR_Y - 1, D_WALL + 6, PALETTE.slatePale);
  g.box(A - 7, FLOOR_Y - 1, C - 7, B + 7, FLOOR_Y, D_WALL + 7, PALETTE.slateIvory);

  // Cardinal stepped stone stairs grounded to gy = 0 on front & rear
  for (let s = 0; s < 5; s++) {
    const syTop = FLOOR_Y - s * 4;
    const szF0 = D_WALL + 8 + s * 2;
    const szR1 = C - 8 - s * 2;
    const col = s % 2 === 0 ? PALETTE.slatePale : PALETTE.slateIvory;
    g.box(MID_X - 18, 0, szF0, MID_X + 18, Math.max(2, syTop), szF0 + 2, col);
    g.box(MID_X - 18, 0, szR1 - 2, MID_X + 18, Math.max(2, syTop), szR1, col);
  }
  // Resonance boundary stele pedestals flanking front & rear stairs (grounded to gy = 0)
  for (const side of [-1, 1]) {
    for (const sz of [D_WALL + 12, C - 12]) {
      const sx = MID_X + side * 21;
      g.box(sx - 3, 0, sz - 3, sx + 3, FLOOR_Y + 10, sz + 3, PALETTE.basaltDark);
      g.box(sx - 2, FLOOR_Y + 10, sz - 2, sx + 2, FLOOR_Y + 18, sz + 2, PALETTE.basaltLight);
      g.box(sx - 1, FLOOR_Y + 12, sz - 1, sx + 1, FLOOR_Y + 16, sz + 1, PALETTE.lampEchoCyan, 'emissive_lamp');
      g.box(sx - 3, FLOOR_Y + 18, sz - 3, sx + 3, FLOOR_Y + 20, sz + 3, PALETTE.bronzeBright, 'metal');
    }
  }

  // 2. Central Openwork Basalt & Bronze-Ring Echo Resonance Seal Pillar (gy = 0..162)
  // Grounded octagonal basalt pedestal
  g.box(MID_X - 16, 0, MID_Z - 16, MID_X + 16, FLOOR_Y + 4, MID_Z + 16, PALETTE.basaltDark);
  g.box(MID_X - 13, FLOOR_Y + 4, MID_Z - 13, MID_X + 13, FLOOR_Y + 8, MID_Z + 13, PALETTE.basaltLight);
  g.box(MID_X - 14, FLOOR_Y + 7, MID_Z - 14, MID_X + 14, FLOOR_Y + 8, MID_Z + 14, PALETTE.bronzeBright, 'metal');

  // Towering openwork basalt seal pillar (4 corner basalt ribs enclosing glowing rune core)
  const PILLAR_TOP = PLATE + 66; // 160
  for (const dx of [-8, 8]) {
    for (const dz of [-8, 8]) {
      g.box(MID_X + dx - 2, FLOOR_Y + 8, MID_Z + dz - 2, MID_X + dx + 2, PILLAR_TOP, MID_Z + dz + 2, PALETTE.basaltDark);
      g.box(MID_X + dx - 1, FLOOR_Y + 10, MID_Z + dz - 1, MID_X + dx + 1, PILLAR_TOP - 2, MID_Z + dz + 1, PALETTE.slatePale);
    }
  }
  // Recessed glowing cyan-violet resonance rune core spine inside the openwork pillar
  for (let ry = FLOOR_Y + 12; ry <= PILLAR_TOP - 8; ry += 10) {
    const rCol = (ry / 10) % 2 === 0 ? PALETTE.lampEchoCyan : PALETTE.lampEchoViolet;
    g.box(MID_X - 3, ry, MID_Z - 3, MID_X + 3, ry + 5, MID_Z + 3, rCol, 'emissive_lamp');
    // Transverse basalt baffle collar
    g.box(MID_X - 9, ry + 6, MID_Z - 9, MID_X + 9, ry + 8, MID_Z + 9, PALETTE.basaltMid);
    g.clear(MID_X - 5, ry + 6, MID_Z - 5, MID_X + 5, ry + 8, MID_Z + 5);
  }
  // 3 Cantilevered Concentric Bronze Acoustic Resonance Rings around the pillar
  for (const [ringY, rHalf] of [
    [FLOOR_Y + 22, 15],
    [FLOOR_Y + 42, 14],
    [FLOOR_Y + 62, 13],
  ]) {
    g.box(MID_X - rHalf, ringY, MID_Z - rHalf, MID_X + rHalf, ringY + 2, MID_Z + rHalf, PALETTE.bronzeBright, 'metal');
    g.clear(MID_X - rHalf + 3, ringY, MID_Z - rHalf + 3, MID_X + rHalf - 3, ringY + 2, MID_Z + rHalf - 3);
  }
  // 4 Static Suspended Bronze Tuning Forks mounted on cardinal faces of the pillar
  for (const [fx, fz] of [
    [MID_X, MID_Z + 14],
    [MID_X, MID_Z - 14],
    [MID_X - 14, MID_Z],
    [MID_X + 14, MID_Z],
  ]) {
    g.box(fx - 1, FLOOR_Y + 30, fz - 1, fx + 1, FLOOR_Y + 34, fz + 1, PALETTE.bronzeDark, 'metal');
    g.box(fx - 2, FLOOR_Y + 34, fz - 2, fx - 1, FLOOR_Y + 42, fz - 1, PALETTE.bronzeBright, 'metal');
    g.box(fx + 1, FLOOR_Y + 34, fz + 1, fx + 2, FLOOR_Y + 42, fz + 2, PALETTE.bronzeBright, 'metal');
  }

  // 3. Four-Face Fluted Acoustic Reflector Walls & Stepped Arched Colonnade (FLOOR_Y..PLATE)
  g.box(A, FLOOR_Y, C, B, PLATE, C + 3, PALETTE.basaltMid);
  g.box(A, FLOOR_Y, D_WALL - 3, B, PLATE, D_WALL, PALETTE.basaltMid);
  g.box(A, FLOOR_Y, C, A + 3, PLATE, D_WALL, PALETTE.basaltMid);
  g.box(B - 3, FLOOR_Y, C, B, PLATE, D_WALL, PALETTE.basaltMid);

  // Horizontal acoustic frieze, bronze resonance band & pale-slate cornice around all 4 faces
  for (const [bandY, bandCol, mat] of [
    [FLOOR_Y + 12, PALETTE.slatePale, undefined],
    [MID_Y, PALETTE.bronzeBright, 'metal'],
    [PLATE - 3, PALETTE.slateIvory, undefined],
  ]) {
    g.box(A - 3, bandY, C - 3, B + 3, bandY + 2, C + 1, bandCol, mat);
    g.box(A - 3, bandY, D_WALL - 1, B + 3, bandY + 2, D_WALL + 3, bandCol, mat);
    g.box(A - 3, bandY, C - 3, A + 1, bandY + 2, D_WALL + 3, bandCol, mat);
    g.box(B - 1, bandY, C - 3, B + 3, bandY + 2, D_WALL + 3, bandCol, mat);
  }

  // Vertical acoustic reflector fluted stone piers grounded to gy = 0 on all 4 facades
  for (const px of [A + 20, A + 42, MID_X - 18, MID_X + 18, B - 42, B - 20]) {
    g.box(px - 2, 0, D_WALL - 1, px + 2, FLOOR_Y + 6, D_WALL + 5, PALETTE.basaltDark);
    g.box(px - 2, FLOOR_Y + 6, D_WALL - 1, px + 2, PLATE, D_WALL + 3, PALETTE.slatePale);
    g.box(px - 2, 0, C - 5, px + 2, FLOOR_Y + 6, C + 1, PALETTE.basaltDark);
    g.box(px - 2, FLOOR_Y + 6, C - 3, px + 2, PLATE, C + 1, PALETTE.slatePale);
  }
  for (const pz of [C + 20, C + 42, MID_Z - 18, MID_Z + 18, D_WALL - 42, D_WALL - 20]) {
    g.box(A - 5, 0, pz - 2, A + 1, FLOOR_Y + 6, pz + 2, PALETTE.basaltDark);
    g.box(A - 3, FLOOR_Y + 6, pz - 2, A + 1, PLATE, pz + 2, PALETTE.slatePale);
    g.box(B - 1, 0, pz - 2, B + 5, FLOOR_Y + 6, pz + 2, PALETTE.basaltDark);
    g.box(B - 1, FLOOR_Y + 6, pz - 2, B + 3, PLATE, pz + 2, PALETTE.slatePale);
  }
  // Heavy corner acoustic bastion piers grounded to gy = 0 with bronze resonance capitals
  for (const [cx, cz] of [
    [A, C],
    [B, C],
    [A, D_WALL],
    [B, D_WALL],
  ]) {
    g.box(cx - 5, 0, cz - 5, cx + 5, FLOOR_Y + 8, cz + 5, PALETTE.basaltDark);
    g.box(cx - 4, FLOOR_Y + 8, cz - 4, cx + 4, PLATE + 2, cz + 4, PALETTE.slatePale);
    g.box(cx - 5, PLATE - 5, cz - 5, cx + 5, PLATE - 2, cz + 5, PALETTE.bronzeBright, 'metal');
  }

  // 4. Four Cardinal Arched Portals / Acoustic Niches using wallFrame + steppedPier + archRing
  const DOOR_HW = 12;
  const DOOR_SPRING = FLOOR_Y + 28;
  const DOOR_TOP = DOOR_SPRING + DOOR_HW;
  for (const [faceName, planeZ] of [
    ['front', D_WALL],
    ['rear', C],
  ]) {
    const stamp = wallFrame(g, faceName, planeZ);
    g.clear(MID_X - DOOR_HW, FLOOR_Y + 1, planeZ - 5, MID_X + DOOR_HW, DOOR_TOP, planeZ + 5);
    steppedPier(stamp, {
      center: MID_X - DOOR_HW - 2,
      base: FLOOR_Y,
      spring: DOOR_SPRING,
      half: 2,
      stone: PALETTE.slatePale,
      trim: PALETTE.slateIvory,
    });
    steppedPier(stamp, {
      center: MID_X + DOOR_HW + 2,
      base: FLOOR_Y,
      spring: DOOR_SPRING,
      half: 2,
      stone: PALETTE.slatePale,
      trim: PALETTE.slateIvory,
    });
    archRing(stamp, {
      center: MID_X,
      spring: DOOR_SPRING,
      radius: DOOR_HW,
      thickness: 4,
      depth: 4,
      stone: PALETTE.slateIvory,
      joint: PALETTE.runeTeal,
      key: PALETTE.bronzeBright,
    });
  }
  // Left & Right cardinal acoustic reflector arches framing tall central windows
  for (const [faceName, planeX] of [
    ['left', A],
    ['right', B],
  ]) {
    const stamp = wallFrame(g, faceName, planeX);
    steppedPier(stamp, {
      center: MID_Z - 14,
      base: FLOOR_Y,
      spring: DOOR_SPRING,
      half: 2,
      stone: PALETTE.slatePale,
      trim: PALETTE.slateIvory,
    });
    steppedPier(stamp, {
      center: MID_Z + 14,
      base: FLOOR_Y,
      spring: DOOR_SPRING,
      half: 2,
      stone: PALETTE.slatePale,
      trim: PALETTE.slateIvory,
    });
    archRing(stamp, {
      center: MID_Z,
      spring: DOOR_SPRING,
      radius: 12,
      thickness: 4,
      depth: 4,
      stone: PALETTE.slateIvory,
      joint: PALETTE.runeTeal,
      key: PALETTE.bronzeBright,
    });
  }

  // 5. Arched Color-Framed Pass-Through Real Glass Windows on All 4 Facades (20 wall panes)
  // Front facade (5 panes)
  carveEchoWindowZ(g, A + 31, FLOOR_Y + 24, D_WALL, 6, 9, 1, paneRecords);
  carveEchoWindowZ(g, B - 31, FLOOR_Y + 24, D_WALL, 6, 9, 1, paneRecords);
  carveEchoWindowZ(g, A + 31, PLATE - 15, D_WALL, 5, 6, 1, paneRecords);
  carveEchoWindowZ(g, B - 31, PLATE - 15, D_WALL, 5, 6, 1, paneRecords);
  carveEchoWindowZ(g, MID_X, PLATE - 12, D_WALL, 6, 5, 1, paneRecords);
  // Rear facade (5 panes)
  carveEchoWindowZ(g, A + 31, FLOOR_Y + 24, C, 6, 9, -1, paneRecords);
  carveEchoWindowZ(g, B - 31, FLOOR_Y + 24, C, 6, 9, -1, paneRecords);
  carveEchoWindowZ(g, A + 31, PLATE - 15, C, 5, 6, -1, paneRecords);
  carveEchoWindowZ(g, B - 31, PLATE - 15, C, 5, 6, -1, paneRecords);
  carveEchoWindowZ(g, MID_X, PLATE - 12, C, 6, 5, -1, paneRecords);
  // Left facade (5 panes)
  carveEchoWindowX(g, A, FLOOR_Y + 24, C + 31, 6, 9, -1, paneRecords);
  carveEchoWindowX(g, A, FLOOR_Y + 26, MID_Z, 8, 11, -1, paneRecords);
  carveEchoWindowX(g, A, FLOOR_Y + 24, D_WALL - 31, 6, 9, -1, paneRecords);
  carveEchoWindowX(g, A, PLATE - 15, C + 31, 5, 6, -1, paneRecords);
  carveEchoWindowX(g, A, PLATE - 15, D_WALL - 31, 5, 6, -1, paneRecords);
  // Right facade (5 panes)
  carveEchoWindowX(g, B, FLOOR_Y + 24, C + 31, 6, 9, 1, paneRecords);
  carveEchoWindowX(g, B, FLOOR_Y + 26, MID_Z, 8, 11, 1, paneRecords);
  carveEchoWindowX(g, B, FLOOR_Y + 24, D_WALL - 31, 6, 9, 1, paneRecords);
  carveEchoWindowX(g, B, PLATE - 15, C + 31, 5, 6, 1, paneRecords);
  carveEchoWindowX(g, B, PLATE - 15, D_WALL - 31, 5, 6, 1, paneRecords);

  // 6. Multi-Tier Stepped Stone Canopy Dome & Bronze Tuning-Fork Finial Spire (PLATE..184)
  // Lower stepped indigo-slate & basalt canopy tier (PLATE..PLATE + 26)
  const CANOPY_SPAN = Math.floor((B - A) * 0.5) + 12; // 80
  for (let step = 0; step <= 26; step += 2) {
    const ry = PLATE + step;
    const hw = CANOPY_SPAN - Math.round(step * 1.7);
    const col = step % 6 === 0 ? PALETTE.bronzeBright : step % 4 === 0 ? PALETTE.indigoSlateDark : PALETTE.indigoSlateMid;
    const mat = step % 6 === 0 ? 'metal' : undefined;
    g.box(MID_X - hw, ry, MID_Z - hw, MID_X + hw, ry + 2, MID_Z + hw, col, mat);
    if (hw > 14) {
      g.clear(MID_X - hw + 5, ry, MID_Z - hw + 5, MID_X + hw - 5, ry + 2, MID_Z + hw - 5);
    }
  }
  // Upper Acoustic Clerestory Drum (PLATE + 26..PLATE + 44) with 4 cardinal glass panes
  const DRUM_Y0 = PLATE + 26; // 120
  const DRUM_Y1 = PLATE + 44; // 138
  const DRUM_HW = 32;
  g.box(MID_X - DRUM_HW, DRUM_Y0, MID_Z - DRUM_HW, MID_X + DRUM_HW, DRUM_Y1, MID_Z + DRUM_HW, PALETTE.basaltLight);
  g.clear(MID_X - DRUM_HW + 4, DRUM_Y0 + 1, MID_Z - DRUM_HW + 4, MID_X + DRUM_HW - 4, DRUM_Y1 - 2, MID_Z + DRUM_HW - 4);
  // 4 Clerestory daylight openings + real glass panes
  g.clear(MID_X - 10, DRUM_Y0 + 4, MID_Z + DRUM_HW - 5, MID_X + 10, DRUM_Y1 - 4, MID_Z + DRUM_HW + 1);
  g.clear(MID_X - 10, DRUM_Y0 + 4, MID_Z - DRUM_HW - 1, MID_X + 10, DRUM_Y1 - 4, MID_Z - DRUM_HW + 5);
  g.clear(MID_X - DRUM_HW - 1, DRUM_Y0 + 4, MID_Z - 10, MID_X - DRUM_HW + 5, DRUM_Y1 - 4, MID_Z + 10);
  g.clear(MID_X + DRUM_HW - 5, DRUM_Y0 + 4, MID_Z - 10, MID_X + DRUM_HW + 1, DRUM_Y1 - 4, MID_Z + 10);
  paneRecords.push({ x: MID_X, y: DRUM_Y0 + 9, z: MID_Z + DRUM_HW - 1, w: +(20 * VS).toFixed(4), h: +(10 * VS).toFixed(4), rotY: 0, tint: 0xc2d8ff });
  paneRecords.push({ x: MID_X, y: DRUM_Y0 + 9, z: MID_Z - DRUM_HW + 1, w: +(20 * VS).toFixed(4), h: +(10 * VS).toFixed(4), rotY: 0, tint: 0xc2d8ff });
  paneRecords.push({ x: MID_X - DRUM_HW + 1, y: DRUM_Y0 + 9, z: MID_Z, w: +(20 * VS).toFixed(4), h: +(10 * VS).toFixed(4), rotY: Math.PI * 0.5, tint: 0xc2d8ff });
  paneRecords.push({ x: MID_X + DRUM_HW - 1, y: DRUM_Y0 + 9, z: MID_Z, w: +(20 * VS).toFixed(4), h: +(10 * VS).toFixed(4), rotY: Math.PI * 0.5, tint: 0xc2d8ff });

  // Stepped Cupola Cap (DRUM_Y1..164) & Bifurcated Bronze Tuning-Fork Spire (164..184)
  for (let s = 0; s <= 24; s += 2) {
    const ry = DRUM_Y1 + s;
    const t = s / 24;
    const r = Math.max(4, Math.round(34 * Math.sqrt(Math.max(0, 1 - t * t))));
    const dCol = s % 6 === 0 ? PALETTE.bronzeBright : PALETTE.indigoSlateDark;
    const mat = s % 6 === 0 ? 'metal' : undefined;
    g.box(MID_X - r, ry, MID_Z - r, MID_X + r, ry + 2, MID_Z + r, dCol, mat);
    if (r > 8) {
      g.clear(MID_X - r + 4, ry, MID_Z - r + 4, MID_X + r - 4, ry + 2, MID_Z + r - 4);
    }
  }
  const SPIRE_Y = DRUM_Y1 + 26; // 164
  g.box(MID_X - 4, SPIRE_Y, MID_Z - 4, MID_X + 4, SPIRE_Y + 4, MID_Z + 4, PALETTE.bronzeBright, 'metal');
  // Twin vertical bronze tuning-fork tines cradling glowing cyan-violet resonance crystal
  g.box(MID_X - 5, SPIRE_Y + 4, MID_Z - 1, MID_X - 3, SPIRE_Y + 18, MID_Z + 1, PALETTE.bronzeBright, 'metal');
  g.box(MID_X + 3, SPIRE_Y + 4, MID_Z - 1, MID_X + 5, SPIRE_Y + 18, MID_Z + 1, PALETTE.bronzeBright, 'metal');
  g.box(MID_X - 2, SPIRE_Y + 6, MID_Z - 2, MID_X + 2, SPIRE_Y + 14, MID_Z + 2, PALETTE.lampEchoViolet, 'emissive_lamp');

  // 7. Interior Diagonal Acoustic Chime Steles & Cyan-Violet Resonance Lamps (emissive_lamp)
  for (const [sx, sz] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ]) {
    const px = MID_X + sx * 34;
    const pz = MID_Z + sz * 34;
    g.box(px - 4, FLOOR_Y + 1, pz - 4, px + 4, FLOOR_Y + 14, pz + 4, PALETTE.basaltDark);
    g.box(px - 3, FLOOR_Y + 14, pz - 3, px + 3, FLOOR_Y + 26, pz + 3, PALETTE.basaltLight);
    g.box(px - 4, FLOOR_Y + 26, pz - 4, px + 4, FLOOR_Y + 28, pz + 4, PALETTE.bronzeBright, 'metal');
    const lCol = (sx + sz) === 0 ? PALETTE.lampEchoCyan : PALETTE.lampEchoViolet;
    buildEchoLamp(g, px, FLOOR_Y + 30, pz, lCol);
  }
  // 4 Exterior archway resonance crystal lamps
  for (const [lx, lz, lCol] of [
    [MID_X - 18, D_WALL + 4, PALETTE.lampEchoCyan],
    [MID_X + 18, D_WALL + 4, PALETTE.lampEchoViolet],
    [MID_X - 18, C - 4, PALETTE.lampEchoViolet],
    [MID_X + 18, C - 4, PALETTE.lampEchoCyan],
  ]) {
    buildEchoLamp(g, lx, FLOOR_Y + 36, lz, lCol);
  }

  // 8. Acoustic Rune Silk Banners & Long Seal Curtains (16 clothParts, all pin: 'top')
  // 4 Portal flanking long seal curtains
  for (const [bx, bz, col] of [
    [MID_X - 15, D_WALL + 4, PALETTE.clothIndigo],
    [MID_X + 15, D_WALL + 4, PALETTE.clothViolet],
    [MID_X - 15, C - 4, PALETTE.clothViolet],
    [MID_X + 15, C - 4, PALETTE.clothIndigo],
  ]) {
    clothRecords.push({ x: bx, y: DOOR_SPRING, z: bz, w: 0.82, h: 2.0, tint: col });
  }
  // 4 Corner acoustic rune silk banners
  for (const [bx, bz, col] of [
    [A - 6, C + 14, PALETTE.clothGold],
    [B + 6, C + 14, PALETTE.clothSilver],
    [A - 6, D_WALL - 14, PALETTE.clothSilver],
    [B + 6, D_WALL - 14, PALETTE.clothGold],
  ]) {
    g.box(bx - 1, PLATE - 7, bz - 1, bx + 1, PLATE - 6, bz + 1, PALETTE.bronzeBright, 'metal');
    clothRecords.push({ x: bx, y: PLATE - 19, z: bz, w: 0.8, h: 1.95, tint: col });
  }
  // 4 Side colonnade acoustic silk drapes
  for (const [bx, bz, col] of [
    [A - 6, MID_Z - 14, PALETTE.clothIndigo],
    [A - 6, MID_Z + 14, PALETTE.clothViolet],
    [B + 6, MID_Z - 14, PALETTE.clothViolet],
    [B + 6, MID_Z + 14, PALETTE.clothIndigo],
  ]) {
    clothRecords.push({ x: bx, y: PLATE - 18, z: bz, w: 0.8, h: 1.85, tint: col });
  }
  // 4 Interior seal banners framing the central pillar
  for (const [sx, sz, col] of [
    [-1, -1, PALETTE.clothSilver],
    [1, -1, PALETTE.clothGold],
    [-1, 1, PALETTE.clothGold],
    [1, 1, PALETTE.clothSilver],
  ]) {
    clothRecords.push({
      x: MID_X + sx * 22,
      y: PLATE - 14,
      z: MID_Z + sz * 22,
      w: 0.78,
      h: 2.05,
      tint: col,
    });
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
        phase: idx * 0.49,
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
    skirtStyle: 'multi_tier_stepped_basalt_acoustic_dais',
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
  handle.kineticMetadata = KINETIC_METADATA;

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
