/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/at4_p2_c8_str_alley_clothesline_rack.js
 * Phase 2 (S2_PHASE2) Wave P2A11 Seat 2 — Atomic Host Remaster:
 * `c8_str_alley_clothesline_rack` (市镇巷道木构晾衣架 / Back-Alley Timber Dual-Bar Clothesline Rack)
 *
 * Pure empty urban back-alley freestanding timber-and-iron dual-bar clothesline rack host:
 * - Heavy tarred-oak A-frame / cross-trestle base sleds with forged-iron corner brackets flush at Y = 0
 * - Wind-braced stepped twin side uprights with diagonal timber struts & iron tie-straps
 * - High and low stepped smooth wooden drying poles fitted with forged-iron rope-tie rings
 * - Bottom elevated open-slat laundry-basket shelf (completely empty)
 * - Strictly ZERO baked laundry garments, bedsheets, wash tubs, soap bars, or clothespin baskets
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_str_alley_clothesline_rack';

const VOXEL_SIZE_METERS = 0.018;
const GRID_SX = 112;
const GRID_SY = 104;
const GRID_SZ = 52;
const SHELF_TOP_Y = 0.27;

const P = Object.freeze({
  tarredOak: paint('timber', 0x3b281a),
  oakDark: paint('timber', 0x5c3d24),
  pineMain: paint('timber', 0x87603b),
  pineLight: paint('timber', 0xaa8155),
  poleSmooth: paint('endgrain', 0xc29a68),
  ironDark: paint('metal', 0x262930),
  ironMid: paint('metal', 0x4b515c),
  ironRivet: paint('metal', 0x6f7682),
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
  packId: 'pack_c8_living_town_streets_and_squares',
  name: '市镇巷道木构晾衣架',
  nameEn: 'Back-Alley Timber Dual-Bar Clothesline Rack',
  lore: '市井石板巷尾常见的落地木铁结合双杆晾衣架，带锻铁角码的厚木A字防风底座承托高低错落两根光滑横木挂杆，两端嵌拉绳铁环，底部配透气条板搁篮架。',
  familyId: 'c8_family_alleyway_corners',
  variantId: 'alley_clothesline_rack',
  appearanceSignature: 'empty_timber_iron_dual_bar_alley_clothesline_rack_slatted_shelf',
  rarityTier: 0,
  sculptArchetype: 'alley_clothesline_rack',
  functionalSlotType: 'decor',
  footprintW: 3,
  footprintD: 1,
  purchaseCostGp: 24,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  grid: Object.freeze({ sx: GRID_SX, sy: GRID_SY, sz: GRID_SZ }),
  defaultPolityId: 'kingdom_morningstar',
  interactionActionId: 'hang_laundry_clothesline',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 2,
    displaySlotCapacity: 4,
    storageSlotCapacity: 8,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
  tags: Object.freeze(['town_street', 'alley_corner', 'clothesline', 'drying_rack', 'atomic_host']),
});

