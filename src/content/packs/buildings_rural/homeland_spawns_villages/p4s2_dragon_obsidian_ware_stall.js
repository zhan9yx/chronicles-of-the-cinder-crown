/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_dragon_obsidian_ware_stall.js
 * Unified Variant B (0.0625m + ArchitecturalRelief + paint()) Precision Upgrade:
 * `c6_homeland_dragon_obsidian_ware_stall` (黑曜器摊 / Obsidian Blade and Crucible Stall).
 *
 * Upgraded Volcanic Dragonkin market pavilion (`VS = 0.0625m`, S = 1.28):
 * - Preserves solid volcanic basalt plinth & stepped forecourt (`groundOffsetY = 0`), faceted
 *   obsidian & basalt corner piers with dragon-bronze trim, front display arcade & rear stock
 *   vault linked by an arched interior doorway, obsidian blade & crucible counters, 2 glowing
 *   rune crystal cases, serrated obsidian-tile pitched roof with dragon-spine bronze ridge,
 *   4 ember lanterns, 6 glass windows (`glassPanes`), 4 crimson/obsidian banners (`clothParts`),
 *   and 3 separable kinetic sub-meshes (`obsidian_blade_sign`, `obsidian_scale_balance`,
 *   `obsidian_ridge_brazier_vane`).
 * - Adds 6.25cm `ArchitecturalRelief` sculpting (`wallFrame`, `steppedPier`, `archRing`) across
 *   the corner/arcade piers and front/rear arches, plus volcanic ash/ember elevation weathering.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_homeland_dragon_obsidian_ware_stall';

const VS = 0.0625;
const S = 1.28;
const sc = (n) => Math.round(n * S);

const W = sc(128); // 164 (10.25m)
const H = sc(96);  // 123 (7.6875m)
const D = sc(104); // 133 (8.3125m)

