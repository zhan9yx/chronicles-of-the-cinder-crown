/**
 * @file src/content/packs/furnishings/at4_p2_c5_furn_kitchen_hanging_copper_pans_hutch.js
 * Phase 2 (S2_PHASE2) Wave P2A08 Seat 3 Standalone Atomic Furnishing Module:
 * `c5_furn_kitchen_hanging_copper_pans_hutch` - 厨房悬铜锅碗橱柜 (Kitchen Hanging-Pan Dish Hutch).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: rustic manor-kitchen two-tier solid oak dresser hutch resting
 *     strictly flush on Y = 0 on a moisture-proof toe-kick plinth, featuring lower triple
 *     louvered/paneled cupboard doors with forged-iron hinges, upper utensil drawers with brass
 *     cup-pulls, a wide polished bare oak butcher-block prep countertop, vertical beadboard
 *     backboard, two pure empty plate-grooved display shelves, stepped crown cornice, and an
 *     overhead forged-iron pot rail fitted with 5 empty S-hooks.
 *  2. Strictly zero baked pickupable cookware or crockery (no baked copper skillets, stewpots,
 *     wooden spoons, bowls, plates, spice jars, or flour canisters); all hanging cookware, prep
 *     staging, dish display, and cupboard storage bind dynamically via `atomicSpec`.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     lazy evaluation (no top-level `build()`), valid `storageProfile.kind = 'kitchen_hutch_cupboard'`
 *     and `storageProfile.slots === sum(storage port slots) = 12`, static single-mesh hygiene
 *     (no `articulations`, `socket.part`, or `port.node`), flush floor grounding (`bufMinY === 0`,
 *     `groundOffsetY = 0`), and clean `kineticParts = []`.
 */

import {
  finish,
  grid,
  paint,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_furn_kitchen_hanging_copper_pans_hutch';

const VS = 0.016; // 16mm manor-kitchen oak cabinetry & forged-iron hanging rail joinery
const DIM_X = 132; // 2.112m hutch width
const DIM_Y = 122; // 1.952m total hutch height
const DIM_Z = 46; // 0.736m lower counter depth

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = +((55 + 1) * VS).toFixed(4); // 0.896m bare oak prep countertop

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

const ARTICULATION_METADATA = Object.freeze([]);

export const spec = Object.freeze({
  id: entryId,
  name: '厨房悬铜锅碗橱柜',
  nameEn: 'Kitchen Hanging-Pan Dish Hutch',
  category: 'furnishing',
  subCategory: 'kitchen_hanging_copper_pans_hutch',
  functionalSlotType: 'counter',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 1,
  heightM: +(120 * VS).toFixed(3),
  purchaseCostGp: 128,
  actionId: 'prep_food_at_kitchen_hutch',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 5,
    displaySlotCapacity: 4,
    storageSlotCapacity: 12,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
  discovery: Object.freeze({
    rarityTier: 1,
    provenanceEligible: false,
    familyId: 'c5_family_kitchen_hutches_and_dressers',
    variantId: 'kitchen_hanging_copper_pans_hutch_atomic',
    appearanceSignature: 'two_tier_oak_kitchen_hutch_louvered_doors_bare_prep_counter_grooved_shelves_iron_hook_rail',
    biomeTags: Object.freeze(['manor_kitchen', 'inn_kitchen']),
    cultureTags: Object.freeze(['kingdom_morningstar']),
    interactionPurpose: 'kitchen_cookware_hanging_prep_and_crockery_storage',
  }),
  palette: Object.freeze({
    oakDeep: 0x4b311f,
    oakMain: 0x734d31,
    oakWarm: 0x8e623f,
    oakPolish: 0xa67950,
    backboardLight: 0x9c724d,
    ironDark: 0x262b33,
    ironMid: 0x454e5a,
    copperCap: 0xc46b3b,
    brassPull: 0xd4a448,
  }),
  tags: Object.freeze(['furnishing', 'counter', 'kitchen_hutch', 'storage', 'cookware_rack', 'atomic_p2']),
});

const SOCK_FRONT_CENTER = Object.freeze({
  id: 'hutch_front_center',
  role: 'counter',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(66), y: 0, z: +(toLocalZ(42) + 0.54).toFixed(4) }),
    yaw: Math.PI,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(66), y: 0, z: +(toLocalZ(42) + 0.30).toFixed(4) }),
    yaw: Math.PI,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(66), y: 0, z: +(toLocalZ(42) + 0.68).toFixed(4) }),
    yaw: Math.PI,
  }),
});

