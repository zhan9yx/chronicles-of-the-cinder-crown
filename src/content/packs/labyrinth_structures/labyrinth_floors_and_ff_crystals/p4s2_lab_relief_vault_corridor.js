/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/p4s2_lab_relief_vault_corridor.js
 * Phase 4 S2 Mastercraft upgrade module for `pack_c6_labyrinth_floors_and_ff_crystals`:
 * `c6_lab_relief_vault_corridor` (浮雕拱廊段 / Polychrome Relief Vaulted Arcade).
 *
 * Ancient labyrinth polychrome relief vaulted corridor architecture:
 * - Solid grounded dressed-ashlar plinth from y = 0 (`groundOffsetY = 0`) with front (+Z) and
 *   rear (-Z) monumental stepped stone approach stairs and cheek-wall bronze braziers.
 * - Flanking dry-carved stone seepage drainage canals along both colonnade margins, fed by
 *   carved bronze wall spouts driven by strict v2 `waterLayout` (2 pools + 2 pour flows,
 *   zero static water voxels).
 * - Double-row engaged relief pilasters supporting a stepped ribbed stone barrel vault, exterior
 *   stepped buttresses, polychrome sandstone/cinnabar/lapis crystal-mining fresco bays,
 *   physically anchored ancient carved rune stones (`emissive_rune` >= 2x2x2) and pilaster niche
 *   perpetual crystal lamps (`emissive_glow` >= 2x2x2).
 * - Clerestory skylight monitor with patinated bronze ridge crest, 6 real glass panes (4 clerestory
 *   skylights + 2 portal transom fanlights), 4 imperial polychrome vault banners (`clothParts`),
 *   and 3 separable kinetic sub-meshes (`localMinY === 0`, zero double-offset): two hanging vault
 *   incense censers and the recessed baseboard secret-seam bronze pull-ring.
 */

