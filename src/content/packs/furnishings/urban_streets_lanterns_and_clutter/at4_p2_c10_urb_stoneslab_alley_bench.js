/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/at4_p2_c10_urb_stoneslab_alley_bench.js
 * Phase 2 (S2_PHASE2) Wave P2A03 Seat neon04 Standalone Atomic Furnishing Module:
 * `c10_urb_stoneslab_alley_bench` - 青石板街巷长凳 (Carved Bluestone Alley Bench).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: street-and-alley carved bluestone double-pedestal bench resting
 *     strictly flush on Y = 0 on twin scroll-carved volute bluestone leg pedestals, connected by
 *     an elevated open-clearance carved stone tie-beam underneath, topped with a thick chamfered
 *     chisel-dressed bluestone seat slab, twin forged-iron riveted low end armrests, and a bronze
 *     neighborhood ward dedication plaque mounted on the right pedestal flank.
 *  2. Strictly zero baked pickupable props (no baked seat cushions, newspapers, palm fans,
 *     lanterns, bottles, teapots, or traveler satchels); all resting seats, temporary item
 *     placement, and ward plaque inspection bind dynamically via `atomicSpec`.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     lazy evaluation (no top-level `build()`), static single-mesh hygiene (no `articulations`,
 *     `socket.part`, or `port.node`), flush floor grounding (`bufMinY === 0`,
 *     `groundOffsetY = 0`), and clean `kineticParts = []`.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_urb_stoneslab_alley_bench';

const VS = 0.015; // 15mm dressed bluestone masonry & forged-iron end rail craftsmanship
const DIM_X = 128; // 1.920m total width
const DIM_Y = 52; // 0.780m total height (including low riveted iron end armrests)
const DIM_Z = 44; // 0.660m total depth

const MAT_STONE = 'ashlar';
const MAT_MOSS = 'foliage';
const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';

const SURFACE_TOP_Y = +((32 + 1) * VS).toFixed(4); // 0.495m bare polished bluestone seat top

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
  name: '青石板街巷长凳',
  nameEn: 'Carved Bluestone Alley Bench',
  category: 'furnishing',
  subCategory: 'stoneslab_alley_bench',
  functionalSlotType: 'seating',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: +(49 * VS).toFixed(3),
  purchaseCostGp: 22,
  actionId: 'sit_on_alley_stone_bench',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 4,
    displaySlotCapacity: 0,
    storageSlotCapacity: 0,
    customerSeatCapacity: 3,
    lightRadiusM: 0,
  }),
  discovery: Object.freeze({
    rarityTier: 1,
    provenanceEligible: false,
    familyId: 'c10_family_wells_notices_alley_fixtures',
    variantId: 'stoneslab_alley_bench_atomic',
    appearanceSignature: 'carved_volute_bluestone_double_pedestal_chamfered_slab_riveted_iron_armrests_ward_plaque',
    biomeTags: Object.freeze(['urban_alley', 'town_square']),
    cultureTags: Object.freeze(['kingdom_morningstar']),
    interactionPurpose: 'public_alley_seating_and_wayfarer_rest',
  }),
  palette: Object.freeze({
    bluestoneDeep: 0x56606e,
    bluestoneMid: 0x737e8d,
    bluestoneLight: 0x9aa5b4,
    granitePale: 0xc2cbd6,
    mossHint: 0x586b4e,
    ironDark: 0x2a3038,
    ironHighlight: 0x4b5461,
    bronzePlaque: 0xa68646,
    brassRivet: 0xd9b864,
  }),
  tags: Object.freeze(['furnishing', 'urban', 'bench', 'bluestone', 'seating', 'atomic_p2']),
});

const SOCK_SEAT_LEFT = Object.freeze({
  id: 'seat_left_approach',
  role: 'seat',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(36), y: 0, z: +(toLocalZ(36) + 0.50).toFixed(4) }),
    yaw: Math.PI,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(36), y: SURFACE_TOP_Y, z: toLocalZ(22) }),
    yaw: 0,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(36), y: 0, z: +(toLocalZ(36) + 0.56).toFixed(4) }),
    yaw: 0,
  }),
});

