/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/hm_04_counterweight_secret_lift.js
 * Skill 15 Mastercraft labyrinth mechanism module (HM-04 Seat 1):
 * `c9_dws_str_counterweight_secret_lift` (古老配重秘梯 / Counterweight Masonry Secret Lift).
 *
 * Ancient deepwell stone-and-bronze counterweight elevator shaft:
 * - Grounded at y = 0 on a dressed basalt-and-limestone landing platform inlaid with carved
 *   bronze-and-stone rune floor markers and recessed lift/counterweight buffer sumps.
 * - Twin monumental basalt-and-limestone guide piers with bronze vertical guide tracks, rear
 *   buttressed depth-gauge masonry backwall, and a recessed west counterweight guide channel
 *   holding a suspended carved-granite monolith counterweight block.
 * - Open timber-and-iron caged lift platform suspended by twin heavy iron link chains from
 *   overhead bronze crown pulley sheaves and a coaxial toothed ratchet wheel with locking pawl.
 * - East stone-and-bronze lever-brake console linked by a vertical iron control rod to the
 *   overhead ratchet brake mechanism.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const ITEM_ID = 'c9_dws_str_counterweight_secret_lift';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.04; // <= 0.04m vehicles_ships_and_mechanisms V3 standard
const DIM_X = 112; // 4.48m counterweight shaft + lift bay + brake console
const DIM_Y = 140; // 5.60m landing floor to overhead crown pulley gantry
const DIM_Z = 96; // 3.84m front rune landing -> lift shaft -> rear buttressed wall

const LIFT_CX = 56;
const LIFT_CZ = 50;
const CW_CX = 21;
const CROWN_Y = 126;

export const facadePlan = Object.freeze({
  a: 10,
  b: 102,
  c: 10,
  d: 86,
  grade: 0,
  plate: 120,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Occupied bounds span x = 4..107 (cx = 56), z = 4..91 (cz = 48), y = 0..136 (minY = 0)
const NOMINAL_CX = 56;
const NOMINAL_CZ = 48;
const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(114 * VOXEL_SIZE)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'deepwell_lift_boarding_landing',
      name: '深井秘梯符文登梯台',
      floor: 1,
      floorYMeters: r3(6 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 28, x1: 104, y0: 6, y1: 60, z0: 6, z1: 35 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'counterweight_lift_cage_deck',
      name: '铁木吊笼梯厢甲板',
      floor: 1,
      floorYMeters: r3(17 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 42, x1: 70, y0: 17, y1: 48, z0: 37, z1: 63 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([]),
  doors: Object.freeze([
    Object.freeze({
      id: 'lift_cage_front_gate',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(30 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 44, x1: 68, y0: 17, y1: 47, z0: 35, z1: 38 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  name: '古老配重秘梯',
  nameZh: '古老配重秘梯',
  nameEn: 'Counterweight Masonry Secret Lift',
  lore: '深井迷宫玄武岩与青灰石砌筑的双柱升降井架，铁木护笼梯厢由双股重铁链悬吊于顶部青铜冠轮滑车与棘齿制动轮之下，西侧凹槽悬垂雕纹花岗岩巨石配重块，东台设杠杆制动闸与地面符文标刻。',
  category: 'building',
  archetype: 'LabyrinthInhabitedStructureBase',
  baseClass: 'LabyrinthInhabitedStructureBase',
  polityId: 'ancient_deepwell_builders',
  grade: 0,
  footprintW: r3(104 * VOXEL_SIZE),
  footprintD: r3(88 * VOXEL_SIZE),
  totalHeightM: r3(137 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['labyrinth', 'deepwell', 'elevator', 'counterweight', 'mechanism', 'masonry']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_lift_boarding_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.24, z: -1.12 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.24, z: -0.52 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.24, z: -1.24 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_lift_cage_control',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.68, z: -0.1 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.2, z: -0.36 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.68, z: 0.1 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_east_brake_lever',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.44, y: 0.24, z: -0.78 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.44, y: 0.96, z: -0.16 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.44, y: 0.24, z: -0.92 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_lift_depth_gauge_text',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.68, z: 0.3 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.28, z: 0.72 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.68, z: 0.18 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'lift_boarding_door', kind: 'door', socket: 'sock_lift_boarding_door', at: localNominal(LIFT_CX, 6, 35) }),
    Object.freeze({ id: 'lift_cage_control', kind: 'control', socket: 'sock_lift_cage_control', at: localNominal(LIFT_CX, 30, 39) }),
    Object.freeze({ id: 'east_brake_lever', kind: 'control', socket: 'sock_east_brake_lever', at: localNominal(92, 24, 44) }),
    Object.freeze({ id: 'lift_depth_gauge_text', kind: 'text', socket: 'sock_lift_depth_gauge_text', at: localNominal(56, 32, 66) }),
  ]),
});

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([4.48, 5.6, 3.84]), options: Object.freeze(['hm04_lift_plan']) }),
    Object.freeze({ id: 'trim_slot', kind: 'wall', at: Object.freeze([0, 0, -1.0]), yaw: 0, sizeM: Object.freeze([1.0, 2.0, 0.2]), options: Object.freeze(['basalt_trim']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'hm04_lift_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'deepwell_lift_landing', floorId: 0, floorY: 0, ceiling: 4.5, kind: 'lobby', x: 0, z: -1.0, hx: 1.6, hz: 0.6 }),
        Object.freeze({ roomId: 'lift_cage_bay', floorId: 0, floorY: 0, ceiling: 4.5, kind: 'shaft', x: 0, z: 0.2, hx: 0.6, hz: 0.5 }),
      ]),
      connectors: Object.freeze([
        Object.freeze({
          id: 'lift_gate_entry',
          kind: 'doorway',
          from: 'deepwell_lift_landing',
          to: 'lift_cage_bay',
          points: Object.freeze([Object.freeze([0, 0, -0.5]), Object.freeze([0, 0, -0.1])]),
        }),
      ]),
      targets: Object.freeze([
        Object.freeze({ id: 't_lift_board', kind: 'board', at: Object.freeze([0, 0, -1.0]) }),
        Object.freeze({ id: 't_lift_cage', kind: 'room', at: Object.freeze([0, 0, 0.2]) }),
        Object.freeze({ id: 't_brake_console', kind: 'operate', at: Object.freeze([1.44, 0, -0.78]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'trim_slot', roomId: 'deepwell_lift_landing' }),
      ]),
    }),
    Object.freeze({ id: 'basalt_trim', kind: 'wall', material: 'basalt_ashlar' }),
  ]),
});

