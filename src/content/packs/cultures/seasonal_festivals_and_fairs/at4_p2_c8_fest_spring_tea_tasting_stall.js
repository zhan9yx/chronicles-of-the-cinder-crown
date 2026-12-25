/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/at4_p2_c8_fest_spring_tea_tasting_stall.js
 * Phase 2 (S2_PHASE2) Wave P2A14 Seat 1 Standalone Atomic Furnishing Module:
 * `c8_fest_spring_tea_tasting_stall` - 春日庆典品茶茶摊宿主 (Spring Festival Tea Tasting Stall).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: refined spring blossom-fair bamboo and light-walnut tea tasting
 *     pavilion stall resting strictly flush on Y = 0 on moisture-proof walnut floor sills,
 *     featuring a front counter with hollowed dual under-counter tea-canister storage bays
 *     (`g.clearBox`), a wide smooth bare walnut brewing countertop with an inset copper-trimmed
 *     drainage grate, four bamboo-noded walnut columns supporting a light upturned celadon-and-cream
 *     striped awning canopy, an airy rear bamboo lattice screen with two pure empty teaware display
 *     shelves, and a hanging front-right spring tea-stall wooden signboard.
 *  2. Strictly zero baked pickupable props (no baked teapots, teacups, tea canisters, snack plates,
 *     charcoal braziers, kettles, or flower vases); all tea brewing, tasting staging, teaware
 *     display, canister storage, and sign reading bind dynamically via `atomicSpec`.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     lazy evaluation (no top-level `build()`), valid `storageProfile.kind = 'spring_tea_stall_cabinet'`
 *     and `storageProfile.slots === sum(storage port slots) = 12`, static single-mesh hygiene
 *     (no `articulations`, `socket.part`, or `port.node`), flush floor grounding (`bufMinY === 0`,
 *     `groundOffsetY = 0`), and clean `kineticParts = []`.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_fest_spring_tea_tasting_stall';

const VS = 0.017; // 17mm refined spring bamboo & light-walnut tea pavilion carpentry
const DIM_X = 124; // 2.108m stall width
const DIM_Y = 122; // 2.074m canopy ridge height
const DIM_Z = 82; // 1.394m stall depth

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = +((55 + 1) * VS).toFixed(4); // 0.952m bare tea-brewing & tasting countertop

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
  name: '春日庆典品茶茶摊宿主',
  nameEn: 'Spring Festival Tea Tasting Stall',
  category: 'furnishing',
  subCategory: 'spring_tea_tasting_stall',
  functionalSlotType: 'counter',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 2,
  heightM: +(119 * VS).toFixed(3),
  purchaseCostGp: 28,
  actionId: 'act_sample_first_flush_tea',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 5,
    displaySlotCapacity: 2,
    storageSlotCapacity: 12,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
  discovery: Object.freeze({
    rarityTier: 1,
    provenanceEligible: false,
    familyId: 'c8_family_spring_blossom_fair_stalls',
    variantId: 'spring_tea_tasting_stall_atomic',
    appearanceSignature: 'bamboo_walnut_spring_tea_pavilion_bare_counter_copper_drain_grate_celadon_awning_empty_shelves',
    biomeTags: Object.freeze(['festival_square', 'spring_garden']),
    cultureTags: Object.freeze(['concord_emerald_bough', 'neutral_astral_monastic_order']),
    interactionPurpose: 'spring_tea_ceremony_tasting_and_teaware_display',
  }),
  palette: Object.freeze({
    walnutDeep: 0x5c3f28,
    walnutMain: 0x87613f,
    walnutLight: 0xa87f57,
    bambooGreen: 0x73965a,
    bambooNode: 0x557341,
    celadonStripe: 0x5b946e,
    creamStripe: 0xf0ebe0,
    copperTrim: 0xc2703d,
    brassBar: 0xd4a64a,
    ironDark: 0x2a3038,
  }),
  tags: Object.freeze(['culture', 'festival', 'spring_fair', 'tea_stall', 'counter', 'atomic_p2']),
});

const SOCK_GUEST_FRONT = Object.freeze({
  id: 'tea_stall_guest_front',
  role: 'counter',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: +(toLocalZ(72) + 0.52).toFixed(4) }),
    yaw: Math.PI,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: +(toLocalZ(72) + 0.28).toFixed(4) }),
    yaw: Math.PI,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: +(toLocalZ(72) + 0.66).toFixed(4) }),
    yaw: Math.PI,
  }),
});

