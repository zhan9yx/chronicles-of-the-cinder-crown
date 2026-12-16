/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/at2_03_shop_furn_armor_fitting_stand.js
 * AT2-03 Seat 5 Standalone Atomic Furnishing Module:
 * `c8_shop_furn_armor_fitting_stand` - 护甲试穿校准木架 (Articulated Armor Fitting Stand).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: heavy octagonal oak-and-riveted-iron pedestal base flush on
 *     Y = 0 with an articulated front calibration-tool drawer, twin lower greave rest posts,
 *     perforated height-adjustable oak center column with brass locking pin, bare side tool
 *     calibration tray, contoured shoulder armor crossbar with iron shield-hanging hooks, and
 *     a turned oak helmet finial sphere.
 *  2. Zero baked pickupable armor or tools (no baked cuirass, helmet, shield, cloak, mallet,
 *     or rivet dish); all armor pieces and repair supplies attach dynamically via `atomicSpec`.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     full `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 4`,
 *     zero-error floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and
 *     clean `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  lathe,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_furn_armor_fitting_stand';

const VS = 0.015;
const DIM_X = 68;
const DIM_Y = 132;
const DIM_Z = 60;

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = 0.72; // Side calibration tool tray top at y = 48 * 0.015m

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'base_fitting_tool_drawer_slide',
    kind: 'sliding_wooden_drawer',
    pivotMeters: [0.0, 0.135, 0.285],
    axis: 'z',
    travelMeters: 0.22,
  }),
  Object.freeze({
    id: 'height_adjustment_pin_pull',
    kind: 'sliding_locking_pin',
    pivotMeters: [0.0, 0.9, 0.06],
    axis: 'z',
    travelMeters: 0.06,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '护甲试穿校准木架',
  nameEn: 'Articulated Armor Fitting Stand',
  lore: '八角重型橡木铆铁底座稳立地面并内嵌校准工具小抽屉，中柱刻有等距高度调节插销孔与黄铜锁定销，配双侧护胫托桩、空置校准工具托盘、弧形护肩横担、锻铁挂盾钩及车削头盔顶球，静待悬装整副甲胄。',
  category: 'furnishing',
  domain: 'premises',
  functionalSlotType: 'display_shelf',
  voxelSizeMeters: VS,
  footprintW: 1,
  footprintD: 1,
  heightM: 1.89,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'premises',
    'armory',
    'armor_stand',
    'fitting_station',
    'atomic_host',
    'at2_03',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 4,
    capacityKg: 12,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'base_fitting_tool_drawer',
      kind: 'slide',
      axis: Object.freeze([0, 0, 1]),
      rangeM: Object.freeze([0, 0.22]),
      pivot: Object.freeze([0.0, 0.135, 0.285]),
    }),
    Object.freeze({
      node: 'height_adjustment_pin',
      kind: 'slide',
      axis: Object.freeze([0, 0, 1]),
      rangeM: Object.freeze([0, 0.06]),
      pivot: Object.freeze([0.0, 0.9, 0.06]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_armor_stand_front',
      actionId: 'fit_plate_harness',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.82 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.52 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.96 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_base_tool_drawer',
      actionId: 'open_armor_tool_drawer',
      part: 'base_fitting_tool_drawer',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.84 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.56 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.98 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_height_pin_adjust',
      actionId: 'adjust_armor_stand_height',
      part: 'height_adjustment_pin',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.78 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.48 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.92 }) }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_armor_fitting',
      kind: 'station',
      socket: 'sock_armor_stand_front',
      at: Object.freeze([0.0, 1.05, 0.0]),
      domain: 'armor_fitting',
    }),
    Object.freeze({
      id: 'display_helmet_finial',
      kind: 'display',
      socket: 'sock_armor_stand_front',
      at: Object.freeze([0.0, 1.845, 0.0]),
      clearanceM: Object.freeze([0.34, 0.34, 0.34]),
      accepts: Object.freeze(['helmet', 'coif', 'headgear']),
    }),
    Object.freeze({
      id: 'display_cuirass_shoulders',
      kind: 'display',
      socket: 'sock_armor_stand_front',
      at: Object.freeze([0.0, 1.44, 0.0]),
      clearanceM: Object.freeze([0.68, 0.62, 0.42]),
      accepts: Object.freeze(['chest_armor', 'cuirass', 'pauldron', 'surcoat']),
    }),
    Object.freeze({
      id: 'display_shield_hook',
      kind: 'display',
      socket: 'sock_armor_stand_front',
      at: Object.freeze([-0.33, 1.14, 0.0]),
      clearanceM: Object.freeze([0.24, 0.64, 0.56]),
      accepts: Object.freeze(['shield', 'buckler', 'kite_shield']),
    }),
    Object.freeze({
      id: 'display_greave_rests',
      kind: 'display',
      socket: 'sock_armor_stand_front',
      at: Object.freeze([0.0, 0.54, 0.0]),
      clearanceM: Object.freeze([0.48, 0.42, 0.28]),
      accepts: Object.freeze(['greaves', 'armored_boots', 'sabaton']),
    }),
    Object.freeze({
      id: 'surface_calibration_tray',
      kind: 'surface',
      socket: 'sock_armor_stand_front',
      at: Object.freeze([0.27, SURFACE_TOP_Y, 0.0]),
      clearanceM: Object.freeze([0.28, 0.26, 0.28]),
      accepts: Object.freeze(['mallet', 'rivet_pouch', 'armor_oil', 'small_prop']),
    }),
    Object.freeze({
      id: 'storage_base_tool_drawer',
      kind: 'storage',
      socket: 'sock_base_tool_drawer',
      node: 'base_fitting_tool_drawer',
      at: Object.freeze([0.0, 0.135, 0.18]),
      slots: 4,
      accepts: Object.freeze(['rivet_pouch', 'armor_strap', 'armor_oil', 'repair_tool']),
    }),
    Object.freeze({
      id: 'control_height_pin',
      kind: 'control',
      socket: 'sock_height_pin_adjust',
      node: 'height_adjustment_pin',
      at: Object.freeze([0.0, 0.9, 0.06]),
    }),
  ]),
});

function createPalette() {
  return {
    oakDark: paint('timber', 0x4a311f),
    oakMain: paint('timber', 0x734d2f),
    oakLight: paint('timber', 0x996d46),
    darkIron: paint('metal', 0x3b414b),
    brassGold: paint('metal', 0xd6a846),
    feltPad: paint('plaster', 0x7d2d2d),
  };
}

function buildOctagonalPedestalAndDrawer(g, P) {
  const cx = 34;
  const cz = 30;

  // Heavy stepped octagonal oak & riveted iron pedestal resting flush on Y = 0 (y = 0..16)
  for (let z = cz - 22; z <= cz + 22; z += 1) {
    const dz = Math.abs(z - cz);
    for (let x = cx - 22; x <= cx + 22; x += 1) {
      const dx = Math.abs(x - cx);
      if (dx + dz > 32) continue;
      // Lower plinth rim (y = 0..5)
      const isEdge = dx >= 20 || dz >= 20 || dx + dz >= 30;
      for (let y = 0; y <= 5; y += 1) {
        const isIronBand = isEdge && (y <= 1 || y === 5);
        g.set(x, y, z, (isIronBand ? P.darkIron : P.oakDark)(x, y, z), isIronBand ? MAT_METAL : 1);
      }
      // Upper stepped octagonal pedestal block (y = 6..15, radius 18)
      if (dx <= 18 && dz <= 18 && dx + dz <= 26) {
        const isUpperEdge = dx >= 17 || dz >= 17 || dx + dz >= 25;
        for (let y = 6; y <= 15; y += 1) {
          const isRim = isUpperEdge && y === 15;
          g.set(x, y, z, (isRim ? P.darkIron : P.oakMain)(x, y, z), isRim ? MAT_METAL : 1);
        }
      }
    }
  }

  // Front (+Z) articulated calibration-tool drawer recessed in pedestal base (x = 24..44, y = 4..13)
  g.box(24, 4, cz + 17, 44, 13, cz + 19, P.oakLight);
  g.box(25, 5, cz + 19, 43, 12, cz + 19, P.oakDark);
  g.box(31, 8, cz + 20, 37, 10, cz + 21, P.brassGold, MAT_METAL); // brass drawer pull

  // 4 radial oak diagonal knee braces anchoring center post to octagonal pedestal
  for (const dir of [-1, 1]) {
    strand(g, [[cx + dir * 15, 15, cz], [cx + dir * 4, 30, cz]], P.oakDark, 1.8, 1);
    strand(g, [[cx, 15, cz + dir * 15], [cx, 30, cz + dir * 4]], P.oakDark, 1.8, 1);
  }

  // Twin lower greave / armored boot rest pegs flanking the center post (y = 16..38)
  for (const gx of [cx - 12, cx + 12]) {
    g.box(gx - 2, 16, cz - 2, gx + 2, 18, cz + 2, P.darkIron, MAT_METAL);
    g.box(gx - 1, 19, cz - 1, gx + 1, 36, cz + 1, P.oakMain);
    g.box(gx - 2, 36, cz - 2, gx + 2, 38, cz + 2, P.oakLight); // rounded greave rest cap
  }
}

function buildAdjustableColumnAndCrossbar(g, P) {
  const cx = 34;
  const cz = 30;

  // Main center oak column (x = 31..37, z = 27..33, y = 16..113)
  g.box(cx - 3, 16, cz - 3, cx + 3, 113, cz + 3, P.oakMain);
  // Iron reinforcement sleeves on column
  for (const sy of [32, 66, 92]) {
    g.box(cx - 4, sy, cz - 4, cx + 4, sy + 2, cz + 4, P.darkIron, MAT_METAL);
  }

  // Equally spaced square height-adjustment peg holes along front & rear of column
  for (let py = 42; py <= 84; py += 6) {
    g.clearBox(cx - 1, py, cz - 3, cx + 1, py + 1, cz + 3);
  }
  // Brass locking height-adjustment pin inserted at y = 60 with front pull ring
  g.box(cx - 1, 60, cz - 4, cx + 1, 61, cz + 5, P.brassGold, MAT_METAL);
  g.box(cx - 2, 59, cz + 5, cx + 2, 62, cz + 6, P.brassGold, MAT_METAL);

  // Felt-padded waist armor support bolster ring (y = 69..73)
  g.box(cx - 8, 69, cz - 6, cx + 8, 73, cz + 6, P.oakDark);
  g.box(cx - 7, 70, cz - 7, cx + 7, 72, cz + 7, P.feltPad);

  // Right-side cantilevered bare calibration tool tray (x = 38..58, y = 44..47 -> surfaceTopY = 0.72m)
  // ZERO baked mallet or rivet dish!
  g.box(cx + 4, 44, cz - 9, cx + 24, 47, cz + 9, P.oakLight);
  g.box(cx + 4, 47, cz - 9, cx + 24, 48, cz - 8, P.brassGold, MAT_METAL);
  g.box(cx + 4, 47, cz + 8, cx + 24, 48, cz + 9, P.brassGold, MAT_METAL);
  g.box(cx + 23, 47, cz - 9, cx + 24, 48, cz + 9, P.brassGold, MAT_METAL);
  strand(g, [[cx + 4, 34, cz], [cx + 20, 44, cz]], P.darkIron, 1.4, MAT_METAL);

  // Contoured heavy oak shoulder armor crossbar (x = 12..56, y = 94..100, z = 27..33)
  g.box(12, 94, cz - 3, 56, 100, cz + 3, P.oakMain);
  g.box(16, 101, cz - 2, 52, 102, cz + 2, P.feltPad); // padded shoulder rest strip
  // Brass shoulder stop collars & end finials
  g.box(11, 94, cz - 4, 14, 101, cz + 4, P.brassGold, MAT_METAL);
  g.box(54, 94, cz - 4, 57, 101, cz + 4, P.brassGold, MAT_METAL);

  // Left-side forged iron shield-hanging bracket & twin hooks under shoulder arm
  g.box(12, 74, cz - 2, 15, 94, cz + 2, P.darkIron, MAT_METAL);
  g.box(10, 74, cz - 1, 13, 76, cz + 1, P.brassGold, MAT_METAL);
  g.box(10, 84, cz - 1, 13, 86, cz + 1, P.brassGold, MAT_METAL);

  // Turned oak helmet finial sphere at top of column (y = 113..125) with brass top button
  lathe(g, cx, cz, [
    [113, 3.2],
    [115, 5.2],
    [118, 6.2],
    [121, 5.4],
    [124, 3.2],
  ], P.oakLight);
  g.box(cx - 1, 125, cz - 1, cx + 1, 126, cz + 1, P.brassGold, MAT_METAL);
}

function alignFloorToZero(handle) {
  if (!handle || !handle.object3D) return;
  const buffers = handle.object3D.buffers;
  let minY = Infinity;
  if (Array.isArray(buffers)) {
    for (let i = 0; i < buffers.length; i += 1) {
      const pos = buffers[i]?.positions;
      if (!pos) continue;
      for (let k = 0; k < pos.length; k += 3) {
        if (pos[k + 1] < minY) minY = pos[k + 1];
      }
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (let i = 0; i < buffers.length; i += 1) {
      const buf = buffers[i];
      if (!buf || !buf.positions) continue;
      const pos = buf.positions;
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += shift;
      }
      if (buf.bounds && buf.bounds.min && buf.bounds.max) {
        buf.bounds.min.y += shift;
        buf.bounds.max.y += shift;
      }
    }
    if (handle.bounds && handle.bounds.min && handle.bounds.max) {
      handle.bounds.min.y += shift;
      handle.bounds.max.y += shift;
    }
    if (handle.object3D.bounds && handle.object3D.bounds !== handle.bounds && handle.object3D.bounds.min && handle.object3D.bounds.max) {
      handle.object3D.bounds.min.y += shift;
      handle.object3D.bounds.max.y += shift;
    }
  }
  handle.groundOffsetY = 0;
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = createPalette();

  buildOctagonalPedestalAndDrawer(g, P);
  buildAdjustableColumnAndCrossbar(g, P);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: [],
    kineticParts: [],
    kineticMetadata: KINETIC_METADATA,
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;

  return handle;
}
