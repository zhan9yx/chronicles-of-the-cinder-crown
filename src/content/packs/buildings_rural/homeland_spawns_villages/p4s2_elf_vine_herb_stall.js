/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_elf_vine_herb_stall.js
 * Phase 4 S2 Mastercraft upgrade module for `pack_c6_homeland_spawns_villages`:
 * `c6_homeland_elf_vine_herb_stall` (花藤药摊 / Vine-Woven Herbalist Stall Pavilion).
 *
 * Sylvan Elven herbalist pavilion architecture:
 * - Solid grounded mossy pale-limestone plinth and flagstone apron from y = 0 (`groundOffsetY = 0`)
 *   with stepped limestone approach stairs facing +Z.
 * - Forecourt dry-carved limestone herb-rinsing and dew-catching basin fed by a leaf-shaped
 *   bronze spout driven by strict v2 `waterLayout` (1 pool + 1 pour flow, zero static water voxels).
 * - Pale birch-wood timber pergola wrapped in climbing emerald ivy and white-blossom vines,
 *   housing a walkable front herb display arcade (`elf_herb_stall_arcade`) and rear apothecary
 *   storage room (`elf_apothecary_storage_room`) linked by an interior archway.
 * - Stepped birch display counters stocked with honey terracotta jars, dried mint bundles,
 *   styptic moss powder bowls, and two bioluminescent elixir bottle displays (`emissive_rune` 3x3x3).
 * - Swept emerald-tile and moss-shingled canopy roof with four physically anchored blossom-stamen
 *   night lanterns (`emissive_glow` 3x4x3), 6 leaded botanical glass windows (`glassPanes`),
 *   4 emerald-and-ivory linen banners (`clothParts`), and 3 separable kinetic sub-meshes
 *   (`localMinY === 0`, zero double-offset): hanging leaf signboard, suspended herb drying hoop,
 *   and silver-bronze eave wind-chime.
 */

