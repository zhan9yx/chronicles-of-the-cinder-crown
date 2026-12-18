/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/p4s2_lab_relief_vault_corridor.js
 * Phase 4 S2 / Session 5 Unified Variant B (6.25cm In-Place Craft Upgrade) module for
 * `pack_c6_labyrinth_floors_and_ff_crystals`:
 * `c6_lab_relief_vault_corridor` (浮雕拱廊段 / Polychrome Relief Vaulted Arcade).
 *
 * Ancient labyrinth polychrome relief vaulted corridor architecture (0.0625m / 16 voxels/m):
 * - Solid grounded dressed-ashlar plinth from y = 0 (`groundOffsetY = 0`) with front (+Z) and
 *   rear (-Z) monumental stepped stone approach stairs and cheek-wall bronze braziers.
 * - Flanking dry-carved stone seepage drainage canals along both colonnade margins, fed by
 *   carved bronze wall spouts driven by strict v2 `waterLayout` (2 pools + 2 pour flows,
 *   zero static water voxels).
 * - Double-row fluted engaged relief pilasters supporting a stepped coffered & ribbed stone
 *   barrel vault, exterior stepped buttresses and arched relief niches via `ArchitecturalRelief`
 *   (`wallFrame`, `steppedPier`, `archRing`), polychrome sandstone/cinnabar/lapis/malachite
 *   crystal-mining fresco bays, physically anchored ancient carved rune stones (`emissive_rune`)
 *   and pilaster niche perpetual crystal lamps (`emissive_glow`).
 * - Clerestory skylight monitor with patinated bronze ridge crest, 6 real glass panes (4 clerestory
 *   skylights + 2 portal transom fanlights), 4 imperial polychrome vault banners (`clothParts`),
 *   and 3 separable kinetic sub-meshes (`localMinY === 0`, zero double-offset): two hanging vault
 *   incense censers and the recessed baseboard secret-seam bronze pull-ring.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_lab_relief_vault_corridor';

const VS = 0.0625; // 16 voxels/m (6.25cm Unified Variant B)
const W = 164; // 10.25m
const H = 134; // 8.375m
const D = 184; // 11.50m

