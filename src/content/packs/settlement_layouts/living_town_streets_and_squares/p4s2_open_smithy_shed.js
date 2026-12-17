/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/p4s2_open_smithy_shed.js
 * Phase 4 P4S2 Standalone Architectural Module:
 * `c8_str_open_smithy_shed` - 铁匠露天棚 (Open-Veranda Blacksmith Forge Shed).
 *
 * Upgraded street artisan-lane open-veranda blacksmith shed featuring:
 *  1. Ground-flush cobblestone street skirt (`y = 0..1`, `groundOffsetY = 0`),
 *     raised rough-stone work plinth (`0.5m`) with +Z stepped entry apron, and
 *     external West timber-curbed charcoal bunker with hinged weather lid.
 *  2. Six mortised dark-oak columns on stone drum bases carrying an overhanging
 *     grey-slate gable roof, buttressed North bluestone rear wall and East tool
 *     bay with iron-barred recessed windows (`glassPanes`), plus South spark-guard
 *     canvas valances and guild banners (`clothParts`).
 *  3. Red-brick and ashlar forge hearth with bright glowing ember bed (`emissive_glow`),
 *     smithy crest rune (`emissive_rune`), tall corbelled red-brick chimney stack,
 *     horned anvil on iron-bound oak stump, and a dry-masonry cut-stone quenching
 *     trough with ZERO baked water voxels (water surface strictly in `waterLayout` v2).
 *  4. Four local-space kinetic mechanisms (`kineticParts`, zero double-offset):
 *     oscillating forge bellows arm, swinging wrought-iron anvil signboard,
 *     hinged charcoal bunker lid, and swaying front veranda storm lantern.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_str_open_smithy_shed';

const VS = 0.1;
const DIM_X = 112;
const DIM_Y = 96;
const DIM_Z = 88;

const OCC_MIN_X = 4;
const OCC_MAX_X = 107;
const OCC_MIN_Z = 4;
const OCC_MAX_Z = 83;

const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) / 2; // 56.0
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) / 2; // 44.0
const CX = 56;

function toLocalX(vx) {
  return Number(((vx - CENTER_X) * VS).toFixed(3));
}
function toLocalY(vy) {
  return Number((vy * VS).toFixed(3));
}
function toLocalZ(vz) {
  return Number(((vz - CENTER_Z) * VS).toFixed(3));
}

// ---- Evaluated integer paint functions ----
const P_BLUESTONE = paint('ashlar', 0x67707b);
const P_BLUESTONE_DK = paint('ashlar', 0x484f58);
const P_BLUESTONE_LT = paint('ashlar', 0x89929e);
const P_LIMESTONE = paint('ashlar', 0xc9c0ae);
const P_EARTH_DECK = paint('ashlar', 0x766c5f);
const P_BRICK = paint('ashlar', 0x9c4534);
const P_BRICK_DK = paint('ashlar', 0x753225);
const P_BRICK_LT = paint('ashlar', 0xb85946);
const P_SLATE_DK = paint('tile', 0x35404c);
const P_SLATE = paint('tile', 0x4b5968);
const P_OAK_DK = paint('timber', 0x47301e);
const P_OAK = paint('timber', 0x6b4a2e);
const P_OAK_LT = paint('timber', 0x8f6742);
const P_LEATHER = paint('silk', 0x6e3a24);
const P_COAL = paint('ashlar', 0x22252a);
const P_IRON_DK = paint('metal', 0x2a2f36);
const P_IRON = paint('metal', 0x4d5560);
const P_BRONZE = paint('metal', 0xb28436);
const P_BRONZE_BR = paint('metal', 0xdea949);
const P_FORGE_GLOW = paint('metal', 0xff781f);
const P_LANTERN_GLOW = paint('metal', 0xffd578);
const P_RUNE_GLOW = paint('metal', 0x5cd8ff);

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 810,
  name: '铁匠露天棚',
  nameEn: 'Open-Veranda Blacksmith Forge Shed',
  lore: '半敞木棚下红砖锻炉火苗正旺，配连动皮风箱、带角钢砧与干砌石质淬火槽，外廊悬铁砧招牌与防火星帆布帘，檐下风灯入夜长明。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'open_smithy_shed',
  stories: 1,
  voxelSizeMeters: VS,
  doorClearWidthM: 1.8,
  minY: 0,
  groundOffsetY: 0,
  tags: Object.freeze(['town_street', 'artisan_lane', 'blacksmith_shed', 'anvil_forge']),
  scene: Object.freeze({
    districtRole: 'artisan_lane',
    peakHours: '07:00-17:30',
    ambientNpcRoles: Object.freeze(['blacksmith', 'bellows_apprentice', 'waiting_farmer']),
    acousticMoodTag: 'anvil_hammer_sparks',
  }),
});