const SOCK_FRONT_LEFT = Object.freeze({
  id: 'hutch_front_left',
  role: 'counter',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(36), y: 0, z: +(toLocalZ(42) + 0.54).toFixed(4) }),
    yaw: Math.PI,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(36), y: 0, z: +(toLocalZ(42) + 0.30).toFixed(4) }),
    yaw: Math.PI,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(36), y: 0, z: +(toLocalZ(42) + 0.68).toFixed(4) }),
    yaw: Math.PI,
  }),
});

const SOCK_FRONT_RIGHT = Object.freeze({
  id: 'hutch_front_right',
  role: 'counter',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(96), y: 0, z: +(toLocalZ(42) + 0.54).toFixed(4) }),
    yaw: Math.PI,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(96), y: 0, z: +(toLocalZ(42) + 0.30).toFixed(4) }),
    yaw: Math.PI,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(96), y: 0, z: +(toLocalZ(42) + 0.68).toFixed(4) }),
    yaw: Math.PI,
  }),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    kind: 'kitchen_hutch_cupboard',
    slots: 12,
    capacityKg: 160,
  }),
  interactionSockets: Object.freeze([
    SOCK_FRONT_CENTER,
    SOCK_FRONT_LEFT,
    SOCK_FRONT_RIGHT,
  ]),
  articulationMetadata: ARTICULATION_METADATA,
  kineticMetadata: ARTICULATION_METADATA,
  supportedActivities: Object.freeze([
    'prep_food_at_kitchen_hutch',
    'hang_copper_cookware',
    'store_kitchen_crockery_and_utensils',
  ]),
});

const PREP_COUNTER_ACCEPTS = Object.freeze([
  'cutting_board',
  'bowl',
  'plate',
  'jar',
  'canister',
  'pot',
  'pan',
  'utensil',
  'ingredient',
  'small_item',
]);

const DISH_SHELF_ACCEPTS = Object.freeze([
  'plate',
  'bowl',
  'jar',
  'spice_jar',
  'canister',
  'cup',
  'pitcher',
  'small_item',
]);

