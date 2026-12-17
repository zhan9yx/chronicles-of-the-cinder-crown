/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_biolume_moss_stair.js
 * Phase 4 S2 Mastercraft upgrade module for `pack_c9_deepwell_secret_floors_and_bosses`:
 * `c9_dws_str_biolume_moss_stair` (荧光苔藓秘阶 / Bioluminescent Moss Spiral-Step Ledge).
 *
 * Deepwell secret-floor ascending bioluminescent moss stair arcade architecture:
 * - Solid grounded mossy-basalt stepped plinth from y = 0 (`groundOffsetY = 0`) with continuous
 *   walkable 14-step stone staircase rising from the +Z front arched portal (`y = 8`) to the -Z
 *   upper vaulted exit landing (`y = 36`), bordered by glowing biolume-moss step edges
 *   (`emissive_rune` >= 2x2x2).
 * - Flanking dry-carved cascading mossy spring troughs along both lower stair aisles
 *   (`west_moss_stair_spring_basin`, `east_moss_stair_spring_basin`) fed by carved mossy stone
 *   wall spouts driven by strict v2 `waterLayout` (2 pools + 2 pour flows, zero static water voxels).
 * - Twin front entrance crystal guide pillars (`emissive_rune` 3x6x3) and 6 balustrade mossy
 *   stone lanterns (`emissive_glow` 2x3x2), all physically anchored into solid masonry.
 * - Four-face buttressed mossy-stone arcade with front and rear stepped arch portals (`archRing`
 *   via `wallFrame`), 6 arched clerestory real glass windows (`glassPanes`), stepped mossy-slate
 *   pitched roof with verdigris ridge crest, 4 wayfinding moss-cloth banners (`clothParts`), and
 *   3 pivot-centered kinetic sub-meshes (`localMinY === 0`, zero double-offset): hanging mid-stair
 *   spore censer, front-arch wayfinder chime, and ridge spore draft vane.
 */