const articulationMetadata = Object.freeze([
  Object.freeze({
    id: 'upper_drying_pole_removable',
    label: 'Removable Upper Timber Drying Pole',
    motion: 'slide',
    axis: Object.freeze([0, 1, 0]),
    distanceM: 0.14,
    removable: true,
  }),
  Object.freeze({
    id: 'lower_drying_pole_removable',
    label: 'Removable Lower Timber Drying Pole',
    motion: 'slide',
    axis: Object.freeze([0, 1, 0]),
    distanceM: 0.14,
    removable: true,
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'urban_clothesline_rack',
  functionalSlotType: 'decor',
  footprintW: 3,
  footprintD: 1,
  surfaceTopY: SHELF_TOP_Y,
  storageProfile: Object.freeze({
    slots: 8,
    kind: 'clothesline_rack',
  }),
  articulationMetadata,
  interactionSockets: Object.freeze([
    makeSocket('rack_front', 'hang_laundry_clothesline', [0, 0, 0.92], [0, 0, 0.64], [0, 0, 1.02], Math.PI),
    makeSocket('rack_rear', 'hang_laundry_clothesline', [0, 0, -0.92], [0, 0, -0.64], [0, 0, -1.02], 0),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'display_high_bar_left',
      kind: 'display',
      socket: 'rack_rear',
      at: Object.freeze([-0.4, 1.656, -0.08]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['pouch', 'emblem', 'badge', 'lantern', 'scroll', 'parchment']),
      clearanceM: Object.freeze([0.72, 0.78, 0.24]),
    }),
    Object.freeze({
      id: 'display_high_bar_right',
      kind: 'display',
      socket: 'rack_rear',
      at: Object.freeze([0.4, 1.656, -0.08]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['pouch', 'emblem', 'badge', 'lantern', 'scroll', 'parchment']),
      clearanceM: Object.freeze([0.72, 0.78, 0.24]),
    }),
    Object.freeze({
      id: 'display_low_bar_left',
      kind: 'display',
      socket: 'rack_front',
      at: Object.freeze([-0.4, 1.314, 0.12]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['pouch', 'emblem', 'badge', 'lantern', 'scroll', 'parchment']),
      clearanceM: Object.freeze([0.72, 0.68, 0.24]),
    }),
    Object.freeze({
      id: 'display_low_bar_right',
      kind: 'display',
      socket: 'rack_front',
      at: Object.freeze([0.4, 1.314, 0.12]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['pouch', 'emblem', 'badge', 'lantern', 'scroll', 'parchment']),
      clearanceM: Object.freeze([0.72, 0.68, 0.24]),
    }),
    Object.freeze({
      id: 'surface_basket_shelf_left',
      kind: 'surface',
      socket: 'rack_front',
      at: Object.freeze([-0.36, SHELF_TOP_Y, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['laundry_basket', 'wash_tub', 'clothespin_box', 'soap_bar', 'wooden_bucket']),
      clearanceM: Object.freeze([0.68, 0.56, 0.46]),
    }),
    Object.freeze({
      id: 'surface_basket_shelf_right',
      kind: 'surface',
      socket: 'rack_front',
      at: Object.freeze([0.36, SHELF_TOP_Y, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['laundry_basket', 'wash_tub', 'clothespin_box', 'soap_bar', 'wooden_bucket']),
      clearanceM: Object.freeze([0.68, 0.56, 0.46]),
    }),
    Object.freeze({
      id: 'storage_drying_bars',
      kind: 'storage',
      socket: 'rack_front',
      at: Object.freeze([0, 1.48, 0.02]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['laundry_garment', 'linen_sheet', 'towel_cloth', 'cloak_cloth']),
      slots: 4,
    }),
    Object.freeze({
      id: 'storage_bottom_slats',
      kind: 'storage',
      socket: 'rack_front',
      at: Object.freeze([0, SHELF_TOP_Y, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['laundry_basket', 'wash_tub', 'clothespin_box', 'soap_bar']),
      slots: 4,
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

function buildDryingPole(g, yCenter, zCenter, isHighDetail) {
  // Smooth cylindrical wooden drying bar spanning full width (x = 7..105)
  g.box(7, yCenter - 1, zCenter - 1, 105, yCenter + 1, zCenter + 1, P.poleSmooth, 'endgrain');
  // Turned darker wooden end-caps preventing hangers/ropes from slipping off
  g.box(6, yCenter - 2, zCenter - 2, 7, yCenter + 2, zCenter + 2, P.oakDark, 'timber');
  g.box(105, yCenter - 2, zCenter - 2, 106, yCenter + 2, zCenter + 2, P.oakDark, 'timber');
  // Forged-iron U-saddle cradles mounting the bar onto left (x = 12..16) & right (x = 96..100) posts
  for (const sx of [12, 96]) {
    g.box(sx, yCenter - 3, zCenter - 2, sx + 4, yCenter, zCenter + 2, P.ironDark, 'forged_metal');
    if (isHighDetail) {
      g.set(sx + 2, yCenter - 2, zCenter - 2, P.ironRivet, 'iron');
      g.set(sx + 2, yCenter - 2, zCenter + 2, P.ironRivet, 'iron');
    }
  }
  // Outward-facing forged-iron guy-rope tie rings at both pole ends
  for (const rx of [4, 107]) {
    g.box(rx, yCenter - 2, zCenter - 1, rx + 1, yCenter + 1, zCenter + 1, P.ironMid, 'forged_metal');
    g.clearBox(rx, yCenter - 1, zCenter, rx + 1, yCenter, zCenter);
  }
}

export function build(id = entryId, ctx = {}) {
  const lod = ctx?.lod ?? ctx?.lodLevel ?? 0;
  const isHighDetail = lod === 0;
  const g = grid(GRID_SX, GRID_SY, GRID_SZ, VOXEL_SIZE_METERS);

  // 1. Heavy tarred-oak A-frame / cross-trestle ground sleds flush at Y = 0 (y = 0..4)
  for (const sx of [10, 94]) {
    g.box(sx, 0, 6, sx + 8, 2, 46, P.tarredOak, 'timber');
    g.box(sx, 3, 6, sx + 8, 4, 46, P.oakDark, 'timber');
    if (isHighDetail) {
      // Chamfered sled ends & center rainwater drainage arch
      g.clearBox(sx, 3, 6, sx + 8, 4, 7);
      g.clearBox(sx, 3, 45, sx + 8, 4, 46);
      g.clearBox(sx, 0, 22, sx + 8, 1, 30);
    }
  }

  // 2. Wind-braced stepped side timber uprights & diagonal A-frame struts
  for (const px of [12, 96]) {
    // Tall rear-offset upright post for upper drying bar (z = 19..23, y = 5..91)
    g.box(px, 5, 19, px + 4, 91, 23, P.pineMain, 'timber');
    // Stepped front-offset upright post for lower drying bar (z = 30..34, y = 5..72)
    g.box(px, 5, 30, px + 4, 72, 34, P.pineMain, 'timber');
    // Horizontal side tie-bars uniting the twin uprights into a rigid wind-proof ladder frame
    for (const ty of [12, 42, 66]) {
      g.box(px + 1, ty, 14, px + 3, ty + 3, 38, P.oakDark, 'timber');
    }
    // Symmetrical diagonal A-frame wind-brace struts rising from sled ends up to uprights
    for (let i = 0; i < 12; i += 1) {
      g.box(px + 1, 5 + i * 2, 8 + i, px + 3, 7 + i * 2, 10 + i, P.oakDark, 'timber');
      g.box(px + 1, 5 + i * 2, 44 - i, px + 3, 7 + i * 2, 42 - i, P.oakDark, 'timber');
    }
    // Forged-iron base corner L-brackets & mid-height iron reinforcement collars
    g.box(px - 1, 4, 18, px + 5, 8, 24, P.ironDark, 'forged_metal');
    g.box(px - 1, 4, 29, px + 5, 8, 35, P.ironDark, 'forged_metal');
    if (isHighDetail) {
      g.set(px + 2, 6, 18, P.ironRivet, 'iron');
      g.set(px + 2, 6, 35, P.ironRivet, 'iron');
      // Mid-height iron line-cleat eyes on outer faces
      const eyeX = px === 12 ? 10 : 101;
      g.box(eyeX, 52, 20, eyeX + 1, 55, 22, P.ironMid, 'forged_metal');
      g.clearBox(eyeX, 53, 21, eyeX + 1, 54, 21);
    }
  }

  // Upper longitudinal wind-brace knee struts connecting uprights to lower stretcher
  for (let i = 0; i < 8; i += 1) {
    g.box(17 + i, 15 + i, 20, 19 + i, 17 + i, 22, P.oakDark, 'timber');
    g.box(95 - i, 15 + i, 20, 93 - i, 17 + i, 22, P.oakDark, 'timber');
    g.box(17 + i, 83 + i, 20, 19 + i, 85 + i, 22, P.oakDark, 'timber');
    g.box(95 - i, 83 + i, 20, 93 - i, 85 + i, 22, P.oakDark, 'timber');
  }

  // 3. Bottom elevated empty slatted laundry-basket rack shelf (y = 12..14, top = 0.270m)
  // Front & rear longitudinal bearer rails
  g.box(16, 11, 13, 96, 14, 15, P.oakDark, 'timber');
  g.box(16, 11, 37, 96, 14, 39, P.oakDark, 'timber');
  // Spaced ventilated pine slats running along X across z = 16..36
  for (let sz = 16; sz <= 34; sz += 4) {
    g.box(16, 13, sz, 96, 14, sz + 2, sz % 8 === 0 ? P.pineLight : P.pineMain, 'timber');
  }
  // Center cross-support cleat under basket shelf
  g.box(54, 10, 13, 58, 12, 39, P.oakDark, 'timber');

  // 4. High & low stepped smooth wooden drying poles with wrought-iron rope-tie rings
  buildDryingPole(g, 93, 21, isHighDetail); // High bar (~1.674m)
  buildDryingPole(g, 74, 32, isHighDetail); // Low bar (~1.332m)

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
