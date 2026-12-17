/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_dragon_obsidian_ware_stall.js
 * Phase 4 S2 Mastercraft upgrade module for `pack_c6_homeland_spawns_villages`:
 * `c6_homeland_dragon_obsidian_ware_stall` (黑曜器摊 / Obsidian Blade and Crucible Stall).
 *
 * Volcanic Dragonkin market pavilion architecture:
 * - Solid grounded volcanic basalt plinth and cobble apron from y = 0 (`groundOffsetY = 0`),
 *   with stepped basalt approach stairs facing +Z.
 * - Faceted obsidian and basalt corner piers framed in gold-bronze trim, housing a walkable
 *   front display arcade (`obsidian_display_gallery`) and rear stock and ledger room
 *   (`obsidian_stock_vault`) linked by an arched interior doorway.
 * - Stepped basalt display counters stocked with obsidian blades, fire-resistant crucibles,
 *   sulfur flint pouches, and two glowing obsidian crystal cases (`emissive_rune` >= 3x3x3).
 * - Serrated obsidian-tile pitched roof with dragon-spine bronze ridge cresting, central front
 *   dragon-crest rune medallion (`emissive_rune`), four physically anchored angular ember
 *   lanterns (`emissive_glow` >= 3x4x3), 6 stone-framed glass windows (`glassPanes`), and
 *   4 fireproof crimson and obsidian-gold canvas awnings/banners (`clothParts`).
 * - Three separable kinetic sub-meshes (`localMinY === 0`, zero double-offset): hanging
 *   wrought-iron obsidian blade signboard, bronze assay balance scale, and dragon-tail ridge
 *   wind vane.
 */