const CX = sc(64);      // 82
const CZ = sc(52);      // 67
const FLOOR_Y = sc(6);  // 8 (0.5m)
const PLATE_Y = sc(48); // 61 (3.8125m)
const SPLIT_Z = sc(44); // 56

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
  a: sc(14),
  b: sc(114),
  c: sc(16),
  d: sc(76),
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
      boundsVoxels: Object.freeze({ x0: sc(18), x1: sc(110), y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: SPLIT_Z + 4, z1: sc(72) }),
      walkable: true,
    }),
    Object.freeze({
      id: 'obsidian_stock_vault',
      name: '火山器物库房与账室',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: sc(18), x1: sc(110), y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: sc(20), z1: SPLIT_Z - 1 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_basalt_approach_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: sc(46), x1: sc(82), y0: 0, y1: FLOOR_Y, z0: sc(76), z1: sc(88) }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_stall_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(sc(28) * VS),
      clearHeightMeters: r3(sc(30) * VS),
      boundsVoxels: Object.freeze({ x0: sc(50), x1: sc(78), y0: FLOOR_Y + 1, y1: sc(37), z0: sc(72), z1: sc(78) }),
    }),
    Object.freeze({
      id: 'rear_vault_archway',
      face: 'interior',
      floor: 1,
      clearWidthMeters: r3(sc(20) * VS),
      clearHeightMeters: r3(sc(28) * VS),
      boundsVoxels: Object.freeze({ x0: sc(54), x1: sc(74), y0: FLOOR_Y + 1, y1: sc(35), z0: SPLIT_Z - 1, z1: SPLIT_Z + 4 }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_blade_sign_control',
    role: 'control',
    label: '拨动黑铁悬刃店招',
    approachLocal: Object.freeze({ position: staticPos(sc(10), sc(2), sc(84)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(10), sc(28), sc(78)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(10), sc(2), sc(88)) }),
  }),
  Object.freeze({
    id: 'sock_obsidian_ware_chest',
    role: 'storage',
    label: '开启黑曜器物铁匣',
    approachLocal: Object.freeze({ position: staticPos(sc(34), FLOOR_Y, sc(34)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(34), FLOOR_Y + sc(10), sc(25)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(34), FLOOR_Y, sc(38)) }),
  }),
  Object.freeze({
    id: 'sock_assay_price_slate',
    role: 'text',
    label: '查阅黑曜器物价目石碑',
    approachLocal: Object.freeze({ position: staticPos(sc(42), FLOOR_Y, sc(84)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(42), FLOOR_Y + sc(14), sc(77)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(42), FLOOR_Y, sc(88)) }),
  }),
  Object.freeze({
    id: 'sock_ember_lantern_switch',
    role: 'light',
    label: '拨旺檐角熔光铁灯',
    approachLocal: Object.freeze({ position: staticPos(sc(18), FLOOR_Y, sc(82)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(14), FLOOR_Y + sc(16), sc(78)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(18), FLOOR_Y, sc(86)) }),
  }),
  Object.freeze({
    id: 'sock_rune_crystal_case',
    role: 'clue',
    label: '查验黑曜晶匣火纹铭刻',
    approachLocal: Object.freeze({ position: staticPos(sc(34), FLOOR_Y, sc(60)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(30), FLOOR_Y + sc(13), sc(66)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(38), FLOOR_Y, sc(58)) }),
  }),
  Object.freeze({
    id: 'sock_scale_balance_control',
    role: 'control',
    label: '拨动青铜验矿天平',
    approachLocal: Object.freeze({ position: staticPos(sc(94), FLOOR_Y, sc(60)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(96), FLOOR_Y + sc(16), sc(66)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(90), FLOOR_Y, sc(58)) }),
  }),
  Object.freeze({
    id: 'sock_forge_brazier_warmth',
    role: 'light',
    label: '拨亮东侧余烬暖炉',
    approachLocal: Object.freeze({ position: staticPos(sc(110), FLOOR_Y, sc(82)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(114), FLOOR_Y + sc(16), sc(78)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(110), FLOOR_Y, sc(86)) }),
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
    pivot: staticVec3(sc(10), sc(28), sc(77)),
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
    pivot: staticVec3(sc(96), sc(26), sc(66)),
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
    pivot: staticVec3(sc(64), sc(82), sc(46)),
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
      at: staticVec3(sc(10), sc(28), sc(77)),
    }),
    Object.freeze({
      id: 'port_obsidian_ware_chest',
      kind: 'storage',
      socket: 'sock_obsidian_ware_chest',
      at: staticVec3(sc(34), FLOOR_Y + sc(10), sc(25)),
      slots: 24,
      accepts: Object.freeze(['obsidian_blades', 'crucibles', 'sulfur_flint', 'volcanic_gems']),
    }),
    Object.freeze({
      id: 'port_assay_price_slate',
      kind: 'text',
      socket: 'sock_assay_price_slate',
      at: staticVec3(sc(42), FLOOR_Y + sc(14), sc(77)),
    }),
    Object.freeze({
      id: 'port_ember_lantern_switch',
      kind: 'light',
      socket: 'sock_ember_lantern_switch',
      at: staticVec3(sc(14), FLOOR_Y + sc(16), sc(78)),
    }),
    Object.freeze({
      id: 'port_rune_crystal_case',
      kind: 'clue',
      socket: 'sock_rune_crystal_case',
      at: staticVec3(sc(30), FLOOR_Y + sc(13), sc(66)),
    }),
    Object.freeze({
      id: 'port_scale_balance_control',
      kind: 'control',
      socket: 'sock_scale_balance_control',
      node: SCALE_NODE,
      at: staticVec3(sc(96), sc(26), sc(66)),
    }),
    Object.freeze({
      id: 'port_forge_brazier_warmth',
      kind: 'light',
      socket: 'sock_forge_brazier_warmth',
      at: staticVec3(sc(114), FLOOR_Y + sc(16), sc(78)),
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
  doorClearWidthM: r3(sc(28) * VS),
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

function tintHex(hex, dr, dg, db) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + dr));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + dg));
  const b = Math.max(0, Math.min(255, (hex & 255) + db));
  return (r << 16) | (g << 8) | b;
}

