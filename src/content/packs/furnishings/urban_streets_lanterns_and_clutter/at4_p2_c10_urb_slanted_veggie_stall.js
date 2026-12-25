/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/at4_p2_c10_urb_slanted_veggie_stall.js
 * Phase 2 (S2_PHASE2) Wave P2A03 Seat neon02 — Atomic Host Remaster:
 * `c10_urb_slanted_veggie_stall` (斜坡鲜蔬菜摊 / Slanted Cedar Fresh-Vegetable Market Stall)
 *
 * Pure empty morning-market cedar timber slanted produce stall host:
 * - Four moisture-proof corner stone/tarred-timber foot plinths flush at Y = 0
 * - Forward-slanted three-compartment ventilated cedar produce trough with front retaining lip
 * - Lower open-slat reserve-crate storage shelf off the ground
 * - Right-side cantilevered empty weighing & tally side-board on timber corbels
 * - Overhead slanted timber awning frame with compliant cloth canopy & hanging price-board sign
 * - Strictly ZERO baked vegetables, baskets, steelyard scales, or coin pouches
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_urb_slanted_veggie_stall';

const VOXEL_SIZE_METERS = 0.017;
const GRID_SX = 98;
const GRID_SY = 112;
const GRID_SZ = 60;
const LOWER_SHELF_TOP_Y = 0.238;
const WEIGH_BOARD_TOP_Y = 0.799;

const P = Object.freeze({
  plinthStone: paint('ashlar', 0x6c6e72),
  tarredCedar: paint('timber', 0x452d1b),
  darkCedar: paint('timber', 0x694527),
  cedarMain: paint('timber', 0x996b3f),
  cedarLight: paint('timber', 0xb88b59),
  signFace: paint('endgrain', 0xd8c194),
  ironDark: paint('metal', 0x2b2f36),
  ironMid: paint('metal', 0x4e545e),
  ironRivet: paint('metal', 0x6f7682),
  brassHook: paint('metal', 0xc89a38),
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
  packId: 'pack_c10_urban_streets_lanterns_and_clutter',
  name: '斜坡鲜蔬菜摊',
  nameEn: 'Slanted Cedar Fresh-Vegetable Market Stall',
  lore: '早市市井常见的杉木双坡遮阳斜格鲜蔬摊，四角防潮墩脚配下层通透备货搁架，上设前倾三分格木条蔬果槽与前挡缘，右侧伸出称重记账小板，檐下悬价目木牌与遮阳篷布。',
  familyId: 'c10_family_market_stalls_crates_carts',
  variantId: 'slanted_veggie_stall',
  appearanceSignature: 'empty_slanted_cedar_three_bin_veggie_stall_awning_price_board',
  rarityTier: 1,
  sculptArchetype: 'slanted_veggie_stall',
  functionalSlotType: 'display_shelf',
  footprintW: 2,
  footprintD: 1,
  purchaseCostGp: 28,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  grid: Object.freeze({ sx: GRID_SX, sy: GRID_SY, sz: GRID_SZ }),
  defaultPolityId: 'kingdom_morningstar',
  interactionActionId: 'browse_fresh_vegetable_stall',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 3,
    displaySlotCapacity: 3,
    storageSlotCapacity: 8,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
  tags: Object.freeze(['furnishing', 'urban', 'market_stall', 'produce_stall', 'display', 'atomic_host']),
});