import { archRing, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_homeland_dragon_obsidian_ware_stall';

const VS = 0.08; // 12.5 voxels/m
const W = 128; // 10.24m
const H = 96;  // 7.68m
const D = 104; // 8.32m

const CX = 64;
const CZ = 52;
const FLOOR_Y = 6;
const PLATE_Y = 48;
const SPLIT_Z = 44;

const SIGN_NODE = 'obsidian_blade_sign';
const SCALE_NODE = 'obsidian_scale_balance';
const VANE_NODE = 'obsidian_ridge_brazier_vane';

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
      id: 'obsidian_display_gallery',
      name: '黑曜器物陈列前廊',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: 18, x1: 110, y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: SPLIT_Z + 3, z1: 72 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'obsidian_stock_vault',
      name: '火山器物库房与账室',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: 18, x1: 110, y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: 20, z1: SPLIT_Z - 1 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_basalt_approach_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 46, x1: 82, y0: 0, y1: FLOOR_Y, z0: 76, z1: 88 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_stall_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(28 * VS),
      clearHeightMeters: r3(30 * VS),
      boundsVoxels: Object.freeze({ x0: 50, x1: 78, y0: FLOOR_Y + 1, y1: 37, z0: 72, z1: 78 }),
    }),
    Object.freeze({
      id: 'rear_vault_archway',
      face: 'interior',
      floor: 1,
      clearWidthMeters: r3(20 * VS),
      clearHeightMeters: r3(28 * VS),
      boundsVoxels: Object.freeze({ x0: 54, x1: 74, y0: FLOOR_Y + 1, y1: 35, z0: SPLIT_Z - 1, z1: SPLIT_Z + 3 }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_blade_sign_control',
    role: 'control',
    label: '拨动黑铁悬刃店招',
    approachLocal: Object.freeze({ position: staticPos(10, 2, 84) }),
    contactLocal: Object.freeze({ position: staticPos(10, 28, 78) }),
    exitLocal: Object.freeze({ position: staticPos(10, 2, 88) }),
  }),
  Object.freeze({
    id: 'sock_obsidian_ware_chest',
    role: 'storage',
    label: '开启黑曜器物铁匣',
    approachLocal: Object.freeze({ position: staticPos(34, FLOOR_Y, 34) }),
    contactLocal: Object.freeze({ position: staticPos(34, FLOOR_Y + 10, 25) }),
    exitLocal: Object.freeze({ position: staticPos(34, FLOOR_Y, 38) }),
  }),
  Object.freeze({
    id: 'sock_assay_price_slate',
    role: 'text',
    label: '查阅黑曜器物价目石碑',
    approachLocal: Object.freeze({ position: staticPos(42, FLOOR_Y, 84) }),
    contactLocal: Object.freeze({ position: staticPos(42, FLOOR_Y + 14, 77) }),
    exitLocal: Object.freeze({ position: staticPos(42, FLOOR_Y, 88) }),
  }),
  Object.freeze({
    id: 'sock_ember_lantern_switch',
    role: 'light',
    label: '拨旺檐角熔光铁灯',
    approachLocal: Object.freeze({ position: staticPos(18, FLOOR_Y, 82) }),
    contactLocal: Object.freeze({ position: staticPos(14, FLOOR_Y + 16, 78) }),
    exitLocal: Object.freeze({ position: staticPos(18, FLOOR_Y, 86) }),
  }),
  Object.freeze({
    id: 'sock_rune_crystal_case',
    role: 'clue',
    label: '查验黑曜晶匣火纹铭刻',
    approachLocal: Object.freeze({ position: staticPos(34, FLOOR_Y, 60) }),
    contactLocal: Object.freeze({ position: staticPos(30, FLOOR_Y + 13, 66) }),
    exitLocal: Object.freeze({ position: staticPos(38, FLOOR_Y, 58) }),
  }),
  Object.freeze({
    id: 'sock_scale_balance_control',
    role: 'control',
    label: '拨动青铜验矿天平',
    approachLocal: Object.freeze({ position: staticPos(94, FLOOR_Y, 60) }),
    contactLocal: Object.freeze({ position: staticPos(96, FLOOR_Y + 16, 66) }),
    exitLocal: Object.freeze({ position: staticPos(90, FLOOR_Y, 58) }),
  }),
  Object.freeze({
    id: 'sock_forge_brazier_warmth',
    role: 'light',
    label: '拨亮东侧余烬暖炉',
    approachLocal: Object.freeze({ position: staticPos(110, FLOOR_Y, 82) }),
    contactLocal: Object.freeze({ position: staticPos(114, FLOOR_Y + 16, 78) }),
    exitLocal: Object.freeze({ position: staticPos(110, FLOOR_Y, 86) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'homeland_market_stall',
  variantId: 'p4s2_dragon_obsidian_ware_stall',
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    label: '黑铁悬刃店招',
    mode: 'wind',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.16,
    speed: 1.45,
    phase: 0.0,
    pivot: staticVec3(10, 28, 77),
  }),
  Object.freeze({
    id: SCALE_NODE,
    node: SCALE_NODE,
    label: '青铜验矿天平',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.22,
    speed: 1.85,
    phase: 0.5,
    pivot: staticVec3(96, 26, 66),
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    label: '龙尾青铜屋脊风标',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.38,
    speed: 1.1,
    phase: 0.9,
    pivot: staticVec3(64, 82, 46),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_blade_sign_control',
      kind: 'control',
      socket: 'sock_blade_sign_control',
      node: SIGN_NODE,
      at: staticVec3(10, 28, 77),
    }),
    Object.freeze({
      id: 'port_obsidian_ware_chest',
      kind: 'storage',
      socket: 'sock_obsidian_ware_chest',
      at: staticVec3(34, FLOOR_Y + 10, 25),
      slots: 24,
      accepts: Object.freeze(['obsidian_blades', 'crucibles', 'sulfur_flint', 'volcanic_gems']),
    }),
    Object.freeze({
      id: 'port_assay_price_slate',
      kind: 'text',
      socket: 'sock_assay_price_slate',
      at: staticVec3(42, FLOOR_Y + 14, 77),
    }),
    Object.freeze({
      id: 'port_ember_lantern_switch',
      kind: 'light',
      socket: 'sock_ember_lantern_switch',
      at: staticVec3(14, FLOOR_Y + 16, 78),
    }),
    Object.freeze({
      id: 'port_rune_crystal_case',
      kind: 'clue',
      socket: 'sock_rune_crystal_case',
      at: staticVec3(30, FLOOR_Y + 13, 66),
    }),
    Object.freeze({
      id: 'port_scale_balance_control',
      kind: 'control',
      socket: 'sock_scale_balance_control',
      node: SCALE_NODE,
      at: staticVec3(96, 26, 66),
    }),
    Object.freeze({
      id: 'port_forge_brazier_warmth',
      kind: 'light',
      socket: 'sock_forge_brazier_warmth',
      at: staticVec3(114, FLOOR_Y + 16, 78),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '黑曜器摊',
  nameEn: 'Obsidian Blade and Crucible Stall',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  familyId: 'homeland_market_stall',
  variantId: 'p4s2_dragon_obsidian_ware_stall',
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
    roughness: 0.7,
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

  // VoxelV3SurfaceCraft procedural volcanic Dragonkin palette (16 distinct surfaces)
  const basaltBed = paint('ashlar', 0x26282e);
  const basaltDark = paint('ashlar', 0x343840);
  const basaltMid = paint('ashlar', 0x4b515c);
  const basaltTrim = paint('ashlar', 0x6b717c);
  const obsidianGloss = paint('glaze', 0x1a1624);
  const obsidianFacet = paint('glaze', 0x2d2440);
  const volcanicPlaster = paint('plaster', 0x8e7c6e);
  const emberPlaster = paint('plaster', 0x6b4b42);
  const charredOak = paint('timber', 0x3b261c);
  const ironwoodBeam = paint('timber', 0x5c3b28);
  const slateTile = paint('tile', 0x242834);
  const obsidianTile = paint('tile', 0x332b42);
  const forgedIron = paint('metal', 0x22262d);
  const dragonBronze = paint('metal', 0xc79238);
  const crimsonCanvas = paint('silk', 0x9e2420);
  const sulfurPouch = paint('silk', 0xc99c34);

  // 1. Grounded Volcanic Basalt Plinth & Stepped Forecourt (`y = 0..6`, solid to y = 0)
  g.box(4, 0, 4, W - 5, 1, D - 5, basaltBed);
  g.box(10, 2, 12, W - 11, 3, 80, basaltDark);
  g.box(12, 4, 14, W - 13, FLOOR_Y, 78, basaltMid);
  // Bronze-inlaid plinth coping border
  g.box(12, FLOOR_Y, 14, W - 13, FLOOR_Y, 15, basaltTrim);
  g.box(12, FLOOR_Y, 77, W - 13, FLOOR_Y, 78, basaltTrim);
  g.box(12, FLOOR_Y, 14, 13, FLOOR_Y, 78, basaltTrim);
  g.box(W - 14, FLOOR_Y, 14, W - 13, FLOOR_Y, 78, basaltTrim);

  // Stepped Basalt Front Approach Stairs (`x = 46..82, z = 78..88`)
  for (let s = 0; s < 3; s += 1) {
    const sy = FLOOR_Y - s * 2;
    g.box(46 - s * 2, 2, 79 + s * 3, 82 + s * 2, sy, 81 + s * 3, s === 0 ? basaltTrim : basaltMid);
  }
  // Flanking obsidian boundary bollards at stair corners
  for (const bx of [42, 84]) {
    g.box(bx, 2, 82, bx + 3, 12, 85, obsidianGloss);
    g.box(bx, 12, 82, bx + 3, 13, 85, dragonBronze);
  }

  // 2. Faceted Obsidian & Basalt Wall Shell (`x = 14..114, z = 16..76, y = 7..48`)
  // Rear North Wall (`z = 16..19`)
  g.box(14, FLOOR_Y + 1, 16, 114, 18, 19, basaltDark);
  g.box(14, 19, 16, 114, PLATE_Y - 2, 19, volcanicPlaster);
  // West Wall (`x = 14..17`)
  g.box(14, FLOOR_Y + 1, 16, 17, 18, 76, basaltDark);
  g.box(14, 19, 16, 17, PLATE_Y - 2, 76, volcanicPlaster);
  // East Wall (`x = 111..114`)
  g.box(111, FLOOR_Y + 1, 16, 114, 18, 76, basaltDark);
  g.box(111, 19, 16, 114, PLATE_Y - 2, 76, volcanicPlaster);
  // Interior Partition Wall separating Front Display Gallery & Rear Stock Vault (`z = 44..46`)
  g.box(14, FLOOR_Y + 1, SPLIT_Z, 114, 18, SPLIT_Z + 2, basaltDark);
  g.box(14, 19, SPLIT_Z, 114, PLATE_Y - 2, SPLIT_Z + 2, emberPlaster);
  // South Front Arcade Wall (`z = 73..76`) with wide open display bays & central portal
  g.box(14, FLOOR_Y + 1, 73, 114, 18, 76, basaltDark);
  g.box(14, 19, 73, 114, PLATE_Y - 2, 76, emberPlaster);

  // Faceted Obsidian Corner & Arcade Piers with Gold-Bronze Capital Bands
  for (const px of [14, 46, 79, 110]) {
    g.box(px, FLOOR_Y + 1, 73, px + 4, PLATE_Y, 77, obsidianGloss);
    g.box(px - 1, 18, 72, px + 5, 19, 77, dragonBronze);
    g.box(px - 1, PLATE_Y - 3, 72, px + 5, PLATE_Y - 1, 77, dragonBronze);
  }
  for (const px of [14, 46, 79, 110]) {
    g.box(px, FLOOR_Y + 1, 15, px + 4, PLATE_Y, 19, obsidianGloss);
    g.box(px - 1, PLATE_Y - 3, 15, px + 5, PLATE_Y - 1, 20, dragonBronze);
  }
  for (const pz of [16, 44, 73]) {
    g.box(13, FLOOR_Y + 1, pz, 17, PLATE_Y, pz + 4, obsidianFacet);
    g.box(111, FLOOR_Y + 1, pz, 115, PLATE_Y, pz + 4, obsidianFacet);
  }
  // Top forged-iron & charred-oak perimeter ring beam
  g.box(14, PLATE_Y - 2, 16, 114, PLATE_Y, 19, forgedIron);
  g.box(14, PLATE_Y - 2, 73, 114, PLATE_Y, 76, forgedIron);
  g.box(14, PLATE_Y - 2, 16, 17, PLATE_Y, 76, forgedIron);
  g.box(111, PLATE_Y - 2, 16, 114, PLATE_Y, 76, forgedIron);

  // Carve Central Front Portal (`x = 51..78, y = 7..37`) + projecting obsidian/bronze archRing
  g.clearBox(51, FLOOR_Y + 1, 72, 78, 36, 78);
  const frontStamp = wallFrame(g, 'front', 76);
  archRing(frontStamp, {
    center: 64,
    spring: 25,
    radius: 13,
    thickness: 2,
    depth: 2,
    stone: obsidianFacet,
    joint: basaltDark,
    key: dragonBronze,
  });
  // Carve Two Wide Front Display Counter Windows (`x = 20..44` & `x = 85..108`, `y = 19..38`)
  g.clearBox(20, 19, 72, 44, 38, 78);
  g.clearBox(85, 19, 72, 108, 38, 78);
  // Bronze window sills on display bays
  g.box(19, 17, 72, 45, 18, 78, dragonBronze);
  g.box(84, 17, 72, 109, 18, 78, dragonBronze);

  // Carve Interior Archway between Front Display Gallery & Rear Stock Vault (`x = 54..74, y = 7..35`)
  g.clearBox(54, FLOOR_Y + 1, SPLIT_Z - 1, 74, 35, SPLIT_Z + 3);
  g.box(53, 36, SPLIT_Z - 1, 75, 38, SPLIT_Z + 3, forgedIron);

  // 3. Six Stone-Framed Transparent Glass Windows (`glassPanes`) on West, East, and North Walls
  const glassRecords = [];
  // West wall windows (`z = 24..36`, `z = 54..66`)
  for (const [wz0, wz1] of [[24, 36], [54, 66]]) {
    g.clearBox(13, 21, wz0, 18, 35, wz1);
    g.box(13, 19, wz0 - 1, 17, 20, wz1 + 1, basaltTrim);
    g.box(13, 36, wz0 - 1, 17, 37, wz1 + 1, dragonBronze);
    g.box(15, 21, Math.floor((wz0 + wz1) / 2), 16, 35, Math.floor((wz0 + wz1) / 2), forgedIron);
    glassRecords.push({ axis: 'x', x: 15.5, y: 28.5, z: (wz0 + wz1 + 1) * 0.5, w: (wz1 - wz0 + 1) * VS, h: 15 * VS });
  }
  // East wall windows (`z = 24..36`, `z = 54..66`)
  for (const [wz0, wz1] of [[24, 36], [54, 66]]) {
    g.clearBox(110, 21, wz0, 115, 35, wz1);
    g.box(111, 19, wz0 - 1, 115, 20, wz1 + 1, basaltTrim);
    g.box(111, 36, wz0 - 1, 115, 37, wz1 + 1, dragonBronze);
    g.box(112, 21, Math.floor((wz0 + wz1) / 2), 113, 35, Math.floor((wz0 + wz1) / 2), forgedIron);
    glassRecords.push({ axis: 'x', x: 112.5, y: 28.5, z: (wz0 + wz1 + 1) * 0.5, w: (wz1 - wz0 + 1) * VS, h: 15 * VS });
  }
  // North rear windows (`x = 26..38`, `x = 90..102`)
  for (const [wx0, wx1] of [[26, 38], [90, 102]]) {
    g.clearBox(wx0, 21, 15, wx1, 35, 20);
    g.box(wx0 - 1, 19, 15, wx1 + 1, 20, 19, basaltTrim);
    g.box(wx0 - 1, 36, 15, wx1 + 1, 37, 19, dragonBronze);
    g.box(Math.floor((wx0 + wx1) / 2), 21, 17, Math.floor((wx0 + wx1) / 2), 35, 18, forgedIron);
    glassRecords.push({ axis: 'z', x: (wx0 + wx1 + 1) * 0.5, y: 28.5, z: 17.5, w: (wx1 - wx0 + 1) * VS, h: 15 * VS });
  }

  // 4. Stepped Obsidian Display Counters, Glowing Crystal Cases (`emissive_rune`), & Stock Vault
  // West Front Display Counter (`x = 20..44, z = 62..72`)
  g.box(20, FLOOR_Y + 1, 62, 44, FLOOR_Y + 10, 72, basaltMid);
  g.box(19, FLOOR_Y + 11, 61, 45, FLOOR_Y + 12, 72, obsidianGloss);
  // Obsidian blades & glowing rune crystal case on West counter (`emissive_rune` 3x3x3, grounded on bronze base)
  g.box(23, FLOOR_Y + 13, 64, 27, FLOOR_Y + 14, 68, dragonBronze);
  g.box(24, FLOOR_Y + 15, 65, 26, FLOOR_Y + 17, 67, 0xff6b2b, 'emissive_rune');
  g.box(31, FLOOR_Y + 13, 65, 36, FLOOR_Y + 15, 69, forgedIron);
  g.box(38, FLOOR_Y + 13, 65, 42, FLOOR_Y + 16, 69, sulfurPouch);

  // East Front Display Counter (`x = 84..108, z = 62..72`)
  g.box(84, FLOOR_Y + 1, 62, 108, FLOOR_Y + 10, 72, basaltMid);
  g.box(83, FLOOR_Y + 11, 61, 109, FLOOR_Y + 12, 72, obsidianGloss);
  // Fire-resistant crucible & second glowing rune crystal case on East counter (`emissive_rune` 3x3x3)
  g.box(100, FLOOR_Y + 13, 64, 104, FLOOR_Y + 14, 68, dragonBronze);
  g.box(101, FLOOR_Y + 15, 65, 103, FLOOR_Y + 17, 67, 0xff6b2b, 'emissive_rune');
  g.box(87, FLOOR_Y + 13, 64, 93, FLOOR_Y + 17, 70, basaltDark);
  g.box(88, FLOOR_Y + 14, 65, 92, FLOOR_Y + 17, 69, emberPlaster);
  // Overhead bronze hanger arm for kinetic assay scale balance above East counter (`x = 95..97, y = 37..48`)
  g.box(95, 37, 65, 97, PLATE_Y, 67, forgedIron);

  // Rear Stock Vault Furnishings: Iron-Bound Obsidian Ware Chest (`x = 24..44, z = 21..29`) & Blade Rack (`x = 80..104, z = 21..26`)
  g.box(24, FLOOR_Y + 1, 21, 44, FLOOR_Y + 12, 29, charredOak);
  g.box(24, FLOOR_Y + 1, 21, 44, FLOOR_Y + 3, 29, forgedIron);
  g.box(24, FLOOR_Y + 10, 21, 44, FLOOR_Y + 12, 29, forgedIron);
  g.box(32, FLOOR_Y + 7, 29, 36, FLOOR_Y + 10, 30, dragonBronze);
  // Obsidian weapon & crucible wall rack
  g.box(80, FLOOR_Y + 1, 21, 104, FLOOR_Y + 26, 25, ironwoodBeam);
  for (let rx = 83; rx <= 101; rx += 6) {
    g.box(rx, FLOOR_Y + 6, 25, rx + 2, FLOOR_Y + 22, 26, obsidianGloss);
    g.box(rx, FLOOR_Y + 10, 26, rx + 2, FLOOR_Y + 12, 26, dragonBronze);
  }
  // Exterior Assay Price Slate beside front portal (`x = 40..45, y = 10..20, z = 76..78`)
  g.box(40, FLOOR_Y + 4, 76, 45, FLOOR_Y + 14, 78, obsidianGloss);
  g.box(41, FLOOR_Y + 5, 78, 44, FLOOR_Y + 13, 78, dragonBronze);

  // 5. Serrated Obsidian-Tile Pitched Roof & Dragon-Spine Ridge Cresting (`y = 48..82`)
  // Solid charred-oak ceiling deck & cantilevered eave beams
  g.box(14, PLATE_Y, 16, 114, PLATE_Y + 1, 76, charredOak);
  for (let bx = 16; bx <= 112; bx += 12) {
    g.box(bx, PLATE_Y - 2, 10, bx + 2, PLATE_Y + 1, 82, ironwoodBeam);
  }
  // Stepped serrated obsidian-tile pitched roof slopes (`y = 50..76`)
  for (let t = 0; t < 13; t += 1) {
    const ry = PLATE_Y + 2 + t * 2;
    const insetZ = Math.min(26, t * 2);
    const x0 = 8;
    const x1 = 120;
    const z0 = 10 + insetZ;
    const z1 = 82 - insetZ;
    if (z0 <= z1) {
      g.box(x0, ry, z0, x1, ry + 1, z1, t % 2 === 0 ? slateTile : obsidianTile);
    }
  }
  // Gable pediment masonry fills on West (`x = 14..17`) and East (`x = 111..114`)
  for (let t = 0; t < 12; t += 1) {
    const ry = PLATE_Y + 2 + t * 2;
    const z0 = 16 + t * 2;
    const z1 = 76 - t * 2;
    if (z0 <= z1) {
      g.box(14, ry, z0, 17, ry + 1, z1, basaltDark);
      g.box(111, ry, z0, 114, ry + 1, z1, basaltDark);
    }
  }
  // Dragon-spine bronze ridge cresting (`y = 76..82`)
  g.box(8, 76, 44, 120, 78, 48, obsidianGloss);
  for (let rx = 12; rx <= 116; rx += 8) {
    g.box(rx, 79, 45, rx + 3, 81, 47, dragonBronze);
  }
  // Central ridge pedestal for kinetic wind vane
  g.box(62, 78, 44, 66, 82, 48, forgedIron);

  // Central Front Dragon-Crest Rune Emblem (`emissive_rune` 4x4x2, physically embedded in front frieze)
  g.box(60, 41, 76, 68, 48, 78, obsidianGloss);
  g.box(61, 42, 77, 67, 47, 78, dragonBronze);
  g.box(62, 43, 77, 65, 46, 78, 0xff5a1f, 'emissive_rune');

  // 6. Four Physically Anchored Angular Ember Iron Lanterns (`emissive_glow` 3x4x3, zero detached cells)
  const lanternCoords = [
    [12, 80],
    [116, 80],
    [12, 12],
    [116, 12],
  ];
  for (const [lx, lz] of lanternCoords) {
    // Forged-iron stem anchored directly into overhanging roof eave underside (`y = 47..50`)
    g.box(lx, 47, lz, lx + 1, 50, lz + 1, forgedIron);
    // Bronze upper hood (`y = 45..46`)
    g.box(lx - 1, 45, lz - 1, lx + 2, 46, lz + 2, dragonBronze);
    // Glowing volcanic ember core (`emissive_glow` 3x4x3, `y = 41..44`)
    g.box(lx - 1, 41, lz - 1, lx + 1, 44, lz + 1, 0xff8c2b, 'emissive_glow');
    // Iron bottom ash pan (`y = 39..40`)
    g.box(lx - 1, 39, lz - 1, lx + 2, 40, lz + 2, forgedIron);
  }

  // 7. Fixed Support Brackets for Hanging Blade Sign & Fireproof Canvas Awnings (`clothParts`)
  // West projecting iron bracket arm (`x = 7..14, y = 39..41, z = 76..78`)
  g.box(7, 39, 76, 14, 41, 78, forgedIron);
  // Four front awning iron outrigger bars (`z = 76..83`)
  for (const bx of [22, 42, 86, 106]) {
    g.box(bx, 45, 76, bx + 1, 48, 82, forgedIron);
  }

  // Align all overlays & kinetic pivots to exact occupied voxel bounds midpoint
  const { cx, cz, minY } = measureOccupied(g);
  const toX = (vx) => r4((vx - cx) * VS);
  const toY = (vy) => r4((vy - minY) * VS);
  const toZ = (vz) => r4((vz - cz) * VS);

  const glassPanes = Object.freeze(
    glassRecords.map((rec, idx) =>
      Object.freeze({
        id: `obsidian_stall_glass_${idx + 1}`,
        position: Object.freeze([toX(rec.x), toY(rec.y), toZ(rec.z)]),
        size: Object.freeze([r4(rec.w), r4(rec.h)]),
        rotation: Object.freeze([0, rec.axis === 'x' ? r4(Math.PI * 0.5) : 0, 0]),
        tint: 0xd8c8e8,
        opacity: 0.4,
      })
    )
  );

  // 4 Fireproof Crimson & Obsidian-Gold Canvas Banners/Awnings (`clothParts`, pin: 'top')
  const clothSpecs = [
    { id: 'stall_banner_west_outer', x: 22.5, y: 45, z: 82.2, w: 0.52, h: 1.05, tint: 0x9e2420, phase: 0.0 },
    { id: 'stall_banner_west_inner', x: 42.5, y: 45, z: 82.2, w: 0.52, h: 1.05, tint: 0x2d2440, phase: 0.8 },
    { id: 'stall_banner_east_inner', x: 86.5, y: 45, z: 82.2, w: 0.52, h: 1.05, tint: 0x2d2440, phase: 1.6 },
    { id: 'stall_banner_east_outer', x: 106.5, y: 45, z: 82.2, w: 0.52, h: 1.05, tint: 0x9e2420, phase: 2.4 },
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

  // 8. Build 3 Real Separable Kinetic Sub-Meshes (`localMinY === 0`, zero double-offset)
  // Sub-mesh A: Hanging Wrought-Iron Obsidian Blade Signboard
  const signGrid = new VoxelCraftGrid(10, 12, 4, { voxelSizeMeters: VS });
  signGrid.box(4, 10, 1, 5, 11, 2, forgedIron);
  signGrid.box(1, 2, 1, 8, 9, 2, obsidianGloss);
  signGrid.box(2, 3, 0, 7, 8, 3, dragonBronze);
  signGrid.box(3, 0, 1, 6, 3, 2, obsidianFacet);
  const signPivot = Object.freeze([toX(9.5), toY(27), toZ(77)]);

  // Sub-mesh B: Hanging Bronze Assay Balance Scale above East Display Counter
  const scaleGrid = new VoxelCraftGrid(12, 11, 4, { voxelSizeMeters: VS });
  scaleGrid.box(5, 6, 1, 6, 10, 2, forgedIron);
  scaleGrid.box(1, 6, 1, 10, 7, 2, dragonBronze);
  scaleGrid.box(1, 2, 1, 2, 5, 2, forgedIron);
  scaleGrid.box(9, 2, 1, 10, 5, 2, forgedIron);
  scaleGrid.box(0, 0, 0, 3, 1, 3, dragonBronze);
  scaleGrid.box(8, 0, 0, 11, 1, 3, dragonBronze);
  const scalePivot = Object.freeze([toX(96), toY(26), toZ(66)]);

  // Sub-mesh C: Dragon-Tail Bronze Roof Ridge Wind Vane
  const vaneGrid = new VoxelCraftGrid(12, 10, 4, { voxelSizeMeters: VS });
  vaneGrid.box(5, 0, 1, 6, 8, 2, forgedIron);
  vaneGrid.box(1, 5, 1, 10, 6, 2, dragonBronze);
  vaneGrid.box(0, 4, 1, 3, 7, 2, crimsonCanvas);
  vaneGrid.box(9, 5, 1, 11, 6, 2, dragonBronze);
  const vanePivot = Object.freeze([toX(64), toY(82), toZ(46)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: signPivot }),
    Object.freeze({ ...kineticParts[1], pivot: scalePivot }),
    Object.freeze({ ...kineticParts[2], pivot: vanePivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.76,
    metalness: 0.28,
    groundOffsetY: 0,
    spec,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    kineticParts: resolvedKineticParts,
  });

  const signNode = buildKineticSubNode(SIGN_NODE, signGrid, signPivot, lodLevel);
  const scaleNode = buildKineticSubNode(SCALE_NODE, scaleGrid, scalePivot, lodLevel);
  const vaneNode = buildKineticSubNode(VANE_NODE, vaneGrid, vanePivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    signNode,
    scaleNode,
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
