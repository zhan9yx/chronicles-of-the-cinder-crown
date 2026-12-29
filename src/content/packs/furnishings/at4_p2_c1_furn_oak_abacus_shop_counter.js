/**
 * @file src/content/packs/furnishings/at4_p2_c1_furn_oak_abacus_shop_counter.js
 * Phase 2 (S2_PHASE2) Wave P2A06 Seat neon02 — Atomic Host Remaster:
 * `c1_furn_oak_abacus_shop_counter` (橡木算盘掌柜柜台 / Carved Oak Shopkeeper Counter)
 *
 * Pure empty interior shopkeeper carved oak counter host:
 * - Moisture-proof dark oak plinth base & brass corner kickplates flush at Y = 0
 * - Front carved three-panel coffered wainscot apron with fluted pilasters & riveted brass corner straps
 * - Wide polished empty oak transaction countertop (Y = 0.992m) with built-in recessed brass-rimmed coin-change dish
 * - Clerk-side rear double-tier brass-handled ledger/cash drawers & three truly hollowed open stock cubbies
 * - Front-left corner iron-framed merchant guild brass nameplate plaque
 * - Strictly ZERO baked abacus, ledgers, quills, inkwells, coin pouches, scales, or merchandise clutter
 */

import {
  finish,
  grid,
  paint,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_furn_oak_abacus_shop_counter';

const VOXEL_SIZE_METERS = 0.016;
const GRID_SX = 134;
const GRID_SY = 68;
const GRID_SZ = 52;
const COUNTER_TOP_Y = 0.992;

const P = Object.freeze({
  plinthDark: paint('timber', 0x362315),
  walnutTrim: paint('timber', 0x4d321d),
  oakDark: paint('timber', 0x624126),
  oakMain: paint('timber', 0x7e5534),
  oakPolished: paint('timber', 0x9c6e46),
  trayLining: paint('silk', 0x2d4a3a),
  brassDeep: paint('metal', 0x997228),
  brassBright: paint('metal', 0xd6a944),
  ironDark: paint('metal', 0x282b32),
  plaqueBrass: paint('metal', 0xc99c3c),
});

function makeSocket(id, action, approach, contact, exit, yawRad = 0) {
  return Object.freeze({
    id,
    action,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
      yawRad,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
      yawRad,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
      yawRad,
    }),
  });
}

export const spec = Object.freeze({
  id: entryId,
  packId: 'pack_c1_furnishings_interior_fixtures',
  name: '橡木算盘掌柜柜台',
  nameEn: 'Carved Oak Shopkeeper Counter',
  lore: '晨星商行制式厚重橡木雕花掌柜柜台，防潮踢脚底座承托三扇浮雕护板与黄铜包角，宽厚打磨空置交易台面内嵌铜边找零凹盘，柜后配双层铜拉手账目抽屉与空置货品储藏格，前角嵌商号铜铭牌。',
  familyId: 'c1_family_shop_counters',
  variantId: 'oak_abacus_shop_counter',
  appearanceSignature: 'empty_carved_oak_shop_counter_coin_dish_drawers_guild_plaque',
  rarityTier: 1,
  sculptArchetype: 'oak_abacus_shop_counter',
  functionalSlotType: 'counter',
  footprintW: 3,
  footprintD: 1,
  purchaseCostGp: 78,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  grid: Object.freeze({ sx: GRID_SX, sy: GRID_SY, sz: GRID_SZ }),
  defaultPolityId: 'kingdom_morningstar',
  interactionActionId: 'trade_at_counter',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 3,
    displaySlotCapacity: 2,
    storageSlotCapacity: 14,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
  tags: Object.freeze(['furnishing', 'counter', 'shop', 'oak', 'kingdom_morningstar', 'atomic_host']),
});