const SOCK_SEAT_CENTER = Object.freeze({
  id: 'seat_center_approach',
  role: 'seat',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(64), y: 0, z: +(toLocalZ(36) + 0.50).toFixed(4) }),
    yaw: Math.PI,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(64), y: SURFACE_TOP_Y, z: toLocalZ(22) }),
    yaw: 0,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(64), y: 0, z: +(toLocalZ(36) + 0.56).toFixed(4) }),
    yaw: 0,
  }),
});

const SOCK_SEAT_RIGHT = Object.freeze({
  id: 'seat_right_approach',
  role: 'seat',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(92), y: 0, z: +(toLocalZ(36) + 0.50).toFixed(4) }),
    yaw: Math.PI,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(92), y: SURFACE_TOP_Y, z: toLocalZ(22) }),
    yaw: 0,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(92), y: 0, z: +(toLocalZ(36) + 0.56).toFixed(4) }),
    yaw: 0,
  }),
});

const SOCK_PLAQUE_RIGHT = Object.freeze({
  id: 'plaque_right_approach',
  role: 'inspect',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: +(toLocalX(118) + 0.44).toFixed(4), y: 0, z: toLocalZ(22) }),
    yaw: -Math.PI * 0.5,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(110), y: toLocalY(18), z: toLocalZ(22) }),
    yaw: -Math.PI * 0.5,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: +(toLocalX(118) + 0.52).toFixed(4), y: 0, z: toLocalZ(22) }),
    yaw: -Math.PI * 0.5,
  }),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  seatCount: 3,
  interactionSockets: Object.freeze([
    SOCK_SEAT_LEFT,
    SOCK_SEAT_CENTER,
    SOCK_SEAT_RIGHT,
    SOCK_PLAQUE_RIGHT,
  ]),
  articulationMetadata: ARTICULATION_METADATA,
  kineticMetadata: ARTICULATION_METADATA,
  supportedActivities: Object.freeze([
    'sit_on_alley_stone_bench',
    'rest_traveler_pack',
    'read_ward_dedication_plaque',
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'seat_left',
      kind: 'seat',
      socket: 'seat_left_approach',
      at: Object.freeze([toLocalX(36), SURFACE_TOP_Y, toLocalZ(22)]),
    }),
    Object.freeze({
      id: 'seat_center',
      kind: 'seat',
      socket: 'seat_center_approach',
      at: Object.freeze([toLocalX(64), SURFACE_TOP_Y, toLocalZ(22)]),
    }),
    Object.freeze({
      id: 'seat_right',
      kind: 'seat',
      socket: 'seat_right_approach',
      at: Object.freeze([toLocalX(92), SURFACE_TOP_Y, toLocalZ(22)]),
    }),
    Object.freeze({
      id: 'surface_left_slab',
      kind: 'surface',
      socket: 'seat_left_approach',
      at: Object.freeze([toLocalX(36), SURFACE_TOP_Y, toLocalZ(22)]),
      accepts: Object.freeze([
        'cushion',
        'bag',
        'parcel',
        'lantern',
        'newspaper',
        'book',
        'bottle',
        'fan',
        'small_item',
      ]),
      clearanceM: Object.freeze([0.44, 0.42, 0.36]),
    }),
    Object.freeze({
      id: 'surface_right_slab',
      kind: 'surface',
      socket: 'seat_right_approach',
      at: Object.freeze([toLocalX(92), SURFACE_TOP_Y, toLocalZ(22)]),
      accepts: Object.freeze([
        'cushion',
        'bag',
        'parcel',
        'lantern',
        'newspaper',
        'book',
        'bottle',
        'fan',
        'small_item',
      ]),
      clearanceM: Object.freeze([0.44, 0.42, 0.36]),
    }),
    Object.freeze({
      id: 'text_neighborhood_plaque',
      kind: 'text',
      socket: 'plaque_right_approach',
      at: Object.freeze([toLocalX(109), toLocalY(18), toLocalZ(22)]),
    }),
  ]),
});

