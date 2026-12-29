/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/at4_p2_c8_str_backalley_crate_pile.js
 * Phase 2 (S2_PHASE2) Wave P2A11 Seat 3 Standalone Atomic Furnishing Module:
 * `c8_str_backalley_crate_pile` - 市镇后巷货箱堆垛托盘座 (Back-Alley Freight Crate Pallet).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: living-town shop-backlane heavy timber freight pallet resting
 *     strictly flush on Y = 0 on moisture-proof floor stringers with forged-iron lashing anchor
 *     rings, supporting a staggered stack of iron-cornered slatted wooden shipping crates:
 *     one sealed lower-left crate offering a flat bare staging top and front freight catalog
 *     wooden signboard, plus two open-top empty slatted crates genuinely hollowed via
 *     `g.clearBox(...)` (never using `colorHex = 0`).
 *  2. Strictly zero baked pickupable goods (no baked apples, wine bottles, crowbars, burlap
 *     sacks, lanterns, wagon wheels, tarpaulins, or hand tools); all bulk storage, bin cargo,
 *     deck staging, and catalog plaque reading bind dynamically via `atomicSpec`.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     lazy evaluation (no top-level `build()`), valid `storageProfile.kind = 'backalley_crate_pallet'`
 *     and `storageProfile.slots === sum(storage port slots) = 16`, static single-mesh hygiene
 *     (no `articulations`, `socket.part`, or `port.node`), flush floor grounding (`bufMinY === 0`,
 *     `groundOffsetY = 0`), and clean `kineticParts = []`.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_str_backalley_crate_pile';

const VS = 0.017; // 17mm back-alley shipping pallet & iron-cornered slatted crate joinery
const DIM_X = 112; // 1.904m pallet width
const DIM_Y = 72; // 1.224m stacked height
const DIM_Z = 80; // 1.360m pallet depth

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = +((44 + 1) * VS).toFixed(4); // 0.765m flat sealed lower-left crate staging deck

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
  name: '市镇后巷货箱堆垛托盘座',
  nameEn: 'Back-Alley Freight Crate Pallet',
  category: 'furnishing',
  subCategory: 'backalley_crate_pile',
  functionalSlotType: 'storage_chest',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 2,
  heightM: +(68 * VS).toFixed(3),
  purchaseCostGp: 24,
  actionId: 'inspect_backalley_crate_pile',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 1,
    displaySlotCapacity: 0,
    storageSlotCapacity: 16,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
  discovery: Object.freeze({
    rarityTier: 0,
    provenanceEligible: false,
    familyId: 'c8_family_alleyway_freight_and_clutter',
    variantId: 'backalley_crate_pile_atomic',
    appearanceSignature: 'moisture_proof_timber_pallet_staggered_slatted_crates_hollow_open_bins_iron_anchor_rings',
    biomeTags: Object.freeze(['town_street', 'shop_backlane']),
    cultureTags: Object.freeze(['kingdom_morningstar']),
    interactionPurpose: 'backlane_cargo_storage_and_crate_staging',
  }),
  palette: Object.freeze({
    ashDark: 0x4e3723,
    pineMain: 0x9b7044,
    pineWarm: 0xb58856,
    cedarMid: 0x7d5533,
    boardPale: 0xc9a878,
    ironDark: 0x262b33,
    ironMid: 0x454d59,
    brassNail: 0xcfa24a,
    inkDark: 0x2e2620,
  }),
  tags: Object.freeze(['town_street', 'alley_corner', 'crate_stack', 'shop_backlane', 'storage', 'atomic_p2']),
});

const SOCK_FRONT_LEFT = Object.freeze({
  id: 'alley_pallet_front_left',
  role: 'storage',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(36), y: 0, z: +(toLocalZ(74) + 0.48).toFixed(4) }),
    yaw: Math.PI,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(36), y: 0, z: +(toLocalZ(74) + 0.24).toFixed(4) }),
    yaw: Math.PI,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(36), y: 0, z: +(toLocalZ(74) + 0.62).toFixed(4) }),
    yaw: Math.PI,
  }),
});

