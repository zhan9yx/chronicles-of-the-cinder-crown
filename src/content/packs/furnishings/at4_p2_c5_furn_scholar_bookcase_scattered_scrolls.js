/**
 * @file src/content/packs/furnishings/at4_p2_c5_furn_scholar_bookcase_scattered_scrolls.js
 * Phase 2 (S2_PHASE2) Wave P2A09 Seat 2 — Atomic Host Remaster:
 * `c5_furn_scholar_bookcase_scattered_scrolls` (学者书柜与空置卷轴架 / Tall Carved Walnut Scholar Bookcase)
 *
 * Pure empty scholar-study tall carved walnut bookcase & diagonal scroll-cubby rack host:
 * - Moisture-proof stepped dark walnut plinth base flush at Y = 0
 * - Lower double-leaf coffered cabinet doors & twin folio drawers with brass pulls
 * - Overhanging empty waist reading ledge (Y = 0.640m)
 * - Mid-upper truly hollowed four-tier wide book bays framed by carved fluted pilasters
 * - Right-side built-in empty diagonal X-lattice scroll pigeonhole rack
 * - Molded classical crown cornice pediment & engraved brass library index plaque
 * - Strictly ZERO baked books, parchment scrolls, inkwells, candlesticks, or magnifying glasses
 */

