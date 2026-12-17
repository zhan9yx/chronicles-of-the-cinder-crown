/**
 * @file src/content/packs/labyrinth_structures/p4s2_orcish_subterranean_granary_cabin.js
 * Phase 4 S2 Mastercraft upgrade module for `pack_c1_labyrinth_structures_enclaves`:
 * `c1_lab_orcish_subterranean_granary_cabin` (地底储粮厚木石基仓屋 / Subterranean Cyclopean-Plinth Ironwood Granary Cabin).
 *
 * Ironthorn frontier subterranean granary cabin architecture:
 * - Solid grounded dry-masonry cyclopean basalt skirt from y = 0 (`groundOffsetY = 0`)
 *   elevating the ironwood floor against cave dampness, with stone approach stairs facing +Z.
 * - Forecourt dry-carved basalt seepage-drainage sump trough fed by an iron drainage spout
 *   driven by strict v2 `waterLayout` (1 pool + 1 pour flow, zero static water voxels).
 * - Interlocking log-crib ironwood walls with protruding notched log corners, riveted black-iron
 *   straps, wide arched loading portal crowned by a glowing Ironthorn clan totem crest
 *   (`emissive_rune` 4x4x2) flanked by carved ivory tusks, and 6 warm-lit iron-barred windows (`glassPanes`).
 * - Walkable interior (`orcish_granary_main_hall`) featuring a damp-proof charcoal brazier and
 *   jerky-smoking hearth (`emissive_glow` 4x4x3 firebox + iron kettle + chimney flue), iron-hooped
 *   salted meat barrels, linen grain sacks, and quartermaster tally desk.
 * - Stepped dark-shingle pitched roof with tusk-horned ridge finials, overhanging grain-sack hoist
 *   boom, four physically anchored iron-caged oil lanterns (`emissive_glow` 3x4x3), 4 clan-crimson
 *   and ochre banners (`clothParts`), and 3 separable kinetic sub-meshes (`localMinY === 0`, zero
 *   double-offset): hanging sack-hoist hook, swaying boar-tusk depot sign, and axe-blade flue vane.
 */