const HANGING_HOOK_ACCEPTS = Object.freeze([
  'pan',
  'skillet',
  'copper_pot',
  'ladle',
  'utensil',
  'herb_bundle',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'surface_prep_counter_left',
      kind: 'surface',
      socket: 'hutch_front_left',
      at: Object.freeze([toLocalX(38), SURFACE_TOP_Y, toLocalZ(30)]),
      accepts: PREP_COUNTER_ACCEPTS,
      clearanceM: Object.freeze([0.84, 0.34, 0.34]),
    }),
    Object.freeze({
      id: 'surface_prep_counter_right',
      kind: 'surface',
      socket: 'hutch_front_right',
      at: Object.freeze([toLocalX(94), SURFACE_TOP_Y, toLocalZ(30)]),
      accepts: PREP_COUNTER_ACCEPTS,
      clearanceM: Object.freeze([0.84, 0.34, 0.34]),
    }),
    Object.freeze({
      id: 'display_lower_dish_shelf',
      kind: 'display',
      socket: 'hutch_front_center',
      at: Object.freeze([toLocalX(66), toLocalY(81), toLocalZ(16)]),
      accepts: DISH_SHELF_ACCEPTS,
      clearanceM: Object.freeze([1.58, 0.24, 0.22]),
    }),
    Object.freeze({
      id: 'display_upper_dish_shelf',
      kind: 'display',
      socket: 'hutch_front_center',
      at: Object.freeze([toLocalX(66), toLocalY(100), toLocalZ(16)]),
      accepts: DISH_SHELF_ACCEPTS,
      clearanceM: Object.freeze([1.58, 0.22, 0.22]),
    }),
    Object.freeze({
      id: 'display_pan_hooks_west',
      kind: 'display',
      socket: 'hutch_front_left',
      at: Object.freeze([toLocalX(40), toLocalY(104), toLocalZ(27)]),
      accepts: HANGING_HOOK_ACCEPTS,
      clearanceM: Object.freeze([0.76, 0.36, 0.16]),
    }),
    Object.freeze({
      id: 'display_pan_hooks_east',
      kind: 'display',
      socket: 'hutch_front_right',
      at: Object.freeze([toLocalX(92), toLocalY(104), toLocalZ(27)]),
      accepts: HANGING_HOOK_ACCEPTS,
      clearanceM: Object.freeze([0.76, 0.36, 0.16]),
    }),
    Object.freeze({
      id: 'storage_lower_cupboards',
      kind: 'storage',
      socket: 'hutch_front_center',
      at: Object.freeze([toLocalX(66), toLocalY(24), toLocalZ(24)]),
      accepts: Object.freeze([
        'pot',
        'pan',
        'plate',
        'bowl',
        'canister',
        'jar',
        'provision_box',
        'kitchen_linen',
      ]),
      slots: 8,
    }),
    Object.freeze({
      id: 'storage_utensil_drawers',
      kind: 'storage',
      socket: 'hutch_front_center',
      at: Object.freeze([toLocalX(66), toLocalY(46), toLocalZ(24)]),
      accepts: Object.freeze([
        'utensil',
        'cutlery',
        'knife',
        'ladle',
        'spice_pouch',
        'kitchen_linen',
        'small_item',
      ]),
      slots: 4,
    }),
  ]),
});

function createPainters() {
  return {
    oakDeep: paint('timber', 0x4b311f),
    oakMain: paint('timber', 0x734d31),
    oakWarm: paint('timber', 0x8e623f),
    oakPolish: paint('timber', 0xa67950),
    backboardLight: paint('timber', 0x9c724d),
    ironDark: paint('metal', 0x262b33),
    ironMid: paint('metal', 0x454e5a),
    copperCap: paint('metal', 0xc46b3b),
    brassPull: paint('metal', 0xd4a448),
  };
}