function createPainters() {
  return {
    bluestoneDeep: paint('ashlar', 0x56606e),
    bluestoneMid: paint('ashlar', 0x737e8d),
    bluestoneLight: paint('ashlar', 0x9aa5b4),
    granitePale: paint('ashlar', 0xc2cbd6),
    mossSeam: paint('thatch', 0x586b4e),
    ironDark: paint('metal', 0x2a3038),
    ironMid: paint('metal', 0x4b5461),
    bronzePlaque: paint('metal', 0xa68646),
    brassRivet: paint('metal', 0xd9b864),
  };
}

function buildCarvedPedestal(g, P, cx, isHighDetail) {
  // Base plinth resting flush on Y = 0 (y = 0..4, x = cx-8..cx+8, z = 10..34)
  g.box(cx - 8, 0, 10, cx + 8, 2, 34, P.bluestoneDeep, MAT_STONE);
  g.box(cx - 7, 3, 11, cx + 7, 4, 33, P.bluestoneMid, MAT_STONE);

  if (isHighDetail) {
    // Subtle corner bevel cuts on base plinth & faint mossy masonry weathering at ground seam
    g.clearBox(cx - 8, 2, 10, cx - 8, 2, 11);
    g.clearBox(cx + 8, 2, 10, cx + 8, 2, 11);
    g.clearBox(cx - 8, 2, 33, cx - 8, 2, 34);
    g.clearBox(cx + 8, 2, 33, cx + 8, 2, 34);
    for (let mz = 13; mz <= 31; mz += 6) {
      g.box(cx - 8, 0, mz, cx - 8, 0, mz + 1, P.mossSeam, MAT_MOSS);
      g.box(cx + 8, 0, mz, cx + 8, 0, mz + 1, P.mossSeam, MAT_MOSS);
    }
  }

  // Main carved bluestone cheek core (y = 5..23, x = cx-5..cx+5, z = 13..31)
  g.box(cx - 5, 5, 13, cx + 5, 23, 31, P.bluestoneMid, MAT_STONE);

  // Front and rear outward-curling volute scroll profiles (z = 10..12 and z = 32..34)
  g.box(cx - 4, 5, 10, cx + 4, 11, 12, P.bluestoneLight, MAT_STONE);
  g.box(cx - 4, 5, 32, cx + 4, 11, 34, P.bluestoneLight, MAT_STONE);
  g.box(cx - 4, 18, 10, cx + 4, 24, 12, P.bluestoneLight, MAT_STONE);
  g.box(cx - 4, 18, 32, cx + 4, 24, 34, P.bluestoneLight, MAT_STONE);

  if (isHighDetail) {
    // Volute scroll eye bosses on front/rear upper and lower curls
    for (const sz of [10, 34]) {
      g.box(cx - 5, 7, sz, cx + 5, 9, sz, P.granitePale, MAT_STONE);
      g.box(cx - 5, 20, sz, cx + 5, 22, sz, P.granitePale, MAT_STONE);
    }
    // Waist inward taper & recessed vertical flutes along pedestal sides
    g.clearBox(cx - 5, 12, 13, cx - 5, 17, 14);
    g.clearBox(cx + 5, 12, 13, cx + 5, 17, 14);
    g.clearBox(cx - 5, 12, 30, cx - 5, 17, 31);
    g.clearBox(cx + 5, 12, 30, cx + 5, 17, 31);
    for (const fz of [16, 20, 24, 28]) {
      g.clearBox(cx - 5, 8, fz, cx - 5, 21, fz);
      g.clearBox(cx + 5, 8, fz, cx + 5, 21, fz);
    }
    // Carved raised bead frame around outer pedestal cheeks
    g.box(cx - 6, 13, 18, cx - 6, 17, 26, P.bluestoneLight, MAT_STONE);
    g.box(cx + 6, 13, 18, cx + 6, 17, 26, P.bluestoneLight, MAT_STONE);
  }

  // Stepped stone capital corbel cradling the bench slab (y = 24..25)
  g.box(cx - 7, 24, 10, cx + 7, 25, 34, P.bluestoneDeep, MAT_STONE);
  g.box(cx - 6, 25, 11, cx + 6, 25, 33, P.bluestoneLight, MAT_STONE);
}

