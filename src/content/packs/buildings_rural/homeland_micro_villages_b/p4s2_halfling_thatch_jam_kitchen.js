/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p4s2_halfling_thatch_jam_kitchen.js
 * Phase 4 S2 Mastercraft upgrade module for `pack_c7_homeland_micro_villages_b`:
 * `c7_homeb_halfling_thatch_jam_kitchen` (草顶果酱坊 / Halfling Thatch Berry-Jam Kitchen).
 *
 * Pastoral Halfling berry-jam kitchen and press porch architecture:
 * - Solid grounded warm-stone plinth and garden flagstone apron from y = 0 (`groundOffsetY = 0`)
 *   with stepped stone entry stairs facing +Z and wicker berry baskets.
 * - East forecourt dry-carved stone berry-washing trough fed by a stone garden spring-head
 *   and copper spout driven by strict v2 `waterLayout` (1 pool + 1 pour flow, zero static water voxels).
 * - Cream half-timber cottage (`jam_simmering_kitchen`) with rounded green-framed halfling front
 *   arched portal, pot-bellied redbrick jam-simmering hearth housing a glowing firebox
 *   (`emissive_glow` 4x4x4) beneath a hammered copper jam cauldron, and a stout redbrick chimney.
 * - East open timber berry-press and jar-cooling porch (`berry_press_porch`) with oak juice
 *   press barrel, wax-sealed jam-jar racks, and 6 warm-lit latticed cottage windows (`glassPanes`).
 * - Thick golden wheat-thatch pitched roof with central front loft dormer, four physically
 *   anchored porch copper lanterns (`emissive_glow` 3x4x3), 4 berry-crimson and cream cottage
 *   banners (`clothParts`), and 3 separable kinetic sub-meshes (`localMinY === 0`, zero double-offset):
 *   hanging copper kettle signboard, berry-press turn wheel, and copper chimney wind cowl.
 */

import { archRing, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_homeb_halfling_thatch_jam_kitchen';

const VS = 0.08; // 12.5 voxels/m
const W = 136; // 10.88m
const H = 96;  // 7.68m
const D = 104; // 8.32m

const CX = 68;
const CZ = 52;
const FLOOR_Y = 6;
const PLATE_Y = 46;
const SPLIT_X = 88;

const SIGN_NODE = 'jam_copper_kettle_sign';
const PRESS_NODE = 'jam_press_turn_wheel';
const COWL_NODE = 'jam_chimney_wind_cowl';

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const staticPos = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * VS),
    y: r4(vy * VS),
    z: r4((vz - CZ) * VS),
  });

const staticVec3 = (vx, vy, vz) =>
  Object.freeze([
    r4((vx - CX) * VS),
    r4(vy * VS),
    r4((vz - CZ) * VS),
  ]);