import { archRing, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_lab_orcish_subterranean_granary_cabin';

const VS = 0.08; // 12.5 voxels/m
const W = 136; // 10.88m
const H = 96;  // 7.68m
const D = 104; // 8.32m

const CX = 68;
const CZ = 52;
const FLOOR_Y = 8;
const PLATE_Y = 50;

const HOIST_NODE = 'granary_sack_hoist_hook';
const SIGN_NODE = 'granary_clan_tusk_sign';
const VANE_NODE = 'granary_flue_wind_vane';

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
  a: 16,
  b: 120,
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
      id: 'orcish_granary_main_hall',
      name: '地底厚木储粮与熏肉仓厅',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: 20, x1: 116, y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: 20, z1: 72 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_basalt_granary_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 50, x1: 86, y0: 0, y1: FLOOR_Y, z0: 76, z1: 90 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_granary_loading_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(24 * VS),
      clearHeightMeters: r3(30 * VS),
      boundsVoxels: Object.freeze({ x0: 56, x1: 79, y0: FLOOR_Y + 1, y1: 39, z0: 72, z1: 78 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'forecourt_drainage_sump_trough',
      kind: 'seepage_drainage_sump',
      bedYMeters: r4(6 * VS),
      rimYMeters: r4(12 * VS),
      surfaceYMeters: r4(10.8 * VS),
      boundsVoxels: Object.freeze({ x0: 17, y0: 6, z0: 85, x1: 39, y1: 12, z1: 91 }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_sack_hoist_control',
    role: 'control',
    label: '拉动山墙铁滑轮粮袋吊钩',
    approachLocal: Object.freeze({ position: staticPos(68, FLOOR_Y, 86) }),
    contactLocal: Object.freeze({ position: staticPos(68, 52, 85) }),
    exitLocal: Object.freeze({ position: staticPos(68, FLOOR_Y, 92) }),
  }),
  Object.freeze({
    id: 'sock_ration_barrel_crib',
    role: 'storage',
    label: '开启铁箍腌肉桶与干菌粮柜',
    approachLocal: Object.freeze({ position: staticPos(36, FLOOR_Y, 34) }),
    contactLocal: Object.freeze({ position: staticPos(36, FLOOR_Y + 12, 24) }),
    exitLocal: Object.freeze({ position: staticPos(36, FLOOR_Y, 40) }),
  }),
  Object.freeze({
    id: 'sock_ration_tally_journal',
    role: 'text',
    label: '翻阅地底冬储军粮与盐渍清册',
    approachLocal: Object.freeze({ position: staticPos(68, FLOOR_Y, 52) }),
    contactLocal: Object.freeze({ position: staticPos(68, FLOOR_Y + 11, 44) }),
    exitLocal: Object.freeze({ position: staticPos(68, FLOOR_Y, 58) }),
  }),
  Object.freeze({
    id: 'sock_drainage_sump_trough',
    role: 'water',
    label: '检视防潮排水集水石槽',
    approachLocal: Object.freeze({ position: staticPos(28, 2, 97) }),
    contactLocal: Object.freeze({ position: staticPos(28, 10, 91) }),
    exitLocal: Object.freeze({ position: staticPos(28, 2, 99) }),
  }),
  Object.freeze({
    id: 'sock_brazier_lantern_switch',
    role: 'light',
    label: '拨旺防潮炭火盆与檐下铁灯',
    approachLocal: Object.freeze({ position: staticPos(104, FLOOR_Y, 42) }),
    contactLocal: Object.freeze({ position: staticPos(104, FLOOR_Y + 10, 34) }),
    exitLocal: Object.freeze({ position: staticPos(104, FLOOR_Y, 48) }),
  }),
  Object.freeze({
    id: 'sock_clan_totem_clue',
    role: 'clue',
    label: '检视铁棘图腾符文徽记',
    approachLocal: Object.freeze({ position: staticPos(68, FLOOR_Y, 82) }),
    contactLocal: Object.freeze({ position: staticPos(68, 43, 77) }),
    exitLocal: Object.freeze({ position: staticPos(68, FLOOR_Y, 88) }),
  }),
  Object.freeze({
    id: 'sock_tusk_sign_control',
    role: 'control',
    label: '拨动野猪獠牙军粮店招',
    approachLocal: Object.freeze({ position: staticPos(126, 2, 84) }),
    contactLocal: Object.freeze({ position: staticPos(126, 29, 77) }),
    exitLocal: Object.freeze({ position: staticPos(126, 2, 88) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'orcish_granary_cribs',
  variantId: 'p4s2_orcish_subterranean_granary_cabin',
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: HOIST_NODE,
    node: HOIST_NODE,
    label: '粮袋铁滑轮吊钩',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.2,
    speed: 1.35,
    phase: 0.0,
    pivot: staticVec3(68, 55, 85),
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    label: '野猪獠牙军粮店招',
    mode: 'wind',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.16,
    speed: 1.5,
    phase: 0.5,
    pivot: staticVec3(126.5, 29, 77),
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    label: '烟囱战斧铁风标',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.4,
    speed: 1.1,
    phase: 0.9,
    pivot: staticVec3(104, 84, 28),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_sack_hoist_control',
      kind: 'control',
      socket: 'sock_sack_hoist_control',
      node: HOIST_NODE,
      at: staticVec3(68, 55, 85),
    }),
    Object.freeze({
      id: 'port_ration_barrel_crib',
      kind: 'storage',
      socket: 'sock_ration_barrel_crib',
      at: staticVec3(36, FLOOR_Y + 12, 24),
      slots: 24,
      accepts: Object.freeze(['salted_jerky', 'fungus_biscuits', 'grain_sacks', 'firewood']),
    }),
    Object.freeze({
      id: 'port_ration_tally_journal',
      kind: 'text',
      socket: 'sock_ration_tally_journal',
      at: staticVec3(68, FLOOR_Y + 11, 44),
    }),
    Object.freeze({
      id: 'port_drainage_sump_trough',
      kind: 'water',
      socket: 'sock_drainage_sump_trough',
      at: staticVec3(28, 10, 88),
    }),
    Object.freeze({
      id: 'port_brazier_lantern_switch',
      kind: 'light',
      socket: 'sock_brazier_lantern_switch',
      at: staticVec3(104, FLOOR_Y + 10, 34),
    }),
    Object.freeze({
      id: 'port_clan_totem_clue',
      kind: 'clue',
      socket: 'sock_clan_totem_clue',
      at: staticVec3(68, 43, 77),
    }),
    Object.freeze({
      id: 'port_tusk_sign_control',
      kind: 'control',
      socket: 'sock_tusk_sign_control',
      node: SIGN_NODE,
      at: staticVec3(126.5, 29, 77),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '地底储粮厚木石基仓屋',
  nameEn: 'Subterranean Cyclopean-Plinth Ironwood Granary Cabin',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  familyId: 'orcish_granary_cribs',
  variantId: 'p4s2_orcish_subterranean_granary_cabin',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(24 * VS),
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
    roughness: 0.78,
    metalness: 0.3,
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

  // VoxelV3SurfaceCraft procedural Ironthorn Orcish subterranean palette (16 distinct surfaces)
  const basaltBed = paint('ashlar', 0x3b3938);
  const basaltMegalith = paint('ashlar', 0x4f4c49);
  const basaltTrim = paint('ashlar', 0x6e6a65);
  const caveMoss = paint('plaster', 0x4c6138);
  const ironwoodDark = paint('timber', 0x3f2a1d);
  const ironwoodMid = paint('timber', 0x664935);
  const ironwoodWarm = paint('timber', 0x855c3c);
  const shingleDark = paint('tile', 0x342820);
  const shingleMid = paint('tile', 0x4f3d30);
  const forgedIron = paint('metal', 0x2c3036);
  const bronzeRivet = paint('metal', 0xb8863c);
  const tuskIvory = paint('ashlar', 0xe4dcc8);
  const clanCrimson = paint('silk', 0x8f382c);
  const clanOchre = paint('silk', 0xc99238);
  const sackLinen = paint('silk', 0xc4b592);
  const bunkHide = paint('fur', 0x6b3b2e);

  // 1. Grounded Dry-Masonry Cyclopean Basalt Plinth (`y = 0..8`, solid to y = 0)
  g.box(4, 0, 4, W - 5, 1, D - 5, basaltBed);
  g.box(10, 2, 12, W - 11, 4, 80, caveMoss);
  g.box(12, 4, 14, W - 13, FLOOR_Y, 78, basaltMegalith);
  g.box(12, FLOOR_Y, 14, W - 13, FLOOR_Y, 15, basaltTrim);
  g.box(12, FLOOR_Y, 77, W - 13, FLOOR_Y, 78, basaltTrim);
  g.box(12, FLOOR_Y, 14, 13, FLOOR_Y, 78, basaltTrim);
  g.box(W - 14, FLOOR_Y, 14, W - 13, FLOOR_Y, 78, basaltTrim);

  // Heavy Stepped Basalt Front Approach Stairs (`x = 50..86, z = 78..90`)
  for (let s = 0; s < 4; s += 1) {
    const sy = FLOOR_Y - s * 2;
    g.box(50 - s, 2, 79 + s * 3, 86 + s, sy, 81 + s * 3, s === 0 ? basaltTrim : basaltMegalith);
  }

  // 2. Forecourt Dry-Carved Basalt Seepage-Drainage Sump Trough (`x = 14..42, z = 82..94, y = 2..12`)
  g.box(14, 2, 82, 42, 12, 94, basaltMegalith);
  g.box(13, 11, 81, 43, 12, 95, basaltTrim);
  // Genuine hollow dry-stone cavity (zero static water voxels; waterLayout v2 fills this)
  g.clearBox(17, 6, 85, 39, 12, 91);
  // Iron drainage spout pier on back rim
  g.box(25, 2, 79, 31, 17, 82, basaltMegalith);
  g.box(27, 13, 82, 29, 15, 86, forgedIron);

  // 3. Interlocking Log-Crib Ironwood Cabin Walls (`x = 16..120, z = 16..76, y = 9..50`)
  for (let ly = FLOOR_Y + 1; ly <= PLATE_Y - 2; ly += 1) {
    const logMat = (Math.floor((ly - FLOOR_Y) / 3) % 2 === 0) ? ironwoodMid : ironwoodDark;
    // North & South log walls
    g.box(16, ly, 16, 120, ly, 19, logMat);
    g.box(16, ly, 73, 120, ly, 76, logMat);
    // West & East log walls
    g.box(16, ly, 16, 19, ly, 76, logMat);
    g.box(117, ly, 16, 120, ly, 76, logMat);
    // Protruding notched log-crib corner joints every 3 layers
    if ((ly - FLOOR_Y) % 3 === 1) {
      g.box(13, ly, 16, 16, ly + 1, 19, ironwoodWarm);
      g.box(120, ly, 16, 123, ly + 1, 19, ironwoodWarm);
      g.box(13, ly, 73, 16, ly + 1, 76, ironwoodWarm);
      g.box(120, ly, 73, 123, ly + 1, 76, ironwoodWarm);
      g.box(16, ly, 13, 19, ly + 1, 16, ironwoodWarm);
      g.box(117, ly, 13, 120, ly + 1, 16, ironwoodWarm);
      g.box(16, ly, 76, 19, ly + 1, 79, ironwoodWarm);
      g.box(117, ly, 76, 120, ly + 1, 79, ironwoodWarm);
    }
  }
  // Riveted Black-Iron Structural Straps & Wall Plates
  for (const px of [16, 52, 81, 117]) {
    g.box(px, FLOOR_Y + 1, 73, px + 3, PLATE_Y, 76, forgedIron);
    g.box(px, FLOOR_Y + 1, 16, px + 3, PLATE_Y, 19, forgedIron);
  }
  g.box(16, PLATE_Y - 2, 16, 120, PLATE_Y, 19, forgedIron);
  g.box(16, PLATE_Y - 2, 73, 120, PLATE_Y, 76, forgedIron);
  g.box(16, PLATE_Y - 2, 16, 19, PLATE_Y, 76, forgedIron);
  g.box(117, PLATE_Y - 2, 16, 120, PLATE_Y, 76, forgedIron);

  // Carve Wide Front Granary Loading Portal (`x = 56..79, y = 9..38`) + iron-banded archRing
  g.clearBox(56, FLOOR_Y + 1, 72, 79, 38, 77);
  const frontStamp = wallFrame(g, 'front', 76);
  archRing(frontStamp, {
    center: 68,
    spring: 27,
    radius: 12,
    thickness: 2,
    depth: 2,
    stone: forgedIron,
    joint: ironwoodDark,
    key: bronzeRivet,
  });
  // Glowing Ironthorn Clan Totem Crest (`emissive_rune` 4x4x2) & Carved Ivory Tusks above portal
  g.box(63, 40, 76, 73, 47, 78, forgedIron);
  g.box(66, 42, 77, 69, 45, 78, 0xdc5d2a, 'emissive_rune');
  g.box(60, 41, 76, 62, 46, 78, tuskIvory);
  g.box(74, 41, 76, 76, 46, 78, tuskIvory);

  // 4. Six Iron-Barred Warm-Amber Granary Windows (`glassPanes`)
  const glassRecords = [];
  for (const [wx0, wx1] of [[26, 40], [94, 108]]) {
    g.clearBox(wx0, 23, 72, wx1, 36, 77);
    g.box(wx0 - 1, 21, 73, wx1 + 1, 22, 77, basaltTrim);
    g.box(wx0 - 1, 37, 73, wx1 + 1, 38, 77, forgedIron);
    g.box(Math.floor((wx0 + wx1) / 2), 23, 74, Math.floor((wx0 + wx1) / 2), 36, 75, forgedIron);
    glassRecords.push({ axis: 'z', x: (wx0 + wx1 + 1) * 0.5, y: 30, z: 75, w: (wx1 - wx0 + 1) * VS, h: 14 * VS });
  }
  for (const [sx, gx] of [[16, 17.5], [117, 118.5]]) {
    g.clearBox(sx - 1, 23, 36, sx + 4, 36, 52);
    g.box(sx, 21, 35, sx + 3, 22, 53, basaltTrim);
    g.box(sx, 37, 35, sx + 3, 38, 53, forgedIron);
    g.box(sx + 1, 23, 44, sx + 2, 36, 44, forgedIron);
    glassRecords.push({ axis: 'x', x: gx, y: 30, z: 44.5, w: 17 * VS, h: 14 * VS });
  }
  for (const [wx0, wx1] of [[30, 44], [76, 90]]) {
    g.clearBox(wx0, 23, 15, wx1, 36, 20);
    g.box(wx0 - 1, 21, 15, wx1 + 1, 22, 19, basaltTrim);
    g.box(wx0 - 1, 37, 15, wx1 + 1, 38, 19, forgedIron);
    g.box(Math.floor((wx0 + wx1) / 2), 23, 17, Math.floor((wx0 + wx1) / 2), 36, 18, forgedIron);
    glassRecords.push({ axis: 'z', x: (wx0 + wx1 + 1) * 0.5, y: 30, z: 17.5, w: (wx1 - wx0 + 1) * VS, h: 14 * VS });
  }

  // 5. Interior Furnishings: Charcoal Brazier & Jerky-Smoking Hearth, Ration Barrels, Grain Sacks & Desk
  // NE Damp-Proof Charcoal Brazier & Jerky-Smoking Hearth (`x = 96..112, z = 22..36`)
  g.box(96, FLOOR_Y + 1, 22, 112, FLOOR_Y + 12, 36, basaltMegalith);
  g.clearBox(100, FLOOR_Y + 3, 27, 108, FLOOR_Y + 10, 36);
  // Glowing charcoal firebox embers (`emissive_glow` 4x3x4 resting solidly on hearth stone)
  g.box(102, FLOOR_Y + 3, 28, 105, FLOOR_Y + 5, 31, 0xdc5d2a, 'emissive_glow');
  // Iron jerky-smoking kettle & chimney stack rising through roof (`y = 21..84`)
  g.box(101, FLOOR_Y + 13, 26, 107, FLOOR_Y + 17, 32, forgedIron);
  g.box(101, FLOOR_Y + 17, 25, 107, 84, 31, forgedIron);
  g.box(100, 82, 24, 108, 84, 32, bronzeRivet);

  // NW Salted Cave-Boar & Fungal-Jerky Barrel Crib (`x = 22..52, z = 20..28`)
  g.box(22, FLOOR_Y + 1, 20, 52, FLOOR_Y + 22, 26, ironwoodDark);
  for (let bx = 24; bx <= 46; bx += 7) {
    g.box(bx, FLOOR_Y + 1, 24, bx + 5, FLOOR_Y + 9, 29, ironwoodWarm);
    g.box(bx, FLOOR_Y + 3, 24, bx + 5, FLOOR_Y + 4, 29, forgedIron);
    g.box(bx, FLOOR_Y + 7, 24, bx + 5, FLOOR_Y + 8, 29, forgedIron);
  }
  // Stacked linen grain sacks along SW corner (`x = 22..40, z = 56..68`)
  g.box(22, FLOOR_Y + 1, 56, 38, FLOOR_Y + 8, 68, sackLinen);
  g.box(24, FLOOR_Y + 9, 58, 35, FLOOR_Y + 13, 66, sackLinen);
  // Central Quartermaster Ration Tally Desk (`x = 58..78, z = 38..48`) & Hide Bunk (`x = 96..114, z = 54..66`)
  g.box(58, FLOOR_Y + 1, 38, 78, FLOOR_Y + 9, 48, ironwoodDark);
  g.box(57, FLOOR_Y + 10, 37, 79, FLOOR_Y + 11, 49, ironwoodWarm);
  g.box(63, FLOOR_Y + 12, 41, 71, FLOOR_Y + 12, 46, tuskIvory);
  g.box(96, FLOOR_Y + 1, 54, 114, FLOOR_Y + 7, 66, ironwoodDark);
  g.box(97, FLOOR_Y + 8, 55, 113, FLOOR_Y + 10, 65, bunkHide);

  // 6. Stepped Dark-Shingle Pitched Roof, Hoist Boom & Tusk-Horned Ridge Finials (`y = 50..84`)
  g.box(16, PLATE_Y, 16, 120, PLATE_Y + 1, 76, ironwoodDark);
  for (let bx = 18; bx <= 118; bx += 12) {
    g.box(bx, PLATE_Y - 2, 10, bx + 2, PLATE_Y + 1, 82, ironwoodWarm);
  }
  for (let t = 0; t < 14; t += 1) {
    const ry = PLATE_Y + 2 + t * 2;
    const insetZ = Math.min(28, t * 2);
    const insetX = Math.min(14, Math.floor(t * 1.1));
    const x0 = 10 + insetX;
    const x1 = 126 - insetX;
    const z0 = 10 + insetZ;
    const z1 = 82 - insetZ;
    if (x0 <= x1 && z0 <= z1) {
      g.box(x0, ry, z0, x1, ry + 1, z1, t % 2 === 0 ? shingleMid : shingleDark);
    }
  }
  // Heavy ironwood ridge beam & carved ivory tusk-horn ridge finials (`y = 78..84`)
  g.box(24, 78, 44, 112, 80, 48, forgedIron);
  g.box(22, 80, 44, 26, 84, 48, tuskIvory);
  g.box(110, 80, 44, 114, 84, 48, tuskIvory);
  // Central Front Loft Hoist Gable & Iron Pulley Boom (`x = 62..74, y = 52..72, z = 70..86`)
  g.box(62, PLATE_Y + 2, 70, 74, 68, 79, ironwoodMid);
  g.box(66, 66, 76, 70, 68, 86, forgedIron);

  // 7. Four Physically Anchored Iron-Caged Oil Lanterns (`emissive_glow` 3x4x3, zero detached cells)
  const lanternCoords = [
    [16, 80],
    [120, 80],
    [16, 12],
    [120, 12],
  ];
  for (const [lx, lz] of lanternCoords) {
    // Forged-iron stem solidly embedded into y = 52 roof eave tier
    g.box(lx, 48, lz, lx + 1, 52, lz + 1, forgedIron);
    g.box(lx - 1, 46, lz - 1, lx + 2, 47, lz + 2, bronzeRivet);
    g.box(lx - 1, 42, lz - 1, lx + 1, 45, lz + 1, 0xeda347, 'emissive_glow');
    g.box(lx - 1, 40, lz - 1, lx + 2, 41, lz + 2, forgedIron);
  }

  // 8. Fixed Support Brackets for SE Tusk Sign & Clan Banners (`clothParts`)
  g.box(120, 40, 76, 128, 42, 78, forgedIron);
  for (const bx of [26, 46, 88, 108]) {
    g.box(bx, 47, 76, bx + 1, 51, 81, forgedIron);
  }

  // Align all overlays, waterLayout v2, and kinetic pivots to exact occupied bounds midpoint
  const { cx, cz, minY } = measureOccupied(g);
  const toX = (vx) => r4((vx - cx) * VS);
  const toY = (vy) => r4((vy - minY) * VS);
  const toZ = (vz) => r4((vz - cz) * VS);

  const glassPanes = Object.freeze(
    glassRecords.map((rec, idx) =>
      Object.freeze({
        id: `granary_cabin_glass_${idx + 1}`,
        position: Object.freeze([toX(rec.x), toY(rec.y), toZ(rec.z)]),
        size: Object.freeze([r4(rec.w), r4(rec.h)]),
        rotation: Object.freeze([0, rec.axis === 'x' ? r4(Math.PI * 0.5) : 0, 0]),
        tint: 0xeda347,
        opacity: 0.44,
      })
    )
  );

  // 4 Clan-Crimson & Ochre Ration Banners (`clothParts`, pin: 'top')
  const clothSpecs = [
    { id: 'granary_banner_w1', x: 26.5, y: 47, z: 81.2, w: 0.48, h: 1.0, tint: 0x8f382c, phase: 0.0 },
    { id: 'granary_banner_w2', x: 46.5, y: 47, z: 81.2, w: 0.48, h: 1.0, tint: 0xc99238, phase: 0.7 },
    { id: 'granary_banner_e1', x: 88.5, y: 47, z: 81.2, w: 0.48, h: 1.0, tint: 0xc99238, phase: 1.4 },
    { id: 'granary_banner_e2', x: 108.5, y: 47, z: 81.2, w: 0.48, h: 1.0, tint: 0x8f382c, phase: 2.1 },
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

  // Strict v2 waterLayout inside the dry-carved seepage-drainage sump trough
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'forecourt_drainage_sump_pool',
        outlineXZ: Object.freeze([
          Object.freeze([toX(17.5), toZ(85.5)]),
          Object.freeze([toX(39.5), toZ(85.5)]),
          Object.freeze([toX(39.5), toZ(91.5)]),
          Object.freeze([toX(17.5), toZ(91.5)]),
        ]),
        bottomY: toY(6),
        levelY: toY(10.8),
        rimY: toY(12),
        waveM: 0.02,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'iron_drain_spout_pour',
        kind: 'pour',
        source: Object.freeze([toX(28.5), toY(14), toZ(86)]),
        receiver: 'forecourt_drainage_sump_pool',
        landingXZ: Object.freeze([toX(28.5), toZ(87.5)]),
        widthM: 0.14,
      }),
    ]),
  });

  // 9. Build 3 Real Separable Kinetic Sub-Meshes (`localMinY === 0`, zero double-offset)
  // Sub-mesh A: Hanging Iron Grain-Sack Hoist Pulley & Twin Hook
  const hoistGrid = new VoxelCraftGrid(6, 12, 6, { voxelSizeMeters: VS });
  hoistGrid.box(2, 6, 2, 3, 11, 3, forgedIron);
  hoistGrid.box(1, 7, 1, 4, 10, 4, bronzeRivet);
  hoistGrid.box(2, 2, 2, 3, 6, 3, sackLinen);
  hoistGrid.box(1, 0, 2, 4, 2, 3, forgedIron);
  const hoistPivot = Object.freeze([toX(68), toY(54), toZ(85)]);

  // Sub-mesh B: Iron-Bound Boar-Tusk Ration Depot Signboard on SE Corner
  const signGrid = new VoxelCraftGrid(10, 11, 4, { voxelSizeMeters: VS });
  signGrid.box(4, 9, 1, 5, 10, 2, forgedIron);
  signGrid.box(1, 1, 1, 8, 8, 2, ironwoodDark);
  signGrid.box(2, 2, 0, 7, 7, 3, clanCrimson);
  signGrid.box(2, 3, 0, 3, 6, 3, tuskIvory);
  signGrid.box(6, 3, 0, 7, 6, 3, tuskIvory);
  const signPivot = Object.freeze([toX(126.5), toY(29), toZ(77)]);

  // Sub-mesh C: Forged-Iron Axe-Blade Chimney Wind Vane atop NE Flue
  const vaneGrid = new VoxelCraftGrid(12, 10, 4, { voxelSizeMeters: VS });
  vaneGrid.box(5, 0, 1, 6, 8, 2, forgedIron);
  vaneGrid.box(1, 5, 1, 10, 6, 2, bronzeRivet);
  vaneGrid.box(0, 4, 1, 3, 8, 2, forgedIron);
  vaneGrid.box(9, 5, 1, 11, 7, 2, clanCrimson);
  const vanePivot = Object.freeze([toX(104), toY(84), toZ(28)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: hoistPivot }),
    Object.freeze({ ...kineticParts[1], pivot: signPivot }),
    Object.freeze({ ...kineticParts[2], pivot: vanePivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.8,
    metalness: 0.24,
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

  const hoistNode = buildKineticSubNode(HOIST_NODE, hoistGrid, hoistPivot, lodLevel);
  const signNode = buildKineticSubNode(SIGN_NODE, signGrid, signPivot, lodLevel);
  const vaneNode = buildKineticSubNode(VANE_NODE, vaneGrid, vanePivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    hoistNode,
    signNode,
    vaneNode,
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