const SOCK_FRONT_RIGHT = Object.freeze({
  id: 'alley_pallet_front_right',
  role: 'storage',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(84), y: 0, z: +(toLocalZ(74) + 0.48).toFixed(4) }),
    yaw: Math.PI,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(84), y: 0, z: +(toLocalZ(74) + 0.24).toFixed(4) }),
    yaw: Math.PI,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(84), y: 0, z: +(toLocalZ(74) + 0.62).toFixed(4) }),
    yaw: Math.PI,
  }),
});

const SOCK_SIDE_WEST = Object.freeze({
  id: 'alley_pallet_side_west',
  role: 'storage',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: +(toLocalX(6) - 0.48).toFixed(4), y: 0, z: toLocalZ(40) }),
    yaw: Math.PI * 0.5,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: +(toLocalX(6) - 0.24).toFixed(4), y: 0, z: toLocalZ(40) }),
    yaw: Math.PI * 0.5,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: +(toLocalX(6) - 0.62).toFixed(4), y: 0, z: toLocalZ(40) }),
    yaw: Math.PI * 0.5,
  }),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    kind: 'backalley_crate_pallet',
    slots: 16,
    capacityKg: 300,
  }),
  interactionSockets: Object.freeze([
    SOCK_FRONT_LEFT,
    SOCK_FRONT_RIGHT,
    SOCK_SIDE_WEST,
  ]),
  articulationMetadata: ARTICULATION_METADATA,
  kineticMetadata: ARTICULATION_METADATA,
  supportedActivities: Object.freeze([
    'inspect_backalley_crate_pile',
    'store_alley_cargo_goods',
    'stage_freight_parcel',
    'read_freight_catalog_board',
  ]),
});

const STORAGE_ACCEPTS = Object.freeze([
  'crate',
  'sack',
  'parcel',
  'bottle',
  'produce',
  'tool',
  'trade_good',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'storage_sealed_lower_crate',
      kind: 'storage',
      socket: 'alley_pallet_front_left',
      at: Object.freeze([toLocalX(36), toLocalY(26), toLocalZ(38)]),
      accepts: STORAGE_ACCEPTS,
      slots: 10,
    }),
    Object.freeze({
      id: 'storage_open_right_crate',
      kind: 'storage',
      socket: 'alley_pallet_front_right',
      at: Object.freeze([toLocalX(84), toLocalY(22), toLocalZ(42)]),
      accepts: STORAGE_ACCEPTS,
      slots: 6,
    }),
    Object.freeze({
      id: 'cargo_open_right_bin',
      kind: 'cargo',
      socket: 'alley_pallet_front_right',
      at: Object.freeze([toLocalX(84), toLocalY(12), toLocalZ(42)]),
      accepts: Object.freeze([
        'crate',
        'sack',
        'barrel',
        'parcel',
        'produce_basket',
        'supply_box',
      ]),
      clearanceM: Object.freeze([0.46, 0.44, 0.68]),
    }),
    Object.freeze({
      id: 'cargo_upper_open_bin',
      kind: 'cargo',
      socket: 'alley_pallet_side_west',
      at: Object.freeze([toLocalX(37), toLocalY(49), toLocalZ(28)]),
      accepts: Object.freeze([
        'crate',
        'sack',
        'parcel',
        'produce_basket',
        'supply_box',
        'small_item',
      ]),
      clearanceM: Object.freeze([0.50, 0.34, 0.40]),
    }),
    Object.freeze({
      id: 'surface_front_crate_deck',
      kind: 'surface',
      socket: 'alley_pallet_front_left',
      at: Object.freeze([toLocalX(36), SURFACE_TOP_Y, toLocalZ(54)]),
      accepts: Object.freeze([
        'lantern',
        'bottle',
        'tool',
        'parcel',
        'sack',
        'ledger',
        'small_item',
      ]),
      clearanceM: Object.freeze([0.80, 0.42, 0.28]),
    }),
    Object.freeze({
      id: 'surface_pallet_front_apron',
      kind: 'surface',
      socket: 'alley_pallet_front_right',
      at: Object.freeze([toLocalX(84), toLocalY(8), toLocalZ(69)]),
      accepts: Object.freeze([
        'lantern',
        'bottle',
        'tool',
        'rope_coil',
        'small_item',
      ]),
      clearanceM: Object.freeze([0.52, 0.32, 0.14]),
    }),
    Object.freeze({
      id: 'text_freight_catalog_board',
      kind: 'text',
      socket: 'alley_pallet_front_left',
      at: Object.freeze([toLocalX(36), toLocalY(30), toLocalZ(65)]),
    }),
  ]),
});