import { archRing, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_homeland_elf_vine_herb_stall';

const VS = 0.08; // 12.5 voxels/m
const W = 128; // 10.24m
const H = 96;  // 7.68m
const D = 104; // 8.32m

const CX = 64;
const CZ = 52;
const FLOOR_Y = 6;
const PLATE_Y = 48;
const SPLIT_Z = 44;

const SIGN_NODE = 'herb_mortar_sign';
const RACK_NODE = 'herb_drying_bundle_rack';
const CHIME_NODE = 'herb_canopy_wind_chime';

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
      id: 'elf_herb_stall_arcade',
      name: '花藤药摊敞开柜台前廊',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: 18, x1: 110, y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: SPLIT_Z + 3, z1: 72 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'elf_apothecary_storage_room',
      name: '后侧配药贮藏小屋',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: 18, x1: 110, y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: 20, z1: SPLIT_Z - 1 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_limestone_entry_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 46, x1: 82, y0: 0, y1: FLOOR_Y, z0: 76, z1: 88 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_herb_arcade_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(28 * VS),
      clearHeightMeters: r3(30 * VS),
      boundsVoxels: Object.freeze({ x0: 50, x1: 78, y0: FLOOR_Y + 1, y1: 37, z0: 72, z1: 78 }),
    }),
    Object.freeze({
      id: 'rear_apothecary_archway',
      face: 'interior',
      floor: 1,
      clearWidthMeters: r3(20 * VS),
      clearHeightMeters: r3(28 * VS),
      boundsVoxels: Object.freeze({ x0: 54, x1: 74, y0: FLOOR_Y + 1, y1: 35, z0: SPLIT_Z - 1, z1: SPLIT_Z + 3 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'forecourt_herb_dew_basin',
      kind: 'herb_rinse_basin',
      bedYMeters: r4(7 * VS),
      rimYMeters: r4(13 * VS),
      surfaceYMeters: r4(11.8 * VS),
      boundsVoxels: Object.freeze({ x0: 95, y0: 7, z0: 85, x1: 113, y1: 13, z1: 91 }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_herb_sign_control',
    role: 'control',
    label: '轻触白桦药叶店招',
    approachLocal: Object.freeze({ position: staticPos(10, 2, 84) }),
    contactLocal: Object.freeze({ position: staticPos(10, 28, 77) }),
    exitLocal: Object.freeze({ position: staticPos(10, 2, 88) }),
  }),
  Object.freeze({
    id: 'sock_herb_drying_cabinet',
    role: 'storage',
    label: '开启通风药草格柜',
    approachLocal: Object.freeze({ position: staticPos(34, FLOOR_Y, 34) }),
    contactLocal: Object.freeze({ position: staticPos(34, FLOOR_Y + 12, 24) }),
    exitLocal: Object.freeze({ position: staticPos(34, FLOOR_Y, 38) }),
  }),
  Object.freeze({
    id: 'sock_botanical_recipe_board',
    role: 'text',
    label: '查阅林间草药配伍木牌',
    approachLocal: Object.freeze({ position: staticPos(42, FLOOR_Y, 84) }),
    contactLocal: Object.freeze({ position: staticPos(42, FLOOR_Y + 14, 77) }),
    exitLocal: Object.freeze({ position: staticPos(42, FLOOR_Y, 88) }),
  }),
  Object.freeze({
    id: 'sock_dew_rinse_basin',
    role: 'water',
    label: '在润药滴露石盆漂洗鲜草',
    approachLocal: Object.freeze({ position: staticPos(104, 2, 97) }),
    contactLocal: Object.freeze({ position: staticPos(104, 11, 91) }),
    exitLocal: Object.freeze({ position: staticPos(104, 2, 99) }),
  }),
  Object.freeze({
    id: 'sock_blossom_lantern_switch',
    role: 'light',
    label: '点亮檐角花蕊荧光挂灯',
    approachLocal: Object.freeze({ position: staticPos(18, FLOOR_Y, 82) }),
    contactLocal: Object.freeze({ position: staticPos(14, FLOOR_Y + 16, 78) }),
    exitLocal: Object.freeze({ position: staticPos(18, FLOOR_Y, 86) }),
  }),
  Object.freeze({
    id: 'sock_glowing_elixir_clue',
    role: 'clue',
    label: '查验微光草药精华瓶',
    approachLocal: Object.freeze({ position: staticPos(34, FLOOR_Y, 60) }),
    contactLocal: Object.freeze({ position: staticPos(26, FLOOR_Y + 14, 66) }),
    exitLocal: Object.freeze({ position: staticPos(38, FLOOR_Y, 58) }),
  }),
  Object.freeze({
    id: 'sock_wind_chime_control',
    role: 'control',
    label: '拨响檐下银叶风铃',
    approachLocal: Object.freeze({ position: staticPos(108, FLOOR_Y, 84) }),
    contactLocal: Object.freeze({ position: staticPos(108, 34, 79) }),
    exitLocal: Object.freeze({ position: staticPos(108, FLOOR_Y, 88) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'homeland_market_stall',
  variantId: 'p4s2_elf_vine_herb_stall',
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    label: '白桦药叶悬招',
    mode: 'wind',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.16,
    speed: 1.4,
    phase: 0.0,
    pivot: staticVec3(9.5, 27, 77),
  }),
  Object.freeze({
    id: RACK_NODE,
    node: RACK_NODE,
    label: '悬吊晒干薄荷草束环',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.28,
    speed: 1.05,
    phase: 0.6,
    pivot: staticVec3(32, 27, 66),
  }),
  Object.freeze({
    id: CHIME_NODE,
    node: CHIME_NODE,
    label: '银铜叶纹檐下风铃',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.22,
    speed: 1.9,
    phase: 1.1,
    pivot: staticVec3(108, 33, 79),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_herb_sign_control',
      kind: 'control',
      socket: 'sock_herb_sign_control',
      node: SIGN_NODE,
      at: staticVec3(9.5, 27, 77),
    }),
    Object.freeze({
      id: 'port_herb_drying_cabinet',
      kind: 'storage',
      socket: 'sock_herb_drying_cabinet',
      at: staticVec3(34, FLOOR_Y + 12, 24),
      slots: 24,
      accepts: Object.freeze(['dried_herbs', 'honey_jars', 'moss_powder', 'elixirs']),
    }),
    Object.freeze({
      id: 'port_botanical_recipe_board',
      kind: 'text',
      socket: 'sock_botanical_recipe_board',
      at: staticVec3(42, FLOOR_Y + 14, 77),
    }),
    Object.freeze({
      id: 'port_dew_rinse_basin',
      kind: 'water',
      socket: 'sock_dew_rinse_basin',
      at: staticVec3(104, 11, 88),
    }),
    Object.freeze({
      id: 'port_blossom_lantern_switch',
      kind: 'light',
      socket: 'sock_blossom_lantern_switch',
      at: staticVec3(14, FLOOR_Y + 16, 78),
    }),
    Object.freeze({
      id: 'port_glowing_elixir_clue',
      kind: 'clue',
      socket: 'sock_glowing_elixir_clue',
      at: staticVec3(26, FLOOR_Y + 14, 66),
    }),
    Object.freeze({
      id: 'port_wind_chime_control',
      kind: 'control',
      socket: 'sock_wind_chime_control',
      node: CHIME_NODE,
      at: staticVec3(108, 33, 79),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '花藤药摊',
  nameEn: 'Vine-Woven Herbalist Stall Pavilion',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  familyId: 'homeland_market_stall',
  variantId: 'p4s2_elf_vine_herb_stall',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(28 * VS),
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
    roughness: 0.74,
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

  // VoxelV3SurfaceCraft procedural Sylvan Elven palette (16 distinct surfaces)
  const flagstoneBase = paint('ashlar', 0x7b8378);
  const limestoneLight = paint('ashlar', 0xc9c6b6);
  const limestoneTrim = paint('ashlar', 0xe2dfd2);
  const mossStone = paint('plaster', 0x52784c);
  const creamPlaster = paint('plaster', 0xe8e2d0);
  const sagePlaster = paint('plaster', 0xbcc8b2);
  const birchBark = paint('timber', 0xbda886);
  const birchLight = paint('timber', 0xd6c3a1);
  const heartwood = paint('timber', 0x785b3c);
  const ivyDeep = paint('thatch', 0x2f683a);
  const ivyBright = paint('thatch', 0x4c8c4a);
  const whiteBlossom = paint('silk', 0xf4f0e4);
  const emeraldTile = paint('tile', 0x2a6652);
  const leafTile = paint('tile', 0x3f8468);
  const honeyGlaze = paint('glaze', 0xd19438);
  const paleBronze = paint('metal', 0xc7a85c);

  // 1. Grounded Mossy Limestone Plinth & Flagstone Apron (`y = 0..6`, solid to y = 0)
  g.box(4, 0, 4, W - 5, 1, D - 5, flagstoneBase);
  g.box(10, 2, 12, W - 11, 3, 80, mossStone);
  g.box(12, 4, 14, W - 13, FLOOR_Y, 78, limestoneLight);
  g.box(12, FLOOR_Y, 14, W - 13, FLOOR_Y, 15, limestoneTrim);
  g.box(12, FLOOR_Y, 77, W - 13, FLOOR_Y, 78, limestoneTrim);
  g.box(12, FLOOR_Y, 14, 13, FLOOR_Y, 78, limestoneTrim);
  g.box(W - 14, FLOOR_Y, 14, W - 13, FLOOR_Y, 78, limestoneTrim);

  // Stepped Limestone Front Approach Stairs (`x = 46..82, z = 78..88`)
  for (let s = 0; s < 3; s += 1) {
    const sy = FLOOR_Y - s * 2;
    g.box(46 - s * 2, 2, 79 + s * 3, 82 + s * 2, sy, 81 + s * 3, s === 0 ? limestoneTrim : limestoneLight);
  }
  // Flanking mossy white-blossom planter plinths beside steps
  for (const bx of [41, 84]) {
    g.box(bx, 2, 82, bx + 4, 8, 86, limestoneLight);
    g.box(bx + 1, 9, 83, bx + 3, 11, 85, ivyDeep);
    g.box(bx + 2, 11, 84, bx + 2, 12, 84, whiteBlossom);
  }

  // 2. Forecourt Dry-Carved Limestone Herb-Rinsing & Dew Basin (`x = 92..116, z = 82..94, y = 2..13`)
  g.box(92, 2, 82, 116, 13, 94, limestoneLight);
  g.box(91, 12, 81, 117, 13, 95, limestoneTrim);
  // Genuine hollow dry-stone cavity (zero static water voxels; waterLayout v2 fills this)
  g.clearBox(95, 7, 85, 113, 13, 91);
  // Carved moss-draped dew-spout column & bronze leaf spout on back rim
  g.box(101, 2, 79, 107, 19, 82, limestoneLight);
  g.box(100, 19, 78, 108, 20, 83, mossStone);
  g.box(103, 14, 82, 105, 16, 86, paleBronze);

  // 3. Birch-Wood & Vine-Woven Pavilion Shell (`x = 14..114, z = 16..76, y = 7..48`)
  // Rear North Wall (`z = 16..19`)
  g.box(14, FLOOR_Y + 1, 16, 114, 17, 19, limestoneLight);
  g.box(14, 18, 16, 114, PLATE_Y - 2, 19, creamPlaster);
  // West Wall (`x = 14..17`)
  g.box(14, FLOOR_Y + 1, 16, 17, 17, 76, limestoneLight);
  g.box(14, 18, 16, 17, PLATE_Y - 2, 76, creamPlaster);
  // East Wall (`x = 111..114`)
  g.box(111, FLOOR_Y + 1, 16, 114, 17, 76, limestoneLight);
  g.box(111, 18, 16, 114, PLATE_Y - 2, 76, creamPlaster);
  // Interior Partition Wall separating Front Herb Arcade & Rear Apothecary Room (`z = 44..46`)
  g.box(14, FLOOR_Y + 1, SPLIT_Z, 114, 17, SPLIT_Z + 2, limestoneLight);
  g.box(14, 18, SPLIT_Z, 114, PLATE_Y - 2, SPLIT_Z + 2, sagePlaster);
  // South Front Arcade Wall (`z = 73..76`)
  g.box(14, FLOOR_Y + 1, 73, 114, 17, 76, limestoneLight);
  g.box(14, 18, 73, 114, PLATE_Y - 2, 76, creamPlaster);

  // Carved Pale Birch-Wood Columns & Climbing Flowering Ivy Vines (100% 6-connected)
  for (const px of [14, 46, 79, 110]) {
    g.box(px, FLOOR_Y + 1, 73, px + 4, PLATE_Y, 77, birchBark);
    g.box(px, FLOOR_Y + 1, 15, px + 4, PLATE_Y, 19, birchBark);
    // Climbing ivy strips hugging front columns from plinth to eaves
    g.box(px, FLOOR_Y + 4, 77, px + 1, PLATE_Y - 2, 77, ivyDeep);
    g.box(px + 1, 22, 77, px + 2, 34, 77, ivyBright);
    g.box(px + 1, 28, 77, px + 2, 30, 77, whiteBlossom);
  }
  for (const pz of [16, 44, 73]) {
    g.box(13, FLOOR_Y + 1, pz, 17, PLATE_Y, pz + 4, birchLight);
    g.box(111, FLOOR_Y + 1, pz, 115, PLATE_Y, pz + 4, birchLight);
  }
  // Top birch pergola plate & vine frieze
  g.box(14, PLATE_Y - 2, 16, 114, PLATE_Y, 19, heartwood);
  g.box(14, PLATE_Y - 2, 73, 114, PLATE_Y, 76, heartwood);
  g.box(14, PLATE_Y - 2, 16, 17, PLATE_Y, 76, heartwood);
  g.box(111, PLATE_Y - 2, 16, 114, PLATE_Y, 76, heartwood);
  // Continuous flowering vine garland along the front frieze (`y = 43..46, z = 76..77`)
  g.box(16, 43, 76, 112, 46, 77, ivyDeep);
  for (let vx = 20; vx <= 108; vx += 8) {
    g.box(vx, 44, 77, vx + 2, 45, 77, whiteBlossom);
  }

  // Carve Central Front Arched Portal (`x = 51..78, y = 7..36`) + limestone/bronze archRing
  g.clearBox(51, FLOOR_Y + 1, 72, 78, 36, 78);
  const frontStamp = wallFrame(g, 'front', 76);
  archRing(frontStamp, {
    center: 64,
    spring: 25,
    radius: 13,
    thickness: 2,
    depth: 2,
    stone: limestoneTrim,
    joint: sagePlaster,
    key: paleBronze,
  });
  // Carve Wide Open Front Display Bays (`x = 20..44` & `x = 85..108`, `y = 18..38`)
  g.clearBox(20, 18, 72, 44, 38, 78);
  g.clearBox(85, 18, 72, 108, 38, 78);
  g.box(19, 17, 72, 45, 18, 78, birchLight);
  g.box(84, 17, 72, 109, 18, 78, birchLight);

  // Carve Interior Archway between Front Herb Arcade & Rear Apothecary Storage Room
  g.clearBox(54, FLOOR_Y + 1, SPLIT_Z - 1, 74, 35, SPLIT_Z + 3);
  g.box(53, 36, SPLIT_Z - 1, 75, 38, SPLIT_Z + 3, heartwood);

  // 4. Six Leaded Botanical Conservatory Windows (`glassPanes`) on West, East, and North Walls
  const glassRecords = [];
  for (const [wz0, wz1] of [[24, 36], [54, 66]]) {
    g.clearBox(13, 21, wz0, 18, 35, wz1);
    g.box(13, 19, wz0 - 1, 17, 20, wz1 + 1, limestoneTrim);
    g.box(13, 36, wz0 - 1, 17, 37, wz1 + 1, birchBark);
    g.box(15, 21, Math.floor((wz0 + wz1) / 2), 16, 35, Math.floor((wz0 + wz1) / 2), paleBronze);
    glassRecords.push({ axis: 'x', x: 15.5, y: 28.5, z: (wz0 + wz1 + 1) * 0.5, w: (wz1 - wz0 + 1) * VS, h: 15 * VS });
  }
  for (const [wz0, wz1] of [[24, 36], [54, 66]]) {
    g.clearBox(110, 21, wz0, 115, 35, wz1);
    g.box(111, 19, wz0 - 1, 115, 20, wz1 + 1, limestoneTrim);
    g.box(111, 36, wz0 - 1, 115, 37, wz1 + 1, birchBark);
    g.box(112, 21, Math.floor((wz0 + wz1) / 2), 113, 35, Math.floor((wz0 + wz1) / 2), paleBronze);
    glassRecords.push({ axis: 'x', x: 112.5, y: 28.5, z: (wz0 + wz1 + 1) * 0.5, w: (wz1 - wz0 + 1) * VS, h: 15 * VS });
  }
  for (const [wx0, wx1] of [[26, 38], [90, 102]]) {
    g.clearBox(wx0, 21, 15, wx1, 35, 20);
    g.box(wx0 - 1, 19, 15, wx1 + 1, 20, 19, limestoneTrim);
    g.box(wx0 - 1, 36, 15, wx1 + 1, 37, 19, birchBark);
    g.box(Math.floor((wx0 + wx1) / 2), 21, 17, Math.floor((wx0 + wx1) / 2), 35, 18, paleBronze);
    glassRecords.push({ axis: 'z', x: (wx0 + wx1 + 1) * 0.5, y: 28.5, z: 17.5, w: (wx1 - wx0 + 1) * VS, h: 15 * VS });
  }

  // 5. Birch Display Counters, Honey Jars, Dried Herbs & Bioluminescent Elixir Vials (`emissive_rune`)
  // West Display Counter (`x = 20..44, z = 62..72`)
  g.box(20, FLOOR_Y + 1, 62, 44, FLOOR_Y + 10, 72, birchBark);
  g.box(19, FLOOR_Y + 11, 61, 45, FLOOR_Y + 12, 72, birchLight);
  // Bioluminescent herbal elixir bottle cluster (`emissive_rune` 3x3x3 on bronze saucer)
  g.box(24, FLOOR_Y + 13, 64, 28, FLOOR_Y + 14, 68, paleBronze);
  g.box(25, FLOOR_Y + 15, 65, 27, FLOOR_Y + 17, 67, 0x62f2b4, 'emissive_rune');
  // Glazed honey terracotta jars & styptic moss powder bowls
  g.box(31, FLOOR_Y + 13, 65, 35, FLOOR_Y + 17, 69, honeyGlaze);
  g.box(38, FLOOR_Y + 13, 65, 42, FLOOR_Y + 15, 69, ivyBright);
  // Overhead birch hanger rod for kinetic herb drying hoop above West counter (`x = 31..33, y = 38..48`)
  g.box(31, 38, 65, 33, PLATE_Y, 67, heartwood);

  // East Display Counter (`x = 84..108, z = 62..72`)
  g.box(84, FLOOR_Y + 1, 62, 108, FLOOR_Y + 10, 72, birchBark);
  g.box(83, FLOOR_Y + 11, 61, 109, FLOOR_Y + 12, 72, birchLight);
  // Second bioluminescent spore-elixir vial (`emissive_rune` 3x3x3) & stone mortar
  g.box(99, FLOOR_Y + 13, 64, 103, FLOOR_Y + 14, 68, paleBronze);
  g.box(100, FLOOR_Y + 15, 65, 102, FLOOR_Y + 17, 67, 0x62f2b4, 'emissive_rune');
  g.box(87, FLOOR_Y + 13, 65, 92, FLOOR_Y + 16, 70, limestoneTrim);
  g.box(89, FLOOR_Y + 16, 67, 90, FLOOR_Y + 18, 68, heartwood);

  // Rear Apothecary Storage Room: Ventilated Herb-Drying Cubbies (`x = 22..46, z = 20..26`) & Ledger Desk
  g.box(22, FLOOR_Y + 1, 20, 46, FLOOR_Y + 24, 26, heartwood);
  for (let hx = 24; hx <= 40; hx += 6) {
    for (let hy = FLOOR_Y + 4; hy <= FLOOR_Y + 18; hy += 7) {
      g.clearBox(hx, hy, 22, hx + 4, hy + 4, 26);
      g.box(hx + 1, hy, 23, hx + 3, hy + 2, 25, (hx + hy) % 2 === 0 ? honeyGlaze : ivyBright);
    }
  }
  g.box(82, FLOOR_Y + 1, 20, 106, FLOOR_Y + 11, 28, birchBark);
  g.box(81, FLOOR_Y + 11, 20, 107, FLOOR_Y + 12, 28, birchLight);
  // Exterior Botanical Recipe Board beside front portal (`x = 40..45, y = 10..20, z = 76..78`)
  g.box(40, FLOOR_Y + 4, 76, 45, FLOOR_Y + 14, 78, heartwood);
  g.box(41, FLOOR_Y + 5, 78, 44, FLOOR_Y + 13, 78, birchLight);

  // 6. Swept Emerald-Tile & Moss-Shingled Canopy Roof (`y = 48..80`)
  g.box(14, PLATE_Y, 16, 114, PLATE_Y + 1, 76, birchBark);
  for (let bx = 16; bx <= 112; bx += 12) {
    g.box(bx, PLATE_Y - 2, 10, bx + 2, PLATE_Y + 1, 82, heartwood);
  }
  for (let t = 0; t < 13; t += 1) {
    const ry = PLATE_Y + 2 + t * 2;
    const insetZ = Math.min(26, t * 2);
    const insetX = Math.min(14, Math.floor(t * 1.1));
    const x0 = 8 + insetX;
    const x1 = 120 - insetX;
    const z0 = 10 + insetZ;
    const z1 = 82 - insetZ;
    if (x0 <= x1 && z0 <= z1) {
      g.box(x0, ry, z0, x1, ry + 1, z1, t % 2 === 0 ? emeraldTile : leafTile);
    }
  }
  // Curved ridge beam & pale-bronze leaf finials (`y = 76..81`)
  g.box(22, 76, 44, 106, 78, 48, leafTile);
  g.box(20, 77, 44, 24, 81, 48, paleBronze);
  g.box(104, 77, 44, 108, 81, 48, paleBronze);
  // Living ivy garlands draped across roof slopes
  g.box(36, 56, 72, 46, 58, 76, ivyBright);
  g.box(82, 56, 72, 92, 58, 76, ivyBright);

  // 7. Four Physically Anchored Blossom-Stamen Night Lanterns (`emissive_glow` 3x4x3, zero detached cells)
  const lanternCoords = [
    [12, 80],
    [116, 80],
    [12, 12],
    [116, 12],
  ];
  for (const [lx, lz] of lanternCoords) {
    // Pale-bronze stem anchored into overhanging roof eave (`y = 47..50`)
    g.box(lx, 47, lz, lx + 1, 50, lz + 1, paleBronze);
    // White-blossom petal upper hood (`y = 45..46`)
    g.box(lx - 1, 45, lz - 1, lx + 2, 46, lz + 2, whiteBlossom);
    // Warm golden-emerald stamen lantern core (`emissive_glow` 3x4x3, `y = 41..44`)
    g.box(lx - 1, 41, lz - 1, lx + 1, 44, lz + 1, 0xffe484, 'emissive_glow');
    // Pale-bronze sepal base cup (`y = 39..40`)
    g.box(lx - 1, 39, lz - 1, lx + 2, 40, lz + 2, paleBronze);
  }

  // 8. Fixed Support Brackets for Kinetic Nodes & Linen Banners (`clothParts`)
  g.box(7, 39, 76, 14, 41, 78, heartwood);
  g.box(107, 44, 76, 109, 50, 80, paleBronze);
  for (const bx of [22, 42, 86, 102]) {
    g.box(bx, 45, 76, bx + 1, 48, 82, birchBark);
  }

  // Align all overlays, waterLayout v2, and kinetic pivots to exact occupied bounds midpoint
  const { cx, cz, minY } = measureOccupied(g);
  const toX = (vx) => r4((vx - cx) * VS);
  const toY = (vy) => r4((vy - minY) * VS);
  const toZ = (vz) => r4((vz - cz) * VS);

  const glassPanes = Object.freeze(
    glassRecords.map((rec, idx) =>
      Object.freeze({
        id: `herb_stall_glass_${idx + 1}`,
        position: Object.freeze([toX(rec.x), toY(rec.y), toZ(rec.z)]),
        size: Object.freeze([r4(rec.w), r4(rec.h)]),
        rotation: Object.freeze([0, rec.axis === 'x' ? r4(Math.PI * 0.5) : 0, 0]),
        tint: 0xdff2e4,
        opacity: 0.4,
      })
    )
  );

  // 4 Emerald & Ivory Botanical Linen Banners (`clothParts`, pin: 'top')
  const clothSpecs = [
    { id: 'herb_banner_west_outer', x: 22.5, y: 45, z: 82.2, w: 0.48, h: 1.02, tint: 0x2f683a, phase: 0.0 },
    { id: 'herb_banner_west_inner', x: 42.5, y: 45, z: 82.2, w: 0.48, h: 1.02, tint: 0xe8e2d0, phase: 0.7 },
    { id: 'herb_banner_east_inner', x: 86.5, y: 45, z: 82.2, w: 0.48, h: 1.02, tint: 0xe8e2d0, phase: 1.4 },
    { id: 'herb_banner_east_outer', x: 102.5, y: 45, z: 82.2, w: 0.48, h: 1.02, tint: 0x2f683a, phase: 2.1 },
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

  // Strict v2 waterLayout inside the dry-carved herb-rinsing dew basin
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'forecourt_herb_dew_pool',
        outlineXZ: Object.freeze([
          Object.freeze([toX(95.5), toZ(85.5)]),
          Object.freeze([toX(113.5), toZ(85.5)]),
          Object.freeze([toX(113.5), toZ(91.5)]),
          Object.freeze([toX(95.5), toZ(91.5)]),
        ]),
        bottomY: toY(7),
        levelY: toY(11.8),
        rimY: toY(13),
        waveM: 0.02,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'dew_leaf_spout_pour',
        kind: 'pour',
        source: Object.freeze([toX(104.5), toY(15), toZ(86)]),
        receiver: 'forecourt_herb_dew_pool',
        landingXZ: Object.freeze([toX(104.5), toZ(87.5)]),
        widthM: 0.12,
      }),
    ]),
  });

  // 9. Build 3 Real Separable Kinetic Sub-Meshes (`localMinY === 0`, zero double-offset)
  // Sub-mesh A: Hanging Carved Birch & Leaf Herbalist Signboard
  const signGrid = new VoxelCraftGrid(10, 12, 4, { voxelSizeMeters: VS });
  signGrid.box(4, 10, 1, 5, 11, 2, paleBronze);
  signGrid.box(1, 2, 1, 8, 9, 2, birchLight);
  signGrid.box(2, 3, 0, 7, 8, 3, ivyBright);
  signGrid.box(4, 5, 0, 5, 6, 3, whiteBlossom);
  signGrid.box(3, 0, 1, 6, 1, 2, paleBronze);
  const signPivot = Object.freeze([toX(9.5), toY(27), toZ(77)]);

  // Sub-mesh B: Suspended Fragrant Mint & Blossom Drying Hoop above West Counter
  const rackGrid = new VoxelCraftGrid(12, 11, 12, { voxelSizeMeters: VS });
  rackGrid.box(5, 7, 5, 6, 10, 6, heartwood);
  rackGrid.box(1, 6, 1, 10, 7, 10, birchBark);
  rackGrid.clearBox(3, 6, 3, 8, 7, 8);
  for (const [hx, hz] of [[2, 2], [8, 2], [2, 8], [8, 8]]) {
    rackGrid.box(hx, 1, hz, hx + 1, 5, hz + 1, ivyBright);
    rackGrid.box(hx, 0, hz, hx + 1, 1, hz + 1, whiteBlossom);
  }
  const rackPivot = Object.freeze([toX(32), toY(27), toZ(66)]);

  // Sub-mesh C: Silver-Bronze Leaf Wind-Chime beneath East Front Eave
  const chimeGrid = new VoxelCraftGrid(8, 11, 8, { voxelSizeMeters: VS });
  chimeGrid.box(3, 9, 3, 4, 10, 4, paleBronze);
  chimeGrid.box(1, 7, 1, 6, 8, 6, birchLight);
  for (const [cx0, cz0, cy0] of [[1, 1, 0], [5, 1, 1], [1, 5, 2], [5, 5, 0]]) {
    chimeGrid.box(cx0, cy0, cz0, cx0 + 1, 6, cz0 + 1, paleBronze);
  }
  const chimePivot = Object.freeze([toX(108), toY(33), toZ(79)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: signPivot }),
    Object.freeze({ ...kineticParts[1], pivot: rackPivot }),
    Object.freeze({ ...kineticParts[2], pivot: chimePivot }),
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
  const rackNode = buildKineticSubNode(RACK_NODE, rackGrid, rackPivot, lodLevel);
  const chimeNode = buildKineticSubNode(CHIME_NODE, chimeGrid, chimePivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    signNode,
    rackNode,
    chimeNode,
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