const KINETIC_METADATA = Object.freeze({
  liftTravelAxis: Object.freeze([0, 1, 0]),
  liftTravelRangeMeters: Object.freeze([r3(14 * VOXEL_SIZE), r3(82 * VOXEL_SIZE)]),
  counterweightTravelRangeMeters: Object.freeze([r3(82 * VOXEL_SIZE), r3(14 * VOXEL_SIZE)]),
  crownPulleyAxis: Object.freeze([0, 0, 1]),
  crownPulleyPivot: localNominal(LIFT_CX, CROWN_Y, LIFT_CZ),
  counterweightPulleyPivot: localNominal(CW_CX, CROWN_Y, LIFT_CZ),
  ratchetBrakeAxis: Object.freeze([0, 0, 1]),
  ratchetBrakePivot: localNominal(77, CROWN_Y, LIFT_CZ),
  brakeLeverPivot: localNominal(92, 24, 44),
});

const FACILITIES = Object.freeze({
  mechanisms: Object.freeze([
    Object.freeze({
      id: 'counterweight_lift_cage',
      type: 'counterweight_elevator',
      axis: Object.freeze([0, 1, 0]),
      pivot: localNominal(LIFT_CX, 16, LIFT_CZ),
      travelMeters: r3(68 * VOXEL_SIZE),
    }),
    Object.freeze({
      id: 'crown_bronze_pulley_and_ratchet',
      type: 'crown_pulley_ratchet',
      axis: Object.freeze([0, 0, 1]),
      pivot: localNominal(LIFT_CX, CROWN_Y, LIFT_CZ),
      gearRatio: 1.0,
    }),
    Object.freeze({
      id: 'east_landing_brake_lever',
      type: 'lever_brake_console',
      axis: Object.freeze([0, 0, 1]),
      pivot: localNominal(92, 24, 44),
      gearRatio: 0.5,
    }),
  ]),
});

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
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
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addBeam(g, p0, p1, r, color, mat = 1) {
  const [x0, y0, z0] = p0;
  const [x1, y1, z1] = p1;
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / Math.max(1, steps);
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    clampBox(g, x - r, y - r, z - r, x + r, y + r, z + r, color, mat);
  }
}

