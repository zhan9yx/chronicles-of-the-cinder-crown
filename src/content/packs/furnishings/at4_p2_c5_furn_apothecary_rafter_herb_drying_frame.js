/**
 * @file src/content/packs/furnishings/at4_p2_c5_furn_apothecary_rafter_herb_drying_frame.js
 * Phase 2 (S2_PHASE2) Wave P2A07 Seat 2 — Atomic Host Remaster:
 * `c5_furn_apothecary_rafter_herb_drying_frame` (药剂师悬梁落地式草药风干挂架 / Apothecary Timber Herb-Drying Frame)
 *
 * Pure empty freestanding mortise-and-tenon apothecary timber herb-drying frame host:
 * - Heavy tarred-walnut floor sled runners & angled knee-braced twin side uprights flush at Y = 0
 * - Bottom & waist-level ventilated slatted cedar drying tray racks (completely empty)
 * - Overhead exposed roof-rafter crossbeam with carved timber corbels & wrought-iron truss straps
 * - Three-tier turned wooden hanging dowels fitted with rows of empty forged-iron J-hooks
 * - Strictly ZERO baked herb bundles, dried flowers, apothecary jars, baskets, or mortars
 */

import {
  finish,
  grid,
  paint,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_furn_apothecary_rafter_herb_drying_frame';

const VOXEL_SIZE_METERS = 0.015;
const GRID_SX = 96;
const GRID_SY = 128;
const GRID_SZ = 46;
const BOTTOM_TRAY_TOP_Y = 0.285;
const WAIST_TRAY_TOP_Y = 0.735;

const P = Object.freeze({
  tarredWalnut: paint('timber', 0x3b281a),
  walnutDark: paint('timber', 0x563924),
  cedarMain: paint('timber', 0x825937),
  cedarLight: paint('timber', 0xa6794d),
  dowelWood: paint('endgrain', 0xb98c5c),
  ironDark: paint('metal', 0x262930),
  ironMid: paint('metal', 0x4b515c),
  brassPin: paint('metal', 0xc99c3c),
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
  name: '药剂师悬梁草药风干挂架',
  nameEn: 'Apothecary Timber Rafter Herb-Drying Frame',
  lore: '林地与百草药房常见的落地立柱式木构草药风干挂架，厚重榫卯底座与双侧立柱承托仿屋梁横木，下配多层圆木挂杆与锻铁挂钩排及双层通风栅格晾晒托盘架，专供悬束风干与分拣药草。',
  familyId: 'c5_family_apothecary_fixtures',
  variantId: 'apothecary_rafter_herb_drying_frame',
  appearanceSignature: 'empty_freestanding_timber_herb_drying_rack_iron_hooks_slatted_trays',
  rarityTier: 1,
  sculptArchetype: 'apothecary_rafter_herb_drying_frame',
  functionalSlotType: 'display_shelf',
  footprintW: 2,
  footprintD: 1,
  purchaseCostGp: 98,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  grid: Object.freeze({ sx: GRID_SX, sy: GRID_SY, sz: GRID_SZ }),
  defaultPolityId: 'concord_emerald_bough',
  interactionActionId: 'hang_drying_herb_bundles',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 5,
    displaySlotCapacity: 6,
    storageSlotCapacity: 12,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
  tags: Object.freeze(['furnishing', 'display_shelf', 'apothecary', 'herb_drying_rack', 'concord_emerald_bough', 'atomic_host']),
});

const articulationMetadata = Object.freeze([
  Object.freeze({
    id: 'removable_mid_drying_screen',
    label: 'Removable Mid Slatted Herb-Drying Tray',
    motion: 'slide',
    axis: Object.freeze([0, 0, 1]),
    distanceM: 0.36,
    removable: true,
  }),
  Object.freeze({
    id: 'sliding_iron_hook_row',
    label: 'Sliding Forged-Iron Herb Hook Bar',
    motion: 'slide',
    axis: Object.freeze([1, 0, 0]),
    distanceM: 0.14,
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'apothecary_drying_frame',
  functionalSlotType: 'display_shelf',
  footprintW: 2,
  footprintD: 1,
  surfaceTopY: WAIST_TRAY_TOP_Y,
  storageProfile: Object.freeze({
    slots: 12,
    kind: 'herb_drying_rack',
  }),
  articulationMetadata,
  interactionSockets: Object.freeze([
    makeSocket('rack_front', 'inspect_drying_herb_bundles', [0, 0, 0.88], [0, 0, 0.62], [0, 0, 0.96], Math.PI),
    makeSocket('rack_rear', 'inspect_drying_herb_bundles', [0, 0, -0.88], [0, 0, -0.62], [0, 0, -0.96], 0),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'display_hook_upper_left',
      kind: 'display',
      socket: 'rack_front',
      at: Object.freeze([-0.36, 1.56, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['herb_bundle', 'dried_flower_bundle', 'medicinal_root', 'garlic_braid']),
      clearanceM: Object.freeze([0.3, 0.26, 0.26]),
    }),
    Object.freeze({
      id: 'display_hook_upper_center',
      kind: 'display',
      socket: 'rack_front',
      at: Object.freeze([0, 1.56, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['herb_bundle', 'dried_flower_bundle', 'medicinal_root', 'garlic_braid']),
      clearanceM: Object.freeze([0.3, 0.26, 0.26]),
    }),
    Object.freeze({
      id: 'display_hook_upper_right',
      kind: 'display',
      socket: 'rack_front',
      at: Object.freeze([0.36, 1.56, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['herb_bundle', 'dried_flower_bundle', 'medicinal_root', 'garlic_braid']),
      clearanceM: Object.freeze([0.3, 0.26, 0.26]),
    }),
    Object.freeze({
      id: 'display_hook_mid_left',
      kind: 'display',
      socket: 'rack_front',
      at: Object.freeze([-0.36, 1.29, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['herb_bundle', 'dried_flower_bundle', 'medicinal_root', 'garlic_braid']),
      clearanceM: Object.freeze([0.3, 0.26, 0.26]),
    }),
    Object.freeze({
      id: 'display_hook_mid_center',
      kind: 'display',
      socket: 'rack_front',
      at: Object.freeze([0, 1.29, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['herb_bundle', 'dried_flower_bundle', 'medicinal_root', 'garlic_braid']),
      clearanceM: Object.freeze([0.3, 0.26, 0.26]),
    }),
    Object.freeze({
      id: 'display_hook_mid_right',
      kind: 'display',
      socket: 'rack_front',
      at: Object.freeze([0.36, 1.29, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['herb_bundle', 'dried_flower_bundle', 'medicinal_root', 'garlic_braid']),
      clearanceM: Object.freeze([0.3, 0.26, 0.26]),
    }),
    Object.freeze({
      id: 'surface_drying_tray_mid',
      kind: 'surface',
      socket: 'rack_front',
      at: Object.freeze([0, WAIST_TRAY_TOP_Y, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['herb_bundle', 'herb_sieve', 'mortar_pestle', 'apothecary_jar', 'foraging_basket']),
      clearanceM: Object.freeze([0.96, 0.3, 0.38]),
    }),
    Object.freeze({
      id: 'surface_drying_tray_bottom',
      kind: 'surface',
      socket: 'rack_front',
      at: Object.freeze([0, BOTTOM_TRAY_TOP_Y, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['foraging_basket', 'herb_sack', 'apothecary_jar', 'drying_screen']),
      clearanceM: Object.freeze([0.96, 0.38, 0.38]),
    }),
    Object.freeze({
      id: 'storage_hooks_batch',
      kind: 'storage',
      socket: 'rack_front',
      at: Object.freeze([0, 1.02, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['herb_bundle', 'dried_flower_bundle', 'medicinal_root', 'apothecary_herb']),
      slots: 6,
    }),
    Object.freeze({
      id: 'storage_trays_batch',
      kind: 'storage',
      socket: 'rack_rear',
      at: Object.freeze([0, 0.32, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['herb_bundle', 'foraging_basket', 'apothecary_herb', 'dried_petals']),
      slots: 6,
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

function buildSlattedTray(g, yBottom, isHighDetail) {
  // Outer walnut tray frame (x = 14..82, z = 10..36, y = yBottom..yBottom+4)
  g.box(14, yBottom, 10, 82, yBottom + 4, 36, P.walnutDark, 'timber');
  // Hollow out interior tray well
  g.clearBox(16, yBottom + 2, 12, 80, yBottom + 5, 34);
  // Ventilated cedar airflow slats across tray floor (y = yBottom..yBottom+1)
  g.box(16, yBottom, 12, 80, yBottom + 1, 34, P.cedarLight, 'timber');
  if (isHighDetail) {
    // Carve clean airflow slots between slats
    for (let sx = 19; sx <= 77; sx += 4) {
      g.clearBox(sx, yBottom, 13, sx, yBottom + 1, 33);
    }
    // Iron corner reinforcement straps on tray corners
    for (const [cx, cz] of [
      [14, 10],
      [80, 10],
      [14, 34],
      [80, 34],
    ]) {
      g.box(cx, yBottom + 1, cz, cx + 2, yBottom + 3, cz + 2, P.ironDark, 'metal');
    }
  }
}

function buildHangingDowelWithHooks(g, yBar, isHighDetail) {
  // Turned cylindrical wooden hanging dowel spanning between side uprights (x = 15..81)
  g.box(15, yBar, 22, 81, yBar + 2, 24, P.dowelWood, 'endgrain');
  if (isHighDetail) {
    // End socket iron rings where dowel enters uprights
    g.box(15, yBar - 1, 21, 16, yBar + 3, 25, P.ironDark, 'metal');
    g.box(80, yBar - 1, 21, 81, yBar + 3, 25, P.ironDark, 'metal');
  }
  // Row of 5 empty forged-iron J-hooks spaced evenly along the dowel
  const hookXs = [22, 35, 48, 61, 74];
  for (const hx of hookXs) {
    // Upper iron ring collar wrapping dowel
    g.box(hx, yBar, 21, hx + 1, yBar + 2, 25, P.ironDark, 'metal');
    // Vertical hook shank descending from dowel
    g.box(hx, yBar - 5, 23, hx + 1, yBar - 1, 23, P.ironMid, 'metal');
    // Open curved bottom hook tip curving forward (+Z)
    g.box(hx, yBar - 6, 23, hx + 1, yBar - 6, 25, P.ironMid, 'metal');
    g.box(hx, yBar - 5, 25, hx + 1, yBar - 4, 25, P.ironDark, 'metal');
  }
}

export function build(id = entryId, ctx = {}) {
  const lod = ctx?.lod ?? ctx?.lodLevel ?? 0;
  const isHighDetail = lod === 0;
  const g = grid(GRID_SX, GRID_SY, GRID_SZ, VOXEL_SIZE_METERS);

  // 1. Heavy tarred-walnut floor sled runners flush at Y = 0 (y = 0..5)
  for (const sx of [8, 80]) {
    g.box(sx, 0, 6, sx + 8, 2, 40, P.tarredWalnut, 'timber');
    g.box(sx, 3, 6, sx + 8, 5, 40, P.walnutDark, 'timber');
    if (isHighDetail) {
      // Chamfered sled toes at front & rear ends
      g.clearBox(sx, 4, 6, sx + 8, 5, 7);
      g.clearBox(sx, 4, 39, sx + 8, 5, 40);
      // Center floor-clearance arch under sled runner
      g.clearBox(sx, 0, 18, sx + 8, 1, 28);
    }
  }

  // Twin mortised lower longitudinal floor stretchers connecting left & right sleds (y = 3..6)
  g.box(16, 3, 12, 80, 6, 15, P.walnutDark, 'timber');
  g.box(16, 3, 31, 80, 6, 34, P.walnutDark, 'timber');

  // 2. Twin heavy upright side posts (x = 9..15 & x = 81..87, y = 5..121, z = 20..26)
  for (const px of [9, 81]) {
    g.box(px, 5, 20, px + 6, 121, 26, P.cedarMain, 'timber');
    // Symmetrical angled mortise-and-tenon knee braces from sled runners up to posts
    for (let i = 0; i < 11; i += 1) {
      g.box(px + 1, 6 + i, 9 + i, px + 5, 8 + i, 11 + i, P.walnutDark, 'timber');
      g.box(px + 1, 6 + i, 37 - i, px + 5, 8 + i, 35 - i, P.walnutDark, 'timber');
    }
    // Side vertical support cleats for the two slatted drying trays
    g.box(px + 1, 6, 11, px + 5, 48, 13, P.walnutDark, 'timber');
    g.box(px + 1, 6, 33, px + 5, 48, 35, P.walnutDark, 'timber');
    if (isHighDetail) {
      // Wrought-iron post collar straps & brass mortise pins
      for (const cy of [20, 50, 114]) {
        g.box(px - 1, cy, 19, px + 7, cy + 2, 27, P.ironDark, 'metal');
        g.set(px + 3, cy + 1, 19, P.brassPin, 'metal');
        g.set(px + 3, cy + 1, 27, P.brassPin, 'metal');
      }
      // Subtle vertical corner chamfers along upper post shafts
      g.clearBox(px, 56, 20, px, 110, 20);
      g.clearBox(px + 6, 56, 20, px + 6, 110, 20);
      g.clearBox(px, 56, 26, px, 110, 26);
      g.clearBox(px + 6, 56, 26, px + 6, 110, 26);
    }
  }

  // 3. Bottom & waist-level empty ventilated slatted herb-drying tray racks
  buildSlattedTray(g, 14, isHighDetail); // top at y = 19 * 0.015 = 0.285m
  buildSlattedTray(g, 44, isHighDetail); // top at y = 49 * 0.015 = 0.735m

  // 4. Overhead exposed roof-rafter crossbeam (x = 4..92, y = 116..123, z = 18..28)
  g.box(4, 116, 18, 92, 123, 28, P.walnutDark, 'timber');
  // Sloped decorative rafter cap molding along top ridge
  g.box(3, 124, 19, 93, 125, 27, P.tarredWalnut, 'timber');
  if (isHighDetail) {
    // Beveled overhanging rafter beam ends
    g.clearBox(4, 116, 18, 6, 118, 28);
    g.clearBox(90, 116, 18, 92, 118, 28);
    // Wrought-iron truss straps binding rafter to twin uprights
    for (const bx of [11, 83]) {
      g.box(bx, 115, 17, bx + 2, 126, 29, P.ironDark, 'metal');
      g.set(bx + 1, 120, 17, P.brassPin, 'metal');
      g.set(bx + 1, 120, 29, P.brassPin, 'metal');
    }
  }
  // Carved diagonal timber corbels under rafter beam
  for (let i = 0; i < 9; i += 1) {
    g.box(16 + i, 107 + i, 21, 18 + i, 109 + i, 25, P.cedarMain, 'timber');
    g.box(79 - i, 107 + i, 21, 77 - i, 109 + i, 25, P.cedarMain, 'timber');
  }

  // 5. Three tiers of turned wooden hanging dowels with empty forged-iron J-hook rows
  buildHangingDowelWithHooks(g, 106, isHighDetail);
  buildHangingDowelWithHooks(g, 88, isHighDetail);
  buildHangingDowelWithHooks(g, 70, isHighDetail);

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