const SOCK_FRONT_EAST = Object.freeze({
  id: 'tea_stall_front_east',
  role: 'counter',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(98), y: 0, z: +(toLocalZ(72) + 0.52).toFixed(4) }),
    yaw: Math.PI,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(98), y: 0, z: +(toLocalZ(72) + 0.28).toFixed(4) }),
    yaw: Math.PI,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(98), y: 0, z: +(toLocalZ(72) + 0.66).toFixed(4) }),
    yaw: Math.PI,
  }),
});

const SOCK_MASTER_REAR = Object.freeze({
  id: 'tea_stall_master_rear',
  role: 'station',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: +(toLocalZ(10) - 0.50).toFixed(4) }),
    yaw: 0,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: +(toLocalZ(10) - 0.26).toFixed(4) }),
    yaw: 0,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: +(toLocalZ(10) - 0.64).toFixed(4) }),
    yaw: 0,
  }),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    kind: 'spring_tea_stall_cabinet',
    slots: 12,
    capacityKg: 120,
  }),
  interactionSockets: Object.freeze([
    SOCK_GUEST_FRONT,
    SOCK_FRONT_EAST,
    SOCK_MASTER_REAR,
  ]),
  articulationMetadata: ARTICULATION_METADATA,
  kineticMetadata: ARTICULATION_METADATA,
  supportedActivities: Object.freeze([
    'act_sample_first_flush_tea',
    'brew_spring_tea_at_counter',
    'display_tea_ceremony_wares',
    'read_spring_tea_stall_sign',
  ]),
});

const TASTING_COUNTER_ACCEPTS = Object.freeze([
  'teapot',
  'teacup',
  'tea_tray',
  'snack_plate',
  'tea_canister',
  'vase',
  'small_item',
]);

const TEAWARE_DISPLAY_ACCEPTS = Object.freeze([
  'teapot',
  'teacup',
  'tea_canister',
  'vase',
  'incense_burner',
  'scroll',
  'small_item',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_spring_tea_brewing',
      kind: 'station',
      domain: 'tea',
      socket: 'tea_stall_master_rear',
      at: Object.freeze([0, SURFACE_TOP_Y, toLocalZ(59)]),
    }),
    Object.freeze({
      id: 'surface_tasting_counter_west',
      kind: 'surface',
      socket: 'tea_stall_guest_front',
      at: Object.freeze([toLocalX(32), SURFACE_TOP_Y, toLocalZ(61)]),
      accepts: TASTING_COUNTER_ACCEPTS,
      clearanceM: Object.freeze([0.64, 0.36, 0.32]),
    }),
    Object.freeze({
      id: 'surface_tasting_counter_east',
      kind: 'surface',
      socket: 'tea_stall_front_east',
      at: Object.freeze([toLocalX(92), SURFACE_TOP_Y, toLocalZ(61)]),
      accepts: TASTING_COUNTER_ACCEPTS,
      clearanceM: Object.freeze([0.64, 0.36, 0.32]),
    }),
    Object.freeze({
      id: 'display_rear_teaware_lower',
      kind: 'display',
      socket: 'tea_stall_master_rear',
      at: Object.freeze([0, toLocalY(45), toLocalZ(18)]),
      accepts: TEAWARE_DISPLAY_ACCEPTS,
      clearanceM: Object.freeze([1.52, 0.32, 0.20]),
    }),
    Object.freeze({
      id: 'display_rear_teaware_upper',
      kind: 'display',
      socket: 'tea_stall_master_rear',
      at: Object.freeze([0, toLocalY(71), toLocalZ(18)]),
      accepts: TEAWARE_DISPLAY_ACCEPTS,
      clearanceM: Object.freeze([1.52, 0.34, 0.20]),
    }),
    Object.freeze({
      id: 'storage_tea_canister_west',
      kind: 'storage',
      socket: 'tea_stall_master_rear',
      at: Object.freeze([toLocalX(36), toLocalY(28), toLocalZ(59)]),
      accepts: Object.freeze([
        'tea_canister',
        'tea_leaf_pouch',
        'teacup',
        'teapot',
        'tea_cloth',
        'small_item',
      ]),
      slots: 6,
    }),
    Object.freeze({
      id: 'storage_tea_canister_east',
      kind: 'storage',
      socket: 'tea_stall_master_rear',
      at: Object.freeze([toLocalX(88), toLocalY(28), toLocalZ(59)]),
      accepts: Object.freeze([
        'tea_canister',
        'tea_leaf_pouch',
        'teacup',
        'teapot',
        'tea_cloth',
        'charcoal_bag',
      ]),
      slots: 6,
    }),
    Object.freeze({
      id: 'text_spring_tea_sign',
      kind: 'text',
      socket: 'tea_stall_front_east',
      at: Object.freeze([toLocalX(114), toLocalY(83), toLocalZ(70)]),
    }),
  ]),
});