function buildUnderBenchTieBeam(g, P, isHighDetail) {
  // Elevated open-clearance stone tie-beam connecting both pedestals (y = 9..13, x = 31..97, z = 19..25)
  // Leaves y = 0..8 completely open air underneath the bench
  g.box(31, 9, 19, 97, 13, 25, P.bluestoneDeep, MAT_STONE);
  g.box(33, 10, 20, 95, 12, 24, P.bluestoneMid, MAT_STONE);

  if (isHighDetail) {
    // Bottom chamfer along front & rear edges of tie-beam
    g.clearBox(34, 9, 19, 94, 9, 19);
    g.clearBox(34, 9, 25, 94, 9, 25);
    // Carved stone mortise collars & locking wedges where beam meets each pedestal
    for (const wx of [34, 92]) {
      g.box(wx, 8, 18, wx + 2, 14, 26, P.bluestoneLight, MAT_STONE);
    }
    // Center carved keystone boss on tie-beam
    g.box(61, 8, 18, 67, 14, 26, P.bluestoneLight, MAT_STONE);
    g.box(62, 10, 18, 66, 12, 26, P.granitePale, MAT_STONE);
  }
}

function buildBluestoneSeatSlab(g, P, isHighDetail) {
  // Under-slab drip molding / soffit recess (y = 26, x = 12..116, z = 10..34)
  g.box(12, 26, 10, 116, 26, 34, P.bluestoneDeep, MAT_STONE);

  // Thick monolithic chisel-dressed bluestone seat slab body (y = 27..31, x = 10..118, z = 8..36)
  g.box(10, 27, 8, 118, 31, 36, P.bluestoneMid, MAT_STONE);

  // Beveled top wearing course (y = 32, x = 11..117, z = 9..35) - completely bare & level at SURFACE_TOP_Y
  g.box(11, 32, 9, 117, 32, 35, P.bluestoneLight, MAT_STONE);

  if (isHighDetail) {
    // Chamfered outer slab corners (all 4 corners beveled cleanly)
    for (const sx of [10, 118]) {
      for (const sz of [8, 36]) {
        g.clearBox(sx, 27, sz, sx, 31, sz);
      }
    }
    // Subtle chisel-dressed perimeter tooling grooves on front & rear vertical slab edges (y = 29)
    for (let tx = 14; tx <= 114; tx += 4) {
      g.box(tx, 29, 8, tx + 1, 29, 8, P.bluestoneDeep, MAT_STONE);
      g.box(tx, 29, 36, tx + 1, 29, 36, P.bluestoneDeep, MAT_STONE);
    }
    // Polished lighter stone sheen band along the top bevel lip (still strictly flush at y = 32)
    g.box(12, 32, 10, 116, 32, 11, P.granitePale, MAT_STONE);
    g.box(12, 32, 33, 116, 32, 34, P.granitePale, MAT_STONE);
    // Fine dressed stone joint lines across top surface
    for (const jx of [44, 84]) {
      g.box(jx, 32, 10, jx, 32, 34, P.bluestoneMid, MAT_STONE);
    }
  }
}