function weathered(fn) {
  return (x, y, z) => {
    const c = fn(x, y, z);
    if (y <= FLOOR_Y + 6) return tintHex(shadeColorHex(c, 0.89), -2, -1, 4);
    if (y <= FLOOR_Y + 18) return tintHex(shadeColorHex(c, 0.95), 4, 1, -2);
    if (y >= PLATE_Y - 8 && y <= PLATE_Y) return tintHex(shadeColorHex(c, 0.91), -2, 0, 4);
    if (y >= PLATE_Y + 18) return tintHex(shadeColorHex(c, 1.04), 4, 2, -2);
    return c;
  };
}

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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const basaltBed = weathered(paint('ashlar', 0x26282e));
  const basaltDark = weathered(paint('ashlar', 0x343840));
  const basaltMid = weathered(paint('ashlar', 0x4b515c));
  const basaltTrim = weathered(paint('ashlar', 0x6b717c));
  const obsidianGloss = weathered(paint('glaze', 0x1a1624));
  const obsidianFacet = weathered(paint('glaze', 0x2d2440));
  const volcanicPlaster = weathered(paint('plaster', 0x8e7c6e));
  const emberPlaster = weathered(paint('plaster', 0x6b4b42));
  const charredOak = weathered(paint('timber', 0x3b261c));
  const ironwoodBeam = weathered(paint('timber', 0x5c3b28));
  const slateTile = weathered(paint('tile', 0x242834));
  const obsidianTile = weathered(paint('tile', 0x332b42));
  const forgedIron = weathered(paint('metal', 0x22262d));
  const dragonBronze = weathered(paint('metal', 0xc79238));
  const crimsonCanvas = weathered(paint('silk', 0x9e2420));
  const sulfurPouch = weathered(paint('silk', 0xc99c34));

  const A = sc(14);  // 18
  const B = sc(114); // 146
  const C = sc(16);  // 20
  const D_W = sc(76); // 97
  const DADO_Y = sc(18); // 23

  // 1. Grounded Volcanic Basalt Plinth & Stepped Forecourt (solid to y = 0)
  g.box(sc(4), 0, sc(4), W - sc(5), 2, D - sc(5), basaltBed);
  g.box(sc(10), 3, sc(12), W - sc(11), 5, sc(80), basaltDark);
  g.box(sc(12), 6, sc(14), W - sc(13), FLOOR_Y, sc(78), basaltMid);
  g.box(sc(12), FLOOR_Y, sc(14), W - sc(13), FLOOR_Y, sc(15) + 1, basaltTrim);
  g.box(sc(12), FLOOR_Y, sc(77), W - sc(13), FLOOR_Y, sc(78) + 1, basaltTrim);
  g.box(sc(12), FLOOR_Y, sc(14), sc(13) + 1, FLOOR_Y, sc(78), basaltTrim);
  g.box(W - sc(14), FLOOR_Y, sc(14), W - sc(13), FLOOR_Y, sc(78), basaltTrim);

  // Stepped Basalt Front Approach Stairs
  for (let s = 0; s < 3; s += 1) {
    const sy = Math.max(3, FLOOR_Y - s * 2);
    g.box(sc(46) - s * 3, 3, sc(79) + s * 4, sc(82) + s * 3, sy, sc(81) + s * 4 + 1, s === 0 ? basaltTrim : basaltMid);
  }
  for (const bx of [sc(42), sc(84)]) {
    g.box(bx, 3, sc(82), bx + 4, sc(12), sc(85), obsidianGloss);
    g.box(bx, sc(12), sc(82), bx + 4, sc(13) + 1, sc(85), dragonBronze);
  }

  // 2. Faceted Obsidian & Basalt Wall Shell
  const WALL_T = 4;
  g.box(A, FLOOR_Y + 1, C, B, DADO_Y, C + WALL_T, basaltDark);
  g.box(A, DADO_Y + 1, C, B, PLATE_Y - 3, C + WALL_T, volcanicPlaster);
  g.box(A, FLOOR_Y + 1, C, A + WALL_T, DADO_Y, D_W, basaltDark);
  g.box(A, DADO_Y + 1, C, A + WALL_T, PLATE_Y - 3, D_W, volcanicPlaster);
  g.box(B - WALL_T, FLOOR_Y + 1, C, B, DADO_Y, D_W, basaltDark);
  g.box(B - WALL_T, DADO_Y + 1, C, B, PLATE_Y - 3, D_W, volcanicPlaster);
  g.box(A, FLOOR_Y + 1, SPLIT_Z, B, DADO_Y, SPLIT_Z + 3, basaltDark);
  g.box(A, DADO_Y + 1, SPLIT_Z, B, PLATE_Y - 3, SPLIT_Z + 3, emberPlaster);
  g.box(A, FLOOR_Y + 1, D_W - WALL_T, B, DADO_Y, D_W, basaltDark);
  g.box(A, DADO_Y + 1, D_W - WALL_T, B, PLATE_Y - 3, D_W, emberPlaster);

  // ArchitecturalRelief 6.25cm Stepped Obsidian/Basalt Piers & Dragon-Bronze Capitals
  const frontStamp = wallFrame(g, 'front', D_W);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  for (const px of [sc(14), sc(46), sc(79), sc(110)]) {
    steppedPier(frontStamp, { center: px + 2, base: FLOOR_Y, spring: DADO_Y + 1, half: 3, stone: obsidianGloss, trim: dragonBronze });
    steppedPier(rearStamp, { center: px + 2, base: FLOOR_Y, spring: DADO_Y + 1, half: 3, stone: obsidianGloss, trim: dragonBronze });
    g.box(px, FLOOR_Y + 1, D_W - 4, px + 5, PLATE_Y, D_W + 2, obsidianGloss);
    g.box(px - 1, DADO_Y, D_W - 5, px + 6, DADO_Y + 2, D_W + 2, dragonBronze);
    g.box(px - 1, PLATE_Y - 4, D_W - 5, px + 6, PLATE_Y - 1, D_W + 2, dragonBronze);
    g.box(px, FLOOR_Y + 1, C - 1, px + 5, PLATE_Y, C + 4, obsidianGloss);
    g.box(px - 1, PLATE_Y - 4, C - 2, px + 6, PLATE_Y - 1, C + 5, dragonBronze);
  }
  for (const pz of [C, SPLIT_Z, D_W - 4]) {
    steppedPier(leftStamp, { center: pz + 2, base: FLOOR_Y, spring: DADO_Y + 1, half: 3, stone: obsidianFacet, trim: dragonBronze });
    steppedPier(rightStamp, { center: pz + 2, base: FLOOR_Y, spring: DADO_Y + 1, half: 3, stone: obsidianFacet, trim: dragonBronze });
    g.box(A - 1, FLOOR_Y + 1, pz, A + 4, PLATE_Y, pz + 5, obsidianFacet);
    g.box(B - 4, FLOOR_Y + 1, pz, B + 1, PLATE_Y, pz + 5, obsidianFacet);
  }

  // Top forged-iron & charred-oak perimeter ring beam
  g.box(A, PLATE_Y - 3, C, B, PLATE_Y, C + 4, forgedIron);
  g.box(A, PLATE_Y - 3, D_W - 4, B, PLATE_Y, D_W, forgedIron);
  g.box(A, PLATE_Y - 3, C, A + 4, PLATE_Y, D_W, forgedIron);
  g.box(B - 4, PLATE_Y - 3, C, B, PLATE_Y, D_W, forgedIron);

  // Carve Central Front Portal + projecting obsidian/bronze archRing
  g.clearBox(sc(51), FLOOR_Y + 1, D_W - 5, sc(78), sc(36), D_W + 3);
  archRing(frontStamp, {
    center: CX,
    spring: sc(25),
    radius: sc(13),
    thickness: 3,
    depth: 3,
    stone: obsidianFacet,
    joint: basaltDark,
    key: dragonBronze,
  });
  // Carve Two Wide Front Display Counter Windows
  g.clearBox(sc(20), sc(19), D_W - 5, sc(44), sc(38), D_W + 3);
  g.clearBox(sc(85), sc(19), D_W - 5, sc(108), sc(38), D_W + 3);
  g.box(sc(19), sc(17), D_W - 5, sc(45), sc(18) + 1, D_W + 3, dragonBronze);
  g.box(sc(84), sc(17), D_W - 5, sc(109), sc(18) + 1, D_W + 3, dragonBronze);

  // Carve Interior Archway between Front Display Gallery & Rear Stock Vault
  const splitStamp = wallFrame(g, 'front', SPLIT_Z + 3);
  archRing(splitStamp, {
    center: CX,
    spring: sc(26),
    radius: sc(10),
    thickness: 3,
    depth: 2,
    stone: obsidianFacet,
    joint: basaltDark,
    key: dragonBronze,
  });
  g.clearBox(sc(54), FLOOR_Y + 1, SPLIT_Z - 2, sc(74), sc(35), SPLIT_Z + 5);
  g.box(sc(53), sc(36), SPLIT_Z - 1, sc(75), sc(38), SPLIT_Z + 4, forgedIron);

  // 3. Six Stone-Framed Transparent Glass Windows (`glassPanes`) on West, East, and North Walls
  const glassRecords = [];
  for (const [wz0, wz1] of [[sc(24), sc(36)], [sc(54), sc(66)]]) {
    g.clearBox(A - 2, sc(21), wz0, A + 5, sc(35), wz1);
    g.box(A - 2, sc(19), wz0 - 2, A + 4, sc(20) + 1, wz1 + 2, basaltTrim);
    g.box(A - 2, sc(36), wz0 - 2, A + 4, sc(37) + 1, wz1 + 2, dragonBronze);
    g.box(A + 1, sc(21), Math.floor((wz0 + wz1) / 2), A + 2, sc(35), Math.floor((wz0 + wz1) / 2), forgedIron);
    glassRecords.push({ axis: 'x', x: A + 1.5, y: sc(28.5), z: (wz0 + wz1 + 1) * 0.5, w: (wz1 - wz0 + 1) * VS, h: sc(15) * VS });
  }
  for (const [wz0, wz1] of [[sc(24), sc(36)], [sc(54), sc(66)]]) {
    g.clearBox(B - 5, sc(21), wz0, B + 2, sc(35), wz1);
    g.box(B - 4, sc(19), wz0 - 2, B + 2, sc(20) + 1, wz1 + 2, basaltTrim);
    g.box(B - 4, sc(36), wz0 - 2, B + 2, sc(37) + 1, wz1 + 2, dragonBronze);
    g.box(B - 2, sc(21), Math.floor((wz0 + wz1) / 2), B - 1, sc(35), Math.floor((wz0 + wz1) / 2), forgedIron);
    glassRecords.push({ axis: 'x', x: B - 1.5, y: sc(28.5), z: (wz0 + wz1 + 1) * 0.5, w: (wz1 - wz0 + 1) * VS, h: sc(15) * VS });
  }
  for (const [wx0, wx1] of [[sc(26), sc(38)], [sc(90), sc(102)]]) {
    g.clearBox(wx0, sc(21), C - 2, wx1, sc(35), C + 5);
    g.box(wx0 - 2, sc(19), C - 2, wx1 + 2, sc(20) + 1, C + 4, basaltTrim);
    g.box(wx0 - 2, sc(36), C - 2, wx1 + 2, sc(37) + 1, C + 4, dragonBronze);
    g.box(Math.floor((wx0 + wx1) / 2), sc(21), C + 1, Math.floor((wx0 + wx1) / 2), sc(35), C + 2, forgedIron);
    glassRecords.push({ axis: 'z', x: (wx0 + wx1 + 1) * 0.5, y: sc(28.5), z: C + 1.5, w: (wx1 - wx0 + 1) * VS, h: sc(15) * VS });
  }

  // 4. Stepped Obsidian Display Counters, Glowing Crystal Cases (`emissive_rune`), & Stock Vault
  g.box(sc(20), FLOOR_Y + 1, sc(62), sc(44), FLOOR_Y + sc(10), sc(72), basaltMid);
  g.box(sc(19), FLOOR_Y + sc(11), sc(61), sc(45), FLOOR_Y + sc(12) + 1, sc(72), obsidianGloss);
  g.box(sc(23), FLOOR_Y + sc(13) + 1, sc(64), sc(27), FLOOR_Y + sc(14) + 1, sc(68), dragonBronze);
  g.box(sc(24), FLOOR_Y + sc(15) + 1, sc(65), sc(26), FLOOR_Y + sc(17) + 1, sc(67), 0xff6b2b, 'emissive_rune');
  g.box(sc(31), FLOOR_Y + sc(13) + 1, sc(65), sc(36), FLOOR_Y + sc(15) + 1, sc(69), forgedIron);
  g.box(sc(38), FLOOR_Y + sc(13) + 1, sc(65), sc(42), FLOOR_Y + sc(16) + 1, sc(69), sulfurPouch);

  g.box(sc(84), FLOOR_Y + 1, sc(62), sc(108), FLOOR_Y + sc(10), sc(72), basaltMid);
  g.box(sc(83), FLOOR_Y + sc(11), sc(61), sc(109), FLOOR_Y + sc(12) + 1, sc(72), obsidianGloss);
  g.box(sc(100), FLOOR_Y + sc(13) + 1, sc(64), sc(104), FLOOR_Y + sc(14) + 1, sc(68), dragonBronze);
  g.box(sc(101), FLOOR_Y + sc(15) + 1, sc(65), sc(103), FLOOR_Y + sc(17) + 1, sc(67), 0xff6b2b, 'emissive_rune');
  g.box(sc(87), FLOOR_Y + sc(13) + 1, sc(64), sc(93), FLOOR_Y + sc(17) + 1, sc(70), basaltDark);
  g.box(sc(88), FLOOR_Y + sc(14) + 1, sc(65), sc(92), FLOOR_Y + sc(17) + 1, sc(69), emberPlaster);
  g.box(sc(95), sc(37), sc(65), sc(97), PLATE_Y, sc(67), forgedIron);

  // Rear Stock Vault Furnishings
  g.box(sc(24), FLOOR_Y + 1, sc(21), sc(44), FLOOR_Y + sc(12), sc(29), charredOak);
  g.box(sc(24), FLOOR_Y + 1, sc(21), sc(44), FLOOR_Y + 4, sc(29), forgedIron);
  g.box(sc(24), FLOOR_Y + sc(10), sc(21), sc(44), FLOOR_Y + sc(12), sc(29), forgedIron);
  g.box(sc(32), FLOOR_Y + sc(7), sc(29), sc(36), FLOOR_Y + sc(10), sc(30) + 1, dragonBronze);
  g.box(sc(80), FLOOR_Y + 1, sc(21), sc(104), FLOOR_Y + sc(26), sc(25), ironwoodBeam);
  for (let rx = sc(83); rx <= sc(101); rx += sc(6)) {
    g.box(rx, FLOOR_Y + sc(6), sc(25), rx + 3, FLOOR_Y + sc(22), sc(26) + 1, obsidianGloss);
    g.box(rx, FLOOR_Y + sc(10), sc(26) + 1, rx + 3, FLOOR_Y + sc(12), sc(26) + 1, dragonBronze);
  }
  g.box(sc(40), FLOOR_Y + sc(4), D_W, sc(45), FLOOR_Y + sc(14), D_W + 3, obsidianGloss);
  g.box(sc(41), FLOOR_Y + sc(5), D_W + 3, sc(44), FLOOR_Y + sc(13), D_W + 3, dragonBronze);

  // 5. Serrated Obsidian-Tile Pitched Roof & Dragon-Spine Ridge Cresting
  g.box(A, PLATE_Y, C, B, PLATE_Y + 2, D_W, charredOak);
  for (let bx = sc(16); bx <= sc(112); bx += sc(12)) {
    g.box(bx, PLATE_Y - 3, sc(10), bx + 3, PLATE_Y + 2, sc(82), ironwoodBeam);
  }
  const ROOF_STEPS = 17;
  for (let t = 0; t < ROOF_STEPS; t += 1) {
    const ry = PLATE_Y + 2 + t * 2;
    const insetZ = Math.min(sc(26), t * 2);
    const x0 = sc(8);
    const x1 = sc(120);
    const z0 = sc(10) + insetZ;
    const z1 = sc(82) - insetZ;
    if (z0 <= z1) {
      g.box(x0, ry, z0, x1, ry + 1, z1, t % 2 === 0 ? slateTile : obsidianTile);
    }
  }
  const RIDGE_Y = PLATE_Y + 2 + (ROOF_STEPS - 1) * 2 + 2; // 97
  for (let t = 0; t < ROOF_STEPS - 1; t += 1) {
    const ry = PLATE_Y + 2 + t * 2;
    const z0 = C + t * 2;
    const z1 = D_W - t * 2;
    if (z0 <= z1) {
      g.box(A, ry, z0, A + 4, ry + 1, z1, basaltDark);
      g.box(B - 4, ry, z0, B, ry + 1, z1, basaltDark);
    }
  }
  // Dragon-spine bronze ridge cresting
  g.box(sc(8), RIDGE_Y, sc(44), sc(120), RIDGE_Y + 3, sc(48), obsidianGloss);
  for (let rx = sc(12); rx <= sc(116); rx += sc(8)) {
    g.box(rx, RIDGE_Y + 4, sc(45), rx + 4, RIDGE_Y + 7, sc(47), dragonBronze);
  }
  g.box(sc(62), RIDGE_Y + 3, sc(44), sc(66), RIDGE_Y + 8, sc(48), forgedIron);

  // Central Front Dragon-Crest Rune Emblem
  g.box(sc(60), sc(41), D_W, sc(68), PLATE_Y, D_W + 3, obsidianGloss);
  g.box(sc(61), sc(42), D_W + 1, sc(67), PLATE_Y - 1, D_W + 3, dragonBronze);
  g.box(sc(62), sc(43), D_W + 2, sc(65), PLATE_Y - 2, D_W + 3, 0xff5a1f, 'emissive_rune');

  // 6. Four Physically Anchored Angular Ember Iron Lanterns
  const lanternCoords = [
    [sc(12), sc(80)],
    [sc(116), sc(80)],
    [sc(12), sc(12)],
    [sc(116), sc(12)],
  ];
  for (const [lx, lz] of lanternCoords) {
    g.box(lx, sc(47), lz, lx + 2, sc(50), lz + 2, forgedIron);
    g.box(lx - 1, sc(45), lz - 1, lx + 3, sc(46) + 1, lz + 3, dragonBronze);
    g.box(lx - 1, sc(41), lz - 1, lx + 2, sc(44), lz + 2, 0xff8c2b, 'emissive_glow');
    g.box(lx - 1, sc(39), lz - 1, lx + 3, sc(40) + 1, lz + 3, forgedIron);
  }

  // 7. Fixed Support Brackets for Hanging Blade Sign & Fireproof Canvas Awnings
  g.box(sc(7), sc(39), D_W, A, sc(41), D_W + 3, forgedIron);
  for (const bx of [sc(22), sc(42), sc(86), sc(106)]) {
    g.box(bx, sc(45), D_W, bx + 2, PLATE_Y, sc(82), forgedIron);
  }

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

  const clothSpecs = [
    { id: 'stall_banner_west_outer', x: sc(22.5), y: sc(45), z: sc(82.2), w: 0.52, h: 1.05, tint: 0x9e2420, phase: 0.0 },
    { id: 'stall_banner_west_inner', x: sc(42.5), y: sc(45), z: sc(82.2), w: 0.52, h: 1.05, tint: 0x2d2440, phase: 0.8 },
    { id: 'stall_banner_east_inner', x: sc(86.5), y: sc(45), z: sc(82.2), w: 0.52, h: 1.05, tint: 0x2d2440, phase: 1.6 },
    { id: 'stall_banner_east_outer', x: sc(106.5), y: sc(45), z: sc(82.2), w: 0.52, h: 1.05, tint: 0x9e2420, phase: 2.4 },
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

  // 8. Build 3 Real Separable Kinetic Sub-Meshes
  const signGrid = new VoxelCraftGrid(sc(10), sc(12), sc(4), { voxelSizeMeters: VS });
  signGrid.box(sc(4), sc(10), sc(1), sc(5), sc(12) - 1, sc(2), forgedIron);
  signGrid.box(sc(1), sc(2), sc(1), sc(8), sc(9), sc(2), obsidianGloss);
  signGrid.box(sc(2), sc(3), 0, sc(7), sc(8), sc(4) - 1, dragonBronze);
  signGrid.box(sc(3), 0, sc(1), sc(6), sc(3), sc(2), obsidianFacet);
  const signPivot = Object.freeze([toX(sc(9.5)), toY(sc(27)), toZ(sc(77))]);

  const scaleGrid = new VoxelCraftGrid(sc(12), sc(11), sc(4), { voxelSizeMeters: VS });
  scaleGrid.box(sc(5), sc(6), sc(1), sc(6), sc(11) - 1, sc(2), forgedIron);
  scaleGrid.box(sc(1), sc(6), sc(1), sc(10), sc(7), sc(2), dragonBronze);
  scaleGrid.box(sc(1), sc(2), sc(1), sc(2), sc(5), sc(2), forgedIron);
  scaleGrid.box(sc(9), sc(2), sc(1), sc(10), sc(5), sc(2), forgedIron);
  scaleGrid.box(0, 0, 0, sc(3), sc(1) + 1, sc(4) - 1, dragonBronze);
  scaleGrid.box(sc(8), 0, 0, sc(12) - 1, sc(1) + 1, sc(4) - 1, dragonBronze);
  const scalePivot = Object.freeze([toX(sc(96)), toY(sc(26)), toZ(sc(66))]);

  const vaneGrid = new VoxelCraftGrid(sc(12), sc(10), sc(4), { voxelSizeMeters: VS });
  vaneGrid.box(sc(5), 0, sc(1), sc(6), sc(8), sc(2), forgedIron);
  vaneGrid.box(sc(1), sc(5), sc(1), sc(10), sc(6), sc(2), dragonBronze);
  vaneGrid.box(0, sc(4), sc(1), sc(3), sc(7), sc(2), crimsonCanvas);
  vaneGrid.box(sc(9), sc(5), sc(1), sc(12) - 1, sc(6), sc(2), dragonBronze);
  const vanePivot = Object.freeze([toX(CX), toY(RIDGE_Y + 8), toZ(sc(46))]);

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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.75,6.625,7.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3.9,"hz":3.1,"floorY":0,"ceiling":5.6312}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
export const buildVisual = build;