export const facadePlan = Object.freeze({
  a: 12,
  b: 98,
  c: 12,
  d: 72,
  mid: CX,
  grade: 5,
  plate: 42,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  storyHeightsMeters: Object.freeze([3.7]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0.5,
    z: toLocalZ(72),
    widthMeters: 4.4,
    heightMeters: 3.5,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'open_veranda_smithy_floor',
      name: '露天铁匠棚锻造与淬火工区',
      story: 1,
      floorY: 0.5,
      ceilingY: 4.2,
      bounds: Object.freeze({ minX: -4.0, maxX: 4.0, minZ: -2.8, maxZ: 2.6 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: dry-masonry stone quench trough, ZERO baked water voxels) ----
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'smithy_quench_trough',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(78), toLocalZ(46)]),
        Object.freeze([toLocalX(86), toLocalZ(46)]),
        Object.freeze([toLocalX(86), toLocalZ(56)]),
        Object.freeze([toLocalX(78), toLocalZ(56)]),
      ]),
      bottomY: toLocalY(7),
      levelY: toLocalY(12.2),
      rimY: toLocalY(14),
      waveM: 0.014,
    }),
  ]),
  flows: Object.freeze([]),
});

// ---- Glass Panes (4 iron-barred rear and east ventilation windows) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(62), toLocalY(24), toLocalZ(14.5)]), size: Object.freeze([1.0, 1.0]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xcfe2f0, opacity: 0.42 }),
  Object.freeze({ position: Object.freeze([toLocalX(82), toLocalY(24), toLocalZ(14.5)]), size: Object.freeze([1.0, 1.0]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xcfe2f0, opacity: 0.42 }),
  Object.freeze({ position: Object.freeze([toLocalX(96.5), toLocalY(24), toLocalZ(26)]), size: Object.freeze([1.0, 1.0]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xcfe2f0, opacity: 0.42 }),
  Object.freeze({ position: Object.freeze([toLocalX(96.5), toLocalY(24), toLocalZ(38)]), size: Object.freeze([1.0, 1.0]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xcfe2f0, opacity: 0.42 }),
]);

// ---- Cloth Parts (4 spark-guard canvas eaves & artisan lane banners) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(36), toLocalY(38), toLocalZ(72.5)]), size: Object.freeze([2.8, 0.7]), rotation: Object.freeze([0, 0, 0]), tint: 0xa6462b, pin: 'top', amplitude: 0.05, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(76), toLocalY(38), toLocalZ(72.5)]), size: Object.freeze([2.8, 0.7]), rotation: Object.freeze([0, 0, 0]), tint: 0xa6462b, pin: 'top', amplitude: 0.05, phase: 1.4 }),
  Object.freeze({ position: Object.freeze([toLocalX(16), toLocalY(26), toLocalZ(70.5)]), size: Object.freeze([0.55, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0x3b4d63, pin: 'top', amplitude: 0.07, phase: 2.8 }),
  Object.freeze({ position: Object.freeze([toLocalX(94), toLocalY(26), toLocalZ(70.5)]), size: Object.freeze([0.55, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0x3b4d63, pin: 'top', amplitude: 0.07, phase: 4.2 }),
]);

// ---- Kinetic Parts (4 local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'forge_bellows_arm',
    node: 'forge_bellows_arm',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(46), toLocalY(18), toLocalZ(28)]),
    position: Object.freeze([toLocalX(46), toLocalY(18), toLocalZ(28)]),
    rangeRad: 0.28,
    speed: 1.8,
  }),
  Object.freeze({
    id: 'anvil_signboard',
    node: 'anvil_signboard',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(16), toLocalY(38), toLocalZ(74)]),
    position: Object.freeze([toLocalX(16), toLocalY(38), toLocalZ(74)]),
    rangeRad: 0.22,
    speed: 1.3,
  }),
  Object.freeze({
    id: 'coal_bunker_lid',
    node: 'coal_bunker_lid',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(14), toLocalY(11), toLocalZ(35)]),
    position: Object.freeze([toLocalX(14), toLocalY(11), toLocalZ(35)]),
    rangeRad: 1.25,
    speed: 1.4,
  }),
  Object.freeze({
    id: 'veranda_lantern_center',
    node: 'veranda_lantern_center',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(56), toLocalY(41), toLocalZ(68)]),
    position: Object.freeze([toLocalX(56), toLocalY(41), toLocalZ(68)]),
    rangeRad: 0.16,
    speed: 1.5,
  }),
]);