function buildLowerBaseCabinet(g, P, isHighDetail) {
  // Moisture-proof dark-oak toe-kick plinth resting strictly flush on Y = 0 (y = 0..5)
  g.box(9, 0, 6, 123, 5, 37, P.oakDeep, 'timber');
  // Side floor runners flush on Y = 0
  g.box(8, 0, 6, 11, 5, 40, P.oakDeep, 'timber');
  g.box(121, 0, 6, 124, 5, 40, P.oakDeep, 'timber');

  // Main lower cupboard carcass (y = 6..52, x = 8..124, z = 6..40)
  g.box(8, 6, 6, 124, 52, 40, P.oakMain, 'timber');

  // Front stiles & horizontal drawer-cupboard divider rail (z = 40..41)
  g.box(8, 6, 40, 124, 8, 41, P.oakDeep, 'timber');
  g.box(8, 40, 40, 124, 42, 41, P.oakDeep, 'timber');
  for (const sx of [8, 46, 84, 122]) {
    g.box(sx, 6, 40, sx + 2, 52, 41, P.oakDeep, 'timber');
  }

  // Three upper utensil drawer fronts (y = 43..51) & lower louvered cupboard doors (y = 9..39)
  const bays = [
    [11, 45],
    [49, 83],
    [87, 121],
  ];
  for (let i = 0; i < bays.length; i += 1) {
    const [bx0, bx1] = bays[i];
    const midX = Math.round((bx0 + bx1) * 0.5);

    // Utensil drawer front panel + brass cup-pull handle
    g.box(bx0 + 1, 43, 40, bx1 - 1, 51, 41, P.oakWarm, 'timber');
    g.box(midX - 3, 46, 41, midX + 3, 48, 42, P.brassPull, MAT_METAL);

    // Lower cupboard door frame + recessed louvered slats
    g.box(bx0 + 1, 9, 40, bx1 - 1, 39, 41, P.oakWarm, 'timber');
    g.clearBox(bx0 + 4, 13, 41, bx1 - 4, 35, 41);

    if (isHighDetail) {
      // Horizontal wooden louver slats inside recessed door panel
      for (let ly = 15; ly <= 33; ly += 3) {
        g.box(bx0 + 5, ly, 40, bx1 - 5, ly + 1, 41, P.oakDeep, 'timber');
      }
      // Forged-iron strap hinges & vertical brass door pull
      const hingeX = i === 2 ? bx1 - 5 : bx0 + 1;
      const pullX = i === 2 ? bx0 + 3 : bx1 - 3;
      g.box(hingeX, 13, 41, hingeX + 4, 15, 41, P.ironDark, MAT_METAL);
      g.box(hingeX, 33, 41, hingeX + 4, 35, 41, P.ironDark, MAT_METAL);
      g.box(pullX, 22, 41, pullX + 1, 27, 42, P.brassPull, MAT_METAL);
    }
  }

  if (isHighDetail) {
    // Forged-iron scuff brackets on lower front plinth corners
    g.box(8, 0, 38, 10, 4, 40, P.ironDark, MAT_METAL);
    g.box(122, 0, 38, 124, 4, 40, P.ironDark, MAT_METAL);
  }

  // Thick bare butcher-block oak prep countertop (y = 53..55, x = 6..126, z = 5..42)
  // Completely bare and level at y = 55 -> SURFACE_TOP_Y = 0.896m
  g.box(6, 53, 5, 126, 54, 42, P.oakWarm, 'timber');
  g.box(7, 55, 6, 125, 55, 41, P.oakPolish, 'timber');
  if (isHighDetail) {
    // Subtle butcher-block plank seams flushed strictly at y = 55
    for (let px = 22; px <= 110; px += 16) {
      g.box(px, 55, 7, px, 55, 40, P.oakWarm, 'timber');
    }
  }
}

function buildUpperHutchAndShelves(g, P, isHighDetail) {
  // Vertical beadboard planked oak backboard (z = 6..8, y = 56..115, x = 10..122)
  g.box(10, 56, 6, 122, 115, 8, P.backboardLight, 'timber');
  if (isHighDetail) {
    // Vertical tongue-and-groove beadboard seam lines
    for (let vx = 16; vx <= 116; vx += 6) {
      g.box(vx, 57, 8, vx, 113, 8, P.oakMain, 'timber');
    }
  }

  // Twin stepped side cheek walls (x = 10..12 and x = 120..122, y = 56..115, z = 6..25)
  g.box(10, 56, 6, 12, 115, 25, P.oakMain, 'timber');
  g.box(120, 56, 6, 122, 115, 25, P.oakMain, 'timber');

  // Two pure empty dish-grooved display shelves (y = 78..80 and y = 97..99)
  for (const sy of [78, 97]) {
    g.box(13, sy, 9, 119, sy + 2, 24, P.oakWarm, 'timber');
    if (isHighDetail) {
      // Carved plate-standing groove near backboard & beveled front lip
      g.clearBox(15, sy + 2, 11, 117, sy + 2, 11);
      g.box(13, sy, 24, 119, sy + 1, 25, P.oakDeep, 'timber');
      // Small wooden shelf-support cleats under each shelf
      for (const kx of [13, 47, 85, 117]) {
        g.box(kx, sy - 2, 9, kx + 2, sy - 1, 22, P.oakDeep, 'timber');
      }
    }
  }

  // Stepped projecting crown cornice valance (y = 114..120, x = 6..126, z = 5..30)
  g.box(8, 114, 5, 124, 116, 28, P.oakDeep, 'timber');
  g.box(6, 117, 5, 126, 120, 30, P.oakMain, 'timber');
  if (isHighDetail) {
    // Decorative oak corbel brackets under cornice projection
    for (const cx of [10, 65, 120]) {
      g.box(cx, 110, 22, cx + 2, 114, 27, P.oakDeep, 'timber');
    }
    // Crown molding top bevel trim
    g.box(7, 120, 6, 125, 120, 29, P.oakPolish, 'timber');
  }
}