const CX = 82;
const CZ = 92;
const FLOOR_Y = 10; // 0.625m
const PLATE_Y = 69; // 4.3125m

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
  a: 18,
  b: 146,
  c: 15,
  d: 169,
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
      boundsVoxels: Object.freeze({ x0: 38, x1: 126, y0: FLOOR_Y + 1, y1: 100, z0: 18, z1: 166 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_arcade_portal_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 56, x1: 108, y0: 0, y1: FLOOR_Y, z0: 169, z1: 180 }),
      direction: 'north',
    }),
    Object.freeze({
      id: 'north_arcade_portal_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 56, x1: 108, y0: 0, y1: FLOOR_Y, z0: 4, z1: 15 }),
      direction: 'south',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_monumental_vault_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(46 * VS),
      clearHeightMeters: r3(49 * VS),
      boundsVoxels: Object.freeze({ x0: 59, x1: 104, y0: FLOOR_Y + 1, y1: 60, z0: 164, z1: 173 }),
    }),
    Object.freeze({
      id: 'north_monumental_vault_portal',
      face: 'back',
      floor: 1,
      clearWidthMeters: r3(46 * VS),
      clearHeightMeters: r3(49 * VS),
      boundsVoxels: Object.freeze({ x0: 59, x1: 104, y0: FLOOR_Y + 1, y1: 60, z0: 11, z1: 20 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'west_corridor_seepage_canal',
      kind: 'seepage_drainage_canal',
      bedYMeters: r4(5 * VS),
      rimYMeters: r4(10 * VS),
      surfaceYMeters: r4(9.0 * VS),
      boundsVoxels: Object.freeze({ x0: 28, y0: 5, z0: 23, x1: 37, y1: 10, z1: 161 }),
    }),
    Object.freeze({
      id: 'east_corridor_seepage_canal',
      kind: 'seepage_drainage_canal',
      bedYMeters: r4(5 * VS),
      rimYMeters: r4(10 * VS),
      surfaceYMeters: r4(9.0 * VS),
      boundsVoxels: Object.freeze({ x0: 127, y0: 5, z0: 23, x1: 136, y1: 10, z1: 161 }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_mural_seam_ring',
    role: 'control',
    label: '拉动踢脚石缝暗格铜环',
    approachLocal: Object.freeze({ position: staticPos(122, FLOOR_Y, CZ) }),
    contactLocal: Object.freeze({ position: staticPos(136, 15, CZ) }),
    exitLocal: Object.freeze({ position: staticPos(118, FLOOR_Y, CZ) }),
  }),
  Object.freeze({
    id: 'sock_relief_frieze_clue',
    role: 'clue',
    label: '研读古代工匠采晶浮雕壁画',
    approachLocal: Object.freeze({ position: staticPos(46, FLOOR_Y, 77) }),
    contactLocal: Object.freeze({ position: staticPos(28, 41, 77) }),
    exitLocal: Object.freeze({ position: staticPos(54, FLOOR_Y, 77) }),
  }),
  Object.freeze({
    id: 'sock_rune_keystone_inscription',
    role: 'text',
    label: '辨识拱门符文铭石碑记',
    approachLocal: Object.freeze({ position: staticPos(CX, FLOOR_Y, 174) }),
    contactLocal: Object.freeze({ position: staticPos(CX, 79, 170) }),
    exitLocal: Object.freeze({ position: staticPos(CX, FLOOR_Y, 179) }),
  }),
  Object.freeze({
    id: 'sock_west_canal_water',
    role: 'water',
    label: '检视西侧石砌渗水暗渠与铜兽水口',
    approachLocal: Object.freeze({ position: staticPos(42, FLOOR_Y, CZ) }),
    contactLocal: Object.freeze({ position: staticPos(32, 20, CZ) }),
    exitLocal: Object.freeze({ position: staticPos(49, FLOOR_Y, CZ) }),
  }),
  Object.freeze({
    id: 'sock_pilaster_crystal_lamps',
    role: 'light',
    label: '调校壁柱长明晶石壁灯',
    approachLocal: Object.freeze({ position: staticPos(44, FLOOR_Y, 61) }),
    contactLocal: Object.freeze({ position: staticPos(32, 44, 61) }),
    exitLocal: Object.freeze({ position: staticPos(49, FLOOR_Y, 61) }),
  }),
  Object.freeze({
    id: 'sock_front_vault_censer',
    role: 'control',
    label: '轻推前拱肋悬吊铜晶香炉',
    approachLocal: Object.freeze({ position: staticPos(CX, FLOOR_Y, 123) }),
    contactLocal: Object.freeze({ position: staticPos(CX, 82, 123) }),
    exitLocal: Object.freeze({ position: staticPos(CX, FLOOR_Y, 131) }),
  }),
  Object.freeze({
    id: 'sock_offering_reliquary',
    role: 'storage',
    label: '开启拱廊古石供奉暗匣',
    approachLocal: Object.freeze({ position: staticPos(51, FLOOR_Y, 123) }),
    contactLocal: Object.freeze({ position: staticPos(44, 19, 123) }),
    exitLocal: Object.freeze({ position: staticPos(56, FLOOR_Y, 123) }),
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
    pivot: staticVec3(CX, 99, 123),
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
    pivot: staticVec3(CX, 99, 61),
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
    pivot: staticVec3(136, 15, CZ),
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
      at: staticVec3(136, 15, CZ),
    }),
    Object.freeze({
      id: 'port_relief_frieze_clue',
      kind: 'clue',
      socket: 'sock_relief_frieze_clue',
      at: staticVec3(28, 41, 77),
    }),
    Object.freeze({
      id: 'port_rune_keystone_inscription',
      kind: 'text',
      socket: 'sock_rune_keystone_inscription',
      at: staticVec3(CX, 79, 170),
    }),
    Object.freeze({
      id: 'port_west_canal_water',
      kind: 'water',
      socket: 'sock_west_canal_water',
      at: staticVec3(32, 20, CZ),
    }),
    Object.freeze({
      id: 'port_pilaster_crystal_lamps',
      kind: 'light',
      socket: 'sock_pilaster_crystal_lamps',
      at: staticVec3(32, 44, 61),
    }),
    Object.freeze({
      id: 'port_front_vault_censer',
      kind: 'control',
      socket: 'sock_front_vault_censer',
      node: CENSER_FRONT_NODE,
      at: staticVec3(CX, 82, 123),
    }),
    Object.freeze({
      id: 'port_offering_reliquary_storage',
      kind: 'storage',
      socket: 'sock_offering_reliquary',
      slots: 8,
      accepts: Object.freeze(['relic', 'crystal_shard', 'key', 'scroll']),
      at: staticVec3(44, 19, 123),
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
  voxelSizeMeters: VS,
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(46 * VS),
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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "west_corridor_seepage_canal",
    closedShell: true,
    initialMass: 0,
    capacityL: 1578,
    spillRimY: 0.6375,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "west_corridor_seepage_canal_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -3.0969,
          y: 0.6375,
          z: -0.0031,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.2475,
      }),
      Object.freeze({
        id: "west_corridor_seepage_canal_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -3.0969,
          y: 0.7875,
          z: -4.1938,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
  Object.freeze({
    id: "east_corridor_seepage_canal",
    closedShell: true,
    initialMass: 0,
    capacityL: 1577,
    spillRimY: 0.6375,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "east_corridor_seepage_canal_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.0907,
          y: 0.6375,
          z: -0.0031,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.2475,
      }),
      Object.freeze({
        id: "east_corridor_seepage_canal_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.0907,
          y: 0.7875,
          z: -4.1938,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "west_corridor_seepage_canal_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -3.0969,
      y: 0.8875,
      z: -0.0031,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // VoxelV3SurfaceCraft procedural polychrome labyrinth relief palette (layered damp plinth + eave shading)
  const C_ASHLAR_DAMP = paint('ashlar', 0x3b4144);
  const C_ASHLAR_DARK = paint('ashlar', 0x454a50);
  const C_ASHLAR_MID_BASE = paint('ashlar', 0x676d74);
  const C_ASHLAR_EAVE = paint('ashlar', 0x575d64);
  const C_ASHLAR_LIGHT = paint('ashlar', 0x8e9396);
  const C_SANDSTONE = paint('ashlar', 0xb3a589);
  const C_CARVED_CREAM = paint('plaster', 0xcabfa5);
  const C_PAVING = paint('ashlar', 0x5c6268);
  const C_MOSS_STONE = paint('plaster', 0x4b5f4a);
  const C_CINNABAR = paint('tile', 0x8a3b32);
  const C_TERRACOTTA = paint('plaster', 0xa65a3c);
  const C_LAPIS = paint('tile', 0x354b66);
  const C_MALACHITE = paint('tile', 0x3b6e5c);
  const C_OCHRE = paint('plaster', 0xb88940);
  const C_SLATE_ROOF = paint('tile', 0x38424d);
  const C_VERDIGRIS = paint('metal', 0x4a7b6e);
  const C_BRONZE_DARK = paint('metal', 0x5d4a2d);
  const C_BRONZE_GOLD = paint('metal', 0xb8934a);
  const C_IRON = paint('metal', 0x34383e);

  // Height-graded wall ashlar with damp base course and eave shadow course
  const C_ASHLAR_MID = (x, y, z) => {
    if (y <= FLOOR_Y + 4) return C_ASHLAR_DAMP(x, y, z);
    if (y >= PLATE_Y - 5 && y <= PLATE_Y) return C_ASHLAR_EAVE(x, y, z);
    return C_ASHLAR_MID_BASE(x, y, z);
  };

  const A = facadePlan.a; // 18
  const B = facadePlan.b; // 146
  const C = facadePlan.c; // 15
  const DW = facadePlan.d; // 169

  // 1. Solid grounded dressed-ashlar plinth (y = 0..FLOOR_Y)
  g.box(A - 3, 0, C - 3, B + 3, FLOOR_Y, DW + 3, C_ASHLAR_DARK);
  g.box(A, 1, C, B, FLOOR_Y - 1, DW, C_ASHLAR_MID_BASE);
  g.box(A, FLOOR_Y, C, B, FLOOR_Y, DW, C_PAVING);

  // Decorative central nave mosaic runner along floor (y = FLOOR_Y)
  for (let z = C + 3; z <= DW - 3; z += 5) {
    g.box(55, FLOOR_Y, z, 109, FLOOR_Y, Math.min(z + 3, DW - 3), C_LAPIS);
    g.box(58, FLOOR_Y, z, 106, FLOOR_Y, Math.min(z + 3, DW - 3), C_SANDSTONE);
    g.box(64, FLOOR_Y, z, 100, FLOOR_Y, Math.min(z + 1, DW - 3), C_ASHLAR_LIGHT);
    if (z % 10 === 0) {
      g.box(76, FLOOR_Y, z, 88, FLOOR_Y, Math.min(z + 3, DW - 3), C_CINNABAR);
      g.box(79, FLOOR_Y, z + 1, 85, FLOOR_Y, Math.min(z + 2, DW - 3), C_BRONZE_GOLD);
      g.box(60, FLOOR_Y, z + 1, 62, FLOOR_Y, Math.min(z + 2, DW - 3), C_MALACHITE);
      g.box(102, FLOOR_Y, z + 1, 104, FLOOR_Y, Math.min(z + 2, DW - 3), C_MALACHITE);
    }
  }
  // Plinth damp moss accents along exterior base corners
  for (let z = C; z <= DW; z += 15) {
    g.box(A - 3, 0, z, A - 1, 3, Math.min(z + 5, DW), C_MOSS_STONE);
    g.box(B + 1, 0, z, B + 3, 3, Math.min(z + 5, DW), C_MOSS_STONE);
  }

  // 2. Dry-carved flanking seepage drainage canals along west & east inner margins (NO static water voxels)
  g.clearBox(28, 6, 23, 37, FLOOR_Y, 161);
  g.clearBox(127, 6, 23, 136, FLOOR_Y, 161);
  g.box(38, FLOOR_Y, 22, 40, FLOOR_Y + 1, 162, C_ASHLAR_LIGHT);
  g.box(124, FLOOR_Y, 22, 126, FLOOR_Y + 1, 162, C_ASHLAR_LIGHT);
  g.box(27, FLOOR_Y, 22, 27, FLOOR_Y + 1, 162, C_ASHLAR_DARK);
  g.box(137, FLOOR_Y, 22, 137, FLOOR_Y + 1, 162, C_ASHLAR_DARK);
  // Carved drainage weir notches and bronze grates along canal curbs
  for (let z = 28; z <= 156; z += 16) {
    g.box(38, FLOOR_Y + 1, z, 40, FLOOR_Y + 2, z + 2, C_SANDSTONE);
    g.box(124, FLOOR_Y + 1, z, 126, FLOOR_Y + 2, z + 2, C_SANDSTONE);
    g.box(38, FLOOR_Y + 1, z + 8, 39, FLOOR_Y + 1, z + 10, C_BRONZE_DARK);
    g.box(125, FLOOR_Y + 1, z + 8, 126, FLOOR_Y + 1, z + 10, C_BRONZE_DARK);
  }

  // 3. Front (+Z) & Rear (-Z) grounded stepped stone approach stairs & cheek walls (5 steps, rise 2)
  for (let step = 0; step < 5; step += 1) {
    const syTop = FLOOR_Y - step * 2;
    const zFront0 = DW + 1 + step * 2;
    const zFront1 = zFront0 + 2;
    g.box(56, 0, zFront0, 108, syTop, zFront1, step % 2 === 0 ? C_ASHLAR_LIGHT : C_ASHLAR_MID_BASE);
    const zRear1 = C - 1 - step * 2;
    const zRear0 = zRear1 - 2;
    g.box(56, 0, zRear0, 108, syTop, zRear1, step % 2 === 0 ? C_ASHLAR_LIGHT : C_ASHLAR_MID_BASE);
  }
  // Cheek walls & standing bronze portal braziers (physically connected emissive_glow)
  const brazierCoords = [
    [51, DW + 6],
    [113, DW + 6],
    [51, C - 6],
    [113, C - 6],
  ];
  for (const [bx, bz] of brazierCoords) {
    g.box(bx - 4, 0, bz - 4, bx + 4, FLOOR_Y + 5, bz + 4, C_ASHLAR_MID_BASE);
    g.box(bx - 5, FLOOR_Y + 5, bz - 5, bx + 5, FLOOR_Y + 7, bz + 5, C_SANDSTONE);
    g.box(bx - 3, FLOOR_Y + 7, bz - 3, bx + 3, FLOOR_Y + 13, bz + 3, C_BRONZE_DARK);
    g.box(bx - 4, FLOOR_Y + 13, bz - 4, bx + 4, FLOOR_Y + 15, bz + 4, C_BRONZE_GOLD);
    g.box(bx - 2, FLOOR_Y + 14, bz - 2, bx + 2, FLOOR_Y + 17, bz + 2, 0xffd780, 'emissive_glow');
  }

  // 4. Main side masonry walls (West x = A..A+8, East x = B-8..B) from FLOOR_Y to PLATE_Y
  g.box(A, FLOOR_Y, C, A + 8, PLATE_Y, DW, C_ASHLAR_MID);
  g.box(B - 8, FLOOR_Y, C, B, PLATE_Y, DW, C_ASHLAR_MID);
  g.box(A - 1, FLOOR_Y, C, A + 9, FLOOR_Y + 9, DW, C_ASHLAR_DARK);
  g.box(B - 9, FLOOR_Y, C, B + 1, FLOOR_Y + 9, DW, C_ASHLAR_DARK);
  g.box(A - 3, PLATE_Y - 3, C - 1, A + 10, PLATE_Y + 1, DW + 1, C_SANDSTONE);
  g.box(B - 10, PLATE_Y - 3, C - 1, B + 3, PLATE_Y + 1, DW + 1, C_SANDSTONE);

  // Exterior cornice dentil teeth & interior polychrome upper frieze along both side walls
  for (let dz = C + 2; dz <= DW - 2; dz += 4) {
    g.box(A - 3, PLATE_Y - 5, dz, A - 2, PLATE_Y - 4, dz + 1, C_CARVED_CREAM);
    g.box(B + 2, PLATE_Y - 5, dz, B + 3, PLATE_Y - 4, dz + 1, C_CARVED_CREAM);
    g.box(A + 8, PLATE_Y - 7, dz, A + 9, PLATE_Y - 5, dz + 1, dz % 8 === 0 ? C_OCHRE : C_TERRACOTTA);
    g.box(B - 9, PLATE_Y - 7, dz, B - 8, PLATE_Y - 5, dz + 1, dz % 8 === 0 ? C_OCHRE : C_TERRACOTTA);
  }
  // Interior carved sandstone dado rail with bronze studs
  g.box(A + 8, FLOOR_Y + 9, C + 6, A + 9, FLOOR_Y + 10, DW - 6, C_SANDSTONE);
  g.box(B - 9, FLOOR_Y + 9, C + 6, B - 8, FLOOR_Y + 10, DW - 6, C_SANDSTONE);
  for (let dz = C + 10; dz <= DW - 10; dz += 6) {
    g.box(A + 9, FLOOR_Y + 9, dz, A + 9, FLOOR_Y + 10, dz + 1, C_BRONZE_GOLD);
    g.box(B - 9, FLOOR_Y + 9, dz, B - 9, FLOOR_Y + 10, dz + 1, C_BRONZE_GOLD);
  }

  // 5. Front (+Z) & Rear (-Z) Monumental Stepped Arch Portals (facing +Z and -Z)
  const VAULT_TOP = 110;
  for (const zWall of [C, DW]) {
    const isRear = zWall === C;
    const z0 = isRear ? C : DW - 6;
    const z1 = isRear ? C + 6 : DW;
    const zOut = isRear ? C - 1 : DW + 1;
    const stamp = wallFrame(g, isRear ? 'rear' : 'front', zWall);

    g.box(A, FLOOR_Y, z0, B, PLATE_Y, z1, C_ASHLAR_MID);
    for (let y = PLATE_Y; y <= VAULT_TOP; y += 1) {
      const t = (y - PLATE_Y) / (VAULT_TOP - PLATE_Y);
      const halfSpan = Math.round(64 * Math.sqrt(Math.max(0, 1 - t * t)));
      g.box(CX - halfSpan, y, z0, CX + halfSpan, y, z1, C_ASHLAR_MID_BASE);
    }
    // Carve wide walk-through arched portal opening (x = 59..104, y = 11..69)
    g.clearBox(59, FLOOR_Y + 1, z0 - 3, 104, 46, z1 + 3);
    for (let y = 47; y <= 69; y += 1) {
      const dy = y - 46;
      const hw = Math.round(23 * Math.sqrt(Math.max(0, 1 - (dy / 23) * (dy / 23))));
      if (hw > 0) {
        g.clearBox(CX - hw, y, z0 - 3, CX + hw - 1, y, z1 + 3);
      }
    }
    // Stepped polychrome stone archivolt ring via ArchitecturalRelief
    archRing(stamp, {
      center: CX,
      spring: 46,
      radius: 23,
      thickness: 5,
      depth: 6,
      stone: C_SANDSTONE,
      joint: C_ASHLAR_DARK,
      key: C_CINNABAR,
    });
    // Flanking monumental stepped piers via ArchitecturalRelief
    for (const px of [49, 115]) {
      steppedPier(stamp, {
        center: px,
        base: FLOOR_Y,
        spring: PLATE_Y - 2,
        half: 4,
        stone: C_ASHLAR_LIGHT,
        trim: C_BRONZE_GOLD,
      });
      g.box(px - 4, FLOOR_Y, z0 - 2, px + 4, PLATE_Y, z1 + 2, C_ASHLAR_LIGHT);
      g.box(px - 5, PLATE_Y - 4, z0 - 4, px + 5, PLATE_Y + 1, z1 + 4, C_BRONZE_GOLD);
    }
    // Ancient carved rune keystone medallion above portal arch (emissive_rune, flush into masonry)
    g.box(CX - 4, 75, isRear ? C - 1 : DW - 1, CX + 4, 84, isRear ? C + 1 : DW + 1, C_BRONZE_DARK);
    g.box(CX - 3, 78, zOut, CX + 2, 82, zOut, 0x58e0ff, 'emissive_rune');
    g.box(CX - 3, 78, isRear ? z0 : z1, CX + 2, 82, isRear ? z0 : z1, 0x58e0ff, 'emissive_rune');
    // Exterior polychrome frieze band & stepped dentil molding across portal gable
    g.box(A + 10, 87, zOut, B - 10, 92, zOut, C_LAPIS);
    for (let rx = A + 14; rx <= B - 14; rx += 6) {
      g.box(rx, 88, zOut, rx + 3, 91, zOut, rx % 12 === 0 ? C_OCHRE : C_MALACHITE);
      g.box(rx, 93, zOut, rx + 2, 94, zOut, C_SANDSTONE);
    }
  }

  // 6. Double-row fluted engaged interior pilasters, exterior stepped buttresses & relief mural bays
  const bayCenters = [46, 77, 108, 138];
  const pilasterZ = [31, 61, 92, 123, 154];
  const westWall = wallFrame(g, 'left', A);
  const eastWall = wallFrame(g, 'right', B);

  for (const pz of pilasterZ) {
    // Exterior stepped buttresses (West x = 5..18, East x = 146..159) + ArchitecturalRelief steppedPier
    g.box(5, 0, pz - 4, A, 36, pz + 4, C_ASHLAR_DARK);
    g.box(9, 36, pz - 4, A, 59, pz + 4, C_ASHLAR_MID_BASE);
    g.box(13, 59, pz - 3, A, PLATE_Y + 5, pz + 3, C_SANDSTONE);
    steppedPier(westWall, {
      center: pz,
      base: 0,
      spring: PLATE_Y,
      half: 4,
      stone: C_ASHLAR_MID_BASE,
      trim: C_SANDSTONE,
    });

    g.box(B, 0, pz - 4, B + 13, 36, pz + 4, C_ASHLAR_DARK);
    g.box(B, 36, pz - 4, B + 9, 59, pz + 4, C_ASHLAR_MID_BASE);
    g.box(B, 59, pz - 3, B + 5, PLATE_Y + 5, pz + 3, C_SANDSTONE);
    steppedPier(eastWall, {
      center: pz,
      base: 0,
      spring: PLATE_Y,
      half: 4,
      stone: C_ASHLAR_MID_BASE,
      trim: C_SANDSTONE,
    });

    // Interior fluted engaged relief pilasters with stepped plinths and polychrome capitals
    g.box(A + 6, FLOOR_Y, pz - 4, A + 12, PLATE_Y, pz + 4, C_ASHLAR_LIGHT);
    g.box(A + 5, FLOOR_Y, pz - 5, A + 13, FLOOR_Y + 4, pz + 5, C_SANDSTONE);
    g.box(A + 12, FLOOR_Y + 6, pz - 2, A + 12, PLATE_Y - 7, pz - 2, C_ASHLAR_DARK);
    g.box(A + 12, FLOOR_Y + 6, pz + 2, A + 12, PLATE_Y - 7, pz + 2, C_ASHLAR_DARK);
    g.box(A + 5, PLATE_Y - 5, pz - 5, A + 13, PLATE_Y, pz + 5, C_BRONZE_GOLD);

    g.box(B - 12, FLOOR_Y, pz - 4, B - 6, PLATE_Y, pz + 4, C_ASHLAR_LIGHT);
    g.box(B - 13, FLOOR_Y, pz - 5, B - 5, FLOOR_Y + 4, pz + 5, C_SANDSTONE);
    g.box(B - 12, FLOOR_Y + 6, pz - 2, B - 12, PLATE_Y - 7, pz - 2, C_ASHLAR_DARK);
    g.box(B - 12, FLOOR_Y + 6, pz + 2, B - 12, PLATE_Y - 7, pz + 2, C_ASHLAR_DARK);
    g.box(B - 13, PLATE_Y - 5, pz - 5, B - 5, PLATE_Y, pz + 5, C_BRONZE_GOLD);

    // Pilaster niche perpetual crystal lamps (physically anchored bronze bracket + emissive_glow)
    g.box(A + 12, 38, pz - 1, A + 15, 41, pz + 1, C_BRONZE_DARK);
    g.box(A + 13, 41, pz - 1, A + 15, 42, pz + 1, C_BRONZE_GOLD);
    g.box(A + 13, 42, pz - 1, A + 14, 45, pz + 1, 0xffd780, 'emissive_glow');
    g.box(A + 12, 46, pz - 1, A + 15, 47, pz + 1, C_BRONZE_DARK);

    g.box(B - 15, 38, pz - 1, B - 12, 41, pz + 1, C_BRONZE_DARK);
    g.box(B - 15, 41, pz - 1, B - 13, 42, pz + 1, C_BRONZE_GOLD);
    g.box(B - 14, 42, pz - 1, B - 13, 45, pz + 1, 0xffd780, 'emissive_glow');
    g.box(B - 15, 46, pz - 1, B - 12, 47, pz + 1, C_BRONZE_DARK);
  }

  // Polychrome crystal-mining relief fresco bays on interior & exterior walls
  for (const bz of bayCenters) {
    // West interior carved relief mural (carved recess + sandstone frame + artisan fresco + rune cluster)
    g.clearBox(A + 6, 26, bz - 10, A + 8, 56, bz + 10);
    g.box(A + 5, 26, bz - 10, A + 5, 56, bz + 10, C_LAPIS);
    g.box(A + 6, 24, bz - 11, A + 8, 26, bz + 11, C_SANDSTONE);
    g.box(A + 6, 56, bz - 11, A + 8, 58, bz + 11, C_SANDSTONE);
    g.box(A + 6, 26, bz - 11, A + 8, 56, bz - 10, C_SANDSTONE);
    g.box(A + 6, 26, bz + 10, A + 8, 56, bz + 11, C_SANDSTONE);

    g.box(A + 6, 28, bz - 8, A + 6, 38, bz - 4, C_CINNABAR);
    g.box(A + 6, 39, bz - 6, A + 6, 44, bz - 5, C_CARVED_CREAM);
    g.box(A + 6, 46, bz - 8, A + 6, 52, bz - 5, C_MALACHITE);
    g.box(A + 6, 28, bz + 4, A + 6, 38, bz + 8, C_OCHRE);
    g.box(A + 6, 39, bz + 5, A + 6, 44, bz + 6, C_CARVED_CREAM);
    g.box(A + 6, 46, bz + 5, A + 6, 52, bz + 8, C_TERRACOTTA);
    g.box(A + 5, 33, bz - 3, A + 6, 46, bz + 2, 0x58e0ff, 'emissive_rune');
    g.box(A + 6, 31, bz - 4, A + 8, 33, bz + 3, C_BRONZE_GOLD);

    // East interior carved relief mural
    g.clearBox(B - 8, 26, bz - 10, B - 6, 56, bz + 10);
    g.box(B - 5, 26, bz - 10, B - 5, 56, bz + 10, C_LAPIS);
    g.box(B - 8, 24, bz - 11, B - 6, 26, bz + 11, C_SANDSTONE);
    g.box(B - 8, 56, bz - 11, B - 6, 58, bz + 11, C_SANDSTONE);
    g.box(B - 8, 26, bz - 11, B - 6, 56, bz - 10, C_SANDSTONE);
    g.box(B - 8, 26, bz + 10, B - 6, 56, bz + 11, C_SANDSTONE);

    g.box(B - 6, 28, bz - 8, B - 6, 38, bz - 4, C_OCHRE);
    g.box(B - 6, 39, bz - 6, B - 6, 44, bz - 5, C_CARVED_CREAM);
    g.box(B - 6, 46, bz - 8, B - 6, 52, bz - 5, C_TERRACOTTA);
    g.box(B - 6, 28, bz + 4, B - 6, 38, bz + 8, C_CINNABAR);
    g.box(B - 6, 39, bz + 5, B - 6, 44, bz + 6, C_CARVED_CREAM);
    g.box(B - 6, 46, bz + 5, B - 6, 52, bz + 8, C_MALACHITE);
    g.box(B - 6, 33, bz - 3, B - 5, 46, bz + 2, 0x58e0ff, 'emissive_rune');
    g.box(B - 8, 31, bz - 4, B - 6, 33, bz + 3, C_BRONZE_GOLD);

    // Exterior carved stone relief niches with ArchitecturalRelief archRing hoods on West & East facades
    g.box(A - 1, 28, bz - 9, A, 30, bz + 9, C_SANDSTONE);
    g.box(A - 1, 28, bz - 9, A, 48, bz - 8, C_SANDSTONE);
    g.box(A - 1, 28, bz + 8, A, 48, bz + 9, C_SANDSTONE);
    g.box(A - 1, 31, bz - 6, A - 1, 47, bz + 6, C_CINNABAR);
    g.box(A - 1, 35, bz - 4, A - 1, 44, bz + 4, C_OCHRE);
    g.box(A - 1, 38, bz - 2, A - 1, 41, bz + 2, C_MALACHITE);
    archRing(westWall, {
      center: bz,
      spring: 48,
      radius: 8,
      thickness: 2,
      depth: 2,
      stone: C_SANDSTONE,
      joint: C_ASHLAR_DARK,
      key: C_BRONZE_GOLD,
    });

    g.box(B, 28, bz - 9, B + 1, 30, bz + 9, C_SANDSTONE);
    g.box(B, 28, bz - 9, B + 1, 48, bz - 8, C_SANDSTONE);
    g.box(B, 28, bz + 8, B + 1, 48, bz + 9, C_SANDSTONE);
    g.box(B + 1, 31, bz - 6, B + 1, 47, bz + 6, C_CINNABAR);
    g.box(B + 1, 35, bz - 4, B + 1, 44, bz + 4, C_OCHRE);
    g.box(B + 1, 38, bz - 2, B + 1, 41, bz + 2, C_MALACHITE);
    archRing(eastWall, {
      center: bz,
      spring: 48,
      radius: 8,
      thickness: 2,
      depth: 2,
      stone: C_SANDSTONE,
      joint: C_ASHLAR_DARK,
      key: C_BRONZE_GOLD,
    });
  }

  // 7. Carved bronze wall seepage spouts (mid-corridor z = CZ) feeding west & east dry-carved canals
  g.box(A + 8, 19, CZ - 3, A + 13, 24, CZ + 3, C_BRONZE_DARK);
  g.box(A + 12, 20, CZ - 1, A + 15, 23, CZ + 1, C_BRONZE_GOLD);
  g.box(B - 13, 19, CZ - 3, B - 8, 24, CZ + 3, C_BRONZE_DARK);
  g.box(B - 15, 20, CZ - 1, B - 12, 23, CZ + 1, C_BRONZE_GOLD);

  // Secret baseboard seam niche on east dado (z = CZ, y = 13..18) + stone offering reliquary plinth
  g.box(B - 10, 13, CZ - 3, B - 9, 18, CZ + 3, C_IRON);
  g.box(41, FLOOR_Y + 1, 119, 47, FLOOR_Y + 9, 127, C_ASHLAR_LIGHT);
  g.box(40, FLOOR_Y + 9, 118, 49, FLOOR_Y + 10, 128, C_SANDSTONE);
  g.box(42, FLOOR_Y + 11, 120, 46, FLOOR_Y + 14, 126, C_BRONZE_DARK);
  g.box(43, FLOOR_Y + 14, 121, 45, FLOOR_Y + 15, 125, C_BRONZE_GOLD);

  // 8. Stepped ribbed & coffered stone barrel vault roof (y = PLATE_Y..110) + clerestory skylight monitor
  for (let y = PLATE_Y; y <= VAULT_TOP; y += 1) {
    const t = (y - PLATE_Y) / (VAULT_TOP - PLATE_Y);
    const outerHalf = Math.round(65 * Math.sqrt(Math.max(0, 1 - t * t)));
    const innerHalf = Math.max(0, outerHalf - 8);
    const xL0 = Math.max(A - 1, CX - outerHalf);
    const xL1 = Math.max(xL0, CX - innerHalf);
    const xR0 = Math.min(B + 1, CX + innerHalf);
    const xR1 = Math.min(B + 1, CX + outerHalf);
    const roofCol = y % 5 === 0 ? C_VERDIGRIS : C_SLATE_ROOF;

    g.box(xL0, y, C, xL1, y, DW, C_ASHLAR_MID_BASE);
    g.box(xR0, y, C, xR1, y, DW, C_ASHLAR_MID_BASE);
    g.box(xL0, y, C - 1, Math.min(xL0 + 1, xL1), y, DW + 1, roofCol);
    g.box(Math.max(xR0, xR1 - 1), y, C - 1, xR1, y, DW + 1, roofCol);

    if (y % 6 === 0 && innerHalf > 13) {
      g.box(xL1, y, C + 8, xL1, y, DW - 8, C_OCHRE);
      g.box(xR0, y, C + 8, xR0, y, DW - 8, C_OCHRE);
    }
    // Recessed coffer rosettes on barrel vault soffit at bay centers
    if (y >= PLATE_Y + 8 && y <= VAULT_TOP - 10 && innerHalf > 18) {
      for (const bz of bayCenters) {
        if ((y - PLATE_Y) % 10 >= 2 && (y - PLATE_Y) % 10 <= 6) {
          g.box(xL1, y, bz - 5, xL1, y, bz + 5, C_LAPIS);
          g.box(xR0, y, bz - 5, xR0, y, bz + 5, C_LAPIS);
          if ((y - PLATE_Y) % 10 === 4) {
            g.box(xL1, y, bz - 2, xL1, y, bz + 2, C_BRONZE_GOLD);
            g.box(xR0, y, bz - 2, xR0, y, bz + 2, C_BRONZE_GOLD);
          }
        }
      }
    }
  }
  g.box(CX - 18, 108, C, CX + 18, 110, DW, C_ASHLAR_MID_BASE);
  g.box(CX - 19, 110, C - 1, CX + 19, 111, DW + 1, C_SLATE_ROOF);

  // Heavy projecting transverse interior stone ribs at pilasterZ
  for (const rz of pilasterZ) {
    for (let y = PLATE_Y; y <= 108; y += 1) {
      const t = (y - PLATE_Y) / (108 - PLATE_Y);
      const ribInner = Math.max(0, Math.round(56 * Math.sqrt(Math.max(0, 1 - t * t))) - 5);
      const ribOuter = Math.min(61, ribInner + 6);
      g.box(CX - ribOuter, y, rz - 3, CX - ribInner, y, rz + 3, C_SANDSTONE);
      g.box(CX + ribInner, y, rz - 3, CX + ribOuter, y, rz + 3, C_SANDSTONE);
      if (y % 6 === 0 && ribInner > 8) {
        g.box(CX - ribInner, y, rz - 1, CX - ribInner, y + 1, rz + 1, C_BRONZE_GOLD);
        g.box(CX + ribInner, y, rz - 1, CX + ribInner, y + 1, rz + 1, C_BRONZE_GOLD);
      }
    }
    g.box(CX - 8, 100, rz - 3, CX + 8, 108, rz + 3, C_SANDSTONE);
    g.box(CX - 4, 99, rz - 1, CX + 4, 100, rz + 1, C_BRONZE_GOLD);
  }

  // Clerestory skylight lantern monitor (x = 69..95, y = 110..131, z = 31..154)
  g.box(69, 110, 31, 95, 120, 154, C_ASHLAR_MID_BASE);
  g.clearBox(73, 109, 35, 91, 119, 150);
  for (const sz of [61, 123]) {
    g.clearBox(69, 113, sz - 10, 73, 118, sz + 10);
    g.clearBox(91, 113, sz - 10, 95, 118, sz + 10);
    // Bronze mullion dividers inside skylight openings
    g.box(70, 113, sz, 72, 118, sz, C_BRONZE_DARK);
    g.box(92, 113, sz, 94, 118, sz, C_BRONZE_DARK);
  }
  g.box(67, 120, 28, 97, 122, 156, C_VERDIGRIS);
  g.box(72, 123, 28, 92, 124, 156, C_SLATE_ROOF);
  g.box(78, 125, 28, 86, 127, 156, C_BRONZE_DARK);
  for (let rz = 31; rz <= 154; rz += 15) {
    g.box(81, 128, rz - 1, 83, 131, rz + 1, C_BRONZE_GOLD);
  }

  // Banner mounting bronze crossbars (physically connected into wall/pilaster masonry)
  for (const bx of [44, 120]) {
    g.box(bx - 5, 59, DW, bx + 5, 60, DW + 3, C_BRONZE_GOLD);
  }
  g.box(A + 10, 56, CZ - 1, A + 18, 58, CZ + 1, C_BRONZE_GOLD);
  g.box(B - 18, 56, CZ - 1, B - 10, 58, CZ + 1, C_BRONZE_GOLD);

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
      position: [wx(71), wy(115.5), wz(61)],
      size: [r3(20 * VS), r3(6 * VS)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0xffd98a,
      opacity: 0.42,
    },
    {
      id: 'skylight_west_south',
      position: [wx(71), wy(115.5), wz(123)],
      size: [r3(20 * VS), r3(6 * VS)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0xffd98a,
      opacity: 0.42,
    },
    {
      id: 'skylight_east_north',
      position: [wx(93), wy(115.5), wz(61)],
      size: [r3(20 * VS), r3(6 * VS)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0xffd98a,
      opacity: 0.42,
    },
    {
      id: 'skylight_east_south',
      position: [wx(93), wy(115.5), wz(123)],
      size: [r3(20 * VS), r3(6 * VS)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0xffd98a,
      opacity: 0.42,
    },
    {
      id: 'portal_transom_front',
      position: [wx(CX), wy(58), wz(DW - 3)],
      size: [r3(28 * VS), r3(9 * VS)],
      rotation: [0, 0, 0],
      tint: 0x72d8ff,
      opacity: 0.38,
    },
    {
      id: 'portal_transom_rear',
      position: [wx(CX), wy(58), wz(C + 3)],
      size: [r3(28 * VS), r3(9 * VS)],
      rotation: [0, 0, 0],
      tint: 0x72d8ff,
      opacity: 0.38,
    },
  ];

  // 4 imperial polychrome vault banners (clothParts with tint, pin: 'top', amplitude, phase)
  const clothParts = [
    {
      id: 'banner_front_west',
      position: [wx(44), wy(47), wz(DW + 2.8)],
      size: [r3(10 * VS), r3(24 * VS)],
      rotation: [0, 0, 0],
      tint: 0x9b2f2a,
      pin: 'top',
      amplitude: 0.045,
      phase: 0.3,
    },
    {
      id: 'banner_front_east',
      position: [wx(120), wy(47), wz(DW + 2.8)],
      size: [r3(10 * VS), r3(24 * VS)],
      rotation: [0, 0, 0],
      tint: 0x9b2f2a,
      pin: 'top',
      amplitude: 0.045,
      phase: 1.9,
    },
    {
      id: 'banner_inner_west',
      position: [wx(A + 16), wy(45.5), wz(CZ)],
      size: [r3(8 * VS), r3(22 * VS)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0x2d4e73,
      pin: 'top',
      amplitude: 0.035,
      phase: 0.8,
    },
    {
      id: 'banner_inner_east',
      position: [wx(B - 16), wy(45.5), wz(CZ)],
      size: [r3(8 * VS), r3(22 * VS)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0x2d4e73,
      pin: 'top',
      amplitude: 0.035,
      phase: 2.5,
    },
  ];

  // Strict v2 waterLayout for the two dry-carved flanking seepage drainage canals
  

  // Resolved kineticParts aligned to occupied bounds
  const resolvedKineticParts = [
    {
      ...kineticParts[0],
      pivot: [wx(CX), wy(99), wz(123)],
    },
    {
      ...kineticParts[1],
      pivot: [wx(CX), wy(99), wz(61)],
    },
    {
      ...kineticParts[2],
      pivot: [wx(136), wy(15), wz(CZ)],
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
      kineticParts: resolvedKineticParts,
    }
  );

  // Build 3 separable kinetic sub-meshes (localMinY === 0, zero double-offset)
  const makeCenserGrid = () => {
    const sub = new VoxelCraftGrid(13, 23, 13, { voxelSizeMeters: VS });
    sub.box(5, 10, 5, 7, 22, 7, C_IRON);
    sub.box(3, 3, 3, 9, 7, 9, C_BRONZE_DARK);
    sub.box(1, 7, 1, 11, 8, 11, C_BRONZE_GOLD);
    sub.box(4, 7, 4, 8, 10, 8, 0xffd780, 'emissive_glow');
    sub.box(4, 0, 4, 8, 2, 8, C_BRONZE_GOLD);
    return sub;
  };

  const censerFrontNode = buildKineticSubNode(
    CENSER_FRONT_NODE,
    makeCenserGrid(),
    [wx(CX), wy(77), wz(123)],
    lodLevel
  );

  const censerRearNode = buildKineticSubNode(
    CENSER_REAR_NODE,
    makeCenserGrid(),
    [wx(CX), wy(77), wz(61)],
    lodLevel
  );

  const ringGrid = new VoxelCraftGrid(5, 8, 8, { voxelSizeMeters: VS });
  ringGrid.box(3, 4, 1, 4, 7, 6, C_BRONZE_DARK);
  ringGrid.box(0, 0, 1, 3, 1, 6, C_BRONZE_GOLD);
  ringGrid.box(0, 1, 1, 1, 5, 2, C_BRONZE_GOLD);
  ringGrid.box(0, 1, 5, 1, 5, 6, C_BRONZE_GOLD);
  ringGrid.box(0, 4, 1, 3, 5, 6, C_BRONZE_GOLD);

  const seamRingNode = buildKineticSubNode(
    SEAM_RING_NODE,
    ringGrid,
    [wx(135), wy(11.5), wz(CZ)],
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

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.75,8.25,11.125],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.9,"hz":4.45,"floorY":0,"ceiling":7.0125}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