// ---- Furnishing Meta & Interaction Sockets (paired with atomicSpec v1) ----
function makeSocket(id, ax, ay, az, cx, cy, cz, ex, ey, ez, part) {
  const rec = {
    id,
    approachLocal: Object.freeze({ position: Object.freeze({ x: ax, y: ay, z: az }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: cx, y: cy, z: cz }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: ex, y: ey, z: ez }) }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    makeSocket('sock_smithy_front_entry', toLocalX(56), toLocalY(2), toLocalZ(78), toLocalX(56), toLocalY(5), toLocalZ(70), toLocalX(56), toLocalY(2), toLocalZ(80)),
    makeSocket('sock_coal_bunker', toLocalX(4), toLocalY(2), toLocalZ(35), toLocalX(8), toLocalY(2), toLocalZ(35), toLocalX(4), toLocalY(2), toLocalZ(38), 'coal_bunker_lid'),
    makeSocket('sock_quench_trough', toLocalX(72), toLocalY(5), toLocalZ(51), toLocalX(76), toLocalY(5), toLocalZ(51), toLocalX(70), toLocalY(5), toLocalZ(51)),
    makeSocket('sock_anvil_station', toLocalX(59), toLocalY(5), toLocalZ(56), toLocalX(59), toLocalY(5), toLocalZ(51), toLocalX(59), toLocalY(5), toLocalZ(58)),
    makeSocket('sock_waiting_bench', toLocalX(32), toLocalY(5), toLocalZ(66), toLocalX(32), toLocalY(5), toLocalZ(62), toLocalX(32), toLocalY(5), toLocalZ(68)),
    makeSocket('sock_forge_hearth', toLocalX(35), toLocalY(5), toLocalZ(42), toLocalX(35), toLocalY(5), toLocalZ(37), toLocalX(35), toLocalY(5), toLocalZ(44)),
  ]),
});

// ---- Atomic Spec v1 ----
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_smithy_entry',
      kind: 'door',
      socket: 'sock_smithy_front_entry',
      at: Object.freeze([toLocalX(56), toLocalY(14), toLocalZ(72)]),
    }),
    Object.freeze({
      id: 'port_coal_bunker_ctrl',
      kind: 'control',
      socket: 'sock_coal_bunker',
      node: 'coal_bunker_lid',
      at: Object.freeze([toLocalX(10), toLocalY(11), toLocalZ(35)]),
    }),
    Object.freeze({
      id: 'port_quench_water',
      kind: 'water',
      socket: 'sock_quench_trough',
      at: Object.freeze([toLocalX(82), toLocalY(12.2), toLocalZ(51)]),
    }),
    Object.freeze({
      id: 'port_anvil_counter',
      kind: 'counter',
      socket: 'sock_anvil_station',
      at: Object.freeze([toLocalX(59), toLocalY(14), toLocalZ(47)]),
    }),
    Object.freeze({
      id: 'port_waiting_seat',
      kind: 'seat',
      socket: 'sock_waiting_bench',
      at: Object.freeze([toLocalX(32), toLocalY(9), toLocalZ(61)]),
    }),
    Object.freeze({
      id: 'port_forge_light',
      kind: 'light',
      socket: 'sock_forge_hearth',
      at: Object.freeze([toLocalX(35), toLocalY(14), toLocalZ(28)]),
    }),
  ]),
});