function buildOverheadIronHookRail(g, P, isHighDetail) {
  // Three forged-iron drop brackets suspending the pot rail from the cornice (x = 18, 66, 114)
  for (const bx of [18, 66, 114]) {
    g.box(bx - 1, 110, 26, bx + 1, 114, 27, P.ironDark, MAT_METAL);
    if (isHighDetail) {
      g.set(bx, 113, 28, P.brassPull, MAT_METAL);
    }
  }

  // Horizontal forged-iron hanging bar (x = 16..116, y = 109..110, z = 26..27)
  g.box(16, 109, 26, 116, 110, 27, P.ironMid, MAT_METAL);

  // Turned copper finial end-caps on left & right rail ends
  g.box(14, 108, 25, 15, 111, 28, P.copperCap, MAT_METAL);
  g.box(117, 108, 25, 118, 111, 28, P.copperCap, MAT_METAL);

  // Five pure empty forged-iron S-hooks hanging down from the bar (ZERO baked pans!)
  const hookXs = isHighDetail ? [26, 46, 66, 86, 106] : [32, 66, 100];
  for (const hx of hookXs) {
    // Top loop clasping the rail
    g.box(hx, 108, 26, hx + 1, 111, 27, P.ironDark, MAT_METAL);
    // Vertical S-hook shank
    g.box(hx, 104, 27, hx + 1, 108, 27, P.ironDark, MAT_METAL);
    // Outward-curling empty lower hook tip ready to receive cookware
    g.box(hx, 103, 27, hx + 1, 104, 29, P.ironMid, MAT_METAL);
    g.box(hx, 105, 29, hx + 1, 105, 29, P.ironMid, MAT_METAL);
  }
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
        buf.bounds.min.y = +(buf.bounds.min.y + shift).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + shift).toFixed(4);
      }
    }
    if (handle.bounds && handle.bounds.min && handle.bounds.max) {
      handle.bounds.min.y = +(handle.bounds.min.y + shift).toFixed(4);
      handle.bounds.max.y = +(handle.bounds.max.y + shift).toFixed(4);
    }
    if (
      handle.object3D.bounds &&
      handle.object3D.bounds !== handle.bounds &&
      handle.object3D.bounds.min &&
      handle.object3D.bounds.max
    ) {
      handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + shift).toFixed(4);
      handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + shift).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const isHighDetail = lodLevel === 0;
  const P = createPainters();

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  // 1. Lower oak cupboard cabinet, louvered doors, utensil drawers & bare prep countertop
  buildLowerBaseCabinet(g, P, isHighDetail);

  // 2. Upper beadboard hutch, pure empty plate-grooved shelves & crown cornice
  buildUpperHutchAndShelves(g, P, isHighDetail);

  // 3. Overhead forged-iron pot rail with 5 empty S-hooks
  buildOverheadIronHookRail(g, P, isHighDetail);

  ctx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: [],
    kineticParts: [],
    kineticMetadata: ARTICULATION_METADATA,
    articulationMetadata: ARTICULATION_METADATA,
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = [];
  handle.kineticMetadata = ARTICULATION_METADATA;
  handle.articulationMetadata = ARTICULATION_METADATA;
  return handle;
}