function createPainters() {
  return {
    walnutDeep: paint('timber', 0x5c3f28),
    walnutMain: paint('timber', 0x87613f),
    walnutLight: paint('timber', 0xa87f57),
    bambooGreen: paint('timber', 0x73965a),
    bambooNode: paint('timber', 0x557341),
    celadonStripe: paint('silk', 0x5b946e),
    creamStripe: paint('plaster', 0xf0ebe0),
    copperTrim: paint('metal', 0xc2703d),
    brassBar: paint('metal', 0xd4a64a),
    ironDark: paint('metal', 0x2a3038),
  };
}

function buildFloorBaseAndTeaCounter(g, P, isHighDetail) {
  // Moisture-proof walnut floor sills resting strictly flush on Y = 0 (y = 0..4)
  g.box(8, 0, 10, 116, 4, 15, P.walnutDeep, 'timber');
  g.box(8, 0, 52, 116, 4, 70, P.walnutDeep, 'timber');
  g.box(8, 0, 15, 13, 4, 52, P.walnutDeep, 'timber');
  g.box(111, 0, 15, 116, 4, 52, P.walnutDeep, 'timber');

  // Front tea-tasting counter cabinet carcass (x = 8..116, z = 52..70, y = 5..52)
  g.box(8, 5, 52, 116, 52, 70, P.walnutMain, 'timber');

  // Genuinely hollow dual rear tea-canister storage cubby bays via g.clearBox
  g.clearBox(13, 6, 52, 60, 51, 66);
  g.clearBox(64, 6, 52, 111, 51, 66);
  // Internal horizontal tea-canister shelves inside both rear bays
  g.box(13, 27, 53, 60, 29, 66, P.walnutDeep, 'timber');
  g.box(64, 27, 53, 111, 29, 66, P.walnutDeep, 'timber');

  // Elegant front walnut & bamboo-slat counter facade (z = 70..71)
  g.box(8, 5, 70, 116, 9, 71, P.walnutDeep, 'timber');
  g.box(8, 46, 70, 116, 52, 71, P.walnutDeep, 'timber');
  for (const sx of [8, 44, 78, 114]) {
    g.box(sx, 5, 70, sx + 2, 52, 71, P.walnutDeep, 'timber');
  }
  if (isHighDetail) {
    // Vertical slender bamboo slats inset across front tea-counter bays
    for (let bx = 14; bx <= 110; bx += 4) {
      if ((bx >= 43 && bx <= 47) || (bx >= 77 && bx <= 81)) continue;
      g.box(bx, 10, 71, bx, 45, 71, P.bambooGreen, 'timber');
    }
    // Celadon-green horizontal tea-house frieze band under front lip
    g.box(11, 48, 71, 113, 50, 71, P.celadonStripe, 'glaze');
  }

  // Wide smooth bare walnut tea-tasting countertop (y = 53..55 -> SURFACE_TOP_Y = 0.952m)
  g.box(6, 53, 50, 118, 54, 72, P.walnutMain, 'timber');
  g.box(7, 55, 51, 117, 55, 71, P.walnutLight, 'timber');

  // Inset copper-trimmed gongfu tea drainage grate flush in countertop center (x = 48..76, z = 55..63)
  g.box(48, 54, 55, 76, 55, 63, P.copperTrim, 'brass');
  g.clearBox(50, 55, 57, 74, 55, 61);
  g.box(50, 54, 57, 74, 54, 61, P.ironDark, MAT_METAL);
  const drainStep = isHighDetail ? 2 : 4;
  for (let dx = 51; dx <= 73; dx += drainStep) {
    g.box(dx, 55, 57, dx, 55, 61, P.brassBar, 'brass');
  }
}