const articulationMetadata = Object.freeze([
  Object.freeze({
    id: 'ledger_drawer_left',
    label: 'Left Brass-Handled Ledger & Cash Drawer',
    motion: 'slide',
    axis: Object.freeze([0, 0, -1]),
    distanceM: 0.34,
  }),
  Object.freeze({
    id: 'ledger_drawer_right',
    label: 'Right Brass-Handled Ledger & Cash Drawer',
    motion: 'slide',
    axis: Object.freeze([0, 0, -1]),
    distanceM: 0.34,
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'interior_shop_counter',
  functionalSlotType: 'counter',
  footprintW: 3,
  footprintD: 1,
  surfaceTopY: COUNTER_TOP_Y,
  storageProfile: Object.freeze({
    slots: 14,
    kind: 'shop_counter_drawer',
  }),
  articulationMetadata,
  interactionSockets: Object.freeze([
    makeSocket('customer_front', 'trade_at_counter', [0, 0, 0.92], [0, 0, 0.64], [0, 0, 1.02], Math.PI),
    makeSocket('clerk_rear', 'tend_shop_counter', [0, 0, -0.88], [0, 0, -0.62], [0, 0, -0.98], 0),
    makeSocket('guild_plaque_face', 'read_text', [-0.592, 0, 0.86], [-0.592, 0, 0.62], [-0.592, 0, 0.94], Math.PI),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_shopkeeper_clerk',
      kind: 'station',
      domain: 'shop',
      socket: 'clerk_rear',
      at: Object.freeze([0, 0, -0.56]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'surface_abacus_ledger',
      kind: 'surface',
      socket: 'clerk_rear',
      at: Object.freeze([-0.62, COUNTER_TOP_Y, 0.02]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['abacus', 'ledger_book', 'inkwell', 'quill_pen', 'balance_scale']),
      clearanceM: Object.freeze([0.58, 0.36, 0.48]),
    }),
    Object.freeze({
      id: 'surface_trade_center',
      kind: 'surface',
      socket: 'customer_front',
      at: Object.freeze([0, COUNTER_TOP_Y, 0.04]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['merchandise_box', 'coin_pouch', 'parcel', 'lantern_small', 'balance_scale']),
      clearanceM: Object.freeze([0.58, 0.42, 0.48]),
    }),
    Object.freeze({
      id: 'surface_coin_tray',
      kind: 'surface',
      socket: 'customer_front',
      at: Object.freeze([0.42, 0.976, 0.12]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['coin_pouch', 'coin_stack', 'wax_seal_kit', 'receipt_slip']),
      clearanceM: Object.freeze([0.3, 0.24, 0.24]),
    }),
    Object.freeze({
      id: 'display_front_left',
      kind: 'display',
      socket: 'customer_front',
      at: Object.freeze([-0.56, COUNTER_TOP_Y, 0.16]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['shop_ware', 'curio_item', 'potion_bottle', 'merchandise_box']),
      clearanceM: Object.freeze([0.46, 0.38, 0.28]),
    }),
    Object.freeze({
      id: 'display_front_right',
      kind: 'display',
      socket: 'customer_front',
      at: Object.freeze([0.68, COUNTER_TOP_Y, 0.12]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['shop_ware', 'curio_item', 'potion_bottle', 'merchandise_box']),
      clearanceM: Object.freeze([0.42, 0.38, 0.32]),
    }),
    Object.freeze({
      id: 'storage_drawer_left',
      kind: 'storage',
      socket: 'clerk_rear',
      at: Object.freeze([-0.42, 0.78, -0.18]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['ledger_book', 'coin_pouch', 'receipt_slip', 'wax_seal_kit', 'abacus']),
      slots: 4,
    }),
    Object.freeze({
      id: 'storage_drawer_right',
      kind: 'storage',
      socket: 'clerk_rear',
      at: Object.freeze([0.42, 0.78, -0.18]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['ledger_book', 'coin_pouch', 'receipt_slip', 'wax_seal_kit', 'abacus']),
      slots: 4,
    }),
    Object.freeze({
      id: 'storage_under_cubbies',
      kind: 'storage',
      socket: 'clerk_rear',
      at: Object.freeze([0, 0.42, -0.18]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['merchandise_box', 'shop_ware', 'parcel', 'supply_crate']),
      slots: 6,
    }),
    Object.freeze({
      id: 'text_guild_plaque',
      kind: 'text',
      socket: 'guild_plaque_face',
      at: Object.freeze([-0.592, 0.776, 0.336]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function walkNodes(root, fn) {
  if (!root) return;
  fn(root);
  if (Array.isArray(root.children)) {
    for (const child of root.children) walkNodes(child, fn);
  }
}

function alignBuffersGroundZero(handle) {
  if (!handle?.object3D) return;
  let minY = Infinity;
  let maxY = -Infinity;
  walkNodes(handle.object3D, (node) => {
    const pos = node.geometry?.attributes?.position;
    const arr = pos?.array;
    if (!arr || !arr.length) return;
    for (let i = 1; i < arr.length; i += 3) {
      const y = arr[i];
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  });
  if (!Number.isFinite(minY)) return;
  if (Math.abs(minY) > 1e-6) {
    walkNodes(handle.object3D, (node) => {
      const pos = node.geometry?.attributes?.position;
      const arr = pos?.array;
      if (!arr || !arr.length) return;
      for (let i = 1; i < arr.length; i += 3) {
        arr[i] -= minY;
      }
      pos.needsUpdate = true;
      node.geometry.computeBoundingBox?.();
      node.geometry.computeBoundingSphere?.();
    });
    if (handle.bounds?.min && handle.bounds?.max) {
      handle.bounds.min.y = 0;
      handle.bounds.max.y = Number((maxY - minY).toFixed(4));
    }
  } else if (handle.bounds?.min) {
    handle.bounds.min.y = 0;
  }
  handle.groundOffsetY = 0;
}

export function build(id = entryId, ctx = {}) {
  const lod = ctx?.lod ?? ctx?.lodLevel ?? 0;
  const isHighDetail = lod === 0;
  const g = grid(GRID_SX, GRID_SY, GRID_SZ, VOXEL_SIZE_METERS);

  // 1. Moisture-proof molded plinth base & recessed kickplate flush at Y = 0 (y = 0..7)
  g.box(6, 0, 6, 128, 4, 46, P.plinthDark, 'timber');
  // Recessed front toe-kick shadow strip
  g.clearBox(12, 0, 45, 122, 3, 46);
  // Stepped upper plinth molding ledge (y = 5..7)
  g.box(7, 5, 7, 127, 7, 45, P.walnutTrim, 'timber');
  if (isHighDetail) {
    // Brass scuff-plate corner protectors on front-left & front-right base
    g.box(6, 1, 44, 11, 5, 46, P.brassDeep, 'brass');
    g.box(123, 1, 44, 128, 5, 46, P.brassDeep, 'brass');
  }

  // 2. Main carved oak counter carcass (x = 8..126, y = 8..57, z = 8..44)
  g.box(8, 8, 8, 126, 57, 44, P.oakMain, 'timber');

  // Front four vertical fluted pilasters dividing apron into 3 carved wainscot panels
  for (const px of [8, 46, 84, 121]) {
    g.box(px, 8, 43, px + 5, 57, 45, P.oakDark, 'timber');
    if (isHighDetail) {
      // Twin vertical decorative flutes carved down each pilaster face
      g.clearBox(px + 1, 13, 45, px + 1, 52, 45);
      g.clearBox(px + 4, 13, 45, px + 4, 52, 45);
    }
  }

  // Three carved coffered wainscot panels across customer-facing front (z = 42..45)
  for (const [bx0, bx1] of [
    [16, 43],
    [54, 81],
    [92, 119],
  ]) {
    // Outer raised molding frame
    g.box(bx0, 11, 44, bx1, 52, 45, P.walnutTrim, 'timber');
    // Recessed inner coffer field
    g.clearBox(bx0 + 3, 14, 44, bx1 - 3, 49, 45);
    g.box(bx0 + 3, 14, 43, bx1 - 3, 49, 43, P.oakPolished, 'timber');
    if (isHighDetail) {
      // Inner raised beveled panel plaque & center diamond relief boss
      g.box(bx0 + 6, 17, 44, bx1 - 6, 46, 44, P.oakMain, 'timber');
      const midX = Math.round((bx0 + bx1) / 2);
      const midY = 31;
      g.box(midX - 3, midY - 3, 45, midX + 3, midY + 3, 45, P.oakDark, 'timber');
      g.box(midX - 1, midY - 1, 45, midX + 1, midY + 1, 45, P.brassDeep, 'brass');
    }
  }

  // Side carved wainscot panels on left (x = 7..9) & right (x = 125..127)
  for (const sx of [8, 126]) {
    const outX = sx === 8 ? 7 : 127;
    g.box(outX, 12, 13, outX, 51, 39, P.walnutTrim, 'timber');
    g.clearBox(outX, 15, 16, outX, 48, 36);
    g.box(sx, 15, 16, sx, 48, 36, P.oakPolished, 'timber');
  }

  // Riveted brass corner L-brackets at base, waist, and crown of front corners
  for (const [cx, cz] of [
    [7, 43],
    [124, 43],
    [7, 7],
    [124, 7],
  ]) {
    for (const by of [8, 31, 53]) {
      g.box(cx, by, cz, cx + 3, by + 3, cz + 3, P.brassBright, 'brass');
      if (isHighDetail) {
        g.set(cx + 1, by + 1, cz === 43 ? 46 : 7, P.ironDark, 'iron');
      }
    }
  }

  // 3. Clerk-side (rear, z = 8..38) truly hollowed empty stock cubbies & double-tier brass-handled ledger drawers
  // Hollow out three spacious lower open stock cubbies (y = 9..39, z = 8..38)
  g.clearBox(14, 9, 8, 48, 39, 38);
  g.clearBox(52, 9, 8, 82, 39, 38);
  g.clearBox(86, 9, 8, 120, 39, 38);
  // Mid-height oak divider shelf inside all three cubbies (y = 23..24)
  g.box(14, 23, 10, 48, 24, 38, P.oakPolished, 'timber');
  g.box(52, 23, 10, 82, 24, 38, P.oakPolished, 'timber');
  g.box(86, 23, 10, 120, 24, 38, P.oakPolished, 'timber');

  // Upper clerk-side twin brass-handled ledger & cash drawers (y = 42..55, z = 8..11)
  for (const [dx0, dx1] of [
    [14, 64],
    [70, 120],
  ]) {
    // Recessed drawer reveal seam
    g.clearBox(dx0, 42, 8, dx1, 55, 9);
    // Raised oak drawer front panel
    g.box(dx0 + 1, 43, 8, dx1 - 1, 54, 10, P.oakDark, 'timber');
    const dMid = Math.round((dx0 + dx1) / 2);
    // Bowed brass bail pull handle & keyhole escutcheon
    g.box(dMid - 5, 48, 7, dMid + 5, 50, 8, P.brassBright, 'brass');
    g.clearBox(dMid - 3, 48, 7, dMid + 3, 49, 7);
    g.box(dMid - 1, 52, 7, dMid + 1, 53, 8, P.brassDeep, 'brass');
    if (isHighDetail) {
      g.set(dMid, 52, 7, P.ironDark, 'iron');
    }
  }

  // 4. Front-left corner iron-framed merchant guild brass nameplate plaque (x = 16..43, y = 44..52, z = 45..47)
  g.box(16, 44, 45, 43, 52, 46, P.ironDark, 'iron');
  g.box(18, 45, 46, 41, 51, 47, P.plaqueBrass, 'brass');
  if (isHighDetail) {
    g.set(17, 45, 46, P.brassBright, 'brass');
    g.set(42, 45, 46, P.brassBright, 'brass');
    g.set(17, 51, 46, P.brassBright, 'brass');
    g.set(42, 51, 46, P.brassBright, 'brass');
  }

  // 5. Wide polished empty oak transaction countertop (x = 5..129, y = 58..61, top = 0.992m, z = 5..47)
  g.box(5, 58, 5, 129, 61, 47, P.oakPolished, 'timber');
  // Dark walnut under-bevel crown molding directly beneath countertop overhang
  g.box(6, 56, 6, 128, 57, 46, P.walnutTrim, 'timber');
  if (isHighDetail) {
    // Chamfered outer bullnose bottom edge along countertop overhang
    g.clearBox(5, 58, 47, 129, 58, 47);
    g.clearBox(5, 58, 5, 129, 58, 5);
    // Subtle dark walnut decorative inlay border across top perimeter
    g.box(7, 61, 7, 127, 61, 7, P.walnutTrim, 'timber');
    g.box(7, 61, 45, 127, 61, 45, P.walnutTrim, 'timber');
    g.box(7, 61, 7, 7, 61, 45, P.walnutTrim, 'timber');
    g.box(127, 61, 7, 127, 61, 45, P.walnutTrim, 'timber');
  }

  // Built-in recessed brass-rimmed coin-change dish on front-right countertop (x = 84..102, z = 28..40)
  g.box(84, 60, 28, 102, 61, 40, P.brassBright, 'brass');
  g.clearBox(86, 61, 30, 100, 61, 38);
  g.box(86, 60, 30, 100, 60, 38, P.trayLining, 'silk');

  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, ctx, {
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: [],
    kineticParts: [],
  });

  alignBuffersGroundZero(handle);
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticMetadata = articulationMetadata;
  handle.groundOffsetY = 0;

  return handle;
}