import {
  finish,
  grid,
  paint,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_furn_scholar_bookcase_scattered_scrolls';

const VOXEL_SIZE_METERS = 0.016;
const GRID_SX = 132;
const GRID_SY = 136;
const GRID_SZ = 48;
const WAIST_LEDGE_Y = 0.64;

const P = Object.freeze({
  plinthDark: paint('timber', 0x331f14),
  walnutDark: paint('timber', 0x472c1c),
  walnutMain: paint('timber', 0x633e27),
  walnutWarm: paint('timber', 0x805336),
  cedarLattice: paint('timber', 0x9b6b45),
  ironDark: paint('metal', 0x262930),
  brassDeep: paint('metal', 0x997024),
  brassBright: paint('metal', 0xd6a644),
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
  name: '学者书柜与空置卷轴架',
  nameEn: 'Tall Carved Walnut Scholar Bookcase and Scroll Rack',
  lore: '学者书房三开间高挑胡桃木雕花书柜，防潮踢脚底座上设双扇嵌板地柜与卷宗抽屉，中上层真挖空四层宽敞书格配雕花壁柱，右侧内置斜向交叉空置卷轴格子架，冠顶设线脚檐口与铜铭牌。',
  familyId: 'c5_family_scholar_library',
  variantId: 'scholar_bookcase_scattered_scrolls',
  appearanceSignature: 'empty_tall_walnut_bookcase_four_shelves_diagonal_scroll_pigeonholes',
  rarityTier: 2,
  sculptArchetype: 'scholar_bookcase_scattered_scrolls',
  functionalSlotType: 'display_shelf',
  footprintW: 3,
  footprintD: 1,
  purchaseCostGp: 142,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  grid: Object.freeze({ sx: GRID_SX, sy: GRID_SY, sz: GRID_SZ }),
  defaultPolityId: 'neutral_astral_monastic_order',
  interactionActionId: 'browse_scholar_bookcase',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 6,
    displaySlotCapacity: 5,
    storageSlotCapacity: 22,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
  tags: Object.freeze(['furnishing', 'display_shelf', 'bookcase', 'scholar', 'scroll_rack', 'neutral_astral_monastic_order', 'atomic_host']),
});

const articulationMetadata = Object.freeze([
  Object.freeze({
    id: 'lower_cabinet_door_left',
    label: 'Left Lower Coffered Bookcase Door',
    motion: 'hinge',
    axis: Object.freeze([0, 1, 0]),
    angleRad: -1.7,
  }),
  Object.freeze({
    id: 'lower_cabinet_door_right',
    label: 'Right Lower Coffered Bookcase Door',
    motion: 'hinge',
    axis: Object.freeze([0, 1, 0]),
    angleRad: 1.7,
  }),
  Object.freeze({
    id: 'folio_drawer_upper',
    label: 'Upper Right Folio Drawer',
    motion: 'slide',
    axis: Object.freeze([0, 0, 1]),
    distanceM: 0.34,
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'scholar_bookcase',
  functionalSlotType: 'display_shelf',
  footprintW: 3,
  footprintD: 1,
  surfaceTopY: WAIST_LEDGE_Y,
  storageProfile: Object.freeze({
    slots: 22,
    kind: 'scholar_bookcase',
  }),
  articulationMetadata,
  interactionSockets: Object.freeze([
    makeSocket('bookcase_front', 'browse_scholar_bookcase', [-0.24, 0, 0.92], [-0.24, 0, 0.64], [-0.24, 0, 1.02], Math.PI),
    makeSocket('scroll_rack_front', 'browse_scroll_rack', [0.6, 0, 0.92], [0.6, 0, 0.64], [0.6, 0, 1.02], Math.PI),
    makeSocket('library_plaque_face', 'read_text', [0, 0, 0.88], [0, 0, 0.62], [0, 0, 0.96], Math.PI),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'display_books_tier_1',
      kind: 'display',
      socket: 'bookcase_front',
      at: Object.freeze([-0.26, 0.656, 0.02]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['book_tome', 'codex', 'scroll_case', 'curio_item', 'hourglass']),
      clearanceM: Object.freeze([0.96, 0.28, 0.34]),
    }),
    Object.freeze({
      id: 'display_books_tier_2',
      kind: 'display',
      socket: 'bookcase_front',
      at: Object.freeze([-0.26, 0.992, 0.02]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['book_tome', 'codex', 'scroll_case', 'curio_item', 'hourglass']),
      clearanceM: Object.freeze([0.96, 0.28, 0.34]),
    }),
    Object.freeze({
      id: 'display_books_tier_3',
      kind: 'display',
      socket: 'bookcase_front',
      at: Object.freeze([-0.26, 1.312, 0.02]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['book_tome', 'codex', 'scroll_case', 'curio_item', 'hourglass']),
      clearanceM: Object.freeze([0.96, 0.28, 0.34]),
    }),
    Object.freeze({
      id: 'display_books_tier_4',
      kind: 'display',
      socket: 'bookcase_front',
      at: Object.freeze([-0.26, 1.632, 0.02]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['book_tome', 'codex', 'scroll_case', 'curio_item', 'hourglass']),
      clearanceM: Object.freeze([0.96, 0.28, 0.34]),
    }),
    Object.freeze({
      id: 'display_scroll_cubbies',
      kind: 'display',
      socket: 'scroll_rack_front',
      at: Object.freeze([0.6, 1.12, 0.02]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['parchment_scroll', 'scroll_tube', 'map_roll', 'treatise_roll', 'parchment_sheet', 'ledger_book']),
      clearanceM: Object.freeze([0.46, 1.1, 0.34]),
    }),
    Object.freeze({
      id: 'surface_reading_ledge',
      kind: 'surface',
      socket: 'bookcase_front',
      at: Object.freeze([0, WAIST_LEDGE_Y, 0.19]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['parchment_scroll', 'book_tome', 'inkwell', 'candlestick', 'magnifying_glass']),
      clearanceM: Object.freeze([1.8, 0.28, 0.16]),
    }),
    Object.freeze({
      id: 'storage_lower_cabinet',
      kind: 'storage',
      socket: 'bookcase_front',
      at: Object.freeze([-0.26, 0.36, 0.04]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['book_tome', 'codex', 'parchment_scroll', 'folio_binder', 'inkwell']),
      slots: 8,
    }),
    Object.freeze({
      id: 'storage_upper_shelves',
      kind: 'storage',
      socket: 'bookcase_front',
      at: Object.freeze([-0.26, 1.28, 0.02]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['book_tome', 'codex', 'treatise_roll', 'ledger_book']),
      slots: 8,
    }),
    Object.freeze({
      id: 'storage_scroll_pigeonholes',
      kind: 'storage',
      socket: 'scroll_rack_front',
      at: Object.freeze([0.6, 1.12, 0.02]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['parchment_scroll', 'scroll_tube', 'map_roll', 'treatise_roll']),
      slots: 6,
    }),
    Object.freeze({
      id: 'text_library_plaque',
      kind: 'text',
      socket: 'library_plaque_face',
      at: Object.freeze([0, 2.008, 0.256]),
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

  // 1. Moisture-proof stepped dark walnut plinth base flush at Y = 0 (y = 0..7)
  g.box(5, 0, 6, 127, 4, 42, P.plinthDark, 'timber');
  g.clearBox(10, 0, 41, 122, 2, 42);
  g.box(6, 5, 7, 126, 7, 41, P.walnutDark, 'timber');

  // 2. Lower base cabinet (x = 7..125, y = 8..36, z = 8..40) with double-leaf doors & twin folio drawers
  g.box(7, 8, 8, 125, 36, 40, P.walnutMain, 'timber');
  // Left & center twin coffered cabinet doors (x = 12..46 & x = 50..84)
  for (const [dx0, dx1] of [
    [12, 46],
    [50, 84],
  ]) {
    g.box(dx0, 10, 40, dx1, 34, 41, P.walnutDark, 'timber');
    if (isHighDetail) {
      g.clearBox(dx0 + 3, 13, 41, dx1 - 3, 31, 41);
      g.box(dx0 + 5, 15, 41, dx1 - 5, 29, 41, P.walnutWarm, 'timber');
    }
    // Forged brass door pull handle & keyhole
    const handleX = dx0 === 12 ? dx1 - 4 : dx0 + 4;
    g.box(handleX - 1, 20, 41, handleX + 1, 26, 42, P.brassBright, 'brass');
    if (isHighDetail) {
      g.set(handleX, 23, 42, P.ironDark, 'iron');
    }
  }
  // Right lower bay: two stacked folio drawers with bowed brass pulls (x = 89..120)
  for (const [dy0, dy1] of [
    [10, 21],
    [23, 34],
  ]) {
    g.box(89, dy0, 40, 120, dy1, 41, P.walnutDark, 'timber');
    const dMidY = Math.round((dy0 + dy1) / 2);
    g.box(101, dMidY - 1, 41, 108, dMidY + 1, 42, P.brassBright, 'brass');
    if (isHighDetail) {
      g.clearBox(102, dMidY, 42, 107, dMidY, 42);
    }
  }

  // Overhanging waist reading & scroll-unrolling ledge (y = 37..39, top = 0.640m)
  g.box(5, 37, 6, 127, 39, 43, P.walnutWarm, 'timber');
  if (isHighDetail) {
    g.clearBox(5, 37, 43, 127, 37, 43);
  }

  // 3. Upper tall bookcase carcass (x = 7..125, y = 40..123, z = 8..36)
  g.box(7, 40, 8, 125, 123, 36, P.walnutMain, 'timber');

  // Truly hollow out Left & Center wide book bays (x = 12..45 & x = 50..83, y = 40..121, z = 12..36)
  g.clearBox(12, 40, 12, 45, 121, 36);
  g.clearBox(50, 40, 12, 83, 121, 36);

  // Install four crisp empty walnut bookshelves across both left & center bays (creating 4 spacious tiers)
  for (const sy of [40, 60, 80, 100]) {
    g.box(12, sy, 12, 45, sy + 1, 35, P.walnutWarm, 'timber');
    g.box(50, sy, 12, 83, sy + 1, 35, P.walnutWarm, 'timber');
    if (isHighDetail) {
      // Dark walnut front lip molding on each shelf edge
      g.box(12, sy, 35, 45, sy + 1, 36, P.walnutDark, 'timber');
      g.box(50, sy, 35, 83, sy + 1, 36, P.walnutDark, 'timber');
    }
  }

  // 4. Right bay: truly hollowed built-in diagonal X-lattice empty scroll pigeonhole rack (x = 88..119, y = 40..121)
  g.clearBox(88, 40, 12, 119, 121, 36);
  // Horizontal divider shelves splitting scroll bay into 3 stacked lattice modules
  for (const ry of [40, 67, 94]) {
    g.box(88, ry, 12, 119, ry + 1, 35, P.walnutWarm, 'timber');
  }
  // Diagonal X-cross cedar scroll pigeonhole partitions inside each of the 3 modules
  for (const yBase of [42, 69, 96]) {
    for (let step = 0; step <= 24; step += 1) {
      const dxA = 89 + Math.round((step / 24) * 29);
      const dxB = 118 - Math.round((step / 24) * 29);
      const py = yBase + step;
      if (py <= yBase + 24) {
        g.box(dxA, py, 13, Math.min(119, dxA + 1), py, 34, P.cedarLattice, 'timber');
        g.box(Math.max(88, dxB - 1), py, 13, dxB, py, 34, P.cedarLattice, 'timber');
      }
    }
  }

  // Four carved fluted vertical pilasters framing the front of the bookcase (y = 40..123)
  for (const px of [7, 46, 84, 120]) {
    g.box(px, 40, 35, px + 4, 123, 37, P.walnutDark, 'timber');
    if (isHighDetail) {
      g.clearBox(px + 1, 45, 37, px + 1, 118, 37);
      g.clearBox(px + 3, 45, 37, px + 3, 118, 37);
      // Brass capital rings at top & bottom of each pilaster
      g.box(px, 41, 36, px + 4, 42, 38, P.brassDeep, 'brass');
      g.box(px, 120, 36, px + 4, 121, 38, P.brassDeep, 'brass');
    }
  }

  // 5. Classical molded crown cornice pediment & brass library catalog plaque (y = 122..135)
  g.box(6, 123, 7, 126, 127, 38, P.walnutDark, 'timber');
  g.box(4, 128, 5, 128, 131, 40, P.plinthDark, 'timber');
  // Central stepped scholar's pediment crest
  g.box(44, 132, 8, 88, 133, 38, P.walnutDark, 'timber');
  g.box(52, 134, 10, 80, 135, 36, P.walnutWarm, 'timber');
  if (isHighDetail) {
    // Classical dentil tooth blocks tucked beneath front cornice overhang
    for (let dx = 8; dx <= 122; dx += 4) {
      g.box(dx, 126, 38, dx + 1, 127, 39, P.walnutWarm, 'timber');
    }
  }

  // Engraved brass library index plaque on center frieze (x = 48..84, y = 123..128, z = 38..40)
  g.box(48, 123, 38, 84, 128, 39, P.ironDark, 'iron');
  g.box(50, 124, 39, 82, 127, 40, P.plaqueBrass, 'brass');
  if (isHighDetail) {
    g.set(49, 124, 39, P.brassBright, 'brass');
    g.set(83, 124, 39, P.brassBright, 'brass');
    g.set(49, 127, 39, P.brassBright, 'brass');
    g.set(83, 127, 39, P.brassBright, 'brass');
  }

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