// ---- Per-triangle outward winding normalization ----
function fixInvertedWinding(node) {
  if (!node) return;
  const bufs = Array.isArray(node.buffers) ? node.buffers : (node.geometry?.positions ? [node.geometry] : []);
  for (const b of bufs) {
    const pos = b?.positions;
    const nrm = b?.normals;
    const idx = b?.indices;
    if (!pos || !nrm || !idx || idx.length < 3) continue;
    for (let t = 0; t < idx.length; t += 3) {
      const i0 = idx[t] * 3;
      const i1 = idx[t + 1] * 3;
      const i2 = idx[t + 2] * 3;
      const ax = pos[i1] - pos[i0];
      const ay = pos[i1 + 1] - pos[i0 + 1];
      const az = pos[i1 + 2] - pos[i0 + 2];
      const bx = pos[i2] - pos[i0];
      const by = pos[i2 + 1] - pos[i0 + 1];
      const bz = pos[i2 + 2] - pos[i0 + 2];
      const cx = ay * bz - az * by;
      const cy = az * bx - ax * bz;
      const cz = ax * by - ay * bx;
      const dot = cx * nrm[i0] + cy * nrm[i0 + 1] + cz * nrm[i0 + 2];
      if (dot < 0) {
        const tmp = idx[t + 1];
        idx[t + 1] = idx[t + 2];
        idx[t + 2] = tmp;
      }
    }
  }
  const kids = Array.isArray(node.children) ? node.children : [];
  for (const ch of kids) fixInvertedWinding(ch);
}

// Note: VoxelCraftGrid.meshWithBakedAO centers occupied X/Z around 0 and sets minY = 0.
function meshLocalGrid(subGrid, lodStep, offsetX, offsetY, offsetZ) {
  const res = subGrid.meshWithBakedAO({ lodStep });
  const bufs = Array.isArray(res) ? res : (res?.buffers || []);
  for (const b of bufs) {
    if (b && b.materialKey) b.name = b.materialKey;
    const pos = b?.positions;
    if (!pos) continue;
    if (offsetX !== 0 || offsetY !== 0 || offsetZ !== 0) {
      for (let i = 0; i < pos.length; i += 3) {
        pos[i] += offsetX;
        pos[i + 1] += offsetY;
        pos[i + 2] += offsetZ;
      }
    }
  }
  return bufs;
}

// ---- Local-space kinetic child meshes (ZERO double-offset!) ----
function buildForgeBellowsArmBuffers(lodStep) {
  // Pivoted at local x = 0 (tuyere side); extends +1.2m in +X
  const sg = new VoxelCraftGrid(14, 7, 10, { voxelSizeMeters: VS });
  sg.box(1, 0, 2, 10, 4, 7, P_LEATHER, 'stone_masonry');
  sg.box(1, 4, 1, 11, 5, 8, P_OAK, 'wood_planks');
  sg.box(11, 4, 4, 13, 5, 5, P_OAK_LT, 'wood_planks');
  sg.box(1, 1, 4, 2, 3, 5, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0.6, -0.2, 0);
}

function buildAnvilSignboardBuffers(lodStep) {
  // Hanging wrought-iron anvil signboard suspended from y = 0 down to -0.8m
  const sg = new VoxelCraftGrid(10, 9, 3, { voxelSizeMeters: VS });
  sg.box(2, 6, 1, 2, 8, 1, P_IRON_DK, 'forged_metal');
  sg.box(7, 6, 1, 7, 8, 1, P_IRON_DK, 'forged_metal');
  sg.box(1, 1, 1, 8, 6, 1, P_OAK_DK, 'wood_planks');
  sg.box(2, 3, 0, 7, 4, 2, P_BRONZE_BR, 'forged_metal');
  sg.box(3, 2, 0, 6, 2, 2, P_BRONZE, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.8, 0);
}