function buildIronEndArmrest(g, P, ax, isHighDetail) {
  // Riveted wrought-iron mounting flange plates bolted onto the stone slab ends (y = 33)
  g.box(ax - 1, 33, 11, ax + 1, 33, 15, P.ironDark, MAT_METAL);
  g.box(ax - 1, 33, 29, ax + 1, 33, 33, P.ironDark, MAT_METAL);

  // Front and rear vertical forged-iron stanchions (y = 34..45)
  g.box(ax, 34, 12, ax + 1, 45, 14, P.ironDark, MAT_METAL);
  g.box(ax, 34, 30, ax + 1, 45, 32, P.ironDark, MAT_METAL);

  // Horizontal forged-iron top armrest rail (y = 46..47, z = 11..33)
  g.box(ax - 1, 46, 11, ax + 1, 47, 33, P.ironMid, MAT_METAL);

  // Lower horizontal tie-bar between stanchions (y = 36, z = 14..30)
  g.box(ax, 36, 14, ax + 1, 36, 30, P.ironDark, MAT_METAL);

  if (isHighDetail) {
    // Brass anchor rivets on stone mounting flanges
    g.set(ax - 1, 33, 12, P.brassRivet, MAT_BRASS);
    g.set(ax + 1, 33, 14, P.brassRivet, MAT_BRASS);
    g.set(ax - 1, 33, 30, P.brassRivet, MAT_BRASS);
    g.set(ax + 1, 33, 32, P.brassRivet, MAT_BRASS);

    // Rolled scroll finials dipping slightly at front & rear armrest ends
    g.box(ax - 1, 44, 10, ax + 1, 46, 10, P.ironDark, MAT_METAL);
    g.box(ax - 1, 44, 34, ax + 1, 46, 34, P.ironDark, MAT_METAL);
    g.box(ax, 43, 11, ax + 1, 44, 11, P.ironMid, MAT_METAL);
    g.box(ax, 43, 33, ax + 1, 44, 33, P.ironMid, MAT_METAL);

    // Forged central diamond-ring & scroll infill motif between stanchions (y = 37..45, z = 17..27)
    g.box(ax, 40, 17, ax + 1, 42, 18, P.ironMid, MAT_METAL);
    g.box(ax, 40, 26, ax + 1, 42, 27, P.ironMid, MAT_METAL);
    g.box(ax, 43, 19, ax + 1, 44, 25, P.ironMid, MAT_METAL);
    g.box(ax, 38, 19, ax + 1, 39, 25, P.ironMid, MAT_METAL);
    // Decorative brass center rosette stud
    g.box(ax - 1, 40, 21, ax + 1, 42, 23, P.brassRivet, MAT_BRASS);
  }
}

function buildWardDedicationPlaque(g, P, isHighDetail) {
  // Mounted on right stone pedestal outer face (x = 107..109, y = 13..21, z = 16..28)
  g.box(107, 13, 16, 108, 21, 28, P.ironDark, MAT_METAL);
  g.box(109, 14, 17, 109, 20, 27, P.bronzePlaque, MAT_BRASS);

  if (isHighDetail) {
    // 4 corner brass mounting rivets
    g.set(109, 14, 17, P.brassRivet, MAT_BRASS);
    g.set(109, 14, 27, P.brassRivet, MAT_BRASS);
    g.set(109, 20, 17, P.brassRivet, MAT_BRASS);
    g.set(109, 20, 27, P.brassRivet, MAT_BRASS);
    // Subtle engraved ward inscription lines
    g.box(109, 18, 19, 109, 18, 25, P.ironDark, MAT_METAL);
    g.box(109, 16, 20, 109, 16, 24, P.ironDark, MAT_METAL);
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

  // 1. Twin scroll-carved bluestone pedestal legs resting flush on Y = 0
  buildCarvedPedestal(g, P, 26, isHighDetail);
  buildCarvedPedestal(g, P, 102, isHighDetail);

  // 2. Elevated open-clearance stone tie-beam beneath the bench
  buildUnderBenchTieBeam(g, P, isHighDetail);

  // 3. Thick chamfered chisel-dressed bluestone seat slab (100% bare top surface)
  buildBluestoneSeatSlab(g, P, isHighDetail);

  // 4. Twin forged-iron riveted low end armrests
  buildIronEndArmrest(g, P, 13, isHighDetail);
  buildIronEndArmrest(g, P, 114, isHighDetail);

  // 5. Right-pedestal bronze neighborhood ward dedication plaque
  buildWardDedicationPlaque(g, P, isHighDetail);

  ctx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel, inspectGrid: undefined }, {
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