function createPainters() {
  return {
    ashDark: paint('timber', 0x4e3723),
    pineMain: paint('timber', 0x9b7044),
    pineWarm: paint('timber', 0xb58856),
    cedarMid: paint('timber', 0x7d5533),
    boardPale: paint('timber', 0xc9a878),
    ironDark: paint('metal', 0x262b33),
    ironMid: paint('metal', 0x454d59),
    brassNail: paint('metal', 0xcfa24a),
    inkDark: paint('timber', 0x2e2620),
  };
}

function buildSlattedCrate(g, P, x0, y0, z0, x1, y1, z1, bodyMat, openTop, isHighDetail) {
  // Base crate carcass
  g.box(x0, y0, z0, x1, y1, z1, bodyMat, 'timber');

  // Heavy perimeter corner posts & top/bottom framing rails
  for (const cx of [x0, x1 - 2]) {
    for (const cz of [z0, z1 - 2]) {
      g.box(cx, y0, cz, cx + 2, y1, cz + 2, P.ashDark, 'timber');
    }
  }
  g.box(x0, y0, z0, x1, y0 + 2, z0 + 1, P.ashDark, 'timber');
  g.box(x0, y0, z1 - 1, x1, y0 + 2, z1, P.ashDark, 'timber');
  g.box(x0, y1 - 2, z0, x1, y1, z0 + 1, P.ashDark, 'timber');
  g.box(x0, y1 - 2, z1 - 1, x1, y1, z1, P.ashDark, 'timber');

  // Forged-iron L-corner reinforcement brackets at top & bottom corners
  for (const [ix0, ix1] of [[x0, x0 + 3], [x1 - 3, x1]]) {
    for (const [iz0, iz1] of [[z0, z0 + 3], [z1 - 3, z1]]) {
      g.box(ix0, y0, iz0, ix1, y0 + 3, iz1, P.ironDark, MAT_METAL);
      g.box(ix0, y1 - 3, iz0, ix1, y1, iz1, P.ironDark, MAT_METAL);
    }
  }

  if (isHighDetail) {
    // Horizontal slatted plank shadow seams along front/rear/side crate faces
    for (let sy = y0 + 6; sy <= y1 - 6; sy += 5) {
      g.box(x0 + 3, sy, z0, x1 - 3, sy, z0, P.ashDark, 'timber');
      g.box(x0 + 3, sy, z1, x1 - 3, sy, z1, P.ashDark, 'timber');
      g.box(x0, sy, z0 + 3, x0, sy, z1 - 3, P.ashDark, 'timber');
      g.box(x1, sy, z0 + 3, x1, sy, z1 - 3, P.ashDark, 'timber');
    }
    // Corner brass rivet studs
    for (const rx of [x0 + 1, x1 - 1]) {
      for (const rz of [z0 + 1, z1 - 1]) {
        g.set(rx, y0 + 1, rz, P.brassNail, 'brass');
        g.set(rx, y1 - 1, rz, P.brassNail, 'brass');
      }
    }
  }

  if (openTop) {
    // Genuinely hollow open interior cavity via g.clearBox (NEVER colorHex = 0!)
    g.clearBox(x0 + 3, y0 + 3, z0 + 3, x1 - 3, y1 + 1, z1 - 3);
  }
}