function buildCoalBunkerLidBuffers(lodStep) {
  // Hinged at local x = 0 (wall side); extends -0.8m in -X
  const sg = new VoxelCraftGrid(10, 3, 18, { voxelSizeMeters: VS });
  sg.box(1, 0, 1, 8, 1, 16, P_OAK, 'wood_planks');
  sg.box(1, 1, 3, 8, 2, 4, P_IRON_DK, 'forged_metal');
  sg.box(1, 1, 13, 8, 2, 14, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, -0.4, 0, 0);
}

function buildVerandaLanternBuffers(lodStep) {
  const sg = new VoxelCraftGrid(6, 9, 6, { voxelSizeMeters: VS });
  sg.box(2, 6, 2, 3, 8, 3, P_IRON_DK, 'forged_metal');
  sg.box(1, 5, 1, 4, 5, 4, P_BRONZE, 'forged_metal');
  sg.box(2, 2, 2, 3, 4, 3, P_LANTERN_GLOW, 'emissive_glow');
  sg.box(1, 1, 1, 4, 1, 4, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.8, 0);
}

function attachKineticChildren(handle, isLod1) {
  const lodStep = isLod1 ? 2 : 1;
  if (!handle?.object3D) return;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(
    {
      name: 'forge_bellows_arm',
      isBone: true,
      position: [toLocalX(46), toLocalY(18), toLocalZ(28)],
      pivot: [toLocalX(46), toLocalY(18), toLocalZ(28)],
      rotation: [0, 0, 0],
      buffers: buildForgeBellowsArmBuffers(lodStep),
    },
    {
      name: 'anvil_signboard',
      isBone: true,
      position: [toLocalX(16), toLocalY(38), toLocalZ(74)],
      pivot: [toLocalX(16), toLocalY(38), toLocalZ(74)],
      rotation: [0, 0, 0],
      buffers: buildAnvilSignboardBuffers(lodStep),
    },
    {
      name: 'coal_bunker_lid',
      isBone: true,
      position: [toLocalX(14), toLocalY(11), toLocalZ(35)],
      pivot: [toLocalX(14), toLocalY(11), toLocalZ(35)],
      rotation: [0, 0, 0],
      buffers: buildCoalBunkerLidBuffers(lodStep),
    },
    {
      name: 'veranda_lantern_center',
      isBone: true,
      position: [toLocalX(56), toLocalY(41), toLocalZ(68)],
      pivot: [toLocalX(56), toLocalY(41), toLocalZ(68)],
      rotation: [0, 0, 0],
      buffers: buildVerandaLanternBuffers(lodStep),
    },
  );
}