export const facadePlan = Object.freeze({
  a: 14,
  b: 122,
  c: 16,
  d: 76,
  grade: FLOOR_Y,
  plate: PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - FLOOR_Y) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'jam_simmering_kitchen',
      name: '半身人熬酱灶房',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: 18, x1: SPLIT_X - 2, y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: 20, z1: 72 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'berry_press_porch',
      name: '东侧榨汁凉罐廊棚',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: SPLIT_X + 2, x1: 120, y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: 20, z1: 72 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_kitchen_stone_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 40, x1: 66, y0: 0, y1: FLOOR_Y, z0: 76, z1: 88 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_round_halfling_door',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(22 * VS),
      clearHeightMeters: r3(28 * VS),
      boundsVoxels: Object.freeze({ x0: 42, x1: 63, y0: FLOOR_Y + 1, y1: 35, z0: 72, z1: 78 }),
    }),
    Object.freeze({
      id: 'east_press_porch_door',
      face: 'interior',
      floor: 1,
      clearWidthMeters: r3(18 * VS),
      clearHeightMeters: r3(26 * VS),
      boundsVoxels: Object.freeze({ x0: SPLIT_X - 2, x1: SPLIT_X + 2, y0: FLOOR_Y + 1, y1: 33, z0: 38, z1: 56 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'forecourt_berry_wash_trough',
      kind: 'berry_washing_basin',
      bedYMeters: r4(7 * VS),
      rimYMeters: r4(13 * VS),
      surfaceYMeters: r4(11.8 * VS),
      boundsVoxels: Object.freeze({ x0: 97, y0: 7, z0: 85, x1: 115, y1: 13, z1: 91 }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_kettle_sign_control',
    role: 'control',
    label: '轻触铜锅浆果店招',
    approachLocal: Object.freeze({ position: staticPos(10, 2, 82) }),
    contactLocal: Object.freeze({ position: staticPos(10, 27, 77) }),
    exitLocal: Object.freeze({ position: staticPos(10, 2, 86) }),
  }),
  Object.freeze({
    id: 'sock_jam_jar_pantry',
    role: 'storage',
    label: '开启封蜡果酱贮藏架',
    approachLocal: Object.freeze({ position: staticPos(52, FLOOR_Y, 34) }),
    contactLocal: Object.freeze({ position: staticPos(52, FLOOR_Y + 12, 24) }),
    exitLocal: Object.freeze({ position: staticPos(52, FLOOR_Y, 40) }),
  }),
  Object.freeze({
    id: 'sock_jam_flavor_chalkboard',
    role: 'text',
    label: '查阅今日果酱风味木牌',
    approachLocal: Object.freeze({ position: staticPos(74, FLOOR_Y, 84) }),
    contactLocal: Object.freeze({ position: staticPos(74, FLOOR_Y + 14, 77) }),
    exitLocal: Object.freeze({ position: staticPos(74, FLOOR_Y, 88) }),
  }),
  Object.freeze({
    id: 'sock_berry_wash_basin',
    role: 'water',
    label: '在泉水洗果石盆漂洗浆果',
    approachLocal: Object.freeze({ position: staticPos(106, 2, 97) }),
    contactLocal: Object.freeze({ position: staticPos(106, 11, 91) }),
    exitLocal: Object.freeze({ position: staticPos(106, 2, 99) }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_switch',
    role: 'light',
    label: '拨亮门廊铜灯与灶火',
    approachLocal: Object.freeze({ position: staticPos(18, FLOOR_Y, 84) }),
    contactLocal: Object.freeze({ position: staticPos(14, FLOOR_Y + 16, 79) }),
    exitLocal: Object.freeze({ position: staticPos(18, FLOOR_Y, 88) }),
  }),
  Object.freeze({
    id: 'sock_simmering_cauldron_clue',
    role: 'clue',
    label: '品鉴红砖灶上铜锅覆盆子酱',
    approachLocal: Object.freeze({ position: staticPos(32, FLOOR_Y, 46) }),
    contactLocal: Object.freeze({ position: staticPos(24, FLOOR_Y + 11, 46) }),
    exitLocal: Object.freeze({ position: staticPos(36, FLOOR_Y, 48) }),
  }),
  Object.freeze({
    id: 'sock_press_wheel_control',
    role: 'control',
    label: '转动榨汁木桶螺旋压轮',
    approachLocal: Object.freeze({ position: staticPos(106, FLOOR_Y, 58) }),
    contactLocal: Object.freeze({ position: staticPos(106, FLOOR_Y + 15, 48) }),
    exitLocal: Object.freeze({ position: staticPos(106, FLOOR_Y, 64) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'halfling_jam_barrels',
  variantId: 'p4s2_halfling_thatch_jam_kitchen',
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    label: '铜锅浆果店招',
    mode: 'wind',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.16,
    speed: 1.5,
    phase: 0.0,
    pivot: staticVec3(10, 27, 77),
  }),
  Object.freeze({
    id: PRESS_NODE,
    node: PRESS_NODE,
    label: '榨汁桶螺旋压轮',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.85,
    phase: 0.3,
    pivot: staticVec3(106, 20, 48),
  }),
  Object.freeze({
    id: COWL_NODE,
    node: COWL_NODE,
    label: '红砖烟囱铜风帽',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.38,
    speed: 1.15,
    phase: 0.8,
    pivot: staticVec3(16, 86, 46),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_kettle_sign_control',
      kind: 'control',
      socket: 'sock_kettle_sign_control',
      node: SIGN_NODE,
      at: staticVec3(10, 27, 77),
    }),
    Object.freeze({
      id: 'port_jam_jar_pantry',
      kind: 'storage',
      socket: 'sock_jam_jar_pantry',
      at: staticVec3(52, FLOOR_Y + 12, 24),
      slots: 24,
      accepts: Object.freeze(['berry_jam', 'honey_jars', 'wild_berries', 'sugar_spice']),
    }),
    Object.freeze({
      id: 'port_jam_flavor_chalkboard',
      kind: 'text',
      socket: 'sock_jam_flavor_chalkboard',
      at: staticVec3(74, FLOOR_Y + 14, 77),
    }),
    Object.freeze({
      id: 'port_berry_wash_basin',
      kind: 'water',
      socket: 'sock_berry_wash_basin',
      at: staticVec3(106, 11, 88),
    }),
    Object.freeze({
      id: 'port_hearth_lantern_switch',
      kind: 'light',
      socket: 'sock_hearth_lantern_switch',
      at: staticVec3(14, FLOOR_Y + 16, 79),
    }),
    Object.freeze({
      id: 'port_simmering_cauldron_clue',
      kind: 'clue',
      socket: 'sock_simmering_cauldron_clue',
      at: staticVec3(24, FLOOR_Y + 11, 46),
    }),
    Object.freeze({
      id: 'port_press_wheel_control',
      kind: 'control',
      socket: 'sock_press_wheel_control',
      node: PRESS_NODE,
      at: staticVec3(106, 20, 48),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '草顶果酱坊',
  nameEn: 'Halfling Thatch Berry-Jam Kitchen',
  category: 'building',
  baseClass: 'LeasablePremisesArchetypeBase',
  familyId: 'halfling_jam_barrels',
  variantId: 'p4s2_halfling_thatch_jam_kitchen',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(22 * VS),
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

function measureOccupied(g) {
  const gx = g.dimX ?? g.w ?? g.width;
  const gy = g.dimY ?? g.h ?? g.height;
  const gz = g.dimZ ?? g.d ?? g.depth;
  let minX = gx;
  let maxX = -1;
  let minY = gy;
  let maxY = -1;
  let minZ = gz;
  let maxZ = -1;
  for (let z = 0; z < gz; z += 1) {
    for (let y = 0; y < gy; y += 1) {
      for (let x = 0; x < gx; x += 1) {
        if (g.get(x, y, z) !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
    minY,
  };
}

function buildKineticSubNode(name, subGrid, pivot, lodLevel) {
  const handle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    lodLevel,
    roughness: 0.76,
    metalness: 0.24,
    groundOffsetY: 0,
  });
  const buffers = [];
  for (const buf of (handle.object3D?.buffers ?? handle.buffers ?? [])) {
    if (buf.positions && buf.positions.length > 0) {
      let minY = Infinity;
      for (let i = 1; i < buf.positions.length; i += 3) {
        if (buf.positions[i] < minY) minY = buf.positions[i];
      }
      if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
        const shifted = new Float32Array(buf.positions.length);
        for (let i = 0; i < buf.positions.length; i += 3) {
          shifted[i] = buf.positions[i];
          shifted[i + 1] = buf.positions[i + 1] - minY;
          shifted[i + 2] = buf.positions[i + 2];
        }
        buf.positions = shifted;
      }
    }
    buf.name = buf.materialKey || name;
    buffers.push(buf);
  }
  return {
    name,
    isBone: true,
    position: [...pivot],
    pivot: [...pivot],
    rotation: [0, 0, 0],
    buffers,
    children: [],
  };
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // VoxelV3SurfaceCraft procedural Halfling pastoral jam-kitchen palette (16 distinct surfaces)
  const gardenFlagstone = paint('ashlar', 0x695a52);
  const warmQuoin = paint('ashlar', 0x9c7360);
  const mossPlinth = paint('plaster', 0x597347);
  const creamPlaster = paint('plaster', 0xf0e6d2);
  const redBrick = paint('ashlar', 0x9e4232);
  const oakDark = paint('timber', 0x5c3a22);
  const oakWarm = paint('timber', 0x946842);
  const halflingGreen = paint('timber', 0x3b724a);
  const thatchGold = paint('thatch', 0xd6ad58);
  const thatchDeep = paint('thatch', 0xa67d38);
  const shutterCrimson = paint('timber', 0x8f3838);
  const berryJam = paint('glaze', 0xa82442);
  const honeyJar = paint('glaze', 0xd99b3c);
  const copperPot = paint('metal', 0xc8743c);
  const ironDark = paint('metal', 0x2c2f36);
  const awningRed = paint('silk', 0xad3b3b);

  // 1. Grounded Warm-Stone Plinth & Garden Flagstone Apron (`y = 0..6`, solid to y = 0)
  g.box(4, 0, 4, W - 5, 1, D - 5, gardenFlagstone);
  g.box(10, 2, 12, W - 11, 3, 80, mossPlinth);
  g.box(12, 4, 14, W - 13, FLOOR_Y, 78, warmQuoin);
  // Stepped Stone Front Entry Stairs (`x = 40..66, z = 78..88`)
  for (let s = 0; s < 3; s += 1) {
    const sy = FLOOR_Y - s * 2;
    g.box(40 - s, 2, 79 + s * 3, 66 + s, sy, 81 + s * 3, s === 0 ? warmQuoin : gardenFlagstone);
  }
  // Flanking wicker berry baskets on garden apron
  for (const bx of [33, 69]) {
    g.box(bx, 2, 81, bx + 4, 6, 85, oakWarm);
    g.box(bx + 1, 7, 82, bx + 3, 8, 84, berryJam);
  }

  // 2. East Forecourt Dry-Carved Stone Berry-Washing Trough (`x = 94..118, z = 82..94, y = 2..13`)
  g.box(94, 2, 82, 118, 13, 94, warmQuoin);
  g.box(93, 12, 81, 119, 13, 95, mossPlinth);
  // Genuine hollow dry-stone cavity (zero static water voxels; waterLayout v2 fills this)
  g.clearBox(97, 7, 85, 115, 13, 91);
  // Garden stone spring-head & copper filler spout on back rim
  g.box(103, 2, 79, 109, 18, 82, gardenFlagstone);
  g.box(102, 18, 78, 110, 19, 83, mossPlinth);
  g.box(105, 14, 82, 107, 16, 86, copperPot);

  // 3. Cream Half-Timber Jam Kitchen (`x = 14..88, z = 16..76, y = 7..46`)
  // North Rear Wall (`z = 16..19`)
  g.box(14, FLOOR_Y + 1, 16, SPLIT_X, 16, 19, warmQuoin);
  g.box(14, 17, 16, SPLIT_X, PLATE_Y - 2, 19, creamPlaster);
  // West Side Wall (`x = 14..17`)
  g.box(14, FLOOR_Y + 1, 16, 17, 16, 76, warmQuoin);
  g.box(14, 17, 16, 17, PLATE_Y - 2, 76, creamPlaster);
  // South Front Wall (`z = 73..76`)
  g.box(14, FLOOR_Y + 1, 73, SPLIT_X, 16, 76, warmQuoin);
  g.box(14, 17, 73, SPLIT_X, PLATE_Y - 2, 76, creamPlaster);
  // East Partition Wall separating Kitchen & Berry-Press Porch (`x = 85..88`)
  g.box(SPLIT_X - 3, FLOOR_Y + 1, 16, SPLIT_X, 16, 76, warmQuoin);
  g.box(SPLIT_X - 3, 17, 16, SPLIT_X, PLATE_Y - 2, 76, creamPlaster);

  // Dark-Oak Half-Timber Framing & Corner Posts
  for (const px of [14, 39, 64, SPLIT_X - 3]) {
    g.box(px, FLOOR_Y + 1, 73, px + 3, PLATE_Y, 76, oakDark);
    g.box(px, FLOOR_Y + 1, 16, px + 3, PLATE_Y, 19, oakDark);
  }
  for (const pz of [16, 44, 73]) {
    g.box(14, FLOOR_Y + 1, pz, 17, PLATE_Y, pz + 3, oakDark);
    g.box(SPLIT_X - 3, FLOOR_Y + 1, pz, SPLIT_X, PLATE_Y, pz + 3, oakDark);
  }
  g.box(14, PLATE_Y - 2, 16, SPLIT_X, PLATE_Y, 19, oakDark);
  g.box(14, PLATE_Y - 2, 73, SPLIT_X, PLATE_Y, 76, oakDark);
  g.box(14, PLATE_Y - 2, 16, 17, PLATE_Y, 76, oakDark);
  g.box(SPLIT_X - 3, PLATE_Y - 2, 16, SPLIT_X, PLATE_Y, 76, oakDark);

  // Carve Rounded Green-Framed Halfling Front Arched Door (`x = 43..63, y = 7..34`)
  g.clearBox(43, FLOOR_Y + 1, 72, 63, 34, 77);
  const frontStamp = wallFrame(g, 'front', 76);
  archRing(frontStamp, {
    center: 53,
    spring: 24,
    radius: 10,
    thickness: 2,
    depth: 2,
    stone: halflingGreen,
    joint: oakDark,
    key: copperPot,
  });
  // Carve Interior Doorway to East Berry-Press Porch (`z = 38..56, y = 7..33`)
  g.clearBox(SPLIT_X - 4, FLOOR_Y + 1, 38, SPLIT_X + 1, 33, 56);
  g.box(SPLIT_X - 3, 34, 37, SPLIT_X, 36, 57, oakDark);

  // 4. Pot-Bellied Redbrick Jam-Simmering Hearth, Glowing Firebox (`emissive_glow`) & Chimney (`x = 10..26, z = 36..56`)
  // Solid redbrick hearth base & firebox enclosure grounded to y = 2
  g.box(10, 2, 36, 26, 24, 56, redBrick);
  // Open front firebox mouth facing +X into the kitchen (`x = 18..26, y = 8..16, z = 41..51`)
  g.clearBox(18, 8, 41, 26, 16, 51);
  // Glowing oak-ember firebox core (`emissive_glow` 4x4x4, physically resting on hearth bed y = 8)
  g.box(19, 8, 44, 22, 11, 47, 0xff7b29, 'emissive_glow');
  // Hammered copper jam-simmering cauldron resting on iron grate above embers (`y = 12..18`)
  g.box(19, 12, 42, 25, 13, 50, ironDark);
  g.box(20, 14, 43, 25, 18, 49, copperPot);
  g.box(21, 17, 44, 24, 18, 48, berryJam);
  // Stout stepped redbrick chimney stack rising cleanly through the thatch roof (`y = 24..86`)
  g.box(11, 24, 39, 22, 54, 53, redBrick);
  g.box(12, 54, 41, 20, 84, 51, redBrick);
  g.box(11, 83, 40, 21, 85, 52, warmQuoin);
  g.box(14, 85, 44, 18, 86, 48, ironDark);

  // 5. Six Warm-Lit Latticed Cottage Windows (`glassPanes`) with Crimson Shutters
  const glassRecords = [];
  // South front windows (`x = 22..34`, `x = 69..80`)
  for (const [wx0, wx1] of [[22, 34], [69, 80]]) {
    g.clearBox(wx0, 21, 72, wx1, 33, 77);
    g.box(wx0 - 1, 19, 73, wx1 + 1, 20, 77, warmQuoin);
    g.box(wx0 - 1, 34, 73, wx1 + 1, 35, 77, oakDark);
    g.box(wx0 - 3, 21, 76, wx0 - 1, 33, 77, shutterCrimson);
    g.box(wx1 + 1, 21, 76, wx1 + 3, 33, 77, shutterCrimson);
    glassRecords.push({ axis: 'z', x: (wx0 + wx1 + 1) * 0.5, y: 27.5, z: 75, w: (wx1 - wx0 + 1) * VS, h: 13 * VS });
  }
  // North rear windows (`x = 24..36`, `x = 58..70`)
  for (const [wx0, wx1] of [[24, 36], [58, 70]]) {
    g.clearBox(wx0, 21, 15, wx1, 33, 20);
    g.box(wx0 - 1, 19, 15, wx1 + 1, 20, 19, warmQuoin);
    g.box(wx0 - 1, 34, 15, wx1 + 1, 35, 19, oakDark);
    glassRecords.push({ axis: 'z', x: (wx0 + wx1 + 1) * 0.5, y: 27.5, z: 17.5, w: (wx1 - wx0 + 1) * VS, h: 13 * VS });
  }
  // West & Front Dormer windows (`z = 22..32` on West, `x = 48..58` on Front Loft Dormer)
  g.clearBox(13, 21, 22, 18, 33, 32);
  g.box(13, 19, 21, 17, 20, 33, warmQuoin);
  g.box(13, 34, 21, 17, 35, 33, oakDark);
  glassRecords.push({ axis: 'x', x: 15.5, y: 27.5, z: 27.5, w: 11 * VS, h: 13 * VS });

  // Kitchen Interior Pantry Shelves stocked with wax-sealed terracotta jam jars & honey pots
  g.box(34, FLOOR_Y + 1, 20, 72, FLOOR_Y + 24, 26, oakDark);
  for (let jx = 36; jx <= 66; jx += 6) {
    for (let jy = FLOOR_Y + 4; jy <= FLOOR_Y + 18; jy += 7) {
      g.clearBox(jx, jy, 22, jx + 4, jy + 4, 26);
      g.box(jx + 1, jy, 23, jx + 3, jy + 3, 25, (jx + jy) % 2 === 0 ? berryJam : honeyJar);
    }
  }
  // Exterior Jam Flavor Chalkboard beside front portal (`x = 70..78, y = 10..19, z = 76..78`)
  g.box(70, FLOOR_Y + 4, 76, 78, FLOOR_Y + 13, 78, oakDark);
  g.box(71, FLOOR_Y + 5, 78, 77, FLOOR_Y + 12, 78, halflingGreen);

  // 6. East Open Timber Berry-Press & Jar-Cooling Porch (`x = 88..122, z = 16..76, y = 7..46`)
  // Solid oak porch posts & half-height timber balustrades
  for (const px of [104, 119]) {
    for (const pz of [16, 44, 73]) {
      g.box(px, FLOOR_Y + 1, pz, px + 3, PLATE_Y, pz + 3, oakDark);
    }
  }
  g.box(SPLIT_X, PLATE_Y - 2, 16, 122, PLATE_Y, 19, oakDark);
  g.box(SPLIT_X, PLATE_Y - 2, 73, 122, PLATE_Y, 76, oakDark);
  g.box(119, PLATE_Y - 2, 16, 122, PLATE_Y, 76, oakDark);
  // Porch rear low wall & jam-jar cooling shelf (`z = 16..24`)
  g.box(SPLIT_X, FLOOR_Y + 1, 16, 122, 18, 19, warmQuoin);
  g.box(92, FLOOR_Y + 1, 20, 116, FLOOR_Y + 10, 26, oakWarm);
  for (let kx = 94; kx <= 112; kx += 4) {
    g.box(kx, FLOOR_Y + 11, 22, kx + 2, FLOOR_Y + 14, 24, kx % 8 === 0 ? berryJam : honeyJar);
  }
  // Oak Berry-Pressing Juice Barrel (`x = 101..111, z = 43..53, y = 7..19`) supporting kinetic press wheel
  g.box(101, FLOOR_Y + 1, 43, 111, FLOOR_Y + 13, 53, oakWarm);
  g.box(101, FLOOR_Y + 4, 43, 111, FLOOR_Y + 5, 53, ironDark);
  g.box(101, FLOOR_Y + 10, 43, 111, FLOOR_Y + 11, 53, ironDark);
  g.box(103, FLOOR_Y + 12, 45, 109, FLOOR_Y + 14, 51, berryJam);

  // 7. Thick Golden Wheat-Thatch Pitched Roof & Central Front Loft Dormer (`y = 46..78`)
  g.box(14, PLATE_Y, 16, 122, PLATE_Y + 1, 76, oakDark);
  for (let bx = 16; bx <= 120; bx += 12) {
    g.box(bx, PLATE_Y - 2, 10, bx + 2, PLATE_Y + 1, 82, oakWarm);
  }
  for (let t = 0; t < 14; t += 1) {
    const ry = PLATE_Y + 2 + t * 2;
    const insetZ = Math.min(28, t * 2);
    const insetX = Math.min(14, Math.floor(t * 1.1));
    const x0 = 8 + insetX;
    const x1 = 128 - insetX;
    const z0 = 10 + insetZ;
    const z1 = 82 - insetZ;
    if (x0 <= x1 && z0 <= z1) {
      g.box(x0, ry, z0, x1, ry + 1, z1, t % 2 === 0 ? thatchGold : thatchDeep);
    }
  }
  // Cozy rounded thatch ridge cap (`y = 75..78`)
  g.box(22, 75, 44, 114, 78, 48, thatchDeep);
  // Central Front Thatched Loft Dormer above Entrance (`x = 46..60, y = 48..66, z = 68..80`)
  g.box(46, PLATE_Y + 2, 68, 60, 62, 79, creamPlaster);
  g.clearBox(49, 51, 77, 57, 59, 80);
  g.box(48, 50, 77, 58, 50, 80, oakDark);
  glassRecords.push({ axis: 'z', x: 53.5, y: 55.5, z: 78.5, w: 9 * VS, h: 9 * VS });
  for (let dt = 0; dt < 4; dt += 1) {
    g.box(44 + dt * 2, 62 + dt * 2, 66, 62 - dt * 2, 63 + dt * 2, 82, dt % 2 === 0 ? thatchGold : thatchDeep);
  }

  // 8. Four Physically Anchored Porch Copper Lanterns (`emissive_glow` 3x4x3, zero detached cells)
  const lanternCoords = [
    [14, 79],
    [120, 79],
    [14, 13],
    [120, 13],
  ];
  for (const [lx, lz] of lanternCoords) {
    // Copper hanger rod solidly embedded into y = 48 thatch eave tier
    g.box(lx, 44, lz, lx + 1, 48, lz + 1, copperPot);
    g.box(lx - 1, 42, lz - 1, lx + 2, 43, lz + 2, copperPot);
    g.box(lx - 1, 38, lz - 1, lx + 1, 41, lz + 1, 0xffd06e, 'emissive_glow');
    g.box(lx - 1, 36, lz - 1, lx + 2, 37, lz + 2, ironDark);
  }

  // 9. Fixed Support Brackets for Hanging Kettle Sign & Cottage Banners (`clothParts`)
  g.box(7, 39, 76, 14, 41, 78, ironDark);
  for (const bx of [24, 72, 94, 114]) {
    g.box(bx, 43, 76, bx + 1, 47, 81, oakDark);
  }

  // Align all overlays, waterLayout v2, and kinetic pivots to exact occupied bounds midpoint
  const { cx, cz, minY } = measureOccupied(g);
  const toX = (vx) => r4((vx - cx) * VS);
  const toY = (vy) => r4((vy - minY) * VS);
  const toZ = (vz) => r4((vz - cz) * VS);

  const glassPanes = Object.freeze(
    glassRecords.map((rec, idx) =>
      Object.freeze({
        id: `jam_kitchen_glass_${idx + 1}`,
        position: Object.freeze([toX(rec.x), toY(rec.y), toZ(rec.z)]),
        size: Object.freeze([r4(rec.w), r4(rec.h)]),
        rotation: Object.freeze([0, rec.axis === 'x' ? r4(Math.PI * 0.5) : 0, 0]),
        tint: 0xf5d68a,
        opacity: 0.44,
      })
    )
  );

  // 4 Berry-Crimson & Cream Striped Cottage Banners (`clothParts`, pin: 'top')
  const clothSpecs = [
    { id: 'jam_banner_west', x: 24.5, y: 43, z: 81.2, w: 0.48, h: 0.96, tint: 0xad3b3b, phase: 0.0 },
    { id: 'jam_banner_mid', x: 72.5, y: 43, z: 81.2, w: 0.48, h: 0.96, tint: 0xf5ebd6, phase: 0.7 },
    { id: 'jam_banner_porch_w', x: 94.5, y: 43, z: 81.2, w: 0.48, h: 0.96, tint: 0xad3b3b, phase: 1.4 },
    { id: 'jam_banner_porch_e', x: 114.5, y: 43, z: 81.2, w: 0.48, h: 0.96, tint: 0xf5ebd6, phase: 2.1 },
  ];
  const clothParts = Object.freeze(
    clothSpecs.map((b) =>
      Object.freeze({
        id: b.id,
        position: Object.freeze([toX(b.x), r4(toY(b.y) - b.h * 0.5), toZ(b.z)]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze([0, 0, 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.08,
        phase: b.phase,
      })
    )
  );

  // Strict v2 waterLayout inside the dry-carved berry-washing stone trough
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'forecourt_berry_wash_pool',
        outlineXZ: Object.freeze([
          Object.freeze([toX(97.5), toZ(85.5)]),
          Object.freeze([toX(115.5), toZ(85.5)]),
          Object.freeze([toX(115.5), toZ(91.5)]),
          Object.freeze([toX(97.5), toZ(91.5)]),
        ]),
        bottomY: toY(7),
        levelY: toY(11.8),
        rimY: toY(13),
        waveM: 0.02,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'garden_spring_copper_pour',
        kind: 'pour',
        source: Object.freeze([toX(106.5), toY(15), toZ(86)]),
        receiver: 'forecourt_berry_wash_pool',
        landingXZ: Object.freeze([toX(106.5), toZ(87.5)]),
        widthM: 0.12,
      }),
    ]),
  });

  // 10. Build 3 Real Separable Kinetic Sub-Meshes (`localMinY === 0`, zero double-offset)
  // Sub-mesh A: Hanging Copper Jam-Kettle & Berry-Wreath Signboard
  const signGrid = new VoxelCraftGrid(10, 12, 4, { voxelSizeMeters: VS });
  signGrid.box(4, 10, 1, 5, 11, 2, ironDark);
  signGrid.box(1, 2, 1, 8, 9, 2, oakDark);
  signGrid.box(2, 3, 0, 7, 8, 3, copperPot);
  signGrid.box(3, 5, 0, 6, 7, 3, berryJam);
  signGrid.box(3, 0, 1, 6, 1, 2, halflingGreen);
  const signPivot = Object.freeze([toX(10), toY(27), toZ(77)]);

  // Sub-mesh B: Oak-and-Iron Berry-Press Screw Turn Wheel atop East Porch Barrel
  const pressGrid = new VoxelCraftGrid(12, 8, 12, { voxelSizeMeters: VS });
  pressGrid.box(5, 0, 5, 6, 6, 6, ironDark);
  pressGrid.box(1, 5, 5, 10, 6, 6, oakDark);
  pressGrid.box(5, 5, 1, 6, 6, 10, oakDark);
  pressGrid.box(0, 5, 5, 1, 7, 6, copperPot);
  pressGrid.box(10, 5, 5, 11, 7, 6, copperPot);
  const pressPivot = Object.freeze([toX(106), toY(20), toZ(48)]);

  // Sub-mesh C: Copper Spinning Chimney Wind Cowl atop Redbrick Chimney
  const cowlGrid = new VoxelCraftGrid(10, 8, 6, { voxelSizeMeters: VS });
  cowlGrid.box(4, 0, 2, 5, 5, 3, ironDark);
  cowlGrid.box(2, 3, 1, 7, 6, 4, copperPot);
  cowlGrid.box(0, 4, 2, 9, 5, 3, awningRed);
  const cowlPivot = Object.freeze([toX(16), toY(86), toZ(46)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: signPivot }),
    Object.freeze({ ...kineticParts[1], pivot: pressPivot }),
    Object.freeze({ ...kineticParts[2], pivot: cowlPivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.78,
    metalness: 0.2,
    groundOffsetY: 0,
    spec,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    waterLayout,
    kineticParts: resolvedKineticParts,
  });

  const signNode = buildKineticSubNode(SIGN_NODE, signGrid, signPivot, lodLevel);
  const pressNode = buildKineticSubNode(PRESS_NODE, pressGrid, pressPivot, lodLevel);
  const cowlNode = buildKineticSubNode(COWL_NODE, cowlGrid, cowlPivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    signNode,
    pressNode,
    cowlNode,
  ];
  if (typeof handle.object3D.getObjectByName !== 'function') {
    handle.object3D.getObjectByName = function getObjectByName(targetName) {
      const walk = (node) => {
        if (!node) return null;
        if (node.name === targetName) return node;
        for (const c of (node.children ?? [])) {
          const hit = walk(c);
          if (hit) return hit;
        }
        return null;
      };
      return walk(handle.object3D);
    };
  }

  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});