const articulationMetadata = Object.freeze([
  Object.freeze({
    id: 'price_board_swing',
    label: 'Hanging Wooden Price-Board Sign',
    motion: 'hinge',
    axis: Object.freeze([1, 0, 0]),
    angleRad: 0.18,
  }),
  Object.freeze({
    id: 'weigh_board_fold_leaf',
    label: 'Right Side Weighing & Tally Leaf',
    motion: 'hinge',
    axis: Object.freeze([0, 0, 1]),
    angleRad: -1.45,
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'urban_produce_stall',
  functionalSlotType: 'display_shelf',
  footprintW: 2,
  footprintD: 1,
  surfaceTopY: WEIGH_BOARD_TOP_Y,
  storageProfile: Object.freeze({
    slots: 8,
    kind: 'produce_stall',
  }),
  articulationMetadata,
  interactionSockets: Object.freeze([
    makeSocket('browse_front', 'browse_fresh_vegetable_stall', [0, 0, 0.92], [0, 0, 0.66], [0, 0, 0.98], Math.PI),
    makeSocket('vendor_rear', 'vend_produce_stall', [0, 0, -0.88], [0, 0, -0.62], [0, 0, -0.96], 0),
    makeSocket('weigh_right', 'weigh_produce', [1.14, 0, 0.05], [0.92, 0, 0.05], [1.2, 0, 0.05], -Math.PI / 2),
    makeSocket('price_board_face', 'read_text', [-0.39, 0, 0.88], [-0.39, 0, 0.64], [-0.39, 0, 0.94], Math.PI),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_veggie_vendor',
      kind: 'station',
      domain: 'market',
      socket: 'vendor_rear',
      at: Object.freeze([0, 0, -0.58]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'display_bin_left',
      kind: 'display',
      socket: 'browse_front',
      at: Object.freeze([-0.41, 0.72, 0.02]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['fresh_vegetable', 'root_produce', 'leafy_greens', 'gourd_produce', 'produce_basket']),
      clearanceM: Object.freeze([0.34, 0.36, 0.48]),
    }),
    Object.freeze({
      id: 'display_bin_center',
      kind: 'display',
      socket: 'browse_front',
      at: Object.freeze([-0.05, 0.72, 0.02]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['fresh_vegetable', 'root_produce', 'leafy_greens', 'gourd_produce', 'produce_basket']),
      clearanceM: Object.freeze([0.34, 0.36, 0.48]),
    }),
    Object.freeze({
      id: 'display_bin_right',
      kind: 'display',
      socket: 'browse_front',
      at: Object.freeze([0.31, 0.72, 0.02]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['fresh_vegetable', 'root_produce', 'leafy_greens', 'gourd_produce', 'produce_basket']),
      clearanceM: Object.freeze([0.34, 0.36, 0.48]),
    }),
    Object.freeze({
      id: 'surface_weighing_board',
      kind: 'surface',
      socket: 'weigh_right',
      at: Object.freeze([0.64, WEIGH_BOARD_TOP_Y, 0.05]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['steelyard_scale', 'tally_slate', 'coin_pouch', 'produce_basket', 'lantern_small']),
      clearanceM: Object.freeze([0.26, 0.34, 0.36]),
    }),
    Object.freeze({
      id: 'surface_lower_shelf',
      kind: 'surface',
      socket: 'browse_front',
      at: Object.freeze([0, LOWER_SHELF_TOP_Y, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['produce_basket', 'cargo_crate', 'burlap_sack', 'wooden_bucket']),
      clearanceM: Object.freeze([1.1, 0.34, 0.46]),
    }),
    Object.freeze({
      id: 'storage_under_left',
      kind: 'storage',
      socket: 'browse_front',
      at: Object.freeze([-0.32, LOWER_SHELF_TOP_Y, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['fresh_vegetable', 'produce_basket', 'cargo_crate', 'burlap_sack']),
      slots: 4,
    }),
    Object.freeze({
      id: 'storage_under_right',
      kind: 'storage',
      socket: 'browse_front',
      at: Object.freeze([0.32, LOWER_SHELF_TOP_Y, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['fresh_vegetable', 'produce_basket', 'cargo_crate', 'burlap_sack']),
      slots: 4,
    }),
    Object.freeze({
      id: 'text_price_board',
      kind: 'text',
      socket: 'price_board_face',
      at: Object.freeze([-0.39, 1.36, 0.32]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

const CLOTH_PARTS = Object.freeze([
  Object.freeze({
    name: 'awning_canopy',
    position: Object.freeze([-0.102, 1.746, -0.017]),
    size: Object.freeze([1.34, 0.90]),
    rotation: Object.freeze([-1.2552, 0, 0]),
    tint: 0x3b6e4c,
    pin: 'top',
    amplitude: 0.028,
    phase: 0.2,
  }),
  Object.freeze({
    name: 'awning_front_valance',
    position: Object.freeze([-0.102, 1.544, 0.438]),
    size: Object.freeze([1.34, 0.125]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0x315e40,
    pin: 'top',
    amplitude: 0.036,
    phase: 0.65,
  }),
]);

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

  // 1. Four moisture-proof corner stone/tarred-timber foot plinths flush at Y = 0
  const postSpecs = [
    { x: 9, z: 10, topY: 104 }, // rear-left
    { x: 76, z: 10, topY: 104 }, // rear-right
    { x: 9, z: 42, topY: 91 }, // front-left
    { x: 76, z: 42, topY: 91 }, // front-right
  ];
  for (const ps of postSpecs) {
    // Dressed stone moisture plinth flush at y = 0..3
    g.box(ps.x - 1, 0, ps.z - 1, ps.x + 6, 3, ps.z + 6, P.plinthStone, 'ashlar');
    // Tarred cedar post foot collar (y = 4..8)
    g.box(ps.x, 4, ps.z, ps.x + 5, 8, ps.z + 5, P.tarredCedar, 'timber');
    // Main cedar corner post rising to awning eaves
    g.box(ps.x, 9, ps.z, ps.x + 5, ps.topY, ps.z + 5, P.darkCedar, 'timber');
    if (isHighDetail) {
      // Wrought-iron post shoe straps & upper knee-joint collars
      g.box(ps.x - 1, 5, ps.z - 1, ps.x + 6, 6, ps.z + 6, P.ironDark, 'iron');
      g.box(ps.x - 1, 36, ps.z - 1, ps.x + 6, 38, ps.z + 6, P.ironDark, 'iron');
      g.set(ps.x + 2, 37, ps.z - 1, P.ironRivet(ps.x + 2, 37, ps.z - 1), 'iron');
      g.set(ps.x + 2, 37, ps.z + 6, P.ironRivet(ps.x + 2, 37, ps.z + 6), 'iron');
      // Chamfered corner flutes along upper post shafts
      g.clearBox(ps.x, 54, ps.z, ps.x, ps.topY - 8, ps.z);
      g.clearBox(ps.x + 5, 54, ps.z, ps.x + 5, ps.topY - 8, ps.z);
      g.clearBox(ps.x, 54, ps.z + 5, ps.x, ps.topY - 8, ps.z + 5);
      g.clearBox(ps.x + 5, 54, ps.z + 5, ps.x + 5, ps.topY - 8, ps.z + 5);
    }
  }

  // Lower perimeter stretchers binding corner posts (y = 9..12)
  g.box(14, 9, 11, 76, 12, 14, P.darkCedar, 'timber');
  g.box(14, 9, 43, 76, 12, 46, P.darkCedar, 'timber');
  g.box(10, 9, 15, 13, 12, 42, P.darkCedar, 'timber');
  g.box(77, 9, 15, 80, 12, 42, P.darkCedar, 'timber');

  // 2. Lower open-slat reserve-crate storage shelf (y = 12..13, top = 0.238m)
  for (let sz = 15; sz <= 41; sz += 4) {
    g.box(14, 12, sz, 76, 13, sz + 2, sz % 8 === 3 ? P.cedarLight : P.cedarMain, 'timber');
  }
  // Center underside bearer joist for lower shelf
  g.box(43, 10, 14, 47, 11, 43, P.darkCedar, 'timber');

  // 3. Forward-slanted three-compartment ventilated cedar produce trough (x = 12..78, z = 13..46)
  // Slopes smoothly from rear y = 47 (z = 13) down to front y = 37 (z = 46)
  for (let z = 13; z <= 45; z += 1) {
    const t = (z - 13) / 32;
    const bedY = Math.round(47 - t * 10);
    // Side walls rising 6 voxels above sloped slat bed
    g.box(12, bedY, z, 14, bedY + 6, z, P.darkCedar, 'timber');
    g.box(76, bedY, z, 78, bedY + 6, z, P.darkCedar, 'timber');
    // Two internal dividers creating 3 crisp empty produce compartments (x = 34..35, x = 55..56)
    g.box(34, bedY, z, 35, bedY + 5, z, P.cedarMain, 'timber');
    g.box(55, bedY, z, 56, bedY + 5, z, P.cedarMain, 'timber');
    // Alternating ventilated slats (2-voxel plank, 1-voxel drainage slot at LOD0)
    if (!isHighDetail || (z - 13) % 3 !== 2) {
      g.box(15, bedY, z, 75, bedY + 1, z, (z % 2 === 0) ? P.cedarMain : P.cedarLight, 'timber');
    }
    // Underside longitudinal support rails under left, center, right bays
    if (z % 2 === 0 || !isHighDetail) {
      g.box(22, bedY - 2, z, 25, bedY - 1, z, P.darkCedar, 'timber');
      g.box(44, bedY - 2, z, 46, bedY - 1, z, P.darkCedar, 'timber');
      g.box(65, bedY - 2, z, 68, bedY - 1, z, P.darkCedar, 'timber');
    }
  }
  // Rear backrest board & front retaining lip rail
  g.box(12, 46, 12, 78, 54, 14, P.darkCedar, 'timber');
  g.box(12, 36, 45, 78, 43, 47, P.cedarMain, 'timber');
  if (isHighDetail) {
    // Forged iron corner straps & top wear rail on front retaining lip
    g.box(12, 43, 45, 78, 43, 47, P.ironMid, 'iron');
    g.box(11, 37, 45, 13, 42, 48, P.ironDark, 'iron');
    g.box(77, 37, 45, 79, 42, 48, P.ironDark, 'iron');
    g.set(12, 40, 48, P.brassHook(12, 40, 48), 'brass');
    g.set(78, 40, 48, P.brassHook(78, 40, 48), 'brass');
  }

  // Diagonal knee braces from front/rear posts supporting the produce trough
  for (let i = 0; i < 9; i += 1) {
    g.box(15 + i, 28 + i, 12, 17 + i, 30 + i, 14, P.darkCedar, 'timber');
    g.box(75 - i, 28 + i, 12, 73 - i, 30 + i, 14, P.darkCedar, 'timber');
    g.box(15 + i, 26 + i, 43, 17 + i, 28 + i, 45, P.darkCedar, 'timber');
    g.box(75 - i, 26 + i, 43, 73 - i, 28 + i, 45, P.darkCedar, 'timber');
  }

  // 4. Right-side cantilevered empty weighing & tally side-board (x = 81..94, z = 20..44, y = 44..46)
  g.box(80, 44, 20, 94, 46, 44, P.cedarLight, 'timber');
  // Low back lip on side-board so weights or slate cannot slide off the rear
  g.box(80, 47, 20, 94, 49, 21, P.darkCedar, 'timber');
  // Two diagonal timber corbel brackets supporting the cantilevered side-board
  for (let i = 0; i < 10; i += 1) {
    g.box(81 + i, 34 + i, 23, 83 + i, 36 + i, 25, P.darkCedar, 'timber');
    g.box(81 + i, 34 + i, 39, 83 + i, 36 + i, 41, P.darkCedar, 'timber');
  }
  if (isHighDetail) {
    // Iron edge-guard band & brass scale-hanging hook under outer edge
    g.box(94, 44, 21, 95, 46, 43, P.ironDark, 'iron');
    g.box(94, 41, 31, 96, 44, 33, P.brassHook, 'brass');
  }

  // 5. Overhead slanted cedar awning rafter frame (z = 6..55, pitching y = 106 -> y = 90)
  // Rear ridge beam & front eave purlin
  g.box(7, 102, 10, 84, 106, 15, P.darkCedar, 'timber');
  g.box(7, 89, 42, 84, 93, 47, P.darkCedar, 'timber');
  // Five parallel slanted rafters
  for (const rx of [10, 28, 45, 62, 79]) {
    for (let z = 6; z <= 55; z += 1) {
      const t = (z - 6) / 49;
      const ry = Math.round(106 - t * 16);
      g.box(rx, ry, z, rx + 3, ry + 2, z, P.cedarMain, 'timber');
    }
  }
  // Front wooden eave fascia board with scalloped market trim
  g.box(7, 87, 54, 84, 91, 56, P.darkCedar, 'timber');
  if (isHighDetail) {
    for (let sx = 9; sx <= 80; sx += 6) {
      g.box(sx, 85, 55, sx + 3, 86, 56, P.cedarLight, 'timber');
    }
  }

  // 6. Hanging wooden price-board sign under front-left eave (x = 15..38, y = 74..84, z = 47..49)
  // Twin iron suspension links from front purlin
  g.box(18, 84, 47, 19, 89, 48, P.ironDark, 'iron');
  g.box(34, 84, 47, 35, 89, 48, P.ironDark, 'iron');
  // Wrought-iron backing frame
  g.box(15, 74, 47, 38, 84, 48, P.ironDark, 'iron');
  // Pale endgrain cedar signboard face for text port
  g.box(17, 75, 48, 36, 83, 49, P.signFace, 'endgrain');
  if (isHighDetail) {
    g.set(16, 75, 48, P.brassHook(16, 75, 48), 'brass');
    g.set(37, 75, 48, P.brassHook(37, 75, 48), 'brass');
    g.set(16, 83, 48, P.brassHook(16, 83, 48), 'brass');
    g.set(37, 83, 48, P.brassHook(37, 83, 48), 'brass');
    g.box(18, 76, 49, 35, 76, 49, P.cedarLight, 'timber');
    g.box(18, 82, 49, 35, 82, 49, P.cedarLight, 'timber');
  }

  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, { ...ctx, lodLevel: lod }, {
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: CLOTH_PARTS,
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