// ---- Main voxel sculpting ----
function sculptOpenSmithyShed(g) {
  // 1. Ground-flush Cobblestone Street Skirt (y = 0..1, exact x=4..107, z=4..83)
  for (let x = OCC_MIN_X; x <= OCC_MAX_X; x++) {
    for (let z = OCC_MIN_Z; z <= OCC_MAX_Z; z++) {
      const isBorder = x <= OCC_MIN_X + 2 || x >= OCC_MAX_X - 2 || z <= OCC_MIN_Z + 2 || z >= OCC_MAX_Z - 2;
      let fn = P_BLUESTONE;
      if (isBorder) fn = P_BLUESTONE_DK;
      else if (((Math.floor(x / 4) + Math.floor(z / 4)) & 1) === 0) fn = P_BLUESTONE_LT;
      g.set(x, 0, z, fn(x, 0, z), 'stone_masonry');
      g.set(x, 1, z, fn(x, 1, z), 'stone_masonry');
    }
  }

  // 2. Raised Rough-Stone & Packed-Earth Smithy Work Plinth (x = 12..98, z = 12..72, y = 2..5)
  for (let x = 12; x <= 98; x++) {
    for (let z = 12; z <= 72; z++) {
      for (let y = 2; y <= 5; y++) {
        const isEdge = x <= 14 || x >= 96 || z <= 14 || z >= 70;
        const fn = y === 5 && !isEdge ? P_EARTH_DECK : (isEdge ? P_BLUESTONE_DK : P_BLUESTONE);
        g.set(x, y, z, fn(x, y, z), 'stone_masonry');
      }
    }
  }
  // Front (+Z) Stepped Stone Entry Apron (x = 34..78, z = 73..76)
  for (let s = 0; s < 4; s++) {
    g.box(34, 2, 73 + s, 78, 5 - s, 73 + s, P_LIMESTONE, 'stone_masonry');
  }

  // External West Timber-Curbed Charcoal Bunker (x = 6..14, z = 26..44, y = 2..11)
  g.box(6, 2, 26, 14, 10, 44, P_OAK_DK, 'wood_planks');
  g.box(7, 8, 27, 13, 10, 43, P_COAL, 'stone_masonry');

  // 3. Six Mortised Dark-Oak Columns, North Buttressed Bluestone Wall & East Tool Bay (y = 6..42)
  for (const colX of [16, 56, 94]) {
    for (const colZ of [16, 68]) {
      g.box(colX - 2, 6, colZ - 2, colX + 2, 9, colZ + 2, P_LIMESTONE, 'stone_masonry');
      g.box(colX - 1, 10, colZ - 1, colX + 1, 42, colZ + 1, P_OAK_DK, 'wood_planks');
      // Heavy timber knee-braces near top
      g.box(colX - 3, 38, colZ - 1, colX + 3, 40, colZ + 1, P_OAK, 'wood_planks');
      g.box(colX - 1, 38, colZ - 3, colX + 1, 40, colZ + 3, P_OAK, 'wood_planks');
    }
  }
  // Twin glowing forge-shed lanterns on front columns (x = 16, 94, z = 70, 2x3x2 emissive_glow)
  for (const lx of [15, 94]) {
    g.box(lx, 26, 70, lx + 1, 28, 71, P_LANTERN_GLOW, 'emissive_glow');
    g.box(lx, 29, 69, lx + 1, 29, 71, P_IRON_DK, 'forged_metal');
  }
  // Wrought-iron hanging bracket for anvil signboard at front-west column (x = 16, y = 39, z = 70..75)
  g.box(15, 39, 69, 17, 40, 75, P_IRON_DK, 'forged_metal');

  // Buttressed North (-Z) Bluestone Rear Wall (x = 14..96, z = 14..16, y = 6..42)
  g.box(14, 6, 14, 96, 42, 16, P_BLUESTONE, 'stone_masonry');
  for (const bx of [16, 56, 94]) {
    g.box(bx - 2, 2, 11, bx + 2, 24, 14, P_BLUESTONE_DK, 'stone_masonry');
    g.box(bx - 2, 25, 12, bx + 2, 36, 14, P_LIMESTONE, 'stone_masonry');
  }
  // Carve 2 North rear iron-barred ventilation windows (x = 62, 82, y = 19..28)
  for (const wx of [62, 82]) {
    for (let x = wx - 4; x <= wx + 4; x++) {
      for (let y = 19; y <= 28; y++) {
        g.clear(x, y, 14);
        g.clear(x, y, 15);
        g.clear(x, y, 16);
      }
    }
    g.box(wx - 5, 18, 13, wx + 5, 18, 17, P_LIMESTONE, 'stone_masonry');
    g.box(wx - 5, 29, 13, wx + 5, 29, 17, P_OAK_DK, 'wood_planks');
    g.box(wx, 19, 15, wx, 28, 15, P_IRON_DK, 'forged_metal');
  }

  // West (-X) Dwarf Stone Wall & Tool Rack (x = 14..16, z = 16..68, y = 6..19)
  g.box(14, 6, 16, 16, 18, 68, P_BLUESTONE, 'stone_masonry');
  g.box(14, 19, 16, 16, 20, 68, P_LIMESTONE, 'stone_masonry');
  // East (+X) Half-Wall Tool Storage Enclosure (x = 94..96, z = 16..46, y = 6..42)
  g.box(94, 6, 16, 96, 42, 46, P_BLUESTONE, 'stone_masonry');
  for (const wz of [26, 38]) {
    for (let z = wz - 4; z <= wz + 4; z++) {
      for (let y = 19; y <= 28; y++) {
        g.clear(94, y, z);
        g.clear(95, y, z);
        g.clear(96, y, z);
      }
    }
    g.box(93, 18, wz - 5, 97, 18, wz + 5, P_LIMESTONE, 'stone_masonry');
    g.box(93, 29, wz - 5, 97, 29, wz + 5, P_OAK_DK, 'wood_planks');
  }

  // Upper Perimeter Timber Ring Beams (y = 40..42)
  g.box(14, 40, 67, 96, 42, 69, P_OAK_DK, 'wood_planks');
  g.box(14, 40, 15, 96, 42, 17, P_OAK_DK, 'wood_planks');
  g.box(14, 40, 15, 16, 42, 69, P_OAK_DK, 'wood_planks');
  g.box(94, 40, 15, 96, 42, 69, P_OAK_DK, 'wood_planks');

  // 4. Red-Brick & Ashlar Forge Hearth, Glowing Ember Bed & Tall Corbelled Chimney (x = 24..46, z = 18..36, y = 6..86)
  g.box(24, 6, 18, 46, 15, 36, P_BRICK_DK, 'stone_masonry');
  // Arched coal storage recess under hearth front
  for (let x = 31; x <= 39; x++) {
    for (let y = 6; y <= 11; y++) {
      g.clear(x, y, 34);
      g.clear(x, y, 35);
      g.clear(x, y, 36);
    }
  }
  g.box(32, 6, 32, 38, 8, 34, P_COAL, 'stone_masonry');
  // Glowing red-hot forge ember bed (7x3x6 emissive_glow)
  g.box(31, 15, 25, 39, 17, 32, P_FORGE_GLOW, 'emissive_glow');
  // Rear & side firebox masonry cheeks + tapered brick hood (y = 16..44)
  g.box(24, 16, 18, 46, 26, 22, P_BRICK, 'stone_masonry');
  g.box(24, 16, 22, 28, 26, 35, P_BRICK, 'stone_masonry');
  g.box(42, 16, 22, 46, 26, 35, P_BRICK, 'stone_masonry');
  for (let dy = 0; dy <= 16; dy++) {
    const padX = Math.round(dy * 0.35);
    const padZ = Math.round(dy * 0.25);
    g.box(24 + padX, 26 + dy, 18 + Math.floor(padZ * 0.5), 46 - padX, 26 + dy, 36 - padZ, (dy & 1) === 0 ? P_BRICK : P_BRICK_LT, 'stone_masonry');
  }
  // Glowing smithy guild rune crest on front of forge hood (2x2x2 emissive_rune)
  g.box(34, 29, 35, 35, 30, 36, P_RUNE_GLOW, 'emissive_rune');
  // Tall corbelled red-brick chimney stack rising cleanly above roof (y = 43..86)
  g.box(30, 43, 21, 40, 82, 31, P_BRICK, 'stone_masonry');
  g.box(29, 83, 20, 41, 86, 32, P_LIMESTONE, 'stone_masonry');
  // Hollow chimney top flue
  for (let y = 80; y <= 86; y++) {
    g.box(33, y, 24, 37, y, 28, P_COAL, 'stone_masonry');
    g.clear(34, y, 25);
    g.clear(35, y, 25);
    g.clear(36, y, 25);
    g.clear(34, y, 26);
    g.clear(35, y, 26);
    g.clear(36, y, 26);
    g.clear(34, y, 27);
    g.clear(35, y, 27);
    g.clear(36, y, 27);
  }
  // Stationary timber bellows trestle stand beside forge hearth supporting forge_bellows_arm
  g.box(46, 6, 24, 56, 16, 32, P_OAK_DK, 'wood_planks');

  // 5. Horned Anvil on Oak Stump, Waiting Bench & Dry-Masonry Cut-Stone Quenching Trough (ZERO baked water voxels)
  g.box(56, 6, 44, 62, 12, 50, P_OAK_DK, 'wood_planks');
  g.box(56, 8, 44, 62, 9, 50, P_IRON_DK, 'forged_metal');
  g.box(55, 13, 45, 63, 15, 49, P_IRON, 'forged_metal');
  g.box(53, 14, 46, 55, 15, 48, P_IRON_DK, 'forged_metal');
  // Farmer waiting bench on front-west veranda
  g.box(24, 6, 60, 40, 9, 63, P_OAK, 'wood_planks');

  // Dry-Masonry Cut-Stone Quenching Trough (x = 76..88, z = 44..58, y = 6..14, DRY CAVITY ONLY — NO BAKED WATER VOXELS!)
  g.box(76, 6, 44, 88, 14, 58, P_BLUESTONE_LT, 'stone_masonry');
  g.box(76, 14, 44, 88, 14, 58, P_LIMESTONE, 'stone_masonry');
  for (let x = 78; x <= 86; x++) {
    for (let z = 46; z <= 56; z++) {
      for (let y = 8; y <= 14; y++) {
        g.clear(x, y, z);
      }
      g.set(x, 7, z, P_BLUESTONE_DK(x, 7, z), 'stone_masonry');
    }
  }

  // 6. Overhanging Grey-Slate Tile Gable Roof (y = 42..62, ridge along z = 42)
  for (let dy = 0; dy <= 19; dy++) {
    const z0 = 10 + Math.round(dy * 1.65);
    const z1 = 74 - Math.round(dy * 1.65);
    if (z0 > z1) break;
    const fn = (dy & 1) === 0 ? P_SLATE_DK : P_SLATE;
    g.box(10, 42 + dy, z0, 102, 42 + dy, z0 + 2, fn, 'stone_masonry');
    g.box(10, 42 + dy, z1 - 2, 102, 42 + dy, z1, fn, 'stone_masonry');
    // Dark-oak bargeboards at West & East gables
    g.box(10, 42 + dy, z0, 11, 42 + dy, z0 + 2, P_OAK_DK, 'wood_planks');
    g.box(10, 42 + dy, z1 - 2, 11, 42 + dy, z1, P_OAK_DK, 'wood_planks');
    g.box(101, 42 + dy, z0, 102, 42 + dy, z0 + 2, P_OAK_DK, 'wood_planks');
    g.box(101, 42 + dy, z1 - 2, 102, 42 + dy, z1, P_OAK_DK, 'wood_planks');
    // Timber gable truss infill at x = 15 and x = 95
    g.box(15, 42 + dy, z0 + 2, 16, 42 + dy, z1 - 2, P_OAK, 'wood_planks');
    g.box(94, 42 + dy, z0 + 2, 95, 42 + dy, z1 - 2, P_OAK, 'wood_planks');
  }
  // Oak & bronze ridge cap (y = 61..62)
  g.box(9, 61, 41, 103, 62, 43, P_OAK_DK, 'wood_planks');
  g.box(54, 62, 41, 58, 63, 43, P_BRONZE, 'forged_metal');
}

// ---- Main build / buildVisual entrypoints ----
export function build(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  sculptOpenSmithyShed(g);

  // Mandatory P4S2 geometry inspection hook before finish/meshWithBakedAO
  effectiveCtx?.inspectGrid?.(g, 'root');

  const handle = finish(effectiveId, g, { ...effectiveCtx, lodLevel, inspectGrid: undefined }, {
    entryId: effectiveId,
    spec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    waterLayout,
    furnishingMeta,
    kineticParts,
    atomicSpec,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });

  attachKineticChildren(handle, isLod1);
  fixInvertedWinding(handle?.object3D);
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default Object.freeze({
  entryId,
  id: entryId,
  spec,
  facadePlan,
  interiorMeta,
  waterLayout,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  glassPanes,
  clothParts,
  build,
  buildVisual,
});