function buildPalletBaseAndAnchorRings(g, P, isHighDetail) {
  // Three moisture-proof dark-ash floor stringers resting strictly flush on Y = 0 (y = 0..4)
  for (const sx of [8, 52, 97]) {
    g.box(sx, 0, 8, sx + 7, 4, 72, P.ashDark, 'timber');
    if (isHighDetail) {
      g.box(sx, 0, 70, sx + 7, 3, 72, P.ironDark, MAT_METAL);
      g.box(sx, 0, 8, sx + 7, 3, 10, P.ironDark, MAT_METAL);
    }
  }

  // Transverse slatted pine pallet deck boards (y = 5..7, x = 6..106)
  const deckStep = isHighDetail ? 7 : 10;
  for (let dz = 8; dz <= 68; dz += deckStep) {
    g.box(6, 5, dz, 106, 7, Math.min(72, dz + 4), P.pineMain, 'timber');
  }

  // Forged-iron lashing anchor rings bolted along pallet front & side edges
  for (const rx of [24, 62, 92]) {
    g.box(rx - 2, 4, 72, rx + 2, 6, 73, P.ironDark, MAT_METAL);
    g.box(rx - 1, 3, 73, rx + 1, 5, 74, P.ironMid, MAT_METAL);
    if (isHighDetail) {
      g.clearBox(rx, 4, 73, rx, 4, 74);
    }
  }
  for (const rz of [24, 56]) {
    g.box(5, 4, rz - 2, 6, 6, rz + 2, P.ironDark, MAT_METAL);
    g.box(4, 3, rz - 1, 5, 5, rz + 1, P.ironMid, MAT_METAL);
    g.box(106, 4, rz - 2, 107, 6, rz + 2, P.ironDark, MAT_METAL);
    g.box(107, 3, rz - 1, 108, 5, rz + 1, P.ironMid, MAT_METAL);
  }
}

function buildFreightCatalogBoard(g, P, isHighDetail) {
  // Nailed freight catalog wooden signboard mounted on front of lower-left sealed crate (x = 24..48, y = 24..36, z = 64..65)
  g.box(24, 24, 64, 48, 36, 64, P.ashDark, 'timber');
  g.box(25, 25, 65, 47, 35, 65, P.boardPale, 'endgrain');
  if (isHighDetail) {
    // Corner brass nails & stenciled dark-ink freight catalog lines
    g.set(25, 25, 65, P.brassNail, 'brass');
    g.set(47, 25, 65, P.brassNail, 'brass');
    g.set(25, 35, 65, P.brassNail, 'brass');
    g.set(47, 35, 65, P.brassNail, 'brass');
    g.box(28, 32, 65, 44, 32, 65, P.inkDark, 'iron');
    g.box(28, 29, 65, 41, 29, 65, P.inkDark, 'iron');
    g.box(28, 27, 65, 37, 27, 65, P.inkDark, 'iron');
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

  // 1. Heavy moisture-proof back-alley freight pallet flush on Y = 0 with iron anchor rings
  buildPalletBaseAndAnchorRings(g, P, isHighDetail);

  // 2. Sealed lower-left iron-cornered slatted crate with flat bare staging top (y = 8..44)
  buildSlattedCrate(g, P, 10, 8, 12, 62, 44, 64, P.pineMain, false, isHighDetail);
  g.box(13, 44, 15, 59, 44, 61, P.pineWarm, 'timber');
  buildFreightCatalogBoard(g, P, isHighDetail);

  // 3. Staggered open-top empty right-side cedar slatted crate (genuinely hollowed via g.clearBox)
  buildSlattedCrate(g, P, 66, 8, 18, 102, 38, 66, P.cedarMid, true, isHighDetail);

  // 4. Staggered upper-rear open-top empty pine crate leaving front deck completely clear
  buildSlattedCrate(g, P, 18, 45, 12, 56, 68, 44, P.pineWarm, true, isHighDetail);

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
