/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/at4_p2_c10_urb_clayjar_pickle_counter.js
 * Phase 2 Atomic Voxel Mastercraft Host — Glazed-Jar Pickle Vendor Counter (`c10_urb_clayjar_pickle_counter`).
 *
 * Pure empty architectural host (Skill 16 + 18):
 *   - Cut bluestone moisture-proof street plinth grounded flush on Y = 0 with forged-iron corner bumpers.
 *   - Mortised cypress timber frame with recessed front wainscoting, side louver vents, and 4 empty ventilated
 *     slatted lower storage cubbies (2 storage ports x 3 slots = 6 slots).
 *   - Wide thick cypress countertop (surfaceTopY = 0.816m) featuring 3 recessed circular empty clay-jar
 *     retaining wooden rings, an empty front portioning/cutting area with carved brine drainage groove and
 *     brass drain spout, a raised right-side weighing ledge, and an empty front-lip forged-iron hook bar.
 *   - Twin-post rear eaves canopy with grey clay ridge tiles and a suspended lacquered wooden price signboard.
 *   - Zero baked pickupable clay jars, bowls, tongs, ladles, pickles, or oil-paper wraps.
 */

import {
  grid,
  finish,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_urb_clayjar_pickle_counter';

const VS = 0.017;
const SX = 122;
const SY = 126;
const SZ = 66;
const CX = SX / 2;
const CZ = SZ / 2;

const round4 = (v) => Math.round(v * 10000) / 10000;
const wx = (vx) => round4((vx - CX) * VS);
const wy = (vy) => round4(vy * VS);
const wz = (vz) => round4((vz - CZ) * VS);

const P = Object.freeze({
  bluestone: paint('ashlar', 0x5c646b),
  bluestoneDark: paint('ashlar', 0x454c52),
  bluestoneLight: paint('ashlar', 0x747d85),
  roofTile: paint('ashlar', 0x4b525a),
  roofRidge: paint('ashlar', 0x626a73),
  cypressMain: paint('timber', 0x966b3f),
  cypressLight: paint('timber', 0xb38554),
  cypressDark: paint('timber', 0x684626),
  elmTrim: paint('timber', 0x7d5530),
  boardInlay: paint('timber', 0xc29866),
  signLacquer: paint('timber', 0x3b2618),
  signGlyph: paint('timber', 0xdcc494),
  forgedIron: paint('metal', 0x302b28),
  brass: paint('metal', 0xd4a43c),
  brassDark: paint('metal', 0x8f6922),
});

function makePose(x, y, z, yawRad = 0) {
  return Object.freeze({
    position: Object.freeze({ x: round4(x), y: round4(y), z: round4(z) }),
    yawRad,
  });
}

function makeSocket({
  id,
  actionId,
  role,
  actorAnchor = 'feet',
  contact,
  approach,
  exit,
  yawRad = 0,
}) {
  return Object.freeze({
    id,
    actionId,
    role,
    actorAnchor,
    contactLocal: makePose(contact[0], contact[1], contact[2], yawRad),
    approachLocal: makePose(approach[0], approach[1], approach[2], yawRad),
    exitLocal: makePose(exit[0], exit[1], exit[2], yawRad),
  });
}

export const spec = Object.freeze({
  id: entryId,
  name: '陶罐咸菜柜台',
  nameEn: 'Glazed-Jar Pickle Vendor Counter',
  packId: 'pack_c10_urban_streets_lanterns_and_clutter',
  familyId: 'c10_family_market_stalls_crates_carts',
  variantId: 'clayjar_pickle_counter',
  category: 'furnishing',
  functionalSlotType: 'counter',
  defaultPolityId: 'kingdom_greyharbor_south',
  voxelSizeMeters: VS,
  grid: Object.freeze({ sx: SX, sy: SY, sz: SZ }),
  footprintW: 2,
  footprintD: 1,
  bounds: Object.freeze({
    min: Object.freeze({ x: wx(5), y: 0, z: wz(5) }),
    max: Object.freeze({ x: wx(117), y: wy(120), z: wz(61) }),
  }),
  lore: '灰港南市常见的防潮青石基座柏木酱菜柜台，台面预留三枚内凹圆木护圈与沥水切配槽，下方设镂空木格储物间，顶部挑檐悬有手书价目木牌。',
  tags: Object.freeze([
    'furnishing',
    'urban',
    'market',
    'counter',
    'pickle_stall',
    'atomic_host',
    'empty_host',
  ]),
});

const FRONT_Z = round4(wz(61) + 0.24);
const FRONT_APP_Z = round4(wz(61) + 0.62);
const REAR_Z = round4(wz(5) - 0.32);
const REAR_APP_Z = round4(wz(5) - 0.68);

const INTERACTION_SOCKETS = Object.freeze([
  makeSocket({
    id: 'socket_vendor_front',
    actionId: 'buy_pickled_relishes',
    role: 'customer',
    contact: [0, 0, FRONT_Z],
    approach: [0, 0, FRONT_APP_Z],
    exit: [0, 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_vendor_rear',
    actionId: 'operate_pickle_counter',
    role: 'vendor',
    contact: [0, 0, REAR_Z],
    approach: [0, 0, REAR_APP_Z],
    exit: [0, 0, REAR_APP_Z],
    yawRad: 0,
  }),
  makeSocket({
    id: 'socket_jar_ring_left',
    actionId: 'place_pickle_jar',
    role: 'display',
    contact: [wx(24), 0, REAR_Z],
    approach: [wx(24), 0, REAR_APP_Z],
    exit: [wx(24), 0, REAR_APP_Z],
    yawRad: 0,
  }),
  makeSocket({
    id: 'socket_jar_ring_center',
    actionId: 'place_pickle_jar',
    role: 'display',
    contact: [wx(54), 0, REAR_Z],
    approach: [wx(54), 0, REAR_APP_Z],
    exit: [wx(54), 0, REAR_APP_Z],
    yawRad: 0,
  }),
  makeSocket({
    id: 'socket_jar_ring_right',
    actionId: 'place_pickle_jar',
    role: 'display',
    contact: [wx(84), 0, REAR_Z],
    approach: [wx(84), 0, REAR_APP_Z],
    exit: [wx(84), 0, REAR_APP_Z],
    yawRad: 0,
  }),
  makeSocket({
    id: 'socket_portioning_board',
    actionId: 'portion_relishes',
    role: 'surface',
    contact: [wx(50), 0, FRONT_Z],
    approach: [wx(50), 0, FRONT_APP_Z],
    exit: [wx(50), 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_weighing_ledge',
    actionId: 'weigh_and_pack',
    role: 'surface',
    contact: [wx(103), 0, FRONT_Z],
    approach: [wx(103), 0, FRONT_APP_Z],
    exit: [wx(103), 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_cubby_left',
    actionId: 'access_counter_storage',
    role: 'storage',
    contact: [wx(35), 0, REAR_Z],
    approach: [wx(35), 0, REAR_APP_Z],
    exit: [wx(35), 0, REAR_APP_Z],
    yawRad: 0,
  }),
  makeSocket({
    id: 'socket_cubby_right',
    actionId: 'access_counter_storage',
    role: 'storage',
    contact: [wx(86), 0, REAR_Z],
    approach: [wx(86), 0, REAR_APP_Z],
    exit: [wx(86), 0, REAR_APP_Z],
    yawRad: 0,
  }),
  makeSocket({
    id: 'socket_signboard_read',
    actionId: 'read_pickle_price_board',
    role: 'text',
    contact: [0, 0, round4(FRONT_Z + 0.08)],
    approach: [0, 0, round4(FRONT_APP_Z + 0.12)],
    exit: [0, 0, round4(FRONT_APP_Z + 0.12)],
    yawRad: Math.PI,
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'furnishing',
  functionalSlotType: 'counter',
  supportsClutter: true,
  surfaceTopY: wy(48),
  groundOffsetY: 0,
  supportRects: Object.freeze([
    Object.freeze({
      id: 'portioning_board_rect',
      x: wx(50),
      y: wy(48),
      z: wz(48),
      hx: round4(38 * VS),
      hz: round4(8 * VS),
    }),
    Object.freeze({
      id: 'weighing_ledge_rect',
      x: wx(103),
      y: wy(50),
      z: wz(34),
      hx: round4(10 * VS),
      hz: round4(20 * VS),
    }),
  ]),
  storageProfile: Object.freeze({
    kind: 'counter_locker',
    slots: 6,
    capacityKg: 90,
    ventilated: true,
    acceptsTags: Object.freeze([
      'clay_jar',
      'pickle_crock',
      'brine_jug',
      'supply_crate',
      'oil_paper_bundle',
    ]),
  }),
  interactionSockets: INTERACTION_SOCKETS,
  articulationMetadata: Object.freeze([
    Object.freeze({
      id: 'signboard_sway_mount',
      label: '顶部铁环吊挂木牌',
      kind: 'pivot_reference',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([0, wy(113), wz(12)]),
      note: '静态单网格宿主，吊环木牌摆动参数供后续多部件拆分参考。',
    }),
  ]),
  kineticMetadata: Object.freeze({
    staticSingleMesh: true,
    convertibleParts: Object.freeze(['overhead_price_signboard']),
  }),
  contributionSpec: Object.freeze({
    comfortScoreDelta: 3,
    displaySlotCapacity: 3,
    storageSlotCapacity: 6,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'pickle_market_station',
      kind: 'station',
      domain: 'market',
      socket: 'socket_vendor_front',
      at: Object.freeze([0, 0, FRONT_Z]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
    Object.freeze({
      id: 'jar_ring_left',
      kind: 'display',
      socket: 'socket_jar_ring_left',
      at: Object.freeze([wx(24), wy(48), wz(23)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze([
        'clay_jar',
        'pickle_crock',
        'ceramic_vessel',
        'food_container',
        'bowl',
        'jar',
        'ceramic',
        'apothecary_jar',
      ]),
      clearanceM: Object.freeze([0.34, 0.56, 0.34]),
    }),
    Object.freeze({
      id: 'jar_ring_center',
      kind: 'display',
      socket: 'socket_jar_ring_center',
      at: Object.freeze([wx(54), wy(48), wz(23)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze([
        'clay_jar',
        'pickle_crock',
        'ceramic_vessel',
        'food_container',
        'bowl',
        'jar',
        'ceramic',
        'apothecary_jar',
      ]),
      clearanceM: Object.freeze([0.34, 0.56, 0.34]),
    }),
    Object.freeze({
      id: 'jar_ring_right',
      kind: 'display',
      socket: 'socket_jar_ring_right',
      at: Object.freeze([wx(84), wy(48), wz(23)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze([
        'clay_jar',
        'pickle_crock',
        'ceramic_vessel',
        'food_container',
        'bowl',
        'jar',
        'ceramic',
        'apothecary_jar',
      ]),
      clearanceM: Object.freeze([0.34, 0.56, 0.34]),
    }),
    Object.freeze({
      id: 'portioning_board_surface',
      kind: 'surface',
      socket: 'socket_portioning_board',
      at: Object.freeze([wx(50), wy(48), wz(48)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze([
        'cutting_board',
        'serving_bowl',
        'tongs',
        'ladle',
        'food_plate',
        'kitchen_tool',
      ]),
      clearanceM: Object.freeze([1.28, 0.42, 0.28]),
    }),
    Object.freeze({
      id: 'weighing_ledge_surface',
      kind: 'surface',
      socket: 'socket_weighing_ledge',
      at: Object.freeze([wx(103), wy(50), wz(34)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze([
        'scale',
        'oil_paper_wrap',
        'parcel',
        'coin_tray',
        'serving_bowl',
      ]),
      clearanceM: Object.freeze([0.36, 0.46, 0.68]),
    }),
    Object.freeze({
      id: 'cubby_storage_left',
      kind: 'storage',
      socket: 'socket_cubby_left',
      at: Object.freeze([wx(35), wy(12), wz(30)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      slots: 3,
      accepts: Object.freeze([
        'clay_jar',
        'pickle_crock',
        'brine_jug',
        'supply_crate',
        'oil_paper_bundle',
      ]),
    }),
    Object.freeze({
      id: 'cubby_storage_right',
      kind: 'storage',
      socket: 'socket_cubby_right',
      at: Object.freeze([wx(86), wy(12), wz(30)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      slots: 3,
      accepts: Object.freeze([
        'clay_jar',
        'pickle_crock',
        'brine_jug',
        'supply_crate',
        'oil_paper_bundle',
      ]),
    }),
    Object.freeze({
      id: 'overhead_price_signboard',
      kind: 'text',
      socket: 'socket_signboard_read',
      at: Object.freeze([0, wy(104), wz(14)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

/**
 * Stamps a hollow circular wooden retaining ring with a shallow carved saucer recess.
 * Uses `g.clear` for recessed cavities and never passes colorHex = 0.
 */
function carveJarRetainingRing(g, cx, cz, yTop, rOuter, rInner, ringHeight) {
  const rOutSq = rOuter * rOuter;
  const rInSq = rInner * rInner;
  const rDishSq = (rInner - 1.2) * (rInner - 1.2);
  const rx = Math.ceil(rOuter);

  for (let dx = -rx; dx <= rx; dx++) {
    for (let dz = -rx; dz <= rx; dz++) {
      const d2 = dx * dx + dz * dz;
      const vx = cx + dx;
      const vz = cz + dz;
      if (d2 <= rOutSq && d2 >= rInSq) {
        for (let dy = 0; dy < ringHeight; dy++) {
          const mat = dy === ringHeight - 1 ? P.cypressLight : P.elmTrim;
          g.set(vx, yTop + dy, vz, mat, 'timber');
        }
      } else if (d2 <= rDishSq) {
        // Shallow 1-voxel drainage saucer recessed into the thick countertop
        g.clear(vx, yTop - 1, vz);
        g.set(vx, yTop - 2, vz, P.cypressDark, 'timber');
      }
    }
  }

  // Four brass reinforcement cleats around the collar exterior
  for (const [bx, bz] of [
    [cx - rx, cz],
    [cx + rx, cz],
    [cx, cz - rx],
    [cx, cz + rx],
  ]) {
    g.box(bx, yTop, bz, bx + 1, yTop + 2, bz + 1, P.brassDark, 'brass');
  }
}

/**
 * Aligns all buffer vertex Y coordinates and bounding boxes so the bottom sits flush on Y = 0.
 */
function alignFloorToZero(handle) {
  const buffers = handle?.object3D?.buffers;
  if (!Array.isArray(buffers) || buffers.length === 0) return handle;

  let minY = Infinity;
  for (const buf of buffers) {
    const pos = buf?.positions;
    if (!pos || !pos.length) continue;
    for (let k = 1; k < pos.length; k += 3) {
      if (pos[k] < minY) minY = pos[k];
    }
  }
  if (!Number.isFinite(minY)) return handle;

  const shift = -minY;
  if (Math.abs(shift) > 1e-6) {
    for (const buf of buffers) {
      const pos = buf?.positions;
      if (pos && pos.length) {
        for (let k = 1; k < pos.length; k += 3) {
          pos[k] += shift;
        }
      }
      if (buf?.bounds?.min && buf?.bounds?.max) {
        buf.bounds.min.y += shift;
        buf.bounds.max.y += shift;
      }
    }
    if (handle.bounds?.min && handle.bounds?.max) {
      handle.bounds.min.y += shift;
      handle.bounds.max.y += shift;
    }
    if (
      handle.object3D?.bounds?.min &&
      handle.object3D?.bounds?.max &&
      handle.object3D.bounds !== handle.bounds
    ) {
      handle.object3D.bounds.min.y += shift;
      handle.object3D.bounds.max.y += shift;
    }
  }
  handle.groundOffsetY = 0;
  return handle;
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = grid(SX, SY, SZ, VS);

  // 1. Cut bluestone moisture-proof street plinth flush on Y = 0 (x=5..117, z=5..61, y=0..5)
  g.box(5, 0, 5, 117, 4, 61, P.bluestone, 'ashlar');
  g.box(7, 4, 7, 115, 5, 59, P.bluestoneLight, 'ashlar');
  // Ashlar block joint grooves along the front and side plinth faces
  for (const jx of [24, 43, 61, 79, 98]) {
    g.box(jx, 0, 60, jx + 1, 4, 61, P.bluestoneDark, 'ashlar');
    g.box(jx, 0, 5, jx + 1, 4, 6, P.bluestoneDark, 'ashlar');
  }
  for (const jz of [21, 37, 51]) {
    g.box(5, 0, jz, 6, 4, jz + 1, P.bluestoneDark, 'ashlar');
    g.box(116, 0, jz, 117, 4, jz + 1, P.bluestoneDark, 'ashlar');
  }
  // Forged-iron street-cart corner bumper brackets on the plinth
  for (const [bx, bz] of [
    [5, 5],
    [114, 5],
    [5, 58],
    [114, 58],
  ]) {
    g.box(bx, 0, bz, bx + 3, 4, bz + 3, P.forgedIron, 'forged_metal');
  }

  // 2. Mortised cypress structural posts & iron moisture shoes (y=5..45)
  for (const lx of [9, 59, 108]) {
    for (const lz of [9, 52]) {
      g.box(lx, 5, lz, lx + 5, 8, lz + 5, P.forgedIron, 'forged_metal');
      g.box(lx, 8, lz, lx + 5, 45, lz + 5, P.cypressDark, 'timber');
    }
  }
  // Bottom and top perimeter tie rails
  g.box(9, 8, 9, 113, 11, 13, P.cypressDark, 'timber');
  g.box(9, 8, 52, 113, 11, 56, P.cypressDark, 'timber');
  g.box(9, 8, 9, 13, 11, 56, P.cypressDark, 'timber');
  g.box(109, 8, 9, 113, 11, 56, P.cypressDark, 'timber');

  g.box(9, 41, 9, 113, 45, 13, P.elmTrim, 'timber');
  g.box(9, 41, 52, 113, 45, 56, P.elmTrim, 'timber');
  g.box(9, 41, 9, 13, 45, 56, P.elmTrim, 'timber');
  g.box(109, 41, 9, 113, 45, 56, P.elmTrim, 'timber');

  // 3. Front wainscoting with carved relief panels & brass corner studs
  g.box(13, 11, 53, 109, 41, 56, P.cypressMain, 'timber');
  for (const [rx, ry, rw, rh] of [
    [18, 15, 37, 22],
    [67, 15, 37, 22],
  ]) {
    strand(
      g,
      [
        [rx, ry, 55],
        [rx + rw, ry, 55],
        [rx + rw, ry + rh, 55],
        [rx, ry + rh, 55],
        [rx, ry, 55],
      ],
      P.cypressDark,
      0,
      'timber'
    );
  }
  // Subtle vertical beadboard flutes inside the front panels
  for (const fx of [24, 30, 36, 42, 48, 73, 79, 85, 91, 97]) {
    g.box(fx, 17, 55, fx + 1, 35, 56, P.elmTrim, 'timber');
  }
  // Brass corner rivets on front frame
  for (const rx of [11, 61, 110]) {
    for (const ry of [13, 39]) {
      g.box(rx, ry, 56, rx + 2, ry + 2, 57, P.brass, 'brass');
    }
  }

  // 4. Side ventilated louvered panels (real air gaps between angled cypress slats)
  for (let sy = 13; sy <= 38; sy += 4) {
    g.box(10, sy, 14, 12, sy + 2, 51, P.cypressMain, 'timber');
    g.box(11, sy + 1, 14, 13, sy + 2, 51, P.elmTrim, 'timber');
    g.box(110, sy, 14, 112, sy + 2, 51, P.cypressMain, 'timber');
    g.box(109, sy + 1, 14, 111, sy + 2, 51, P.elmTrim, 'timber');
  }

  // 5. Rear-open ventilated slatted lower storage cubbies (empty, 2 bays x 2 tiers)
  // Bottom drainage slatted deck (y=10..12)
  for (let sz = 13; sz <= 50; sz += 4) {
    g.box(13, 10, sz, 109, 12, sz + 2, P.cypressLight, 'timber');
  }
  // Middle slatted shelf (y=26..28)
  for (let sz = 13; sz <= 50; sz += 4) {
    g.box(13, 26, sz, 109, 28, sz + 2, P.cypressLight, 'timber');
  }
  // Central vertical slatted partition separating left & right storage bays
  for (let sy = 12; sy <= 40; sy += 4) {
    g.box(60, sy, 13, 62, sy + 2, 52, P.cypressDark, 'timber');
  }
  // Rear wooden stop lips along shelf edges so reserve crocks do not slide out
  g.box(13, 12, 12, 109, 14, 14, P.elmTrim, 'timber');
  g.box(13, 28, 12, 109, 30, 14, P.elmTrim, 'timber');

  // 6. Front-lip empty forged-iron utensil & cloth hanging rail (zero baked items)
  g.box(18, 39, 57, 104, 41, 58, P.forgedIron, 'forged_metal');
  for (const bx of [22, 60, 99]) {
    g.box(bx, 39, 55, bx + 2, 41, 58, P.forgedIron, 'forged_metal');
  }
  for (const hx of [30, 48, 74, 92]) {
    g.box(hx, 37, 58, hx + 1, 40, 59, P.brassDark, 'brass');
    g.set(hx, 37, 59, P.brassDark, 'brass');
  }

  // 7. Wide thick cypress countertop (y=45..48, yTop=48 => 0.816m)
  g.box(6, 45, 7, 116, 48, 59, P.cypressMain, 'timber');
  // Plank seam accents and edge molding
  g.box(6, 45, 58, 116, 47, 60, P.cypressDark, 'timber');
  g.box(6, 45, 6, 116, 47, 8, P.cypressDark, 'timber');
  for (const px of [6, 114]) {
    for (const pz of [7, 57]) {
      g.box(px, 45, pz, px + 2, 48, pz + 2, P.forgedIron, 'forged_metal');
    }
  }

  // 8. Three recessed circular empty clay-jar retaining wooden ring slots (rear-left to center)
  for (const jx of [24, 54, 84]) {
    carveJarRetainingRing(g, jx, 23, 48, 11, 8.5, 4);
  }

  // 9. Front empty portioning/cutting area with carved brine drainage groove & brass drain spout
  g.box(12, 47, 39, 88, 48, 56, P.boardInlay, 'timber');
  // Carve perimeter drainage groove cleanly with g.clear (never colorHex = 0)
  for (let gx = 14; gx <= 86; gx++) {
    g.clear(gx, 47, 41);
    g.clear(gx, 47, 54);
  }
  for (let gz = 41; gz <= 54; gz++) {
    g.clear(14, 47, gz);
    g.clear(86, 47, gz);
  }
  // Left-side outlet channel + brass drainage spout
  for (let gx = 6; gx <= 14; gx++) {
    g.clear(gx, 47, 47);
  }
  g.box(3, 46, 46, 7, 47, 49, P.brass, 'brass');
  g.box(3, 47, 46, 7, 48, 47, P.brassDark, 'brass');
  g.box(3, 47, 48, 7, 48, 49, P.brassDark, 'brass');

  // 10. Right-side raised empty weighing & packing ledge (x=92..114, y=48..50)
  g.box(92, 48, 10, 114, 50, 56, P.cypressLight, 'timber');
  g.box(92, 48, 10, 94, 51, 56, P.elmTrim, 'timber');
  g.box(112, 50, 10, 114, 52, 56, P.cypressDark, 'timber');
  g.box(92, 50, 10, 114, 52, 12, P.cypressDark, 'timber');

  // 11. Rear splash guard rail with scalloped top edge (z=7..9, y=48..55)
  g.box(14, 48, 7, 108, 54, 9, P.elmTrim, 'timber');
  for (let sx = 16; sx <= 104; sx += 6) {
    g.box(sx, 54, 7, sx + 4, 55, 9, P.cypressLight, 'timber');
  }

  // 12. Twin-post overhead alley signboard canopy (y=48..120, z=9..15)
  for (const px of [10, 108]) {
    g.box(px, 48, 9, px + 4, 115, 13, P.cypressDark, 'timber');
    g.box(px - 1, 48, 8, px + 5, 52, 14, P.forgedIron, 'forged_metal');
    g.box(px - 1, 110, 8, px + 5, 113, 14, P.forgedIron, 'forged_metal');
    // Diagonal knee braces into the countertop
    for (let k = 0; k < 8; k++) {
      const bx = px < 60 ? px + 4 + k : px - 1 - k;
      g.box(bx, 55 - k, 10, bx + 2, 57 - k, 12, P.elmTrim, 'timber');
    }
  }
  // Upper lintel beam
  g.box(8, 112, 9, 114, 116, 14, P.cypressDark, 'timber');

  // Pitched grey-clay tiled eaves cap sheltering the signboard (y=115..120)
  for (let step = 0; step < 5; step++) {
    const yRow = 115 + step;
    const zFront = 20 - step * 2;
    const zBack = 5 + step;
    g.box(6, yRow, zBack, 116, yRow + 1, zFront, step === 4 ? P.roofRidge : P.roofTile, 'tile');
  }
  // Clay tile rib corrugations along the front eaves slope
  for (let tx = 8; tx <= 112; tx += 5) {
    g.box(tx, 116, 14, tx + 2, 118, 20, P.roofRidge, 'tile');
  }

  // 13. Suspended lacquered wooden price signboard (x=22..100, y=95..109, z=11..14)
  for (const cx of [30, 90]) {
    g.box(cx, 109, 11, cx + 2, 113, 13, P.forgedIron, 'forged_metal');
    g.box(cx, 108, 10, cx + 2, 110, 14, P.brass, 'brass');
  }
  g.box(22, 95, 11, 100, 109, 14, P.signLacquer, 'timber');
  // Moulded cypress signboard frame & brass corner studs
  g.box(21, 94, 10, 101, 96, 15, P.cypressMain, 'timber');
  g.box(21, 108, 10, 101, 110, 15, P.cypressMain, 'timber');
  g.box(21, 94, 10, 23, 110, 15, P.cypressMain, 'timber');
  g.box(99, 94, 10, 101, 110, 15, P.cypressMain, 'timber');
  for (const [bx, by] of [
    [22, 95],
    [98, 95],
    [22, 107],
    [98, 107],
  ]) {
    g.box(bx, by, 14, bx + 2, by + 2, 15, P.brass, 'brass');
  }
  // Carved faux-glyph horizontal rows representing hand-brushed pickle varieties & coin pricing
  for (const gx of [29, 39, 49, 59, 69, 79, 88]) {
    g.box(gx, 102, 13, gx + 5, 105, 14, P.signGlyph, 'timber');
    g.box(gx + 1, 98, 13, gx + 4, 100, 14, P.brass, 'brass');
  }

  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, effectiveCtx, {
    spec,
    furnishingMeta,
    atomicSpec,
    glassPanes: [],
    clothParts: [],
    kineticParts: [],
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.glassPanes = [];
  handle.clothParts = [];
  handle.kineticParts = [];
  return handle;
}