function buildColumnsLatticeAndShelves(g, P, isHighDetail) {
  // Four bamboo-noded walnut corner columns rising from floor sills to eaves (y = 4..108)
  for (const px of [9, 112]) {
    g.box(px, 4, 11, px + 3, 104, 14, P.bambooGreen, 'timber');
    g.box(px, 4, 66, px + 3, 112, 69, P.bambooGreen, 'timber');
    if (isHighDetail) {
      for (const ny of [24, 44, 64, 84, 100]) {
        g.box(px - 1, ny, 10, px + 4, ny + 1, 15, P.bambooNode, 'timber');
        g.box(px - 1, ny, 65, px + 4, ny + 1, 70, P.bambooNode, 'timber');
      }
    }
  }

  // Rear airy bamboo lattice screen behind the tea-master area (z = 10..11, y = 5..102)
  g.box(12, 5, 10, 112, 10, 11, P.walnutDeep, 'timber');
  g.box(12, 98, 10, 112, 102, 11, P.walnutDeep, 'timber');
  const slatStep = isHighDetail ? 6 : 12;
  for (let vx = 16; vx <= 108; vx += slatStep) {
    g.box(vx, 10, 10, vx + 1, 98, 11, P.bambooGreen, 'timber');
  }
  for (const hy of [30, 56, 82]) {
    g.box(12, hy, 10, 112, hy + 1, 11, P.bambooNode, 'timber');
  }

  // Two pure empty walnut teaware display shelves along rear lattice (y = 42..44 and y = 68..70)
  for (const sy of [42, 68]) {
    g.box(13, sy, 12, 111, sy + 2, 24, P.walnutLight, 'timber');
    if (isHighDetail) {
      g.box(13, sy, 23, 111, sy + 1, 24, P.walnutDeep, 'timber');
      for (const kx of [15, 48, 76, 107]) {
        g.box(kx, sy - 3, 12, kx + 2, sy - 1, 22, P.walnutDeep, 'timber');
      }
    }
  }
}

function buildSpringCanopyAndSignboard(g, P, isHighDetail) {
  // Upper walnut perimeter eave beams linking all 4 bamboo columns (side rafters sloped strictly beneath canopy)
  g.box(9, 102, 11, 115, 105, 14, P.walnutDeep, 'timber');
  g.box(9, 109, 66, 115, 112, 69, P.walnutDeep, 'timber');
  for (let z = 14; z <= 66; z += 1) {
    const t = (z - 6) / (76 - 6);
    const beamTop = Math.round(106 + t * 11) - 1;
    g.box(9, beamTop - 3, z, 12, beamTop, z, P.walnutDeep, 'timber');
    g.box(112, beamTop - 3, z, 115, beamTop, z, P.walnutDeep, 'timber');
  }

  // Light celadon-and-cream striped pitched spring awning canopy (z = 6..76) with gently upturned outer eaves
  for (let z = 6; z <= 76; z += 1) {
    const t = (z - 6) / (76 - 6);
    const baseY = Math.round(106 + t * 11);
    for (let x = 4; x <= 120; x += 8) {
      const stripe = Math.floor((x - 4) / 8) % 2 === 0 ? P.celadonStripe : P.creamStripe;
      const wingLift = x <= 10 || x >= 114 ? 1 : 0;
      g.box(x, baseY + wingLift, z, Math.min(120, x + 7), baseY + wingLift + 1, z, stripe, 'fabric');
    }
  }

  // Graceful front scalloped cream-and-celadon valance fringe under front eave (z = 75..76)
  const fringeStep = isHighDetail ? 8 : 16;
  for (let fx = 8; fx <= 112; fx += fringeStep) {
    const col = ((fx - 8) / fringeStep) % 2 === 0 ? P.celadonStripe : P.creamStripe;
    g.box(fx, 113, 76, fx + 5, 116, 76, col, 'fabric');
    g.box(fx + 1, 111, 76, fx + 4, 112, 76, col, 'fabric');
  }

  // Hanging front-right spring tea-stall wooden signboard (x = 106..122, y = 74..92, z = 68..70)
  g.box(113, 91, 68, 122, 93, 69, P.ironDark, MAT_METAL);
  g.box(106, 75, 68, 122, 90, 69, P.walnutDeep, 'timber');
  g.box(108, 77, 70, 120, 88, 70, P.creamStripe, 'plaster');
  if (isHighDetail) {
    g.box(108, 87, 70, 120, 88, 70, P.celadonStripe, 'glaze');
    g.box(113, 79, 70, 115, 85, 70, P.walnutDeep, 'timber');
    g.set(108, 77, 70, P.brassBar, 'brass');
    g.set(120, 77, 70, P.brassBar, 'brass');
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

  // 1. Moisture-proof walnut floor base, dual hollowed tea-canister bays & bare counter with copper drain grate
  buildFloorBaseAndTeaCounter(g, P, isHighDetail);

  // 2. Bamboo-noded columns, airy rear bamboo lattice screen & two pure empty teaware shelves
  buildColumnsLatticeAndShelves(g, P, isHighDetail);

  // 3. Light upturned celadon-and-cream spring awning canopy & front-right wooden tea signboard
  buildSpringCanopyAndSignboard(g, P, isHighDetail);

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