import { archRing, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_str_biolume_moss_stair';

const VS = 0.08; // 12.5 voxels/m
const W = 128; // 10.24m
const H = 108; // 8.64m
const D = 144; // 11.52m

const CX = 64;
const CZ = 72;
const FLOOR_Y = 8;
const UPPER_Y = 36;
const PLATE_Y = 66;

const CENSER_NODE = 'moss_stair_hanging_spore_censer';
const CHIME_NODE = 'moss_stair_wind_chime_bell';
const VANE_NODE = 'moss_stair_ridge_vane';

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
  b: 112,
  c: 16,
  d: 126,
  grade: FLOOR_Y,
  plate: PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - FLOOR_Y) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'biolume_moss_stair_arcade',
      name: '荧光苔藓秘阶拱廊通道',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: 24, x1: 104, y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: 20, z1: 122 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'biolume_moss_ascending_stairway',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 42, x1: 86, y0: FLOOR_Y, y1: UPPER_Y, z0: 38, z1: 116 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_moss_stair_entry_arch',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(36 * VS),
      clearHeightMeters: r3(34 * VS),
      boundsVoxels: Object.freeze({ x0: 46, x1: 81, y0: FLOOR_Y + 1, y1: 43, z0: 120, z1: 129 }),
    }),
    Object.freeze({
      id: 'north_moss_stair_upper_arch',
      face: 'back',
      floor: 2,
      clearWidthMeters: r3(36 * VS),
      clearHeightMeters: r3(25 * VS),
      boundsVoxels: Object.freeze({ x0: 46, x1: 81, y0: UPPER_Y + 1, y1: 62, z0: 13, z1: 22 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'west_moss_stair_spring_basin',
      kind: 'cascading_moss_spring_trough',
      bedYMeters: r4(5 * VS),
      rimYMeters: r4(10 * VS),
      surfaceYMeters: r4(9.0 * VS),
      boundsVoxels: Object.freeze({ x0: 24, y0: 5, z0: 78, x1: 34, y1: 10, z1: 120 }),
    }),
    Object.freeze({
      id: 'east_moss_stair_spring_basin',
      kind: 'cascading_moss_spring_trough',
      bedYMeters: r4(5 * VS),
      rimYMeters: r4(10 * VS),
      surfaceYMeters: r4(9.0 * VS),
      boundsVoxels: Object.freeze({ x0: 94, y0: 5, z0: 78, x1: 104, y1: 10, z1: 120 }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_moss_step_clue',
    role: 'clue',
    label: '熄灭火把辨识夜明苔秘阶路径',
    approachLocal: Object.freeze({ position: staticPos(64, 16, 98) }),
    contactLocal: Object.freeze({ position: staticPos(44, 18, 94) }),
    exitLocal: Object.freeze({ position: staticPos(64, 14, 106) }),
  }),
  Object.freeze({
    id: 'sock_guide_crystal_pillar',
    role: 'light',
    label: '轻触门阶引路晶柱与苔藓石灯',
    approachLocal: Object.freeze({ position: staticPos(46, FLOOR_Y, 132) }),
    contactLocal: Object.freeze({ position: staticPos(38, 18, 132) }),
    exitLocal: Object.freeze({ position: staticPos(50, FLOOR_Y, 136) }),
  }),
  Object.freeze({
    id: 'sock_west_moss_spring_water',
    role: 'water',
    label: '掬取阶侧叠水苔泉清冽渗泉',
    approachLocal: Object.freeze({ position: staticPos(39, FLOOR_Y, 98) }),
    contactLocal: Object.freeze({ position: staticPos(29, 10, 98) }),
    exitLocal: Object.freeze({ position: staticPos(44, FLOOR_Y, 102) }),
  }),
  Object.freeze({
    id: 'sock_upper_waystone_text',
    role: 'text',
    label: '研读上层平台菌人公社指路石碑',
    approachLocal: Object.freeze({ position: staticPos(40, UPPER_Y, 32) }),
    contactLocal: Object.freeze({ position: staticPos(32, UPPER_Y + 8, 28) }),
    exitLocal: Object.freeze({ position: staticPos(46, UPPER_Y, 34) }),
  }),
  Object.freeze({
    id: 'sock_spore_reliquary_storage',
    role: 'storage',
    label: '开启上层石龛荧光孢子补给匣',
    approachLocal: Object.freeze({ position: staticPos(88, UPPER_Y, 32) }),
    contactLocal: Object.freeze({ position: staticPos(96, UPPER_Y + 6, 28) }),
    exitLocal: Object.freeze({ position: staticPos(82, UPPER_Y, 34) }),
  }),
  Object.freeze({
    id: 'sock_front_arch_chime',
    role: 'control',
    label: '轻摇入口石拱青铜引路风铃',
    approachLocal: Object.freeze({ position: staticPos(64, FLOOR_Y, 126) }),
    contactLocal: Object.freeze({ position: staticPos(64, 38, 124) }),
    exitLocal: Object.freeze({ position: staticPos(64, FLOOR_Y, 132) }),
  }),
  Object.freeze({
    id: 'sock_mid_spore_censer',
    role: 'control',
    label: '轻推中段拱顶悬吊孢子香炉',
    approachLocal: Object.freeze({ position: staticPos(64, 22, 82) }),
    contactLocal: Object.freeze({ position: staticPos(64, 54, 78) }),
    exitLocal: Object.freeze({ position: staticPos(64, 20, 88) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'deepwell_biolume_moss_stairs',
  variantId: 'p4s2_biolume_moss_stair',
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: CENSER_NODE,
    node: CENSER_NODE,
    label: '拱顶悬吊荧光孢子铜炉',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.06,
    speed: 0.95,
    phase: 0.2,
    pivot: staticVec3(64, 68, 78),
  }),
  Object.freeze({
    id: CHIME_NODE,
    node: CHIME_NODE,
    label: '石阶入口青铜引路风铃',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.11,
    speed: 1.35,
    phase: 1.1,
    pivot: staticVec3(64, 44, 124),
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    label: '屋脊孢子铜绿测风标',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.35,
    speed: 1.1,
    phase: 0.5,
    pivot: staticVec3(64, 96, 72),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_moss_step_clue',
      kind: 'clue',
      socket: 'sock_moss_step_clue',
      at: staticVec3(44, 18, 94),
    }),
    Object.freeze({
      id: 'port_guide_crystal_light',
      kind: 'light',
      socket: 'sock_guide_crystal_pillar',
      at: staticVec3(38, 18, 132),
    }),
    Object.freeze({
      id: 'port_west_moss_spring_water',
      kind: 'water',
      socket: 'sock_west_moss_spring_water',
      at: staticVec3(29, 10, 98),
    }),
    Object.freeze({
      id: 'port_upper_waystone_text',
      kind: 'text',
      socket: 'sock_upper_waystone_text',
      at: staticVec3(32, UPPER_Y + 8, 28),
    }),
    Object.freeze({
      id: 'port_spore_reliquary_storage',
      kind: 'storage',
      socket: 'sock_spore_reliquary_storage',
      slots: 8,
      accepts: Object.freeze(['glow_moss', 'spore_vial', 'herbal_salve', 'waystone_token']),
      at: staticVec3(96, UPPER_Y + 6, 28),
    }),
    Object.freeze({
      id: 'port_front_arch_chime_control',
      kind: 'control',
      socket: 'sock_front_arch_chime',
      node: CHIME_NODE,
      at: staticVec3(64, 38, 124),
    }),
    Object.freeze({
      id: 'port_mid_spore_censer_control',
      kind: 'control',
      socket: 'sock_mid_spore_censer',
      node: CENSER_NODE,
      at: staticVec3(64, 54, 78),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '荧光苔藓秘阶',
  nameEn: 'Bioluminescent Moss Spiral-Step Ledge',
  category: 'building',
  baseClass: 'SubterraneanSparseEnclaveBase',
  familyId: 'deepwell_biolume_moss_stairs',
  variantId: 'p4s2_biolume_moss_stair',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(36 * VS),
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

  // VoxelV3SurfaceCraft procedural Moss-Spore Bioluminescent Stair palette (15 distinct surfaces)
  const C_BASALT_DARK = paint('ashlar', 0x2f383a);
  const C_BASALT_MID = paint('ashlar', 0x4b585c);
  const C_BASALT_LIGHT = paint('ashlar', 0x6f7e82);
  const C_STEP_TRIM = paint('ashlar', 0x8ea09e);
  const C_MOSS_DEEP = paint('plaster', 0x2c5240);
  const C_MOSS_BRIGHT = paint('plaster', 0x45805d);
  const C_SPORE_TEAL = paint('plaster', 0x3b7a78);
  const C_SLATE_ROOF = paint('tile', 0x2b3b42);
  const C_SLATE_MOSS = paint('tile', 0x3d5c52);
  const C_VERDIGRIS = paint('metal', 0x4b8778);
  const C_BRONZE_DARK = paint('metal', 0x57482d);
  const C_BRONZE_GOLD = paint('metal', 0xb5914a);
  const C_IRON = paint('metal', 0x293036);
  const C_WOOD_DARK = paint('timber', 0x423325);
  const C_WOOD_MOSS = paint('timber', 0x5c523c);

  const A = facadePlan.a; // 16
  const B = facadePlan.b; // 112
  const C = facadePlan.c; // 16
  const DW = facadePlan.d; // 126

  // 1. Solid Grounded Mossy-Basalt Plinth (`y = 0..FLOOR_Y`, solid to y = 0) & Upper Landing Foundation
  g.box(10, 0, 12, 118, 4, 134, C_BASALT_DARK);
  g.box(A - 2, 5, C - 2, B + 2, FLOOR_Y, DW + 6, C_BASALT_MID);
  g.box(A, FLOOR_Y, C, B, FLOOR_Y, DW, C_BASALT_LIGHT);

  // Front (+Z) stepped stone entrance threshold (`x = 46..82, z = 127..136`)
  for (let s = 0; s < 3; s += 1) {
    const syTop = FLOOR_Y - s * 2;
    const z0 = DW + 2 + s * 3;
    g.box(46 - s, 0, z0, 82 + s, Math.max(2, syTop), z0 + 2, s % 2 === 0 ? C_STEP_TRIM : C_BASALT_LIGHT);
  }

  // 2. Continuous Walkable 14-Step Ascending Bioluminescent Moss Stairway (`z = 116 -> 38`, `y = 8 -> 36`)
  // Solid masonry foundation mass supporting the upper rear landing (`z = 16..42, y = 0..UPPER_Y`)
  g.box(A, 0, C, B, UPPER_Y, 42, C_BASALT_MID);
  g.box(A + 4, UPPER_Y, C + 4, B - 4, UPPER_Y, 42, C_BASALT_LIGHT);

  // 14 continuous solid stone steps ascending northward (each step rises 2 voxels over 5 voxels depth)
  for (let i = 0; i < 14; i += 1) {
    const stepTop = FLOOR_Y + (i + 1) * 2;
    const zEnd = 116 - i * 5;
    const zStart = Math.max(38, zEnd - 6);
    g.box(42, 0, zStart, 86, stepTop, zEnd, i % 2 === 0 ? C_BASALT_LIGHT : C_BASALT_MID);
    // Stone tread nosing & flanking stepped stone balustrades (`x = 37..41` & `x = 87..91`)
    g.box(42, stepTop, zEnd - 1, 86, stepTop, zEnd, C_STEP_TRIM);
    g.box(37, 0, zStart, 41, stepTop + 8, zEnd, C_BASALT_DARK);
    g.box(87, 0, zStart, 91, stepTop + 8, zEnd, C_BASALT_DARK);
    g.box(37, stepTop + 8, zStart, 41, stepTop + 9, zEnd, C_MOSS_DEEP);
    g.box(87, stepTop + 8, zStart, 91, stepTop + 9, zEnd, C_MOSS_DEEP);
    // Bioluminescent moss glowing step-edge cushions every 2 steps (`emissive_rune` 3x2x2, flush to balustrade & tread)
    if (i % 2 === 0) {
      g.box(42, stepTop, zEnd - 3, 44, stepTop + 1, zEnd - 2, 0x4ef5b8, 'emissive_rune');
      g.box(84, stepTop, zEnd - 3, 86, stepTop + 1, zEnd - 2, 0x4ef5b8, 'emissive_rune');
    }
  }

  // 3. Dry-Carved Flanking Cascading Moss Spring Troughs (`y = 5..10, z = 78..120`, ZERO static water voxels)
  // West spring basin (`x = 24..34`) & East spring basin (`x = 94..104`)
  g.box(22, 4, 76, 36, 10, 122, C_BASALT_DARK);
  g.clearBox(24, 5, 78, 34, 10, 120);
  g.box(92, 4, 76, 106, 10, 122, C_BASALT_DARK);
  g.clearBox(94, 5, 78, 104, 10, 120);
  // Mossy stone curbs & carved spring spouts at z = 76 pouring into each basin
  g.box(22, 10, 76, 36, 11, 77, C_MOSS_BRIGHT);
  g.box(92, 10, 76, 106, 11, 77, C_MOSS_BRIGHT);
  g.box(27, 10, 74, 31, 20, 77, C_BASALT_MID);
  g.box(28, 17, 77, 30, 19, 80, C_VERDIGRIS);
  g.box(97, 10, 74, 101, 20, 77, C_BASALT_MID);
  g.box(98, 17, 77, 100, 19, 80, C_VERDIGRIS);

  // 4. Four-Face Buttressed Mossy-Stone Arcade Walls (`y = FLOOR_Y..PLATE_Y`)
  g.box(A, FLOOR_Y, C, A + 6, PLATE_Y, DW, C_BASALT_MID);
  g.box(B - 6, FLOOR_Y, C, B, PLATE_Y, DW, C_BASALT_MID);
  g.box(A, FLOOR_Y, C, B, PLATE_Y, C + 6, C_BASALT_MID);
  g.box(A, FLOOR_Y, DW - 6, B, PLATE_Y, DW, C_BASALT_MID);
  // Moss growth bands along lower exterior walls & cornice
  for (let z = C; z <= DW; z += 12) {
    g.box(A - 1, FLOOR_Y, z, A, FLOOR_Y + 6, Math.min(z + 5, DW), C_MOSS_DEEP);
    g.box(B, FLOOR_Y, z, B + 1, FLOOR_Y + 6, Math.min(z + 5, DW), C_MOSS_DEEP);
  }
  g.box(A - 2, PLATE_Y - 2, C - 2, B + 2, PLATE_Y + 1, DW + 2, C_STEP_TRIM);
  g.clearBox(A + 7, PLATE_Y - 2, C + 7, B - 7, PLATE_Y + 1, DW - 7);

  // Exterior stepped buttresses on West & East walls
  for (const pz of [28, 56, 84, 112]) {
    g.box(A - 6, 0, pz - 3, A, 34, pz + 3, C_BASALT_DARK);
    g.box(A - 4, 34, pz - 2, A, PLATE_Y, pz + 2, C_BASALT_MID);
    g.box(B, 0, pz - 3, B + 6, 34, pz + 3, C_BASALT_DARK);
    g.box(B, 34, pz - 2, B + 4, PLATE_Y, pz + 2, C_BASALT_MID);
  }

  // 5. Front (+Z) Lower Entry Arch Portal & Rear (-Z) Upper Landing Exit Arch Portal
  // Front (+Z) portal (`x = 46..81, y = 9..43`)
  g.clearBox(46, FLOOR_Y + 1, DW - 8, 81, 30, DW + 3);
  for (let y = 31; y <= 46; y += 1) {
    const dy = y - 30;
    const hw = Math.round(18 * Math.sqrt(Math.max(0, 1 - (dy / 16) * (dy / 16))));
    if (hw > 0) {
      g.clearBox(CX - hw, y, DW - 8, CX + hw - 1, y, DW + 3);
    }
  }
  const frontStamp = wallFrame(g, 'front', DW);
  archRing(frontStamp, {
    center: CX,
    spring: 30,
    radius: 18,
    thickness: 4,
    depth: 6,
    stone: C_STEP_TRIM,
    joint: C_BASALT_DARK,
    key: C_VERDIGRIS,
  });

  // Rear (-Z) upper exit portal (`x = 46..81, y = 37..62`)
  g.clearBox(46, UPPER_Y + 1, C - 3, 81, 52, C + 8);
  for (let y = 53; y <= 63; y += 1) {
    const dy = y - 52;
    const hw = Math.round(18 * Math.sqrt(Math.max(0, 1 - (dy / 11) * (dy / 11))));
    if (hw > 0) {
      g.clearBox(CX - hw, y, C - 3, CX + hw - 1, y, C + 8);
    }
  }
  const rearStamp = wallFrame(g, 'rear', C);
  archRing(rearStamp, {
    center: CX,
    spring: 48,
    radius: 16,
    thickness: 3,
    depth: 6,
    stone: C_STEP_TRIM,
    joint: C_BASALT_DARK,
    key: C_VERDIGRIS,
  });

  // 6. 6 Arched Clerestory Real-Glass Windows (`glassPanes`: 3 West, 3 East)
  const glassRecords = [];
  for (const [idx, wz0] of [[1, 36], [2, 64], [3, 92]]) {
    const wz1 = wz0 + 12;
    // West window
    g.clearBox(A - 1, 44, wz0, A + 7, 57, wz1);
    g.box(A - 1, 42, wz0 - 1, A + 6, 43, wz1 + 1, C_STEP_TRIM);
    g.box(A - 1, 58, wz0 - 1, A + 6, 59, wz1 + 1, C_MOSS_DEEP);
    glassRecords.push({ id: `win_west_${idx}`, axis: 'x', x: A + 3, y: 51, z: (wz0 + wz1 + 1) * 0.5, w: 13 * VS, h: 14 * VS });
    // East window
    g.clearBox(B - 7, 44, wz0, B + 1, 57, wz1);
    g.box(B - 6, 42, wz0 - 1, B + 1, 43, wz1 + 1, C_STEP_TRIM);
    g.box(B - 6, 58, wz0 - 1, B + 1, 59, wz1 + 1, C_MOSS_DEEP);
    glassRecords.push({ id: `win_east_${idx}`, axis: 'x', x: B - 3, y: 51, z: (wz0 + wz1 + 1) * 0.5, w: 13 * VS, h: 14 * VS });
  }

  // 7. Front Entrance Twin Crystal Guide Pillars (`emissive_rune` 3x6x3) & Balustrade Stone Lanterns (`emissive_glow` 2x3x2)
  for (const px of [38, 90]) {
    g.box(px - 3, 0, DW + 3, px + 3, 14, DW + 9, C_BASALT_DARK);
    g.box(px - 4, 14, DW + 2, px + 4, 15, DW + 10, C_MOSS_BRIGHT);
    // Verdigris-bronze crystal cradle + 3x6x3 glowing guide crystal core (`emissive_rune`)
    g.box(px - 2, 16, DW + 4, px + 2, 17, DW + 8, C_VERDIGRIS);
    g.box(px - 1, 17, DW + 5, px + 1, 22, DW + 7, 0x52f2c8, 'emissive_rune');
    g.box(px - 2, 23, DW + 4, px + 2, 24, DW + 8, C_VERDIGRIS);
    g.box(px - 1, 25, DW + 5, px + 1, 27, DW + 7, C_BRONZE_GOLD);
  }

  // 6 Balustrade Mossy Stone Path Lanterns (physically seated on balustrade caps at z = 104, 74, 44)
  const lanternStops = [
    [104, 21],
    [74, 33],
    [44, 45],
  ];
  for (const [lz, lyBase] of lanternStops) {
    for (const lx of [39, 89]) {
      g.box(lx - 1, lyBase - 2, lz - 1, lx + 1, lyBase + 1, lz + 1, C_BASALT_LIGHT);
      g.box(lx - 1, lyBase + 2, lz - 1, lx, lyBase + 4, lz, 0xd4ff9e, 'emissive_glow');
      g.box(lx - 2, lyBase + 5, lz - 2, lx + 2, lyBase + 6, lz + 2, C_MOSS_DEEP);
      // Connect lantern stone cap back down on one corner post so zero voxels detach
      g.box(lx + 1, lyBase + 2, lz + 1, lx + 1, lyBase + 5, lz + 1, C_BASALT_DARK);
    }
  }

  // Upper landing waystone stele (`x = 28..35, z = 24..30`) & spore supply reliquary chest (`x = 92..100, z = 25..31`)
  g.box(29, UPPER_Y + 1, 25, 35, UPPER_Y + 11, 29, C_BASALT_DARK);
  g.box(31, UPPER_Y + 4, 29, 33, UPPER_Y + 9, 30, 0x4ef5b8, 'emissive_rune');
  g.box(92, UPPER_Y + 1, 25, 100, UPPER_Y + 6, 31, C_WOOD_DARK);
  g.box(92, UPPER_Y + 3, 25, 100, UPPER_Y + 4, 31, C_VERDIGRIS);

  // 8. Stepped Mossy-Slate Pitched Roof (`y = PLATE_Y..96`) & Interior Vault Ribs
  for (let tier = 0; tier < 15; tier += 1) {
    const ry = PLATE_Y + 2 + tier * 2;
    const insetX = Math.min(44, tier * 3);
    const x0 = A - 4 + insetX;
    const x1 = B + 4 - insetX;
    const z0 = C - 3;
    const z1 = DW + 3;
    if (x0 <= x1) {
      g.box(x0, ry, z0, x1, ry + 1, z1, tier % 3 === 0 ? C_SLATE_MOSS : C_SLATE_ROOF);
      // Front & rear gable infill walls
      if (x0 + 4 <= x1 - 4) {
        g.box(x0 + 3, ry, C, x1 - 3, ry + 1, C + 4, C_BASALT_MID);
        g.box(x0 + 3, ry, DW - 4, x1 - 3, ry + 1, DW, C_BASALT_MID);
      }
    }
  }
  // Verdigris-bronze ridge cap & finials (`y = 92..97`)
  g.box(CX - 3, 92, C - 4, CX + 3, 95, DW + 4, C_VERDIGRIS);
  g.box(CX - 1, 95, C - 4, CX + 1, 98, C - 2, C_BRONZE_GOLD);
  g.box(CX - 1, 95, DW + 2, CX + 1, 98, DW + 4, C_BRONZE_GOLD);

  // Interior timber/stone cross-beams supporting the hanging mid-stair spore censer (`z = 78`) & front chime (`z = 124`)
  g.box(A + 4, PLATE_Y, 76, B - 4, PLATE_Y + 2, 80, C_WOOD_DARK);
  g.box(CX - 2, PLATE_Y - 1, 77, CX + 2, PLATE_Y, 79, C_VERDIGRIS);
  g.box(CX - 2, 44, DW - 3, CX + 2, 46, DW - 1, C_VERDIGRIS);

  // Banner mounting bronze crossbars physically anchored to front & upper landing walls
  for (const bx of [32, 96]) {
    g.box(bx - 4, 48, DW, bx + 4, 49, DW + 3, C_VERDIGRIS);
  }
  for (const bx of [34, 94]) {
    g.box(bx - 3, 60, 42, bx + 3, 61, 46, C_WOOD_MOSS);
    g.box(bx - 1, UPPER_Y + 1, 42, bx + 1, 61, 44, C_BASALT_DARK);
  }

  // Required inspection hook before meshing
  ctx?.inspectGrid?.(g, 'root');

  // Measure actual occupied bounds for exact overlay & kinetic alignment
  const occ = measureOccupied(g);
  const wx = (vx) => r4((vx - occ.cx) * VS);
  const wy = (vy) => r4((vy - occ.minY) * VS);
  const wz = (vz) => r4((vz - occ.cz) * VS);

  // 6 arched clerestory real glass panes (2-tuple positive size)
  const glassPanes = glassRecords.map((rec) => ({
    id: rec.id,
    position: [wx(rec.x), wy(rec.y), wz(rec.z)],
    size: [r3(rec.w), r3(rec.h)],
    rotation: [0, Math.PI * 0.5, 0],
    tint: 0x8ef5d4,
    opacity: 0.4,
  }));

  // 4 wayfinding moss-cloth banners & curtains (clothParts with tint, pin: 'top', amplitude, phase)
  const clothParts = [
    {
      id: 'moss_banner_front_west',
      position: [wx(32), wy(38), wz(DW + 2.8)],
      size: [r3(7 * VS), r3(20 * VS)],
      rotation: [0, 0, 0],
      tint: 0x3b7a78,
      pin: 'top',
      amplitude: 0.045,
      phase: 0.2,
    },
    {
      id: 'moss_banner_front_east',
      position: [wx(96), wy(38), wz(DW + 2.8)],
      size: [r3(7 * VS), r3(20 * VS)],
      rotation: [0, 0, 0],
      tint: 0x3b7a78,
      pin: 'top',
      amplitude: 0.045,
      phase: 1.7,
    },
    {
      id: 'moss_curtain_upper_west',
      position: [wx(34), wy(51.5), wz(45.5)],
      size: [r3(6 * VS), r3(17 * VS)],
      rotation: [0, 0, 0],
      tint: 0x45805d,
      pin: 'top',
      amplitude: 0.035,
      phase: 0.8,
    },
    {
      id: 'moss_curtain_upper_east',
      position: [wx(94), wy(51.5), wz(45.5)],
      size: [r3(6 * VS), r3(17 * VS)],
      rotation: [0, 0, 0],
      tint: 0x45805d,
      pin: 'top',
      amplitude: 0.035,
      phase: 2.3,
    },
  ];

  // Strict v2 waterLayout for west & east dry-carved cascading moss spring basins
  const waterLayout = {
    version: 2,
    pools: [
      {
        id: 'west_moss_stair_spring_basin',
        outlineXZ: [
          [wx(24), wz(78)],
          [wx(34.9), wz(78)],
          [wx(34.9), wz(120.9)],
          [wx(24), wz(120.9)],
        ],
        bottomY: wy(5.2),
        levelY: wy(9.0),
        rimY: wy(10.2),
        waveM: 0.014,
      },
      {
        id: 'east_moss_stair_spring_basin',
        outlineXZ: [
          [wx(94), wz(78)],
          [wx(104.9), wz(78)],
          [wx(104.9), wz(120.9)],
          [wx(94), wz(120.9)],
        ],
        bottomY: wy(5.2),
        levelY: wy(9.0),
        rimY: wy(10.2),
        waveM: 0.014,
      },
    ],
    flows: [
      {
        id: 'west_moss_spring_spout',
        kind: 'pour',
        source: [wx(29), wy(17.8), wz(79.5)],
        receiver: 'west_moss_stair_spring_basin',
        landingXZ: [wx(29), wz(82)],
        widthM: r3(1.6 * VS),
      },
      {
        id: 'east_moss_spring_spout',
        kind: 'pour',
        source: [wx(99), wy(17.8), wz(79.5)],
        receiver: 'east_moss_stair_spring_basin',
        landingXZ: [wx(99), wz(82)],
        widthM: r3(1.6 * VS),
      },
    ],
  };

  // Resolved kineticParts aligned to occupied bounds
  const resolvedKineticParts = [
    {
      ...kineticParts[0],
      pivot: [wx(CX), wy(50), wz(78)],
    },
    {
      ...kineticParts[1],
      pivot: [wx(CX), wy(34), wz(DW - 2)],
    },
    {
      ...kineticParts[2],
      pivot: [wx(CX), wy(95), wz(CZ)],
    },
  ];

  const handle = finish(
    id,
    g,
    { ...ctx, lodLevel },
    {
      roughness: 0.84,
      metalness: 0.16,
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
    }
  );

  // Build 3 pivot-centered separable kinetic sub-meshes (`localMinY === 0`, zero double-offset)
  // 1. Hanging mid-stair biolume spore censer (`10x16x10`)
  const censerGrid = new VoxelCraftGrid(10, 16, 10, { voxelSizeMeters: VS });
  censerGrid.box(4, 8, 4, 5, 15, 5, C_IRON);
  censerGrid.box(2, 2, 2, 7, 6, 7, C_VERDIGRIS);
  censerGrid.box(1, 5, 1, 8, 6, 8, C_BRONZE_GOLD);
  censerGrid.box(3, 4, 3, 6, 7, 6, 0x52f2c8, 'emissive_rune');
  censerGrid.box(4, 0, 4, 5, 1, 5, C_BRONZE_DARK);

  const censerNode = buildKineticSubNode(
    CENSER_NODE,
    censerGrid,
    [wx(CX), wy(50), wz(78)],
    lodLevel
  );

  // 2. Front-arch bronze wayfinder wind chime (`8x12x8`)
  const chimeGrid = new VoxelCraftGrid(8, 12, 8, { voxelSizeMeters: VS });
  chimeGrid.box(3, 8, 3, 4, 11, 4, C_IRON);
  chimeGrid.box(2, 6, 2, 5, 7, 5, C_VERDIGRIS);
  chimeGrid.box(2, 1, 2, 2, 5, 2, C_BRONZE_GOLD);
  chimeGrid.box(5, 1, 2, 5, 5, 2, C_BRONZE_GOLD);
  chimeGrid.box(2, 1, 5, 2, 5, 5, C_BRONZE_GOLD);
  chimeGrid.box(5, 1, 5, 5, 5, 5, C_BRONZE_GOLD);
  chimeGrid.box(3, 0, 3, 4, 4, 4, C_BRONZE_DARK);

  const chimeNode = buildKineticSubNode(
    CHIME_NODE,
    chimeGrid,
    [wx(CX), wy(34), wz(DW - 2)],
    lodLevel
  );

  // 3. Ridge spore-cap verdigris wind vane (`12x10x4`)
  const vaneGrid = new VoxelCraftGrid(12, 10, 4, { voxelSizeMeters: VS });
  vaneGrid.box(5, 0, 1, 6, 8, 2, C_IRON);
  vaneGrid.box(1, 6, 1, 10, 7, 2, C_VERDIGRIS);
  vaneGrid.box(8, 5, 1, 11, 8, 2, C_BRONZE_GOLD);
  vaneGrid.box(0, 6, 1, 2, 7, 2, C_BRONZE_DARK);

  const vaneNode = buildKineticSubNode(
    VANE_NODE,
    vaneGrid,
    [wx(CX), wy(95), wz(CZ)],
    lodLevel
  );

  handle.object3D.children = [
    ...(handle.object3D.children || []),
    censerNode,
    chimeNode,
    vaneNode,
  ];

  return handle;
}

export const buildVisual = build;
export default build;