// Bronze crown pulley sheave wheel in the XY plane
function addPulleySheave(g, cx, cy, z0, z1, radius, P) {
  for (let dx = -radius; dx <= radius; dx += 1) {
    for (let dy = -radius; dy <= radius; dy += 1) {
      const dist = Math.hypot(dx, dy);
      const isFlange = dist >= radius - 2.2 && dist <= radius;
      const isGroove = dist >= radius - 3.4 && dist < radius - 2.2;
      const isHub = dist <= 3.0;
      const isSpoke =
        !isHub &&
        dist < radius - 2.5 &&
        (Math.abs(dx) <= 1.0 || Math.abs(dy) <= 1.0 || Math.abs(Math.abs(dx) - Math.abs(dy)) <= 1.0);
      if (!isFlange && !isGroove && !isHub && !isSpoke) continue;
      if (isGroove) {
        // Recessed central chain groove between outer bronze cheek flanges
        clampBox(g, cx + dx, cy + dy, z0 + 2, cx + dx, cy + dy, z1 - 2, P.ironDark, 'forged_metal');
      } else {
        const col = isHub ? P.ironDark : isFlange ? P.bronzeBright : P.bronzeMid;
        clampBox(g, cx + dx, cy + dy, z0, cx + dx, cy + dy, z1, col, 'forged_metal');
      }
    }
  }
}

// Toothed bronze ratchet wheel in the XY plane
function addRatchetWheel(g, cx, cy, z0, z1, radius, teethCount, P) {
  for (let dx = -radius - 3; dx <= radius + 3; dx += 1) {
    for (let dy = -radius - 3; dy <= radius + 3; dy += 1) {
      const dist = Math.hypot(dx, dy);
      const isBody = dist <= radius;
      let isTooth = false;
      if (dist > radius && dist <= radius + 2.5) {
        const ang = Math.atan2(dy, dx);
        const phase = ((ang / (Math.PI * 2)) * teethCount + teethCount) % 1;
        if (phase < 0.42) isTooth = true;
      }
      if (!isBody && !isTooth) continue;
      const isHub = dist <= 2.8;
      const col = isHub ? P.ironDark : isTooth ? P.bronzeBright : P.bronzeDark;
      clampBox(g, cx + dx, cy + dy, z0, cx + dx, cy + dy, z1, col, 'forged_metal');
    }
  }
}