import { archRing, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_lab_relief_vault_corridor';

const VS = 0.08; // 12.5 voxels/m
const W = 128; // 10.24m
const H = 104; // 8.32m
const D = 144; // 11.52m

const CX = 64;
const CZ = 72;
const FLOOR_Y = 8;
const PLATE_Y = 54;

const CENSER_FRONT_NODE = 'corridor_vault_censer_front';
const CENSER_REAR_NODE = 'corridor_vault_censer_rear';
const SEAM_RING_NODE = 'corridor_secret_seam_ring';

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
  b: 114,
  c: 12,
  d: 132,
  grade: FLOOR_Y,
  plate: PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - FLOOR_Y) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'polychrome_relief_vault_arcade',
      name: '彩绘浮雕石拱廊主通道',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: 30, x1: 98, y0: FLOOR_Y + 1, y1: 78, z0: 14, z1: 130 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_arcade_portal_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 44, x1: 84, y0: 0, y1: FLOOR_Y, z0: 132, z1: 142 }),
      direction: 'north',
    }),
    Object.freeze({
      id: 'north_arcade_portal_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 44, x1: 84, y0: 0, y1: FLOOR_Y, z0: 2, z1: 12 }),
      direction: 'south',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_monumental_vault_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(36 * VS),
      clearHeightMeters: r3(38 * VS),
      boundsVoxels: Object.freeze({ x0: 46, x1: 81, y0: FLOOR_Y + 1, y1: 47, z0: 128, z1: 135 }),
    }),
    Object.freeze({
      id: 'north_monumental_vault_portal',
      face: 'back',
      floor: 1,
      clearWidthMeters: r3(36 * VS),
      clearHeightMeters: r3(38 * VS),
      boundsVoxels: Object.freeze({ x0: 46, x1: 81, y0: FLOOR_Y + 1, y1: 47, z0: 9, z1: 16 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'west_corridor_seepage_canal',
      kind: 'seepage_drainage_canal',
      bedYMeters: r4(4 * VS),
      rimYMeters: r4(8 * VS),
      surfaceYMeters: r4(7.2 * VS),
      boundsVoxels: Object.freeze({ x0: 22, y0: 4, z0: 18, x1: 29, y1: 8, z1: 126 }),
    }),
    Object.freeze({
      id: 'east_corridor_seepage_canal',
      kind: 'seepage_drainage_canal',
      bedYMeters: r4(4 * VS),
      rimYMeters: r4(8 * VS),
      surfaceYMeters: r4(7.2 * VS),
      boundsVoxels: Object.freeze({ x0: 99, y0: 4, z0: 18, x1: 106, y1: 8, z1: 126 }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_mural_seam_ring',
    role: 'control',
    label: '拉动踢脚石缝暗格铜环',
    approachLocal: Object.freeze({ position: staticPos(95, FLOOR_Y, 72) }),
    contactLocal: Object.freeze({ position: staticPos(106, 12, 72) }),
    exitLocal: Object.freeze({ position: staticPos(92, FLOOR_Y, 72) }),
  }),
  Object.freeze({
    id: 'sock_relief_frieze_clue',
    role: 'clue',
    label: '研读古代工匠采晶浮雕壁画',
    approachLocal: Object.freeze({ position: staticPos(36, FLOOR_Y, 60) }),
    contactLocal: Object.freeze({ position: staticPos(22, 32, 60) }),
    exitLocal: Object.freeze({ position: staticPos(42, FLOOR_Y, 60) }),
  }),
  Object.freeze({
    id: 'sock_rune_keystone_inscription',
    role: 'text',
    label: '辨识拱门符文铭石碑记',
    approachLocal: Object.freeze({ position: staticPos(64, FLOOR_Y, 136) }),
    contactLocal: Object.freeze({ position: staticPos(64, 62, 133) }),
    exitLocal: Object.freeze({ position: staticPos(64, FLOOR_Y, 140) }),
  }),
  Object.freeze({
    id: 'sock_west_canal_water',
    role: 'water',
    label: '检视西侧石砌渗水暗渠与铜兽水口',
    approachLocal: Object.freeze({ position: staticPos(33, FLOOR_Y, 72) }),
    contactLocal: Object.freeze({ position: staticPos(25, 16, 72) }),
    exitLocal: Object.freeze({ position: staticPos(38, FLOOR_Y, 72) }),
  }),
  Object.freeze({
    id: 'sock_pilaster_crystal_lamps',
    role: 'light',
    label: '调校壁柱长明晶石壁灯',
    approachLocal: Object.freeze({ position: staticPos(34, FLOOR_Y, 48) }),
    contactLocal: Object.freeze({ position: staticPos(25, 34, 48) }),
    exitLocal: Object.freeze({ position: staticPos(38, FLOOR_Y, 48) }),
  }),
  Object.freeze({
    id: 'sock_front_vault_censer',
    role: 'control',
    label: '轻推前拱肋悬吊铜晶香炉',
    approachLocal: Object.freeze({ position: staticPos(64, FLOOR_Y, 96) }),
    contactLocal: Object.freeze({ position: staticPos(64, 64, 96) }),
    exitLocal: Object.freeze({ position: staticPos(64, FLOOR_Y, 102) }),
  }),
  Object.freeze({
    id: 'sock_offering_reliquary',
    role: 'storage',
    label: '开启拱廊古石供奉暗匣',
    approachLocal: Object.freeze({ position: staticPos(40, FLOOR_Y, 96) }),
    contactLocal: Object.freeze({ position: staticPos(34, 15, 96) }),
    exitLocal: Object.freeze({ position: staticPos(44, FLOOR_Y, 96) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'labyrinth_relief_vault_corridors',
  variantId: 'p4s2_lab_relief_vault_corridor',
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: CENSER_FRONT_NODE,
    node: CENSER_FRONT_NODE,
    label: '前拱肋悬吊铜晶香炉',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.06,
    speed: 0.9,
    phase: 0.25,
    pivot: staticVec3(64, 77, 96),
  }),
  Object.freeze({
    id: CENSER_REAR_NODE,
    node: CENSER_REAR_NODE,
    label: '后拱肋悬吊铜晶香炉',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.06,
    speed: 0.9,
    phase: 3.14,
    pivot: staticVec3(64, 77, 48),
  }),
  Object.freeze({
    id: SEAM_RING_NODE,
    node: SEAM_RING_NODE,
    label: '踢脚暗格铜环机关',
    mode: 'actuator',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.14,
    speed: 1.4,
    phase: 0.0,
    pivot: staticVec3(106, 12, 72),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_mural_seam_ring',
      kind: 'control',
      socket: 'sock_mural_seam_ring',
      node: SEAM_RING_NODE,
      at: staticVec3(106, 12, 72),
    }),
    Object.freeze({
      id: 'port_relief_frieze_clue',
      kind: 'clue',
      socket: 'sock_relief_frieze_clue',
      at: staticVec3(22, 32, 60),
    }),
    Object.freeze({
      id: 'port_rune_keystone_inscription',
      kind: 'text',
      socket: 'sock_rune_keystone_inscription',
      at: staticVec3(64, 62, 133),
    }),
    Object.freeze({
      id: 'port_west_canal_water',
      kind: 'water',
      socket: 'sock_west_canal_water',
      at: staticVec3(25, 16, 72),
    }),
    Object.freeze({
      id: 'port_pilaster_crystal_lamps',
      kind: 'light',
      socket: 'sock_pilaster_crystal_lamps',
      at: staticVec3(25, 34, 48),
    }),
    Object.freeze({
      id: 'port_front_vault_censer',
      kind: 'control',
      socket: 'sock_front_vault_censer',
      node: CENSER_FRONT_NODE,
      at: staticVec3(64, 64, 96),
    }),
    Object.freeze({
      id: 'port_offering_reliquary_storage',
      kind: 'storage',
      socket: 'sock_offering_reliquary',
      slots: 8,
      accepts: Object.freeze(['relic', 'crystal_shard', 'key', 'scroll']),
      at: staticVec3(34, 15, 96),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '浮雕拱廊段',
  nameEn: 'Polychrome Relief Vaulted Arcade',
  category: 'building',
  baseClass: 'LabyrinthInhabitedStructureBase',
  familyId: 'labyrinth_relief_vault_corridors',
  variantId: 'p4s2_lab_relief_vault_corridor',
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
    metalness: 0.34,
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

  // VoxelV3SurfaceCraft procedural polychrome labyrinth relief palette (15 distinct surfaces)
  const C_ASHLAR_DARK = paint('ashlar', 0x454a50);
  const C_ASHLAR_MID = paint('ashlar', 0x676d74);
  const C_ASHLAR_LIGHT = paint('ashlar', 0x8e9396);
  const C_SANDSTONE = paint('ashlar', 0xb3a589);
  const C_CARVED_CREAM = paint('plaster', 0xcabfa5);
  const C_PAVING = paint('ashlar', 0x5c6268);
  const C_MOSS_STONE = paint('plaster', 0x4b5f4a);
  const C_CINNABAR = paint('tile', 0x8a3b32);
  const C_LAPIS = paint('tile', 0x354b66);
  const C_OCHRE = paint('plaster', 0xb88940);
  const C_SLATE_ROOF = paint('tile', 0x38424d);
  const C_VERDIGRIS = paint('metal', 0x4a7b6e);
  const C_BRONZE_DARK = paint('metal', 0x5d4a2d);
  const C_BRONZE_GOLD = paint('metal', 0xb8934a);
  const C_IRON = paint('metal', 0x34383e);

  const A = facadePlan.a; // 14
  const B = facadePlan.b; // 114
  const C = facadePlan.c; // 12
  const DW = facadePlan.d; // 132

  // 1. Solid grounded dressed-ashlar plinth (y = 0..FLOOR_Y)
  g.box(A - 2, 0, C - 2, B + 2, FLOOR_Y, DW + 2, C_ASHLAR_DARK);
  g.box(A, 1, C, B, FLOOR_Y - 1, DW, C_ASHLAR_MID);
  g.box(A, FLOOR_Y, C, B, FLOOR_Y, DW, C_PAVING);

  // Decorative central nave mosaic runner along floor (y = FLOOR_Y)
  for (let z = C + 2; z <= DW - 2; z += 4) {
    g.box(46, FLOOR_Y, z, 82, FLOOR_Y, Math.min(z + 2, DW - 2), C_SANDSTONE);
    g.box(50, FLOOR_Y, z, 78, FLOOR_Y, Math.min(z + 1, DW - 2), C_ASHLAR_LIGHT);
    if (z % 8 === 0) {
      g.box(61, FLOOR_Y, z, 67, FLOOR_Y, Math.min(z + 2, DW - 2), C_CINNABAR);
      g.box(63, FLOOR_Y, z + 1, 65, FLOOR_Y, Math.min(z + 1, DW - 2), C_BRONZE_GOLD);
    }
  }
  // Plinth damp moss accents along exterior base corners
  for (let z = C; z <= DW; z += 12) {
    g.box(A - 2, 0, z, A - 1, 2, Math.min(z + 4, DW), C_MOSS_STONE);
    g.box(B + 1, 0, z, B + 2, 2, Math.min(z + 4, DW), C_MOSS_STONE);
  }

  // 2. Dry-carved flanking seepage drainage canals along west & east inner margins (NO static water voxels)
  g.clearBox(22, 5, 18, 29, FLOOR_Y, 126);
  g.clearBox(99, 5, 18, 106, FLOOR_Y, 126);
  g.box(30, FLOOR_Y, 17, 31, FLOOR_Y + 1, 127, C_ASHLAR_LIGHT);
  g.box(97, FLOOR_Y, 17, 98, FLOOR_Y + 1, 127, C_ASHLAR_LIGHT);
  g.box(21, FLOOR_Y, 17, 21, FLOOR_Y + 1, 127, C_ASHLAR_DARK);
  g.box(107, FLOOR_Y, 17, 107, FLOOR_Y + 1, 127, C_ASHLAR_DARK);

  // 3. Front (+Z) & Rear (-Z) grounded stepped stone approach stairs & cheek walls
  for (let step = 0; step < 4; step += 1) {
    const syTop = FLOOR_Y - step * 2;
    const zFront0 = DW + 1 + step * 2;
    const zFront1 = zFront0 + 2;
    g.box(44, 0, zFront0, 84, syTop, zFront1, step % 2 === 0 ? C_ASHLAR_LIGHT : C_ASHLAR_MID);
    const zRear1 = C - 1 - step * 2;
    const zRear0 = zRear1 - 2;
    g.box(44, 0, zRear0, 84, syTop, zRear1, step % 2 === 0 ? C_ASHLAR_LIGHT : C_ASHLAR_MID);
  }
  // Cheek walls & standing bronze portal braziers (physically connected emissive_glow 3x3x3)
  const brazierCoords = [
    [40, DW + 5],
    [88, DW + 5],
    [40, C - 5],
    [88, C - 5],
  ];
  for (const [bx, bz] of brazierCoords) {
    g.box(bx - 3, 0, bz - 3, bx + 3, FLOOR_Y + 4, bz + 3, C_ASHLAR_MID);
    g.box(bx - 4, FLOOR_Y + 4, bz - 4, bx + 4, FLOOR_Y + 5, bz + 4, C_SANDSTONE);
    g.box(bx - 2, FLOOR_Y + 6, bz - 2, bx + 2, FLOOR_Y + 10, bz + 2, C_BRONZE_DARK);
    g.box(bx - 3, FLOOR_Y + 10, bz - 3, bx + 3, FLOOR_Y + 12, bz + 3, C_BRONZE_GOLD);
    g.box(bx - 1, FLOOR_Y + 11, bz - 1, bx + 1, FLOOR_Y + 13, bz + 1, 0xffd780, 'emissive_glow');
  }

  // 4. Main side masonry walls (West x = A..A+6, East x = B-6..B) from FLOOR_Y to PLATE_Y
  g.box(A, FLOOR_Y, C, A + 6, PLATE_Y, DW, C_ASHLAR_MID);
  g.box(B - 6, FLOOR_Y, C, B, PLATE_Y, DW, C_ASHLAR_MID);
  g.box(A - 1, FLOOR_Y, C, A + 7, FLOOR_Y + 7, DW, C_ASHLAR_DARK);
  g.box(B - 7, FLOOR_Y, C, B + 1, FLOOR_Y + 7, DW, C_ASHLAR_DARK);
  g.box(A - 2, PLATE_Y - 2, C - 1, A + 8, PLATE_Y + 1, DW + 1, C_SANDSTONE);
  g.box(B - 8, PLATE_Y - 2, C - 1, B + 2, PLATE_Y + 1, DW + 1, C_SANDSTONE);

  // 5. Front (+Z) & Rear (-Z) Monumental Stepped Arch Portals (facing +Z and -Z)
  for (const zWall of [C, DW]) {
    const isRear = zWall === C;
    const z0 = isRear ? C : DW - 5;
    const z1 = isRear ? C + 5 : DW;
    const zOut = isRear ? C - 1 : DW + 1;
    const stamp = wallFrame(g, isRear ? 'rear' : 'front', zWall);

    g.box(A, FLOOR_Y, z0, B, PLATE_Y, z1, C_ASHLAR_MID);
    for (let y = PLATE_Y; y <= 86; y += 1) {
      const t = (y - PLATE_Y) / (86 - PLATE_Y);
      const halfSpan = Math.round(50 * Math.sqrt(Math.max(0, 1 - t * t)));
      g.box(CX - halfSpan, y, z0, CX + halfSpan, y, z1, C_ASHLAR_MID);
    }
    // Carve wide walk-through arched portal opening (x = 46..81, y = 9..50)
    g.clearBox(46, FLOOR_Y + 1, z0 - 2, 81, 36, z1 + 2);
    for (let y = 37; y <= 54; y += 1) {
      const dy = y - 36;
      const hw = Math.round(18 * Math.sqrt(Math.max(0, 1 - (dy / 18) * (dy / 18))));
      if (hw > 0) {
        g.clearBox(CX - hw, y, z0 - 2, CX + hw - 1, y, z1 + 2);
      }
    }
    // Stepped polychrome stone archivolt ring via ArchitecturalRelief
    archRing(stamp, {
      center: CX,
      spring: 36,
      radius: 18,
      thickness: 4,
      depth: 5,
      stone: C_SANDSTONE,
      joint: C_ASHLAR_DARK,
      key: C_CINNABAR,
    });
    for (const px of [38, 90]) {
      g.box(px - 3, FLOOR_Y, z0 - 2, px + 3, PLATE_Y, z1 + 2, C_ASHLAR_LIGHT);
      g.box(px - 4, PLATE_Y - 3, z0 - 3, px + 4, PLATE_Y + 1, z1 + 3, C_BRONZE_GOLD);
    }
    // Ancient carved rune keystone medallion above portal arch (emissive_rune 4x4x2, flush into masonry)
    g.box(CX - 3, 59, isRear ? C - 1 : DW - 1, CX + 3, 66, isRear ? C + 1 : DW + 1, C_BRONZE_DARK);
    g.box(CX - 2, 61, zOut, CX + 1, 64, zOut, 0x58e0ff, 'emissive_rune');
    g.box(CX - 2, 61, isRear ? z0 : z1, CX + 1, 64, isRear ? z0 : z1, 0x58e0ff, 'emissive_rune');
    // Exterior polychrome frieze band across portal gable
    g.box(A + 8, 68, zOut, B - 8, 72, zOut, C_LAPIS);
    for (let rx = A + 12; rx <= B - 12; rx += 8) {
      g.box(rx, 69, zOut, rx + 3, 71, zOut, C_OCHRE);
    }
  }

  // 6. Double-row engaged interior pilasters, exterior stepped buttresses & relief mural bays
  const bayCenters = [36, 60, 84, 108];
  const pilasterZ = [24, 48, 72, 96, 120];

  for (const pz of pilasterZ) {
    // Exterior stepped buttresses (West x = 4..14, East x = 114..124)
    g.box(4, 0, pz - 3, A, 28, pz + 3, C_ASHLAR_DARK);
    g.box(7, 28, pz - 3, A, 46, pz + 3, C_ASHLAR_MID);
    g.box(10, 46, pz - 2, A, PLATE_Y + 4, pz + 2, C_SANDSTONE);

    g.box(B, 0, pz - 3, B + 10, 28, pz + 3, C_ASHLAR_DARK);
    g.box(B, 28, pz - 3, B + 7, 46, pz + 3, C_ASHLAR_MID);
    g.box(B, 46, pz - 2, B + 4, PLATE_Y + 4, pz + 2, C_SANDSTONE);

    // Interior engaged relief pilasters with polychrome capitals
    g.box(A + 5, FLOOR_Y, pz - 3, A + 9, PLATE_Y, pz + 3, C_ASHLAR_LIGHT);
    g.box(A + 4, PLATE_Y - 4, pz - 4, A + 10, PLATE_Y, pz + 4, C_BRONZE_GOLD);

    g.box(B - 9, FLOOR_Y, pz - 3, B - 5, PLATE_Y, pz + 3, C_ASHLAR_LIGHT);
    g.box(B - 10, PLATE_Y - 4, pz - 4, B - 4, PLATE_Y, pz + 4, C_BRONZE_GOLD);

    // Pilaster niche perpetual crystal lamps (physically anchored bronze bracket + 2x3x2 emissive_glow)
    g.box(A + 9, 30, pz - 1, A + 12, 32, pz + 1, C_BRONZE_DARK);
    g.box(A + 10, 32, pz - 1, A + 12, 33, pz + 1, C_BRONZE_GOLD);
    g.box(A + 10, 33, pz - 1, A + 11, 35, pz, 0xffd780, 'emissive_glow');
    g.box(A + 9, 36, pz - 1, A + 12, 37, pz + 1, C_BRONZE_DARK);

    g.box(B - 12, 30, pz - 1, B - 9, 32, pz + 1, C_BRONZE_DARK);
    g.box(B - 12, 32, pz - 1, B - 10, 33, pz + 1, C_BRONZE_GOLD);
    g.box(B - 11, 33, pz - 1, B - 10, 35, pz, 0xffd780, 'emissive_glow');
    g.box(B - 12, 36, pz - 1, B - 9, 37, pz + 1, C_BRONZE_DARK);
  }

  // Polychrome crystal-mining relief fresco bays on interior & exterior walls
  for (const bz of bayCenters) {
    // West interior carved relief mural (carved recess + sandstone frame + artisan fresco + rune cluster)
    g.clearBox(A + 5, 20, bz - 8, A + 6, 44, bz + 8);
    g.box(A + 4, 20, bz - 8, A + 4, 44, bz + 8, C_LAPIS);
    g.box(A + 5, 19, bz - 9, A + 6, 20, bz + 9, C_SANDSTONE);
    g.box(A + 5, 44, bz - 9, A + 6, 45, bz + 9, C_SANDSTONE);
    g.box(A + 5, 20, bz - 9, A + 6, 44, bz - 8, C_SANDSTONE);
    g.box(A + 5, 20, bz + 8, A + 6, 44, bz + 9, C_SANDSTONE);

    g.box(A + 5, 22, bz - 6, A + 5, 30, bz - 3, C_CINNABAR);
    g.box(A + 5, 31, bz - 5, A + 5, 34, bz - 4, C_CARVED_CREAM);
    g.box(A + 5, 22, bz + 3, A + 5, 30, bz + 6, C_OCHRE);
    g.box(A + 5, 31, bz + 4, A + 5, 34, bz + 5, C_CARVED_CREAM);
    g.box(A + 4, 26, bz - 2, A + 5, 36, bz + 1, 0x58e0ff, 'emissive_rune');
    g.box(A + 5, 24, bz - 3, A + 6, 26, bz + 2, C_BRONZE_GOLD);

    // East interior carved relief mural
    g.clearBox(B - 6, 20, bz - 8, B - 5, 44, bz + 8);
    g.box(B - 4, 20, bz - 8, B - 4, 44, bz + 8, C_LAPIS);
    g.box(B - 6, 19, bz - 9, B - 5, 20, bz + 9, C_SANDSTONE);
    g.box(B - 6, 44, bz - 9, B - 5, 45, bz + 9, C_SANDSTONE);
    g.box(B - 6, 20, bz - 9, B - 5, 44, bz - 8, C_SANDSTONE);
    g.box(B - 6, 20, bz + 8, B - 5, 44, bz + 9, C_SANDSTONE);

    g.box(B - 5, 22, bz - 6, B - 5, 30, bz - 3, C_OCHRE);
    g.box(B - 5, 31, bz - 5, B - 5, 34, bz - 4, C_CARVED_CREAM);
    g.box(B - 5, 22, bz + 3, B - 5, 30, bz + 6, C_CINNABAR);
    g.box(B - 5, 31, bz + 4, B - 5, 34, bz + 5, C_CARVED_CREAM);
    g.box(B - 5, 26, bz - 2, B - 4, 36, bz + 1, 0x58e0ff, 'emissive_rune');
    g.box(B - 6, 24, bz - 3, B - 5, 26, bz + 2, C_BRONZE_GOLD);

    // Exterior carved stone relief niches on West & East outer facades
    g.box(A - 1, 22, bz - 7, A, 23, bz + 7, C_SANDSTONE);
    g.box(A - 1, 41, bz - 7, A, 42, bz + 7, C_SANDSTONE);
    g.box(A - 1, 22, bz - 7, A, 42, bz - 6, C_SANDSTONE);
    g.box(A - 1, 22, bz + 6, A, 42, bz + 7, C_SANDSTONE);
    g.box(A - 1, 26, bz - 4, A - 1, 38, bz + 4, C_CINNABAR);
    g.box(A - 1, 29, bz - 2, A - 1, 35, bz + 2, C_OCHRE);

    g.box(B, 22, bz - 7, B + 1, 23, bz + 7, C_SANDSTONE);
    g.box(B, 41, bz - 7, B + 1, 42, bz + 7, C_SANDSTONE);
    g.box(B, 22, bz - 7, B + 1, 42, bz - 6, C_SANDSTONE);
    g.box(B, 22, bz + 6, B + 1, 42, bz + 7, C_SANDSTONE);
    g.box(B + 1, 26, bz - 4, B + 1, 38, bz + 4, C_CINNABAR);
    g.box(B + 1, 29, bz - 2, B + 1, 35, bz + 2, C_OCHRE);
  }

  // 7. Carved bronze wall seepage spouts (mid-corridor z = 72) feeding west & east dry-carved canals
  g.box(A + 6, 15, 70, A + 10, 19, 74, C_BRONZE_DARK);
  g.box(A + 9, 16, 71, A + 12, 18, 73, C_BRONZE_GOLD);
  g.box(B - 10, 15, 70, B - 6, 19, 74, C_BRONZE_DARK);
  g.box(B - 12, 16, 71, B - 9, 18, 73, C_BRONZE_GOLD);

  // Secret baseboard seam niche on east dado (z = 72, y = 10..14) + stone offering reliquary plinth
  g.box(B - 8, 10, 70, B - 7, 14, 74, C_IRON);
  g.box(32, FLOOR_Y + 1, 93, 37, FLOOR_Y + 7, 99, C_ASHLAR_LIGHT);
  g.box(31, FLOOR_Y + 7, 92, 38, FLOOR_Y + 8, 100, C_SANDSTONE);
  g.box(33, FLOOR_Y + 9, 94, 36, FLOOR_Y + 11, 98, C_BRONZE_DARK);
  g.box(34, FLOOR_Y + 11, 95, 35, FLOOR_Y + 12, 97, C_BRONZE_GOLD);

  // 8. Stepped ribbed stone barrel vault roof (y = PLATE_Y..86) + clerestory skylight monitor (y = 85..102)
  for (let y = PLATE_Y; y <= 86; y += 1) {
    const t = (y - PLATE_Y) / (86 - PLATE_Y);
    const outerHalf = Math.round(51 * Math.sqrt(Math.max(0, 1 - t * t)));
    const innerHalf = Math.max(0, outerHalf - 6);
    const xL0 = Math.max(A - 1, CX - outerHalf);
    const xL1 = Math.max(xL0, CX - innerHalf);
    const xR0 = Math.min(B + 1, CX + innerHalf);
    const xR1 = Math.min(B + 1, CX + outerHalf);
    const roofCol = y % 4 === 0 ? C_VERDIGRIS : C_SLATE_ROOF;

    g.box(xL0, y, C, xL1, y, DW, C_ASHLAR_MID);
    g.box(xR0, y, C, xR1, y, DW, C_ASHLAR_MID);
    g.box(xL0, y, C - 1, Math.min(xL0 + 1, xL1), y, DW + 1, roofCol);
    g.box(Math.max(xR0, xR1 - 1), y, C - 1, xR1, y, DW + 1, roofCol);

    if (y % 6 === 0 && innerHalf > 10) {
      g.box(xL1, y, C + 6, xL1, y, DW - 6, C_OCHRE);
      g.box(xR0, y, C + 6, xR0, y, DW - 6, C_OCHRE);
    }
  }
  g.box(CX - 14, 84, C, CX + 14, 86, DW, C_ASHLAR_MID);
  g.box(CX - 15, 86, C - 1, CX + 15, 87, DW + 1, C_SLATE_ROOF);

  // Heavy projecting transverse interior stone ribs at pilasterZ
  for (const rz of pilasterZ) {
    for (let y = PLATE_Y; y <= 84; y += 1) {
      const t = (y - PLATE_Y) / (84 - PLATE_Y);
      const ribInner = Math.max(0, Math.round(44 * Math.sqrt(Math.max(0, 1 - t * t))) - 4);
      const ribOuter = Math.min(48, ribInner + 5);
      g.box(CX - ribOuter, y, rz - 2, CX - ribInner, y, rz + 2, C_SANDSTONE);
      g.box(CX + ribInner, y, rz - 2, CX + ribOuter, y, rz + 2, C_SANDSTONE);
    }
    g.box(CX - 6, 78, rz - 2, CX + 6, 84, rz + 2, C_SANDSTONE);
    g.box(CX - 3, 77, rz - 1, CX + 3, 78, rz + 1, C_BRONZE_GOLD);
  }

  // Clerestory skylight lantern monitor (x = 54..74, y = 86..102, z = 24..120)
  g.box(54, 86, 24, 74, 94, 120, C_ASHLAR_MID);
  g.clearBox(57, 85, 27, 71, 93, 117);
  for (const sz of [48, 96]) {
    g.clearBox(54, 88, sz - 8, 57, 92, sz + 8);
    g.clearBox(71, 88, sz - 8, 74, 92, sz + 8);
  }
  g.box(52, 94, 22, 76, 95, 122, C_VERDIGRIS);
  g.box(56, 96, 22, 72, 97, 122, C_SLATE_ROOF);
  g.box(61, 98, 22, 67, 99, 122, C_BRONZE_DARK);
  for (let rz = 24; rz <= 120; rz += 12) {
    g.box(63, 100, rz - 1, 65, 102, rz + 1, C_BRONZE_GOLD);
  }

  // Banner mounting bronze crossbars (physically connected into wall/pilaster masonry)
  for (const bx of [34, 94]) {
    g.box(bx - 4, 46, DW, bx + 4, 47, DW + 2, C_BRONZE_GOLD);
  }
  g.box(A + 8, 44, 71, A + 14, 45, 73, C_BRONZE_GOLD);
  g.box(B - 14, 44, 71, B - 8, 45, 73, C_BRONZE_GOLD);

  // Required inspection hook before meshing
  ctx?.inspectGrid?.(g, 'root');

  // Measure actual occupied bounds for exact overlay & kinetic alignment
  const occ = measureOccupied(g);
  const wx = (vx) => r4((vx - occ.cx) * VS);
  const wy = (vy) => r4((vy - occ.minY) * VS);
  const wz = (vz) => r4((vz - occ.cz) * VS);

  // 6 real glass panes (2-tuple positive size)
  const glassPanes = [
    {
      id: 'skylight_west_north',
      position: [wx(55.5), wy(90.5), wz(48)],
      size: [r3(16 * VS), r3(5 * VS)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0xffd98a,
      opacity: 0.42,
    },
    {
      id: 'skylight_west_south',
      position: [wx(55.5), wy(90.5), wz(96)],
      size: [r3(16 * VS), r3(5 * VS)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0xffd98a,
      opacity: 0.42,
    },
    {
      id: 'skylight_east_north',
      position: [wx(72.5), wy(90.5), wz(48)],
      size: [r3(16 * VS), r3(5 * VS)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0xffd98a,
      opacity: 0.42,
    },
    {
      id: 'skylight_east_south',
      position: [wx(72.5), wy(90.5), wz(96)],
      size: [r3(16 * VS), r3(5 * VS)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0xffd98a,
      opacity: 0.42,
    },
    {
      id: 'portal_transom_front',
      position: [wx(64), wy(45.5), wz(DW - 2)],
      size: [r3(22 * VS), r3(7 * VS)],
      rotation: [0, 0, 0],
      tint: 0x72d8ff,
      opacity: 0.38,
    },
    {
      id: 'portal_transom_rear',
      position: [wx(64), wy(45.5), wz(C + 2)],
      size: [r3(22 * VS), r3(7 * VS)],
      rotation: [0, 0, 0],
      tint: 0x72d8ff,
      opacity: 0.38,
    },
  ];

  // 4 imperial polychrome vault banners (clothParts with tint, pin: 'top', amplitude, phase)
  const clothParts = [
    {
      id: 'banner_front_west',
      position: [wx(34), wy(36.5), wz(DW + 2.2)],
      size: [r3(8 * VS), r3(19 * VS)],
      rotation: [0, 0, 0],
      tint: 0x9b2f2a,
      pin: 'top',
      amplitude: 0.045,
      phase: 0.3,
    },
    {
      id: 'banner_front_east',
      position: [wx(94), wy(36.5), wz(DW + 2.2)],
      size: [r3(8 * VS), r3(19 * VS)],
      rotation: [0, 0, 0],
      tint: 0x9b2f2a,
      pin: 'top',
      amplitude: 0.045,
      phase: 1.9,
    },
    {
      id: 'banner_inner_west',
      position: [wx(A + 12.5), wy(35.5), wz(72)],
      size: [r3(6 * VS), r3(17 * VS)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0x2d4e73,
      pin: 'top',
      amplitude: 0.035,
      phase: 0.8,
    },
    {
      id: 'banner_inner_east',
      position: [wx(B - 12.5), wy(35.5), wz(72)],
      size: [r3(6 * VS), r3(17 * VS)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0x2d4e73,
      pin: 'top',
      amplitude: 0.035,
      phase: 2.5,
    },
  ];

  // Strict v2 waterLayout for the two dry-carved flanking seepage drainage canals
  const waterLayout = {
    version: 2,
    pools: [
      {
        id: 'west_corridor_seepage_canal',
        outlineXZ: [
          [wx(22), wz(18)],
          [wx(29.9), wz(18)],
          [wx(29.9), wz(126.9)],
          [wx(22), wz(126.9)],
        ],
        bottomY: wy(4.5),
        levelY: wy(7.2),
        rimY: wy(8.2),
        waveM: 0.012,
      },
      {
        id: 'east_corridor_seepage_canal',
        outlineXZ: [
          [wx(99), wz(18)],
          [wx(106.9), wz(18)],
          [wx(106.9), wz(126.9)],
          [wx(99), wz(126.9)],
        ],
        bottomY: wy(4.5),
        levelY: wy(7.2),
        rimY: wy(8.2),
        waveM: 0.012,
      },
    ],
    flows: [
      {
        id: 'west_wall_seepage_spout',
        kind: 'pour',
        source: [wx(26), wy(16.8), wz(72)],
        receiver: 'west_corridor_seepage_canal',
        landingXZ: [wx(26.5), wz(72)],
        widthM: r3(1.6 * VS),
      },
      {
        id: 'east_wall_seepage_spout',
        kind: 'pour',
        source: [wx(102), wy(16.8), wz(72)],
        receiver: 'east_corridor_seepage_canal',
        landingXZ: [wx(101.5), wz(72)],
        widthM: r3(1.6 * VS),
      },
    ],
  };

  // Resolved kineticParts aligned to occupied bounds
  const resolvedKineticParts = [
    {
      ...kineticParts[0],
      pivot: [wx(64), wy(77), wz(96)],
    },
    {
      ...kineticParts[1],
      pivot: [wx(64), wy(77), wz(48)],
    },
    {
      ...kineticParts[2],
      pivot: [wx(106), wy(12), wz(72)],
    },
  ];

  const handle = finish(
    id,
    g,
    { ...ctx, lodLevel },
    {
      roughness: 0.82,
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

  // Build 3 separable kinetic sub-meshes (localMinY === 0, zero double-offset)
  const makeCenserGrid = () => {
    const sub = new VoxelCraftGrid(10, 18, 10, { voxelSizeMeters: VS });
    sub.box(4, 8, 4, 5, 17, 5, C_IRON);
    sub.box(2, 2, 2, 7, 5, 7, C_BRONZE_DARK);
    sub.box(1, 5, 1, 8, 6, 8, C_BRONZE_GOLD);
    sub.box(3, 5, 3, 6, 8, 6, 0xffd780, 'emissive_glow');
    sub.box(3, 0, 3, 6, 1, 6, C_BRONZE_GOLD);
    return sub;
  };

  const censerFrontNode = buildKineticSubNode(
    CENSER_FRONT_NODE,
    makeCenserGrid(),
    [wx(64), wy(60), wz(96)],
    lodLevel
  );

  const censerRearNode = buildKineticSubNode(
    CENSER_REAR_NODE,
    makeCenserGrid(),
    [wx(64), wy(60), wz(48)],
    lodLevel
  );

  const ringGrid = new VoxelCraftGrid(4, 6, 6, { voxelSizeMeters: VS });
  ringGrid.box(2, 3, 1, 3, 5, 4, C_BRONZE_DARK);
  ringGrid.box(0, 0, 1, 2, 1, 4, C_BRONZE_GOLD);
  ringGrid.box(0, 1, 1, 1, 3, 1, C_BRONZE_GOLD);
  ringGrid.box(0, 1, 4, 1, 3, 4, C_BRONZE_GOLD);
  ringGrid.box(0, 3, 1, 2, 4, 4, C_BRONZE_GOLD);

  const seamRingNode = buildKineticSubNode(
    SEAM_RING_NODE,
    ringGrid,
    [wx(105.5), wy(9), wz(72)],
    lodLevel
  );

  handle.object3D.children = [
    ...(handle.object3D.children || []),
    censerFrontNode,
    censerRearNode,
    seamRingNode,
  ];

  return handle;
}

export const buildVisual = build;
export default build;