export function build(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    basaltDeep: 0x2b3036,
    basaltDark: coarsePaint('ashlar', 0x3b4148, 4),
    basaltMid: coarsePaint('ashlar', 0x4f565e, 4),
    limestoneMid: coarsePaint('ashlar', 0x7d7a70, 4),
    limestoneLight: 0x9e9a8e,
    graniteBody: coarsePaint('ashlar', 0x696c70, 4),
    graniteLight: 0x8a8f94,
    oakDark: coarsePaint('timber', 0x4d3523, 4),
    oakBody: coarsePaint('timber', 0x6b4b32, 4),
    oakTrim: 0x876142,
    ironDark: 0x262b30,
    ironMid: 0x3d444c,
    ironLight: 0x5c656e,
    bronzeDark: 0x805e2c,
    bronzeMid: 0xb3863e,
    bronzeBright: 0xd9ad57,
    verdigris: 0x4b786a,
    runeGlow: 0x75c9b8,
    sconceGlow: 0xffd984,
  };

  // =========================================================================
  // 1. GROUNDED DEEPWELL LANDING, BUFFER SUMPS & CARVED RUNE FLOOR MARKERS
  // =========================================================================
  // Full grounded masonry foundation slab at y = 0..5 (x = 4..107, z = 4..91)
  clampBox(g, 4, 0, 4, 107, 5, 91, P.basaltDark, 'ashlar');
  // Dressed limestone boarding landing surface (z = 6..34, y = 5)
  clampBox(g, 10, 5, 6, 102, 5, 34, P.limestoneMid, 'ashlar');
  // Stepped entry threshold apron on front (-Z, z = 4..8)
  clampBox(g, 34, 0, 4, 78, 3, 7, P.basaltMid, 'ashlar');
  clampBox(g, 36, 4, 7, 76, 5, 9, P.limestoneLight, 'ashlar');

  // Recessed shock-absorber sump pits under the lift cage and west counterweight channel
  g.clearBox(41, 2, 36, 71, 6, 64);
  clampBox(g, 41, 1, 36, 71, 1, 64, P.basaltDeep, 'ashlar');
  g.clearBox(15, 2, 42, 27, 6, 58);
  clampBox(g, 15, 1, 42, 27, 1, 58, P.basaltDeep, 'ashlar');

  // Carved bronze-and-rune deepwell floor marker ring & alignment chevrons on the front landing (z = 12..32)
  for (let dx = -12; dx <= 12; dx += 1) {
    for (let dz = -10; dz <= 10; dz += 1) {
      const dist = Math.hypot(dx, dz);
      if (dist >= 8.2 && dist <= 10.2) {
        const col = (Math.abs(dx) + Math.abs(dz)) % 4 === 0 ? P.runeGlow : P.bronzeMid;
        const mat = col === P.runeGlow ? 'emissive_glass' : 'forged_metal';
        clampBox(g, LIFT_CX + dx, 5, 22 + dz, LIFT_CX + dx, 5, 22 + dz, col, mat);
      } else if (dist >= 4.2 && dist <= 5.4 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1)) {
        clampBox(g, LIFT_CX + dx, 5, 22 + dz, LIFT_CX + dx, 5, 22 + dz, P.bronzeBright, 'forged_metal');
      }
    }
  }
  // Directional rune chevrons pointing into the lift shaft threshold
  for (let i = 0; i < 6; i += 1) {
    clampBox(g, LIFT_CX - 6 + i, 5, 31 - Math.abs(i - 3), LIFT_CX - 6 + i, 5, 32 - Math.abs(i - 3), P.bronzeBright, 'forged_metal');
    clampBox(g, LIFT_CX + 6 - i, 5, 31 - Math.abs(i - 3), LIFT_CX + 6 - i, 5, 32 - Math.abs(i - 3), P.bronzeBright, 'forged_metal');
  }
  // Low carved stone boundary bollards flanking the front boarding approach
  for (const bx of [32, 80]) {
    clampBox(g, bx - 3, 5, 10, bx + 3, 18, 16, P.basaltMid, 'ashlar');
    clampBox(g, bx - 4, 19, 9, bx + 4, 21, 17, P.limestoneLight, 'ashlar');
    clampBox(g, bx - 2, 22, 11, bx + 2, 24, 15, P.bronzeMid, 'forged_metal');
  }

  // =========================================================================
  // 2. DRESSED BASALT-AND-LIMESTONE TWIN GUIDE PIERS & REAR BUTTRESSED WALL
  // =========================================================================
  // Twin monumental guide piers: West pier (x = 29..40) and East pier (x = 72..83), z = 35..67, y = 6..120
  for (const [px0, px1, railX] of [
    [29, 40, 40],
    [72, 83, 72],
  ]) {
    clampBox(g, px0, 6, 35, px1, 118, 67, P.basaltMid, 'ashlar');
    // Stepped basalt plinth base (y = 6..18)
    clampBox(g, px0 - 2, 6, 33, px1 + 2, 14, 69, P.basaltDark, 'ashlar');
    clampBox(g, px0 - 1, 15, 34, px1 + 1, 18, 68, P.limestoneLight, 'ashlar');
    // Carved limestone horizontal belt courses every 22 voxels up the shaft
    for (const by of [38, 60, 82, 104]) {
      clampBox(g, px0 - 1, by, 34, px1 + 1, by + 3, 68, P.limestoneLight, 'ashlar');
      clampBox(g, px0 - 1, by + 1, 33, px1 + 1, by + 2, 34, P.bronzeDark, 'forged_metal');
    }
    // Recessed vertical bronze guide-rail track facing the lift cage (z = 48..52)
    clampBox(g, railX, 6, 48, railX, 116, 52, P.bronzeMid, 'forged_metal');
    clampBox(g, railX, 6, 49, railX, 116, 51, P.ironDark, 'forged_metal');
    // Corbelled pier capitals supporting the crown gantry (y = 113..119)
    clampBox(g, px0 - 2, 113, 33, px1 + 2, 116, 69, P.limestoneMid, 'ashlar');
    clampBox(g, px0 - 3, 117, 32, px1 + 3, 119, 70, P.limestoneLight, 'ashlar');
    // Warm deepwell bronze wall sconce lanterns mounted on front pier faces (y = 44..52)
    const sx = Math.round((px0 + px1) * 0.5);
    clampBox(g, sx - 2, 44, 32, sx + 2, 46, 35, P.bronzeMid, 'forged_metal');
    clampBox(g, sx - 1, 47, 32, sx + 1, 51, 34, P.sconceGlow, 'emissive_glass');
    clampBox(g, sx - 2, 52, 31, sx + 2, 53, 35, P.ironDark, 'forged_metal');
  }

  // Rear buttressed masonry guide backwall (x = 12..86, z = 67..84, y = 6..118)
  clampBox(g, 12, 6, 67, 86, 118, 78, P.basaltDark, 'ashlar');
  // Three projecting stepped rear masonry buttresses (x = 18, 56, 78, z = 79..90)
  for (const bx of [18, 56, 78]) {
    clampBox(g, bx - 5, 6, 78, bx + 5, 42, 90, P.basaltMid, 'ashlar');
    clampBox(g, bx - 4, 43, 78, bx + 4, 78, 86, P.basaltMid, 'ashlar');
    clampBox(g, bx - 3, 79, 78, bx + 3, 114, 83, P.limestoneMid, 'ashlar');
    for (const cy of [42, 78, 114]) {
      clampBox(g, bx - 5, cy, 78, bx + 5, cy + 2, cy === 42 ? 91 : cy === 78 ? 87 : 84, P.limestoneLight, 'ashlar');
    }
  }
  // Carved stone depth-gauge notches & bronze rune markers up the interior shaft backwall (z = 66)
  for (let dy = 20; dy <= 108; dy += 12) {
    clampBox(g, 44, dy, 66, 68, dy + 1, 67, P.limestoneLight, 'ashlar');
    clampBox(g, 54, dy - 1, 66, 58, dy + 2, 66, P.bronzeMid, 'forged_metal');
  }

  // =========================================================================
  // 3. RECESSED WEST COUNTERWEIGHT CHANNEL & CARVED-GRANITE COUNTERWEIGHT BLOCK
  // =========================================================================
  // Outer west stone guide wall framing the recessed counterweight channel (x = 10..15, z = 36..72, y = 6..118)
  clampBox(g, 10, 6, 36, 15, 118, 72, P.basaltMid, 'ashlar');
  for (const by of [38, 60, 82, 104]) {
    clampBox(g, 9, by, 35, 16, by + 3, 73, P.limestoneLight, 'ashlar');
  }
  // Front inspection lattice bronze tie-bars across the counterweight channel (z = 38, every 18 voxels)
  for (let ty = 22; ty <= 106; ty += 18) {
    clampBox(g, 15, ty, 38, 29, ty + 1, 39, P.bronzeDark, 'forged_metal');
  }
  // Bronze guide rails inside the counterweight channel (x = 16 and x = 28, z = 49..51)
  clampBox(g, 16, 6, 49, 16, 116, 51, P.bronzeMid, 'forged_metal');
  clampBox(g, 28, 6, 49, 28, 116, 51, P.bronzeMid, 'forged_metal');

  // Suspended Carved-Granite Counterweight Monolith Block (x = 17..27, z = 44..56, y = 62..88)
  clampBox(g, 17, 62, 44, 27, 88, 56, P.graniteBody, 'ashlar');
  clampBox(g, 18, 61, 45, 26, 89, 55, P.graniteLight, 'ashlar');
  // Forged-iron cradle straps, bronze shock bumpers & carved rune band on counterweight
  for (const sy of [64, 75, 86]) {
    clampBox(g, 16, sy, 43, 28, sy + 1, 57, P.ironDark, 'forged_metal');
  }
  clampBox(g, 17, 73, 43, 27, 77, 43, P.bronzeBright, 'forged_metal');
  clampBox(g, 20, 89, 48, 24, 92, 52, P.bronzeMid, 'forged_metal');
  // Heavy iron link chains ascending from counterweight yoke (y = 92) to west crown sheave (y = 124)
  for (let y = 92; y <= 124; y += 1) {
    clampBox(g, CW_CX, y, LIFT_CZ - 1, CW_CX + 1, y, LIFT_CZ + 1, y % 2 === 0 ? P.ironDark : P.ironLight, 'forged_metal');
  }

  // =========================================================================
  // 4. TIMBER-AND-IRON CAGED LIFT PLATFORM & SUSPENSION LINK CHAINS
  // =========================================================================
  // Heavy oak-and-iron lift platform floor deck (x = 41..71, z = 36..64, y = 14..17)
  clampBox(g, 41, 14, 36, 71, 15, 64, P.ironDark, 'forged_metal');
  clampBox(g, 42, 16, 37, 70, 17, 63, P.oakBody, 'timber');
  // Bronze guide-shoes clasping the vertical pier guide rails
  for (const sy of [15, 45]) {
    clampBox(g, 40, sy, 47, 42, sy + 3, 53, P.bronzeBright, 'forged_metal');
    clampBox(g, 70, sy, 47, 72, sy + 3, 53, P.bronzeBright, 'forged_metal');
  }
  // Open iron-and-oak lift safety cage posts, waist handrail & lattice bars (y = 18..48)
  for (const [cx, cz] of [[42, 37], [70, 37], [42, 63], [70, 63]]) {
    clampBox(g, cx - 1, 18, cz - 1, cx + 1, 48, cz + 1, P.ironDark, 'forged_metal');
  }
  // Top iron cage cornice & mid oak handrail around left, right & rear sides
  clampBox(g, 41, 47, 36, 71, 48, 64, P.ironMid, 'forged_metal');
  g.clearBox(44, 47, 39, 68, 49, 61);
  clampBox(g, 42, 30, 37, 43, 31, 63, P.oakTrim, 'timber');
  clampBox(g, 69, 30, 37, 70, 31, 63, P.oakTrim, 'timber');
  clampBox(g, 42, 30, 62, 70, 31, 63, P.oakTrim, 'timber');
  // Vertical iron cage pickets on left, right, and rear walls (front left open for boarding)
  for (let z = 42; z <= 58; z += 5) {
    clampBox(g, 42, 18, z, 42, 46, z, P.ironMid, 'forged_metal');
    clampBox(g, 70, 18, z, 70, 46, z, P.ironMid, 'forged_metal');
  }
  for (let x = 47; x <= 65; x += 5) {
    clampBox(g, x, 18, 63, x, 46, 63, P.ironMid, 'forged_metal');
  }
  // Half-open bronze-hinged accordion safety gate on left side of front opening (x = 42..50)
  clampBox(g, 43, 18, 37, 50, 44, 37, P.bronzeDark, 'forged_metal');
  g.clearBox(45, 21, 36, 48, 41, 38);

  // Overhead arched forged-iron lift suspension yoke & bronze shackle (y = 49..55)
  addBeam(g, [42, 48, LIFT_CZ], [LIFT_CX, 55, LIFT_CZ], 1, P.ironDark, 'forged_metal');
  addBeam(g, [70, 48, LIFT_CZ], [LIFT_CX, 55, LIFT_CZ], 1, P.ironDark, 'forged_metal');
  clampBox(g, LIFT_CX - 4, 53, LIFT_CZ - 2, LIFT_CX + 4, 56, LIFT_CZ + 2, P.bronzeBright, 'forged_metal');

  // Twin heavy vertical forged-iron link chains rising from lift yoke (y = 56) to overhead crown sheave (y = 124)
  for (const chainX of [LIFT_CX - 3, LIFT_CX + 3]) {
    for (let y = 56; y <= 124; y += 1) {
      clampBox(g, chainX, y, LIFT_CZ - 1, chainX + 1, y, LIFT_CZ + 1, y % 2 === 0 ? P.ironDark : P.ironLight, 'forged_metal');
    }
  }

  // =========================================================================
  // 5. OVERHEAD BRONZE CROWN PULLEY SHEAVES, RATCHET WHEEL & LOCKING PAWL
  // =========================================================================
  // Heavy dressed stone-and-bronze overhead crown gantry beam spanning x = 10..86, y = 117..121
  clampBox(g, 10, 117, 36, 86, 120, 43, P.basaltDark, 'ashlar');
  clampBox(g, 10, 117, 57, 86, 120, 66, P.basaltDark, 'ashlar');
  clampBox(g, 9, 120, 35, 87, 121, 44, P.bronzeMid, 'forged_metal');
  clampBox(g, 9, 120, 56, 87, 121, 67, P.bronzeMid, 'forged_metal');

  // Bronze bearing pedestals supporting the crown pulley axles (y = 121..129)
  for (const ax of [CW_CX, LIFT_CX, 77]) {
    clampBox(g, ax - 3, 121, 38, ax + 3, 129, 43, P.ironMid, 'forged_metal');
    clampBox(g, ax - 3, 121, 57, ax + 3, 129, 62, P.ironMid, 'forged_metal');
    clampBox(g, ax - 1, CROWN_Y - 1, 37, ax + 1, CROWN_Y + 1, 63, P.ironDark, 'forged_metal');
  }
  // Primary lift bronze crown pulley sheave (CX = 56, radius = 10)
  addPulleySheave(g, LIFT_CX, CROWN_Y, 46, 54, 10, P);
  // West counterweight bronze transfer pulley sheave (CX = 21, radius = 9)
  addPulleySheave(g, CW_CX, CROWN_Y, 46, 54, 9, P);
  // Horizontal heavy iron link chain spanning across top of both crown sheaves (x = 21..56, y = 135)
  for (let x = CW_CX; x <= LIFT_CX; x += 1) {
    clampBox(g, x, CROWN_Y + 9, LIFT_CZ - 1, x, CROWN_Y + 10, LIFT_CZ + 1, x % 2 === 0 ? P.ironDark : P.ironLight, 'forged_metal');
  }

  // Coaxial Toothed Bronze Ratchet Wheel (CX = 77, radius = 8) & Forged-Iron Locking Pawl
  addRatchetWheel(g, 77, CROWN_Y, 47, 53, 8, 12, P);
  // Horizontal drive shaft linking primary pulley to ratchet brake wheel
  clampBox(g, LIFT_CX, CROWN_Y - 1, 49, 80, CROWN_Y + 1, 51, P.ironDark, 'forged_metal');
  // Forged-iron locking pawl dog engaging the ratchet wheel teeth (x = 82..88, y = 128..134)
  addBeam(g, [82, 134, LIFT_CZ], [88, 127, LIFT_CZ], 1, P.ironLight, 'forged_metal');
  clampBox(g, 86, 124, LIFT_CZ - 2, 90, 129, LIFT_CZ + 2, P.bronzeBright, 'forged_metal');

  // =========================================================================
  // 6. EAST LEVER-BRAKE CONSOLE & VERTICAL BRAKE LINKAGE ROD (x = 84..102)
  // =========================================================================
  // Vertical iron brake-control rod descending along east pier face from pawl (y = 126) to console (y = 24)
  clampBox(g, 85, 24, 49, 86, 126, 51, P.ironMid, 'forged_metal');
  for (const gy of [42, 66, 90, 112]) {
    clampBox(g, 83, gy, 48, 87, gy + 2, 52, P.bronzeMid, 'forged_metal');
  }
  // Carved basalt-and-bronze lever-brake console pedestal on east landing (x = 86..102, z = 36..54, y = 6..24)
  clampBox(g, 86, 6, 36, 102, 22, 54, P.basaltMid, 'ashlar');
  clampBox(g, 85, 22, 35, 103, 24, 55, P.limestoneLight, 'ashlar');
  clampBox(g, 88, 10, 35, 100, 18, 36, P.bronzeDark, 'forged_metal');
  clampBox(g, 90, 12, 35, 98, 16, 35, P.verdigris, 'brass');
  // Notched bronze quadrant arc & twin angled wrought-iron brake/release levers (y = 24..39)
  clampBox(g, 90, 25, 42, 98, 28, 46, P.bronzeMid, 'forged_metal');
  addBeam(g, [92, 25, 44], [99, 38, 40], 1, P.ironDark, 'forged_metal');
  clampBox(g, 98, 38, 38, 100, 40, 42, P.bronzeBright, 'forged_metal');
  addBeam(g, [95, 25, 48], [89, 36, 50], 1, P.ironLight, 'forged_metal');
  clampBox(g, 88, 36, 49, 90, 38, 51, P.bronzeBright, 'forged_metal');

  // Rear buttress masonry pilasters framed via ArchitecturalRelief inside [0..111, 0..139, 0..95]
  const _rearReliefRaw = wallFrame(g, 'front', 78);
  const rearRelief = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => _rearReliefRaw(u0, v0, d0, u1, v1, d1, color, key);
  steppedPier(rearRelief, { center: 34, base: 6, spring: 42, half: 2, stone: P.basaltMid, trim: P.limestoneLight });
  steppedPier(rearRelief, { center: 68, base: 6, spring: 42, half: 2, stone: P.basaltMid, trim: P.limestoneLight });

  return finish(ITEM_ID, g, options, {
    spec,
    atomicSpec,
    interactionSockets,
    roomKit,
    facadePlan,
    interiorMeta,
    kineticMetadata: KINETIC_METADATA,
    facilities: FACILITIES,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export default build;
